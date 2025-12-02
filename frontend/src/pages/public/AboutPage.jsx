import React from 'react';
import { Building2, Target, Users, Award, TrendingUp, Globe } from 'lucide-react';

const AboutPage = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
            {/* Header */}
            <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-6">
                <nav className="container mx-auto px-6 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <Building2 className="w-8 h-8" />
                        <span className="text-2xl font-bold">CRM Pro</span>
                    </div>
                    <div className="hidden md:flex items-center space-x-8">
                        <a href="/home" className="hover:text-blue-200 transition-colors">Home</a>
                        <a href="/contact" className="hover:text-blue-200 transition-colors">Contact</a>
                        <a href="/careers" className="hover:text-blue-200 transition-colors">Careers</a>
                        <a href="/login" className="px-6 py-2 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50">
                            Login
                        </a>
                    </div>
                </nav>
            </header>

            {/* Hero */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
                <div className="container mx-auto px-6 text-center">
                    <h1 className="text-5xl md:text-6xl font-bold mb-6">About CRM Pro</h1>
                    <p className="text-xl text-blue-100 max-w-3xl mx-auto">
                        Empowering businesses with intelligent automation and seamless management solutions since 2020
                    </p>
                </div>
            </div>

            {/* Mission & Vision */}
            <div className="container mx-auto px-6 py-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
                    <div className="bg-white p-8 rounded-2xl shadow-lg">
                        <Target className="w-12 h-12 text-blue-600 mb-4" />
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Mission</h2>
                        <p className="text-gray-600 leading-relaxed">
                            To revolutionize business management by providing an all-in-one platform that seamlessly integrates CRM, HR, Accounting, and WFH capabilities. We strive to empower organizations of all sizes to streamline operations, enhance productivity, and drive sustainable growth through innovative technology solutions.
                        </p>
                    </div>
                    <div className="bg-white p-8 rounded-2xl shadow-lg">
                        <Globe className="w-12 h-12 text-purple-600 mb-4" />
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Vision</h2>
                        <p className="text-gray-600 leading-relaxed">
                            To become the global leader in comprehensive business management solutions, recognized for our commitment to innovation, customer success, and creating value. We envision a future where businesses can focus on what they do best while our platform handles the complexities of modern operations.
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-white mb-20">
                    <h2 className="text-4xl font-bold text-center mb-12">Our Impact in Numbers</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        <div className="text-center">
                            <p className="text-5xl font-bold mb-2">500+</p>
                            <p className="text-blue-100">Active Clients</p>
                        </div>
                        <div className="text-center">
                            <p className="text-5xl font-bold mb-2">50K+</p>
                            <p className="text-blue-100">Users Worldwide</p>
                        </div>
                        <div className="text-center">
                            <p className="text-5xl font-bold mb-2">99.9%</p>
                            <p className="text-blue-100">Uptime</p>
                        </div>
                        <div className="text-center">
                            <p className="text-5xl font-bold mb-2">24/7</p>
                            <p className="text-blue-100">Support</p>
                        </div>
                    </div>
                </div>

                {/* Values */}
                <div className="mb-20">
                    <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">Our Core Values</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: Users,
                                title: 'Customer First',
                                description: 'We prioritize our customers\' success above all else, ensuring their needs drive our innovation and service delivery.'
                            },
                            {
                                icon: TrendingUp,
                                title: 'Innovation',
                                description: 'We constantly push boundaries, embracing new technologies and methodologies to deliver cutting-edge solutions.'
                            },
                            {
                                icon: Award,
                                title: 'Excellence',
                                description: 'We maintain the highest standards in everything we do, from product quality to customer support.'
                            },
                            {
                                icon: Target,
                                title: 'Integrity',
                                description: 'We operate with transparency and honesty, building trust through ethical practices and accountability.'
                            },
                            {
                                icon: Users,
                                title: 'Collaboration',
                                description: 'We believe in the power of teamwork, fostering an inclusive environment where diverse perspectives thrive.'
                            },
                            {
                                icon: Globe,
                                title: 'Global Mindset',
                                description: 'We think globally while acting locally, understanding diverse markets and cultural nuances.'
                            }
                        ].map((value, index) => (
                            <div key={index} className="bg-white p-6 rounded-2xl shadow-lg">
                                <value.icon className="w-12 h-12 text-blue-600 mb-4" />
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{value.title}</h3>
                                <p className="text-gray-600">{value.description}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Team */}
                <div className="mb-20">
                    <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">Meet Our Leadership</h2>
                    <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
                        Our diverse team of experts brings together decades of experience in technology, business, and customer success
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        {[
                            { name: 'Rajesh Kumar', role: 'CEO & Founder', image: null },
                            { name: 'Priya Sharma', role: 'CTO', image: null },
                            { name: 'Amit Patel', role: 'VP of Sales', image: null },
                            { name: 'Neha Singh', role: 'Head of Product', image: null }
                        ].map((member, index) => (
                            <div key={index} className="text-center">
                                <div className="w-32 h-32 mx-auto mb-4 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                                    <span className="text-3xl font-bold text-blue-600">
                                        {member.name.split(' ').map(n => n[0]).join('')}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">{member.name}</h3>
                                <p className="text-gray-600">{member.role}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* CTA */}
                <div className="bg-white rounded-3xl p-12 text-center shadow-lg">
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">
                        Ready to Join Our Journey?
                    </h2>
                    <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                        Whether you're looking for a career opportunity or want to transform your business, we'd love to hear from you
                    </p>
                    <div className="flex items-center justify-center space-x-4">
                        <a href="/careers" className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 font-semibold text-lg">
                            View Careers
                        </a>
                        <a href="/contact" className="px-8 py-4 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 font-semibold text-lg">
                            Contact Us
                        </a>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="container mx-auto px-6 text-center">
                    <div className="flex items-center justify-center space-x-2 mb-4">
                        <Building2 className="w-6 h-6" />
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

export default AboutPage;
