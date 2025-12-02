import { useState, useEffect } from 'react';
import { Plus, Search, Pencil, Trash2, Users } from 'lucide-react';
import { branchesApi } from '../../services/api/index';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import usePagination from '../../hooks/usePagination';
import { toast } from 'react-hot-toast';

const BranchesPage = () => {
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState(null);
    const [statistics, setStatistics] = useState(null);

    const { page, limit, total, setTotal, goToPage, changeLimit } = usePagination();

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        type: 'BRANCH',
        address: '',
        city: '',
        state: '',
        country: 'India',
        pincode: '',
        phone: '',
        email: '',
        managerId: '',
        isActive: true,
    });

    useEffect(() => {
        fetchBranches();
        fetchStatistics();
    }, [page, limit, searchTerm, typeFilter]);

    const fetchBranches = async () => {
        try {
            setLoading(true);
            const params = {
                page,
                limit,
                search: searchTerm || undefined,
                type: typeFilter || undefined,
            };
            const response = await branchesApi.getBranches(params);
            setBranches(response.data || []);
            setTotal(response.pagination?.total || 0);
        } catch (error) {
            toast.error(error.message || 'Failed to fetch branches');
        } finally {
            setLoading(false);
        }
    };

    const fetchStatistics = async () => {
        try {
            const response = await branchesApi.getStatistics();
            setStatistics(response.data);
        } catch (error) {
            console.error('Failed to fetch statistics:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const submitData = {
                ...formData,
                managerId: formData.managerId || undefined,
            };

            if (selectedBranch) {
                await branchesApi.updateBranch(selectedBranch.id, submitData);
                toast.success('Branch updated successfully');
            } else {
                await branchesApi.createBranch(submitData);
                toast.success('Branch created successfully');
            }
            setIsModalOpen(false);
            resetForm();
            fetchBranches();
            fetchStatistics();
        } catch (error) {
            toast.error(error.message || 'Operation failed');
        }
    };

    const handleEdit = (branch) => {
        setSelectedBranch(branch);
        setFormData({
            name: branch.name || '',
            code: branch.code || '',
            type: branch.type || 'BRANCH',
            address: branch.address || '',
            city: branch.city || '',
            state: branch.state || '',
            country: branch.country || 'India',
            pincode: branch.pincode || '',
            phone: branch.phone || '',
            email: branch.email || '',
            managerId: branch.managerId || '',
            isActive: branch.isActive !== false,
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this branch?')) return;
        try {
            await branchesApi.deleteBranch(id);
            toast.success('Branch deleted successfully');
            fetchBranches();
            fetchStatistics();
        } catch (error) {
            toast.error(error.message || 'Failed to delete branch');
        }
    };

    const resetForm = () => {
        setSelectedBranch(null);
        setFormData({
            name: '',
            code: '',
            type: 'BRANCH',
            address: '',
            city: '',
            state: '',
            country: 'India',
            pincode: '',
            phone: '',
            email: '',
            managerId: '',
            isActive: true,
        });
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const typeColors = {
        BRANCH: 'bg-blue-100 text-blue-800',
        FRANCHISE: 'bg-purple-100 text-purple-800',
        HEADQUARTERS: 'bg-green-100 text-green-800',
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-semibold text-gray-900">Branches</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Manage branches, franchises, and headquarters locations
                    </p>
                </div>
                <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
                    <button
                        onClick={() => {
                            resetForm();
                            setIsModalOpen(true);
                        }}
                        className="flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
                    >
                        <PlusIcon className="h-5 w-5" />
                        Add Branch
                    </button>
                </div>
            </div>

            {statistics && (
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-4">
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <dt className="text-sm font-medium text-gray-500 truncate">Total</dt>
                            <dd className="mt-1 text-3xl font-semibold text-gray-900">{statistics.total || 0}</dd>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <dt className="text-sm font-medium text-gray-500 truncate">Branches</dt>
                            <dd className="mt-1 text-3xl font-semibold text-blue-600">{statistics.byType?.branch || 0}</dd>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <dt className="text-sm font-medium text-gray-500 truncate">Franchises</dt>
                            <dd className="mt-1 text-3xl font-semibold text-purple-600">{statistics.byType?.franchise || 0}</dd>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <dt className="text-sm font-medium text-gray-500 truncate">HQ</dt>
                            <dd className="mt-1 text-3xl font-semibold text-green-600">{statistics.byType?.headquarters || 0}</dd>
                        </div>
                    </div>
                </div>
            )}

            <div className="mt-6 flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search branches..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full rounded-md border-0 py-2 pl-10 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm"
                    />
                </div>
                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="rounded-md border-gray-300 py-2 pl-3 pr-10 text-sm focus:border-blue-500 focus:ring-blue-500"
                >
                    <option value="">All Types</option>
                    <option value="BRANCH">Branch</option>
                    <option value="FRANCHISE">Franchise</option>
                    <option value="HEADQUARTERS">Headquarters</option>
                </select>
            </div>

            <div className="mt-6 flow-root">
                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Name</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Code</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Type</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Location</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Manager</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Employees</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                                        <th className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                                            <span className="sr-only">Actions</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="8" className="py-10 text-center text-sm text-gray-500">Loading branches...</td>
                                        </tr>
                                    ) : branches.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" className="py-10 text-center text-sm text-gray-500">No branches found</td>
                                        </tr>
                                    ) : (
                                        branches.map((branch) => (
                                            <tr key={branch.id}>
                                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                    {branch.name}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{branch.code}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm">
                                                    <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${typeColors[branch.type]}`}>
                                                        {branch.type}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-4 text-sm text-gray-500">{branch.city || '-'}, {branch.state || '-'}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                    {branch.manager ? `${branch.manager.firstName} ${branch.manager.lastName}` : '-'}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                    <div className="flex items-center gap-1">
                                                        <UsersIcon className="h-4 w-4" />
                                                        {branch._count?.employees || 0}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm">
                                                    <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${branch.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {branch.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                    <button onClick={() => handleEdit(branch)} className="text-blue-600 hover:text-blue-900 mr-4">
                                                        <PencilIcon className="h-5 w-5" />
                                                    </button>
                                                    <button onClick={() => handleDelete(branch.id)} className="text-red-600 hover:text-red-900">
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

            {!loading && branches.length > 0 && (
                <Pagination
                    currentPage={page}
                    totalPages={Math.ceil(total / limit)}
                    onPageChange={goToPage}
                    onLimitChange={changeLimit}
                    limit={limit}
                    total={total}
                />
            )}

            <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title={selectedBranch ? 'Edit Branch' : 'Add New Branch'} size="lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Branch Name *</label>
                            <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Code *</label>
                            <input type="text" name="code" required value={formData.code} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm uppercase" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Type</label>
                            <select name="type" value={formData.type} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                <option value="BRANCH">Branch</option>
                                <option value="FRANCHISE">Franchise</option>
                                <option value="HEADQUARTERS">Headquarters</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">City</label>
                            <input type="text" name="city" value={formData.city} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                        <div className="flex items-center">
                            <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleInputChange} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                            <label className="ml-2 block text-sm text-gray-900">Active</label>
                        </div>
                    </div>

                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                        <button type="submit" className="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:col-start-2">
                            {selectedBranch ? 'Update' : 'Create'}
                        </button>
                        <button type="button" onClick={() => { setIsModalOpen(false); resetForm(); }} className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:col-start-1 sm:mt-0">
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default BranchesPage;
