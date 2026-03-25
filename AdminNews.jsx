import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Newspaper, Plus, Trash2, Calendar, Tag } from 'lucide-react';
import './AdminNews.css';

const AdminNews = () => {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        category: 'Other',
        link: '',
        eventDate: '',
        eventTime: '',
        contact: ''
    });
    const [file, setFile] = useState(null);

    useEffect(() => {
        fetchNews();
    }, []);

    const fetchNews = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/api/news');
            setNews(response.data);
        } catch (err) {
            console.error('Error fetching news:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (file) data.append('document', file);

        try {
            await axios.post('/api/news/add', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFormData({ title: '', content: '', category: 'Other', link: '', eventDate: '', eventTime: '', contact: '' });
            setFile(null);
            setShowForm(false);
            fetchNews();
        } catch (err) {
            console.error('Error adding news:', err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this news item?')) return;
        try {
            await axios.delete(`/api/news/${id}`);
            fetchNews();
        } catch (err) {
            console.error('Error deleting news:', err);
        }
    };

    return (
        <div className="admin-news-container">
            <header className="admin-news-header">
                <div className="header-info">
                    <h1><Newspaper size={32} /> Campus News Management</h1>
                    <p>Post and manage announcements for the community</p>
                </div>
                <button className="btn-add-news" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancel' : <><Plus size={20} /> Add News</>}
                </button>
            </header>

            {showForm && (
                <div className="news-form-card fade-in">
                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group flex-2">
                                <label>Title</label>
                                <input 
                                    type="text" 
                                    placeholder="News Title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form-group flex-1">
                                <label>Category</label>
                                <select 
                                    value={formData.category}
                                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                                >
                                    <option value="Event">Event</option>
                                    <option value="Placement">Placement</option>
                                    <option value="Campus">Campus</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>News Content/Message (Required)</label>
                            <textarea 
                                placeholder="Write the news content here..."
                                value={formData.content}
                                onChange={(e) => setFormData({...formData, content: e.target.value})}
                                required
                            ></textarea>
                        </div>
                        <div className="form-row">
                            <div className="form-group flex-1">
                                <label>Reference Link (Optional)</label>
                                <input 
                                    type="text" 
                                    placeholder="https://example.com"
                                    value={formData.link}
                                    onChange={(e) => setFormData({...formData, link: e.target.value})}
                                />
                            </div>
                            <div className="form-group flex-1">
                                <label>Contact Info (Optional)</label>
                                <input 
                                    type="text" 
                                    placeholder="Phone or Email"
                                    value={formData.contact}
                                    onChange={(e) => setFormData({...formData, contact: e.target.value})}
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group flex-1">
                                <label>Event Date (Optional)</label>
                                <input 
                                    type="date" 
                                    value={formData.eventDate}
                                    onChange={(e) => setFormData({...formData, eventDate: e.target.value})}
                                />
                            </div>
                            <div className="form-group flex-1">
                                <label>Event Time (Optional)</label>
                                <input 
                                    type="time" 
                                    value={formData.eventTime}
                                    onChange={(e) => setFormData({...formData, eventTime: e.target.value})}
                                />
                            </div>
                            <div className="form-group flex-1">
                                <label>Attachment (PDF/JPEG)</label>
                                <input 
                                    type="file" 
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => setFile(e.target.files[0])}
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn-submit-news">Publish News Update</button>
                    </form>
                </div>
            )}

            <div className="news-management-list">
                {loading ? <div className="loading">Loading news...</div> : (
                    Array.isArray(news) && news.map(item => (
                        <div key={item._id} className="news-admin-card fade-in">
                            <div className="news-admin-main">
                                <div className="news-admin-meta">
                                    <span className="category-tag">{item.category}</span>
                                    <span className="date-tag"><Calendar size={14} /> {new Date(item.createdAt).toLocaleDateString()}</span>
                                </div>
                                <h3>{item.title}</h3>
                                <p>{item.content}</p>
                            </div>
                            <button className="btn-delete-news" onClick={() => handleDelete(item._id)}>
                                <Trash2 size={20} />
                            </button>
                        </div>
                    ))
                )}
                {Array.isArray(news) && news.length === 0 && !loading && <div className="empty-state">No news posted yet.</div>}
            </div>
        </div>
    );
};

export default AdminNews;
