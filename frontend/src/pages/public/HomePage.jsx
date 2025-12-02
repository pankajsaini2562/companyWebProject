import React from 'react';
import { Building2, Users, Target, Award, Briefcase, Heart } from 'lucide-react';

const HomePage = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
            {/* Hero Section */}
            <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <nav className="container mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <Building2 className="w-8 h-8" />
                        <span className="text-2xl font-bold">CRM Pro</span>
                    </div>
                    <div className="hidden md:flex items-center space-x-8">
                        <a href="#features" className="hover:text-blue-200 transition-colors">Features</a>
                        <a href="#about" className="hover:text-blue-200 transition-colors">About</a>
                        <a href="#contact" className="hover:text-blue-200 transition-colors">Contact</a>
                        <a href="/login" className="px-6 py-2 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                            Login
                        </a>
                    </div>
                </nav>

                <div className="container mx-auto px-6 py-20 text-center">
                    <h1 className="text-5xl md:text-6xl font-bold mb-6">
                        Complete Business Management Solution
                    </h1>
                    <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
                        Streamline your CRM, HR, Accounting, and WFH operations in one powerful platform
                    </p>
                    <div className="flex items-center justify-center space-x-4">
                        <a href="/register" className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-colors">
                            Get Started Free
                        </a>
                        <a href="#features" className="px-8 py-4 border-2 border-white text-white rounded-lg font-semibold text-lg hover:bg-white hover:text-blue-600 transition-colors">
                            Learn More
                        </a>
                    </div>
                </div>
            </header>

            {/* Features Section */}
            <section id="features" className="container mx-auto px-6 py-20">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">
                        Everything You Need to Run Your Business
                    </h2>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Powerful features designed to help you manage every aspect of your organization
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[
                        {
                            icon: Users,
                            title: 'CRM Management',
                            description: 'Track leads, manage clients, and close more deals with our powerful CRM tools',
                            color: 'blue'
                        },
                        {
                            icon: Briefcase,
                            title: 'HR Management',
                            description: 'Streamline recruitment, attendance, payroll, and performance tracking',
                            color: 'purple'
                        },
                        {
                            icon: Target,
                            title: 'Accounting & Finance',
                            description: 'Manage invoices, expenses, GST reports, and financial analytics',
                            color: 'green'
                        },
                        {
                            icon: Award,
                            title: 'WFH Ready',
                            description: 'Remote attendance, productivity tracking, and collaboration tools',
                            color: 'orange'
                        },
                        {
                            icon: Building2,
                            title: 'Multi-Branch Support',
                            description: 'Manage multiple branches and franchises from a single dashboard',
                            color: 'indigo'
                        },
                        {
                            icon: Heart,
                            title: 'AI-Powered Insights',
                            description: 'Get intelligent recommendations and forecasts for better decision making',
                            color: 'pink'
                        },
                    ].map((feature, index) => (
                        <div key={index} className="p-6 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
                            <div className={`w-14 h-14 bg-${feature.color}-100 rounded-lg flex items-center justify-center mb-4`}>
                                <feature.icon className={`w-7 h-7 text-${feature.color}-600`} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                            <p className="text-gray-600">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Stats Section */}
            <section className="bg-gradient-to-r from-blue-600 to-purple-600 py-16">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                        <div>
                            <p className="text-5xl font-bold mb-2">500+</p>
                            <p className="text-blue-100">Active Users</p>
                        </div>
                        <div>
                            <p className="text-5xl font-bold mb-2">50K+</p>
                            <p className="text-blue-100">Leads Managed</p>
                        </div>
                        <div>
                            <p className="text-5xl font-bold mb-2">99.9%</p>
                            <p className="text-blue-100">Uptime</p>
                        </div>
                        <div>
                            <p className="text-5xl font-bold mb-2">24/7</p>
                            <p className="text-blue-100">Support</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="container mx-auto px-6 py-20">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white">
                    <h2 className="text-4xl font-bold mb-4">
                        Ready to Transform Your Business?
                    </h2>
                    <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
                        Join hundreds of businesses already using our platform to streamline their operations
                    </p>
                    <a href="/register" className="inline-block px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-colors">
                        Start Your Free Trial
                    </a>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <div className="flex items-center space-x-2 mb-4">
                                <Building2 className="w-6 h-6" />
                                <span className="text-xl font-bold">CRM Pro</span>
                            </div>
                            <p className="text-gray-400">
                                Complete business management solution for modern organizations
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Product</h4>
                            <ul className="space-y-2 text-gray-400">
                                <li><a href="#" className="hover:text-white">Features</a></li>
                                <li><a href="#" className="hover:text-white">Pricing</a></li>
                                <li><a href="#" className="hover:text-white">Security</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Company</h4>
                            <ul className="space-y-2 text-gray-400">
                                <li><a href="/about" className="hover:text-white">About</a></li>
                                <li><a href="/careers" className="hover:text-white">Careers</a></li>
                                <li><a href="/contact" className="hover:text-white">Contact</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Support</h4>
                            <ul className="space-y-2 text-gray-400">
                                <li><a href="#" className="hover:text-white">Help Center</a></li>
                                <li><a href="#" className="hover:text-white">Documentation</a></li>
                                <li><a href="#" className="hover:text-white">API</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
                        <p>&copy; 2025 CRM Pro. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default HomePage;
