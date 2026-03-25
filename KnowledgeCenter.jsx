import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Video, Newspaper, BookOpen, Send, PlusCircle, X, CheckCircle, GraduationCap, Code, Brain } from 'lucide-react';
import Aurora from '../components/Aurora/Aurora';
import './KnowledgeCenter.css';

const KnowledgeCenter = () => {
  const userRoleRaw = sessionStorage.getItem('role') || 'Student';
  const userRole = userRoleRaw.toLowerCase();
  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  
  // Robust Name Detection
  const firstName = user.firstName || user.name || '';
  const lastName = user.lastName || '';
  const emailName = user.email ? user.email.split('@')[0] : '';
  
  const userName = (firstName || lastName) 
    ? `${firstName} ${lastName}`.trim() 
    : (emailName || 'Anonymous Alumni');

  console.log("Current User Info:", { userName, role: userRole });
  const userId = sessionStorage.getItem('userId') || 'guest';
  const isAlumni = userRole === 'alumni';

  const [activeTab, setActiveTab] = useState('webinars');
  const [items, setItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // MCQ state
  const [mcqResults, setMcqResults] = useState({});

  const initialFormState = {
    title: '', description: '', date: '', registrationUrl: '', content: '',
    time: '', location: '', theme: '', eligibility: '', prizes: '', contactInfo: '', rules: '',
    question: '', options: ['', '', '', ''], correctAns: '', isGoogleForm: false,
    link: '', type: 'mcq',
    topics: '', lastDate: '', format: '', language: '', difficulty: 'Easy', solution: ''
  };

  const [formData, setFormData] = useState(initialFormState);
  const [file, setFile] = useState(null);

  const [notifications, setNotifications] = useState({});
  const [lastSeenTimes, setLastSeenTimes] = useState(() => {
    const saved = localStorage.getItem(`lastSeen_Knowledge_${userId}`);
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    fetchData();
    fetchNotifications();
    markTabAsSeen(activeTab);
  }, [activeTab]);

  const markTabAsSeen = (tab) => {
    const updated = { ...lastSeenTimes, [tab]: new Date().toISOString() };
    setLastSeenTimes(updated);
    localStorage.setItem(`lastSeen_Knowledge_${userId}`, JSON.stringify(updated));
  };

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/advanced-knowledge/notifications');
      setNotifications(res.data);
    } catch (err) { console.error("Notification fetch failed"); }
  };

  const hasNewPost = (tab) => {
    const lastSeen = lastSeenTimes[tab] ? new Date(lastSeenTimes[tab]) : new Date(0);
    const latestPost = notifications[tab] ? new Date(notifications[tab]) : new Date(0);
    return latestPost > lastSeen;
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      let endpoint = activeTab;
      if (['mcq', 'hackerrank', 'coding'].includes(activeTab)) {
        endpoint = `mcqs?type=${activeTab}`;
      } else if (activeTab === 'technews') {
        endpoint = 'technews';
      } else if (activeTab === 'webinars') {
        endpoint = 'webinars';
      }

      console.log(`Fetching ${activeTab} from endpoint: ${endpoint}`);
      const res = await axios.get(`/api/advanced-knowledge/${endpoint}`);
      console.log(`Fetched ${res.data.length} items for ${activeTab}`);
      setItems(res.data);
    } catch (err) {
      console.error("Error fetching data", err);
    }
    setLoading(false);
  };

  const handlePost = async (e) => {
    e.preventDefault();
    let endpoint = activeTab;
    if (['mcq', 'hackerrank', 'coding'].includes(activeTab)) {
      endpoint = 'mcqs';
    }

    console.log(`Attempting to post to ${endpoint} as ${userRole}`);

    if (['mcq', 'hackerrank', 'coding'].includes(activeTab)) {
      const mcqData = {
        question: formData.question,
        options: formData.options,
        correctAns: formData.correctAns,
        formLink: formData.link,
        link: formData.link,
        isGoogleForm: formData.isGoogleForm,
        type: formData.type,
        topics: formData.topics,
        lastDate: formData.lastDate,
        format: formData.format,
        description: formData.description,
        language: formData.language,
        difficulty: formData.difficulty,
        solution: formData.solution,
        postedBy: userRole,
        postedByName: userName
      };
      try {
        await axios.post(`/api/advanced-knowledge/mcqs`, mcqData);
        alert(`${formData.type === 'mcq' ? 'MCQ' : formData.type === 'hackerrank' ? 'HackerRank Link' : 'Coding Question'} Posted Successfully!`);
        setShowModal(false);
        setFormData(initialFormState);
        fetchData();
        return;
      } catch (err) {
        console.error("Problem Solving Post Error:", err);
        alert('Problem Solving Post failed');
        return;
      }
    }

    // Standard Multipart/Form Posting for Webinars, Events, Tech News
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key] !== '' && formData[key] !== null) {
        data.append(key, formData[key]);
      }
    });
    if (file) data.append('image', file);
    data.append('postedBy', userRole);
    data.append('postedByName', userName);


    try {
      await axios.post(`/api/advanced-knowledge/${endpoint}`, data);
      alert('Content Posted successfully!');
      setShowModal(false);
      setFormData(initialFormState);
      setFile(null);
      fetchData();
    } catch (err) {
      console.error("Content Post Error:", err);
      alert('Post failed');
    }
  };


  const handleMcqAttempt = async (mcqId, selected, correct) => {
    const isCorrect = selected === correct;
    setMcqResults({ ...mcqResults, [mcqId]: { selected, isCorrect } });

    try {
      await axios.post('/api/advanced-knowledge/mcq-response', {
        mcqId, userId, selectedAnswer: selected
      });
    } catch (err) { console.error("Result save failed"); }
  };

  const [visibleAnswers, setVisibleAnswers] = useState({});
  const toggleAnswer = (id) => {
    setVisibleAnswers(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="knowledge-container">
      <header className="knowledge-header">
        {/*<Aurora color1="#b5f6f7" color2="#f0a3e6" color3="#4a2a51" />*/}
        <div className="header-overlay"><br></br><br></br>
          <h1>{isAlumni ? 'Knowledge Center' : 'Knowledge Center'}</h1>
          <p>Elevate your skills through {
            activeTab === 'mcq' ? 'MCQs' :
              activeTab === 'hackerrank' ? 'HackerRank Challenges' :
                activeTab === 'coding' ? 'Coding Questions' :
                  activeTab
          }</p>
          {/* 
            Role-Based Posting Logic:
            - Webinars/TechNews/MCQs: Only Alumni can post
            - Events: Only Students can post
          */}
          {isAlumni && ['webinars', 'technews', 'sympos', 'hackathons'].includes(activeTab) && (
            <button className="open-modal-btn" onClick={() => setShowModal(true)}>
              <PlusCircle size={20} /> Post New {
                activeTab === 'sympos' ? 'Conference' :
                  activeTab === 'hackathons' ? 'Hackathon' :
                    activeTab.slice(0, -1)}
            </button>
          )}

          {isAlumni && activeTab === 'mcq' && (
            <button className="open-modal-btn mcq-btn" onClick={() => { setFormData({ ...formData, type: 'mcq' }); setShowModal(true); }}>
              <CheckCircle size={18} /> Add MCQ
            </button>
          )}
          {isAlumni && activeTab === 'hackerrank' && (
            <button className="open-modal-btn hr-btn" onClick={() => { setFormData({ ...formData, type: 'hackerrank' }); setShowModal(true); }}>
              <Send size={18} /> Add HackerRank
            </button>
          )}
          {isAlumni && activeTab === 'coding' && (
            <button className="open-modal-btn cq-btn" onClick={() => { setFormData({ ...formData, type: 'coding' }); setShowModal(true); }}>
              <Code size={18} /> Add Coding Question
            </button>
          )}
        </div>
      </header>

      <nav className="knowledge-tabs">
        <button className={activeTab === 'webinars' ? 'active' : ''} onClick={() => setActiveTab('webinars')}>
          <Video size={18} /> Webinars
          {hasNewPost('webinars') && <span className="notification-dot"></span>}
        </button>
        <button className={activeTab === 'sympos' ? 'active' : ''} onClick={() => setActiveTab('sympos')}>
          <GraduationCap size={18} /> Sympo/Conference
          {hasNewPost('sympos') && <span className="notification-dot"></span>}
        </button>
        <button className={activeTab === 'hackathons' ? 'active' : ''} onClick={() => setActiveTab('hackathons')}>
          <Code size={18} /> Hackathons
          {hasNewPost('hackathons') && <span className="notification-dot"></span>}
        </button>
        <button className={activeTab === 'technews' ? 'active' : ''} onClick={() => setActiveTab('technews')}>
          <Newspaper size={18} /> Tech News
          {hasNewPost('technews') && <span className="notification-dot"></span>}
        </button>
        <button className={activeTab === 'mcq' ? 'active' : ''} onClick={() => setActiveTab('mcq')}>
          <Brain size={18} /> MCQ
          {hasNewPost('mcq') && <span className="notification-dot"></span>}
        </button>
        <button className={activeTab === 'hackerrank' ? 'active' : ''} onClick={() => setActiveTab('hackerrank')}>
          <Send size={18} /> HackerRank
          {hasNewPost('hackerrank') && <span className="notification-dot"></span>}
        </button>
        <button className={activeTab === 'coding' ? 'active' : ''} onClick={() => setActiveTab('coding')}>
          <Code size={18} /> Coding Question
          {hasNewPost('coding') && <span className="notification-dot"></span>}
        </button>
      </nav>

      {/* MODAL FORM */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-pop">
            <button className="close-btn" onClick={() => setShowModal(false)}><X size={24} /></button>
            <h2>Add New {formData.type === 'mcq' ? 'MCQ Question' :
              formData.type === 'hackerrank' ? 'HackerRank Link' :
                formData.type === 'coding' ? 'Coding Question' :
                  activeTab}</h2>
            <form onSubmit={handlePost}>
              {['mcq', 'hackerrank', 'coding'].includes(activeTab) ? (
                <div className="mcq-form">
                  {formData.type === 'mcq' && (
                    <>
                      <input type="text" placeholder="Topics Covered (e.g. Data Structures, React)" value={formData.topics} required onChange={e => setFormData({ ...formData, topics: e.target.value })} />
                      <div className="input-group">
                        <label>Last Date for Attempting</label>
                        <input type="date" value={formData.lastDate} required onChange={e => setFormData({ ...formData, lastDate: e.target.value })} />
                      </div>
                      <input type="text" placeholder="MCQ Format (e.g. MCQ, Multi-Select)" value={formData.format} required onChange={e => setFormData({ ...formData, format: e.target.value })} />
                      <input type="text" placeholder="MCQ Link (Google Form link, etc.)" value={formData.link} required onChange={e => setFormData({ ...formData, link: e.target.value })} />

                      <label>
                        <input type="checkbox" checked={formData.isGoogleForm} onChange={e => setFormData({ ...formData, isGoogleForm: e.target.checked })} />
                        Also provide internal question (Optional)
                      </label>
                      {(!formData.isGoogleForm) && (
                        <>
                          <textarea placeholder="Enter your MCQ Question" value={formData.question} required onChange={e => setFormData({ ...formData, question: e.target.value })} />
                          {formData.options.map((opt, i) => (
                            <input key={i} type="text" placeholder={`Option ${i + 1}`} value={formData.options[i]} required onChange={e => {
                              const newOpts = [...formData.options];
                              newOpts[i] = e.target.value;
                              setFormData({ ...formData, options: newOpts });
                            }} />
                          ))}
                          <input type="text" placeholder="Type the Correct Answer text here" value={formData.correctAns} required onChange={e => setFormData({ ...formData, correctAns: e.target.value })} />
                        </>
                      )}
                    </>
                  )}
                  {formData.type === 'hackerrank' && (
                    <>
                      <input type="text" placeholder="HackerRank Link" value={formData.link} required onChange={e => setFormData({ ...formData, link: e.target.value })} />
                      <input type="text" placeholder="Topics (e.g. Algorithms, Python)" value={formData.topics} required onChange={e => setFormData({ ...formData, topics: e.target.value })} />
                      <div className="input-group">
                        <label>Deadline</label>
                        <input type="date" value={formData.lastDate} required onChange={e => setFormData({ ...formData, lastDate: e.target.value })} />
                      </div>
                      <textarea placeholder="Description (Optional)" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                    </>
                  )}
                  {formData.type === 'coding' && (
                    <>
                      <input type="text" placeholder="Topic (e.g. Graph Theory)" value={formData.topics} required onChange={e => setFormData({ ...formData, topics: e.target.value })} />
                      <textarea placeholder="Detailed Coding Problem Statement" value={formData.question} required onChange={e => setFormData({ ...formData, question: e.target.value })} />
                      <input type="text" placeholder="Programming Language (e.g. C++, Java, Python)" value={formData.language} required onChange={e => setFormData({ ...formData, language: e.target.value })} />
                      <div className="input-group">
                        <label>Difficulty Level</label>
                        <select value={formData.difficulty} onChange={e => setFormData({ ...formData, difficulty: e.target.value })}>
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>
                      <textarea placeholder="Sample Answer / Solution Code" value={formData.solution} required onChange={e => setFormData({ ...formData, solution: e.target.value })} />
                    </>
                  )}
                </div>
              ) : activeTab === 'hackathons' ? (
                <div className="hackathon-form">
                  <div className="form-grid">
                    <input type="text" placeholder="Hackathon Name" value={formData.title} required onChange={e => setFormData({ ...formData, title: e.target.value })} />
                    <input type="date" value={formData.date} required onChange={e => setFormData({ ...formData, date: e.target.value })} />
                    <input type="text" placeholder="Time (e.g. 10:00 AM)" value={formData.time} required onChange={e => setFormData({ ...formData, time: e.target.value })} />
                    <input type="text" placeholder="Location (e.g. Campus)" value={formData.location} required onChange={e => setFormData({ ...formData, location: e.target.value })} />
                  </div>
                  <input type="text" placeholder="Theme / Problem Statement (Optional)" value={formData.theme} onChange={e => setFormData({ ...formData, theme: e.target.value })} />
                  <input type="text" placeholder="Eligibility (e.g. B.Tech students)" required value={formData.eligibility} onChange={e => setFormData({ ...formData, eligibility: e.target.value })} />
                  <input type="text" placeholder="Prizes / Rewards (Optional)" value={formData.prizes} onChange={e => setFormData({ ...formData, prizes: e.target.value })} />
                  <input type="text" placeholder="Registration Link" value={formData.registrationUrl} required onChange={e => setFormData({ ...formData, registrationUrl: e.target.value })} />
                  <input type="text" placeholder="Contact Info (Optional)" value={formData.contactInfo} onChange={e => setFormData({ ...formData, contactInfo: e.target.value })} />
                  <textarea placeholder="Rules / Guidelines (Optional)" value={formData.rules} onChange={e => setFormData({ ...formData, rules: e.target.value })} />
                  <textarea placeholder="Description (Optional)" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                  <div className="input-group">
                    <label>Upload Poster (JPG/JPEG or PDF)</label>
                    <input type="file" accept=".jpg,.jpeg,.pdf" onChange={e => setFile(e.target.files[0])} />
                  </div>
                </div>
              ) : (
                <div className="standard-form">
                  <input type="text" placeholder="Title of the Content" value={formData.title} required onChange={e => setFormData({ ...formData, title: e.target.value })} />
                  {activeTab === 'technews' ? (
                    <textarea placeholder="Write the tech news content here..." value={formData.content} required onChange={e => setFormData({ ...formData, content: e.target.value })} />
                  ) : (
                    <>
                      <textarea placeholder="Detailed Description" value={formData.description} required onChange={e => setFormData({ ...formData, description: e.target.value })} />
                      <div className="input-group">
                        <label>Date of {activeTab === 'webinars' ? 'Webinar' :
                          activeTab === 'sympos' ? 'Conference' :
                            activeTab === 'hackathons' ? 'Hackathon' : 'Event'}</label>
                        <input type="date" value={formData.date} required onChange={e => setFormData({ ...formData, date: e.target.value })} />
                      </div>
                      {(activeTab === 'webinars' || activeTab === 'sympos' || activeTab === 'hackathons') && (
                        <input type="text" placeholder="Registration Link / Application URL" value={formData.registrationUrl} required onChange={e => setFormData({ ...formData, registrationUrl: e.target.value })} />
                      )}
                    </>
                  )}
                  <div className="input-group">
                    <label>Upload Poster or Ad (Image)</label>
                    <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} />
                  </div>
                </div>
              )}
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Publishing...' : `Publish ${activeTab === 'mcqs' ? 'Problem solving' :
                  activeTab === 'sympos' ? 'Conference' :
                    activeTab === 'hackathons' ? 'Hackathon' :
                      activeTab.slice(0, -1)}`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CONTENT LISTING */}
      <div className="content-area">
        {loading ? (
          <div className="loader">Loading {activeTab}...</div>
        ) : (
          <div className="items-grid">
            {items.length > 0 ? (
              items.map(item => (
                <div key={item._id} className="knowledge-card animate-slide-up">
                  {item.image && (
                    <div className="card-image">
                      {item.image.toLowerCase().endsWith('.pdf') ? (
                        <div className="pdf-placeholder">
                          <BookOpen size={48} />
                          <span>PDF Document</span>
                          <a href={item.image} target="_blank" rel="noreferrer" className="view-pdf-link">View PDF Poster</a>
                        </div>
                      ) : (
                        <img src={item.image} alt="Poster" onError={(e) => {
                          console.error("Image load failed:", item.image);
                          e.target.src = 'https://via.placeholder.com/400x200?text=No+Poster';
                        }} />
                      )}
                      <div className="category-badge">{activeTab}</div>
                      {new Date(item.createdAt) > new Date(Date.now() - 24 * 60 * 60 * 1000) && (
                        <div className="new-badge">NEW</div>
                      )}
                    </div>
                  )}
                  <div className="card-content">
                    <h4>{item.title || item.question}</h4>
                    <p>{item.description || item.content}</p>

                    {activeTab === 'webinars' && item.registrationUrl && (
                      <a
                        href={item.registrationUrl.startsWith('http') ? item.registrationUrl : `https://${item.registrationUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="action-link"
                      >
                        Register for Webinar
                      </a>
                    )}

                    {(activeTab === 'sympos' || activeTab === 'hackathons') && item.registrationUrl && (
                      <a
                        href={item.registrationUrl.startsWith('http') ? item.registrationUrl : `https://${item.registrationUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="action-link apply-btn"
                      >
                        Apply Now
                      </a>
                    )}

                    {activeTab === 'hackathons' && (
                      <div className="hack-details-preview">
                        {item.date && <div className="detail-item">📅 <strong>Date:</strong> {new Date(item.date).toLocaleDateString()}</div>}
                        {item.time && <div className="detail-item">🕒 <strong>Time:</strong> {item.time}</div>}
                        {item.location && <div className="detail-item">📍 <strong>Location:</strong> {item.location}</div>}
                        {item.eligibility && <div className="detail-item">🎓 <strong>Eligibility:</strong> {item.eligibility}</div>}
                        {item.prizes && <div className="detail-item pre-text">🏆 <strong>Prizes:</strong> {item.prizes}</div>}
                        {item.contactInfo && <div className="detail-item">📞 <strong>Contact:</strong> {item.contactInfo}</div>}
                        {item.theme && <div className="detail-item">💡 <strong>Theme:</strong> {item.theme}</div>}
                        {item.rules && <div className="detail-item rules-text">📋 <strong>Rules:</strong> {item.rules}</div>}
                      </div>
                    )}

                    {['mcq', 'hackerrank', 'coding'].includes(activeTab) && (
                      <div className="problem-solving-content">
                        {item.type === 'hackerrank' && (
                          <div className="ps-card-info">
                            <h5 style={{ color: 'var(--primary)', marginBottom: '10px' }}>HackerRank Challenge</h5>
                            <div className="mcq-meta-info" style={{ marginBottom: '15px' }}>
                              {item.topics && <div>🏷️ <strong>Topics:</strong> {item.topics}</div>}
                              {item.lastDate && <div>📅 <strong>Deadline:</strong> {new Date(item.lastDate).toLocaleDateString()}</div>}
                            </div>
                            {item.description && <p className="hr-description">{item.description}</p>}
                            <a href={item.link} target="_blank" rel="noreferrer" className="action-link" style={{ marginTop: '10px' }}>Start Challenge</a>
                          </div>
                        )}
                        {item.type === 'coding' && (
                          <div className="ps-card-info coding-card-info">
                            <div className="mcq-meta-info" style={{ marginBottom: '15px', borderLeftColor: '#059669' }}>
                              {item.topics && <div>🏷️ <strong>Topic:</strong> {item.topics}</div>}
                              {item.language && <div>💻 <strong>Language:</strong> {item.language}</div>}
                              {item.difficulty && <div>📊 <strong>Difficulty:</strong> <span className={`difficulty-badge ${item.difficulty.toLowerCase()}`}>{item.difficulty}</span></div>}
                            </div>
                            <h5 style={{ color: '#059669', marginBottom: '5px' }}>Problem Statement</h5>
                            <p className="coding-question-text">{item.question}</p>

                            <div className="coding-actions" style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                              <a
                                href={`https://onecompiler.com/${item.language?.toLowerCase() || 'python'}`}
                                target="_blank"
                                rel="noreferrer"
                                className="action-link"
                                style={{ background: '#059669' }}
                              >
                                Start Solving
                              </a>
                              <button
                                className="action-link outline-btn"
                                onClick={() => toggleAnswer(item._id)}
                              >
                                {visibleAnswers[item._id] ? 'Hide Answer' : 'Show Answer'}
                              </button>
                            </div>

                            {visibleAnswers[item._id] && item.solution && (
                              <div className="solution-block animate-slide-up">
                                <h6>Sample Solution:</h6>
                                <pre className="coding-question-text solution-text">{item.solution}</pre>
                              </div>
                            )}
                          </div>
                        )}
                        {(!item.type || item.type === 'mcq') && (
                          <div className="mcq-details-wrap">
                            <div className="mcq-meta-info">
                              {item.topics && <div>🏷️ <strong>Topics:</strong> {item.topics}</div>}
                              {item.lastDate && <div>📅 <strong>Deadline:</strong> {new Date(item.lastDate).toLocaleDateString()}</div>}
                              {item.format && <div>📋 <strong>Format:</strong> {item.format}</div>}
                            </div>

                            {item.link && (
                              <a href={item.link} target="_blank" rel="noreferrer" className="action-link">Open MCQ Link</a>
                            )}

                            {!item.isGoogleForm && item.question && (
                              <div className="mcq-attempt">
                                <h5 className="question-text">{item.question}</h5>
                                {item.options?.map((opt, idx) => (
                                  <button
                                    key={idx}
                                    disabled={mcqResults[item._id]}
                                    className={`opt-btn ${mcqResults[item._id]?.selected === opt ? (mcqResults[item._id].isCorrect ? 'correct' : 'wrong') : ''}`}
                                    onClick={() => handleMcqAttempt(item._id, opt, item.correctAns)}
                                  >
                                    {opt}
                                  </button>
                                ))}
                                {mcqResults[item._id] && (
                                  <div className={`mcq-feedback ${mcqResults[item._id].isCorrect ? 'text-correct' : 'text-wrong'}`}>
                                    {mcqResults[item._id].isCorrect ? '✓ Correct Answer!' : `✗ Incorrect. Correct was: ${item.correctAns}`}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}


                    <div className="card-meta">
                      <span>📅 {new Date(item.createdAt).toLocaleDateString()}</span>
                      {item.postedByName && (
                        <span className="posted-by-tag">👤 By {item.postedByName}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-items-card animate-fade-in">
                <h3>No {activeTab} available yet.</h3>
                <p>Be the first to share something with the community!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default KnowledgeCenter;