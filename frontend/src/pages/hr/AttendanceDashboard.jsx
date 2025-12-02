import React, { useState, useEffect } from 'react';
import { Calendar, Clock, CheckCircle, XCircle, Download, LogIn, LogOut, MapPin } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import StatCard from '../../components/common/StatCard';
import { hrAPI } from '../../services/apiService';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';

const AttendanceDashboard = () => {
    const { user } = useAuth();
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
    const [loading, setLoading] = useState(true);
    const [attendanceData, setAttendanceData] = useState([]);
    const [employeeId, setEmployeeId] = useState(null);
    const [todayAttendance, setTodayAttendance] = useState(null);
    const [checkingIn, setCheckingIn] = useState(false);
    const [checkingOut, setCheckingOut] = useState(false);
    const [stats, setStats] = useState({
        totalDays: 0,
        present: 0,
        absent: 0,
        halfDay: 0,
        attendanceRate: 0
    });

    useEffect(() => {
        fetchAttendanceData();
    }, [selectedMonth]);

    const fetchAttendanceData = async () => {
        try {
            setLoading(true);
            // Get current user's employee ID
            const empResponse = await hrAPI.getEmployees({ search: user.email, limit: 1 });
            if (empResponse.employees?.length > 0) {
                const empId = empResponse.employees[0].id;
                setEmployeeId(empId);

                // Fetch attendance records for the selected month
                const [year, month] = selectedMonth.split('-');
                const response = await hrAPI.getEmployeeAttendance(empId, {
                    month: parseInt(month),
                    year: parseInt(year)
                });

                const records = response.data || [];
                setAttendanceData(records);
                calculateStats(records);

                // Find today's attendance
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const todayRecord = records.find(r => {
                    const recordDate = new Date(r.date);
                    recordDate.setHours(0, 0, 0, 0);
                    return recordDate.getTime() === today.getTime();
                });
                setTodayAttendance(todayRecord || null);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch attendance data');
            console.error('Attendance fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (records) => {
        const present = records.filter(r => r.status === 'PRESENT').length;
        const absent = records.filter(r => r.status === 'ABSENT').length;
        const halfDay = records.filter(r => r.status === 'HALF_DAY').length;
        const totalDays = records.length;
        const attendanceRate = totalDays > 0 ? ((present + halfDay * 0.5) / totalDays * 100).toFixed(1) : 0;

        setStats({
            totalDays,
            present,
            absent,
            halfDay,
            attendanceRate: parseFloat(attendanceRate)
        });
    };

    const getLocation = () => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                resolve({ latitude: null, longitude: null });
                return;
            }
            navigator.geolocation.getCurrentPosition(
                (position) => resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                }),
                () => resolve({ latitude: null, longitude: null })
            );
        });
    };

    const handleCheckIn = async () => {
        try {
            setCheckingIn(true);
            const location = await getLocation();

            await hrAPI.checkIn({
                employeeId,
                latitude: location.latitude,
                longitude: location.longitude
            });

            toast.success('Checked in successfully!');
            await fetchAttendanceData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to check in');
            console.error('Check-in error:', error);
        } finally {
            setCheckingIn(false);
        }
    };

    const handleCheckOut = async () => {
        try {
            setCheckingOut(true);
            const location = await getLocation();

            await hrAPI.checkOut({
                employeeId,
                latitude: location.latitude,
                longitude: location.longitude
            });

            toast.success('Checked out successfully!');
            await fetchAttendanceData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to check out');
            console.error('Check-out error:', error);
        } finally {
            setCheckingOut(false);
        }
    };

    const handleExportReport = async () => {
        try {
            const [year, month] = selectedMonth.split('-');
            const fromDate = new Date(year, month - 1, 1).toISOString();
            const toDate = new Date(year, month, 0).toISOString();

            const report = await hrAPI.generateAttendanceReport({ fromDate, toDate });

            // Create a simple text report
            const reportText = JSON.stringify(report.data, null, 2);
            const blob = new Blob([reportText], { type: 'application/json' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `attendance-report-${selectedMonth}.json`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            toast.success('Report downloaded successfully!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to generate report');
            console.error('Export error:', error);
        }
    };

    const formatTime = (timeString) => {
        if (!timeString) return '-';
        try {
            const date = new Date(timeString);
            return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } catch {
            return timeString;
        }
    };

    const calculateHours = (checkIn, checkOut) => {
        if (!checkIn || !checkOut) return '-';
        try {
            const start = new Date(checkIn);
            const end = new Date(checkOut);
            const diff = end - start;
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            return `${hours}h ${minutes}m`;
        } catch {
            return '-';
        }
    };

    const getStatusColor = (status) => {
        const upperStatus = status?.toUpperCase();
        switch (upperStatus) {
            case 'PRESENT': return 'bg-green-100 text-green-800';
            case 'ABSENT': return 'bg-red-100 text-red-800';
            case 'HALF_DAY': return 'bg-yellow-100 text-yellow-800';
            case 'ON_LEAVE': return 'bg-blue-100 text-blue-800';
            case 'LATE': return 'bg-orange-100 text-orange-800';
            case 'WFH': return 'bg-purple-100 text-purple-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const formatStatus = (status) => {
        if (!status) return status;
        return status.replace(/_/g, ' ').toLowerCase()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    return (
        <div>
            <PageHeader
                title="Attendance Dashboard"
                description="Track and manage employee attendance"
                breadcrumbs={[
                    { label: 'HR', path: '/hr/employees' },
                    { label: 'Attendance' }
                ]}
                actions={
                    <>
                        <input
                            type="month"
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                            onClick={handleExportReport}
                            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                        >
                            <Download className="w-4 h-4" />
                            <span>Export Report</span>
                        </button>
                    </>
                }
            />

            {/* Today's Status Card */}
            {employeeId && (
                <Card className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Today's Attendance</h3>
                            {todayAttendance ? (
                                <div className="space-y-2">
                                    <div className="flex items-center space-x-4">
                                        <div className="flex items-center space-x-2">
                                            <LogIn className="w-5 h-5 text-green-600" />
                                            <span className="text-sm text-gray-700">
                                                Check In: <span className="font-semibold">{formatTime(todayAttendance.checkIn)}</span>
                                            </span>
                                        </div>
                                        {todayAttendance.checkOut && (
                                            <div className="flex items-center space-x-2">
                                                <LogOut className="w-5 h-5 text-red-600" />
                                                <span className="text-sm text-gray-700">
                                                    Check Out: <span className="font-semibold">{formatTime(todayAttendance.checkOut)}</span>
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    {todayAttendance.checkOut && (
                                        <p className="text-sm text-gray-600">
                                            Work Hours: <span className="font-bold text-blue-600">
                                                {calculateHours(todayAttendance.checkIn, todayAttendance.checkOut)}
                                            </span>
                                        </p>
                                    )}
                                    <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(todayAttendance.status)}`}>
                                        {formatStatus(todayAttendance.status)}
                                    </span>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-600">No attendance marked yet today</p>
                            )}
                        </div>
                        <div className="flex items-center space-x-3">
                            {!todayAttendance ? (
                                <button
                                    onClick={handleCheckIn}
                                    disabled={checkingIn || !employeeId}
                                    className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <LogIn className="w-5 h-5" />
                                    <span>{checkingIn ? 'Checking In...' : 'Check In'}</span>
                                </button>
                            ) : !todayAttendance.checkOut ? (
                                <button
                                    onClick={handleCheckOut}
                                    disabled={checkingOut}
                                    className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-lg hover:from-red-700 hover:to-rose-700 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <LogOut className="w-5 h-5" />
                                    <span>{checkingOut ? 'Checking Out...' : 'Check Out'}</span>
                                </button>
                            ) : (
                                <div className="flex items-center space-x-2 px-6 py-3 bg-gray-100 text-gray-600 rounded-lg">
                                    <CheckCircle className="w-5 h-5 text-green-600" />
                                    <span className="font-medium">Attendance Complete</span>
                                </div>
                            )}
                            {(todayAttendance?.checkInLat || todayAttendance?.checkOutLat) && (
                                <div className="text-green-600" title="Location verified">
                                    <MapPin className="w-5 h-5" />
                                </div>
                            )}
                        </div>
                    </div>
                </Card>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-6">
                <StatCard
                    title="Working Days"
                    value={stats.totalDays}
                    icon={Calendar}
                    color="blue"
                />
                <StatCard
                    title="Present"
                    value={stats.present}
                    icon={CheckCircle}
                    color="green"
                />
                <StatCard
                    title="Absent"
                    value={stats.absent}
                    icon={XCircle}
                    color="red"
                />
                <StatCard
                    title="Half Day"
                    value={stats.halfDay}
                    icon={Clock}
                    color="yellow"
                />
                <StatCard
                    title="Attendance Rate"
                    value={`${stats.attendanceRate}%`}
                    icon={CheckCircle}
                    trend={{ value: 2.5, isPositive: true }}
                    color="purple"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Attendance Records */}
                <div className="lg:col-span-2">
                    <Card title="Attendance Records">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check In</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check Out</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hours</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-4 text-center">
                                                <div className="flex items-center justify-center">
                                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                                    <span className="ml-2 text-gray-600">Loading...</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : attendanceData.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                                                No attendance records found for this month
                                            </td>
                                        </tr>
                                    ) : (
                                        attendanceData.map((record, index) => (
                                            <tr key={index} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {new Date(record.date || record.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(record.status)}`}>
                                                        {formatStatus(record.status)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {formatTime(record.checkIn)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {formatTime(record.checkOut)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                                    {calculateHours(record.checkIn, record.checkOut)}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>

                {/* Summary & Calendar */}
                <div className="space-y-6">
                    <Card title="Monthly Summary">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                                <div className="flex items-center space-x-2">
                                    <CheckCircle className="w-5 h-5 text-green-600" />
                                    <span className="text-sm font-medium text-gray-700">Present Days</span>
                                </div>
                                <span className="text-lg font-bold text-green-600">{stats.present}</span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                                <div className="flex items-center space-x-2">
                                    <XCircle className="w-5 h-5 text-red-600" />
                                    <span className="text-sm font-medium text-gray-700">Absent Days</span>
                                </div>
                                <span className="text-lg font-bold text-red-600">{stats.absent}</span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                                <div className="flex items-center space-x-2">
                                    <Clock className="w-5 h-5 text-yellow-600" />
                                    <span className="text-sm font-medium text-gray-700">Half Days</span>
                                </div>
                                <span className="text-lg font-bold text-yellow-600">{stats.halfDay}</span>
                            </div>

                            <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200">
                                <p className="text-sm text-gray-600 mb-1">Overall Rate</p>
                                <p className="text-3xl font-bold text-blue-600">{stats.attendanceRate}%</p>
                            </div>
                        </div>
                    </Card>

                    <Card title="Quick Actions">
                        <div className="space-y-3">
                            {!todayAttendance ? (
                                <button
                                    onClick={handleCheckIn}
                                    disabled={checkingIn || !employeeId}
                                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {checkingIn ? 'Checking In...' : 'Mark Today\'s Attendance'}
                                </button>
                            ) : !todayAttendance.checkOut ? (
                                <button
                                    onClick={handleCheckOut}
                                    disabled={checkingOut}
                                    className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-lg hover:from-red-700 hover:to-rose-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {checkingOut ? 'Checking Out...' : 'Check Out Now'}
                                </button>
                            ) : (
                                <div className="w-full py-3 bg-green-100 text-green-800 rounded-lg font-medium text-center">
                                    ✓ Attendance Complete for Today
                                </div>
                            )}
                            <button className="w-full py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">
                                Request Leave
                            </button>
                            <button className="w-full py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">
                                View Leave Balance
                            </button>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Team Attendance Overview - Removed as not used */}
        </div>
    );
};

export default AttendanceDashboard;
