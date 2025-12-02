import { useState, useEffect } from 'react';
import { FiDatabase, FiDownload, FiUpload, FiRefreshCw, FiTrash2, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function BackupRestorePage() {
    const [backups, setBackups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [restoring, setRestoring] = useState(false);

    // Mock backups
    const mockBackups = [
        {
            id: '1',
            fileName: 'backup_2024-12-01_20-30.sql',
            filePath: '/backups/backup_2024-12-01_20-30.sql',
            fileSize: 15728640, // 15 MB
            status: 'COMPLETED',
            createdBy: 'Admin User',
            createdAt: new Date().toISOString()
        },
        {
            id: '2',
            fileName: 'backup_2024-11-30_18-00.sql',
            filePath: '/backups/backup_2024-11-30_18-00.sql',
            fileSize: 14680064, // 14 MB
            status: 'COMPLETED',
            createdBy: 'Admin User',
            createdAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
            id: '3',
            fileName: 'backup_2024-11-29_18-00.sql',
            filePath: '/backups/backup_2024-11-29_18-00.sql',
            fileSize: 14155776, // 13.5 MB
            status: 'COMPLETED',
            createdBy: 'System (Scheduled)',
            createdAt: new Date(Date.now() - 172800000).toISOString()
        }
    ];

    useEffect(() => {
        fetchBackups();
    }, []);

    const fetchBackups = async () => {
        setLoading(true);
        try {
            // TODO: Replace with actual API call
            setTimeout(() => {
                setBackups(mockBackups);
                setLoading(false);
            }, 500);
        } catch (error) {
            console.error('Failed to fetch backups:', error);
            toast.error('Failed to load backups');
            setLoading(false);
        }
    };

    const createBackup = async () => {
        if (!confirm('Create a new database backup? This may take a few minutes.')) return;

        setCreating(true);
        try {
            // TODO: Create backup API call
            await new Promise(resolve => setTimeout(resolve, 3000));
            toast.success('Backup created successfully!');
            fetchBackups();
        } catch (error) {
            toast.error('Failed to create backup');
        } finally {
            setCreating(false);
        }
    };

    const downloadBackup = async (backup) => {
        try {
            // TODO: Download backup API call
            toast.success(`Downloading ${backup.fileName}...`);
        } catch (error) {
            toast.error('Failed to download backup');
        }
    };

    const restoreBackup = async (backup) => {
        const confirmed = confirm(
            `⚠️ WARNING: This will restore the database to the state from ${new Date(backup.createdAt).toLocaleString()}.\n\nAll current data will be replaced. This action cannot be undone.\n\nAre you absolutely sure you want to proceed?`
        );

        if (!confirmed) return;

        setRestoring(true);
        try {
            // TODO: Restore backup API call
            await new Promise(resolve => setTimeout(resolve, 5000));
            toast.success('Database restored successfully!');
        } catch (error) {
            toast.error('Failed to restore backup');
        } finally {
            setRestoring(false);
        }
    };

    const deleteBackup = async (id) => {
        if (!confirm('Are you sure you want to delete this backup? This action cannot be undone.')) return;

        try {
            // TODO: Delete backup API call
            toast.success('Backup deleted successfully!');
            fetchBackups();
        } catch (error) {
            toast.error('Failed to delete backup');
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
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
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Backup & Restore</h1>
                <button
                    onClick={createBackup}
                    disabled={creating}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {creating ? (
                        <>
                            <FiRefreshCw className="w-4 h-4 animate-spin" />
                            Creating Backup...
                        </>
                    ) : (
                        <>
                            <FiDatabase className="w-4 h-4" />
                            Create Backup
                        </>
                    )}
                </button>
            </div>

            {/* Warning Notice */}
            <div className="card bg-yellow-50 border-yellow-200 mb-6">
                <div className="flex gap-3">
                    <div className="text-2xl">⚠️</div>
                    <div>
                        <h3 className="font-semibold text-yellow-900 mb-2">Important Information</h3>
                        <ul className="text-sm text-yellow-800 space-y-1">
                            <li>• Database backups contain all application data and are essential for disaster recovery</li>
                            <li>• Always test backup restoration in a development environment first</li>
                            <li>• Restoring a backup will replace ALL current data with the backup data</li>
                            <li>• Schedule regular automated backups to prevent data loss</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Scheduled Backups Configuration */}
            <div className="card mb-6">
                <h2 className="text-xl font-semibold mb-4">Scheduled Backups</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Backup Frequency
                        </label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                            <option value="DAILY">Daily</option>
                            <option value="WEEKLY">Weekly</option>
                            <option value="MONTHLY">Monthly</option>
                            <option value="DISABLED">Disabled</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Backup Time
                        </label>
                        <input
                            type="time"
                            defaultValue="18:00"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </div>
                </div>
                <div className="mt-4">
                    <button className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                        Save Schedule
                    </button>
                </div>
            </div>

            {/* Backup History */}
            <div className="card">
                <h2 className="text-xl font-semibold mb-4">Backup History</h2>

                <div className="space-y-3">
                    {backups.map((backup) => (
                        <div key={backup.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-primary-100 rounded-lg">
                                    <FiDatabase className="w-6 h-6 text-primary-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">{backup.fileName}</h3>
                                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                        <span className="flex items-center gap-1">
                                            <FiClock className="w-4 h-4" />
                                            {new Date(backup.createdAt).toLocaleString()}
                                        </span>
                                        <span>Size: {formatFileSize(backup.fileSize)}</span>
                                        <span>By: {backup.createdBy}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => downloadBackup(backup)}
                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Download"
                                >
                                    <FiDownload className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => restoreBackup(backup)}
                                    disabled={restoring}
                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    title="Restore"
                                >
                                    <FiUpload className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => deleteBackup(backup.id)}
                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Delete"
                                >
                                    <FiTrash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))}

                    {backups.length === 0 && (
                        <div className="text-center py-12">
                            <FiDatabase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">No backups available</p>
                            <p className="text-sm text-gray-400 mt-1">Create your first backup to get started</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Restore In Progress Overlay */}
            {restoring && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-md text-center">
                        <FiRefreshCw className="w-16 h-16 text-primary-600 mx-auto mb-4 animate-spin" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">Restoring Database...</h3>
                        <p className="text-gray-600">Please wait. Do not close this window or refresh the page.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
