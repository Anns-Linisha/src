import React, { useState, useRef, useEffect } from 'react';
import { FaUser, FaGraduationCap, FaBuilding, FaEnvelope, FaTrophy, FaEye, FaTrash, FaCloudUploadAlt, FaChevronRight, FaStar, FaGlobe, FaRocket, FaEdit, FaSave } from 'react-icons/fa';
import "../components/StudentProfile.css";
import "../components/AlumniProfile.css";

const DOMAIN_OPTIONS = [
  'Web Development', 'Mobile App Development', 'Data Science', 'Machine Learning',
  'Artificial Intelligence', 'Cybersecurity', 'Cloud Computing', 'DevOps',
  'Game Development', 'UI/UX Design', 'Digital Marketing', 'Blockchain',
  'Internet of Things (IoT)', 'Robotics', 'Network Administration', 'Database Management',
  'Quality Assurance', 'Project Management', 'Technical Writing', 'Other'
];

const DEFAULT_PERSONA = "https://static.vecteezy.com/system/resources/previews/036/280/651/large_2x/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-illustration-vector.jpg";

// --- UTILITY COMPONENTS ---

const CertificateModal = ({ file, onClose }) => {
  if (!file) return null;
  return (
    <div className="cert-modal-overlay" onClick={onClose}>
      <div className="cert-modal-content" onClick={e => e.stopPropagation()}>
        <button className="cert-modal-close" onClick={onClose}>×</button>
        <div className="cert-modal-body">
          {file.type?.includes('pdf') ? (
            <iframe src={file.content} title={file.name} className="cert-iframe-viewer" />
          ) : (
            <img src={file.content} alt={file.name} className="cert-large-img" />
          )}
        </div>
        <div className="cert-modal-footer">
          <h3>{file.name}</h3>
          <a href={file.content} download={file.name} className="cert-download-link">Download File</a>
        </div>
      </div>
    </div>
  );
};

const StudentDiscoveryCard = ({ student, onClick }) => (
  <div className="student-card" onClick={() => onClick(student)}>
    <img
      src={student.profilePhoto || DEFAULT_PERSONA}
      alt={student.name}
      className="student-avatar"
    />
    <div className="discovery-info">
      <h3>{student.name}</h3>
      <p><FaGraduationCap /> {student.department}</p>
    </div>
    <FaChevronRight className="discovery-arrow" style={{ marginLeft: 'auto', opacity: 0.3 }} />
  </div>
);

