import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { assessmentAPI } from '../../services/apiService';

const AssessmentsPage = () => {
    const [assessments, setAssessments] = useState([]);
    const [mySubmissions, setMySubmissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('available');
    const navigate = useNavigate();

    useEffect(() => {
        if (activeTab === 'available') {
            fetchAssessments();
        } else {
            fetchMySubmissions();
        }
    }, [activeTab]);

    const fetchAssessments = async () => {
        setLoading(true);
        try {
            const response = await assessmentAPI.getAssessments();
            setAssessments(response.data || []);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to load assessments');
        } finally {
            setLoading(false);
        }
    };

    const fetchMySubmissions = async () => {
        setLoading(true);
        try {
            const response = await assessmentAPI.getMySubmissions();
            setMySubmissions(response.data || []);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to load submissions');
        } finally {
            setLoading(false);
        }
    };

    const handleStartTest = (assessmentId) => {
        navigate(`/hr/assessments/${assessmentId}/take`);
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-semibold text-gray-900">Assessments</h1>
                    <p className="mt-2 text-sm text-gray-700">Take tests and view your results</p>
                </div>
            </div>

            <div className="mt-6 border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => setActiveTab('available')}
                        className={`${activeTab === 'available'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                        Available Tests
                    </button>
                    <button
                        onClick={() => setActiveTab('results')}
                        className={`${activeTab === 'results'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                        My Results
                    </button>
                </nav>
            </div>

            {activeTab === 'available' ? (
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {loading ? (
                        <div className="col-span-3 text-center py-12">Loading...</div>
                    ) : assessments.length === 0 ? (
                        <div className="col-span-3 text-center py-12 text-gray-500">No assessments available</div>
                    ) : (
                        assessments.map((assessment) => (
                            <div key={assessment.id} className="bg-white rounded-lg shadow p-6">
                                <h3 className="text-lg font-semibold text-gray-900">{assessment.title}</h3>
                                <p className="mt-2 text-sm text-gray-600">{assessment.description}</p>

                                <div className="mt-4 space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Duration:</span>
                                        <span className="font-medium">{assessment.duration} minutes</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Questions:</span>
                                        <span className="font-medium">{assessment._count?.questions || 0}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Passing Score:</span>
                                        <span className="font-medium">{assessment.passingScore}%</span>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleStartTest(assessment.id)}
                                    className="mt-6 w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
                                >
                                    Start Test
                                </button>
                            </div>
                        ))
                    )}
                </div>
            ) : (
                <div className="mt-6">
                    {loading ? (
                        <div className="text-center py-12">Loading...</div>
                    ) : mySubmissions.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">No submissions yet</div>
                    ) : (
                        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">Assessment</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">Score</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">Result</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {mySubmissions.map((submission) => (
                                        <tr key={submission.id}>
                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                {submission.assessment.title}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {submission.score.toFixed(1)}%
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${submission.passed
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                                    }`}>
                                                    {submission.passed ? 'PASSED' : 'FAILED'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {new Date(submission.submittedAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AssessmentsPage;
