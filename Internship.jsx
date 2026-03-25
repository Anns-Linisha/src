import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Briefcase, MapPin, Calendar, ExternalLink, PlusCircle } from 'lucide-react';
import './Internship.css';

const Internship = () => {
  // Use .toLowerCase() and .trim() to catch "Alumni", "ALUMNI", or " alumni "
  const userRole = (sessionStorage.getItem('role') || 'student').toLowerCase().trim(); 
  const isAlumni = userRole === 'alumni';

  const [internships, setInternships] = useState([]);
  const [formData, setFormData] = useState({
    domain: '', companyName: '', location: '', eligibility: '',
    stipend: '', duration: '', mode: 'Remote', lastDate: '', regUrl: ''
  });
  const [file, setFile] = useState(null);

  // 2. Updated useEffect using isAlumni as a dependency
  useEffect(() => {
    if (!isAlumni) {
      fetchInternships();
    }
  }, [isAlumni]); 

  const fetchInternships = async () => {
    try {
      const res = await axios.get('/api/internships/all');
      setInternships(res.data);
    } catch (err) {
      console.error("Error fetching internships:", err);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    if (file) data.append('adImage', file);

    try {
      await axios.post('/api/internships/upload', data);
      alert('Internship Posted!');
      window.location.reload();
    } catch (err) {
      alert('Upload failed');
    }
  };

  return (
    <div className="internship-page">
      <header className="page-header">
        {/* 3. Use isAlumni here for the heading */}
        <h1>{isAlumni ? 'Post an Internship' : 'Available Internships'}</h1>
        <p>{isAlumni ? 'Help juniors by sharing opportunities' : 'Kickstart your career with these curated roles'}</p>
      </header>

      {/* 4. Use isAlumni for the conditional rendering */}
      {isAlumni ? (
        <form className="internship-form" onSubmit={handleUpload}>
          <div className="form-grid">
            <input type="text" placeholder="Domain (e.g. Web Dev)" required onChange={e => setFormData({...formData, domain: e.target.value})} />
            <input type="text" placeholder="Company Name" required onChange={e => setFormData({...formData, companyName: e.target.value})} />
            <input type="text" placeholder="Location" required onChange={e => setFormData({...formData, location: e.target.value})} />
            <input type="text" placeholder="Eligibility" required onChange={e => setFormData({...formData, eligibility: e.target.value})} />
            <input type="text" placeholder="Stipend Details" required onChange={e => setFormData({...formData, stipend: e.target.value})} />
            <input type="text" placeholder="Duration" required onChange={e => setFormData({...formData, duration: e.target.value})} />
            <select onChange={e => setFormData({...formData, mode: e.target.value})}>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
            </select>
            <input type="date" required onChange={e => setFormData({...formData, lastDate: e.target.value})} />
            <input type="url" placeholder="Registration URL" required onChange={e => setFormData({...formData, regUrl: e.target.value})} />
            <div className="file-input">
              <label>Company Ad (Optional)</label>
              <input type="file" onChange={e => setFile(e.target.files[0])} />
            </div>
          </div>
          <button type="submit" className="submit-btn"><PlusCircle size={20}/> Post Opportunity</button>
        </form>
      ) : (
        <div className="internship-grid">
          {internships.map(job => (
            <div key={job._id} className="internship-card">
              <div className="card-badge">{job.mode}</div>
              {job.adImage && <img src={`${job.adImage}`} alt="Ad" className="ad-preview" />}
              <h3>{job.domain}</h3>
              <h4>{job.companyName}</h4>
              <div className="details-list">
                <span><MapPin size={16}/> {job.location}</span>
                <span><Briefcase size={16}/> {job.stipend}</span>
                <span><Calendar size={16}/> Ends: {new Date(job.lastDate).toLocaleDateString()}</span>
              </div>
              <p><strong>Eligibility:</strong> {job.eligibility}</p>
              <a href={job.regUrl} target="_blank" rel="noreferrer" className="apply-link">
                Apply Now <ExternalLink size={16}/>
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Internship;