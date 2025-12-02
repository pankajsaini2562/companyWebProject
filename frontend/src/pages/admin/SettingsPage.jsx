import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/apiService';
import toast from 'react-hot-toast';
import { FiSave } from 'react-icons/fi';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('company');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState({
        company: {
            name: '',
            logo: '',
            address: '',
            city: '',
            state: '',
            country: '',
            postalCode: '',
            phone: '',
            email: '',
            website: '',
            taxId: ''
        },
        system: {
            dateFormat: 'DD/MM/YYYY',
            timeZone: 'Asia/Kolkata',
            currency: 'INR',
            fiscalYearStart: 'April',
            language: 'en'
        },
        email: {
            smtpHost: '',
            smtpPort: '',
            smtpUser: '',
            smtpPassword: '',
            fromEmail: '',
            fromName: ''
        },
        notifications: {
            emailNotifications: true,
            smsNotifications: false,
            pushNotifications: true,
            leaveApproval: true,
            invoiceReminders: true,
            taskAssignment: true
        }
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await adminAPI.getSettings();
            if (response.data) {
                setSettings(prev => ({ ...prev, ...response.data }));
            }
        } catch (error) {
            console.error('Failed to fetch settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (category, field, value) => {
        setSettings(prev => ({
            ...prev,
            [category]: {
                ...prev[category],
                [field]: value
            }
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await adminAPI.updateSettings(settings);
            toast.success('Settings saved successfully');
        } catch (error) {
            toast.error('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    const tabs = [
        { id: 'company', label: 'Company Information' },
        { id: 'system', label: 'System Settings' },
        { id: 'email', label: 'Email Settings' },
        { id: 'notifications', label: 'Notifications' }
    ];

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                    <p className="text-gray-600 mt-1">Manage your system settings</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="btn-primary flex items-center gap-2"
                >
                    <FiSave />
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="flex space-x-8">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                                    ? 'border-primary-500 text-primary-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            <div className="card">
                {/* Company Information */}
                {activeTab === 'company' && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold">Company Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Company Name
                                </label>
                                <input
                                    type="text"
                                    value={settings.company.name}
                                    onChange={(e) => handleChange('company', 'name', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={settings.company.email}
                                    onChange={(e) => handleChange('company', 'email', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    value={settings.company.phone}
                                    onChange={(e) => handleChange('company', 'phone', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Website
                                </label>
                                <input
                                    type="url"
                                    value={settings.company.website}
                                    onChange={(e) => handleChange('company', 'website', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Address
                                </label>
                                <textarea
                                    value={settings.company.address}
                                    onChange={(e) => handleChange('company', 'address', e.target.value)}
                                    rows="3"
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    City
                                </label>
                                <input
                                    type="text"
                                    value={settings.company.city}
                                    onChange={(e) => handleChange('company', 'city', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    State
                                </label>
                                <input
                                    type="text"
                                    value={settings.company.state}
                                    onChange={(e) => handleChange('company', 'state', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Country
                                </label>
                                <input
                                    type="text"
                                    value={settings.company.country}
                                    onChange={(e) => handleChange('company', 'country', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Postal Code
                                </label>
                                <input
                                    type="text"
                                    value={settings.company.postalCode}
                                    onChange={(e) => handleChange('company', 'postalCode', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Tax ID / GST Number
                                </label>
                                <input
                                    type="text"
                                    value={settings.company.taxId}
                                    onChange={(e) => handleChange('company', 'taxId', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* System Settings */}
                {activeTab === 'system' && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold">System Settings</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Date Format
                                </label>
                                <select
                                    value={settings.system.dateFormat}
                                    onChange={(e) => handleChange('system', 'dateFormat', e.target.value)}
                                    className="input-field"
                                >
                                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Time Zone
                                </label>
                                <select
                                    value={settings.system.timeZone}
                                    onChange={(e) => handleChange('system', 'timeZone', e.target.value)}
                                    className="input-field"
                                >
                                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                                    <option value="America/New_York">America/New York (EST)</option>
                                    <option value="Europe/London">Europe/London (GMT)</option>
                                    <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Currency
                                </label>
                                <select
                                    value={settings.system.currency}
                                    onChange={(e) => handleChange('system', 'currency', e.target.value)}
                                    className="input-field"
                                >
                                    <option value="INR">INR (₹)</option>
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="GBP">GBP (£)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Fiscal Year Start
                                </label>
                                <select
                                    value={settings.system.fiscalYearStart}
                                    onChange={(e) => handleChange('system', 'fiscalYearStart', e.target.value)}
                                    className="input-field"
                                >
                                    <option value="January">January</option>
                                    <option value="April">April</option>
                                    <option value="July">July</option>
                                    <option value="October">October</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Language
                                </label>
                                <select
                                    value={settings.system.language}
                                    onChange={(e) => handleChange('system', 'language', e.target.value)}
                                    className="input-field"
                                >
                                    <option value="en">English</option>
                                    <option value="hi">Hindi</option>
                                    <option value="es">Spanish</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {/* Email Settings */}
                {activeTab === 'email' && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold">Email Configuration</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    SMTP Host
                                </label>
                                <input
                                    type="text"
                                    value={settings.email.smtpHost}
                                    onChange={(e) => handleChange('email', 'smtpHost', e.target.value)}
                                    className="input-field"
                                    placeholder="smtp.gmail.com"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    SMTP Port
                                </label>
                                <input
                                    type="number"
                                    value={settings.email.smtpPort}
                                    onChange={(e) => handleChange('email', 'smtpPort', e.target.value)}
                                    className="input-field"
                                    placeholder="587"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    SMTP Username
                                </label>
                                <input
                                    type="text"
                                    value={settings.email.smtpUser}
                                    onChange={(e) => handleChange('email', 'smtpUser', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    SMTP Password
                                </label>
                                <input
                                    type="password"
                                    value={settings.email.smtpPassword}
                                    onChange={(e) => handleChange('email', 'smtpPassword', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    From Email
                                </label>
                                <input
                                    type="email"
                                    value={settings.email.fromEmail}
                                    onChange={(e) => handleChange('email', 'fromEmail', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    From Name
                                </label>
                                <input
                                    type="text"
                                    value={settings.email.fromName}
                                    onChange={(e) => handleChange('email', 'fromName', e.target.value)}
                                    className="input-field"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Notifications */}
                {activeTab === 'notifications' && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold">Notification Preferences</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">Email Notifications</p>
                                    <p className="text-sm text-gray-500">Receive notifications via email</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={settings.notifications.emailNotifications}
                                        onChange={(e) => handleChange('notifications', 'emailNotifications', e.target.checked)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                </label>
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">SMS Notifications</p>
                                    <p className="text-sm text-gray-500">Receive notifications via SMS</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={settings.notifications.smsNotifications}
                                        onChange={(e) => handleChange('notifications', 'smsNotifications', e.target.checked)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                </label>
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">Push Notifications</p>
                                    <p className="text-sm text-gray-500">Receive push notifications in browser</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={settings.notifications.pushNotifications}
                                        onChange={(e) => handleChange('notifications', 'pushNotifications', e.target.checked)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                </label>
                            </div>
                            <hr className="my-4" />
                            <h4 className="font-semibold">Notification Types</h4>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">Leave Approval Requests</p>
                                    <p className="text-sm text-gray-500">Get notified about leave requests</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={settings.notifications.leaveApproval}
                                        onChange={(e) => handleChange('notifications', 'leaveApproval', e.target.checked)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                </label>
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">Invoice Reminders</p>
                                    <p className="text-sm text-gray-500">Get reminded about pending invoices</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={settings.notifications.invoiceReminders}
                                        onChange={(e) => handleChange('notifications', 'invoiceReminders', e.target.checked)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                </label>
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">Task Assignments</p>
                                    <p className="text-sm text-gray-500">Get notified when assigned to tasks</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={settings.notifications.taskAssignment}
                                        onChange={(e) => handleChange('notifications', 'taskAssignment', e.target.checked)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                </label>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
