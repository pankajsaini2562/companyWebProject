import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const TwoFactorSetup = () => {
    const [step, setStep] = useState(1); // 1: Generate, 2: Verify
    const [qrCode, setQrCode] = useState('');
    const [secret, setSecret] = useState('');
    const [backupCodes, setBackupCodes] = useState([]);
    const [verificationCode, setVerificationCode] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        initiate2FA();
    }, []);

    const initiate2FA = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/v1/auth/setup-2fa', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const data = await response.json();
            if (data.success) {
                setQrCode(data.data.qrCode);
                setSecret(data.data.manualEntryKey);
            } else {
                toast.error('Failed to initialize 2FA');
            }
        } catch (error) {
            toast.error('Failed to load 2FA setup');
        }
    };

    const handleEnable2FA = async (e) => {
        e.preventDefault();

        if (verificationCode.length !== 6) {
            toast.error('Please enter a 6-digit code');
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/v1/auth/enable-2fa', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ token: verificationCode }),
            });

            const data = await response.json();
            if (data.success) {
                setBackupCodes(data.data.backupCodes);
                setStep(3);
                toast.success('2FA enabled successfully');
            } else {
                toast.error(data.message || 'Invalid verification code');
                setVerificationCode('');
            }
        } catch (error) {
            toast.error('Failed to enable 2FA');
        } finally {
            setLoading(false);
        }
    };

    const copySecret = () => {
        navigator.clipboard.writeText(secret);
        toast.success('Secret key copied to clipboard');
    };

    const downloadBackupCodes = () => {
        const text = backupCodes.join('\n');
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = '2fa-backup-codes.txt';
        a.click();
        toast.success('Backup codes downloaded');
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Two-Factor Authentication Setup
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        {step === 1 && 'Scan the QR code with your authenticator app'}
                        {step === 2 && 'Enter the verification code from your app'}
                        {step === 3 && 'Save your backup codes'}
                    </p>
                </div>

                {step <= 2 && (
                    <div className="mt-8 space-y-6">
                        {/* QR Code */}
                        <div className="bg-white p-6 rounded-lg shadow">
                            <div className="flex justify-center mb-4">
                                {qrCode ? (
                                    <img src={qrCode} alt="2FA QR Code" className="w-64 h-64" />
                                ) : (
                                    <div className="w-64 h-64 bg-gray-100 animate-pulse rounded"></div>
                                )}
                            </div>

                            <div className="text-center">
                                <p className="text-sm text-gray-600 mb-2">Or enter this key manually:</p>
                                <div className="flex items-center justify-center gap-2">
                                    <code className="bg-gray-100 px-3 py-2 rounded text-sm break-all">
                                        {secret}
                                    </code>
                                    <button
                                        onClick={copySecret}
                                        className="text-blue-600 hover:text-blue-800"
                                        title="Copy key"
                                    >
                                        Copy
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Verification Form */}
                        <form onSubmit={handleEnable2FA} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Verification Code
                                </label>
                                <input
                                    type="text"
                                    maxLength="6"
                                    value={verificationCode}
                                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                                    placeholder="Enter 6-digit code"
                                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || verificationCode.length !== 6}
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Verifying...' : 'Enable 2FA'}
                            </button>
                        </form>
                    </div>
                )}

                {step === 3 && (
                    <div className="mt-8 space-y-6">
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm text-yellow-700 font-medium">
                                        Important: Save your backup codes!
                                    </p>
                                    <p className="text-xs text-yellow-700 mt-1">
                                        Use these codes if you lose access to your authenticator app
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium mb-4">Your Backup Codes</h3>
                            <div className="grid grid-cols-2 gap-2">
                                {backupCodes.map((code, index) => (
                                    <code key={index} className="bg-gray-100 px-3 py-2 rounded text-sm text-center">
                                        {code}
                                    </code>
                                ))}
                            </div>
                            <button
                                onClick={downloadBackupCodes}
                                className="mt-4 w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded"
                            >
                                Download Backup Codes
                            </button>
                        </div>

                        <button
                            onClick={() => navigate('/dashboard')}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded"
                        >
                            Continue to Dashboard
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TwoFactorSetup;
