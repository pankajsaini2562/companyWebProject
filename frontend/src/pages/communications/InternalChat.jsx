import React, { useState } from 'react';
import { MessageSquare, Send, Search, Users, Paperclip, Smile, Phone, Video } from 'lucide-react';
import PageHeader from '../../components/shared/PageHeader';
import Card from '../../components/shared/Card';

const InternalChat = () => {
    const [selectedUser, setSelectedUser] = useState(null);
    const [message, setMessage] = useState('');

    const users = [
        { id: 1, name: 'John Smith', role: 'Sales Manager', status: 'online', unread: 3, lastMessage: 'Thanks for the update!', time: '10:30 AM' },
        { id: 2, name: 'Sarah Johnson', role: 'HR Manager', status: 'online', unread: 0, lastMessage: 'Meeting at 2 PM', time: '9:15 AM' },
        { id: 3, name: 'Mike Wilson', role: 'Developer', status: 'away', unread: 1, lastMessage: 'Working on it', time: 'Yesterday' },
        { id: 4, name: 'Emily Davis', role: 'Accountant', status: 'offline', unread: 0, lastMessage: 'Invoice sent', time: '2 days ago' },
    ];

    const messages = [
        { id: 1, sender: 'John Smith', text: 'Hey! How are you doing?', time: '10:25 AM', isMe: false },
        { id: 2, sender: 'Me', text: 'I\'m good! Working on the new feature.', time: '10:26 AM', isMe: true },
        { id: 3, sender: 'John Smith', text: 'Great! Let me know if you need any help.', time: '10:28 AM', isMe: false },
        { id: 4, sender: 'Me', text: 'Will do, thanks!', time: '10:29 AM', isMe: true },
        { id: 5, sender: 'John Smith', text: 'Thanks for the update!', time: '10:30 AM', isMe: false },
    ];

    const handleSend = () => {
        if (message.trim()) {
            // Handle sending message
            setMessage('');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'online': return 'bg-green-500';
            case 'away': return 'bg-yellow-500';
            default: return 'bg-gray-400';
        }
    };

    return (
        <div>
            <PageHeader
                title="Internal Chat"
                description="Communicate with your team members"
            />

            <Card padding={false} className="h-[calc(100vh-220px)]">
                <div className="flex h-full">
                    {/* Users List */}
                    <div className="w-80 border-r border-gray-200 flex flex-col">
                        {/* Search */}
                        <div className="p-4 border-b border-gray-200">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search conversations..."
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        {/* User List */}
                        <div className="flex-1 overflow-y-auto">
                            {users.map((user) => (
                                <div
                                    key={user.id}
                                    onClick={() => setSelectedUser(user)}
                                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedUser?.id === user.id ? 'bg-blue-50' : ''
                                        }`}
                                >
                                    <div className="flex items-start space-x-3">
                                        <div className="relative">
                                            <div className="h-12 w-12 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 font-semibold">
                                                    {user.name.split(' ').map(n => n[0]).join('')}
                                                </span>
                                            </div>
                                            <span className={`absolute bottom-0 right-0 w-3 h-3 ${getStatusColor(user.status)} rounded-full border-2 border-white`} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <p className="font-semibold text-gray-900 truncate">{user.name}</p>
                                                <span className="text-xs text-gray-500">{user.time}</span>
                                            </div>
                                            <p className="text-sm text-gray-600 truncate mb-1">{user.role}</p>
                                            <p className="text-sm text-gray-600 truncate">{user.lastMessage}</p>
                                        </div>
                                        {user.unread > 0 && (
                                            <span className="bg-blue-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                                                {user.unread}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Chat Area */}
                    {selectedUser ? (
                        <div className="flex-1 flex flex-col">
                            {/* Chat Header */}
                            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="relative">
                                        <div className="h-10 w-10 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                                            <span className="text-blue-600 font-semibold text-sm">
                                                {selectedUser.name.split(' ').map(n => n[0]).join('')}
                                            </span>
                                        </div>
                                        <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 ${getStatusColor(selectedUser.status)} rounded-full border-2 border-white`} />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">{selectedUser.name}</p>
                                        <p className="text-sm text-gray-600">{selectedUser.role}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                                        <Phone className="w-5 h-5" />
                                    </button>
                                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                                        <Video className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {messages.map((msg) => (
                                    <div key={msg.id} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-xs lg:max-w-md ${msg.isMe ? 'order-2' : 'order-1'}`}>
                                            {!msg.isMe && (
                                                <p className="text-xs text-gray-600 mb-1 px-3">{msg.sender}</p>
                                            )}
                                            <div className={`px-4 py-2 rounded-2xl ${msg.isMe
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-gray-100 text-gray-900'
                                                }`}>
                                                <p>{msg.text}</p>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1 px-3">{msg.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Message Input */}
                            <div className="p-4 border-t border-gray-200">
                                <div className="flex items-end space-x-2">
                                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg mb-1">
                                        <Paperclip className="w-5 h-5" />
                                    </button>
                                    <div className="flex-1 relative">
                                        <textarea
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            onKeyPress={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSend();
                                                }
                                            }}
                                            placeholder="Type a message..."
                                            rows="1"
                                            className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                        />
                                        <button className="absolute right-2 bottom-2 p-1 text-gray-600 hover:text-gray-900">
                                            <Smile className="w-5 h-5" />
                                        </button>
                                    </div>
                                    <button
                                        onClick={handleSend}
                                        className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 mb-1"
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center bg-gray-50">
                            <div className="text-center">
                                <MessageSquare className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                                <p className="text-gray-600 text-lg">Select a conversation to start chatting</p>
                            </div>
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default InternalChat;
