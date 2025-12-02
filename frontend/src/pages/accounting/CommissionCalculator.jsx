import React, { useState } from 'react';
import { DollarSign, Users, TrendingUp, Download, FileText } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import StatCard from '../../components/common/StatCard';

const CommissionCalculator = () => {
    const [salesData, setSalesData] = useState([
        { id: 1, employee: 'John Smith', sales: 450000, rate: 5, commission: 22500, status: 'Paid' },
        { id: 2, employee: 'Sarah Johnson', sales: 380000, rate: 5, commission: 19000, status: 'Pending' },
        { id: 3, employee: 'Mike Wilson', sales: 520000, rate: 6, commission: 31200, status: 'Paid' },
        { id: 4, employee: 'Emily Davis', sales: 290000, rate: 5, commission: 14500, status: 'Pending' },
    ]);

    const totalSales = salesData.reduce((sum, item) => sum + item.sales, 0);
    const totalCommission = salesData.reduce((sum, item) => sum + item.commission, 0);
    const pendingCommission = salesData.filter(s => s.status === 'Pending').reduce((sum, item) => sum + item.commission, 0);

    return (
        <div>
            <PageHeader
                title="Commission Calculator"
                description="Calculate and manage sales commissions"
                breadcrumbs={[
                    { label: 'Accounting', path: '/accounting/invoices' },
                    { label: 'Commission Calculator' },
                ]}
                actions={
                    <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                        <Download className="w-4 h-4" />
                        <span>Export Report</span>
                    </button>
                }
            />

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <StatCard
                    title="Total Sales"
                    value={`₹${(totalSales / 100000).toFixed(2)}L`}
                    icon={DollarSign}
                    color="blue"
                />
                <StatCard
                    title="Total Commission"
                    value={`₹${(totalCommission / 1000).toFixed(0)}K`}
                    icon={TrendingUp}
                    color="green"
                />
                <StatCard
                    title="Pending Payout"
                    value={`₹${(pendingCommission / 1000).toFixed(0)}K`}
                    icon={FileText}
                    color="yellow"
                />
                <StatCard
                    title="Team Members"
                    value={salesData.length}
                    icon={Users}
                    color="purple"
                />
            </div>

            {/* Commission Table */}
            <Card title="Commission Details">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Sales</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rate (%)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Commission</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {salesData.map((row) => (
                                <tr key={row.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 flex-shrink-0 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 font-semibold text-sm">
                                                    {row.employee.split(' ').map(n => n[0]).join('')}
                                                </span>
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{row.employee}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        ₹{(row.sales / 1000).toFixed(0)}K
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {row.rate}%
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                        ₹{(row.commission / 1000).toFixed(0)}K
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${row.status === 'Paid'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {row.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        {row.status === 'Pending' && (
                                            <button className="text-blue-600 hover:text-blue-900 font-medium">
                                                Mark as Paid
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Commission Rules */}
            <Card title="Commission Rules" className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">Standard Rate</h4>
                        <p className="text-2xl font-bold text-blue-600">5%</p>
                        <p className="text-sm text-gray-600 mt-1">For sales up to ₹5L</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">Premium Rate</h4>
                        <p className="text-2xl font-bold text-purple-600">6%</p>
                        <p className="text-sm text-gray-600 mt-1">For sales above ₹5L</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">Bonus Rate</h4>
                        <p className="text-2xl font-bold text-green-600">7%</p>
                        <p className="text-sm text-gray-600 mt-1">For monthly target achievement</p>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default CommissionCalculator;
