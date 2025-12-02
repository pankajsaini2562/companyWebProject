import React, { useState, useEffect } from 'react';
import { Calendar, FileText, Send, AlertCircle } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import toast from 'react-hot-toast';
import { leaveAPI, hrAPI } from '../../services/apiService';
import { useAuth } from '../../context/AuthContext';

const LeaveApplication = () => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        leaveType: '',
        startDate: '',
        endDate: '',
        reason: '',
        halfDay: false,
        session: 'full'
    });

    const [leaveBalance, setLeaveBalance] = useState({
        casual: 0,
        sick: 0,
        earned: 0,
        unpaid: 0
    });

    const [recentApplications, setRecentApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLeaveData();
    }, []);

    const fetchLeaveData = async () => {
        try {
            setLoading(true);
            // Get employee ID from current user
            const empResponse = await hrAPI.getEmployees({ search: user.email, limit: 1 });
            if (empResponse.employees?.length > 0) {
                const employeeId = empResponse.employees[0].id;

                // Fetch leave balance and recent applications in parallel
                const [balanceRes, leavesRes] = await Promise.all([
                    leaveAPI.getLeaveBalance(employeeId),
                    leaveAPI.getLeaves({ employeeId, limit: 5 })
                ]);

                if (balanceRes.data) {
                    setLeaveBalance(balanceRes.data);
                }
                setRecentApplications(leavesRes.leaves || []);
            }
        } catch (error) {
            console.error('Failed to fetch leave data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const calculateDays = () => {
        if (formData.startDate && formData.endDate) {
            const start = new Date(formData.startDate);
            const end = new Date(formData.endDate);
            const diffTime = Math.abs(end - start);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            return formData.halfDay ? 0.5 : diffDays;
        }
        return 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await leaveAPI.applyLeave({
                type: formData.leaveType.toUpperCase(),
                fromDate: formData.startDate,
                toDate: formData.endDate,
                days: calculateDays(),
                reason: formData.reason
            });
            toast.success('Leave application submitted successfully!');
            // Reset form
            setFormData({
                leaveType: '',
                startDate: '',
                endDate: '',
                reason: '',
                halfDay: false,
                session: 'full'
            });
            // Refresh data
            fetchLeaveData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit leave application');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Approved': return 'bg-green-100 text-green-800';
            case 'Pending': return 'bg-yellow-100 text-yellow-800';
            case 'Rejected': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div>
            <PageHeader
                title="Leave Application"
                description="Apply for leave and manage your leave requests"
                breadcrumbs={[
                    { label: 'HR', path: '/hr/employees' },
                    { label: 'Leave Application' }
                ]}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Leave Balance Cards */}
                {[
                    { type: 'Casual Leave', balance: leaveBalance.casual, color: 'blue' },
                    { type: 'Sick Leave', balance: leaveBalance.sick, color: 'green' },
                    { type: 'Earned Leave', balance: leaveBalance.earned, color: 'purple' }
                ].map((leave, index) => (
                    <Card key={index} padding={false} className="p-6 bg-gradient-to-br from-gray-50 to-white">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">{leave.type}</p>
                                <p className="text-3xl font-bold text-gray-900">{leave.balance}</p>
                                <p className="text-xs text-gray-500 mt-1">days available</p>
                            </div>
                            <div className={`p-3 bg-${leave.color}-100 rounded-lg`}>
                                <Calendar className={`w-8 h-8 text-${leave.color}-600`} />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Application Form */}
                <div className="lg:col-span-2">
                    <Card title="New Leave Application">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Leave Type *
                                </label>
                                <select
                                    name="leaveType"
                                    value={formData.leaveType}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    required
                                >
                                    <option value="">Select Leave Type</option>
                                    <option value="casual">Casual Leave ({leaveBalance.casual} available)</option>
                                    <option value="sick">Sick Leave ({leaveBalance.sick} available)</option>
                                    <option value="earned">Earned Leave ({leaveBalance.earned} available)</option>
                                    <option value="unpaid">Unpaid Leave</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Start Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="startDate"
                                        value={formData.startDate}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        End Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="endDate"
                                        value={formData.endDate}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex items-center space-x-4">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="halfDay"
                                        checked={formData.halfDay}
                                        onChange={handleChange}
                                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                    />
                                    <span className="text-sm font-medium text-gray-700">Half Day Leave</span>
                                </label>

                                {formData.halfDay && (
                                    <select
                                        name="session"
                                        value={formData.session}
                                        onChange={handleChange}
                                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                    >
                                        <option value="morning">Morning Session</option>
                                        <option value="afternoon">Afternoon Session</option>
                                    </select>
                                )}
                            </div>

                            {calculateDays() > 0 && (
                                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                    <p className="text-sm font-medium text-blue-900">
                                        Total Leave Duration: <span className="text-lg font-bold">{calculateDays()}</span> day(s)
                                    </p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Reason *
                                </label>
                                <textarea
                                    name="reason"
                                    value={formData.reason}
                                    onChange={handleChange}
                                    rows="4"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                    placeholder="Please provide a reason for your leave..."
                                    required
                                />
                            </div>

                            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start space-x-3">
                                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-gray-700">
                                    Please ensure you apply for leave at least 2 days in advance for planned leaves.
                                    Emergency leaves should be reported to your manager immediately.
                                </p>
                            </div>

                            <button
                                type="submit"
                                className="w-full flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 font-medium"
                            >
                                <Send className="w-5 h-5" />
                                <span>Submit Leave Application</span>
                            </button>
                        </form>
                    </Card>
                </div>

                {/* Leave Policy & Guidelines */}
                <div className="space-y-6">
                    <Card title="Leave Policy">
                        <div className="space-y-4 text-sm">
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <p className="font-semibold text-gray-900 mb-2">Casual Leave</p>
                                <p className="text-gray-600">12 days per year, can be taken with 1-day notice</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <p className="font-semibold text-gray-900 mb-2">Sick Leave</p>
                                <p className="text-gray-600">10 days per year, medical certificate required for 3+ days</p>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-lg">
                                <p className="font-semibold text-gray-900 mb-2">Earned Leave</p>
                                <p className="text-gray-600">15 days per year, advance notice of 5 days required</p>
                            </div>
                        </div>
                    </Card>

                    <Card title="Quick Tips">
                        <ul className="space-y-2 text-sm text-gray-600">
                            <li className="flex items-start space-x-2">
                                <span className="text-blue-600 mt-1">•</span>
                                <span>Plan your leaves in advance</span>
                            </li>
                            <li className="flex items-start space-x-2">
                                <span className="text-blue-600 mt-1">•</span>
                                <span>Check with your team before applying</span>
                            </li>
                            <li className="flex items-start space-x-2">
                                <span className="text-blue-600 mt-1">•</span>
                                <span>Ensure work handover is complete</span>
                            </li>
                            <li className="flex items-start space-x-2">
                                <span className="text-blue-600 mt-1">•</span>
                                <span>Update your calendar status</span>
                            </li>
                        </ul>
                    </Card>
                </div>
            </div>

            {/* Recent Applications */}
            <Card title="Recent Leave Applications" className="mt-6">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Approver</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {recentApplications.map((app) => (
                                <tr key={app.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {app.type}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{app.dates}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{app.days}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(app.status)}`}>
                                            {app.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{app.approver}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default LeaveApplication;
