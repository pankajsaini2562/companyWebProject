import { useState, useEffect } from 'react';
import { Plus, Search } from 'lucide-react';
import { recruitmentAPI } from '../../services/apiService';
import Modal from '../../components/common/Modal';
import { toast } from 'react-hot-toast';

const RecruitmentPage = () => {
    const [activeTab, setActiveTab] = useState('jobs');
    const [jobPostings, setJobPostings] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        department: '',
        location: '',
        employmentType: 'FULL_TIME',
        experience: '',
        description: '',
        requirements: '',
        responsibilities: '',
        salary: '',
        status: 'DRAFT',
        openings: 1,
    });

    useEffect(() => {
        if (activeTab === 'jobs') {
            fetchJobPostings();
        } else {
            fetchApplications();
        }
    }, [activeTab]);

    const fetchJobPostings = async () => {
        try {
            setLoading(true);
            const response = await recruitmentAPI.getJobPostings({});
            setJobPostings(response.data || []);
        } catch (error) {
            toast.error(error.message || 'Failed to fetch job postings');
        } finally {
            setLoading(false);
        }
    };

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const response = await recruitmentAPI.getApplications({});
            setApplications(response.data || []);
        } catch (error) {
            toast.error(error.message || 'Failed to fetch applications');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await recruitmentAPI.createJobPosting(formData);
            toast.success('Job posting created successfully');
            setIsModalOpen(false);
            resetForm();
            fetchJobPostings();
        } catch (error) {
            toast.error(error.message || 'Failed to create job posting');
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            department: '',
            location: '',
            employmentType: 'FULL_TIME',
            experience: '',
            description: '',
            requirements: '',
            responsibilities: '',
            salary: '',
            status: 'DRAFT',
            openings: 1,
        });
    };

    const statusColors = {
        DRAFT: 'bg-gray-100 text-gray-800',
        OPEN: 'bg-green-100 text-green-800',
        CLOSED: 'bg-red-100 text-red-800',
    };

    const appStatusColors = {
        APPLIED: 'bg-blue-100 text-blue-800',
        SCREENING: 'bg-yellow-100 text-yellow-800',
        INTERVIEW_SCHEDULED: 'bg-purple-100 text-purple-800',
        OFFER: 'bg-green-100 text-green-800',
        REJECTED: 'bg-red-100 text-red-800',
        HIRED: 'bg-green-600 text-white',
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-semibold text-gray-900">Recruitment</h1>
                    <p className="mt-2 text-sm text-gray-700">Manage job postings and applications</p>
                </div>
                {activeTab === 'jobs' && (
                    <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
                        <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500">
                            <PlusIcon className="h-5 w-5" />
                            Post Job
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-6">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                        <button onClick={() => setActiveTab('jobs')} className={`${activeTab === 'jobs' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'} whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium`}>
                            Job Postings
                        </button>
                        <button onClick={() => setActiveTab('applications')} className={`${activeTab === 'applications' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'} whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium`}>
                            Applications
                        </button>
                    </nav>
                </div>
            </div>

            {activeTab === 'jobs' ? (
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {loading ? (
                        <div className="col-span-3 py-10 text-center text-sm text-gray-500">Loading job postings...</div>
                    ) : jobPostings.length === 0 ? (
                        <div className="col-span-3 py-10 text-center text-sm text-gray-500">No job postings found</div>
                    ) : (
                        jobPostings.map((job) => (
                            <div key={job.id} className="bg-white overflow-hidden shadow rounded-lg">
                                <div className="p-5">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-medium text-gray-900">{job.title}</h3>
                                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusColors[job.status]}`}>
                                            {job.status}
                                        </span>
                                    </div>
                                    <div className="mt-2 text-sm text-gray-600">
                                        <p>{job.department} • {job.location}</p>
                                        <p className="mt-1">{job.employmentType} • {job.experience}</p>
                                        <p className="mt-1">{job.openings} opening(s)</p>
                                    </div>
                                    {job.salary && (
                                        <p className="mt-2 text-sm font-medium text-gray-900">{job.salary}</p>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            ) : (
                <div className="mt-6 flow-root">
                    <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-300">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Candidate</th>
                                            <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Email</th>
                                            <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Phone</th>
                                            <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Experience</th>
                                            <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                                            <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Applied</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {loading ? (
                                            <tr><td colSpan="6" className="py-10 text-center text-sm text-gray-500">Loading applications...</td></tr>
                                        ) : applications.length === 0 ? (
                                            <tr><td colSpan="6" className="py-10 text-center text-sm text-gray-500">No applications found</td></tr>
                                        ) : (
                                            applications.map((app) => (
                                                <tr key={app.id}>
                                                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{app.candidateName}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{app.email}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{app.phone}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{app.experience} years</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm">
                                                        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${appStatusColors[app.status]}`}>
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{new Date(app.createdAt).toLocaleDateString()}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title="Create Job Posting" size="lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Job Title *</label>
                            <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Department *</label>
                            <input type="text" required value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Location *</label>
                            <input type="text" required value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Employment Type</label>
                            <select value={formData.employmentType} onChange={(e) => setFormData({ ...formData, employmentType: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                <option value="FULL_TIME">Full Time</option>
                                <option value="PART_TIME">Part Time</option>
                                <option value="CONTRACT">Contract</option>
                                <option value="INTERNSHIP">Internship</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description *</label>
                        <textarea required rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                        <button type="submit" className="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:col-start-2">
                            Create Job Posting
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

export default RecruitmentPage;
