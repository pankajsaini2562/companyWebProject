import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

const GSTReportsPage = () => {
    const [activeTab, setActiveTab] = useState('gstr1');
    const [loading, setLoading] = useState(false);
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [gstr1Data, setGstr1Data] = useState(null);
    const [gstr3bData, setGstr3bData] = useState(null);
    const [summary, setSummary] = useState(null);

    const fetchGSTR1 = async () => {
        if (!fromDate || !toDate) {
            toast.error('Please select date range');
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(
                `/api/v1/accounting/gst/gstr-1?fromDate=${fromDate}&toDate=${toDate}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const data = await response.json();
            if (data.success) {
                setGstr1Data(data.data);
            } else {
                toast.error('Failed to fetch GSTR-1');
            }
        } catch (error) {
            toast.error('Error fetching GSTR-1');
        } finally {
            setLoading(false);
        }
    };

    const fetchGSTR3B = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(
                `/api/v1/accounting/gst/gstr-3b?month=${month}&year=${year}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const data = await response.json();
            if (data.success) {
                setGstr3bData(data.data);
            } else {
                toast.error('Failed to fetch GSTR-3B');
            }
        } catch (error) {
            toast.error('Error fetching GSTR-3B');
        } finally {
            setLoading(false);
        }
    };

    const fetchSummary = async () => {
        if (!fromDate || !toDate) {
            toast.error('Please select date range');
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(
                `/api/v1/accounting/gst/summary?fromDate=${fromDate}&toDate=${toDate}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const data = await response.json();
            if (data.success) {
                setSummary(data.data);
            } else {
                toast.error('Failed to fetch GST summary');
            }
        } catch (error) {
            toast.error('Error fetching summary');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-semibold text-gray-900">GST Reports</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        View and download GST returns and summaries
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="mt-6 border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => setActiveTab('gstr1')}
                        className={`${activeTab === 'gstr1'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                        GSTR-1
                    </button>
                    <button
                        onClick={() => setActiveTab('gstr3b')}
                        className={`${activeTab === 'gstr3b'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                        GSTR-3B
                    </button>
                    <button
                        onClick={() => setActiveTab('summary')}
                        className={`${activeTab === 'summary'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                        Summary
                    </button>
                </nav>
            </div>

            {/* GSTR-1 Tab */}
            {activeTab === 'gstr1' && (
                <div className="mt-6 space-y-6">
                    <div className="flex gap-4 items-end">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">From Date</label>
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">To Date</label>
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>
                        <button
                            onClick={fetchGSTR1}
                            disabled={loading}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? 'Loading...' : 'Generate GSTR-1'}
                        </button>
                    </div>

                    {gstr1Data && (
                        <div className="bg-white shadow rounded-lg p-6">
                            <h3 className="text-lg font-medium mb-4">GSTR-1 Report</h3>
                            <div className="grid grid-cols-4 gap-4 mb-6">
                                <div className="bg-gray-50 p-4 rounded">
                                    <p className="text-sm text-gray-600">Total Invoices</p>
                                    <p className="text-2xl font-semibold">{gstr1Data.summary.totalInvoices}</p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded">
                                    <p className="text-sm text-gray-600">Taxable Value</p>
                                    <p className="text-2xl font-semibold">₹{gstr1Data.summary.totalTaxableValue.toLocaleString()}</p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded">
                                    <p className="text-sm text-gray-600">Total IGST</p>
                                    <p className="text-2xl font-semibold">₹{gstr1Data.summary.totalIGST.toLocaleString()}</p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded">
                                    <p className="text-sm text-gray-600">CGST + SGST</p>
                                    <p className="text-2xl font-semibold">
                                        ₹{(gstr1Data.summary.totalCGST + gstr1Data.summary.totalSGST).toLocaleString()}
                                    </p>
                                </div>
                            </div>

                            <h4 className="font-medium mb-2">B2B Invoices</h4>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-300">
                                    <thead>
                                        <tr>
                                            <th className="px-3 py-3 text-left text-sm font-semibold">GSTIN</th>
                                            <th className="px-3 py-3 text-left text-sm font-semibold">Invoice No</th>
                                            <th className="px-3 py-3 text-left text-sm font-semibold">Date</th>
                                            <th className="px-3 py-3 text-left text-sm font-semibold">Value</th>
                                            <th className="px-3 py-3 text-left text-sm font-semibold">Tax</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {gstr1Data.b2b.map((inv, idx) => (
                                            <tr key={idx}>
                                                <td className="px-3 py-2 text-sm">{inv.gstin}</td>
                                                <td className="px-3 py-2 text-sm">{inv.invoiceNumber}</td>
                                                <td className="px-3 py-2 text-sm">{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                                                <td className="px-3 py-2 text-sm">₹{inv.invoiceValue.toLocaleString()}</td>
                                                <td className="px-3 py-2 text-sm">₹{(inv.igst + inv.cgst + inv.sgst).toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* GSTR-3B Tab */}
            {activeTab === 'gstr3b' && (
                <div className="mt-6 space-y-6">
                    <div className="flex gap-4 items-end">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Month</label>
                            <select
                                value={month}
                                onChange={(e) => setMonth(parseInt(e.target.value))}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            >
                                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                                    <option key={m} value={m}>
                                        {new Date(2024, m - 1).toLocaleString('default', { month: 'long' })}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Year</label>
                            <select
                                value={year}
                                onChange={(e) => setYear(parseInt(e.target.value))}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            >
                                {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((y) => (
                                    <option key={y} value={y}>
                                        {y}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            onClick={fetchGSTR3B}
                            disabled={loading}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? 'Loading...' : 'Generate GSTR-3B'}
                        </button>
                    </div>

                    {gstr3bData && (
                        <div className="bg-white shadow rounded-lg p-6">
                            <h3 className="text-lg font-medium mb-4">GSTR-3B Summary</h3>
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-medium mb-2">Outward Supplies</h4>
                                    <div className="grid grid-cols-4 gap-4">
                                        <div className="bg-blue-50 p-3 rounded">
                                            <p className="text-xs text-gray-600">Taxable Value</p>
                                            <p className="text-lg font-semibold">₹{gstr3bData.outwardSupplies.taxableValue.toLocaleString()}</p>
                                        </div>
                                        <div className="bg-blue-50 p-3 rounded">
                                            <p className="text-xs text-gray-600">IGST</p>
                                            <p className="text-lg font-semibold">₹{gstr3bData.outwardSupplies.igst.toLocaleString()}</p>
                                        </div>
                                        <div className="bg-blue-50 p-3 rounded">
                                            <p className="text-xs text-gray-600">CGST</p>
                                            <p className="text-lg font-semibold">₹{gstr3bData.outwardSupplies.cgst.toLocaleString()}</p>
                                        </div>
                                        <div className="bg-blue-50 p-3 rounded">
                                            <p className="text-xs text-gray-600">SGST</p>
                                            <p className="text-lg font-semibold">₹{gstr3bData.outwardSupplies.sgst.toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-medium mb-2">Input Tax Credit (ITC)</h4>
                                    <div className="grid grid-cols-4 gap-4">
                                        <div className="bg-green-50 p-3 rounded">
                                            <p className="text-xs text-gray-600">Total ITC</p>
                                            <p className="text-lg font-semibold">₹{gstr3bData.inwardSupplies.itc.total.toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-medium mb-2">Tax Liability</h4>
                                    <div className="grid grid-cols-4 gap-4">
                                        <div className="bg-red-50 p-3 rounded">
                                            <p className="text-xs text-gray-600">Total Payable</p>
                                            <p className="text-lg font-semibold">₹{gstr3bData.taxLiability.total.toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Summary Tab */}
            {activeTab === 'summary' && (
                <div className="mt-6 space-y-6">
                    <div className="flex gap-4 items-end">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">From Date</label>
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">To Date</label>
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>
                        <button
                            onClick={fetchSummary}
                            disabled={loading}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? 'Loading...' : 'Generate Summary'}
                        </button>
                    </div>

                    {summary && (
                        <div className="grid grid-cols-3 gap-6">
                            <div className="bg-white shadow rounded-lg p-6">
                                <h4 className="text-sm text-gray-600 mb-2">Output GST (Sales)</h4>
                                <p className="text-3xl font-semibold text-blue-600">₹{summary.outputGST.toLocaleString()}</p>
                            </div>
                            <div className="bg-white shadow rounded-lg p-6">
                                <h4 className="text-sm text-gray-600 mb-2">Input GST (Purchases)</h4>
                                <p className="text-3xl font-semibold text-green-600">₹{summary.inputGST.toLocaleString()}</p>
                            </div>
                            <div className="bg-white shadow rounded-lg p-6">
                                <h4 className="text-sm text-gray-600 mb-2">GST Payable</h4>
                                <p className="text-3xl font-semibold text-red-600">₹{summary.gstPayable.toLocaleString()}</p>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default GSTReportsPage;
