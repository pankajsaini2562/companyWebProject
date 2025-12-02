import { useState, useEffect } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { rolesApi } from '../../services/api/index';
import Modal from '../../components/common/Modal';
import { toast } from 'react-hot-toast';

const RolesPage = () => {
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState(null);
    const [selectedPermissions, setSelectedPermissions] = useState([]);

    const [formData, setFormData] = useState({ name: '', description: '' });

    useEffect(() => {
        fetchRoles();
        fetchPermissions();
    }, [searchTerm]);

    const fetchRoles = async () => {
        try {
            setLoading(true);
            const response = await rolesApi.getRoles({ search: searchTerm || undefined });
            setRoles(response.data || []);
        } catch (error) {
            toast.error(error.message || 'Failed to fetch roles');
        } finally {
            setLoading(false);
        }
    };

    const fetchPermissions = async () => {
        try {
            const response = await rolesApi.getPermissions({ limit: 100 });
            setPermissions(response.data || []);
        } catch (error) {
            console.error('Failed to fetch permissions:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (selectedRole) {
                await rolesApi.updateRole(selectedRole.id, formData);
                toast.success('Role updated successfully');
            } else {
                await rolesApi.createRole(formData);
                toast.success('Role created successfully');
            }
            setIsModalOpen(false);
            resetForm();
            fetchRoles();
        } catch (error) {
            toast.error(error.message || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this role?')) return;
        try {
            await rolesApi.deleteRole(id);
            toast.success('Role deleted successfully');
            fetchRoles();
        } catch (error) {
            toast.error(error.message || 'Failed to delete role');
        }
    };

    const handleManagePermissions = async (role) => {
        setSelectedRole(role);
        const rolePerms = await rolesApi.getRolePermissions(role.id);
        setSelectedPermissions(rolePerms.data?.map(p => p.id) || []);
        setIsPermissionModalOpen(true);
    };

    const handleSavePermissions = async () => {
        try {
            await rolesApi.assignPermissions(selectedRole.id, selectedPermissions);
            toast.success('Permissions updated successfully');
            setIsPermissionModalOpen(false);
            fetchRoles();
        } catch (error) {
            toast.error(error.message || 'Failed to update permissions');
        }
    };

    const togglePermission = (permId) => {
        setSelectedPermissions(prev =>
            prev.includes(permId) ? prev.filter(id => id !== permId) : [...prev, permId]
        );
    };

    const resetForm = () => {
        setSelectedRole(null);
        setFormData({ name: '', description: '' });
    };

    const handleEdit = (role) => {
        setSelectedRole(role);
        setFormData({ name: role.name || '', description: role.description || '' });
        setIsModalOpen(true);
    };

    const groupedPermissions = permissions.reduce((acc, perm) => {
        if (!acc[perm.resource]) acc[perm.resource] = [];
        acc[perm.resource].push(perm);
        return acc;
    }, {});

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-semibold text-gray-900">Roles & Permissions</h1>
                    <p className="mt-2 text-sm text-gray-700">Manage user roles and access permissions</p>
                </div>
                <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
                    <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500">
                        <PlusIcon className="h-5 w-5" />
                        Add Role
                    </button>
                </div>
            </div>

            <div className="mt-6">
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input type="text" placeholder="Search roles..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="block w-full rounded-md border-0 py-2 pl-10 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm" />
                </div>
            </div>

            <div className="mt-6 flow-root">
                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Role Name</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Description</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Permissions</th>
                                        <th className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span className="sr-only">Actions</span></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {loading ? (
                                        <tr><td colSpan="4" className="py-10 text-center text-sm text-gray-500">Loading roles...</td></tr>
                                    ) : roles.length === 0 ? (
                                        <tr><td colSpan="4" className="py-10 text-center text-sm text-gray-500">No roles found</td></tr>
                                    ) : (
                                        roles.map((role) => (
                                            <tr key={role.id}>
                                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{role.name}</td>
                                                <td className="px-3 py-4 text-sm text-gray-500">{role.description || '-'}</td>
                                                <td className="px-3 py-4 text-sm text-gray-500">
                                                    <button onClick={() => handleManagePermissions(role)} className="text-blue-600 hover:text-blue-900">
                                                        {role._count?.permissions || 0} permissions
                                                    </button>
                                                </td>
                                                <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                    <button onClick={() => handleEdit(role)} className="text-blue-600 hover:text-blue-900 mr-4">
                                                        <PencilIcon className="h-5 w-5" />
                                                    </button>
                                                    <button onClick={() => handleDelete(role.id)} className="text-red-600 hover:text-red-900">
                                                        <TrashIcon className="h-5 w-5" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title={selectedRole ? 'Edit Role' : 'Add New Role'} size="md">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Role Name *</label>
                        <input type="text" name="name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea name="description" rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                        <button type="submit" className="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:col-start-2">
                            {selectedRole ? 'Update' : 'Create'}
                        </button>
                        <button type="button" onClick={() => { setIsModalOpen(false); resetForm(); }} className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:col-start-1 sm:mt-0">
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={isPermissionModalOpen} onClose={() => setIsPermissionModalOpen(false)} title={`Manage Permissions - ${selectedRole?.name}`} size="lg">
                <div className="space-y-4 max-h-96 overflow-y-auto">
                    {Object.entries(groupedPermissions).map(([resource, perms]) => (
                        <div key={resource} className="border-b pb-3">
                            <h4 className="font-medium text-gray-900 mb-2 capitalize">{resource}</h4>
                            <div className="grid grid-cols-2 gap-2">
                                {perms.map((perm) => (
                                    <label key={perm.id} className="flex items-center">
                                        <input type="checkbox" checked={selectedPermissions.includes(perm.id)} onChange={() => togglePermission(perm.id)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                        <span className="ml-2 text-sm text-gray-700">{perm.action}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                    <button onClick={handleSavePermissions} className="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:col-start-2">
                        Save Permissions
                    </button>
                    <button onClick={() => setIsPermissionModalOpen(false)} className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:col-start-1 sm:mt-0">
                        Cancel
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default RolesPage;
