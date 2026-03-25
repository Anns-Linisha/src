import React, { useState, useRef, useEffect } from 'react';
import { FaBriefcase, FaMapMarkerAlt, FaMoneyBillWave, FaArrowLeft, FaArrowRight, FaPlus, FaTrash, FaExternalLinkAlt, FaFilePdf, FaSearch } from 'react-icons/fa';
import './Jobs.css';

const Jobs = () => {
  const [userRole, setUserRole] = useState(() => (sessionStorage.getItem('role') || 'student').toLowerCase());
  const [view, setView] = useState('board');
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);
  const pdfInputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [pdfName, setPdfName] = useState('');
  const [formData, setFormData] = useState({
    role: '', company: '', location: '', eligibility: '',
    degree: '', branch: '', salary: '', description: '', link: ''
  });

  useEffect(() => {
    fetchJobs();
    // Re-check role from storage to ensure consistency
    const savedRole = sessionStorage.getItem('role');
    if (savedRole) setUserRole(savedRole.toLowerCase());
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/jobs');
      const data = await res.json();
      setJobs(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setLoading(false);
    }
  };

  // Filter Logic: Filters jobs based on role, company, or location
  const filteredJobs = jobs.filter(job =>
    job.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };

  const handlePdfChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPdfName(file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    if (fileInputRef.current.files[0]) {
      data.append('banner', fileInputRef.current.files[0]);
    }
    if (pdfInputRef.current.files[0]) {
      data.append('recruitmentDetails', pdfInputRef.current.files[0]);
    }

    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        body: data,
      });

      if (response.ok) {
        alert("Opportunity published successfully!");
        fetchJobs();
        setView('board');
        setPreview(null);
        setPdfName('');
        setFormData({ role: '', company: '', location: '', eligibility: '', degree: '', branch: '', salary: '', description: '', link: '' });
      } else {
        const errorData = await response.json();
        alert(`Failed to publish: ${errorData.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error("Submission error:", err);
      alert("Error connecting to the server. Please ensure the backend is running.");
    }
  };

  const renderJobBoard = () => (
    <div className="job-board fade-in">
      <header className="page-header">
        <div className="header-text">
          <span className="role-badge">{userRole === 'alumni' ? 'ALUMNI PORTAL' : 'STUDENT HUB'}</span>
          <h1>Recruitment Hub</h1>
          <p>{userRole === 'alumni' ? 'Connect our students with world-class opportunities.' : 'Discover career opportunities shared directly by our Alumni network.'}</p>
        </div>

        {userRole === 'alumni' ? (
          <div className="menu-tabs">
            <button className={view === 'board' ? 'active' : ''} onClick={() => setView('board')}><FaBriefcase /> View Jobs</button>
            <button className={view === 'post' ? 'active' : ''} onClick={() => setView('post')}><FaPlus /> Post Job</button>
          </div>
        ) : (
            <div className="student-stats">
              <span className="stat-pill">🔥 {jobs.length} Active Opportunities</span>
            </div>
          )}
      </header>

      <div className="search-container">
        <div className="search-wrapper" style={{ flex: 1, position: 'relative' }}>
          <FaSearch style={{ position: 'absolute', left: '25px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            placeholder="Search by role, company, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
            style={{ paddingLeft: '60px' }}
          />
        </div>
        <div className="search-stats">
          Found <strong>{filteredJobs.length}</strong> matching roles
        </div>
      </div>

      <div className="job-list">
        {loading ? (
          <div className="loading-state">
             <div className="loading-spinner"></div>
             <p>Scanning opportunities...</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="empty-state">
            <p>No results found for your search.</p>
          </div>
        ) : (
          filteredJobs.map((job) => (
            <div key={job._id} className="job-card" onClick={() => { setSelectedJob(job); setView('details'); }}>
              <div className="job-card-header">
                <span className="tag">NEW OPENING</span>
                {userRole === 'alumni' && (
                  <button
                    className="delete-btn"
                    onClick={(e) => handleDelete(e, job._id)}
                    title="Remove Posting"
                  >
                    <FaTrash />
                  </button>
                )}
              </div>
              <h3>{job.role}</h3>
              <p className="company-name"><FaBriefcase /> {job.company}</p>
              <div className="job-meta">
                <span><FaMapMarkerAlt /> {job.location || 'Remote'}</span>
                <span><FaMoneyBillWave /> {job.salary || 'Competitive'}</span>
              </div>
              <button className="view-more">Explore Position →</button>
            </div>
          ))
        )}
      </div>
    </div>
  );


  const renderPostForm = () => (
    <div className="post-container fade-in">
      <button className="back-btn" onClick={() => setView('board')}><FaArrowLeft /> Back to Board</button>
      <div className="form-card">
        <h2>Post Recruitment Opportunity</h2>
        <form onSubmit={handleSubmit} className="job-form">
          <div className="form-grid">
            <div className="input-group">
              <label><FaBriefcase /> Role / Position</label>
              <input name="role" placeholder="e.g. Software Engineer" onChange={handleInputChange} required />
            </div>
            <div className="input-group">
              <label><FaBriefcase /> Company Name</label>
              <input name="company" placeholder="e.g. Google" onChange={handleInputChange} required />
            </div>
            <div className="input-group">
              <label><FaMapMarkerAlt /> Location</label>
              <input name="location" placeholder="e.g. Remote / Bangalore" onChange={handleInputChange} required />
            </div>
            <div className="input-group">
              <label>🎓 Eligibility</label>
              <input name="eligibility" placeholder="e.g. 2024 Grads" onChange={handleInputChange} />
            </div>
            <div className="input-group">
              <label>📜 Degree Required</label>
              <input name="degree" placeholder="e.g. B.E / B.Tech" onChange={handleInputChange} />
            </div>
            <div className="input-group">
              <label>🧬 Target Branch</label>
              <input name="branch" placeholder="e.g. CSE / ECE" onChange={handleInputChange} />
            </div>
            <div className="input-group">
              <label><FaMoneyBillWave /> Salary Package</label>
              <input name="salary" placeholder="e.g. 12 LPA" onChange={handleInputChange} />
            </div>
            <div className="input-group">
              <label><FaExternalLinkAlt /> Application Link</label>
              <input name="link" className="full-width" placeholder="https://careers.google.com/..." onChange={handleInputChange} required />
            </div>
          </div>
          <div className="input-group" style={{ marginTop: '20px' }}>
            <label>📝 Job Description</label>
            <textarea name="description" placeholder="Describe the role and responsibilities..." onChange={handleInputChange} rows="4"></textarea>
          </div>

          <div className="upload-section">
            <div className="file-upload-area" onClick={() => fileInputRef.current.click()}>
              {preview ? <img src={preview} alt="Preview" className="preview-img" /> :
                <div className="upload-placeholder">
                  <span className="upload-icon">🖼️</span>
                  <p>Upload Recruitment Banner</p>
                  <span>Recommended: 1200x400px</span>
                </div>}
              <input type="file" ref={fileInputRef} hidden onChange={handleFileChange} accept="image/*" />
            </div>

            <div className="pdf-upload-area" onClick={() => pdfInputRef.current.click()}>
              <div className="pdf-upload-content">
                <span className="pdf-icon"><FaFilePdf /></span>
                <p>{pdfName || 'Upload Details (PDF)'}</p>
                <span>Max size: 5MB</span>
              </div>
              <input type="file" ref={pdfInputRef} hidden onChange={handlePdfChange} accept=".pdf" />
            </div>
          </div>
          <button type="submit" className="submit-btn">Publish Opportunity <FaArrowRight /></button>
        </form>
      </div>
    </div>
  );


  const renderJobDetails = () => (
    <div className="details-container fade-in">
      <button className="back-btn" onClick={() => setView('board')}><FaArrowLeft /> Back to Jobs</button>
      <div className="details-card">
        {selectedJob.banner && <img src={`${selectedJob.banner}`} alt="Banner" className="detail-banner" />}
        <div className="details-header">
          <span className="tag">Job Opening</span>
          <h1>{selectedJob.role}</h1>
          <span className="company-badge"><FaBriefcase /> {selectedJob.company}</span>
        </div>

        <div className="info-grid">
          <div className="info-box">
             <strong><FaMapMarkerAlt /> Location</strong>
             <p>{selectedJob.location || '---'}</p>
          </div>
          <div className="info-box">
             <strong><FaMoneyBillWave /> Package</strong>
             <p>{selectedJob.salary || '---'}</p>
          </div>
          <div className="info-box">
             <strong>🎓 Eligibility</strong>
             <p>{selectedJob.eligibility || '---'}</p>
          </div>
          <div className="info-box">
             <strong>📜 Degree</strong>
             <p>{selectedJob.degree || '---'}</p>
          </div>
          <div className="info-box">
             <strong>🧬 Branch</strong>
             <p>{selectedJob.branch || '---'}</p>
          </div>
        </div>

        {selectedJob.description && (
          <div className="description-section">
            <h3><FaExternalLinkAlt /> Role Description</h3>
            <p>{selectedJob.description}</p>
          </div>
        )}

        <div className="action-buttons">
          <a href={selectedJob.link} target="_blank" rel="noreferrer" className="apply-now-btn">
            APPLY FOR THIS ROLE <FaArrowRight />
          </a>
          {selectedJob.recruitmentDetails && (
            <a
              href={`${selectedJob.recruitmentDetails}`}
              target="_blank"
              rel="noreferrer"
              className="download-pdf-btn"
              download
            >
              <FaFilePdf /> VIEW FULL DETAILS
            </a>
          )}
        </div>
      </div>
    </div>
  );


  // Inside the Jobs component...

  const handleDelete = async (e, id) => {
    e.stopPropagation(); // Prevents opening the details view when clicking delete
    if (window.confirm("Are you sure you want to delete this job posting?")) {
      try {
        const response = await fetch(`/api/jobs/${id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setJobs(jobs.filter(job => job._id !== id));
        } else {
          alert("Failed to delete the job.");
        }
      } catch (error) {
        console.error("Error deleting job:", error);
      }
    }
  };


  return (
    <div className="main-wrapper">
      {view === 'board' && renderJobBoard()}
      {view === 'post' && userRole === 'alumni' && renderPostForm()}
      {view === 'details' && renderJobDetails()}
    </div>
  );
};

export default Jobs;