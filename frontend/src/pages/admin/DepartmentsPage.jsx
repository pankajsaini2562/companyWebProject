import { useState, useEffect } from 'react';
import { Plus, Search, Pencil, Trash2, Users } from 'lucide-react';
import { departmentsApi } from '../../services/api/index';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import usePagination from '../../hooks/usePagination';
import { toast } from 'react-hot-toast';

const DepartmentsPage = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDepartment, setSelectedDepartment] = useState(null);
    const [statistics, setStatistics] = useState(null);

    const { page, limit, total, setTotal, goToPage, changeLimit } = usePagination();

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        headId: '',
        isActive: true,
    });

    useEffect(() => {
        fetchDepartments();
        fetchStatistics();
    }, [page, limit, searchTerm]);

    const fetchDepartments = async () => {
        try {
            setLoading(true);
            const params = {
                page,
                limit,
                search: searchTerm || undefined,
            };
            const response = await departmentsApi.getDepartments(params);
            setDepartments(response.data || []);
            setTotal(response.pagination?.total || 0);
        } catch (error) {
            toast.error(error.message || 'Failed to fetch departments');
        } finally {
            setLoading(false);
        }
    };

    const fetchStatistics = async () => {
        try {
            const response = await departmentsApi.getStatistics();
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
                headId: formData.headId || undefined,
            };

            if (selectedDepartment) {
                await departmentsApi.updateDepartment(selectedDepartment.id, submitData);
                toast.success('Department updated successfully');
            } else {
                await departmentsApi.createDepartment(submitData);
                toast.success('Department created successfully');
            }
            setIsModalOpen(false);
            resetForm();
            fetchDepartments();
            fetchStatistics();
        } catch (error) {
            toast.error(error.message || 'Operation failed');
        }
    };

    const handleEdit = (department) => {
        setSelectedDepartment(department);
        setFormData({
            name: department.name || '',
            description: department.description || '',
            headId: department.headId || '',
            isActive: department.isActive !== false,
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this department?')) return;
        try {
            await departmentsApi.deleteDepartment(id);
            toast.success('Department deleted successfully');
            fetchDepartments();
            fetchStatistics();
        } catch (error) {
            toast.error(error.message || 'Failed to delete department');
        }
    };

    const resetForm = () => {
        setSelectedDepartment(null);
        setFormData({
            name: '',
            description: '',
            headId: '',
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

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-semibold text-gray-900">Departments</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Manage organizational departments and structure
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
                        Add Department
                    </button>
                </div>
            </div>

            {/* Statistics Cards */}
            {statistics && (
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <dt className="text-sm font-medium text-gray-500 truncate">Total Departments</dt>
                            <dd className="mt-1 text-3xl font-semibold text-gray-900">{statistics.total || 0}</dd>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <dt className="text-sm font-medium text-gray-500 truncate">Active</dt>
                            <dd className="mt-1 text-3xl font-semibold text-green-600">{statistics.active || 0}</dd>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                            <dt className="text-sm font-medium text-gray-500 truncate">Inactive</dt>
                            <dd className="mt-1 text-3xl font-semibold text-gray-600">{statistics.inactive || 0}</dd>
                        </div>
                    </div>
                </div>
            )}

            {/* Search */}
            <div className="mt-6">
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search departments..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full rounded-md border-0 py-2 pl-10 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="mt-6 flow-root">
                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Name</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Description</th>
                                        <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Head</th>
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
                                            <td colSpan="6" className="py-10 text-center text-sm text-gray-500">
                                                Loading departments...
                                            </td>
                                        </tr>
                                    ) : departments.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="py-10 text-center text-sm text-gray-500">
                                                No departments found
                                            </td>
                                        </tr>
                                    ) : (
                                        departments.map((dept) => (
                                            <tr key={dept.id}>
                                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                    {dept.name}
                                                </td>
                                                <td className="px-3 py-4 text-sm text-gray-500">{dept.description || '-'}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                    {dept.head ? `${dept.head.firstName} ${dept.head.lastName}` : '-'}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                    <div className="flex items-center gap-1">
                                                        <UsersIcon className="h-4 w-4" />
                                                        {dept._count?.employees || 0}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm">
                                                    <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${dept.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {dept.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                    <button
                                                        onClick={() => handleEdit(dept)}
                                                        className="text-blue-600 hover:text-blue-900 mr-4"
                                                    >
                                                        <PencilIcon className="h-5 w-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(dept.id)}
                                                        className="text-red-600 hover:text-red-900"
                                                    >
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

            {/* Pagination */}
            {!loading && departments.length > 0 && (
                <Pagination
                    currentPage={page}
                    totalPages={Math.ceil(total / limit)}
                    onPageChange={goToPage}
                    onLimitChange={changeLimit}
                    limit={limit}
                    total={total}
                />
            )}

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    resetForm();
                }}
                title={selectedDepartment ? 'Edit Department' : 'Add New Department'}
                size="md"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Department Name *</label>
                        <input
                            type="text"
                            name="name"
                            required
                            value={formData.name}
                            onChange={handleInputChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                            name="description"
                            rows={3}
                            value={formData.description}
                            onChange={handleInputChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                        />
                    </div>

                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            name="isActive"
                            checked={formData.isActive}
                            onChange={handleInputChange}
                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label className="ml-2 block text-sm text-gray-900">Active</label>
                    </div>

                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                        <button
                            type="submit"
                            className="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:col-start-2"
                        >
                            {selectedDepartment ? 'Update' : 'Create'}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setIsModalOpen(false);
                                resetForm();
                            }}
                            className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:col-start-1 sm:mt-0"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default DepartmentsPage;
