import React, { useState } from 'react';
import { Clock, Calendar, MapPin, Camera, CheckCircle } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';
import toast from 'react-hot-toast';

const RemoteAttendance = () => {
    const [location, setLocation] = useState(null);
    const [isCheckedIn, setIsCheckedIn] = useState(false);
    const [checkInTime, setCheckInTime] = useState(null);
    const [workDuration, setWorkDuration] = useState('00:00:00');

    const getCurrentLocation = () => {
        return new Promise((resolve, reject) => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        resolve({
                            latitude: position.coords.latitude,
                            longitude: position.coords.longitude,
                        });
                    },
                    (error) => reject(error)
                );
            } else {
                reject(new Error('Geolocation not supported'));
            }
        });
    };

    const handleCheckIn = async () => {
        try {
            const loc = await getCurrentLocation();
            setLocation(loc);
            setIsCheckedIn(true);
            setCheckInTime(new Date());
            toast.success('Checked in successfully!');

            // Start timer
            const interval = setInterval(() => {
                const now = new Date();
                const diff = now - checkInTime;
                const hours = Math.floor(diff / 3600000);
                const minutes = Math.floor((diff % 3600000) / 60000);
                const seconds = Math.floor((diff % 60000) / 1000);
                setWorkDuration(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
            }, 1000);

        } catch (error) {
            toast.error('Failed to get location. Please enable location services.');
        }
    };

    const handleCheckOut = () => {
        setIsCheckedIn(false);
        toast.success('Checked out successfully!');
    };

    return (
        <div>
            <PageHeader
                title="Remote Attendance"
                description="Mark your attendance for work from home"
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Check-in/out Card */}
                <div className="lg:col-span-2">
                    <Card>
                        <div className="text-center py-8">
                            <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                                {isCheckedIn ? (
                                    <CheckCircle className="w-16 h-16 text-green-600" />
                                ) : (
                                    <Clock className="w-16 h-16 text-blue-600" />
                                )}
                            </div>

                            {isCheckedIn ? (
                                <>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                        You're Checked In
                                    </h3>
                                    <p className="text-gray-600 mb-6">
                                        Working since {checkInTime?.toLocaleTimeString()}
                                    </p>

                                    {/* Work Duration */}
                                    <div className="bg-blue-50 rounded-lg p-4 mb-6 inline-block">
                                        <p className="text-sm text-gray-600 mb-1">Work Duration</p>
                                        <p className="text-3xl font-bold text-blue-600">{workDuration}</p>
                                    </div>

                                    <button
                                        onClick={handleCheckOut}
                                        className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                                    >
                                        Check Out
                                    </button>
                                </>
                            ) : (
                                <>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                        Ready to Start Work?
                                    </h3>
                                    <p className="text-gray-600 mb-6">
                                        Mark your attendance to begin your work day
                                    </p>

                                    <button
                                        onClick={handleCheckIn}
                                        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 font-medium"
                                    >
                                        Check In Now
                                    </button>

                                    <p className="text-sm text-gray-500 mt-4">
                                        <MapPin className="w-4 h-4 inline mr-1" />
                                        Location access required for check-in
                                    </p>
                                </>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Today's Summary */}
                <Card title="Today's Summary">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <Clock className="w-5 h-5 text-blue-600" />
                                <span className="text-sm font-medium text-gray-700">Check-in Time</span>
                            </div>
                            <span className="text-sm font-bold text-gray-900">
                                {checkInTime ? checkInTime.toLocaleTimeString() : '--:--'}
                            </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <Calendar className="w-5 h-5 text-purple-600" />
                                <span className="text-sm font-medium text-gray-700">Date</span>
                            </div>
                            <span className="text-sm font-bold text-gray-900">
                                {new Date().toLocaleDateString()}
                            </span>
                        </div>

                        {location && (
                            <div className="p-3 bg-green-50 rounded-lg">
                                <div className="flex items-center space-x-2 mb-2">
                                    <MapPin className="w-5 h-5 text-green-600" />
                                    <span className="text-sm font-medium text-gray-700">Location</span>
                                </div>
                                <p className="text-xs text-gray-600">
                                    Lat: {location.latitude.toFixed(4)}, Lng: {location.longitude.toFixed(4)}
                                </p>
                            </div>
                        )}
                    </div>
                </Card>
            </div>

            {/* Attendance History */}
            <Card title="Recent Attendance" className="mt-6">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-in</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-out</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {[
                                { date: '2025-11-30', checkIn: '09:15 AM', checkOut: '06:30 PM', duration: '9h 15m', status: 'Present' },
                                { date: '2025-11-29', checkIn: '09:00 AM', checkOut: '06:00 PM', duration: '9h 00m', status: 'Present' },
                                { date: '2025-11-28', checkIn: '09:10 AM', checkOut: '06:15 PM', duration: '9h 05m', status: 'Present' },
                            ].map((record, index) => (
                                <tr key={index}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.date}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.checkIn}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.checkOut}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.duration}</td>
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
        </div>
    );
};

export default RemoteAttendance;
