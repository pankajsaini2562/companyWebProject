import { useState, useEffect } from 'react';
import { FiSettings, FiCheck, FiX, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function APIIntegrationSettings() {
    const [integrations, setIntegrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingIntegration, setEditingIntegration] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [testing, setTesting] = useState(false);

    const [formData, setFormData] = useState({
        apiKey: '',
        apiSecret: '',
        webhookUrl: '',
        additionalConfig: ''
    });

    // Mock integrations
    const mockIntegrations = [
        {
            id: '1',
            name: 'WhatsApp API',
            type: 'WHATSAPP',
            isEnabled: true,
            lastTested: new Date().toISOString(),
            testStatus: 'SUCCESS'
        },
        {
            id: '2',
            name: 'Email Service (SMTP)',
            type: 'EMAIL',
            isEnabled: true,
            lastTested: new Date(Date.now() - 86400000).toISOString(),
            testStatus: 'SUCCESS'
        },
        {
            id: '3',
            name: 'SMS Gateway',
            type: 'SMS',
            isEnabled: false,
            lastTested: null,
            testStatus: null
        },
        {
            id: '4',
            name: 'Cloud Storage (S3)',
            type: 'STORAGE',
            isEnabled: true,
            lastTested: new Date(Date.now() - 3600000).toISOString(),
            testStatus: 'FAILED'
        },
        {
            id: '5',
            name: 'Payment Gateway',
            type: 'PAYMENT',
            isEnabled: false,
            lastTested: null,
            testStatus: null
        }
    ];

    useEffect(() => {
        fetchIntegrations();
    }, []);

    const fetchIntegrations = async () => {
        setLoading(true);
        try {
            // TODO: Replace with actual API call
            setTimeout(() => {
                setIntegrations(mockIntegrations);
                setLoading(false);
            }, 500);
        } catch (error) {
            console.error('Failed to fetch integrations:', error);
            toast.error('Failed to load integrations');
            setLoading(false);
        }
    };

    const handleEdit = (integration) => {
        setEditingIntegration(integration);
        setFormData({
            apiKey: '',
            apiSecret: '',
            webhookUrl: '',
            additionalConfig: ''
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // TODO: Update API call
            toast.success('Integration settings updated successfully!');
            setShowModal(false);
            setEditingIntegration(null);
            fetchIntegrations();
        } catch (error) {
            toast.error('Failed to update integration settings');
        }
    };

    const handleToggle = async (id, currentStatus) => {
        try {
            // TODO: Toggle API call
            toast.success(`Integration ${currentStatus ? 'disabled' : 'enabled'} successfully!`);
            fetchIntegrations();
        } catch (error) {
            toast.error('Failed to toggle integration');
        }
    };

    const handleTest = async (id) => {
        setTesting(true);
        try {
            // TODO: Test API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            toast.success('Connection test successful!');
            fetchIntegrations();
        } catch (error) {
            toast.error('Connection test failed');
        } finally {
            setTesting(false);
        }
    };

    const getStatusBadge = (status) => {
        if (!status) return null;

        if (status === 'SUCCESS') {
            return (
                <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                    <FiCheck className="w-3 h-3" />
                    Connected
                </span>
            );
        }

        return (
            <span className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                <FiX className="w-3 h-3" />
                Failed
            </span>
        );
    };

    const getTypeIcon = (type) => {
        return '🔌';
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
            <h1 className="text-3xl font-bold text-gray-900 mb-8">API Integration Settings</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {integrations.map((integration) => (
                    <div key={integration.id} className="card hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="text-3xl">{getTypeIcon(integration.type)}</div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">{integration.name}</h3>
                                    <p className="text-sm text-gray-500">{integration.type}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => handleToggle(integration.id, integration.isEnabled)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${integration.isEnabled ? 'bg-primary-600' : 'bg-gray-300'
                                    }`}
                            >
                                <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${integration.isEnabled ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                />
                            </button>
                        </div>

                        {integration.lastTested && (
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm text-gray-600">
                                    Last tested: {new Date(integration.lastTested).toLocaleString()}
                                </span>
                                {getStatusBadge(integration.testStatus)}
                            </div>
                        )}

                        <div className="flex gap-2">
                            <button
                                onClick={() => handleEdit(integration)}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <FiSettings className="w-4 h-4" />
                                Configure
                            </button>
                            <button
                                onClick={() => handleTest(integration.id)}
                                disabled={!integration.isEnabled || testing}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <FiRefreshCw className={`w-4 h-4 ${testing ? 'animate-spin' : ''}`} />
                                Test
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Configuration Modal */}
            {showModal && editingIntegration && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
                        <div className="flex justify-between items-center border-b px-6 py-4">
                            <h3 className="text-xl font-semibold text-gray-900">
                                Configure {editingIntegration.name}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    setEditingIntegration(null);
                                }}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <FiX className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                                <p className="text-sm text-yellow-800">
                                    <strong>Security Notice:</strong> API credentials are encrypted before storage.
                                    Never share your API keys with unauthorized parties.
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    API Key <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="password"
                                    value={formData.apiKey}
                                    onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                                    required
                                    placeholder="Enter API key"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    API Secret <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="password"
                                    value={formData.apiSecret}
                                    onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })}
                                    required
                                    placeholder="Enter API secret"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>

                            {editingIntegration.type === 'WHATSAPP' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Webhook URL
                                    </label>
                                    <input
                                        type="url"
                                        value={formData.webhookUrl}
                                        onChange={(e) => setFormData({ ...formData, webhookUrl: e.target.value })}
                                        placeholder="https://your-domain.com/webhook"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Additional Configuration (JSON)
                                </label>
                                <textarea
                                    value={formData.additionalConfig}
                                    onChange={(e) => setFormData({ ...formData, additionalConfig: e.target.value })}
                                    rows="4"
                                    placeholder='{"timeout": 30000, "retries": 3}'
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        setEditingIntegration(null);
                                    }}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                                >
                                    Save Configuration
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
