const SalesAnalytics = () => {
    const [selectedPeriod, setSelectedPeriod] = useState('month');

    const stats = {
        totalRevenue: 1250000,
        dealsWon: 45,
        conversionRate: 62.5,
        avgDealSize: 27777
    };

    const salesByRegion = [
        { region: 'North India', revenue: 450000, deals: 15, growth: 12.5 },
        { region: 'South India', revenue: 380000, deals: 12, growth: 8.3 },
        { region: 'West India', revenue: 280000, deals: 10, growth: -3.2 },
        { region: 'East India', revenue: 140000, deals: 8, growth: 15.7 }
    ];

    const topPerformers = [
        { name: 'Rajesh Kumar', deals: 12, revenue: 335000, target: 95 },
        { name: 'Priya Sharma', deals: 10, revenue: 278000, target: 88 },
        { name: 'Amit Patel', deals: 8, revenue: 224000, target: 82 },
        { name: 'Neha Singh', deals: 7, revenue: 195000, target: 78 }
    ];

    const monthlyData = [
        { month: 'Jan', revenue: 980000, deals: 35 },
        { month: 'Feb', revenue: 1050000, deals: 38 },
        { month: 'Mar', revenue: 1150000, deals: 42 },
        { month: 'Apr', revenue: 1250000, deals: 45 }
    ];

    return (
        <div>
            <PageHeader
                title="Sales Analytics"
                description="Comprehensive sales performance insights"
                breadcrumbs={[
                    { label: 'Reports', path: '/reports/dashboard' },
                    { label: 'Sales Analytics' }
                ]}
                actions={
                    <>
                        <select
                            value={selectedPeriod}
                            onChange={(e) => setSelectedPeriod(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="quarter">This Quarter</option>
                            <option value="year">This Year</option>
                        </select>
                        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                            <Download className="w-4 h-4" />
                            <span>Export Report</span>
                        </button>
                    </>
                }
            />

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <StatCard
                    title="Total Revenue"
                    value={`₹${(stats.totalRevenue / 100000).toFixed(1)}L`}
                    icon={DollarSign}
                    trend={{ value: 12.5, isPositive: true }}
                    color="green"
                />
                <StatCard
                    title="Deals Won"
                    value={stats.dealsWon}
                    icon={TrendingUp}
                    trend={{ value: 8.3, isPositive: true }}
                    color="blue"
                />
                <StatCard
                    title="Conversion Rate"
                    value={`${stats.conversionRate}%`}
                    icon={BarChart3}
                    trend={{ value: 3.2, isPositive: true }}
                    color="purple"
                />
                <StatCard
                    title="Avg Deal Size"
                    value={`₹${(stats.avgDealSize / 1000).toFixed(0)}K`}
                    icon={DollarSign}
                    color="orange"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Revenue Trend */}
                <Card title="Revenue Trend">
                    <div className="space-y-4">
                        {monthlyData.map((data, index) => (
                            <div key={index}>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-medium text-gray-700">{data.month}</span>
                                    <div className="text-right">
                                        <span className="text-sm font-bold text-gray-900">₹{(data.revenue / 100000).toFixed(1)}L</span>
                                        <span className="text-xs text-gray-600 ml-2">({data.deals} deals)</span>
                                    </div>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3">
                                    <div
                                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full transition-all"
                                        style={{ width: `${(data.revenue / 1250000) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Sales by Region */}
                <Card title="Sales by Region">
                    <div className="space-y-4">
                        {salesByRegion.map((region, index) => (
                            <div key={index} className="p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="font-semibold text-gray-900">{region.region}</h4>
                                    <span className={`text-sm font-medium ${region.growth > 0 ? 'text-green-600' : 'text-red-600'
                                        }`}>
                                        {region.growth > 0 ? '+' : ''}{region.growth}%
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-600">Revenue</p>
                                        <p className="font-bold text-gray-900">₹{(region.revenue / 100000).toFixed(1)}L</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-600">Deals</p>
                                        <p className="font-bold text-gray-900">{region.deals}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Top Performers */}
            <Card title="Top Sales Performers">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deals Closed</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Revenue</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Target Achievement</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Performance</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {topPerformers.map((performer, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold">
                                            {index + 1}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 font-semibold text-sm">
                                                    {performer.name.split(' ').map(n => n[0]).join('')}
                                                </span>
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{performer.name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                        {performer.deals}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                        ₹{(performer.revenue / 100000).toFixed(1)}L
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2 max-w-[100px]">
                                                <div
                                                    className="bg-blue-600 h-2 rounded-full"
                                                    style={{ width: `${performer.target}%` }}
                                                />
                                            </div>
                                            <span className="text-sm font-medium text-gray-900">{performer.target}%</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${performer.target >= 90
                                            ? 'bg-green-100 text-green-800'
                                            : performer.target >= 75
                                                ? 'bg-blue-100 text-blue-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {performer.target >= 90 ? 'Excellent' : performer.target >= 75 ? 'Good' : 'Average'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Sales Pipeline */}
            <Card title="Sales Pipeline Analysis" className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {[
                        { stage: 'Prospecting', count: 25, value: 625000, color: 'blue' },
                        { stage: 'Qualification', count: 18, value: 450000, color: 'purple' },
                        { stage: 'Proposal', count: 12, value: 360000, color: 'indigo' },
                        { stage: 'Negotiation', count: 8, value: 240000, color: 'orange' },
                        { stage: 'Closed Won', count: 45, value: 1250000, color: 'green' }
                    ].map((stage, index) => (
                        <div key={index} className={`p-4 bg-${stage.color}-50 rounded-lg border border-${stage.color}-200`}>
                            <p className={`text-sm font-medium text-${stage.color}-700 mb-2`}>{stage.stage}</p>
                            <p className={`text-2xl font-bold text-${stage.color}-600 mb-1`}>{stage.count}</p>
                            <p className="text-xs text-gray-600">₹{(stage.value / 100000).toFixed(1)}L</p>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};

export default SalesAnalytics;
