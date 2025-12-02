import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, Clock, CheckCircle, XCircle } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const NotificationsCenter = () => {
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        // Simulate API call
        setTimeout(() => {
            setNotifications([
                {
                    id: 1,
                    type: 'success',
                    title: 'Lead Converted',
                    message: 'ABC Corp lead has been successfully converted to a client',
                    time: '5 minutes ago',
                    read: false,
                },
                {
                    id: 2,
                    type: 'warning',
                    title: 'Payment Pending',
                    message: 'Invoice #INV-2024-156 payment is overdue by 3 days',
                    time: '1 hour ago',
                    read: false,
                },
                {
                    id: 3,
                    type: 'info',
                    title: 'New Lead Assigned',
                    message: 'You have been assigned a new lead: XYZ Industries',
                    time: '2 hours ago',
                    read: true,
                },
                {
                    id: 4,
                    type: 'error',
                    title: 'Task Overdue',
                    message: 'Follow-up call with Tech Solutions is overdue',
                    time: '3 hours ago',
                    read: false,
                },
                {
                    id: 5,
                    type: 'success',
                    title: 'Attendance Approved',
                    message: 'Your attendance for November has been approved',
                    time: '5 hours ago',
                    read: true,
                },
                {
                    id: 6,
                    type: 'info',
                    title: 'Meeting Scheduled',
                    message: 'Team meeting scheduled for tomorrow at 10:00 AM',
                    time: '1 day ago',
                    read: true,
                },
            ]);
            setLoading(false);
        }, 800);
    }, []);

    const getIcon = (type) => {
        switch (type) {
            case 'success':
                return <CheckCircle className="w-5 h-5 text-green-600" />;
            case 'warning':
                return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
            case 'error':
                return <XCircle className="w-5 h-5 text-red-600" />;
            default:
                return <Bell className="w-5 h-5 text-blue-600" />;
        }
    };

    const getBgColor = (type) => {
        switch (type) {
            case 'success':
                return 'bg-green-50';
            case 'warning':
                return 'bg-yellow-50';
            case 'error':
                return 'bg-red-50';
            default:
                return 'bg-blue-50';
        }
    };

    const filteredNotifications = filter === 'all'
        ? notifications
        : filter === 'unread'
            ? notifications.filter(n => !n.read)
            : notifications.filter(n => n.read);

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    return (
        <div>
            <PageHeader
                title="Notifications Center"
                description={`You have ${unreadCount} unread notifications`}
                actions={
                    <button
                        onClick={markAllRead}
                        className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                        Mark all as read
                    </button>
                }
            />

            {/* Filters */}
            <div className="flex space-x-2 mb-6">
                {['all', 'unread', 'read'].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${filter === f
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                            }`}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                        {f === 'unread' && unreadCount > 0 && (
                            <span className="ml-2 bg-white text-blue-600 px-2 py-0.5 rounded-full text-xs">
                                {unreadCount}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Notifications List */}
            <Card>
                <div className="divide-y divide-gray-200">
                    {filteredNotifications.length === 0 ? (
                        <div className="text-center py-12">
                            <Bell className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                            <p className="text-gray-600">No notifications found</p>
                        </div>
                    ) : (
                        filteredNotifications.map((notification) => (
                            <div
                                key={notification.id}
                                className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${!notification.read ? 'bg-blue-50' : ''
                                    }`}
                            >
                                <div className="flex items-start space-x-3">
                                    <div className={`p-2 rounded-lg ${getBgColor(notification.type)}`}>
                                        {getIcon(notification.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between">
                                            <p className={`text-sm font-semibold ${!notification.read ? 'text-gray-900' : 'text-gray-700'
                                                }`}>
                                                {notification.title}
                                            </p>
                                            {!notification.read && (
                                                <span className="w-2 h-2 bg-blue-600 rounded-full ml-2 mt-1" />
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {notification.message}
                                        </p>
                                        <div className="flex items-center mt-2 text-xs text-gray-500">
                                            <Clock className="w-3 h-3 mr-1" />
                                            {notification.time}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </Card>
        </div>
    );
};

export default NotificationsCenter;
