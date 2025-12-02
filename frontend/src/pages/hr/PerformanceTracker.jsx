import React, { useState } from 'react';
import { TrendingUp, Target, Award, Star, BarChart3, Users } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import StatCard from '../../components/common/StatCard';

const PerformanceTracker = () => {
    const [selectedPeriod, setSelectedPeriod] = useState('month');

    const employees = [
        {
            id: 1,
            name: 'John Smith',
            department: 'Sales',
            kpi: 92,
            tasksCompleted: 48,
            targetAchievement: 95,
            rating: 4.5,
            trend: 'up'
        },
        {
            id: 2,
            name: 'Sarah Johnson',
            department: 'Marketing',
            kpi: 88,
            tasksCompleted: 42,
            targetAchievement: 88,
            rating: 4.3,
            trend: 'up'
        },
        {
            id: 3,
            name: 'Mike Wilson',
            department: 'HR',
            kpi: 85,
            tasksCompleted: 39,
            targetAchievement: 82,
            rating: 4.2,
            trend: 'down'
        },
        {
            id: 4,
            name: 'Emily Davis',
            department: 'Accounts',
            kpi: 90,
            tasksCompleted: 45,
            targetAchievement: 91,
            rating: 4.4,
            trend: 'up'
        },
    ];

    const getKPIColor = (score) => {
        if (score >= 90) return 'text-green-600 bg-green-100';
        if (score >= 75) return 'text-blue-600 bg-blue-100';
        if (score >= 60) return 'text-yellow-600 bg-yellow-100';
        return 'text-red-600 bg-red-100';
    };

    return (
        <div>
            <PageHeader
                title="Performance Tracker"
                description="Monitor employee performance and KPIs"
                breadcrumbs={[
                    { label: 'HR', path: '/hr/employees' },
                    { label: 'Performance Tracker' },
                ]}
                actions={
                    <select
                        value={selectedPeriod}
                        onChange={(e) => setSelectedPeriod(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="week">This Week</option>
                        <option value="month">This Month</option>
                        <option value="quarter">This Quarter</option>
                        <option value="year">This Year</option>
                    </select>
                }
            />

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <StatCard
                    title="Average KPI"
                    value="88.8%"
                    icon={Target}
                    trend={{ value: 5.2, isPositive: true }}
                    color="blue"
                />
                <StatCard
                    title="Top Performers"
                    value="12"
                    icon={Award}
                    color="green"
                />
                <StatCard
                    title="Tasks Completed"
                    value="174"
                    icon={TrendingUp}
                    trend={{ value: 12.3, isPositive: true }}
                    color="purple"
                />
                <StatCard
                    title="Team Members"
                    value={employees.length}
                    icon={Users}
                    color="orange"
                />
            </div>

            {/* Performance Table */}
            <Card title="Employee Performance Overview">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">KPI Score</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tasks</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Target Achievement</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trend</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {employees.map((employee) => (
                                <tr key={employee.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 flex-shrink-0 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 font-semibold text-sm">
                                                    {employee.name.split(' ').map(n => n[0]).join('')}
                                                </span>
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {employee.department}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 inline-flex text-sm font-semibold rounded-full ${getKPIColor(employee.kpi)}`}>
                                            {employee.kpi}%
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {employee.tasksCompleted}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                                                <div
                                                    className="bg-blue-600 h-2 rounded-full"
                                                    style={{ width: `${employee.targetAchievement}%` }}
                                                />
                                            </div>
                                            <span className="text-sm text-gray-900">{employee.targetAchievement}%</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 mr-1" />
                                            <span className="text-sm font-medium text-gray-900">{employee.rating}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {employee.trend === 'up' ? (
                                            <TrendingUp className="w-5 h-5 text-green-600" />
                                        ) : (
                                            <TrendingUp className="w-5 h-5 text-red-600 transform rotate-180" />
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button className="text-blue-600 hover:text-blue-900 font-medium">
                                            View Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Performance Insights */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                <Card title="Department Performance">
                    <div className="space-y-4">
                        {['Sales', 'Marketing', 'HR', 'Accounts'].map((dept, index) => {
                            const scores = [92, 88, 85, 90];
                            return (
                                <div key={dept}>
                                    <div className="flex justify-between mb-2">
                                        <span className="font-medium text-gray-700">{dept}</span>
                                        <span className="text-sm font-semibold text-gray-900">{scores[index]}%</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-3">
                                        <div
                                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all"
                                            style={{ width: `${scores[index]}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </Card>

                <Card title="Performance Distribution">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-green-600 rounded-full" />
                                <span className="text-sm font-medium text-gray-700">Excellent (90-100)</span>
                            </div>
                            <span className="text-lg font-bold text-green-600">2</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-blue-600 rounded-full" />
                                <span className="text-sm font-medium text-gray-700">Good (75-89)</span>
                            </div>
                            <span className="text-lg font-bold text-blue-600">2</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-yellow-600 rounded-full" />
                                <span className="text-sm font-medium text-gray-700">Average (60-74)</span>
                            </div>
                            <span className="text-lg font-bold text-yellow-600">0</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-red-600 rounded-full" />
                                <span className="text-sm font-medium text-gray-700">Needs Improvement (&lt;60)</span>
                            </div>
                            <span className="text-lg font-bold text-red-600">0</span>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default PerformanceTracker;
