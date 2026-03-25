import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload, CheckCircle, FileText, Send, User, MessageSquare, AlertCircle } from 'lucide-react';
import './ResumeBuilding.css';

const ResumeBuilding = () => {
    const navigate = useNavigate();
    const [hasResume, setHasResume] = useState(null);
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [myResume, setMyResume] = useState(null);
    const [allResumes, setAllResumes] = useState([]);
    const [newComment, setNewComment] = useState({});
    const [message, setMessage] = useState('');

    const [userData, setUserData] = useState({ id: null, name: 'User', role: 'student' });

    useEffect(() => {
        const userStr = sessionStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                const roleFromSession = (sessionStorage.getItem('role') || user.role || 'Student').toLowerCase();
                setUserData({
                    id: user._id || user.id,
                    name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name,
                    role: roleFromSession
                });
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }
    }, []);

    useEffect(() => {
        if (userData.id) {
            if (userData.role === 'student') {
                fetchMyResume();
            } else if (userData.role === 'alumni') {
                fetchAllResumes();
            }
        }
    }, [userData.id, userData.role]);

    const fetchMyResume = async () => {
        const studentId = userData.id;
        if (!studentId) {
            console.warn('No student ID available for fetching resume');
            return;
        }

        try {
            console.log(`Fetching resume for student: ${studentId}`);
            const response = await axios.get(`/api/resumes/my-resume/${studentId}`);

            if (response.data) {
                setMyResume(response.data);
                setHasResume('yes');
            } else {
                setMyResume(null);
                setHasResume(null);
            }
        } catch (err) {
            // Silence the 404 in the console as it's expected if no resume exists
            setMyResume(null);
            setHasResume(null);

            // Only log if it's NOT a 404 error
            if (!err.response || err.response.status !== 404) {
                console.error('Error fetching resume:', err);
            }
        }
    };

    const fetchAllResumes = async () => {
        try {
            const response = await axios.get('/api/resumes');
            setAllResumes(response.data);
        } catch (err) {
            console.error('Error fetching resumes:', err);
        }
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!file) return;
        if (!userData.id) {
            setMessage('Please log in again. User information is missing.');
            return;
        }

        console.log('Attempting upload for studentId:', userData.id, 'Name:', userData.name);

        const formData = new FormData();
        formData.append('resume', file);
        formData.append('studentId', userData.id);
        formData.append('studentName', userData.name);

        setUploading(true);
        try {
            const res = await axios.post('/api/resumes/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            console.log('Upload success:', res.data);
            setMessage('Resume uploaded successfully!');
            fetchMyResume();
            setFile(null);
        } catch (err) {
            console.error('Error uploading resume:', err);
            const errMsg = err.response?.data?.message || 'Failed to upload resume.';
            setMessage(errMsg);
        } finally {
            setUploading(false);
        }
    };

    const handleCommentSubmit = async (resumeId) => {
        if (!newComment[resumeId]) return;

        try {
            const response = await axios.post(`/api/resumes/${resumeId}/comment`, {
                userId: userData.id,
                userName: userData.name,
                role: userData.role,
                text: newComment[resumeId]
            });

            if (userData.role === 'student') setMyResume(response.data);
            else fetchAllResumes();

            setNewComment({ ...newComment, [resumeId]: '' });
        } catch (err) {
            console.error('Error posting comment:', err);
        }
    };

    const fileInputRef = React.useRef(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    if (userData.role === 'student') {
        return (
            <div className="resume-container student-view">
                <header className="resume-header">
                    <h1>Professional Resume Hub</h1>
                    <p>Showcase your potential to our alumni network</p>
                </header>

                {hasResume === null && (
                    <div className="hero-question-card fade-in">
                        <div className="card-icon"><FileText size={48} /></div>
                        <h2>Do you have a professional resume?</h2>
                        <p>Uploading your resume allows alumni to provide valuable feedback and career guidance.</p>
                        <div className="button-group">
                            <button className="btn-primary" onClick={() => setHasResume('yes')}>Yes, I have one</button>
                            <button className="btn-secondary" onClick={() => setHasResume('no')}>No, not yet</button>
                        </div>
                    </div>
                )}

                {hasResume === 'no' && (
                    <div className="ai-suggestion-card fade-in">
                        <div className="suggestion-icon"><AlertCircle size={40} /></div>
                        <h3>Need a Professional Resume?</h3>
                        <p>Don't worry! Use our built-in AI Resume Builder to create a high-quality resume in minutes.</p>
                        <button onClick={() => navigate('/AI-Resume-Builder')} className="btn-ai-link">
                            Go to AI Resume Builder →
                        </button>
                    </div>
                )}

                {hasResume === 'yes' && (
                    <div className="upload-workflow fade-in">
                        {!myResume ? (
                            <form className="modern-upload-card" onSubmit={handleFileUpload}>
                                <div
                                    className={`drop-zone ${file ? 'has-file' : ''}`}
                                    onClick={handleUploadClick}
                                >
                                    <Upload size={48} className="upload-icon" />
                                    <div className="drop-zone-text">
                                        <p className="main-text">{file ? file.name : 'Click to select or drag & drop your resume'}</p>
                                        <p className="sub-text">Supported formats: PDF, DOC, DOCX (Max 5MB)</p>
                                    </div>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={(e) => setFile(e.target.files[0])}
                                        accept=".pdf,.doc,.docx"
                                        style={{ display: 'none' }}
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn-submit-upload" disabled={uploading || !file}>
                                    {uploading ? 'Processing...' : 'Upload & Proceed'}
                                </button>
                                {message && <p className={`status-text ${message.includes('success') ? 'success' : 'error'}`}>{message}</p>}
                            </form>
                        ) : (
                            <div className="resume-dashboard fade-in">
                                <div className="resume-status-card">
                                    <div className="header-with-status">
                                        <CheckCircle className="success-icon" size={28} />
                                        <h3>Resume Successfully Uploaded</h3>
                                    </div>
                                    <div className="action-row">
                                        <a href={`/${myResume.filePath}`} target="_blank" rel="noopener noreferrer" className="btn-preview-resume">
                                            <FileText size={20} /> Preview Document
                                        </a>
                                        <button className="btn-change-file" onClick={() => setMyResume(null)}>Replace Resume</button>
                                    </div>
                                </div>

                                <div className="feedback-hub">
                                    <header className="feedback-header">
                                        <MessageSquare size={20} />
                                        <h4>Alumni Feedback & Discussion</h4>
                                    </header>
                                    <div className="discussion-thread">
                                        {myResume.comments && myResume.comments.length > 0 ? (
                                            myResume.comments.map((c, i) => (
                                                <div key={i} className={`message-bubble ${c.role}`}>
                                                    <div className="bubble-meta">
                                                        <span className="sender-name">{c.userName}</span>
                                                        <span className="sender-tag">{c.role}</span>
                                                    </div>
                                                    <p className="message-content">{c.text}</p>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="empty-discussion">
                                                <p>Your resume is now visible to all alumni. Feedback will appear here.</p>
                                            </div>
                                        )}
                                    </div>
                                    <div className="message-composer">
                                        <input
                                            type="text"
                                            placeholder="Type your message..."
                                            value={newComment[myResume._id] || ''}
                                            onChange={(e) => setNewComment({ ...newComment, [myResume._id]: e.target.value })}
                                            onKeyPress={(e) => e.key === 'Enter' && handleCommentSubmit(myResume._id)}
                                        />
                                        <button className="btn-send" onClick={() => handleCommentSubmit(myResume._id)}>
                                            <Send size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    }

    // Alumni View
    return (
        <div className="resume-container alumni-view">
            <header className="resume-header">
                <h1>Student Talent Pool</h1>
                <p>Review resumes and provide mentorship to upcoming graduates</p>
            </header>

            <div className="resume-explorer-grid">
                {allResumes && allResumes.length > 0 ? (
                    allResumes.map((resume) => (
                        <div key={resume._id} className="alumni-resume-card fade-in">
                            <div className="card-header">
                                <div className="student-badge">
                                    <User size={20} />
                                    <span>{resume.studentName}</span>
                                </div>
                                <span className="timestamp">{new Date(resume.updatedAt).toLocaleDateString()}</span>
                            </div>

                            <div className="card-content">
                                <FileText size={40} className="file-icon" />
                                <a href={`/${resume.filePath}`} target="_blank" rel="noopener noreferrer" className="btn-open-resume">
                                    Open Resume
                                </a>
                            </div>

                            <div className="feedback-section-mini">
                                <div className="feedback-toggle">
                                    <MessageSquare size={16} />
                                    <span>{resume.comments ? resume.comments.length : 0} Comments</span>
                                </div>
                                <div className="mini-comment-list">
                                    {resume.comments && resume.comments.map((c, i) => (
                                        <div key={i} className={`mini-message ${c.role}`}>
                                            <strong>{c.userName}:</strong> {c.text}
                                        </div>
                                    ))}
                                </div>
                                <div className="mini-composer">
                                    <input
                                        type="text"
                                        placeholder="Type feedback..."
                                        value={newComment[resume._id] || ''}
                                        onChange={(e) => setNewComment({ ...newComment, [resume._id]: e.target.value })}
                                        onKeyPress={(e) => e.key === 'Enter' && handleCommentSubmit(resume._id)}
                                    />
                                    <button onClick={() => handleCommentSubmit(resume._id)}>
                                        <Send size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-pool-state fade-in">
                        <p>No student resumes have been uploaded yet. Check back later!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResumeBuilding;
