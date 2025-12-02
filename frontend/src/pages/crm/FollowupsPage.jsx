import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import apiClient from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal';
import Loading from '../../components/common/Loading';

const FollowupsPage = () => {
    const { user } = useAuth();
    const [followups, setFollowups] = useState([]);
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [filters, setFilters] = useState({
        type: '',
        isCompleted: '',
        page: 1,
        limit: 10
    });

    const [formData, setFormData] = useState({
        leadId: '',
        type: 'CALL',
        subject: '',
        notes: '',
        scheduledAt: ''
    });

    const followupTypes = [
        { value: 'CALL', label: '📞 Call', icon: '📞' },
        { value: 'EMAIL', label: '✉️ Email', icon: '✉️' },
        { value: 'MEETING', label: '🤝 Meeting', icon: '🤝' },
        { value: 'VISIT', label: '🚗 Visit', icon: '🚗' }
    ];

    useEffect(() => {
        fetchFollowups();
        fetchLeads();
    }, [filters]);

    const fetchFollowups = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/crm/followups', { params: filters });
            setFollowups(response.followups || []);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch followups');
        } finally {
            setLoading(false);
        }
    };

    const fetchLeads = async () => {
        try {
            const response = await apiClient.get('/crm/leads?limit=100');
            console.log('Leads response:', response);
            // Try both possible response structures
            const leadsData = response.data?.leads || response.leads || [];
            setLeads(leadsData);
        } catch (error) {
            console.error('Failed to fetch leads:', error);
            toast.error('Failed to load leads');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.leadId || !formData.subject) {
            toast.error('Please fill all required fields');
            return;
        }

        try {
            await apiClient.post('/crm/followups', formData);
            toast.success('Followup scheduled successfully');
            setShowModal(false);
            setFormData({
                leadId: '',
                type: 'CALL',
                subject: '',
                notes: '',
                scheduledAt: ''
            });
            fetchFollowups();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create followup');
        }
    };

    const handleComplete = async (followupId) => {
        const notes = window.prompt('Enter completion notes (minimum 10 characters):');
        if (!notes || notes.length < 10) {
            toast.error('Notes must be at least 10 characters');
            return;
        }

        try {
            await apiClient.patch(`/crm/followups/${followupId}/complete`, { notes });
            toast.success('Followup marked as completed');
            fetchFollowups();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to complete followup');
        }
    };

    const handleDelete = async (followupId) => {
        if (!window.confirm('Are you sure you want to delete this followup?')) return;

        try {
            await apiClient.delete(`/crm/followups/${followupId}`);
            toast.success('Followup deleted successfully');
            fetchFollowups();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete followup');
        }
    };

    const getTypeIcon = (type) => {
        const typeObj = followupTypes.find(t => t.value === type);
        return typeObj?.icon || '📋';
    };

    const isOverdue = (scheduledAt, completedAt) => {
        if (!scheduledAt || completedAt) return false;
        return new Date(scheduledAt) < new Date();
    };

    const isUpcoming = (scheduledAt, completedAt) => {
        if (!scheduledAt || completedAt) return false;
        const now = new Date();
        const scheduled = new Date(scheduledAt);
        const diffDays = (scheduled - now) / (1000 * 60 * 60 * 24);
        return diffDays > 0 && diffDays <= 7;
    };

    if (loading) return <Loading />;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Followup Management</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                    Schedule Followup
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Total Followups</p>
                    <p className="text-2xl font-bold text-gray-800">{followups.length}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Pending</p>
                    <p className="text-2xl font-bold text-yellow-600">
                        {followups.filter(f => !f.completedAt).length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Upcoming (7 days)</p>
                    <p className="text-2xl font-bold text-blue-600">
                        {followups.filter(f => isUpcoming(f.scheduledAt, f.completedAt)).length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Overdue</p>
                    <p className="text-2xl font-bold text-red-600">
                        {followups.filter(f => isOverdue(f.scheduledAt, f.completedAt)).length}
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                        <select
                            value={filters.type}
                            onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        >
                            <option value="">All Types</option>
                            {followupTypes.map(type => (
                                <option key={type.value} value={type.value}>{type.label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={filters.isCompleted}
                            onChange={(e) => setFilters({ ...filters, isCompleted: e.target.value, page: 1 })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        >
                            <option value="">All Status</option>
                            <option value="false">Pending</option>
                            <option value="true">Completed</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Followups List */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lead</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Scheduled At</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {followups.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                                    No followups found
                                </td>
                            </tr>
                        ) : (
                            followups.map((followup) => (
                                <tr
                                    key={followup.id}
                                    className={`hover:bg-gray-50 ${isOverdue(followup.scheduledAt, followup.completedAt) ? 'bg-red-50' : ''}`}
                                >
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-medium text-gray-900">{followup.lead?.name}</div>
                                        <div className="text-sm text-gray-500">{followup.lead?.phone}</div>
                                        <div className="text-xs text-blue-600">{followup.lead?.status}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-2xl">{getTypeIcon(followup.type)}</span>
                                        <div className="text-xs text-gray-600">{followup.type}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-medium text-gray-900">{followup.subject}</div>
                                        {followup.notes && (
                                            <div className="text-sm text-gray-500 max-w-xs truncate">{followup.notes}</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {followup.scheduledAt ? (
                                            <div className={`text-sm ${isOverdue(followup.scheduledAt, followup.completedAt) ? 'text-red-600 font-semibold' : 'text-gray-900'}`}>
                                                {new Date(followup.scheduledAt).toLocaleString()}
                                                {isOverdue(followup.scheduledAt, followup.completedAt) && <span className="ml-1">⚠️</span>}
                                                {isUpcoming(followup.scheduledAt, followup.completedAt) && <span className="ml-1">🔔</span>}
                                            </div>
                                        ) : (
                                            <span className="text-sm text-gray-400">Not scheduled</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {followup.completedAt ? (
                                            <div>
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                    Completed
                                                </span>
                                                <div className="text-xs text-gray-500 mt-1">
                                                    {new Date(followup.completedAt).toLocaleDateString()}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                                Pending
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        {!followup.completedAt && (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleComplete(followup.id)}
                                                    className="text-green-600 hover:text-green-900"
                                                >
                                                    Complete
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(followup.id)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Schedule Followup Modal */}
            {showModal && (
                <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Schedule Followup">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Lead *</label>
                            <select
                                value={formData.leadId}
                                onChange={(e) => setFormData({ ...formData, leadId: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                required
                            >
                                <option value="">Choose a lead</option>
                                {leads.map(lead => (
                                    <option key={lead.id} value={lead.id}>
                                        {lead.name} - {lead.phone} ({lead.status})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Followup Type *</label>
                            <div className="grid grid-cols-4 gap-2">
                                {followupTypes.map(type => (
                                    <button
                                        key={type.value}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, type: type.value })}
                                        className={`p-3 text-center border rounded-lg transition ${formData.type === type.value
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-300 hover:border-gray-400'
                                            }`}
                                    >
                                        <div className="text-2xl mb-1">{type.icon}</div>
                                        <div className="text-xs">{type.value}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                            <input
                                type="text"
                                value={formData.subject}
                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                placeholder="e.g., Follow up on quotation"
                                required
                                minLength={5}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                rows="3"
                                placeholder="Additional notes about this followup"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Schedule Date & Time</label>
                            <input
                                type="datetime-local"
                                value={formData.scheduledAt}
                                onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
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
                                Schedule Followup
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default FollowupsPage;
