import React, { useState, useEffect } from 'react';
import './AdminUsers.css';

export function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterRole, setFilterRole] = useState('All'); // 'All', 'Student', 'Alumni'

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await fetch('/api/profile/admin/all-users');
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            } else {
                console.error('Failed to fetch users');
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (userId, userName) => {
        if (!window.confirm(`Are you sure you want to completely remove ${userName}? This will delete all their data.`)) {
            return;
        }
        try {
            const res = await fetch(`/api/profile/admin/user/${userId}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                // Remove from state immediately without needing to refetch
                setUsers(prevUsers => prevUsers.filter(u => u._id !== userId));
            } else {
                alert('Failed to delete user.');
            }
        } catch (err) {
            console.error('Error deleting user:', err);
            alert('An error occurred while deleting the user.');
        }
    };

    const filteredUsers = filterRole === 'All' 
        ? users 
        : users.filter(u => u.role === filterRole);

    return (
        <div className="admin-users-container">
            <div className="admin-users-header">
                <h2>User Management Dashboard</h2>
                <div className="role-filters">
                    <button 
                        className={filterRole === 'All' ? 'active' : ''} 
                        onClick={() => setFilterRole('All')}
                    >
                        All Users
                    </button>
                    <button 
                        className={filterRole === 'Student' ? 'active' : ''} 
                        onClick={() => setFilterRole('Student')}
                    >
                        Students
                    </button>
                    <button 
                        className={filterRole === 'Alumni' ? 'active' : ''} 
                        onClick={() => setFilterRole('Alumni')}
                    >
                        Alumni
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="loading-state">Loading users data...</div>
            ) : (
                <div className="table-wrapper">
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Email</th>
                                <th>Department</th>
                                <th>Batch</th>
                                <th>Student ID</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="empty-state">No users found.</td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user._id}>
                                        <td className="user-name">{user.name}</td>
                                        <td>
                                            <span className={`role-badge ${user.role.toLowerCase()}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td>{user.email}</td>
                                        <td>{user.department}</td>
                                        <td>{user.batch}</td>
                                        <td>{user.studentId}</td>
                                        <td>
                                            <button 
                                                className="remove-btn" 
                                                onClick={() => handleDeleteUser(user._id, user.name)}
                                            >
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AdminUsers;
