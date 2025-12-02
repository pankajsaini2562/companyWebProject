import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { trainingAPI } from '../../services/apiService';

const TrainingPage = () => {
    const [courses, setCourses] = useState([]);
    const [myCourses, setMyCourses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const navigate = useNavigate();

    useEffect(() => {
        if (activeTab === 'all') {
            fetchAllCourses();
        } else {
            fetchMyCourses();
        }
    }, [activeTab]);

    const fetchAllCourses = async () => {
        setLoading(true);
        try {
            const response = await trainingAPI.getCourses();
            setCourses(response.data || []);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to load courses');
        } finally {
            setLoading(false);
        }
    };

    const fetchMyCourses = async () => {
        setLoading(true);
        try {
            const response = await trainingAPI.getMyCourses();
            setMyCourses(response.data || []);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to load enrollments');
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async (courseId) => {
        try {
            const response = await trainingAPI.enrollCourse({ courseId });
            toast.success('Enrolled successfully!');
            setActiveTab('my');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Enrollment failed');
        }
    };

    const handleDownloadCertificate = async (courseId) => {
        try {
            const response = await trainingAPI.getCertificate(courseId);
            if (response.data?.filePath) {
                window.open(response.data.filePath, '_blank');
                toast.success('Certificate downloaded');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to generate certificate');
        }
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-semibold text-gray-900">Training Library</h1>
                    <p className="mt-2 text-sm text-gray-700">Browse courses and track your progress</p>
                </div>
            </div>

            <div className="mt-6 border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => setActiveTab('all')}
                        className={`${activeTab === 'all'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                        All Courses
                    </button>
                    <button
                        onClick={() => setActiveTab('my')}
                        className={`${activeTab === 'my'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                        My Courses
                    </button>
                </nav>
            </div>

            {activeTab === 'all' ? (
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {loading ? (
                        <div className="col-span-3 text-center py-12">Loading...</div>
                    ) : courses.length === 0 ? (
                        <div className="col-span-3 text-center py-12 text-gray-500">No courses available</div>
                    ) : (
                        courses.map((course) => (
                            <div key={course.id} className="bg-white rounded-lg shadow p-6">
                                <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
                                <p className="mt-2 text-sm text-gray-600 line-clamp-3">{course.description}</p>
                                <div className="mt-4 flex items-center justify-between">
                                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">{course.category}</span>
                                    {course.duration && <span className="text-xs text-gray-500">{course.duration} min</span>}
                                </div>
                                <button
                                    onClick={() => handleEnroll(course.id)}
                                    className="mt-4 w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
                                >
                                    Enroll Now
                                </button>
                            </div>
                        ))
                    )}
                </div>
            ) : (
                <div className="mt-6 space-y-4">
                    {loading ? (
                        <div className="text-center py-12">Loading...</div>
                    ) : myCourses.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">No enrollments yet</div>
                    ) : (
                        myCourses.map((enrollment) => (
                            <div key={enrollment.id} className="bg-white rounded-lg shadow p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold">{enrollment.course.title}</h3>
                                        <p className="text-sm text-gray-600 mt-1">{enrollment.course.description}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${enrollment.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {enrollment.status}
                                    </span>
                                </div>

                                <div className="mt-4">
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Progress</span>
                                        <span>{enrollment.progress}%</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-blue-600 h-2 rounded-full"
                                            style={{ width: `${enrollment.progress}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="mt-4 flex gap-2">
                                    {enrollment.course.videoUrl && (
                                        <button
                                            onClick={() => window.open(enrollment.course.videoUrl, '_blank')}
                                            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
                                        >
                                            Continue Learning
                                        </button>
                                    )}
                                    {enrollment.status === 'COMPLETED' && (
                                        <button
                                            onClick={() => handleDownloadCertificate(enrollment.course.id)}
                                            className="bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
                                        >
                                            Download Certificate
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default TrainingPage;
