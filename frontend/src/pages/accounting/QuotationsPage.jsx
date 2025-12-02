import { useState, useEffect } from 'react';
import { Plus, Search, Download, FileCheck } from 'lucide-react';
import { quotationsApi } from '../../services/api/index';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import usePagination from '../../hooks/usePagination';
import { toast } from 'react-hot-toast';

const QuotationsPage = () => {
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [statistics, setStatistics] = useState(null);

    const { page, limit, total, setTotal, goToPage, changeLimit } = usePagination();

    const [formData, setFormData] = useState({
        clientName: '',
        clientEmail: '',
        clientPhone: '',
        clientAddress: '',
        items: [{ description: '', quantity: 1, rate: 0, amount: 0 }],
        discount: 0,
        gstType: 'IGST',
        notes: '',
        validUntil: '',
    });

    useEffect(() => {
        fetchQuotations();
        fetchStatistics();
    }, [page, limit, searchTerm, statusFilter]);

    const fetchQuotations = async () => {
        try {
            setLoading(true);
            const params = { page, limit, search: searchTerm || undefined, status: statusFilter || undefined };
            const response = await quotationsApi.getQuotations(params);
            setQuotations(response.data || []);
            setTotal(response.pagination?.total || 0);
        } catch (error) {
            toast.error(error.message || 'Failed to fetch quotations');
        } finally {
            setLoading(false);
        }
    };

    const fetchStatistics = async () => {
        try {
            const response = await quotationsApi.getStatistics();
            setStatistics(response.data);
        } catch (error) {
            console.error('Failed to fetch statistics:', error);
        }
    };

    const calculateItemAmount = (quantity, rate) => {
        return Number(quantity) * Number(rate);
    };

    const calculateTotal = () => {
        const subtotal = formData.items.reduce((sum, item) => sum + item.amount, 0);
        const discountAmount = (subtotal * formData.discount) / 100;
        const afterDiscount = subtotal - discountAmount;

        let gst = 0;
        if (formData.gstType === 'IGST') {
            gst = afterDiscount * 0.18; // 18% IGST
        } else {
            gst = afterDiscount * 0.18; // 9% CGST + 9% SGST = 18%
        }

        return afterDiscount + gst;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const submitData = {
                ...formData,
                subtotal: formData.items.reduce((sum, item) => sum + item.amount, 0),
                total: calculateTotal(),
            };

            if (selectedQuotation) {
                await quotationsApi.updateQuotation(selectedQuotation.id, submitData);
                toast.success('Quotation updated successfully');
            } else {
                await quotationsApi.createQuotation(submitData);
                toast.success('Quotation created successfully');
            }
            setIsModalOpen(false);
            resetForm();
            fetchQuotations();
            fetchStatistics();
        } catch (error) {
            toast.error(error.message || 'Operation failed');
        }
    };

    const handleDownloadPDF = async (id) => {
        try {
            const blob = await quotationsApi.downloadPDF(id);
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `quotation-${id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success('PDF downloaded successfully');
        } catch (error) {
            toast.error('Failed to download PDF');
        }
    };

    const handleConvertToInvoice = async (id) => {
        if (!window.confirm('Convert this quotation to an invoice?')) return;
        try {
            await quotationsApi.convertToInvoice(id, {});
            toast.success('Quotation converted to invoice');
            fetchQuotations();
        } catch (error) {
            toast.error(error.message || 'Failed to convert to invoice');
        }
    };

    const addItem = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { description: '', quantity: 1, rate: 0, amount: 0 }]
        }));
    };

    const removeItem = (index) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    const updateItem = (index, field, value) => {
        setFormData(prev => {
            const newItems = [...prev.items];
            newItems[index] = { ...newItems[index], [field]: value };

            if (field === 'quantity' || field === 'rate') {
                newItems[index].amount = calculateItemAmount(newItems[index].quantity, newItems[index].rate);
            }

            return { ...prev, items: newItems };
        });
    };

    const resetForm = () => {
        setSelectedQuotation(null);
        setFormData({
            clientName: '',
            clientEmail: '',
            clientPhone: '',
            clientAddress: '',
            items: [{ description: '', quantity: 1, rate: 0, amount: 0 }],
            discount: 0,
            gstType: 'IGST',
            notes: '',
            validUntil: '',
        });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const statusColors = {
        DRAFT: 'bg-gray-100 text-gray-800',
        SENT: 'bg-blue-100 text-blue-800',
        ACCEPTED: 'bg-green-100 text-green-800',
        REJECTED: 'bg-red-100 text-red-800',
        CONVERTED: 'bg-purple-100 text-purple-800',
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-semibold text-gray-900">Quotations</h1>
                    <p className="mt-2 text-sm text-gray-700">Create and manage quotations for clients</p>
                </div>
                <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
                    <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500">
                        <Plus className="h-5 w-5" />
                        Create Quotation
                    </button>
                </div>
            </div>

            {statistics && (
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-4">
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <dt className="text-sm font-medium text-gray-500 truncate">Total</dt>
                            <dd className="mt-1 text-3xl font-semibold text-gray-900">{statistics.total || 0}</dd>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <dt className="text-sm font-medium text-gray-500 truncate">Sent</dt>
                            <dd className="mt-1 text-3xl font-semibold text-blue-600">{statistics.byStatus?.SENT || 0}</dd>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <dt className="text-sm font-medium text-gray-500 truncate">Accepted</dt>
                            <dd className="mt-1 text-3xl font-semibold text-green-600">{statistics.byStatus?.ACCEPTED || 0}</dd>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <dt className="text-sm font-medium text-gray-500 truncate">Total Value</dt>
                            <dd className="mt-1 text-3xl font-semibold text-gray-900">₹{(statistics.totalValue || 0).toLocaleString()}</dd>
                        </div>
                    </div>
                </div>
            )
            }

            <div className="mt-6 flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input type="text" placeholder="Search quotations..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="block w-full rounded-md border-0 py-2 pl-10 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm" />
                </div>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-md border-gray-300 py-2 pl-3 pr-10 text-sm focus:border-blue-500 focus:ring-blue-500">
                    <option value="">All Status</option>
                    <option value="DRAFT">Draft</option>
                    <option value="SENT">Sent</option>
                    <option value="ACCEPTED">Accepted</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="CONVERTED">Converted</option>
                </select>
            </div>

            <div className="mt-6 flow-root">
                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Number</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Client</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Date</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Amount</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                                        <th className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                                            <span className="sr-only">Actions</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {loading ? (
                                        <tr><td colSpan="6" className="py-10 text-center text-sm text-gray-500">Loading quotations...</td></tr>
                                    ) : quotations.length === 0 ? (
                                        <tr><td colSpan="6" className="py-10 text-center text-sm text-gray-500">No quotations found</td></tr>
                                    ) : (
                                        quotations.map((quote) => (
                                            <tr key={quote.id}>
                                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{quote.quotationNumber}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{quote.clientName}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{new Date(quote.createdAt).toLocaleDateString()}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">₹{Number(quote.total).toLocaleString()}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm">
                                                    <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${statusColors[quote.status]}`}>{quote.status}</span>
                                                </td>
                                                <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6 flex gap-2 justify-end">
                                                    <button onClick={() => handleDownloadPDF(quote.id)} className="text-blue-600 hover:text-blue-900" title="Download PDF">
                                                        <Download className="h-5 w-5" />
                                                    </button>
                                                    {quote.status === 'ACCEPTED' && !quote.convertedInvoice && (
                                                        <button onClick={() => handleConvertToInvoice(quote.id)} className="text-green-600 hover:text-green-900" title="Convert to Invoice">
                                                            <FileCheck className="h-5 w-5" />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {
                !loading && quotations.length > 0 && (
                    <Pagination currentPage={page} totalPages={Math.ceil(total / limit)} onPageChange={goToPage} onLimitChange={changeLimit} limit={limit} total={total} />
                )
            }

            <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title={selectedQuotation ? 'Edit Quotation' : 'Create New Quotation'} size="xl">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Client Name *</label>
                            <input type="text" name="clientName" required value={formData.clientName} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Client Email</label>
                            <input type="email" name="clientEmail" value={formData.clientEmail} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-medium text-gray-700">Items *</label>
                            <button type="button" onClick={addItem} className="text-sm text-blue-600 hover:text-blue-500">+ Add Item</button>
                        </div>
                        {formData.items.map((item, index) => (
                            <div key={index} className="grid grid-cols-12 gap-2 mb-2">
                                <input type="text" placeholder="Description" value={item.description} onChange={(e) => updateItem(index, 'description', e.target.value)} className="col-span-6 rounded-md border-gray-300 text-sm" />
                                <input type="number" placeholder="Qty" value={item.quantity} onChange={(e) => updateItem(index, 'quantity', e.target.value)} className="col-span-2 rounded-md border-gray-300 text-sm" />
                                <input type="number" placeholder="Rate" value={item.rate} onChange={(e) => updateItem(index, 'rate', e.target.value)} className="col-span-2 rounded-md border-gray-300 text-sm" />
                                <input type="number" value={item.amount} readOnly className="col-span-2 rounded-md border-gray-300 bg-gray-50 text-sm" />
                                {formData.items.length > 1 && (
                                    <button type="button" onClick={() => removeItem(index)} className="text-red-600 hover:text-red-500 text-sm">×</button>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                        <button type="submit" className="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:col-start-2">
                            {selectedQuotation ? 'Update' : 'Create'}
                        </button>
                        <button type="button" onClick={() => { setIsModalOpen(false); resetForm(); }} className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:col-start-1 sm:mt-0">
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>
        </div >
    );
};

export default QuotationsPage;
