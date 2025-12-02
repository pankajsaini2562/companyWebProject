import React, { useState } from 'react';
import { Shield, Users, Lock, Check, Plus, Edit, Trash2 } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';

const RoleManager = () => {
    const [roles, setRoles] = useState([
        {
            id: 1,
            name: 'ADMIN',
            description: 'Full system access',
            users: 2,
            permissions: ['users.create', 'users.edit', 'users.delete', 'roles.manage', 'settings.edit', 'reports.view']
        },
        {
            id: 2,
            name: 'HR',
            description: 'Human resources management',
            users: 5,
            permissions: ['employees.view', 'employees.edit', 'leaves.manage', 'attendance.view', 'payroll.process']
        },
        {
            id: 3,
            name: 'SALES',
            description: 'Sales and CRM access',
            users: 12,
            permissions: ['leads.view', 'leads.edit', 'leads.create', 'clients.view', 'tasks.manage']
        },
        {
            id: 4,
            name: 'ACCOUNTS',
            description: 'Finance and accounting',
            users: 3,
            permissions: ['invoices.view', 'invoices.edit', 'expenses.manage', 'reports.view', 'payments.process']
        },
        {
            id: 5,
            name: 'EMPLOYEE',
            description: 'Basic employee access',
            users: 45,
            permissions: ['profile.view', 'profile.edit', 'attendance.mark', 'leaves.apply', 'tasks.view']
        }
    ]);

    const allPermissions = [
        { module: 'Users', permissions: ['users.view', 'users.create', 'users.edit', 'users.delete'] },
        { module: 'Employees', permissions: ['employees.view', 'employees.create', 'employees.edit', 'employees.delete'] },
        { module: 'Leads', permissions: ['leads.view', 'leads.create', 'leads.edit', 'leads.delete'] },
        { module: 'Invoices', permissions: ['invoices.view', 'invoices.create', 'invoices.edit', 'invoices.delete'] },
        { module: 'Reports', permissions: ['reports.view', 'reports.create', 'reports.export'] },
        { module: 'Settings', permissions: ['settings.view', 'settings.edit'] },
        { module: 'Roles', permissions: ['roles.view', 'roles.manage'] }
    ];

    return (
        <div>
            <PageHeader
                title="Role & Permission Manager"
                description="Manage user roles and access permissions"
                breadcrumbs={[
                    { label: 'Admin', path: '/admin/users' },
                    { label: 'Role Manager' }
                ]}
                actions={
                    <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                        <Plus className="w-4 h-4" />
                        <span>Create New Role</span>
                    </button>
                }
            />

            {/* Roles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {roles.map((role) => (
                    <Card key={role.id} padding={false} className="p-6 hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <Shield className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">{role.name}</h3>
                                    <p className="text-sm text-gray-600">{role.description}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2 mb-4">
                            <Users className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{role.users} users assigned</span>
                        </div>

                        <div className="mb-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">Permissions ({role.permissions.length})</p>
                            <div className="space-y-1">
                                {role.permissions.slice(0, 3).map((permission, index) => (
                                    <div key={index} className="flex items-center space-x-2 text-xs text-gray-600">
                                        <Check className="w-3 h-3 text-green-600" />
                                        <span>{permission}</span>
                                    </div>
                                ))}
                                {role.permissions.length > 3 && (
                                    <p className="text-xs text-blue-600 font-medium">
                                        +{role.permissions.length - 3} more
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex space-x-2 pt-4 border-t border-gray-200">
                            <button className="flex-1 flex items-center justify-center space-x-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium">
                                <Edit className="w-4 h-4" />
                                <span>Edit</span>
                            </button>
                            {role.name !== 'ADMIN' && (
                                <button className="flex-1 flex items-center justify-center space-x-1 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 text-sm font-medium">
                                    <Trash2 className="w-4 h-4" />
                                    <span>Delete</span>
                                </button>
                            )}
                        </div>
                    </Card>
                ))}
            </div>

            {/* All Permissions Table */}
            <Card title="All Available Permissions">
                <div className="space-y-6">
                    {allPermissions.map((module, index) => (
                        <div key={index}>
                            <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                                <Lock className="w-4 h-4 text-blue-600" />
                                <span>{module.module}</span>
                            </h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {module.permissions.map((permission, pIndex) => (
                                    <div key={pIndex} className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                                        <input
                                            type="checkbox"
                                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                        />
                                        <label className="text-sm text-gray-700">{permission}</label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Role Assignment */}
            <Card title="Recent Role Assignments" className="mt-6">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {[
                                { user: 'John Smith', email: 'john@company.com', role: 'SALES', date: '2025-11-28' },
                                { user: 'Sarah Johnson', email: 'sarah@company.com', role: 'HR', date: '2025-11-27' },
                                { user: 'Mike Wilson', email: 'mike@company.com', role: 'ACCOUNTS', date: '2025-11-26' }
                            ].map((assignment, index) => (
                                <tr key={index}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 font-semibold text-sm">
                                                    {assignment.user.split(' ').map(n => n[0]).join('')}
                                                </span>
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{assignment.user}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{assignment.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                                            {assignment.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{assignment.date}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button className="text-blue-600 hover:text-blue-900 font-medium">
                                            Change Role
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default RoleManager;
