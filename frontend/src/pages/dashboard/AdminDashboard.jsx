import { useEffect, useState } from 'react';
import { dashboardAPI } from '../../services/apiService';
import { FiUsers, FiBriefcase, FiFileText, FiDollarSign, FiPlus, FiCheckSquare, FiBarChart2 } from 'react-icons/fi';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import QuickActionsModal from '../../components/admin/QuickActionsModal';

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quickActionModal, setQuickActionModal] = useState({ isOpen: false, action: null });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await dashboardAPI.getAdminDashboard();
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const openQuickAction = (action) => {
        setQuickActionModal({ isOpen: true, action });
    };

    const closeQuickAction = () => {
        setQuickActionModal({ isOpen: false, action: null });
        fetchDashboardData(); // Refresh data after action
    };

    // Mock data for charts (replace with real API data later)
    const revenueData = [
        { date: 'Week 1', revenue: 45000 },
        { date: 'Week 2', revenue: 52000 },
        { date: 'Week 3', revenue: 48000 },
        { date: 'Week 4', revenue: 61000 },
    ];

    const leadConversionData = [
        { stage: 'New', count: 45 },
        { stage: 'Contacted', count: 35 },
        { stage: 'Qualified', count: 25 },
        { stage: 'Proposal', count: 18 },
        { stage: 'Won', count: 12 },
    ];

    const attendanceData = [
        { day: 'Mon', present: 85, absent: 5 },
        { day: 'Tue', present: 88, absent: 2 },
        { day: 'Wed', present: 82, absent: 8 },
        { day: 'Thu', present: 90, absent: 0 },
        { day: 'Fri', present: 87, absent: 3 },
    ];

    const taskCompletionData = [
        { name: 'Completed', value: 65, color: '#10b981' },
        { name: 'In Progress', value: 25, color: '#f59e0b' },
        { name: 'Pending', value: 10, color: '#6b7280' },
    ];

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
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <div className="text-sm text-gray-500">
                    Last updated: {new Date().toLocaleString()}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Total Leads"
                    value={stats?.summary?.totalLeads || 0}
                    icon={FiBriefcase}
                    color="blue"
                    trend="+12%"
                />
                <StatCard
                    title="Active Employees"
                    value={stats?.summary?.totalEmployees || 0}
                    icon={FiUsers}
                    color="green"
                    trend="+5%"
                />
                <StatCard
                    title="Total Invoices"
                    value={stats?.summary?.totalInvoices || 0}
                    icon={FiFileText}
                    color="purple"
                    trend="+8%"
                />
                <StatCard
                    title="Monthly Revenue"
                    value={`₹${(stats?.summary?.monthlyRevenue || 0).toLocaleString()}`}
                    icon={FiDollarSign}
                    color="yellow"
                    trend="+15%"
                />
            </div>

            {/* Quick Actions */}
            <div className="card mb-8">
                <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                        onClick={() => openQuickAction('addLead')}
                        className="flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg"
                    >
                        <FiPlus className="w-5 h-5" />
                        <span className="font-medium">Add Lead</span>
                    </button>
                    <button
                        onClick={() => openQuickAction('createTask')}
                        className="flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-md hover:shadow-lg"
                    >
                        <FiCheckSquare className="w-5 h-5" />
                        <span className="font-medium">Create Task</span>
                    </button>
                    <button
                        onClick={() => openQuickAction('generateReport')}
                        className="flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                    >
                        <FiBarChart2 className="w-5 h-5" />
                        <span className="font-medium">Generate Report</span>
                    </button>
                </div>
            </div>

            {/* Performance Graphs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Revenue Trend */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Revenue Trend (Last 4 Weeks)</h2>
                    <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={revenueData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                            <Legend />
                            <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} name="Revenue" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Lead Conversion Funnel */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Lead Conversion Funnel</h2>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={leadConversionData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="stage" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="count" fill="#10b981" name="Leads" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Employee Attendance */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Weekly Attendance</h2>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={attendanceData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="day" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="present" fill="#10b981" name="Present" />
                            <Bar dataKey="absent" fill="#ef4444" name="Absent" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Task Completion */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Task Completion Status</h2>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={taskCompletionData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {taskCompletionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Additional Info Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Leads by Status */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Leads by Status</h2>
                    <div className="space-y-3">
                        {stats?.leadsByStatus?.map((item) => (
                            <div key={item.status} className="flex items-center justify-between">
                                <span className="text-gray-600">{item.status}</span>
                                <span className="font-semibold">{item.count}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Leads */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Recent Leads</h2>
                    <div className="space-y-3">
                        {stats?.recentLeads?.map((lead) => (
                            <div key={lead.id} className="flex items-center justify-between border-b pb-2">
                                <div>
                                    <p className="font-medium">{lead.name}</p>
                                    <p className="text-sm text-gray-500">{lead.company}</p>
                                </div>
                                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(lead.status)}`}>
                                    {lead.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Quick Actions Modal */}
            <QuickActionsModal
                isOpen={quickActionModal.isOpen}
                onClose={closeQuickAction}
                action={quickActionModal.action}
            />
        </div>
    );
}

function StatCard({ title, value, icon: Icon, color, trend }) {
    const colorClasses = {
        blue: 'bg-blue-500',
        green: 'bg-green-500',
        purple: 'bg-purple-500',
        yellow: 'bg-yellow-500'
    };

    return (
        <div className="card hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-gray-600 text-sm">{title}</p>
                    <p className="text-2xl font-bold mt-1">{value}</p>
                    {trend && (
                        <p className="text-sm text-green-600 mt-1">{trend} from last month</p>
                    )}
                </div>
                <div className={`${colorClasses[color]} p-3 rounded-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
            </div>
        </div>
    );
}

function getStatusColor(status) {
    const colors = {
        NEW: 'bg-blue-100 text-blue-800',
        CONTACTED: 'bg-yellow-100 text-yellow-800',
        QUALIFIED: 'bg-green-100 text-green-800',
        WON: 'bg-green-100 text-green-800',
        LOST: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
}
