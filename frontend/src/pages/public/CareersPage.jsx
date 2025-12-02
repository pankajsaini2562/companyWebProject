import React, { useState } from 'react';
import { Briefcase, MapPin, DollarSign, Clock, Search, Filter } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import EmptyState from '../../components/shared/EmptyState';

const CareersPage = () => {
    const [selectedDepartment, setSelectedDepartment] = useState('all');

    const jobs = [
        {
            id: 1,
            title: 'Senior Sales Manager',
            department: 'Sales',
            location: 'Mumbai, India',
            type: 'Full-time',
            salary: '₹8-12 LPA',
            posted: '2 days ago',
            description: 'Lead our sales team to achieve revenue targets and drive business growth.'
        },
        {
            id: 2,
            title: 'HR Executive',
            department: 'Human Resources',
            location: 'Delhi, India',
            type: 'Full-time',
            salary: '₹4-6 LPA',
            posted: '5 days ago',
            description: 'Manage recruitment, employee relations, and HR operations.'
        },
        {
            id: 3,
            title: 'Full Stack Developer',
            department: 'Technology',
            location: 'Bangalore, India',
            type: 'Full-time',
            salary: '₹10-15 LPA',
            posted: '1 week ago',
            description: 'Build and maintain web applications using modern technologies.'
        },
        {
            id: 4,
            title: 'Marketing Specialist',
            department: 'Marketing',
            location: 'Pune, India',
            type: 'Full-time',
            salary: '₹5-8 LPA',
            posted: '3 days ago',
            description: 'Plan and execute marketing campaigns to drive brand awareness.'
        },
        {
            id: 5,
            title: 'Account Manager',
            department: 'Accounts',
            location: 'Hyderabad, India',
            type: 'Full-time',
            salary: '₹6-9 LPA',
            posted: '1 week ago',
            description: 'Manage financial records, invoicing, and accounting operations.'
        }
    ];

    const departments = ['all', 'Sales', 'Human Resources', 'Technology', 'Marketing', 'Accounts'];

    const filteredJobs = selectedDepartment === 'all'
        ? jobs
        : jobs.filter(job => job.department === selectedDepartment);

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
            {/* Header */}
            <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-6">
                <nav className="container mx-auto px-6 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <Briefcase className="w-8 h-8" />
                        <span className="text-2xl font-bold">CRM Pro</span>
                    </div>
                    <div className="hidden md:flex items-center space-x-8">
                        <a href="/home" className="hover:text-blue-200 transition-colors">Home</a>
                        <a href="/about" className="hover:text-blue-200 transition-colors">About</a>
                        <a href="/contact" className="hover:text-blue-200 transition-colors">Contact</a>
                        <a href="/login" className="px-6 py-2 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50">
                            Login
                        </a>
                    </div>
                </nav>
            </header>

            {/* Hero */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
                <div className="container mx-auto px-6 text-center">
                    <h1 className="text-5xl md:text-6xl font-bold mb-6">Join Our Team</h1>
                    <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8">
                        Build your career with us. We're looking for talented individuals who are passionate about innovation and excellence.
                    </p>
                    <div className="max-w-2xl mx-auto">
                        <div className="flex space-x-2">
                            <div className="flex-1 relative">
                                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search for jobs..."
                                    className="w-full pl-12 pr-4 py-4 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-300"
                                />
                            </div>
                            <button className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50">
                                Search
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Jobs Section */}
            <div className="container mx-auto px-6 py-16">
                {/* Filters */}
                <div className="mb-8 flex items-center justify-between">
                    <h2 className="text-3xl font-bold text-gray-900">Open Positions</h2>
                    <div className="flex items-center space-x-2">
                        {departments.map((dept) => (
                            <button
                                key={dept}
                                onClick={() => setSelectedDepartment(dept)}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${selectedDepartment === dept
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-white text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                {dept === 'all' ? 'All' : dept}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Job Listings */}
                <div className="grid grid-cols-1 gap-6">
                    {filteredJobs.map((job) => (
                        <div key={job.id} className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-3 mb-2">
                                        <h3 className="text-2xl font-bold text-gray-900">{job.title}</h3>
                                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                                            {job.department}
                                        </span>
                                    </div>
                                    <p className="text-gray-600 mb-4">{job.description}</p>
                                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                                        <div className="flex items-center space-x-2">
                                            <MapPin className="w-4 h-4" />
                                            <span>{job.location}</span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Clock className="w-4 h-4" />
                                            <span>{job.type}</span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <DollarSign className="w-4 h-4" />
                                            <span>{job.salary}</span>
                                        </div>
                                        <span className="text-gray-500">Posted {job.posted}</span>
                                    </div>
                                </div>
                                <button className="ml-4 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 font-semibold whitespace-nowrap">
                                    Apply Now
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Benefits Section */}
            <div className="bg-white py-16">
                <div className="container mx-auto px-6">
                    <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">Why Work With Us?</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { title: 'Competitive Salary', description: 'Industry-leading compensation packages', icon: '💰' },
                            { title: 'Work-Life Balance', description: 'Flexible working hours and remote options', icon: '⚖️' },
                            { title: 'Growth Opportunities', description: 'Continuous learning and career advancement', icon: '📈' },
                            { title: 'Health Benefits', description: 'Comprehensive health insurance coverage', icon: '🏥' },
                            { title: 'Team Culture', description: 'Collaborative and inclusive work environment', icon: '🤝' },
                            { title: 'Modern Office', description: 'State-of-the-art facilities and equipment', icon: '🏢' }
                        ].map((benefit, index) => (
                            <div key={index} className="text-center p-6">
                                <div className="text-5xl mb-4">{benefit.icon}</div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{benefit.title}</h3>
                                <p className="text-gray-600">{benefit.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="container mx-auto px-6 text-center">
                    <div className="flex items-center justify-center space-x-2 mb-4">
                        <Briefcase className="w-6 h-6" />
                        <span className="text-xl font-bold">CRM Pro</span>
                    </div>
                    <p className="text-gray-400">
                        &copy; 2025 CRM Pro. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default CareersPage;
