import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaNewspaper, FaCalendarAlt, FaTag, FaChevronRight, FaClock, FaPhone, FaLink, FaDownload, FaEye } from 'react-icons/fa';
import './News.css';

const News = () => {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const response = await axios.get('/api/news');
                setNews(response.data);
            } catch (err) {
                console.error('Error fetching news:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchNews();
    }, []);

    if (loading) return (
        <div className="news-loading">
            <span className="fade-in">FETCHING THE LATEST UPDATES...</span>
        </div>
    );

    return (
        <div className="news-page-container">
            <header className="news-page-header">
                {/* <span className="news-badge">CAMPUS INTELLIGENCE</span> */}
                <h1>Stay Linked with Vibrant Campus Pulse</h1>
                <p>Decoding the latest breakthroughs, events, and career milestones.</p>
                <div className="news-header-underline"></div>
            </header>

            <div className="news-feed">
                {Array.isArray(news) && news.length > 0 ? (
                    news.map((item, index) => (
                        <div key={item._id} className="news-article-card fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                            <div className="article-meta">
                                <div className="meta-left">
                                    <span className={`article-category ${item.category.toLowerCase()}`}>
                                        <FaTag size={12} style={{ marginRight: '6px' }} /> {item.category}
                                    </span>
                                    <span className="admin-tag-badge">OFFICIAL BROADCAST</span>
                                </div>
                                <span className="article-date">
                                    <FaCalendarAlt size={14} />
                                    {new Date(item.createdAt).toLocaleDateString(undefined, {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </span>
                            </div>

                            <h2 className="article-title">{item.title}</h2>

                            <div className="article-content">
                                <p>{item.content}</p>
                            </div>

                            {(item.eventDate || item.eventTime || item.link || item.contact) && (
                                <div className="extra-details-grid">
                                    {item.eventDate && (
                                        <div className="detail-pill">
                                            <strong><FaCalendarAlt /> Event Date</strong>
                                            <span>{item.eventDate}</span>
                                        </div>
                                    )}
                                    {item.eventTime && (
                                        <div className="detail-pill">
                                            <strong><FaClock /> Start Time</strong>
                                            <span>{item.eventTime}</span>
                                        </div>
                                    )}
                                    {item.contact && (
                                        <div className="detail-pill">
                                            <strong><FaPhone /> Contact Point</strong>
                                            <span>{item.contact}</span>
                                        </div>
                                    )}
                                    {item.link && (
                                        <div className="detail-pill">
                                            <strong><FaLink /> External Resource</strong>
                                            <a href={item.link} target="_blank" rel="noopener noreferrer">Access Portal <FaChevronRight size={10} /></a>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="article-footer">
                                <span className="author-tag"><FaEye /> Verified Official Broadcast</span>
                                <div className="footer-actions">
                                    {item.documentPath && (
                                        <a href={`/${item.documentPath}`} target="_blank" rel="noopener noreferrer" className="download-attachment">
                                            <FaDownload /> VIEW ATTACHMENT
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-news-state">
                        <FaNewspaper size={80} style={{ opacity: 0.1 }} />
                        <p>No news updates currently available. Check back soon for institutional broadcasts.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default News;
