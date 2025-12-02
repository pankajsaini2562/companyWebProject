import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Building, Calendar, DollarSign, FileText, Clock, MessageSquare } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const LeadDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');

    // Mock lead data - replace with API call
    const lead = {
        id: id || '1',
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+91 98765 43210',
        company: 'ABC Corporation',
        position: 'CEO',
        status: 'QUALIFIED',
        source: 'Website',
        value: 250000,
        assignedTo: 'Sales Team A',
        createdAt: '2025-11-15',
        lastContact: '2025-11-28',
        nextFollowup: '2025-12-05',
        notes: [
            { id: 1, text: 'Initial contact made via email', date: '2025-11-15', author: 'John Smith' },
            { id: 2, text: 'Follow-up call scheduled', date: '2025-11-20', author: 'John Smith' },
            { id: 3, text: 'Demo completed successfully', date: '2025-11-28', author: 'John Smith' },
        ],
        documents: [
            { id: 1, name: 'Proposal.pdf', size: '2.5 MB', uploadedAt: '2025-11-20' },
            { id: 2, name: 'Requirements.docx', size: '1.2 MB', uploadedAt: '2025-11-18' },
        ],
        timeline: [
            { id: 1, event: 'Lead Created', date: '2025-11-15', type: 'created' },
            { id: 2, event: 'Status changed to Contacted', date: '2025-11-16', type: 'status' },
            { id: 3, event: 'Status changed to Qualified', date: '2025-11-28', type: 'status' },
        ],
    };

    const getStatusColor = (status) => {
        const colors = {
            NEW: 'bg-blue-100 text-blue-800',
            CONTACTED: 'bg-yellow-100 text-yellow-800',
            QUALIFIED: 'bg-green-100 text-green-800',
            LOST: 'bg-red-100 text-red-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div>
            <PageHeader
                title={lead.name}
                description={`${lead.position} at ${lead.company}`}
                breadcrumbs={[
                    { label: 'CRM', path: '/crm/leads' },
                    { label: 'Leads', path: '/crm/leads' },
                    { label: lead.name },
                ]}
                actions={
                    <>
                        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">
                            Edit Lead
                        </button>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                            Convert to Client
                        </button>
                    </>
                }
            />

            {/* Lead Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card padding={false} className="p-4">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <DollarSign className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Potential Value</p>
                            <p className="text-lg font-bold text-gray-900">₹{(lead.value / 1000).toFixed(0)}K</p>
                        </div>
                    </div>
                </Card>
                <Card padding={false} className="p-4">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-green-50 rounded-lg">
                            <User className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Status</p>
                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(lead.status)}`}>
                                {lead.status}
                            </span>
                        </div>
                    </div>
                </Card>
                <Card padding={false} className="p-4">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-purple-50 rounded-lg">
                            <Clock className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Last Contact</p>
                            <p className="text-sm font-medium text-gray-900">{lead.lastContact}</p>
                        </div>
                    </div>
                </Card>
                <Card padding={false} className="p-4">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-orange-50 rounded-lg">
                            <Calendar className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Next Follow-up</p>
                            <p className="text-sm font-medium text-gray-900">{lead.nextFollowup}</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="flex space-x-8">
                    {['overview', 'notes', 'documents', 'timeline'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                                }`}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card title="Contact Information">
                        <div className="space-y-4">
                            <div className="flex items-center space-x-3">
                                <Mail className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-sm text-gray-600">Email</p>
                                    <p className="font-medium text-gray-900">{lead.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <Phone className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-sm text-gray-600">Phone</p>
                                    <p className="font-medium text-gray-900">{lead.phone}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <Building className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-sm text-gray-600">Company</p>
                                    <p className="font-medium text-gray-900">{lead.company}</p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Card title="Lead Details">
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Source</span>
                                <span className="font-medium text-gray-900">{lead.source}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Assigned To</span>
                                <span className="font-medium text-gray-900">{lead.assignedTo}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Created Date</span>
                                <span className="font-medium text-gray-900">{lead.createdAt}</span>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            {activeTab === 'notes' && (
                <Card title="Notes & Comments">
                    <div className="space-y-4">
                        {lead.notes.map((note) => (
                            <div key={note.id} className="p-4 bg-gray-50 rounded-lg">
                                <p className="text-gray-900 mb-2">{note.text}</p>
                                <div className="flex items-center justify-between text-sm text-gray-600">
                                    <span>{note.author}</span>
                                    <span>{note.date}</span>
                                </div>
                            </div>
                        ))}
                        <button className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 font-medium">
                            + Add Note
                        </button>
                    </div>
                </Card>
            )}

            {activeTab === 'documents' && (
                <Card title="Documents">
                    <div className="space-y-3">
                        {lead.documents.map((doc) => (
                            <div key={doc.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <FileText className="w-8 h-8 text-blue-600" />
                                    <div>
                                        <p className="font-medium text-gray-900">{doc.name}</p>
                                        <p className="text-sm text-gray-600">{doc.size} • Uploaded {doc.uploadedAt}</p>
                                    </div>
                                </div>
                                <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                                    Download
                                </button>
                            </div>
                        ))}
                        <button className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 font-medium">
                            + Upload Document
                        </button>
                    </div>
                </Card>
            )}

            {activeTab === 'timeline' && (
                <Card title="Activity Timeline">
                    <div className="space-y-4">
                        {lead.timeline.map((item, index) => (
                            <div key={item.id} className="flex items-start space-x-3">
                                <div className="relative">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                        <div className="w-3 h-3 bg-blue-600 rounded-full" />
                                    </div>
                                    {index !== lead.timeline.length - 1 && (
                                        <div className="absolute top-8 left-4 w-0.5 h-12 bg-gray-200" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-gray-900">{item.event}</p>
                                    <p className="text-sm text-gray-600">{item.date}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            )}
        </div>
    );
};

export default LeadDetails;
