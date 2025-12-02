import { useState } from 'react';
import Modal from '../common/Modal';
import toast from 'react-hot-toast';
import { accountingAPI } from '../../services/apiService';
import { FiPlus, FiTrash2 } from 'react-icons/fi';

export default function InvoiceModal({ isOpen, onClose, invoice, onSuccess }) {
    const [formData, setFormData] = useState(invoice || {
        invoiceNumber: '',
        customerName: '',
        customerEmail: '',
        customerAddress: '',
        invoiceDate: new Date().toISOString().split('T')[0],
        dueDate: '',
        items: [{ description: '', quantity: 1, rate: 0, amount: 0 }],
        subtotal: 0,
        tax: 0,
        total: 0,
        status: 'DRAFT',
        notes: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const updated = { ...prev, [name]: value };
            if (name === 'tax' || name === 'subtotal') {
                calculateTotal(updated);
            }
            return updated;
        });
    };

    const handleItemChange = (index, field, value) => {
        const updatedItems = [...formData.items];
        updatedItems[index][field] = value;

        // Calculate amount for the item
        if (field === 'quantity' || field === 'rate') {
            updatedItems[index].amount = updatedItems[index].quantity * updatedItems[index].rate;
        }

        // Calculate subtotal
        const subtotal = updatedItems.reduce((sum, item) => sum + (item.amount || 0), 0);

        setFormData(prev => {
            const updated = { ...prev, items: updatedItems, subtotal };
            calculateTotal(updated);
            return updated;
        });
    };

    const calculateTotal = (data) => {
        const taxAmount = (data.subtotal * parseFloat(data.tax || 0)) / 100;
        data.total = data.subtotal + taxAmount;
    };

    const addItem = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { description: '', quantity: 1, rate: 0, amount: 0 }]
        }));
    };

    const removeItem = (index) => {
        if (formData.items.length === 1) {
            toast.error('At least one item is required');
            return;
        }
        const updatedItems = formData.items.filter((_, i) => i !== index);
        const subtotal = updatedItems.reduce((sum, item) => sum + (item.amount || 0), 0);
        setFormData(prev => {
            const updated = { ...prev, items: updatedItems, subtotal };
            calculateTotal(updated);
            return updated;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (invoice?.id) {
                await accountingAPI.updateInvoice(invoice.id, formData);
                toast.success('Invoice updated successfully');
            } else {
                await accountingAPI.createInvoice(formData);
                toast.success('Invoice created successfully');
            }
            onSuccess();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save invoice');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={invoice ? 'Edit Invoice' : 'Create New Invoice'}
            size="large"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Customer Information */}
                <div>
                    <h3 className="text-lg font-semibold mb-3">Customer Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Customer Name *
                            </label>
                            <input
                                type="text"
                                name="customerName"
                                value={formData.customerName}
                                onChange={handleChange}
                                required
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Customer Email
                            </label>
                            <input
                                type="email"
                                name="customerEmail"
                                value={formData.customerEmail}
                                onChange={handleChange}
                                className="input-field"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Customer Address
                            </label>
                            <textarea
                                name="customerAddress"
                                value={formData.customerAddress}
                                onChange={handleChange}
                                rows="2"
                                className="input-field"
                            />
                        </div>
                    </div>
                </div>

                {/* Invoice Details */}
                <div>
                    <h3 className="text-lg font-semibold mb-3">Invoice Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Invoice Number *
                            </label>
                            <input
                                type="text"
                                name="invoiceNumber"
                                value={formData.invoiceNumber}
                                onChange={handleChange}
                                required
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Invoice Date *
                            </label>
                            <input
                                type="date"
                                name="invoiceDate"
                                value={formData.invoiceDate}
                                onChange={handleChange}
                                required
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Due Date *
                            </label>
                            <input
                                type="date"
                                name="dueDate"
                                value={formData.dueDate}
                                onChange={handleChange}
                                required
                                className="input-field"
                            />
                        </div>
                    </div>
                </div>

                {/* Line Items */}
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold">Line Items</h3>
                        <button type="button" onClick={addItem} className="btn-secondary text-sm flex items-center gap-1">
                            <FiPlus /> Add Item
                        </button>
                    </div>
                    <div className="space-y-2">
                        {formData.items.map((item, index) => (
                            <div key={index} className="grid grid-cols-12 gap-2 items-end">
                                <div className="col-span-5">
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Description
                                    </label>
                                    <input
                                        type="text"
                                        value={item.description}
                                        onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                                        required
                                        className="input-field"
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Quantity
                                    </label>
                                    <input
                                        type="number"
                                        value={item.quantity}
                                        onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)}
                                        required
                                        min="1"
                                        className="input-field"
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Rate (₹)
                                    </label>
                                    <input
                                        type="number"
                                        value={item.rate}
                                        onChange={(e) => handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)}
                                        required
                                        min="0"
                                        step="0.01"
                                        className="input-field"
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Amount
                                    </label>
                                    <input
                                        type="text"
                                        value={`₹${item.amount.toFixed(2)}`}
                                        disabled
                                        className="input-field bg-gray-50"
                                    />
                                </div>
                                <div className="col-span-1">
                                    <button
                                        type="button"
                                        onClick={() => removeItem(index)}
                                        className="btn-secondary text-red-600 hover:bg-red-50 w-full"
                                    >
                                        <FiTrash2 />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Totals */}
                <div className="border-t pt-4">
                    <div className="flex justify-end">
                        <div className="w-64 space-y-2">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Subtotal:</span>
                                <span className="font-semibold">₹{formData.subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600">Tax (%):</span>
                                <input
                                    type="number"
                                    name="tax"
                                    value={formData.tax}
                                    onChange={handleChange}
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    className="input-field w-24"
                                />
                            </div>
                            <div className="flex justify-between text-lg font-bold border-t pt-2">
                                <span>Total:</span>
                                <span>₹{formData.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notes */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Notes
                    </label>
                    <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows="3"
                        className="input-field"
                        placeholder="Additional notes or payment terms..."
                    />
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn-secondary"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={loading}
                    >
                        {loading ? 'Saving...' : (invoice ? 'Update Invoice' : 'Create Invoice')}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
