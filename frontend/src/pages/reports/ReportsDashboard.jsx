import React, { useState } from 'react';
import { BarChart3, TrendingUp, Download, Filter, Calendar } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';

const ReportsDashboard = () => {
    const [reportType, setReportType] = useState('overview');

    const reportCategories = [
        { id: 'crm', name: 'CRM Reports', count: 12, icon: '📊', color: 'blue' },
        { id: 'hr', name: 'HR Reports', count: 8, icon: '👥', color: 'purple' },
        { id: 'accounting', name: 'Accounting Reports', count: 15, color: 'green', icon: '💰' },
        { id: 'sales', name: 'Sales Reports', count: 10, icon: '📈', color: 'orange' },
    ];

    const recentReports = [
        { name: 'Monthly Sales Report', category: 'Sales', date: '2025-11-30', status: 'Ready' },
        { name: 'Employee Performance', category: 'HR', date: '2025-11-29', status: 'Generating' },
        { name: 'Quarterly Financial', category: 'Accounting', date: '2025-11-28', status: 'Ready' },
        { name: 'Lead Conversion Report', category: 'CRM', date: '2025-11-27', status: 'Ready' },
    ];

    return (
        <div>
            <PageHeader
                title="Reports Dashboard"
                description="Generate and view business reports and analytics"
                actions={
                    <>
                        <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                            <Filter className="w-4 h-4" />
                            <span>Filters</span>
                        </button>
                        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                            <BarChart3 className="w-4 h-4" />
                            <span>Create Report</span>
                        </button>
                    </>
                }
            />

            {/* Report Categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                {reportCategories.map((category) => (
                    <Card key={category.id} padding={false} className="p-6 cursor-pointer hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-4xl">{category.icon}</span>
                            <span className={`px-3 py-1 bg-${category.color}-100 text-${category.color}-800 rounded-full text-sm font-semibold`}>
                                {category.count}
                            </span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                        <p className="text-sm text-gray-600 mt-1">{category.count} available reports</p>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Reports */}
                <div className="lg:col-span-2">
                    <Card title="Recent Reports">
                        <div className="space-y-3">
                            {recentReports.map((report, index) => (
                                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-gray-900">{report.name}</h4>
                                        <div className="flex items-center space-x-4 mt-1">
                                            <span className="text-sm text-gray-600">{report.category}</span>
                                            <span className="text-sm text-gray-400">•</span>
                                            <span className="text-sm text-gray-600 flex items-center">
                                                <Calendar className="w-3 h-3 mr-1" />
                                                {report.date}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${report.status === 'Ready'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {report.status}
                                        </span>
                                        {report.status === 'Ready' && (
                                            <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                                                <Download className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* Quick Actions */}
                <Card title="Quick Actions">
                    <div className="space-y-3">
                        {[
                            { name: 'Sales Summary', icon: TrendingUp },
                            { name: 'HR Analytics', icon: BarChart3 },
                            { name: 'Financial Overview', icon: BarChart3 },
                            { name: 'Custom Report', icon: BarChart3 },
                        ].map((action, index) => (
                            <button
                                key={index}
                                className="w-full flex items-center space-x-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg hover:from-blue-100 hover:to-purple-100 transition-colors"
                            >
                                <action.icon className="w-5 h-5 text-blue-600" />
                                <span className="font-medium text-gray-900">{action.name}</span>
                            </button>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Statistics */}
            <Card title="Report Statistics" className="mt-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <p className="text-3xl font-bold text-blue-600">45</p>
                        <p className="text-sm text-gray-600 mt-1">Total Reports</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                        <p className="text-3xl font-bold text-green-600">28</p>
                        <p className="text-sm text-gray-600 mt-1">This Month</p>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <p className="text-3xl font-bold text-purple-600">12</p>
                        <p className="text-sm text-gray-600 mt-1">Scheduled</p>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                        <p className="text-3xl font-bold text-orange-600">156</p>
                        <p className="text-sm text-gray-600 mt-1">Downloads</p>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default ReportsDashboard;
