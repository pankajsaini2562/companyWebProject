import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { meetingsApi } from '../../services/api/index';
import Modal from '../../components/common/Modal';
import { toast } from 'react-hot-toast';

const MeetingsPage = () => {
    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewType, setViewType] = useState('list');
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: 'ONLINE',
        startTime: '',
        endTime: '',
        location: '',
        agenda: '',
    });

    useEffect(() => {
        fetchMeetings();
    }, []);

    const fetchMeetings = async () => {
        try {
            setLoading(true);
            const response = await meetingsApi.getMeetings({});
            setMeetings(response.data || []);
        } catch (error) {
            toast.error(error.message || 'Failed to fetch meetings');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await meetingsApi.createMeeting(formData);
            toast.success('Meeting created successfully');
            setIsModalOpen(false);
            resetForm();
            fetchMeetings();
        } catch (error) {
            toast.error(error.message || 'Failed to create meeting');
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            type: 'ONLINE',
            startTime: '',
            endTime: '',
            location: '',
            agenda: '',
        });
    };

    const typeColors = {
        ONLINE: 'bg-blue-100 text-blue-800',
        IN_PERSON: 'bg-green-100 text-green-800',
        PHONE: 'bg-purple-100 text-purple-800',
    };

    const statusColors = {
        SCHEDULED: 'bg-yellow-100 text-yellow-800',
        COMPLETED: 'bg-green-100 text-green-800',
        CANCELLED: 'bg-red-100 text-red-800',
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-semibold text-gray-900">Meetings</h1>
                    <p className="mt-2 text-sm text-gray-700">Schedule and manage your meetings</p>
                </div>
                <div className="mt-4 sm:ml-16 sm:mt-0 flex gap-2">
                    <div className="flex rounded-md shadow-sm">
                        <button onClick={() => setViewType('list')} className={`px-4 py-2 text-sm font-medium rounded-l-md ${viewType === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}>
                            List
                        </button>
                        <button onClick={() => setViewType('calendar')} className={`px-4 py-2 text-sm font-medium rounded-r-md ${viewType === 'calendar' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}>
                            Calendar
                        </button>
                    </div>
                    <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500">
                        <PlusIcon className="h-5 w-5" />
                        Schedule Meeting
                    </button>
                </div>
            </div>

            {viewType === 'list' ? (
                <div className="mt-8">
                    {loading ? (
                        <div className="text-center text-gray-500">Loading meetings...</div>
                    ) : meetings.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">No meetings scheduled</div>
                    ) : (
                        <div className="space-y-4">
                            {meetings.map((meeting) => (
                                <div key={meeting.id} className="bg-white shadow rounded-lg p-6">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3">
                                                <h3 className="text-lg font-semibold text-gray-900">{meeting.title}</h3>
                                                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${typeColors[meeting.type]}`}>
                                                    {meeting.type}
                                                </span>
                                                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusColors[meeting.status]}`}>
                                                    {meeting.status}
                                                </span>
                                            </div>
                                            {meeting.description && (
                                                <p className="mt-2 text-sm text-gray-600">{meeting.description}</p>
                                            )}
                                            <div className="mt-4 flex items-center gap-6 text-sm text-gray-500">
                                                <div>
                                                    <span className="font-medium">Start:</span> {new Date(meeting.startTime).toLocaleString()}
                                                </div>
                                                <div>
                                                    <span className="font-medium">End:</span> {new Date(meeting.endTime).toLocaleString()}
                                                </div>
                                                {meeting.location && (
                                                    <div>
                                                        <span className="font-medium">Location:</span> {meeting.location}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="mt-8 bg-white rounded-lg shadow p-6">
                    <div className="text-center text-gray-500 py-12">
                        Calendar view coming soon - integrate with a calendar library like FullCalendar or react-big-calendar
                    </div>
                </div>
            )}

            <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title="Schedule Meeting" size="lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Meeting Title *</label>
                        <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea rows={2} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Meeting Type</label>
                            <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                                <option value="ONLINE">Online</option>
                                <option value="IN_PERSON">In Person</option>
                                <option value="PHONE">Phone</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Location/Link</label>
                            <input type="text" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Start Time *</label>
                            <input type="datetime-local" required value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">End Time *</label>
                            <input type="datetime-local" required value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Agenda</label>
                        <textarea rows={3} value={formData.agenda} onChange={(e) => setFormData({ ...formData, agenda: e.target.value })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                        <button type="submit" className="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:col-start-2">
                            Schedule Meeting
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

export default MeetingsPage;
