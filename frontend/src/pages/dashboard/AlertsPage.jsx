import React, { useState, useEffect } from 'react';
import { AlertCircle, Clock, UserX, FileX, DollarSign } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AlertsPage = () => {
    const [loading, setLoading] = useState(true);
    const [alerts, setAlerts] = useState([]);

    useEffect(() => {
        // Simulate API call
        setTimeout(() => {
            setAlerts([
                {
                    id: 1,
                    type: 'deadline',
                    icon: Clock,
                    title: 'Proposal Deadline Today',
                    description: 'Submit proposal for ABC Corp by 5:00 PM',
                    priority: 'high',
                    time: '2 hours left',
                },
                {
                    id: 2,
                    type: 'approval',
                    icon: FileX,
                    title: 'Pending Approvals',
                    description: '5 leave requests awaiting your approval',
                    priority: 'medium',
                    actionUrl: '/hr/leaves',
                },
                {
                    id: 3,
                    type: 'lead',
                    icon: UserX,
                    title: 'Inactive Leads',
                    description: '12 leads have no activity in the last 7 days',
                    priority: 'medium',
                    actionUrl: '/crm/leads',
                },
                {
                    id: 4,
                    type: 'payment',
                    icon: DollarSign,
                    title: 'Overdue Payments',
                    description: '3 invoices are overdue totaling ₹2.5L',
                    priority: 'high',
                    actionUrl: '/accounting/invoices',
                },
                {
                    id: 5,
                    type: 'deadline',
                    icon: Clock,
                    title: 'Task Due Tomorrow',
                    description: 'Follow-up with 8 clients scheduled for tomorrow',
                    priority: 'low',
                    actionUrl: '/crm/tasks',
                },
            ]);
            setLoading(false);
        }, 800);
    }, []);

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high':
                return {
                    bg: 'bg-red-50',
                    border: 'border-red-200',
                    text: 'text-red-800',
                    badge: 'bg-red-100 text-red-800',
                };
            case 'medium':
                return {
                    bg: 'bg-yellow-50',
                    border: 'border-yellow-200',
                    text: 'text-yellow-800',
                    badge: 'bg-yellow-100 text-yellow-800',
                };
            default:
                return {
                    bg: 'bg-blue-50',
                    border: 'border-blue-200',
                    text: 'text-blue-800',
                    badge: 'bg-blue-100 text-blue-800',
                };
        }
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    const highPriorityCount = alerts.filter(a => a.priority === 'high').length;

    return (
        <div>
            <PageHeader
                title="Alerts & Reminders"
                description={`${highPriorityCount} high priority alerts require your attention`}
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-2xl font-bold text-red-900">
                                {alerts.filter(a => a.priority === 'high').length}
                            </p>
                            <p className="text-sm text-red-700">High Priority</p>
                        </div>
                        <AlertCircle className="w-8 h-8 text-red-600" />
                    </div>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-2xl font-bold text-yellow-900">
                                {alerts.filter(a => a.priority === 'medium').length}
                            </p>
                            <p className="text-sm text-yellow-700">Medium Priority</p>
                        </div>
                        <AlertCircle className="w-8 h-8 text-yellow-600" />
                    </div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-2xl font-bold text-blue-900">
                                {alerts.filter(a => a.priority === 'low').length}
                            </p>
                            <p className="text-sm text-blue-700">Low Priority</p>
                        </div>
                        <AlertCircle className="w-8 h-8 text-blue-600" />
                    </div>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{alerts.length}</p>
                            <p className="text-sm text-gray-700">Total Alerts</p>
                        </div>
                        <AlertCircle className="w-8 h-8 text-gray-600" />
                    </div>
                </div>
            </div>

            {/* Alerts List */}
            <Card title="All Alerts">
                <div className="space-y-3">
                    {alerts.map((alert) => {
                        const colors = getPriorityColor(alert.priority);
                        const Icon = alert.icon;

                        return (
                            <div
                                key={alert.id}
                                className={`p-4 rounded-lg border ${colors.bg} ${colors.border}`}
                            >
                                <div className="flex items-start space-x-3">
                                    <div className={`p-2 rounded-lg bg-white`}>
                                        <Icon className={`w-5 h-5 ${colors.text}`} />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between mb-1">
                                            <h4 className={`font-semibold ${colors.text}`}>
                                                {alert.title}
                                            </h4>
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors.badge}`}>
                                                {alert.priority.toUpperCase()}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-700 mb-2">
                                            {alert.description}
                                        </p>
                                        {alert.time && (
                                            <p className="text-xs text-gray-600 mb-2">
                                                <Clock className="w-3 h-3 inline mr-1" />
                                                {alert.time}
                                            </p>
                                        )}
                                        {alert.actionUrl && (
                                            <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
                                                View Details →
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Card>
        </div>
    );
};

export default AlertsPage;
