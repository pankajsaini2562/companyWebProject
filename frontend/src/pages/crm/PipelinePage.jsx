import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { pipelineApi } from '../../services/api/index';
import Modal from '../../components/common/Modal';
import { toast } from 'react-hot-toast';

const PipelinePage = () => {
    const [stages, setStages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        order: 0,
        color: '#3B82F6',
        probability: 0,
    });

    useEffect(() => {
        fetchStages();
    }, []);

    const fetchStages = async () => {
        try {
            setLoading(true);
            const response = await pipelineApi.getStages({});
            console.log('Pipeline response:', response);
            // Backend returns: { success, message, data: stages }
            // apiClient extracts response.data, so we get: { success, message, data: stages }
            // So stages is in response.data
            let stagesData = response.data || [];
            // Ensure it's an array
            if (!Array.isArray(stagesData)) {
                console.log('Stages data is not an array:', stagesData);
                stagesData = [];
            }
            setStages(stagesData);
        } catch (error) {
            toast.error(error.message || 'Failed to fetch pipeline stages');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await pipelineApi.createStage(formData);
            toast.success('Pipeline stage created successfully');
            setIsModalOpen(false);
            resetForm();
            fetchStages();
        } catch (error) {
            toast.error(error.message || 'Failed to create stage');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            order: 0,
            color: '#3B82F6',
            probability: 0,
        });
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-semibold text-gray-900">Pipeline Stages</h1>
                    <p className="mt-2 text-sm text-gray-700">Manage your sales pipeline stages</p>
                </div>
                <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
                    <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500">
                        <Plus className="h-5 w-5" />
                        Add Stage
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="mt-8 text-center text-gray-500">Loading pipeline stages...</div>
            ) : (
                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {stages.sort((a, b) => a.order - b.order).map((stage) => (
                        <div key={stage.id} className="bg-white rounded-lg shadow-lg overflow-hidden border-t-4" style={{ borderTopColor: stage.color || '#3B82F6' }}>
                            <div className="p-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-gray-900">{stage.name}</h3>
                                    <span className="text-sm text-gray-500">{stage.probability}%</span>
                                </div>
                                {stage.description && (
                                    <p className="mt-2 text-sm text-gray-600">{stage.description}</p>
                                )}
                                <div className="mt-4 text-sm text-gray-500">
                                    Order: {stage.order}
                                </div>
                            </div>
                            <div className="bg-gray-50 px-4 py-3">
                                <div className="text-sm font-medium text-gray-900">
                                    {stage._count?.leads || 0} leads
                                </div>
                            </div>
                        </div>
                    ))}
                    {stages.length === 0 && (
                        <div className="col-span-full text-center py-12 text-gray-500">
                            No pipeline stages found. Create your first stage to get started.
                        </div>
                    )}
                </div>
            )}

            <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title="Add Pipeline Stage" size="md">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Stage Name *</label>
                        <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea rows={2} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Order</label>
                            <input type="number" min="0" value={formData.order} onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Color</label>
                            <input type="color" value={formData.color} onChange={(e) => setFormData({ ...formData, color: e.target.value })} className="mt-1 block w-full h-9 rounded-md border-gray-300" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Win %</label>
                            <input type="number" min="0" max="100" value={formData.probability} onChange={(e) => setFormData({ ...formData, probability: parseInt(e.target.value) })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                    </div>
                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                        <button type="submit" className="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:col-start-2">
                            Create Stage
                        </button>
                        <button type="button" onClick={() => { setIsModalOpen(false); resetForm(); }} className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:col-start-1 sm:mt-0">
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default PipelinePage;
