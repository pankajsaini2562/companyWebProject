import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import apiClient from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal';
import Loading from '../../components/common/Loading';

const TasksPage = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [view, setView] = useState('all'); // 'all' or 'my-tasks'
    const [filters, setFilters] = useState({
        status: '',
        priority: '',
        page: 1,
        limit: 10
    });

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        assignedToId: '',
        priority: 'MEDIUM',
        dueDate: ''
    });

    const priorities = [
        { value: 'LOW', label: 'Low', color: 'text-gray-600' },
        { value: 'MEDIUM', label: 'Medium', color: 'text-blue-600' },
        { value: 'HIGH', label: 'High', color: 'text-orange-600' },
        { value: 'URGENT', label: 'Urgent', color: 'text-red-600' }
    ];

    const statuses = [
        { value: '', label: 'All Status' },
        { value: 'TODO', label: 'To Do' },
        { value: 'IN_PROGRESS', label: 'In Progress' },
        { value: 'COMPLETED', label: 'Completed' },
        { value: 'CANCELLED', label: 'Cancelled' }
    ];

    useEffect(() => {
        fetchTasks();
        fetchUsers();
    }, [filters, view]);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const endpoint = view === 'my-tasks' ? '/crm/tasks/my-tasks' : '/crm/tasks';
            const response = await apiClient.get(endpoint, { params: filters });

            if (view === 'my-tasks') {
                setTasks(response.data?.tasks || []);
            } else {
                setTasks(response.tasks || []);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch tasks');
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await apiClient.get('/admin/users?limit=100');
            setUsers(response.users || []);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title || !formData.assignedToId) {
            toast.error('Please fill all required fields');
            return;
        }

        try {
            await apiClient.post('/crm/tasks', formData);
            toast.success('Task created successfully');
            setShowModal(false);
            setFormData({
                title: '',
                description: '',
                assignedToId: '',
                priority: 'MEDIUM',
                dueDate: ''
            });
            fetchTasks();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create task');
        }
    };

    const handleStatusChange = async (taskId, newStatus) => {
        try {
            await apiClient.patch(`/crm/tasks/${taskId}/status`, { status: newStatus });
            toast.success('Task status updated');
            fetchTasks();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update status');
        }
    };

    const handleDelete = async (taskId) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;

        try {
            await apiClient.delete(`/crm/tasks/${taskId}`);
            toast.success('Task deleted successfully');
            fetchTasks();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete task');
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            TODO: 'bg-gray-100 text-gray-800',
            IN_PROGRESS: 'bg-blue-100 text-blue-800',
            COMPLETED: 'bg-green-100 text-green-800',
            CANCELLED: 'bg-red-100 text-red-800'
        };
        return badges[status] || 'bg-gray-100 text-gray-800';
    };

    const getPriorityColor = (priority) => {
        return priorities.find(p => p.value === priority)?.color || 'text-gray-600';
    };

    const isOverdue = (dueDate, status) => {
        if (!dueDate || status === 'COMPLETED' || status === 'CANCELLED') return false;
        return new Date(dueDate) < new Date();
    };

    if (loading) return <Loading />;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold text-gray-800">Task Management</h1>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setView('all')}
                            className={`px-3 py-1 rounded-lg text-sm ${view === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                        >
                            All Tasks
                        </button>
                        <button
                            onClick={() => setView('my-tasks')}
                            className={`px-3 py-1 rounded-lg text-sm ${view === 'my-tasks' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                        >
                            My Tasks
                        </button>
                    </div>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                    Create Task
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">To Do</p>
                    <p className="text-2xl font-bold text-gray-800">
                        {tasks.filter(t => t.status === 'TODO').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">In Progress</p>
                    <p className="text-2xl font-bold text-blue-600">
                        {tasks.filter(t => t.status === 'IN_PROGRESS').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Completed</p>
                    <p className="text-2xl font-bold text-green-600">
                        {tasks.filter(t => t.status === 'COMPLETED').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Overdue</p>
                    <p className="text-2xl font-bold text-red-600">
                        {tasks.filter(t => isOverdue(t.dueDate, t.status)).length}
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        >
                            {statuses.map(status => (
                                <option key={status.value} value={status.value}>{status.label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                        <select
                            value={filters.priority}
                            onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        >
                            <option value="">All Priorities</option>
                            {priorities.map(priority => (
                                <option key={priority.value} value={priority.value}>{priority.label}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Tasks Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Task</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned To</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {tasks.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                                    No tasks found
                                </td>
                            </tr>
                        ) : (
                            tasks.map((task) => (
                                <tr key={task.id} className={`hover:bg-gray-50 ${isOverdue(task.dueDate, task.status) ? 'bg-red-50' : ''}`}>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-medium text-gray-900">{task.title}</div>
                                        {task.description && (
                                            <div className="text-sm text-gray-500 max-w-xs truncate">{task.description}</div>
                                        )}
                                        {task.lead && (
                                            <div className="text-xs text-blue-600 mt-1">Lead: {task.lead.name}</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">
                                            {task.assignedTo?.firstName} {task.assignedTo?.lastName}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`text-sm font-semibold ${getPriorityColor(task.priority)}`}>
                                            {task.priority}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {task.dueDate ? (
                                            <div className={`text-sm ${isOverdue(task.dueDate, task.status) ? 'text-red-600 font-semibold' : 'text-gray-900'}`}>
                                                {new Date(task.dueDate).toLocaleDateString()}
                                                {isOverdue(task.dueDate, task.status) && <span className="ml-1">⚠️</span>}
                                            </div>
                                        ) : (
                                            <span className="text-sm text-gray-400">No due date</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <select
                                            value={task.status}
                                            onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                            className={`text-xs font-semibold rounded-full px-2 py-1 ${getStatusBadge(task.status)} border-0`}
                                        >
                                            <option value="TODO">To Do</option>
                                            <option value="IN_PROGRESS">In Progress</option>
                                            <option value="COMPLETED">Completed</option>
                                            <option value="CANCELLED">Cancelled</option>
                                        </select>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button
                                            onClick={() => handleDelete(task.id)}
                                            className="text-red-600 hover:text-red-900"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create Task Modal */}
            {showModal && (
                <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Task">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Task Title *</label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                placeholder="Enter task title"
                                required
                                minLength={5}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                rows="3"
                                placeholder="Describe the task"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Assign To *</label>
                            <select
                                value={formData.assignedToId}
                                onChange={(e) => setFormData({ ...formData, assignedToId: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                required
                            >
                                <option value="">Select user</option>
                                {users.map(user => (
                                    <option key={user.id} value={user.id}>
                                        {user.firstName} {user.lastName} ({user.role})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                                <select
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                >
                                    {priorities.map(priority => (
                                        <option key={priority.value} value={priority.value}>{priority.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                                <input
                                    type="date"
                                    value={formData.dueDate}
                                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                />
                            </div>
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
                                Create Task
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default TasksPage;
