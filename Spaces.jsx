import React, { useState, useEffect, useRef, useMemo } from 'react';
import './Spaces.css';

export function Spaces() {
    const { currentUser, currentUserId } = useMemo(() => {
        try {
            const userStr = sessionStorage.getItem('user');
            const user = userStr ? JSON.parse(userStr) : null;
            return {
                currentUser: user,
                currentUserId: user ? (user._id || user.id || null) : null,
            };
        } catch (e) {
            console.error('[Spaces] Failed to parse user from sessionStorage:', e);
            return { currentUser: null, currentUserId: null };
        }
    }, []);

    const [users, setUsers] = useState({ students: [], alumni: [] });
    // Load initial selected user from localStorage based on currentUserId
    const [selectedUser, setSelectedUser] = useState(() => {
        if (!currentUserId) return null;
        try {
            const saved = localStorage.getItem(`spaces_last_user_${currentUserId}`);
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            return null;
        }
    });

    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [toasts, setToasts] = useState([]); // Toast notifications

    // Track previous unread counts to detect NEW incoming messages
    const prevUnreadRef = useRef({});

    // Save selected user to localStorage whenever it changes
    useEffect(() => {
        if (currentUserId && selectedUser) {
            localStorage.setItem(`spaces_last_user_${currentUserId}`, JSON.stringify(selectedUser));
        } else if (currentUserId && !selectedUser) {
            localStorage.removeItem(`spaces_last_user_${currentUserId}`);
        }
    }, [selectedUser, currentUserId]);

    const messagesEndRef = useRef(null);
    const selectedUserRef = useRef(selectedUser);

    // Keep ref in sync so the polling callback can access the latest selectedUser
    useEffect(() => {
        selectedUserRef.current = selectedUser;
    }, [selectedUser]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Fetch users on mount and poll every 5s for unread count updates
    useEffect(() => {
        fetchUsers();
        const interval = setInterval(fetchUsers, 5000);
        return () => clearInterval(interval);
    }, []);

    // Poll for new messages every 3s when a chat is open
    useEffect(() => {
        if (!selectedUser) return;
        fetchMessages();
        const interval = setInterval(fetchMessages, 3000);
        return () => clearInterval(interval);
    }, [selectedUser?._id]);

    const showToast = (sender, messagePreview) => {
        const id = Date.now();
        const toast = { id, sender, messagePreview };
        setToasts(prev => [...prev, toast]);

        // Auto-dismiss after 4 seconds
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    };

    const fetchUsers = async () => {
        try {
            const uid = currentUserId || 'all';
            const response = await fetch(`/api/spaces/users/${uid}`);
            if (!response.ok) return;
            const data = await response.json();

            const newStudents = Array.isArray(data.students) ? data.students : [];
            const newAlumni = Array.isArray(data.alumni) ? data.alumni : [];
            const allNew = [...newStudents, ...newAlumni];

            // Detect newly received messages and show toast
            allNew.forEach(user => {
                const uid = user._id?.toString();
                const prevCount = prevUnreadRef.current[uid] || 0;
                const currCount = user.unreadCount || 0;

                // Only notify if:
                // - There are MORE unread messages than before
                // - The user is NOT currently being chatted with
                if (currCount > prevCount && selectedUserRef.current?._id?.toString() !== uid) {
                    const senderName = `${user.firstName} ${user.lastName}`;
                    showToast(senderName, `New message from ${senderName}`);
                }
                prevUnreadRef.current[uid] = currCount;
            });

            setUsers({ students: newStudents, alumni: newAlumni });
        } catch (error) {
            console.error('[Spaces] Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async () => {
        if (!selectedUser || !currentUserId) return;
        try {
            const response = await fetch(`/api/spaces/messages/${currentUserId}/${selectedUser._id}`);
            if (!response.ok) return;
            const data = await response.json();
            setMessages(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('[Spaces] Error fetching messages:', error);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedUser || !currentUserId) return;

        try {
            const response = await fetch('/api/spaces/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    senderId: currentUserId,
                    receiverId: selectedUser._id,
                    message: newMessage
                })
            });
            if (response.ok) {
                setNewMessage('');
                fetchMessages();
            }
        } catch (error) {
            console.error('[Spaces] Error sending message:', error);
        }
    };

    const dismissToast = (id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    if (!currentUser) {
        return <div className="spaces-error">Please login to access Spaces.</div>;
    }

    const renderUserItem = (user) => {
        const hasUnread = user.unreadCount > 0;
        const isActive = selectedUser?._id === user._id;

        return (
            <div
                key={user._id}
                className={`user-item ${isActive ? 'active' : ''} ${hasUnread && !isActive ? 'has-unread' : ''}`}
                onClick={() => {
                    setSelectedUser(user);
                    // Instantly clear the unread badge for this user
                    setUsers(prev => {
                        const updated = { ...prev };
                        if (user.role === 'Student') {
                            updated.students = prev.students.map(s =>
                                s._id === user._id ? { ...s, unreadCount: 0 } : s
                            );
                        } else {
                            updated.alumni = prev.alumni.map(a =>
                                a._id === user._id ? { ...a, unreadCount: 0 } : a
                            );
                        }
                        prevUnreadRef.current[user._id?.toString()] = 0;
                        return updated;
                    });
                }}
            >
                <div className="user-info-wrapper">
                    <div className="user-avatar">
                        {user.firstName?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="user-info">
                        <span className="user-name">{user.firstName} {user.lastName}</span>
                        <span className="user-detail">
                            {user.role === 'Student' ? user.department : (user.domain || 'General')}
                        </span>
                    </div>
                    <div className="user-item-right">
                        {hasUnread && (
                            <span className="unread-badge">{user.unreadCount}</span>
                        )}
                        {hasUnread && !isActive && (
                            <span className="pulse-dot"></span>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="spaces-container">
            {/* Toast Notification Stack */}
            <div className="toast-container">
                {toasts.map(toast => (
                    <div key={toast.id} className="toast-notification" onClick={() => dismissToast(toast.id)}>
                        <div className="toast-icon">💬</div>
                        <div className="toast-body">
                            <span className="toast-title">{toast.sender}</span>
                            <span className="toast-msg">{toast.messagePreview}</span>
                        </div>
                        <button className="toast-close">✕</button>
                    </div>
                ))}
            </div>

            <div className="spaces-sidebar">
                <h2>Network Spaces</h2>

                <div className="user-list">
                    {loading ? (
                        <div className="loading-users">
                            <div className="loading-spinner"></div>
                            <p>Loading users...</p>
                        </div>
                    ) : (
                        <>
                            <div className="role-label">Alumni</div>
                            {users.alumni.length > 0 ? (
                                users.alumni.map(renderUserItem)
                            ) : (
                                <p className="no-users">No alumni registered.</p>
                            )}

                            <div className="role-label" style={{ marginTop: '15px' }}>Students</div>
                            {users.students.length > 0 ? (
                                users.students.map(renderUserItem)
                            ) : (
                                <p className="no-users">No students registered.</p>
                            )}
                        </>
                    )}
                </div>
            </div>

            <div className="spaces-chat-area">
                {selectedUser ? (
                    <>
                        <div className="chat-header">
                            <div className="chat-header-avatar">
                                {selectedUser.firstName?.[0]?.toUpperCase()}
                            </div>
                            <div className="chat-header-info">
                                <h3>{selectedUser.firstName} {selectedUser.lastName}</h3>
                                <span className="chat-header-role">
                                    {selectedUser.role === 'Student'
                                        ? `Student · ${selectedUser.department}`
                                        : `Alumni · ${selectedUser.domain || 'General'}`}
                                </span>
                            </div>
                        </div>
                        <div className="chat-messages">
                            {messages.length === 0 ? (
                                <div className="no-messages">
                                    <p>No messages yet. Say hello! 👋</p>
                                </div>
                            ) : (
                                messages.map((msg, index) => (
                                    <div
                                        key={index}
                                        className={`message-bubble ${msg.senderId === currentUserId ? 'sent' : 'received'}`}
                                    >
                                        <p className="message-text">{msg.message}</p>
                                        <span className="message-time">
                                            {new Date(msg.timestamp).toLocaleString([], {
                                                hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric'
                                            })}
                                        </span>
                                    </div>
                                ))
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                        <form className="chat-input" onSubmit={handleSendMessage}>
                            <input
                                type="text"
                                placeholder={`Message ${selectedUser.firstName}...`}
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                            />
                            <button type="submit">Send</button>
                        </form>
                    </>
                ) : (
                    <div className="chat-placeholder">
                        <div className="placeholder-icon">💬</div>
                        <p>Select a user to start chatting</p>
                        <span>Choose from the list on the left</span>
                    </div>
                )}
            </div>
        </div>
    );
}