import { useEffect, useState } from 'react';
import { dashboardAPI, accountingAPI } from '../../services/apiService';
import StatCard from '../../components/common/StatCard';
import { FiDollarSign, FiFileText, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

export default function AccountsDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await dashboardAPI.getAccountsDashboard();
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch accounts dashboard data:', error);
        } finally {
            setLoading(false);
        }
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
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Accounts Dashboard</h1>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Total Revenue"
                    value={`₹${(stats?.revenue?.total || 0).toLocaleString()}`}
                    icon={FiDollarSign}
                    color="green"
                    trend={{ value: `${stats?.revenue?.growth || 0}% from last month`, isPositive: (stats?.revenue?.growth || 0) > 0 }}
                />
                <StatCard
                    title="Total Invoices"
                    value={stats?.invoices?.total || 0}
                    icon={FiFileText}
                    color="blue"
                />
                <StatCard
                    title="Pending Invoices"
                    value={stats?.invoices?.pending || 0}
                    icon={FiFileText}
                    color="yellow"
                />
                <StatCard
                    title="Total Expenses"
                    value={`₹${(stats?.expenses?.total || 0).toLocaleString()}`}
                    icon={FiTrendingDown}
                    color="red"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Monthly Revenue */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Monthly Revenue Breakdown</h2>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">This Month</span>
                            <span className="font-semibold text-green-600">
                                ₹{(stats?.revenue?.thisMonth || 0).toLocaleString()}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Last Month</span>
                            <span className="font-semibold">
                                ₹{(stats?.revenue?.lastMonth || 0).toLocaleString()}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">This Quarter</span>
                            <span className="font-semibold text-blue-600">
                                ₹{(stats?.revenue?.thisQuarter || 0).toLocaleString()}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">This Year</span>
                            <span className="font-semibold text-purple-600">
                                ₹{(stats?.revenue?.thisYear || 0).toLocaleString()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Invoice Statistics */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Invoice Statistics</h2>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Paid</span>
                            <span className="font-semibold text-green-600">
                                {stats?.invoices?.paid || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Pending</span>
                            <span className="font-semibold text-yellow-600">
                                {stats?.invoices?.pending || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Overdue</span>
                            <span className="font-semibold text-red-600">
                                {stats?.invoices?.overdue || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Draft</span>
                            <span className="font-semibold text-gray-600">
                                {stats?.invoices?.draft || 0}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Expense Overview */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Expense Overview</h2>
                    <div className="space-y-3">
                        {stats?.expenses?.categories?.map((category) => (
                            <div key={category.name} className="flex items-center justify-between">
                                <span className="text-gray-600">{category.name}</span>
                                <span className="font-semibold">
                                    ₹{(category.amount || 0).toLocaleString()}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>
                    <div className="space-y-3">
                        {stats?.recentTransactions && stats.recentTransactions.length > 0 ? (
                            stats.recentTransactions.map((transaction) => (
                                <div key={transaction.id} className="flex items-center justify-between border-b pb-2">
                                    <div>
                                        <p className="font-medium">{transaction.description}</p>
                                        <p className="text-sm text-gray-500">
                                            {new Date(transaction.date).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <span className={`font-semibold ${transaction.type === 'INCOME' ? 'text-green-600' : 'text-red-600'
                                        }`}>
                                        {transaction.type === 'INCOME' ? '+' : '-'}₹{(transaction.amount || 0).toLocaleString()}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-4">No recent transactions</p>
                        )}
                    </div>
                </div>

                {/* Cash Flow */}
                <div className="card lg:col-span-2">
                    <h2 className="text-xl font-semibold mb-4">Cash Flow Summary</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                            <p className="text-sm text-gray-600 mb-1">Total Income</p>
                            <p className="text-2xl font-bold text-green-600">
                                ₹{(stats?.cashFlow?.income || 0).toLocaleString()}
                            </p>
                        </div>
                        <div className="text-center p-4 bg-red-50 rounded-lg">
                            <p className="text-sm text-gray-600 mb-1">Total Expenses</p>
                            <p className="text-2xl font-bold text-red-600">
                                ₹{(stats?.cashFlow?.expenses || 0).toLocaleString()}
                            </p>
                        </div>
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <p className="text-sm text-gray-600 mb-1">Net Cash Flow</p>
                            <p className={`text-2xl font-bold ${(stats?.cashFlow?.net || 0) >= 0 ? 'text-blue-600' : 'text-red-600'
                                }`}>
                                ₹{(stats?.cashFlow?.net || 0).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
