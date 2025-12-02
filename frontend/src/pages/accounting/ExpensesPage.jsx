import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal';
import Loading from '../../components/common/Loading';

const ExpensesPage = () => {
    const { user } = useAuth();
    const [expenses, setExpenses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [filters, setFilters] = useState({
        status: '',
        category: '',
        page: 1,
        limit: 10
    });

    const [formData, setFormData] = useState({
        category: '',
        amount: '',
        description: '',
        expenseDate: '',
        receipt: ''
    });

    const expenseStatuses = [
        { value: '', label: 'All Status' },
        { value: 'PENDING', label: 'Pending' },
        { value: 'APPROVED', label: 'Approved' },
        { value: 'REJECTED', label: 'Rejected' },
        { value: 'REIMBURSED', label: 'Reimbursed' }
    ];

    useEffect(() => {
        fetchExpenses();
        fetchCategories();
    }, [filters]);

    const fetchExpenses = async () => {
        try {
            setLoading(true);
            const response = await api.get('/accounting/expenses', { params: filters });
            setExpenses(response.data.expenses);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch expenses');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await api.get('/accounting/expenses/categories');
            setCategories(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch categories:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.category || !formData.amount || !formData.description || !formData.expenseDate) {
            toast.error('Please fill all required fields');
            return;
        }

        try {
            await api.post('/accounting/expenses', {
                ...formData,
                amount: parseFloat(formData.amount)
            });
            toast.success('Expense submitted successfully');
            setShowModal(false);
            setFormData({
                category: '',
                amount: '',
                description: '',
                expenseDate: '',
                receipt: ''
            });
            fetchExpenses();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit expense');
        }
    };

    const handleApproveReject = async (expenseId, action) => {
        try {
            await api.patch(`/accounting/expenses/${expenseId}/approve-reject`, { action });
            toast.success(`Expense ${action.toLowerCase()}d successfully`);
            fetchExpenses();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${action.toLowerCase()} expense`);
        }
    };

    const handleReimburse = async (expenseId) => {
        const paidOn = new Date().toISOString();
        try {
            await api.patch(`/accounting/expenses/${expenseId}/reimburse`, { paidOn });
            toast.success('Expense marked as reimbursed successfully');
            fetchExpenses();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to mark as reimbursed');
        }
    };

    const handleDelete = async (expenseId) => {
        if (!window.confirm('Are you sure you want to delete this expense?')) return;

        try {
            await api.delete(`/accounting/expenses/${expenseId}`);
            toast.success('Expense deleted successfully');
            fetchExpenses();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete expense');
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            PENDING: 'bg-yellow-100 text-yellow-800',
            APPROVED: 'bg-green-100 text-green-800',
            REJECTED: 'bg-red-100 text-red-800',
            REIMBURSED: 'bg-blue-100 text-blue-800'
        };
        return badges[status] || 'bg-gray-100 text-gray-800';
    };

    const canApproveReject = () => {
        return user.role === 'ADMIN' || user.role === 'ACCOUNTS';
    };

    if (loading) return <Loading />;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Expense Management</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                    Submit Expense
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Pending</p>
                    <p className="text-2xl font-bold text-yellow-600">
                        {expenses.filter(e => e.status === 'PENDING').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Approved</p>
                    <p className="text-2xl font-bold text-green-600">
                        {expenses.filter(e => e.status === 'APPROVED').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Reimbursed</p>
                    <p className="text-2xl font-bold text-blue-600">
                        {expenses.filter(e => e.status === 'REIMBURSED').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Total Amount</p>
                    <p className="text-2xl font-bold text-gray-800">
                        ₹{expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0).toFixed(2)}
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        >
                            {expenseStatuses.map(status => (
                                <option key={status.value} value={status.value}>{status.label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                            value={filters.category}
                            onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        >
                            <option value="">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Expenses Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitted By</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {expenses.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                                    No expenses found
                                </td>
                            </tr>
                        ) : (
                            expenses.map((expense) => (
                                <tr key={expense.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {expense.submittedBy?.firstName} {expense.submittedBy?.lastName}
                                        </div>
                                        <div className="text-sm text-gray-500">{expense.submittedBy?.email}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {expense.category}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                        ₹{parseFloat(expense.amount).toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(expense.expenseDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-gray-900 max-w-xs truncate" title={expense.description}>
                                            {expense.description}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(expense.status)}`}>
                                            {expense.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        {expense.status === 'PENDING' && (
                                            <div className="flex gap-2">
                                                {canApproveReject() ? (
                                                    <>
                                                        <button
                                                            onClick={() => handleApproveReject(expense.id, 'APPROVE')}
                                                            className="text-green-600 hover:text-green-900"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleApproveReject(expense.id, 'REJECT')}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button
                                                        onClick={() => handleDelete(expense.id)}
                                                        className="text-gray-600 hover:text-gray-900"
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                        {expense.status === 'APPROVED' && canApproveReject() && (
                                            <button
                                                onClick={() => handleReimburse(expense.id)}
                                                className="text-blue-600 hover:text-blue-900"
                                            >
                                                Reimburse
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Submit Expense Modal */}
            {showModal && (
                <Modal onClose={() => setShowModal(false)} title="Submit Expense">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                            <input
                                type="text"
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                placeholder="e.g., Travel, Food, Supplies"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹) *</label>
                            <input
                                type="number"
                                step="0.01"
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                placeholder="0.00"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Expense Date *</label>
                            <input
                                type="date"
                                value={formData.expenseDate}
                                onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                rows="3"
                                placeholder="Please provide details about the expense (minimum 10 characters)"
                                required
                                minLength={10}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Receipt (Optional)</label>
                            <input
                                type="text"
                                value={formData.receipt}
                                onChange={(e) => setFormData({ ...formData, receipt: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                placeholder="Upload receipt URL or file path"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                Submit Expense
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default ExpensesPage;
