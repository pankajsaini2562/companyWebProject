import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
    FiHome, FiUsers, FiBriefcase, FiDollarSign, FiSettings, FiLogOut,
    FiChevronDown, FiChevronRight, FiFileText, FiUserCheck, FiTarget,
    FiCalendar, FiBook, FiAward, FiPieChart, FiTrendingUp, FiBell,
    FiMessageSquare, FiClipboard, FiPackage, FiPercent, FiActivity,
    FiShield, FiDatabase, FiClock
} from 'react-icons/fi';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [expandedSections, setExpandedSections] = useState({});

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    const isActive = (path) => location.pathname === path;

    // Navigation structure based on role
    const getNavStructure = () => {
        const structure = [
            {
                name: 'Dashboard',
                path: `/dashboard/${user?.role?.toLowerCase()}`,
                icon: FiHome,
                roles: ['ADMIN', 'HR', 'EMPLOYEE', 'ACCOUNTS', 'SALES', 'MARKETING', 'PARTNER']
            }
        ];

        // CRM Section
        if (['ADMIN', 'HR', 'EMPLOYEE', 'PARTNER', 'SALES'].includes(user?.role)) {
            structure.push({
                name: 'CRM',
                icon: FiBriefcase,
                roles: ['ADMIN', 'HR', 'EMPLOYEE', 'PARTNER', 'SALES'],
                children: [
                    { name: 'Leads', path: '/crm/leads', icon: FiTarget },
                    { name: 'Clients', path: '/crm/clients', icon: FiUsers },
                    { name: 'Tasks', path: '/crm/tasks', icon: FiClipboard },
                    { name: 'Follow-ups', path: '/crm/followups', icon: FiClock },
                    { name: 'Pipeline', path: '/crm/pipeline', icon: FiActivity },
                    { name: 'Documents', path: '/crm/documents', icon: FiFileText },
                    { name: 'Notes', path: '/crm/notes', icon: FiMessageSquare },
                    { name: 'Application Form', path: '/crm/application', icon: FiFileText }
                ]
            });
        }

        // HR Section
        if (['ADMIN', 'HR'].includes(user?.role)) {
            structure.push({
                name: 'HR',
                icon: FiUsers,
                roles: ['ADMIN', 'HR'],
                children: [
                    { name: 'Employees', path: '/hr/employees', icon: FiUsers },
                    { name: 'Attendance', path: '/hr/attendance', icon: FiUserCheck },
                    { name: 'Leaves', path: '/hr/leaves', icon: FiCalendar },
                    { name: 'Performance', path: '/hr/performance', icon: FiTrendingUp },
                    { name: 'Payroll', path: '/hr/payroll', icon: FiDollarSign },
                    { name: 'Recruitment', path: '/hr/recruitment', icon: FiUsers },
                    { name: 'Training', path: '/hr/training', icon: FiBook },
                    { name: 'Assessments', path: '/hr/assessments', icon: FiAward }
                ]
            });
        } else if (user?.role === 'EMPLOYEE') {
            structure.push({
                name: 'HR',
                icon: FiUsers,
                roles: ['EMPLOYEE'],
                children: [
                    { name: 'My Leaves', path: '/hr/leaves', icon: FiCalendar },
                    { name: 'Leave Application', path: '/hr/leave-application', icon: FiFileText }
                ]
            });
        }

        // Accounting Section
        if (['ADMIN', 'ACCOUNTS'].includes(user?.role)) {
            structure.push({
                name: 'Accounting',
                icon: FiDollarSign,
                roles: ['ADMIN', 'ACCOUNTS'],
                children: [
                    { name: 'Invoices', path: '/accounting/invoices', icon: FiFileText },
                    { name: 'Quotations', path: '/accounting/quotations', icon: FiClipboard },
                    { name: 'Expenses', path: '/accounting/expenses', icon: FiDollarSign },
                    { name: 'Commission', path: '/accounting/commission', icon: FiPercent },
                    { name: 'GST Reports', path: '/accounting/gst-reports', icon: FiPieChart }
                ]
            });
        } else if (user?.role === 'EMPLOYEE') {
            structure.push({
                name: 'Accounting',
                icon: FiDollarSign,
                roles: ['EMPLOYEE'],
                children: [
                    { name: 'My Expenses', path: '/accounting/expenses', icon: FiDollarSign }
                ]
            });
        }

        // Reports Section
        if (['ADMIN', 'SALES', 'ACCOUNTS'].includes(user?.role)) {
            structure.push({
                name: 'Reports',
                icon: FiPieChart,
                roles: ['ADMIN', 'SALES', 'ACCOUNTS'],
                children: [
                    { name: 'Dashboard', path: '/reports/dashboard', icon: FiPieChart },
                    { name: 'Sales Analytics', path: '/reports/sales', icon: FiTrendingUp }
                ]
            });
        }

        // Communications
        structure.push({
            name: 'Communications',
            icon: FiMessageSquare,
            roles: ['ADMIN', 'HR', 'EMPLOYEE', 'ACCOUNTS', 'SALES', 'MARKETING', 'PARTNER'],
            children: [
                { name: 'Internal Chat', path: '/communications/chat', icon: FiMessageSquare }
            ]
        });

        // WFH Section
        structure.push({
            name: 'WFH',
            icon: FiClock,
            roles: ['ADMIN', 'HR', 'EMPLOYEE', 'ACCOUNTS', 'SALES', 'MARKETING', 'PARTNER'],
            children: [
                { name: 'Remote Attendance', path: '/wfh/attendance', icon: FiUserCheck }
            ]
        });

        // Admin Section
        if (user?.role === 'ADMIN') {
            structure.push({
                name: 'Admin',
                icon: FiShield,
                roles: ['ADMIN'],
                children: [
                    { name: 'Users', path: '/admin/users', icon: FiUsers },
                    { name: 'Roles', path: '/admin/roles', icon: FiShield },
                    { name: 'Audit Logs', path: '/admin/audit-logs', icon: FiDatabase },
                    { name: 'Settings', path: '/admin/settings', icon: FiSettings },
                    { name: 'System Settings', path: '/admin/system-settings', icon: FiSettings }
                ]
            });
        }

        // Notifications
        structure.push({
            name: 'Notifications',
            path: '/dashboard/notifications',
            icon: FiBell,
            roles: ['ADMIN', 'HR', 'EMPLOYEE', 'ACCOUNTS', 'SALES', 'MARKETING', 'PARTNER']
        });

        return structure.filter(item => !item.roles || item.roles.includes(user?.role));
    };

    const navStructure = getNavStructure();

    return (
        <div className="h-screen w-64 bg-gray-900 text-white flex flex-col overflow-hidden">
            {/* Logo */}
            <div className="p-6 border-b border-gray-800 flex-shrink-0">
                <h1 className="text-2xl font-bold">CRM System</h1>
                <p className="text-sm text-gray-400 mt-1">{user?.role}</p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {navStructure.map((item) => (
                    <div key={item.name}>
                        {item.children ? (
                            // Expandable section
                            <div>
                                <button
                                    onClick={() => toggleSection(item.name)}
                                    className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <item.icon className="w-5 h-5" />
                                        <span>{item.name}</span>
                                    </div>
                                    {expandedSections[item.name] ? (
                                        <FiChevronDown className="w-4 h-4" />
                                    ) : (
                                        <FiChevronRight className="w-4 h-4" />
                                    )}
                                </button>
                                {expandedSections[item.name] && (
                                    <div className="ml-4 mt-1 space-y-1">
                                        {item.children.map((child) => (
                                            <Link
                                                key={child.path}
                                                to={child.path}
                                                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${isActive(child.path)
                                                        ? 'bg-blue-600 text-white'
                                                        : 'hover:bg-gray-800'
                                                    }`}
                                            >
                                                <child.icon className="w-4 h-4" />
                                                <span className="text-sm">{child.name}</span>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            // Direct link
                            <Link
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive(item.path)
                                        ? 'bg-blue-600 text-white'
                                        : 'hover:bg-gray-800'
                                    }`}
                            >
                                <item.icon className="w-5 h-5" />
                                <span>{item.name}</span>
                            </Link>
                        )}
                    </div>
                ))}
            </nav>

            {/* User Info & Logout */}
            <div className="p-4 border-t border-gray-800 flex-shrink-0">
                <div className="mb-3 px-4">
                    <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                    <p className="text-sm text-gray-400">{user?.email}</p>
                </div>
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors text-red-400"
                >
                    <FiLogOut className="w-5 h-5" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
}
