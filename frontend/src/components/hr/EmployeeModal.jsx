import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import toast from 'react-hot-toast';
import { hrAPI, adminAPI } from '../../services/apiService';

export default function EmployeeModal({ isOpen, onClose, employee, onSuccess }) {
    const [users, setUsers] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [formData, setFormData] = useState(employee || {
        userId: '',
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        employeeCode: '',
        dateOfJoining: '',
        department: '',
        designation: '',
        basicSalary: '',
        role: 'EMPLOYEE',
        status: 'ACTIVE'
    });
    const [loading, setLoading] = useState(false);

    // Fetch users when modal opens for adding new employee
    useEffect(() => {
        if (isOpen && !employee) {
            fetchUsers();
        }
    }, [isOpen, employee]);

    // Reset form when modal closes or employee changes
    useEffect(() => {
        if (employee) {
            // Format dates from ISO to YYYY-MM-DD for HTML date inputs
            const formattedEmployee = {
                ...employee,
                dateOfBirth: employee.dateOfBirth ? employee.dateOfBirth.split('T')[0] : '',
                dateOfJoining: employee.dateOfJoining ? employee.dateOfJoining.split('T')[0] : ''
            };
            setFormData(formattedEmployee);
            setSelectedUserId('');
        } else {
            setFormData({
                userId: '',
                firstName: '',
                lastName: '',
                email: '',
                phone: '',
                dateOfBirth: '',
                employeeCode: '',
                dateOfJoining: '',
                department: '',
                designation: '',
                basicSalary: '',
                role: 'EMPLOYEE',
                status: 'ACTIVE'
            });
            setSelectedUserId('');
        }
    }, [employee, isOpen]);

    const fetchUsers = async () => {
        try {
            setLoadingUsers(true);
            const response = await adminAPI.getUsers({ limit: 1000 });
            const allUsers = response.data?.users || response.users || [];

            // Filter out users who are already employees
            // This would require an API change, but for now we'll show all users
            setUsers(allUsers);
        } catch (error) {
            console.error('Failed to fetch users:', error);
            toast.error('Failed to load users');
        } finally {
            setLoadingUsers(false);
        }
    };

    const handleUserSelect = (e) => {
        const userId = e.target.value;
        setSelectedUserId(userId);

        if (userId) {
            const selectedUser = users.find(u => u.id === userId);
            if (selectedUser) {
                setFormData(prev => ({
                    ...prev,
                    userId: selectedUser.id,
                    firstName: selectedUser.firstName || '',
                    lastName: selectedUser.lastName || '',
                    email: selectedUser.email || '',
                    phone: selectedUser.phone || '',
                    dateOfBirth: selectedUser.dateOfBirth || '',
                    role: selectedUser.role || 'EMPLOYEE'
                }));
            }
        } else {
            // Reset to empty form if no user selected
            setFormData({
                userId: '',
                firstName: '',
                lastName: '',
                email: '',
                phone: '',
                dateOfBirth: '',
                employeeCode: '',
                dateOfJoining: '',
                department: '',
                designation: '',
                basicSalary: '',
                role: 'EMPLOYEE',
                status: 'ACTIVE'
            });
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Prepare data with proper date formatting
            const submitData = {
                ...formData,
                // Convert dates from YYYY-MM-DD to ISO 8601 datetime format
                dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth).toISOString() : undefined,
                dateOfJoining: formData.dateOfJoining ? new Date(formData.dateOfJoining).toISOString() : undefined,
                basicSalary: formData.basicSalary ? parseFloat(formData.basicSalary) : undefined
            };

            if (employee?.id) {
                // Update existing employee
                await hrAPI.updateEmployee(employee.id, submitData);
                toast.success('Employee updated successfully');
            } else {
                // Create new employee
                await hrAPI.createEmployee(submitData);
                toast.success('Employee created successfully');
            }
            onSuccess();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || error?.message || 'Failed to save employee');
            console.error('Employee save error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={employee ? 'Edit Employee' : 'Add New Employee'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* User Selection (Only for new employees) */}
                {!employee && (
                    <div className="pb-4 border-b border-gray-200">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Existing User *
                        </label>
                        <select
                            value={selectedUserId}
                            onChange={handleUserSelect}
                            className="input-field"
                            disabled={loadingUsers}
                            required
                        >
                            <option value="">
                                {loadingUsers ? 'Loading users...' : 'Choose a user to make employee'}
                            </option>
                            {users.map((user) => (
                                <option key={user.id} value={user.id}>
                                    {user.firstName} {user.lastName} ({user.email})
                                </option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">
                            Select a user from the system to assign employee details
                        </p>
                    </div>
                )}

                {/* Personal Information */}
                <div>
                    <h3 className="text-lg font-semibold mb-3">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                First Name *
                            </label>
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                                disabled={employee ? false : !selectedUserId}
                                className="input-field disabled:bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Last Name *
                            </label>
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                                disabled={employee ? false : !selectedUserId}
                                className="input-field disabled:bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email *
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                disabled={employee ? false : !selectedUserId}
                                className="input-field disabled:bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Phone
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                disabled={employee ? false : !selectedUserId}
                                className="input-field disabled:bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Date of Birth
                            </label>
                            <input
                                type="date"
                                name="dateOfBirth"
                                value={formData.dateOfBirth}
                                onChange={handleChange}
                                disabled={employee ? false : !selectedUserId}
                                className="input-field disabled:bg-gray-100"
                            />
                        </div>
                    </div>
                </div>

                {/* Employment Details */}
                <div>
                    <h3 className="text-lg font-semibold mb-3">Employment Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Employee Code *
                            </label>
                            <input
                                type="text"
                                name="employeeCode"
                                value={formData.employeeCode}
                                onChange={handleChange}
                                required
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Date of Joining *
                            </label>
                            <input
                                type="date"
                                name="dateOfJoining"
                                value={formData.dateOfJoining}
                                onChange={handleChange}
                                required
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Department (Optional)
                            </label>
                            <select
                                name="department"
                                value={formData.department}
                                onChange={handleChange}
                                className="input-field"
                            >
                                <option value="">Select Department</option>
                                <option value="ENGINEERING">Engineering</option>
                                <option value="SALES">Sales</option>
                                <option value="MARKETING">Marketing</option>
                                <option value="HR">HR</option>
                                <option value="FINANCE">Finance</option>
                                <option value="OPERATIONS">Operations</option>
                                <option value="IT">IT</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Designation *
                            </label>
                            <input
                                type="text"
                                name="designation"
                                value={formData.designation}
                                onChange={handleChange}
                                required
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Basic Salary
                            </label>
                            <input
                                type="number"
                                name="basicSalary"
                                value={formData.basicSalary}
                                onChange={handleChange}
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Role *
                            </label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                required
                                className="input-field"
                            >
                                <option value="EMPLOYEE">Employee</option>
                                <option value="HR">HR</option>
                                <option value="ADMIN">Admin</option>
                                <option value="ACCOUNTS">Accounts</option>
                                <option value="PARTNER">Partner</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Status *
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                required
                                className="input-field"
                            >
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn-secondary"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={loading}
                    >
                        {loading ? 'Saving...' : (employee ? 'Update' : 'Create')}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
