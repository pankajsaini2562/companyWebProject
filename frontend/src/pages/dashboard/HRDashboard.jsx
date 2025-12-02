import { useEffect, useState } from 'react';
import { dashboardAPI, hrAPI, leaveAPI } from '../../services/apiService';
import StatCard from '../../components/common/StatCard';
import { FiUsers, FiUserCheck, FiUserX, FiHome, FiClock } from 'react-icons/fi';

export default function HRDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await dashboardAPI.getHRDashboard();
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch HR dashboard data:', error);
        } finally {
            setLoading(false);
        }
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
            <h1 className="text-3xl font-bold text-gray-900 mb-8">HR Dashboard</h1>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Total Employees"
                    value={stats?.summary?.totalEmployees || 0}
                    icon={FiUsers}
                    color="blue"
                />
                <StatCard
                    title="Active Employees"
                    value={stats?.summary?.activeEmployees || 0}
                    icon={FiUserCheck}
                    color="green"
                />
                <StatCard
                    title="On Leave Today"
                    value={stats?.summary?.onLeaveToday || 0}
                    icon={FiUserX}
                    color="yellow"
                />
                <StatCard
                    title="Remote Workers"
                    value={stats?.summary?.remoteWorkers || 0}
                    icon={FiHome}
                    color="purple"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Attendance Overview */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Attendance Overview (This Month)</h2>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Present Days</span>
                            <span className="font-semibold text-green-600">
                                {stats?.attendance?.presentDays || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Absent Days</span>
                            <span className="font-semibold text-red-600">
                                {stats?.attendance?.absentDays || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Leaves Taken</span>
                            <span className="font-semibold text-yellow-600">
                                {stats?.attendance?.leavesTaken || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Average Attendance</span>
                            <span className="font-semibold text-blue-600">
                                {stats?.attendance?.averageAttendance || 0}%
                            </span>
                        </div>
                    </div>
                </div>

                {/* Pending Leave Requests */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Pending Leave Requests</h2>
                    <div className="space-y-3">
                        {stats?.pendingLeaves && stats.pendingLeaves.length > 0 ? (
                            stats.pendingLeaves.map((leave) => (
                                <div key={leave.id} className="flex items-center justify-between border-b pb-2">
                                    <div>
                                        <p className="font-medium">{leave.employeeName}</p>
                                        <p className="text-sm text-gray-500">
                                            {leave.leaveType} - {leave.days} day(s)
                                        </p>
                                    </div>
                                    <span className="text-xs text-gray-400">
                                        {new Date(leave.startDate).toLocaleDateString()}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-4">No pending leave requests</p>
                        )}
                    </div>
                </div>

                {/* Department Breakdown */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Department Breakdown</h2>
                    <div className="space-y-3">
                        {stats?.departments?.map((dept) => (
                            <div key={dept.name} className="flex items-center justify-between">
                                <span className="text-gray-600">{dept.name}</span>
                                <span className="font-semibold">{dept.count} employees</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Activities */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Recent Activities</h2>
                    <div className="space-y-3">
                        {stats?.recentActivities && stats.recentActivities.length > 0 ? (
                            stats.recentActivities.map((activity, index) => (
                                <div key={index} className="border-b pb-2">
                                    <p className="text-sm font-medium">{activity.title}</p>
                                    <p className="text-xs text-gray-500">{activity.description}</p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        {new Date(activity.timestamp).toLocaleString()}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-4">No recent activities</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
