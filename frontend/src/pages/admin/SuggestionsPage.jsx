import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiMessageCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function SuggestionsPage() {
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('ALL'); // ALL, CUSTOMER, PARTNER, STAFF
    const [showModal, setShowModal] = useState(false);
    const [editingSuggestion, setEditingSuggestion] = useState(null);
    const [filterStatus, setFilterStatus] = useState('ALL');

    const [formData, setFormData] = useState({
        type: 'CUSTOMER',
        category: 'FEATURE_REQUEST',
        title: '',
        description: '',
        submittedBy: ''
    });

    // Mock data
    const mockSuggestions = [
        {
            id: '1',
            type: 'CUSTOMER',
            category: 'FEATURE_REQUEST',
            title: 'Add dark mode support',
            description: 'It would be great to have a dark mode option for better usability at night.',
            submittedBy: 'John Customer',
            status: 'PENDING',
            createdAt: new Date().toISOString()
        },
        {
            id: '2',
            type: 'STAFF',
            category: 'IMPROVEMENT',
            title: 'Improve dashboard loading speed',
            description: 'The dashboard takes too long to load, especially with large datasets.',
            submittedBy: 'Jane Employee',
            status: 'APPROVED',
            reviewedBy: 'Admin User',
            reviewedAt: new Date().toISOString(),
            adminComments: 'Great suggestion! Will prioritize this.',
            createdAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
            id: '3',
            type: 'PARTNER',
            category: 'FEATURE_REQUEST',
            title: 'API integration for third-party tools',
            description: 'Need API endpoints to integrate with our CRM system.',
            submittedBy: 'ABC Corp',
            status: 'IMPLEMENTED',
            createdAt: new Date(Date.now() - 172800000).toISOString()
        }
    ];

    useEffect(() => {
        fetchSuggestions();
    }, []);

    const fetchSuggestions = async () => {
        setLoading(true);
        try {
            // TODO: Replace with actual API call
            // const response = await suggestionAPI.getAll();
            // setSuggestions(response.data);

            setTimeout(() => {
                setSuggestions(mockSuggestions);
                setLoading(false);
            }, 500);
        } catch (error) {
            console.error('Failed to fetch suggestions:', error);
            toast.error('Failed to load suggestions');
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingSuggestion) {
                // TODO: Update API call
                toast.success('Suggestion updated successfully!');
            } else {
                // TODO: Create API call
                toast.success('Suggestion submitted successfully!');
            }

            setShowModal(false);
            resetForm();
            fetchSuggestions();
        } catch (error) {
            toast.error('Failed to submit suggestion');
        }
    };

    const resetForm = () => {
        setFormData({
            type: 'CUSTOMER',
            category: 'FEATURE_REQUEST',
            title: '',
            description: '',
            submittedBy: ''
        });
        setEditingSuggestion(null);
    };

    const handleEdit = (suggestion) => {
        setEditingSuggestion(suggestion);
        setFormData({
            type: suggestion.type,
            category: suggestion.category,
            title: suggestion.title,
            description: suggestion.description,
            submittedBy: suggestion.submittedBy
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this suggestion?')) return;

        try {
            // TODO: Delete API call
            toast.success('Suggestion deleted successfully!');
            fetchSuggestions();
        } catch (error) {
            toast.error('Failed to delete suggestion');
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            // TODO: Update status API call
            toast.success(`Status updated to ${newStatus}!`);
            fetchSuggestions();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const getFilteredSuggestions = () => {
        let filtered = suggestions;

        if (activeTab !== 'ALL') {
            filtered = filtered.filter(s => s.type === activeTab);
        }

        if (filterStatus !== 'ALL') {
            filtered = filtered.filter(s => s.status === filterStatus);
        }

        return filtered;
    };

    const getStatusColor = (status) => {
        const colors = {
            PENDING: 'bg-yellow-100 text-yellow-800',
            APPROVED: 'bg-blue-100 text-blue-800',
            REJECTED: 'bg-red-100 text-red-800',
            IMPLEMENTED: 'bg-green-100 text-green-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const filteredSuggestions = getFilteredSuggestions();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Suggestions & Feedback</h1>
                <button
                    onClick={() => {
                        resetForm();
                        setShowModal(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                    <FiPlus className="w-4 h-4" />
                    Submit Suggestion
                </button>
            </div>

            {/* Tabs */}
            <div className="flex space-x-1 mb-6 border-b border-gray-200">
                {['ALL', 'CUSTOMER', 'PARTNER', 'STAFF'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === tab
                            ? 'border-primary-600 text-primary-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Status Filter */}
            <div className="card mb-6">
                <div className="flex items-center gap-4">
                    <label className="text-sm font-medium text-gray-700">Filter by Status:</label>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                        <option value="ALL">All Status</option>
                        <option value="PENDING">Pending</option>
                        <option value="APPROVED">Approved</option>
                        <option value="REJECTED">Rejected</option>
                        <option value="IMPLEMENTED">Implemented</option>
                    </select>
                </div>
            </div>

            {/* Suggestions Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredSuggestions.map((suggestion) => (
                    <div key={suggestion.id} className="card hover:shadow-lg transition-shadow">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(suggestion.status)}`}>
                                    {suggestion.status}
                                </span>
                                <span className="text-xs text-gray-500">
                                    {suggestion.category.replace('_', ' ')}
                                </span>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleEdit(suggestion)}
                                    className="text-blue-600 hover:text-blue-700"
                                >
                                    <FiEdit2 className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleDelete(suggestion.id)}
                                    className="text-red-600 hover:text-red-700"
                                >
                                    <FiTrash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{suggestion.title}</h3>
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{suggestion.description}</p>

                        <div className="flex items-center justify-between text-sm">
                            <div>
                                <span className="text-gray-500">Submitted by:</span>
                                <span className="ml-2 font-medium text-gray-900">{suggestion.submittedBy}</span>
                            </div>
                            <span className="text-gray-400">
                                {new Date(suggestion.createdAt).toLocaleDateString()}
                            </span>
                        </div>

                        {suggestion.adminComments && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                                <div className="flex items-start gap-2">
                                    <FiMessageCircle className="w-4 h-4 text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-gray-500">Admin Response:</p>
                                        <p className="text-sm text-gray-700">{suggestion.adminComments}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {suggestion.status === 'PENDING' && (
                            <div className="mt-4 flex gap-2">
                                <button
                                    onClick={() => handleStatusUpdate(suggestion.id, 'APPROVED')}
                                    className="flex-1 px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm font-medium"
                                >
                                    Approve
                                </button>
                                <button
                                    onClick={() => handleStatusUpdate(suggestion.id, 'REJECTED')}
                                    className="flex-1 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium"
                                >
                                    Reject
                                </button>
                            </div>
                        )}
                    </div>
                ))}

                {filteredSuggestions.length === 0 && (
                    <div className="lg:col-span-2 text-center py-12">
                        <p className="text-gray-500">No suggestions found</p>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
                        <div className="flex justify-between items-center border-b px-6 py-4">
                            <h3 className="text-xl font-semibold text-gray-900">
                                {editingSuggestion ? 'Edit Suggestion' : 'Submit Suggestion'}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    resetForm();
                                }}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <FiX className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Type <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    >
                                        <option value="CUSTOMER">Customer</option>
                                        <option value="PARTNER">Partner</option>
                                        <option value="STAFF">Staff</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Category <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    >
                                        <option value="FEATURE_REQUEST">Feature Request</option>
                                        <option value="BUG_REPORT">Bug Report</option>
                                        <option value="IMPROVEMENT">Improvement</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Submitted By <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.submittedBy}
                                    onChange={(e) => setFormData({ ...formData, submittedBy: e.target.value })}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Title <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    required
                                    rows="4"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                                >
                                    {editingSuggestion ? 'Update' : 'Submit'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
