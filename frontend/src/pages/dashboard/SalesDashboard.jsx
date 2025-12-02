import React, { useState, useEffect } from 'react';
import { TrendingUp, Target, DollarSign, Users, Award, Calendar } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const SalesDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        // Simulate API call
        setTimeout(() => {
            setStats({
                totalRevenue: 1250000,
                monthlyTarget: 1500000,
                leadsConverted: 156,
                avgDealSize: 45000,
                commission: 85000,
                activePipeline: 89,
            });
            setLoading(false);
        }, 800);
    }, []);

    if (loading) {
        return <LoadingSpinner />;
    }

    const targetAchievement = ((stats.totalRevenue / stats.monthlyTarget) * 100).toFixed(1);

    return (
        <div>
            <PageHeader
                title="Sales Dashboard"
                description="Track your sales performance, targets, and commissions"
            />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                <StatCard
                    title="Total Revenue"
                    value={`₹${(stats.totalRevenue / 100000).toFixed(2)}L`}
                    icon={DollarSign}
                    trend={{ value: 12.5, isPositive: true }}
                    color="green"
                />
                <StatCard
                    title="Target Achievement"
                    value={`${targetAchievement}%`}
                    icon={Target}
                    trend={{ value: 5.2, isPositive: true }}
                    color="blue"
                />
                <StatCard
                    title="Leads Converted"
                    value={stats.leadsConverted}
                    icon={TrendingUp}
                    trend={{ value: 8.3, isPositive: true }}
                    color="purple"
                />
                <StatCard
                    title="Avg Deal Size"
                    value={`₹${(stats.avgDealSize / 1000).toFixed(0)}K`}
                    icon={Award}
                    color="orange"
                />
                <StatCard
                    title="Commission Earned"
                    value={`₹${(stats.commission / 1000).toFixed(0)}K`}
                    icon={DollarSign}
                    trend={{ value: 15.7, isPositive: true }}
                    color="green"
                />
                <StatCard
                    title="Active Pipeline"
                    value={stats.activePipeline}
                    icon={Users}
                    color="indigo"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sales Pipeline */}
                <Card title="Sales Pipeline">
                    <div className="space-y-4">
                        {[
                            { stage: 'New Leads', count: 24, value: 2400000, color: 'blue' },
                            { stage: 'Qualified', count: 18, value: 1800000, color: 'purple' },
                            { stage: 'Proposal Sent', count: 12, value: 1200000, color: 'yellow' },
                            { stage: 'Negotiation', count: 8, value: 800000, color: 'orange' },
                            { stage: 'Closed Won', count: 5, value: 500000, color: 'green' },
                        ].map((stage, index) => (
                            <div key={index}>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="font-medium text-gray-700">{stage.stage}</span>
                                    <span className="text-sm text-gray-600">
                                        {stage.count} leads • ₹{(stage.value / 100000).toFixed(1)}L
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className={`bg-${stage.color}-500 h-2 rounded-full`}
                                        style={{ width: `${(stage.count / 24) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Recent Deals */}
                <Card title="Recent Deals">
                    <div className="space-y-3">
                        {[
                            { client: 'ABC Corp', amount: 150000, status: 'Closed Won', date: '2025-11-30' },
                            { client: 'XYZ Ltd', amount: 95000, status: 'Negotiation', date: '2025-11-29' },
                            { client: 'Tech Solutions', amount: 120000, status: 'Proposal Sent', date: '2025-11-28' },
                            { client: 'Global Industries', amount: 200000, status: 'Qualified', date: '2025-11-27' },
                        ].map((deal, index) => (
                            <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <div>
                                    <p className="font-medium text-gray-900">{deal.client}</p>
                                    <p className="text-sm text-gray-600">₹{(deal.amount / 1000).toFixed(0)}K</p>
                                </div>
                                <div className="text-right">
                                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${deal.status === 'Closed Won' ? 'bg-green-100 text-green-800' :
                                            deal.status === 'Negotiation' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-blue-100 text-blue-800'
                                        }`}>
                                        {deal.status}
                                    </span>
                                    <p className="text-xs text-gray-500 mt-1">{deal.date}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Monthly Performance */}
            <Card title="Monthly Performance" className="mt-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <Calendar className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                        <p className="text-2xl font-bold text-gray-900">156</p>
                        <p className="text-sm text-gray-600">Leads This Month</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                        <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-600" />
                        <p className="text-2xl font-bold text-gray-900">42%</p>
                        <p className="text-sm text-gray-600">Conversion Rate</p>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <Target className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                        <p className="text-2xl font-bold text-gray-900">18</p>
                        <p className="text-sm text-gray-600">Deals Closed</p>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                        <Award className="w-8 h-8 mx-auto mb-2 text-orange-600" />
                        <p className="text-2xl font-bold text-gray-900">3rd</p>
                        <p className="text-sm text-gray-600">Team Ranking</p>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default SalesDashboard;