const StudentDetailView = ({ student, onClose, onViewCert }) => {
  if (!student) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="student-grid-modal fade-in" onClick={e => e.stopPropagation()}>
        <button className="modal-close-icon-new" onClick={onClose}>&times;</button>

        <div className="details-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <img src={student.profilePhoto || DEFAULT_PERSONA} alt="Profile" className="discovery-avatar" style={{ width: 140, height: 140, marginBottom: '1.5rem', borderRadius: '50%', objectFit: 'cover' }} />
          <h1 style={{ marginBottom: '0.5rem' }}>{student.name}</h1>
          <span className="role-badge" style={{ background: 'var(--primary)', color: 'white', padding: '6px 16px', borderRadius: '100px', fontWeight: 800, fontSize: '0.75rem' }}>STUDENT</span>
        </div>

        <div className="info-grid">
          <div className="info-box">
            <strong><FaEnvelope /> Email</strong>
            <p>{student.email}</p>
          </div>
          <div className="info-box">
            <strong><FaGraduationCap /> Department</strong>
            <p>{student.department}</p>
          </div>
          <div className="info-box">
            <strong>📍 Batch</strong>
            <p>{student.batch}</p>
          </div>
          <div className="info-box">
            <strong>⭐ CGPA</strong>
            <p>{student.cgpa || '---'}</p>
          </div>
        </div>

        <div className="form-section">
          <h3 className="section-title"><FaStar /> Expertise & Goals</h3>
          <div className="info-grid" style={{ marginTop: '1.5rem', background: 'rgba(0,0,0,0.02)', padding: '2rem', borderRadius: '20px' }}>
            <div className="info-box">
              <strong>Target Domains</strong>
              <p>{student.interestedDomain?.join(', ') || '---'}</p>
            </div>
            <div className="info-box">
              <strong>Dream Company</strong>
              <p>{student.dreamCompany || '---'}</p>
            </div>
          </div>
        </div>

        {student.certificatePreviews && student.certificatePreviews.length > 0 && (
          <div className="form-section">
            <h3 className="section-title"><FaTrophy /> Professional Certifications</h3>
            <div className="certificates-grid" style={{ marginTop: '1.5rem' }}>
              {student.certificatePreviews.map((cert, idx) => (
                <div key={idx} className="cert-card" style={{ background: 'rgba(0,0,0,0.02)', cursor: 'pointer' }} onClick={() => onViewCert(cert)}>
                  <div className="cert-info">
                    <h4 style={{ fontWeight: 800 }}>Certification #{idx + 1}</h4>
                  </div>
                  <div className="view-more" style={{ color: 'var(--primary)', fontWeight: 700 }}>
                    <FaEye /> View Full Document
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


const AlumniDiscoveryCard = ({ alumni, onClick }) => (
  <div className="student-card" onClick={() => onClick(alumni)}>
    <img
      src={alumni.profilePhoto || DEFAULT_PERSONA}
      alt={alumni.name}
      className="student-avatar"
      style={{ borderColor: 'var(--primary)', width: 60, height: 60, borderRadius: '18px', objectFit: 'cover' }}
    />
    <div className="discovery-info">
      <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>{alumni.name}</h3>
      <p style={{ margin: 0, color: 'var(--dark)', fontSize: '0.85rem', fontWeight: 600 }}>{alumni.jobDetails || 'Alumni Mentor'}</p>
      <p style={{ margin: 0, color: 'var(--slate-text)', fontSize: '0.8rem' }}><FaBuilding /> {alumni.companyName || 'Expert Mentor'}</p>
    </div>
    <FaChevronRight className="discovery-arrow" style={{ marginLeft: 'auto', opacity: 0.3 }} />
  </div>
);

const AlumniDetailView = ({ alumni, onClose, onViewAd }) => {
  if (!alumni) return null;

  let adPreview = null;
  if (alumni.companyAd) {
    try {
      adPreview = JSON.parse(alumni.companyAd);
      if (!adPreview.content) adPreview = { name: 'ad', content: alumni.companyAd };
    } catch (e) { adPreview = { name: 'ad', content: alumni.companyAd }; }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="student-grid-modal fade-in" onClick={e => e.stopPropagation()}>
        <button className="modal-close-icon-new" onClick={onClose}>&times;</button>

        <div className="details-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <img src={alumni.profilePhoto || DEFAULT_PERSONA} alt="Profile" className="discovery-avatar" style={{ width: 140, height: 140, marginBottom: '1.5rem', borderRadius: '50%', objectFit: 'cover' }} />
          <h1 style={{ marginBottom: '0.5rem' }}>{alumni.name}</h1>
          <span className="role-badge" style={{ background: 'var(--dark)', color: 'black', padding: '6px 16px', borderRadius: '100px', fontWeight: 800, fontSize: '0.75rem' }}>ALUMNI</span>
        </div>

        <div className="info-grid">
          <div className="info-box">
            <strong><FaGraduationCap /> Batch</strong>
            <p>{alumni.batch}</p>
          </div>
          <div className="info-box">
            <strong><FaGraduationCap /> Department</strong>
            <p>{alumni.department}</p>
          </div>
          <div className="info-box">
            <strong><FaBuilding /> Company</strong>
            <p>{alumni.companyName || '---'}</p>
          </div>
          <div className="info-box">
            <strong>💼 Position</strong>
            <p>{alumni.jobDetails || '---'}</p>
          </div>
        </div>

        <div className="form-section">
          <h3 className="section-title"><FaStar /> Professional Summary</h3>
          <div className="info-grid" style={{ marginTop: '1.5rem', background: 'rgba(0,0,0,0.02)', padding: '2rem', borderRadius: '20px' }}>
            <div className="info-box" style={{ gridColumn: '1 / -1' }}>
              <strong>Expertise</strong>
              <p>{alumni.domain || '---'}</p>
            </div>
            <div className="info-box" style={{ gridColumn: '1 / -1' }}>
              <strong>Experience</strong>
              <p>{alumni.experience || 'Not specified'}</p>
            </div>
          </div>
        </div>

        {adPreview && (
          <div className="form-section">
            <h3 className="section-title"><FaRocket /> Company Spotlight</h3>
            <div className="certificates-grid" style={{ marginTop: '1.5rem' }}>
              <div className="cert-card" style={{ background: 'rgba(0,0,0,0.02)', cursor: 'pointer' }} onClick={() => onViewAd(adPreview)}>
                <div className="cert-info">
                  <h4 style={{ fontWeight: 800 }}>Visual Presentation</h4>
                </div>
                <div className="view-more" style={{ color: 'var(--primary)', fontWeight: 700 }}>
                  <FaEye /> View Spotlight
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="form-actions" style={{ marginTop: '2rem' }}>
          <a href={alumni.linkedinUrl} target="_blank" rel="noreferrer" className="submit-btn" style={{ textDecoration: 'none', textAlign: 'center' }}>
            CONNECT ON LINKEDIN
          </a>
        </div>
      </div>
    </div>
  );
};


// --- FORM SUB-COMPONENTS ---

const PhotoUpload = ({ preview, onPhotoChange, role, disabled }) => {
  const fileRef = useRef(null);
  const handleClick = () => { if (!disabled) fileRef.current.click(); };
  return (
    <div className="photo-section">
      <div className={`photo-upload ${disabled ? 'readonly' : ''}`} onClick={handleClick}>
        {preview ? (
          <img src={preview} alt="Profile" className="profile-photo" />
        ) : (
          <div className="photo-placeholder">
            <span>{disabled ? 'No Photo' : `Upload ${role} Photo`}</span>
          </div>
        )}
      </div>
      <input type="file" ref={fileRef} onChange={onPhotoChange} accept="image/*" style={{ display: 'none' }} />
    </div>
  );
};

const MultiSelectDropdown = ({ options, selected = [], onChange, isEditing, otherValue, onOtherValueChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false); };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const handleToggle = () => { if (isEditing) setIsOpen(!isOpen); };
  return (
    <div className="custom-dropdown-container" ref={dropdownRef}>
      <div className={`dropdown-header ${!isEditing ? 'disabled' : ''} ${isOpen ? 'active' : ''}`} onClick={handleToggle}>
        <div className="selected-values-chips">
          {selected.length > 0 ? selected.map((val, idx) => (
            <span key={idx} className="value-chip">
              {val}
              {isEditing && <button type="button" className="chip-remove" onClick={(e) => { e.stopPropagation(); onChange(val); }}>×</button>}
            </span>
          )) : <span className="placeholder-text">Select Interested Domains...</span>}
        </div>
        <span className={`arrow ${isOpen ? 'up' : 'down'}`}>{isOpen ? '▲' : '▼'}</span>
      </div>
      {isOpen && isEditing && (
        <div className="dropdown-list-container">
          {options.map((opt, i) => (
            <div key={i} className={`dropdown-item ${selected.includes(opt) ? 'selected' : ''}`} onClick={() => onChange(opt)}>
              <div className="checkbox-ui">{selected.includes(opt) && <span className="check-mark">✓</span>}</div>
              <span>{opt}</span>
            </div>
          ))}
        </div>
      )}
      {selected.includes('Other') && (
        <div className="other-domain-input-wrapper animated-fade-in">
          <label className="other-label">Specify other domains:</label>
          <input type="text" className="other-domain-input" placeholder="e.g. Graphic Design" value={otherValue || ''} onChange={(e) => onOtherValueChange(e.target.value)} disabled={!isEditing} />
        </div>
      )}
    </div>
  );
};

// --- MAIN FORMS ---

const StudentForm = ({ data, onChange, onDomainChange, onPhotoChange, photoPreview, onSave, isEditing, setEditing, onCertificateUpload, certificatePreviews, onViewCert, onRemoveCert, onCancel, alumni = [], onAlumniClick }) => (
  <div className="student-profile-container fade-in">
    <div className="profile-header">
      <span className="role-badge" style={{ background: 'var(--primary)', color: 'white', padding: '6px 16px', borderRadius: '100px', fontWeight: 800, fontSize: '0.75rem', marginBottom: '1rem', display: 'inline-block' }}>STUDENT PORTAL</span>
      <h1>Personalized Dashboard</h1>
      <p className="subtitle">Curate your professional presence for the Alumni network.</p>
    </div>

    <div className="alumni-panes">
      <section className="alumni-form-pane">
        <form onSubmit={onSave} className="profile-form">
          <PhotoUpload preview={photoPreview} onPhotoChange={onPhotoChange} role="Student" disabled={!isEditing} />

          <div className="form-section">
            <h2 className="section-title"><FaUser /> Core Identity</h2>
            <div className="form-grid">
              <div className="form-group"><label>Full Name *</label><input type="text" name="name" value={data.name || ''} onChange={onChange} required disabled={!isEditing} placeholder="e.g. John Doe" /></div>
              <div className="form-group"><label>Student ID *</label><input type="text" name="studentId" value={data.studentId || ''} onChange={onChange} required disabled={!isEditing} placeholder="e.g. 21CS001" /></div>
              <div className="form-group"><label><FaGraduationCap /> Department *</label><input type="text" name="department" value={data.department || ''} onChange={onChange} required disabled={!isEditing} placeholder="e.g. CSE" /></div>
              <div className="form-group"><label>Batch *</label><input type="text" name="batch" value={data.batch || ''} onChange={onChange} required disabled={!isEditing} placeholder="e.g. 2022-2026" /></div>
              <div className="form-group"><label>⭐ CGPA *</label><input type="number" step="0.01" name="cgpa" value={data.cgpa || ''} onChange={onChange} required disabled={!isEditing} placeholder="e.g. 8.5" /></div>
              <div className="form-group"><label><FaEnvelope /> Email *</label><input type="email" name="email" value={data.email || ''} onChange={onChange} required disabled={!isEditing} placeholder="name@college.edu" /></div>
            </div>
          </div>

          <div className="form-section">
            <h2 className="section-title"><FaStar /> Expertise & Aspirations</h2>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Target Domains *</label>
                <MultiSelectDropdown options={DOMAIN_OPTIONS} selected={data.interestedDomain || []} onChange={onDomainChange} isEditing={isEditing} otherValue={data.otherDomain || ''} onOtherValueChange={(val) => onChange({ target: { name: 'otherDomain', value: val } })} />
              </div>
              <div className="form-group"><label><FaBuilding /> Dream Company</label><input type="text" name="dreamCompany" value={data.dreamCompany || ''} onChange={onChange} disabled={!isEditing} placeholder="e.g. Google" /></div>
              <div className="form-group"><label><FaGlobe /> Global Preference</label>
                <select name="workInIndia" value={data.workInIndia || ''} onChange={onChange} disabled={!isEditing}>
                  <option value="">Select...</option>
                  <option value="Yes">Prefers India</option>
                  <option value="No">Open to Global</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2 className="section-title"><FaTrophy /> Certifications & Projects</h2>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Professional Files</label>
                {isEditing && (
                  <div className="upload-section">
                    <input type="file" multiple accept="image/*, .pdf" onChange={onCertificateUpload} id="cert-upload" style={{ display: 'none' }} />
                    <label htmlFor="cert-upload" className="btn-upload" style={{ background: 'var(--primary)', color: 'white', padding: '1rem', borderRadius: '12px', textAlign: 'center', cursor: 'pointer', display: 'block', fontWeight: 800 }}>
                      <FaCloudUploadAlt /> UPLOAD VERIFIED DOCUMENTS
                    </label>
                  </div>
                )}
                <div className="certificates-grid" style={{ marginTop: '1.5rem' }}>
                  {certificatePreviews.map((file, idx) => (
                    <div key={idx} className="cert-card" onClick={() => onViewCert(file)}>
                      <div className="cert-info">
                        <h4 style={{ fontSize: '0.9rem', marginBottom: '5px' }}>{file.name}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700 }}>VERIFIED DOCUMENT</span>
                      </div>
                      <div className="cert-buttons">
                        <button type="button" className="view-more" style={{ flex: 1 }}><FaEye /> View</button>
                        {isEditing && <button type="button" className="delete-btn" style={{ width: '40px' }} onClick={(e) => { e.stopPropagation(); onRemoveCert(idx); }}><FaTrash /></button>}
                      </div>
                    </div>
                  ))}
                  {certificatePreviews.length === 0 && <p style={{ color: 'var(--slate-text)', fontStyle: 'italic' }}>No documents uploaded yet.</p>}
                </div>
              </div>

              <div className="form-group full-width"><label><FaRocket /> Featured Projects</label><textarea name="projects" value={data.projects || ''} onChange={onChange} disabled={!isEditing} rows="4" placeholder="Describe your key technical projects..." /></div>
            </div>
          </div>

          <div className="form-actions">
            {!isEditing ? (
              <button type="button" onClick={() => setEditing(true)} className="submit-btn" style={{ color: 'white' }}><FaEdit /> EDIT  PROFILE  DATA</button>
            ) : (
              <div className="edit-actions" style={{ display: 'flex', gap: '1rem', width: '100%' }}>
                <button type="submit" className="submit-btn" style={{ flex: 2, color: 'white' }}><FaSave /> COMMIT CHANGES</button>
                <button type="button" onClick={onCancel} className="submit-btn" style={{ flex: 1, background: '#ef4444' }}>CANCEL</button>
              </div>
            )}
          </div>
        </form>
      </section>

      <div className='alumni-spotlight' style={{ flex: 1 }}>
        <div className="showcase-title">
          <h3>Professional Network</h3>
          <p>Learn from our distinguished Alumni</p>
        </div>
        <div className="student-scroll-list">
          {alumni.length > 0 ? alumni.map(a => <AlumniDiscoveryCard key={a._id} alumni={a} onClick={onAlumniClick} />) : <div className="empty-showcase">Gathering alumni network...</div>}
        </div>
      </div>
    </div>
  </div>
);

const AlumniForm = ({ data, onChange, onPhotoChange, photoPreview, onSave, isEditing, setEditing, onCompanyAdUpload, companyAdPreview, onRemoveCompanyAd, onViewAd, onCancel, students = [], onStudentClick }) => (
  <div className="alumni-hub-container fade-in">
    <header className="alumni-header">
      <div className="header-orb"></div>
      <span className="role-badge" style={{ background: 'var(--dark)', color: 'white', padding: '6px 16px', borderRadius: '100px', fontWeight: 800, fontSize: '0.75rem', marginBottom: '1rem', display: 'inline-block' }}>ALUMNI PORTAL</span>
      <h1>Expert Professional Dashboard</h1>
      <p>Showcase your journey and mentor the next generation.</p>
    </header>

    <div className="alumni-panes">
      <section className="alumni-form-pane">
        <form onSubmit={onSave} className="premium-form">
          <PhotoUpload preview={photoPreview} onPhotoChange={onPhotoChange} role="Alumni" disabled={!isEditing} />

          <div className="form-section">
            <h3 className="section-header"><FaUser /> Executive Persona</h3>
            <div className="form-grid">
              <div className="form-group"><label>Full Name *</label><input type="text" name="name" value={data.name || ''} onChange={onChange} required disabled={!isEditing} /></div>
              <div className="form-group"><label>Current Position *</label><input type="text" name="jobDetails" value={data.jobDetails || ''} onChange={onChange} required disabled={!isEditing} placeholder="e.g. Senior Architect" /></div>
              <div className="form-group"><label><FaBuilding /> Organization</label><input type="text" name="companyName" value={data.companyName || ''} onChange={onChange} disabled={!isEditing} placeholder="e.g. Microsoft" /></div>
              <div className="form-group"><label><FaEnvelope /> Professional Email *</label><input type="email" name="email" value={data.email || ''} onChange={onChange} required disabled={!isEditing} /></div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="section-header"><FaStar /> Expertise & Career</h3>
            <div className="form-grid">
              <div className="form-group"><label>Core Domain *</label><input type="text" name="domain" value={data.domain || ''} onChange={onChange} required disabled={!isEditing} placeholder="e.g. Cloud Security" /></div>
              <div className="form-group"><label>Batch</label><input type="text" name="batch" value={data.batch || ''} onChange={onChange} disabled={!isEditing} placeholder="e.g. 2015-2019" /></div>
              <div className="form-group full-width"><label>Career Milestones</label><textarea name="experience" value={data.experience || ''} onChange={onChange} disabled={!isEditing} rows="3" placeholder="Briefly describe your professional journey..." /></div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="section-header"><FaRocket /> Opportunity Spotlight</h3>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Company/Adv Spotlight</label>
                <textarea name="companyDetails" value={data.companyDetails || ''} onChange={onChange} disabled={!isEditing} rows="3" placeholder="Highlight recruitment opportunities or company culture..." />
                {isEditing && (
                  <div className="upload-wrapper" style={{ marginTop: '1rem' }}>
                    <input type="file" accept="image/*, .pdf" onChange={onCompanyAdUpload} id="ad-upload" style={{ display: 'none' }} />
                    <label htmlFor="ad-upload" className="btn-upload" style={{ background: 'var(--primary)', color: 'white', padding: '1rem', borderRadius: '12px', textAlign: 'center', cursor: 'pointer', display: 'block', fontWeight: 800 }}>
                      <FaCloudUploadAlt /> UPLOAD VISUAL AD/POSTER
                    </label>
                  </div>
                )}
                {companyAdPreview && (
                  <div className="certificates-grid" style={{ marginTop: '1.5rem' }}>
                    <div className="cert-card" onClick={() => onViewAd(companyAdPreview)}>
                      <div className="cert-info">
                        <h4 style={{ fontWeight: 800 }}>Visual Asset</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700 }}>SPOTLIGHT BANNER</span>
                      </div>
                      <div className="cert-buttons">
                        <button type="button" className="view-more" style={{ color: 'black', flex: 1 }}><FaEye /> View</button>
                        {isEditing && <button type="button" className="delete-btn" style={{ width: '40px' }} onClick={(e) => { e.stopPropagation(); onRemoveCompanyAd(); }}><FaTrash /></button>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="form-actions" style={{ marginTop: '2rem' }}>
            {!isEditing ? (
              <button type="button" onClick={() => setEditing(true)} className="submit-btn" style={{ color: 'black' }}><FaEdit /> UPDATE PROFESSIONAL DATA</button>
            ) : (
              <div className="edit-actions" style={{ color: 'black', display: 'flex', gap: '1rem', width: '100%' }}>
                <button type="submit" className="submit-btn" style={{ flex: 2, color: 'black' }}><FaSave /> PUBLISH UPDATES</button>
                <button type="button" onClick={onCancel} className="submit-btn" style={{ flex: 1, color: 'black', background: '#ef4444' }}>CANCEL</button>
              </div>
            )}
          </div>
        </form>
      </section>

      <aside className="student-showcase-pane" style={{ flex: 1 }}>
        <div className="showcase-title">
          <h3>Rising Talent</h3>
          <p>Students looking for guidance</p>
        </div>
        <div className="student-scroll-list">
          {students.length > 0 ? students.map(s => <StudentDiscoveryCard key={s._id} student={s} onClick={onStudentClick} />) : <div className="empty-showcase">Gathering student records...</div>}
        </div>
      </aside>
    </div>
  </div>
);


// --- MAIN PAGE COMPONENT ---

const Profile = () => {
  const [role, setRole] = useState(null);
  const [formData, setFormData] = useState({ interestedDomain: [] });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [certificatePreviews, setCertificatePreviews] = useState([]);
  const [companyAdPreview, setCompanyAdPreview] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);
  const [students, setStudents] = useState([]);
  const [alumniData, setAlumniData] = useState([]);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [viewingAlumni, setViewingAlumni] = useState(null);

  const fetchStudents = async () => {
    try {
      const resp = await fetch('/api/profile/all-students', { headers: { 'Authorization': `Bearer ${sessionStorage.getItem('token')}` } });
      if (resp.ok) setStudents(await resp.json());
    } catch (err) { console.error(err); }
  };

  const fetchAlumni = async () => {
    try {
      const resp = await fetch('/api/profile/all-alumni', { headers: { 'Authorization': `Bearer ${sessionStorage.getItem('token')}` } });
      if (resp.ok) setAlumniData(await resp.json());
    } catch (err) { console.error(err); }
  };

  const fetchProfileData = (user) => {
    if (!user) return;
    const endpoint = user.role.toLowerCase() === 'student' ? '/api/profile/student' : '/api/profile/alumni';

    // Set some default fallbacks from session info while data loads
    setFormData({
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      department: user.department || '',
      email: user.email || '',
      interestedDomain: []
    });

    fetch(endpoint, {
      headers: { 'Authorization': `Bearer ${sessionStorage.getItem('token')}` }
    })
      .then(res => {
        if (!res.ok) throw new Error("No profile found");
        return res.json();
      })
      .then(data => {
        if (data && !data.message) {
          setFormData(prev => ({ ...prev, ...data }));
          if (data.profilePhoto) setPhotoPreview(data.profilePhoto);

          if (user.role === 'Student') {
            if (data.certificatePreviews) setCertificatePreviews(data.certificatePreviews);
          } else {
            if (data.companyAd) {
              try {
                const parsed = JSON.parse(data.companyAd);
                setCompanyAdPreview(parsed.content ? parsed : { name: 'company_ad.jpg', type: 'image/jpeg', content: data.companyAd });
              } catch (e) {
                setCompanyAdPreview({ name: 'company_ad.jpg', type: 'image/jpeg', content: data.companyAd });
              }
            } else {
              setCompanyAdPreview(null);
            }
          }
        }
      })
      .catch(err => console.log('Profile fetch error or new profile:', err));
  };

  useEffect(() => {
    const userString = sessionStorage.getItem('user');
    if (userString) {
      const user = JSON.parse(userString);
      setRole(user.role);
      fetchProfileData(user);
      if (user.role === 'Student') {
        fetchAlumni();
      } else {
        fetchStudents();
      }
    }
  }, []);

  const handleInputChange = (e) => {
    if (e.target) {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
    } else setFormData(prev => ({ ...prev, ...e }));
  };

  const handleCancel = () => {
    const userString = sessionStorage.getItem('user');
    if (userString) fetchProfileData(JSON.parse(userString));
    setIsEditing(false);
  };

  const handleDomainChange = (domain) => {
    setFormData(prev => {
      const sel = prev.interestedDomain || [];
      const upd = sel.includes(domain) ? sel.filter(i => i !== domain) : [...sel, domain];
      const next = { ...prev, interestedDomain: upd };
      if (domain === 'Other' && !upd.includes('Other')) next.otherDomain = '';
      return next;
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleCertificateUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(f => {
      const reader = new FileReader();
      reader.onloadend = () => setCertificatePreviews(prev => [...prev, { name: f.name, type: f.type, content: reader.result }]);
      reader.readAsDataURL(f);
    });
  };

  const handleCompanyAdUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setCompanyAdPreview({ name: file.name, type: file.type, content: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const payload = { ...formData, profilePhoto: photoPreview };
    if (role === 'Student') {
      payload.certificatePreviews = certificatePreviews;
    } else {
      payload.companyAd = companyAdPreview ? JSON.stringify(companyAdPreview) : null;
    }

    const endpoint = role.toLowerCase() === 'student' ? '/api/profile/student' : '/api/profile/alumni';

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });

      if (resp.ok) {
        setIsEditing(false);
        alert('Profile updated successfully to Database!');
      } else {
        const errData = await resp.json();
        alert('Error saving profile: ' + (errData.message || 'Server error'));
      }
    } catch (err) {
      console.error(err);
      alert('Network error while saving profile.');
    }
  };

  if (!role) return <div className="loading">Authenticating...</div>;

  return (
    <div className="profile-wrapper">
      {role.toLowerCase() === 'student' ? (
        <StudentForm data={formData} onChange={handleInputChange} onDomainChange={handleDomainChange} onPhotoChange={handlePhotoChange} photoPreview={photoPreview} onSave={handleSave} isEditing={isEditing} setEditing={setIsEditing} onCertificateUpload={handleCertificateUpload} certificatePreviews={certificatePreviews} onViewCert={setSelectedCert} onRemoveCert={(idx) => setCertificatePreviews(p => p.filter((_, i) => i !== idx))} onCancel={handleCancel} alumni={alumniData} onAlumniClick={setViewingAlumni} />
      ) : (
        <AlumniForm data={formData} onChange={handleInputChange} onPhotoChange={handlePhotoChange} photoPreview={photoPreview} onSave={handleSave} isEditing={isEditing} setEditing={setIsEditing} onCompanyAdUpload={handleCompanyAdUpload} companyAdPreview={companyAdPreview} onRemoveCompanyAd={() => setCompanyAdPreview(null)} onViewAd={setSelectedCert} onCancel={handleCancel} students={students} onStudentClick={setViewingStudent} />
      )}
      {viewingStudent && <StudentDetailView student={viewingStudent} onClose={() => setViewingStudent(null)} onViewCert={setSelectedCert} />}
      {viewingAlumni && <AlumniDetailView alumni={viewingAlumni} onClose={() => setViewingAlumni(null)} onViewAd={setSelectedCert} />}
      {selectedCert && <CertificateModal file={selectedCert} onClose={() => setSelectedCert(null)} />}
    </div>
  );
};

export default Profile;