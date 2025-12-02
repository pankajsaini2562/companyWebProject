import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal';
import Loading from '../../components/common/Loading';

const LeavesPage = () => {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [leaveBalance, setLeaveBalance] = useState(null);
    const [filters, setFilters] = useState({
        status: '',
        type: '',
        page: 1,
        limit: 10
    });

    const [formData, setFormData] = useState({
        type: 'CASUAL',
        fromDate: '',
        toDate: '',
        days: 0,
        reason: ''
    });

    const leaveTypes = [
        { value: 'CASUAL', label: 'Casual Leave' },
        { value: 'SICK', label: 'Sick Leave' },
        { value: 'EARNED', label: 'Earned Leave' },
        { value: 'UNPAID', label: 'Unpaid Leave' },
        { value: 'MATERNITY', label: 'Maternity Leave' },
        { value: 'PATERNITY', label: 'Paternity Leave' },
        { value: 'COMPENSATORY', label: 'Compensatory Leave' }
    ];

    const leaveStatuses = [
        { value: '', label: 'All Status' },
        { value: 'PENDING', label: 'Pending' },
        { value: 'APPROVED', label: 'Approved' },
        { value: 'REJECTED', label: 'Rejected' },
        { value: 'CANCELLED', label: 'Cancelled' }
    ];

    useEffect(() => {
        fetchLeaves();
        fetchLeaveBalance();
    }, [filters]);

    const fetchLeaves = async () => {
        try {
            setLoading(true);
            const response = await api.get('/hr/leaves', { params: filters });
            setLeaves(response.data.leaves);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch leaves');
        } finally {
            setLoading(false);
        }
    };

    const fetchLeaveBalance = async () => {
        try {
            // Get employee ID from user
            const empResponse = await api.get(`/hr/employees?search=${user.email}&limit=1`);
            if (empResponse.data.employees?.length > 0) {
                const employeeId = empResponse.data.employees[0].id;
                const balanceResponse = await api.get(`/hr/leaves/balance/${employeeId}`);
                setLeaveBalance(balanceResponse.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch leave balance:', error);
        }
    };

    const calculateDays = (from, to) => {
        if (!from || !to) return 0;
        const fromDate = new Date(from);
        const toDate = new Date(to);
        const diffTime = Math.abs(toDate - fromDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        return diffDays;
    };

    const handleDateChange = (field, value) => {
        const newFormData = { ...formData, [field]: value };

        if (field === 'fromDate' || field === 'toDate') {
            const days = calculateDays(
                field === 'fromDate' ? value : formData.fromDate,
                field === 'toDate' ? value : formData.toDate
            );
            newFormData.days = days;
        }

        setFormData(newFormData);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.fromDate || !formData.toDate) {
            toast.error('Please select from and to dates');
            return;
        }

        if (formData.reason.length < 10) {
            toast.error('Reason must be at least 10 characters');
            return;
        }

        try {
            await api.post('/hr/leaves', formData);
            toast.success('Leave request submitted successfully');
            setShowModal(false);
            setFormData({
                type: 'CASUAL',
                fromDate: '',
                toDate: '',
                days: 0,
                reason: ''
            });
            fetchLeaves();
            fetchLeaveBalance();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit leave request');
        }
    };

    const handleApproveReject = async (leaveId, action) => {
        try {
            await api.patch(`/hr/leaves/${leaveId}/approve-reject`, { action });
            toast.success(`Leave ${action.toLowerCase()}d successfully`);
            fetchLeaves();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${action.toLowerCase()} leave`);
        }
    };

    const handleCancel = async (leaveId) => {
        if (!window.confirm('Are you sure you want to cancel this leave request?')) return;

        try {
            await api.patch(`/hr/leaves/${leaveId}/cancel`);
            toast.success('Leave request cancelled successfully');
            fetchLeaves();
            fetchLeaveBalance();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to cancel leave');
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            PENDING: 'bg-yellow-100 text-yellow-800',
            APPROVED: 'bg-green-100 text-green-800',
            REJECTED: 'bg-red-100 text-red-800',
            CANCELLED: 'bg-gray-100 text-gray-800'
        };
        return badges[status] || 'bg-gray-100 text-gray-800';
    };

    const canApproveReject = () => {
        return user.role === 'ADMIN' || user.role === 'HR';
    };

    if (loading) return <Loading />;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Leave Management</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                    Apply for Leave
                </button>
            </div>

            {/* Leave Balance Card */}
            {leaveBalance && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Total Leave</p>
                        <p className="text-2xl font-bold text-blue-600">{leaveBalance.total}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Used</p>
                        <p className="text-2xl font-bold text-orange-600">{leaveBalance.used}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Remaining</p>
                        <p className="text-2xl font-bold text-green-600">{leaveBalance.remaining}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Pending</p>
                        <p className="text-2xl font-bold text-yellow-600">
                            {leaves.filter(l => l.status === 'PENDING').length}
                        </p>
                    </div>
                </div>
            )}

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
                            {leaveStatuses.map(status => (
                                <option key={status.value} value={status.value}>{status.label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                        <select
                            value={filters.type}
                            onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        >
                            <option value="">All Types</option>
                            {leaveTypes.map(type => (
                                <option key={type.value} value={type.value}>{type.label}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Leaves Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">From - To</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {leaves.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                                    No leave requests found
                                </td>
                            </tr>
                        ) : (
                            leaves.map((leave) => (
                                <tr key={leave.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {leave.employee?.user?.firstName} {leave.employee?.user?.lastName}
                                        </div>
                                        <div className="text-sm text-gray-500">{leave.employee?.user?.email}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-sm text-gray-900">{leave.type.replace('_', ' ')}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">
                                            {new Date(leave.fromDate).toLocaleDateString()}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                            {new Date(leave.toDate).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {leave.days}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-gray-900 max-w-xs truncate" title={leave.reason}>
                                            {leave.reason}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(leave.status)}`}>
                                            {leave.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        {leave.status === 'PENDING' && (
                                            <div className="flex gap-2">
                                                {canApproveReject() && (
                                                    <>
                                                        <button
                                                            onClick={() => handleApproveReject(leave.id, 'APPROVE')}
                                                            className="text-green-600 hover:text-green-900"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleApproveReject(leave.id, 'REJECT')}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}
                                                {!canApproveReject() && (
                                                    <button
                                                        onClick={() => handleCancel(leave.id)}
                                                        className="text-gray-600 hover:text-gray-900"
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Apply Leave Modal */}
            {showModal && (
                <Modal onClose={() => setShowModal(false)} title="Apply for Leave">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                            <select
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                required
                            >
                                {leaveTypes.map(type => (
                                    <option key={type.value} value={type.value}>{type.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                                <input
                                    type="date"
                                    value={formData.fromDate}
                                    onChange={(e) => handleDateChange('fromDate', e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                                <input
                                    type="date"
                                    value={formData.toDate}
                                    onChange={(e) => handleDateChange('toDate', e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Number of Days</label>
                            <input
                                type="number"
                                value={formData.days}
                                readOnly
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                            <textarea
                                value={formData.reason}
                                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                rows="3"
                                placeholder="Please provide a reason for your leave (minimum 10 characters)"
                                required
                                minLength={10}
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
                                Submit Leave Request
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default LeavesPage;
