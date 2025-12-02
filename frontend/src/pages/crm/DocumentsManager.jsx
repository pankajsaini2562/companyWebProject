import React, { useState, useEffect } from 'react';
import { FileText, Upload, Download, Trash2, Folder } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import SearchFilter from '../../components/shared/SearchFilter';
import apiClient from '../../services/apiClient';
import { toast } from 'react-hot-toast';
import Modal from '../../components/common/Modal';

const DocumentsManager = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [leads, setLeads] = useState([]);
    const [uploadForm, setUploadForm] = useState({ file: null, leadId: '', type: 'OTHER' });

    const documentTypes = ['AADHAR', 'PAN', 'PASSPORT', 'DRIVING_LICENSE', 'VOTER_ID', 'RESUME', 'DEGREE', 'CONTRACT', 'AGREEMENT', 'INVOICE', 'QUOTATION', 'OTHER'];

    useEffect(() => {
        fetchDocuments();
        fetchLeads();
    }, []);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/crm/documents');
            setDocuments(response.data || []);
        } catch (error) {
            toast.error('Failed to fetch documents');
        } finally {
            setLoading(false);
        }
    };

    const fetchLeads = async () => {
        try {
            const response = await apiClient.get('/crm/leads?limit=100');
            setLeads(response.data?.leads || response.leads || []);
        } catch (error) {
            console.error('Failed to fetch leads');
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!uploadForm.file || !uploadForm.leadId) {
            toast.error('Please select a file and a lead');
            return;
        }

        const formData = new FormData();
        formData.append('file', uploadForm.file);
        formData.append('leadId', uploadForm.leadId);
        formData.append('type', uploadForm.type);

        try {
            setUploading(true);
            // Don't set Content-Type manually - let axios handle it for FormData
            await apiClient.post('/crm/documents', formData);
            toast.success('Document uploaded successfully');
            setShowUploadModal(false);
            setUploadForm({ file: null, leadId: '', type: 'OTHER' });
            fetchDocuments();
        } catch (error) {
            toast.error(error?.message || 'Failed to upload document');
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = (docId) => {
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
        window.open(`${baseUrl}/crm/documents/${docId}/download`, '_blank');
    };

    const handleDelete = async (docId) => {
        if (!window.confirm('Delete this document?')) return;
        try {
            await apiClient.delete(`/crm/documents/${docId}`);
            toast.success('Document deleted');
            fetchDocuments();
        } catch (error) {
            toast.error('Failed to delete document');
        }
    };

    const filteredDocuments = documents.filter(doc => {
        const matchesSearch = doc.fileName?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || doc.type === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 B';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const stats = {
        total: documents.length,
        thisMonth: documents.filter(d => new Date(d.uploadedAt).getMonth() === new Date().getMonth()).length,
        storage: formatFileSize(documents.reduce((sum, d) => sum + (d.fileSize || 0), 0)),
        types: new Set(documents.map(d => d.type)).size
    };

    return (
        <div>
            <PageHeader
                title="Documents Manager"
                description="Manage and organize all your documents"
                breadcrumbs={[{ label: 'CRM', path: '/crm/leads' }, { label: 'Documents' }]}
                actions={
                    <button onClick={() => setShowUploadModal(true)} className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                        <Upload className="w-4 h-4" />
                        <span>Upload Document</span>
                    </button>
                }
            />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <Card padding={false} className="p-6">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-blue-100 rounded-lg"><FileText className="w-6 h-6 text-blue-600" /></div>
                        <div>
                            <p className="text-sm text-gray-600">Total Documents</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                        </div>
                    </div>
                </Card>
                <Card padding={false} className="p-6">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-green-100 rounded-lg"><Upload className="w-6 h-6 text-green-600" /></div>
                        <div>
                            <p className="text-sm text-gray-600">This Month</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.thisMonth}</p>
                        </div>
                    </div>
                </Card>
                <Card padding={false} className="p-6">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-purple-100 rounded-lg"><Folder className="w-6 h-6 text-purple-600" /></div>
                        <div>
                            <p className="text-sm text-gray-600">Types</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.types}</p>
                        </div>
                    </div>
                </Card>
                <Card padding={false} className="p-6">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-orange-100 rounded-lg"><FileText className="w-6 h-6 text-orange-600" /></div>
                        <div>
                            <p className="text-sm text-gray-600">Storage Used</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.storage}</p>
                        </div>
                    </div>
                </Card>
            </div>

            <Card>
                <div className="mb-6 flex items-center justify-between">
                    <div className="flex-1 max-w-md">
                        <SearchFilter value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search documents..." />
                    </div>
                    <div className="flex items-center space-x-2">
                        {['all', ...documentTypes].map((cat) => (
                            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${selectedCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-3">
                    {filteredDocuments.map((doc) => (
                        <div key={doc.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <div className="flex items-center space-x-4 flex-1">
                                <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-blue-100"><FileText className="w-6 h-6 text-blue-600" /></div>
                                <div className="flex-1">
                                    <h4 className="font-semibold text-gray-900">{doc.fileName}</h4>
                                    <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                        <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs font-medium">{doc.type}</span>
                                        <span>{formatFileSize(doc.fileSize)}</span>
                                        <span>•</span>
                                        <span>{new Date(doc.uploadedAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <button onClick={() => handleDownload(doc.id)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="Download">
                                    <Download className="w-5 h-5" />
                                </button>
                                <button onClick={() => handleDelete(doc.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Delete">
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredDocuments.length === 0 && (
                    <div className="text-center py-12">
                        <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-600">No documents found</p>
                    </div>
                )}
            </Card>

            <Modal isOpen={showUploadModal} onClose={() => { setShowUploadModal(false); setUploadForm({ file: null, leadId: '', type: 'OTHER' }); }} title="Upload Document">
                <form onSubmit={handleUpload} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Select Lead *</label>
                        <select value={uploadForm.leadId} onChange={(e) => setUploadForm({ ...uploadForm, leadId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                            <option value="">Choose a lead</option>
                            {leads.map(lead => <option key={lead.id} value={lead.id}>{lead.name} - {lead.phone}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Document Type *</label>
                        <select value={uploadForm.type} onChange={(e) => setUploadForm({ ...uploadForm, type: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                            {documentTypes.map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Select File *</label>
                        <input type="file" onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files[0] })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" required />
                        <p className="text-xs text-gray-500 mt-1">Max size: 10MB</p>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <button type="button" onClick={() => setShowUploadModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50" disabled={uploading}>Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50" disabled={uploading}>{uploading ? 'Uploading...' : 'Upload'}</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default DocumentsManager;
