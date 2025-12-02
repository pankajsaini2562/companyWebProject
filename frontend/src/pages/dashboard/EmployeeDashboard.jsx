import { useEffect, useState } from 'react';
import { dashboardAPI, hrAPI, leaveAPI } from '../../services/apiService';
import { useAuth } from '../../hooks/useAuth';
import StatCard from '../../components/common/StatCard';
import { FiUser, FiClock, FiCalendar, FiBriefcase } from 'react-icons/fi';

export default function EmployeeDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await dashboardAPI.getEmployeeDashboard();
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch employee dashboard data:', error);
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
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.firstName}!</h1>
                <p className="text-gray-600 mt-1">Here's your dashboard overview</p>
            </div>

            {/* Personal Info Card */}
            <div className="card mb-6">
                <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                        <p className="text-sm text-gray-600">Employee ID</p>
                        <p className="font-medium">{user?.employeeId || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">Department</p>
                        <p className="font-medium">{user?.department || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">Position</p>
                        <p className="font-medium">{user?.position || user?.role || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">Email</p>
                        <p className="font-medium">{user?.email}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">Phone</p>
                        <p className="font-medium">{user?.phone || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">Join Date</p>
                        <p className="font-medium">
                            {user?.joinDate ? new Date(user.joinDate).toLocaleDateString() : 'N/A'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Hours This Month"
                    value={stats?.attendance?.hoursThisMonth || '0h'}
                    icon={FiClock}
                    color="blue"
                />
                <StatCard
                    title="Days Present"
                    value={stats?.attendance?.daysPresent || 0}
                    icon={FiCalendar}
                    color="green"
                />
                <StatCard
                    title="Leave Balance"
                    value={stats?.leaves?.balance || 0}
                    icon={FiCalendar}
                    color="yellow"
                />
                <StatCard
                    title="Active Tasks"
                    value={stats?.tasks?.active || 0}
                    icon={FiBriefcase}
                    color="purple"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Attendance Summary */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Attendance This Month</h2>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Total Days</span>
                            <span className="font-semibold">{stats?.attendance?.totalDays || 0}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Days Present</span>
                            <span className="font-semibold text-green-600">
                                {stats?.attendance?.daysPresent || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Days Absent</span>
                            <span className="font-semibold text-red-600">
                                {stats?.attendance?.daysAbsent || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Attendance Rate</span>
                            <span className="font-semibold text-blue-600">
                                {stats?.attendance?.attendanceRate || 0}%
                            </span>
                        </div>
                    </div>
                </div>

                {/* Leave History */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Recent Leave History</h2>
                    <div className="space-y-3">
                        {stats?.leaves?.history && stats.leaves.history.length > 0 ? (
                            stats.leaves.history.map((leave) => (
                                <div key={leave.id} className="flex items-center justify-between border-b pb-2">
                                    <div>
                                        <p className="font-medium">{leave.leaveType}</p>
                                        <p className="text-sm text-gray-500">
                                            {new Date(leave.startDate).toLocaleDateString()} -{' '}
                                            {new Date(leave.endDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <span className={`px-2 py-1 rounded-full text-xs ${leave.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                            leave.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                                                'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {leave.status}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-4">No leave history</p>
                        )}
                    </div>
                </div>

                {/* Today's Schedule */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Today's Schedule</h2>
                    <div className="space-y-3">
                        {stats?.schedule && stats.schedule.length > 0 ? (
                            stats.schedule.map((item, index) => (
                                <div key={index} className="border-b pb-2">
                                    <div className="flex items-center justify-between">
                                        <p className="font-medium">{item.title}</p>
                                        <span className="text-xs text-gray-500">{item.time}</span>
                                    </div>
                                    <p className="text-sm text-gray-600">{item.description}</p>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-4">No schedule for today</p>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
                    <div className="space-y-2">
                        <button className="btn-primary w-full">Apply for Leave</button>
                        <button className="btn-secondary w-full">View Payslips</button>
                        <button className="btn-secondary w-full">Update Profile</button>
                        <button className="btn-secondary w-full">Submit Daily Report</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
