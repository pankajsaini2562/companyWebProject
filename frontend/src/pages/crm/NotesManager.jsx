import React, { useState, useEffect } from 'react';
import { FileText, Plus, Edit, Search } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import SearchFilter from '../../components/shared/SearchFilter';
import apiClient from '../../services/apiClient';
import { toast } from 'react-hot-toast';
import Modal from '../../components/common/Modal';

const NotesManager = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingLead, setEditingLead] = useState(null);
    const [noteText, setNoteText] = useState('');

    useEffect(() => {
        fetchLeads();
    }, []);

    const fetchLeads = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/crm/leads?limit=100');
            const leadsData = response.data?.leads || response.leads || [];
            // Only show leads that have notes
            setLeads(leadsData.filter(lead => lead.notes));
        } catch (error) {
            toast.error('Failed to fetch leads');
        } finally {
            setLoading(false);
        }
    };

    const handleEditNote = (lead) => {
        setEditingLead(lead);
        setNoteText(lead.notes || '');
        setShowEditModal(true);
    };

    const handleSaveNote = async (e) => {
        e.preventDefault();
        try {
            await apiClient.patch(`/crm/leads/${editingLead.id}`, { notes: noteText });
            toast.success('Note updated successfully');
            setShowEditModal(false);
            fetchLeads();
        } catch (error) {
            toast.error('Failed to update note');
        }
    };

    const filteredLeads = leads.filter(lead =>
        lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.notes?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div>
            <PageHeader
                title="Notes Manager"
                description="View and manage notes from all leads"
                breadcrumbs={[{ label: 'CRM', path: '/crm/leads' }, { label: 'Notes' }]}
            />

            <Card className="mb-6">
                <div className="flex items-center justify-between">
                    <div className="flex-1 max-w-md">
                        <SearchFilter value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search notes..." />
                    </div>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredLeads.map((lead) => (
                    <Card key={lead.id} padding={false} className="p-4 hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                                <h4 className="font-semibold text-gray-900 mb-1">{lead.name}</h4>
                                <p className="text-sm text-gray-500">{lead.phone}</p>
                            </div>
                            <button onClick={() => handleEditNote(lead)} className="text-blue-600 hover:text-blue-800">
                                <Edit className="w-4 h-4" />
                            </button>
                        </div>

                        <p className="text-sm text-gray-600 mb-3 line-clamp-4">{lead.notes}</p>

                        <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-200">
                            <span>{lead.status}</span>
                            <span>{new Date(lead.updatedAt).toLocaleDateString()}</span>
                        </div>
                    </Card>
                ))}
            </div>

            {filteredLeads.length === 0 && (
                <Card>
                    <div className="text-center py-12">
                        <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-600">No notes found</p>
                        <p className="text-sm text-gray-500 mt-2">Add notes to leads from the Leads page</p>
                    </div>
                </Card>
            )}

            <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title={`Edit Note - ${editingLead?.name}`}>
                <form onSubmit={handleSaveNote} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Note</label>
                        <textarea
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows="6"
                            placeholder="Enter note..."
                        ></textarea>
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Save</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default NotesManager;
