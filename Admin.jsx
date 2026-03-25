import React, { useState, useEffect, useMemo } from 'react';
import {
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './Admin.css';

export function Admin() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await fetch('/api/profile/admin/all-users');
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Helper to get last N days labels
    const getDates = (days) => {
        const labels = [];
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            labels.push(date.toISOString().split('T')[0]);
        }
        return labels;
    };

    // Helper to get last N months labels
    const getMonths = (months) => {
        const labels = [];
        for (let i = months - 1; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            labels.push(date.toLocaleString('default', { month: 'short', year: '2-digit' }));
        }
        return labels;
    };

    const weeklyData = useMemo(() => {
        const days = getDates(7);
        const dataMap = days.reduce((acc, date) => {
            acc[date] = { name: date, students: 0, alumni: 0 };
            return acc;
        }, {});

        users.forEach(user => {
            if (!user.joinDate) return;
            const dateObj = new Date(user.joinDate);
            if (isNaN(dateObj.getTime())) return;

            const date = dateObj.toISOString().split('T')[0];
            if (dataMap[date]) {
                if (user.role === 'Student') dataMap[date].students++;
                else if (user.role === 'Alumni') dataMap[date].alumni++;
            }
        });

        return Object.values(dataMap);
    }, [users]);

    const monthlyData = useMemo(() => {
        const months = getMonths(6); // Shows last 6 months
        const dataMap = months.reduce((acc, month) => {
            acc[month] = { name: month, students: 0, alumni: 0 };
            return acc;
        }, {});

        users.forEach(user => {
            if (!user.joinDate) return;
            const date = new Date(user.joinDate);
            if (isNaN(date.getTime())) return;

            const monthKey = date.toLocaleString('default', { month: 'short', year: '2-digit' });
            if (dataMap[monthKey]) {
                if (user.role === 'Student') dataMap[monthKey].students++;
                else if (user.role === 'Alumni') dataMap[monthKey].alumni++;
            }
        });

        return Object.values(dataMap);
    }, [users]);

    if (loading) return <div className="admin-loading">Loading Dashboard...</div>;

    return (
        <div className="admin-dashboard-container">
            <header className="dashboard-header">
                <h1>Admin Intelligence Dashboard</h1>
                <p>Real-time analytics for Student and Alumni engagement</p>
            </header>

            <div className="stats-cards">
                <div className="stat-card">
                    <h3>Total Students</h3>
                    <div className="stat-value">{users.filter(u => u.role === 'Student').length}</div>
                </div>
                <div className="stat-card">
                    <h3>Total Alumni</h3>
                    <div className="stat-value">{users.filter(u => u.role === 'Alumni').length}</div>
                </div>
                <div className="stat-card">
                    <h3>Total Users</h3>
                    <div className="stat-value">{users.length}</div>
                </div>
            </div>

            <div className="charts-grid">
                <div className="chart-wrapper">
                    <h2>Weekly Registrations (Last 7 Days)</h2>
                    <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={weeklyData}>
                                <XAxis dataKey="name" tick={{fontSize: 12, fill: '#8a9ab0'}} axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#8a9ab0'}} />
                                <Tooltip cursor={{fill: 'rgba(109, 93, 252, 0.05)'}} contentStyle={{borderRadius: '20px', border: 'none', background: '#e0e5ec', boxShadow: '9px 9px 16px #a3b1c6, -9px -9px 16px #ffffff'}} />
                                <Bar dataKey="students" fill="#6d5dfc" name="Students" radius={[8, 8, 0, 0]} barSize={28} />
                                <Bar dataKey="alumni" fill="#a3b1c6" name="Alumni" radius={[8, 8, 0, 0]} barSize={28} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="chart-wrapper">
                        <h2>Monthly Trends (Last 6 Months)</h2>
                        <ResponsiveContainer width="100%" height={340}>
                            <LineChart data={monthlyData}>
                                <XAxis dataKey="name" tick={{fontSize: 12, fill: '#8a9ab0'}} axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#8a9ab0'}} />
                                <Tooltip contentStyle={{borderRadius: '20px', border: 'none', background: '#e0e5ec', boxShadow: '9px 9px 16px #a3b1c6, -9px -9px 16px #ffffff'}} />
                                <Line type="monotone" dataKey="students" stroke="#6d5dfc" strokeWidth={5} name="Students" dot={{r: 6, fill: '#6d5dfc', strokeWidth: 3, stroke: '#e0e5ec'}} activeDot={{r: 8}} />
                                <Line type="monotone" dataKey="alumni" stroke="#a3b1c6" strokeWidth={5} name="Alumni" dot={{r: 6, fill: '#a3b1c6', strokeWidth: 3, stroke: '#e0e5ec'}} activeDot={{r: 8}} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
            </div>
        </div>
    );
}

export default Admin;