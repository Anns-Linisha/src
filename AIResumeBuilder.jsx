import React, { useState, useRef } from 'react';
import html2pdf from 'html2pdf.js';
import { FaUser, FaEnvelope, FaPhone, FaLinkedin, FaGithub, FaGraduationCap, FaSchool, FaBriefcase, FaCode, FaCertificate, FaRocket, FaGlobe, FaChevronRight, FaChevronLeft, FaMagic, FaDownload, FaRedo } from 'react-icons/fa';
import './AIResumeBuilder.css';

const AIResumeBuilder = () => {
    const resumeRef = useRef();
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        hasLinkedin: '',
        linkedin: '',
        hasGithub: '',
        github: '',
        school10th: '',
        perc10th: '',
        eduType: '', // '12th' or 'diploma'
        school12th: '',
        perc12th: '',
        collegeName: '',
        degree: '',
        year: '',
        cgpa: '',
        skills: '',
        hasInternships: '',
        internships: '',
        hasExperience: '',
        experience: '',
        hasCertifications: '',
        certifications: '',
        hasProjects: '',
        projects: '',
        description: '',
        hasExpertise: '',
        expertise: '',
        hasActivities: '',
        activities: '',
        hasLanguages: '',
        languages: ''
    });

    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedResume, setGeneratedResume] = useState(null);
    const [statusMessage, setStatusMessage] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const nextStep = () => setCurrentStep(prev => prev + 1);
    const prevStep = () => setCurrentStep(prev => prev - 1);

    const handleOptionSelect = (name, value, jump = 1) => {
        setFormData(prev => ({ ...prev, [name]: value }));
        setCurrentStep(prev => prev + jump);
    };

    const handleGenerateResume = async () => {
        setIsGenerating(true);
        setGeneratedResume(null);
        setStatusMessage("Analyzing your profile... Generating a professional resume via AI.");

        try {
            const userStr = sessionStorage.getItem('user');
            const user = userStr ? JSON.parse(userStr) : null;
            const userId = user ? (user._id || user.id) : null;

            const response = await fetch('/api/llm/generate-resume', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, userId })
            });

            const data = await response.json();

            if (response.ok) {
                setGeneratedResume(data.resumeData);
                setCurrentStep(100); // 100 for preview
            } else {
                alert(data.message || "An error occurred during generation.");
            }
        } catch (error) {
            alert("Connection error. Please check if your backend server is running.");
        } finally {
            setIsGenerating(false);
            setStatusMessage("");
        }
    };

    const handleDownload = () => {
        const element = resumeRef.current;
        const opt = {
            margin: 0,
            filename: `${formData.fullName.replace(/\s+/g, '_')}_Resume.pdf`,
            image: { type: 'jpeg', quality: 1 },
            html2canvas: { scale: 3, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        html2pdf().set(opt).from(element).save();
    };

    const renderStep = () => {
        switch (currentStep) {
            case 0:
                return (
                    <div className="step-container fade-in">
                        <FaMagic size={60} color="var(--primary)" style={{ marginBottom: '2rem' }} />
                        <h2>Architect Your Professional Future</h2>
                        <p>Our intelligent AI engine will transform your history into a high-impact professional narrative.</p>
                        <button className="step-btn1" onClick={() => setCurrentStep(1)}>
                            Launch Resume Builder <FaChevronRight />
                        </button>
                    </div>
                );
            case 1:
                return (
                    <div className="step-container">
                        <label><FaUser size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> Who are we crafting this resume for?</label>
                        <input type="text" name="fullName" className="ai-form-control" value={formData.fullName} onChange={handleInputChange} placeholder="Enter your full professional name" autoFocus />
                        <div className="btn-group">
                            <button className="step-btn" onClick={nextStep} disabled={!formData.fullName}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="step-container">
                        <label><FaEnvelope size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> Where can recruiters reach you?</label>
                        <input type="email" name="email" className="ai-form-control" value={formData.email} onChange={handleInputChange} placeholder="professional.email@example.com" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep} disabled={!formData.email}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="step-container">
                        <label><FaPhone size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> Your primary contact number?</label>
                        <input type="text" name="phone" className="ai-form-control" value={formData.phone} onChange={handleInputChange} placeholder="+91 00000 00000" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep} disabled={!formData.phone}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 4:
                return (
                    <div className="step-container">
                        <label><FaLinkedin size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> Do you have a LinkedIn presence?</label>
                        <div className="choice-group">
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasLinkedin', 'yes', 1)}><FaLinkedin /> Yes</button>
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasLinkedin', 'no', 2)}>No</button>
                        </div>
                    </div>
                );
            case 5:
                return (
                    <div className="step-container">
                        <label>Enter your LinkedIn Profile URL</label>
                        <input type="text" name="linkedin" className="ai-form-control" value={formData.linkedin} onChange={handleInputChange} placeholder="linkedin.com/in/username" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 6:
                return (
                    <div className="step-container">
                        <label><FaGithub size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> Showcase your code on GitHub?</label>
                        <div className="choice-group">
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasGithub', 'yes', 1)}><FaGithub /> Yes</button>
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasGithub', 'no', 2)}>No</button>
                        </div>
                    </div>
                );
            case 7:
                return (
                    <div className="step-container">
                        <label>Your GitHub Portfolio URL</label>
                        <input type="text" name="github" className="ai-form-control" value={formData.github} onChange={handleInputChange} placeholder="github.com/username" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 8:
                return (
                    <div className="step-container">
                        <label><FaSchool size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> 10th Grade Institution?</label>
                        <input type="text" name="school10th" className="ai-form-control" value={formData.school10th} onChange={handleInputChange} placeholder="School Name & Location" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={() => setCurrentStep(formData.hasGithub === 'yes' ? 7 : 6)}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep} disabled={!formData.school10th}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 9:
                return (
                    <div className="step-container">
                        <label>Secondary Education Score (%)</label>
                        <input type="text" name="perc10th" className="ai-form-control" value={formData.perc10th} onChange={handleInputChange} placeholder="9.8 CGPA or 95%" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep} disabled={!formData.perc10th}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 10:
                return (
                    <div className="step-container">
                        <label>Academic Journey Level</label>
                        <p>Did you complete 12th Grade or a Technical Diploma?</p>
                        <div className="choice-group">
                            <button className="choice-btn" onClick={() => handleOptionSelect('eduType', '12th')}>Higher Secondary</button>
                            <button className="choice-btn" onClick={() => handleOptionSelect('eduType', 'diploma')}>Diploma</button>
                        </div>
                    </div>
                );
            case 11:
                return (
                    <div className="step-container">
                        <label>Name of your {formData.eduType === '12th' ? 'HS School' : 'Diploma College'}</label>
                        <input type="text" name="school12th" className="ai-form-control" value={formData.school12th} onChange={handleInputChange} placeholder="Institution Name" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep} disabled={!formData.school12th}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 12:
                return (
                    <div className="step-container">
                        <label>Success Score / Percentage</label>
                        <input type="text" name="perc12th" className="ai-form-control" value={formData.perc12th} onChange={handleInputChange} placeholder="Enter your score" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep} disabled={!formData.perc12th}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 13:
                return (
                    <div className="step-container">
                        <label><FaGraduationCap size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> Undergraduate Institution Name</label>
                        <input type="text" name="collegeName" className="ai-form-control" value={formData.collegeName} onChange={handleInputChange} placeholder="University / Institute Name" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep} disabled={!formData.collegeName}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 14:
                return (
                    <div className="step-container">
                        <label>Your Field of Study (Degree)</label>
                        <input type="text" name="degree" className="ai-form-control" value={formData.degree} onChange={handleInputChange} placeholder="e.g. B.Tech Computer Science" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep} disabled={!formData.degree}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 15:
                return (
                    <div className="step-container">
                        <label>Graduation Timeline</label>
                        <input type="text" name="year" className="ai-form-control" value={formData.year} onChange={handleInputChange} placeholder="e.g. 2022 - 2026" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep} disabled={!formData.year}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 16:
                return (
                    <div className="step-container">
                        <label>Academic Standing (CGPA)</label>
                        <input type="text" name="cgpa" className="ai-form-control" value={formData.cgpa} onChange={handleInputChange} placeholder="8.5 / 10" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep} disabled={!formData.cgpa}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 17:
                return (
                    <div className="step-container">
                        <label><FaCode size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> Technical Expertise & Toolkit</label>
                        <p>List your professional tech stack and core competencies.</p>
                        <textarea name="skills" className="ai-form-control" value={formData.skills} onChange={handleInputChange} placeholder="React, Node.js, Python, AWS, Docker, Git..." autoFocus></textarea>
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 18:
                return (
                    <div className="step-container">
                        <label><FaBriefcase size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> Any Internship Experiences?</label>
                        <div className="choice-group">
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasInternships', 'yes', 1)}><FaBriefcase /> Yes</button>
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasInternships', 'no', 2)}>No</button>
                        </div>
                    </div>
                );
            case 19:
                return (
                    <div className="step-container">
                        <label>Describe your Internships</label>
                        <p>Mention company name, your role, and key contributions.</p>
                        <textarea name="internships" className="ai-form-control" value={formData.internships} onChange={handleInputChange} placeholder="Full Stack Intern at Tech Corp: Optimized database queries by 40%..." autoFocus></textarea>
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 20:
                return (
                    <div className="step-container">
                        <label>Prior Professional Work Experience?</label>
                        <div className="choice-group">
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasExperience', 'yes', 1)}>Yes</button>
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasExperience', 'no', 2)}>No</button>
                        </div>
                    </div>
                );
            case 21:
                return (
                    <div className="step-container">
                        <label>Professional History & Responsibilities</label>
                        <textarea name="experience" className="ai-form-control" value={formData.experience} onChange={handleInputChange} placeholder="Software Analyst at ABC Solutions: Led a team of 4 to deliver..." autoFocus></textarea>
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 22:
                return (
                    <div className="step-container">
                        <label><FaCertificate size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> Valued Certifications</label>
                        <textarea name="certifications" className="ai-form-control" value={formData.certifications} onChange={handleInputChange} placeholder="AWS Solutions Architect, Google Professional Cloud Engineer..."></textarea>
                        <div className="btn-group">
                            <button className="back-btn" onClick={() => setCurrentStep(formData.hasExperience === 'yes' ? 21 : 20)}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 23:
                return (
                    <div className="step-container">
                        <label><FaRocket size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> Noteworthy Projects & Portfolios</label>
                        <p>Highlight specific products or systems you've architected.</p>
                        <textarea name="projects" className="ai-form-control" value={formData.projects} onChange={handleInputChange} placeholder="E-commerce Engine: Developed a scalable inventory system using Microservices..."></textarea>
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 24:
                return (
                    <div className="step-container">
                        <label>The Professional Narrative (Profile Summary)</label>
                        <p>How would you describe your professional value in 3 sentences?</p>
                        <textarea name="description" className="ai-form-control" value={formData.description} onChange={handleInputChange} placeholder="I am a dedicated software engineer with a passion for building scalable architectures..."></textarea>
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep}>Finalize Data <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 25:
                return (
                    <div className="step-container">
                        <label>Specialized Domain Expertise?</label>
                        <div className="choice-group">
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasExpertise', 'yes', 1)}>Yes</button>
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasExpertise', 'no', 2)}>No</button>
                        </div>
                    </div>
                );
            case 26:
                return (
                    <div className="step-container">
                        <label>Core Areas of Expertise</label>
                        <input type="text" name="expertise" className="ai-form-control" value={formData.expertise} onChange={handleInputChange} placeholder="DevOps, ML Engineering, Distributed Systems" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 27:
                return (
                    <div className="step-container">
                        <label>Extracurricular Activities & Contributions</label>
                        <div className="choice-group">
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasActivities', 'yes', 1)}>Yes</button>
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasActivities', 'no', 2)}>No</button>
                        </div>
                    </div>
                );
            case 28:
                return (
                    <div className="step-container">
                        <label>Activities & Professional Interests</label>
                        <input type="text" name="activities" className="ai-form-control" value={formData.activities} onChange={handleInputChange} placeholder="Open Source Contributor, Tech Blogger" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={nextStep}>Continue <FaChevronRight /></button>
                        </div>
                    </div>
                );
            case 29:
                return (
                    <div className="step-container">
                        <label><FaGlobe size={30} style={{ verticalAlign: 'middle', marginRight: '15px' }} /> Multilingual Proficiency?</label>
                        <div className="choice-group">
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasLanguages', 'yes', 1)}>Yes</button>
                            <button className="choice-btn" onClick={() => handleOptionSelect('hasLanguages', 'no', 2)}>No</button>
                        </div>
                    </div>
                );
            case 30:
                return (
                    <div className="step-container">
                        <label>Known Languages</label>
                        <input type="text" name="languages" className="ai-form-control" value={formData.languages} onChange={handleInputChange} placeholder="English, Hindi, German" autoFocus />
                        <div className="btn-group">
                            <button className="back-btn" onClick={prevStep}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={handleGenerateResume}><FaMagic /> Synthesize Resume</button>
                        </div>
                    </div>
                );
            case 31:
                return (
                    <div className="step-container">
                        <label>Synthesize Professional Document?</label>
                        <p>The AI will now analyze and generate your high-impact resume.</p>
                        <div className="btn-group">
                            <button className="back-btn" onClick={() => setCurrentStep(29)}><FaChevronLeft /> Back</button>
                            <button className="step-btn" onClick={handleGenerateResume}><FaMagic /> Build Now</button>
                        </div>
                    </div>
                );
            case 100:
                return (
                    <div className="ai-preview-section">
                        <div className="ai-preview-container">
                            <div className="pdf-resume-canvas" ref={resumeRef}>
                                <div className="pdf-header left">
                                    <h1>{generatedResume.personalInfo.name}</h1>
                                    <div className="role">{generatedResume.personalInfo.targetRole}</div>
                                </div>
                                <div className="pdf-contact-bar left" style={{marginBottom: '20px', fontSize: '10pt'}}>
                                    {generatedResume.personalInfo.contact}
                                </div>
                                <div className="pdf-section left">
                                    <div className="pdf-section-title">Professional Objective</div>
                                    <div className="pdf-content" style={{textAlign: 'justify'}}>{generatedResume.objective}</div>
                                </div>
                                <div className="pdf-section left">
                                    <div className="pdf-section-title">Academic Background</div>
                                    {generatedResume.education.map((edu, i) => (
                                        <div key={i} className="pdf-content" style={{marginBottom: '10px'}}>
                                            <div style={{display:'flex', justifyContent:'space-between', fontWeight:'700'}}>
                                                <span>{edu.university}</span>
                                                <span>{edu.year}</span>
                                            </div>
                                            <div style={{fontSize:'11pt'}}>{edu.degree} | GPA: {edu.gpa}</div>
                                            <div style={{fontSize:'10pt', color:'#555'}}>Key Focus: {edu.courses}</div>
                                        </div>
                                    ))}
                                </div>
                                <div className="pdf-section left">
                                    <div className="pdf-section-title">Professional Experience</div>
                                    {generatedResume.experience.map((exp, i) => (
                                        <div key={i} className="pdf-content" style={{ marginBottom: '15px' }}>
                                            <div style={{display:'flex', justifyContent:'space-between', fontWeight:'700'}}>
                                                <span>{exp.company} | {exp.role}</span>
                                                <span>{exp.duration}</span>
                                            </div>
                                            <div style={{fontSize:'10pt', color:'#555', marginBottom:'5px'}}>{exp.location}</div>
                                            <ul className="pdf-bullets">
                                                {exp.bullets.map((b, j) => <li key={j} style={{marginBottom:'3px', textAlign: 'justify'}}>{b}</li>)}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                                <div className="pdf-section left">
                                    <div className="pdf-section-title">Expertise & Technical Stack</div>
                                    <div className="pdf-content">
                                        {Object.entries(generatedResume.skills).map(([key, value], i) => (
                                            <div key={i} style={{marginBottom:'5px'}}><strong>{key}:</strong> {value}</div>
                                        ))}
                                    </div>
                                </div>
                                <div className="pdf-section left">
                                    <div className="pdf-section-title">Architectural Projects</div>
                                    {generatedResume.projects.map((proj, i) => (
                                        <div key={i} className="pdf-content" style={{marginBottom: '10px'}}>
                                            <div style={{fontWeight:'700'}}>{proj.name} | <span style={{fontWeight:'400', fontSize:'10pt'}}>{proj.tools}</span></div>
                                            <div style={{textAlign: 'justify'}}>{proj.description}</div>
                                        </div>
                                    ))}
                                </div>
                                {generatedResume.additional && (
                                    <>
                                        {(generatedResume.additional.expertise || generatedResume.additional.activities || generatedResume.additional.languages) && (
                                            <div className="pdf-section left">
                                                <div className="pdf-section-title">Additional Insights</div>
                                                {generatedResume.additional.expertise && <div style={{marginBottom:'5px'}}><strong>Specialization:</strong> {generatedResume.additional.expertise}</div>}
                                                {generatedResume.additional.activities && <div style={{marginBottom:'5px'}}><strong>Engagement:</strong> {generatedResume.additional.activities}</div>}
                                                {generatedResume.additional.languages && <div style={{marginBottom:'5px'}}><strong>Languages:</strong> {generatedResume.additional.languages}</div>}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="action-buttons">
                            <button onClick={() => setCurrentStep(0)} className="back-btn"><FaRedo /> Restart Builder</button>
                            <button onClick={handleDownload} className="ai-download-btn"><FaDownload /> Export PDF Document</button>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="ai-resume-container questionnaire-mode">
            <div className="ai-resume-header">
                <h1>Professional Resume Catalyst</h1>
                {currentStep < 100 && (
                    <div className="progress-bar-container">
                        <div className="progress-bar" style={{ width: `${(currentStep / 31) * 100}%` }}></div>
                    </div>
                )}
            </div>
            <div className="ai-resume-content">
                {isGenerating ? (
                    <div className="generating-overlay">
                        <div className="ai-loader"></div>
                        <p>{statusMessage}</p>
                    </div>
                ) : renderStep()}
            </div>
        </div>
    );
};

export default AIResumeBuilder;
