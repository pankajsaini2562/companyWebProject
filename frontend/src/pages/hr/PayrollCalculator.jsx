import React, { useState, useEffect } from 'react';
import { DollarSign, Calculator, Download, Calendar, User } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import { payrollAPI } from '../../services/apiService';
import { toast } from 'react-hot-toast';

const PayrollCalculator = () => {
    const [formData, setFormData] = useState({
        employeeName: '',
        basicSalary: '',
        hra: '',
        allowances: '',
        deductions: '',
        month: new Date().toISOString().slice(0, 7)
    });

    const [calculated, setCalculated] = useState(null);
    const [recentPayrolls, setRecentPayrolls] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchRecentPayrolls();
    }, []);

    const fetchRecentPayrolls = async () => {
        try {
            setLoading(true);
            const response = await payrollAPI.getPayrolls({ limit: 10 });
            setRecentPayrolls(response.data || []);
        } catch (error) {
            console.error('Failed to fetch payrolls:', error);
            // Don't show error toast for this as it's not critical
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const calculatePayroll = () => {
        const basic = parseFloat(formData.basicSalary) || 0;
        const hra = parseFloat(formData.hra) || 0;
        const allowances = parseFloat(formData.allowances) || 0;
        const deductions = parseFloat(formData.deductions) || 0;

        const grossSalary = basic + hra + allowances;
        const pf = basic * 0.12; // 12% PF
        const esi = grossSalary * 0.0075; // 0.75% ESI
        const tax = grossSalary > 50000 ? grossSalary * 0.1 : 0; // Simple tax calculation
        const totalDeductions = deductions + pf + esi + tax;
        const netSalary = grossSalary - totalDeductions;

        setCalculated({
            grossSalary,
            pf,
            esi,
            tax,
            totalDeductions,
            netSalary
        });
    };

    return (
        <div>
            <PageHeader
                title="Payroll Calculator"
                description="Calculate employee salary and deductions"
                breadcrumbs={[
                    { label: 'HR', path: '/hr/employees' },
                    { label: 'Payroll Calculator' },
                ]}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Input Form */}
                <Card title="Salary Details">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Employee Name
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    name="employeeName"
                                    value={formData.employeeName}
                                    onChange={handleChange}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Enter employee name"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Month
                            </label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="month"
                                    name="month"
                                    value={formData.month}
                                    onChange={handleChange}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Basic Salary (₹)
                            </label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="number"
                                    name="basicSalary"
                                    value={formData.basicSalary}
                                    onChange={handleChange}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="0.00"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                HRA (₹)
                            </label>
                            <input
                                type="number"
                                name="hra"
                                value={formData.hra}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="0.00"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Other Allowances (₹)
                            </label>
                            <input
                                type="number"
                                name="allowances"
                                value={formData.allowances}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="0.00"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Additional Deductions (₹)
                            </label>
                            <input
                                type="number"
                                name="deductions"
                                value={formData.deductions}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="0.00"
                            />
                        </div>

                        <button
                            onClick={calculatePayroll}
                            className="w-full flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 font-medium"
                        >
                            <Calculator className="w-5 h-5" />
                            <span>Calculate Payroll</span>
                        </button>
                    </div>
                </Card>

                {/* Results */}
                <Card title="Payroll Summary">
                    {calculated ? (
                        <div className="space-y-4">
                            {/* Gross Salary */}
                            <div className="p-4 bg-blue-50 rounded-lg">
                                <p className="text-sm text-gray-600 mb-1">Gross Salary</p>
                                <p className="text-2xl font-bold text-blue-600">
                                    ₹{calculated.grossSalary.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </p>
                            </div>

                            {/* Deductions Breakdown */}
                            <div className="space-y-3">
                                <p className="font-semibold text-gray-900">Deductions</p>

                                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <span className="text-gray-700">Provident Fund (12%)</span>
                                    <span className="font-semibold text-gray-900">
                                        ₹{calculated.pf.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <span className="text-gray-700">ESI (0.75%)</span>
                                    <span className="font-semibold text-gray-900">
                                        ₹{calculated.esi.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <span className="text-gray-700">Tax (TDS)</span>
                                    <span className="font-semibold text-gray-900">
                                        ₹{calculated.tax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                                    <span className="text-gray-700 font-semibold">Total Deductions</span>
                                    <span className="font-bold text-red-600">
                                        ₹{calculated.totalDeductions.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                            </div>

                            {/* Net Salary */}
                            <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-200">
                                <p className="text-sm text-gray-600 mb-1">Net Salary (Take Home)</p>
                                <p className="text-3xl font-bold text-green-600">
                                    ₹{calculated.netSalary.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </p>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex space-x-3 pt-4">
                                <button className="flex-1 flex items-center justify-center space-x-2 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">
                                    <Download className="w-4 h-4" />
                                    <span>Download Payslip</span>
                                </button>
                                <button className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                                    Process Payment
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Calculator className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                            <p className="text-gray-600">Enter salary details and click calculate to see the payroll summary</p>
                        </div>
                    )}
                </Card>
            </div>

            {/* Recent Payrolls */}
            <Card title="Recent Payrolls" className="mt-6">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Month</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gross Salary</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deductions</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Net Salary</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center">
                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                            <span className="ml-2 text-gray-600">Loading...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : recentPayrolls.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                                        No payroll records found
                                    </td>
                                </tr>
                            ) : (
                                recentPayrolls.map((record) => (
                                    <tr key={record.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {record.employee?.user?.firstName} {record.employee?.user?.lastName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {new Date(record.month || record.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            ₹{(record.basicSalary || 0).toLocaleString('en-IN')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            ₹{(record.totalDeductions || 0).toLocaleString('en-IN')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                            ₹{(record.netSalary || 0).toLocaleString('en-IN')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${record.status === 'PAID' || record.status === 'PROCESSED'
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {record.status || 'Pending'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default PayrollCalculator;
