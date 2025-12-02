import React, { useState, useEffect } from 'react';
import { Mail, MousePointer, TrendingUp, Target, Users, DollarSign } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MarketingDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        // Simulate API call
        setTimeout(() => {
            setStats({
                campaigns: 12,
                leads: 845,
                conversionRate: 18.5,
                roi: 3.2,
                emailsSent: 15420,
                clickRate: 24.8,
            });
            setLoading(false);
        }, 800);
    }, []);

    if (loading) {
        return <LoadingSpinner />;
    }

    return (
        <div>
            <PageHeader
                title="Marketing Dashboard"
                description="Monitor your marketing campaigns, leads, and ROI"
            />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                <StatCard
                    title="Active Campaigns"
                    value={stats.campaigns}
                    icon={Target}
                    trend={{ value: 2, isPositive: true }}
                    color="purple"
                />
                <StatCard
                    title="Total Leads"
                    value={stats.leads}
                    icon={Users}
                    trend={{ value: 15.3, isPositive: true }}
                    color="blue"
                />
                <StatCard
                    title="Conversion Rate"
                    value={`${stats.conversionRate}%`}
                    icon={TrendingUp}
                    trend={{ value: 3.2, isPositive: true }}
                    color="green"
                />
                <StatCard
                    title="Marketing ROI"
                    value={`${stats.roi}x`}
                    icon={DollarSign}
                    trend={{ value: 0.5, isPositive: true }}
                    color="orange"
                />
                <StatCard
                    title="Emails Sent"
                    value={stats.emailsSent.toLocaleString()}
                    icon={Mail}
                    color="indigo"
                />
                <StatCard
                    title="Click Rate"
                    value={`${stats.clickRate}%`}
                    icon={MousePointer}
                    trend={{ value: 4.1, isPositive: true }}
                    color="pink"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Active Campaigns */}
                <Card title="Active Campaigns">
                    <div className="space-y-4">
                        {[
                            { name: 'Winter Sale 2025', leads: 245, budget: 50000, spent: 38000, status: 'Active' },
                            { name: 'Product Launch', leads: 180, budget: 75000, spent: 65000, status: 'Active' },
                            { name: 'Social Media Ads', leads: 320, budget: 30000, spent: 28000, status: 'Active' },
                            { name: 'Email Campaign', leads: 100, budget: 15000, spent: 12000, status: 'Paused' },
                        ].map((campaign, index) => (
                            <div key={index} className="p-4 bg-gray-50 rounded-lg">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <h4 className="font-semibold text-gray-900">{campaign.name}</h4>
                                        <p className="text-sm text-gray-600">{campaign.leads} leads generated</p>
                                    </div>
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${campaign.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {campaign.status}
                                    </span>
                                </div>
                                <div className="mt-3">
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-600">Budget</span>
                                        <span className="font-medium text-gray-900">
                                            ₹{(campaign.spent / 1000).toFixed(0)}K / ₹{(campaign.budget / 1000).toFixed(0)}K
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-blue-500 h-2 rounded-full"
                                            style={{ width: `${(campaign.spent / campaign.budget) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Channel Performance */}
                <Card title="Channel Performance">
                    <div className="space-y-4">
                        {[
                            { channel: 'Social Media', leads: 380, cost: 25000, cpl: 65.8 },
                            { channel: 'Email Marketing', leads: 220, cost: 8000, cpl: 36.4 },
                            { channel: 'Google Ads', leads: 150, cost: 35000, cpl: 233.3 },
                            { channel: 'Content Marketing', leads: 95, cost: 12000, cpl: 126.3 },
                        ].map((channel, index) => (
                            <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <div className="flex-1">
                                    <p className="font-medium text-gray-900">{channel.channel}</p>
                                    <p className="text-sm text-gray-600">
                                        {channel.leads} leads • CPL: ₹{channel.cpl.toFixed(0)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold text-gray-900">₹{(channel.cost / 1000).toFixed(0)}K</p>
                                    <p className="text-xs text-gray-500">Spent</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Lead Sources */}
            <Card title="Lead Sources" className="mt-6">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {[
                        { source: 'Website', count: 285, percentage: 33.7 },
                        { source: 'Referral', count: 198, percentage: 23.4 },
                        { source: 'Social', count: 165, percentage: 19.5 },
                        { source: 'Email', count: 130, percentage: 15.4 },
                        { source: 'Other', count: 67, percentage: 7.9 },
                    ].map((source, index) => (
                        <div key={index} className="text-center p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg">
                            <p className="text-2xl font-bold text-gray-900">{source.count}</p>
                            <p className="text-sm font-medium text-gray-700 mt-1">{source.source}</p>
                            <p className="text-xs text-gray-600 mt-1">{source.percentage}%</p>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};

export default MarketingDashboard;
