import { useState, useEffect } from 'react';
import { FiSearch, FiFilter, FiDownload, FiEye, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ActivityLogsPage() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        userId: '',
        module: '',
        action: '',
        dateFrom: '',
        dateTo: '',
        search: ''
    });
    const [showFilters, setShowFilters] = useState(false);
    const [selectedActivity, setSelectedActivity] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    // Mock data - replace with API call
    const mockActivities = [
        {
            id: '1',
            userName: 'John Doe',
            userId: 'user1',
            action: 'Created Lead',
            module: 'CRM',
            description: 'Created a new lead: ABC Corporation',
            ipAddress: '192.168.1.1',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
            metadata: { leadName: 'ABC Corporation', leadId: 'lead123' },
            createdAt: new Date().toISOString()
        },
        {
            id: '2',
            userName: 'Jane Smith',
            userId: 'user2',
            action: 'Updated Employee',
            module: 'HR',
            description: 'Updated employee designation: Senior Developer',
            ipAddress: '10.0.0.25',
            userAgent: 'Chrome/120.0',
            metadata: { employeeId: 'emp456' },
            createdAt: new Date(Date.now() - 3600000).toISOString()
        },
        {
            id: '3',
            userName: 'Admin User',
            userId: 'user3',
            action: 'Generated Invoice',
            module: 'ACCOUNTING',
            description: 'Generated invoice: INV-2024-001',
            ipAddress: '172.16.0.10',
            userAgent: 'Safari/17.0',
            metadata: { invoiceNumber: 'INV-2024-001' },
            createdAt: new Date(Date.now() - 7200000).toISOString()
        }
    ];

    useEffect(() => {
        fetchActivities();
    }, [filters]);

    const fetchActivities = async () => {
        setLoading(true);
        try {
            // TODO: Replace with actual API call
            // const response = await activityLogAPI.getAll(filters);
            // setActivities(response.data);

            // Mock data for now
            setTimeout(() => {
                setActivities(mockActivities);
                setLoading(false);
            }, 500);
        } catch (error) {
            console.error('Failed to fetch activity logs:', error);
            toast.error('Failed to load activity logs');
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const clearFilters = () => {
        setFilters({
            userId: '',
            module: '',
            action: '',
            dateFrom: '',
            dateTo: '',
            search: ''
        });
    };

    const exportToCSV = () => {
        // TODO: Implement CSV export
        toast.success('Exporting to CSV...');
    };

    const viewDetails = (activity) => {
        setSelectedActivity(activity);
        setShowDetailModal(true);
    };

    const getActivityColor = (action) => {
        if (action.toLowerCase().includes('create')) return 'bg-green-100 text-green-800';
        if (action.toLowerCase().includes('update')) return 'bg-blue-100 text-blue-800';
        if (action.toLowerCase().includes('delete')) return 'bg-red-100 text-red-800';
        if (action.toLowerCase().includes('login')) return 'bg-purple-100 text-purple-800';
        return 'bg-gray-100 text-gray-800';
    };

    const getModuleColor = (module) => {
        const colors = {
            CRM: 'text-blue-600',
            HR: 'text-green-600',
            ACCOUNTING: 'text-purple-600',
            ADMIN: 'text-red-600',
            WFH: 'text-yellow-600'
        };
        return colors[module] || 'text-gray-600';
    };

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
                <h1 className="text-3xl font-bold text-gray-900">Activity Logs</h1>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <FiFilter className="w-4 h-4" />
                        Filters
                    </button>
                    <button
                        onClick={exportToCSV}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                        <FiDownload className="w-4 h-4" />
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Filters Panel */}
            {showFilters && (
                <div className="card mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold">Filters</h2>
                        <button
                            onClick={clearFilters}
                            className="text-sm text-primary-600 hover:text-primary-700"
                        >
                            Clear All
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Module
                            </label>
                            <select
                                name="module"
                                value={filters.module}
                                onChange={handleFilterChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            >
                                <option value="">All Modules</option>
                                <option value="CRM">CRM</option>
                                <option value="HR">HR</option>
                                <option value="ACCOUNTING">Accounting</option>
                                <option value="ADMIN">Admin</option>
                                <option value="WFH">WFH</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                From Date
                            </label>
                            <input
                                type="date"
                                name="dateFrom"
                                value={filters.dateFrom}
                                onChange={handleFilterChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                To Date
                            </label>
                            <input
                                type="date"
                                name="dateTo"
                                value={filters.dateTo}
                                onChange={handleFilterChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                        </div>

                        <div className="lg:col-span-3">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Search
                            </label>
                            <div className="relative">
                                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    name="search"
                                    value={filters.search}
                                    onChange={handleFilterChange}
                                    placeholder="Search by user, action, or description..."
                                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Activities List */}
            <div className="card">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-200">
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">User</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Action</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Module</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Description</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">IP Address</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Time</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {activities.map((activity) => (
                                <tr key={activity.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-gray-900">{activity.userName}</div>
                                        <div className="text-xs text-gray-500">{activity.userId}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActivityColor(activity.action)}`}>
                                            {activity.action}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`font-medium ${getModuleColor(activity.module)}`}>
                                            {activity.module}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                                        {activity.description}
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-600 font-mono">
                                        {activity.ipAddress}
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-600">
                                        {new Date(activity.createdAt).toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        <button
                                            onClick={() => viewDetails(activity)}
                                            className="text-primary-600 hover:text-primary-700"
                                        >
                                            <FiEye className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {activities.length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No activity logs found</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Detail Modal */}
            {showDetailModal && selectedActivity && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
                        <div className="flex justify-between items-center border-b px-6 py-4">
                            <h3 className="text-xl font-semibold text-gray-900">Activity Details</h3>
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <FiX className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">User</label>
                                    <p className="text-gray-900 font-medium">{selectedActivity.userName}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">User ID</label>
                                    <p className="text-gray-900 font-mono text-sm">{selectedActivity.userId}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Action</label>
                                    <p className="text-gray-900">{selectedActivity.action}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Module</label>
                                    <p className="text-gray-900">{selectedActivity.module}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">IP Address</label>
                                    <p className="text-gray-900 font-mono">{selectedActivity.ipAddress}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Timestamp</label>
                                    <p className="text-gray-900">{new Date(selectedActivity.createdAt).toLocaleString()}</p>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-500">Description</label>
                                <p className="text-gray-900 mt-1">{selectedActivity.description}</p>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-500">User Agent</label>
                                <p className="text-gray-900 text-sm font-mono bg-gray-50 p-2 rounded mt-1">
                                    {selectedActivity.userAgent}
                                </p>
                            </div>

                            {selectedActivity.metadata && (
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Additional Data</label>
                                    <pre className="text-sm bg-gray-50 p-3 rounded mt-1 overflow-x-auto">
                                        {JSON.stringify(selectedActivity.metadata, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </div>

                        <div className="border-t px-6 py-4 flex justify-end">
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
