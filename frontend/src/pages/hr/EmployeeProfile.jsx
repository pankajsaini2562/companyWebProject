import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Briefcase, Calendar, MapPin, Award, Edit, Download } from 'lucide-react';
import { useParams } from 'react-router-dom';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import { hrAPI } from '../../services/apiService';
import { toast } from 'react-hot-toast';

const EmployeeProfile = () => {
    const { id } = useParams();
    const [activeTab, setActiveTab] = useState('personal');
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [attendanceRecords, setAttendanceRecords] = useState([]);

    useEffect(() => {
        if (id) {
            fetchEmployeeData();
        }
    }, [id]);

    const fetchEmployeeData = async () => {
        try {
            setLoading(true);
            const response = await hrAPI.getEmployeeById(id);
            setEmployee(response.data || response);

            // Fetch attendance records
            const attResponse = await hrAPI.getEmployeeAttendance(id, { limit: 10 });
            setAttendanceRecords(attResponse.data || []);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch employee data');
            console.error('Employee fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!employee) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <p className="text-gray-600">Employee not found</p>
                    <button onClick={() => window.history.back()} className="mt-4 text-blue-600 hover:underline">
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <PageHeader
                title={employee.name}
                description={`${employee.designation} - ${employee.department}`}
                breadcrumbs={[
                    { label: 'HR', path: '/hr/employees' },
                    { label: 'Employees', path: '/hr/employees' },
                    { label: employee.name }
                ]}
                actions={
                    <>
                        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">
                            <Edit className="w-4 h-4 inline mr-2" />
                            Edit Profile
                        </button>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                            <Download className="w-4 h-4 inline mr-2" />
                            Download Profile
                        </button>
                    </>
                }
            />

            {/* Profile Summary */}
            <Card className="mb-6">
                <div className="flex items-start space-x-6">
                    <div className="h-24 w-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-3xl font-bold text-blue-600">
                            {employee.name.split(' ').map(n => n[0]).join('')}
                        </span>
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">{employee.name}</h2>
                                <p className="text-gray-600">{employee.designation} • {employee.employeeId}</p>
                            </div>
                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                {employee.status}
                            </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="flex items-center space-x-2">
                                <Mail className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-600">{employee.email}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Phone className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-600">{employee.phone}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Briefcase className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-600">{employee.department}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-600">Joined {employee.joiningDate}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Performance Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <Card padding={false} className="p-4">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-green-50 rounded-lg">
                            <Award className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Performance</p>
                            <p className="text-lg font-bold text-gray-900">{employee.performance.rating}/5.0</p>
                        </div>
                    </div>
                </Card>
                <Card padding={false} className="p-4">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <Calendar className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Attendance</p>
                            <p className="text-lg font-bold text-gray-900">{employee.performance.attendance}%</p>
                        </div>
                    </div>
                </Card>
                <Card padding={false} className="p-4">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-purple-50 rounded-lg">
                            <Briefcase className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Tasks Done</p>
                            <p className="text-lg font-bold text-gray-900">{employee.performance.tasksCompleted}</p>
                        </div>
                    </div>
                </Card>
                <Card padding={false} className="p-4">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-orange-50 rounded-lg">
                            <Award className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Projects</p>
                            <p className="text-lg font-bold text-gray-900">{employee.performance.projectsHandled}</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="flex space-x-8">
                    {['personal', 'attendance', 'documents', 'skills'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                                }`}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'personal' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card title="Personal Information">
                        <div className="space-y-4">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Date of Birth</span>
                                <span className="font-medium text-gray-900">{employee.dateOfBirth}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Blood Group</span>
                                <span className="font-medium text-gray-900">{employee.bloodGroup}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Emergency Contact</span>
                                <span className="font-medium text-gray-900">{employee.emergencyContact}</span>
                            </div>
                            <div>
                                <p className="text-gray-600 mb-2">Address</p>
                                <p className="font-medium text-gray-900">{employee.address}</p>
                            </div>
                        </div>
                    </Card>

                    <Card title="Employment Details">
                        <div className="space-y-4">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Employee ID</span>
                                <span className="font-medium text-gray-900">{employee.employeeId}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Department</span>
                                <span className="font-medium text-gray-900">{employee.department}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Designation</span>
                                <span className="font-medium text-gray-900">{employee.designation}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Joining Date</span>
                                <span className="font-medium text-gray-900">{employee.joiningDate}</span>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            {activeTab === 'attendance' && (
                <Card title="Recent Attendance">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check In</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check Out</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {employee.attendance.map((record, index) => (
                                    <tr key={index}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.checkIn}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.checkOut}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                                {record.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {activeTab === 'documents' && (
                <Card title="Documents">
                    <div className="space-y-3">
                        {employee.documents.map((doc, index) => (
                            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <div>
                                    <p className="font-medium text-gray-900">{doc.name}</p>
                                    <p className="text-sm text-gray-600">Uploaded on {doc.uploadDate}</p>
                                </div>
                                <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                                    Download
                                </button>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

            {activeTab === 'skills' && (
                <Card title="Skills & Expertise">
                    <div className="flex flex-wrap gap-2">
                        {employee.skills.map((skill, index) => (
                            <span key={index} className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-medium">
                                {skill}
                            </span>
                        ))}
                    </div>
                </Card>
            )}
        </div>
    );
};

export default EmployeeProfile;
