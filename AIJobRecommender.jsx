import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './AIJobRecommender.css';

const AIJobRecommender = () => {
    const [formData, setFormData] = useState({
        name: '',
        age: 22,
        gender: 'Male',
        education: 'B.Tech',
        department: 'CSE',
        experience: 0,
        skills: '',
        interests: '',
        score: 85 // Hidden default or pre-calculated
    });

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [skillsMap, setSkillsMap] = useState({});
    const [allSkills, setAllSkills] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showSkillDropdown, setShowSkillDropdown] = useState(false);
    const [error, setError] = useState(null);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowSkillDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        // Fetch skills map and all unique skills on load
        const fetchMetadata = async () => {
            try {
                const response = await axios.get('/api/ml/skills-map');
                if (response.data.success) {
                    setSkillsMap(response.data.skill_map);
                    setAllSkills(response.data.all_skills || []);
                }
            } catch (err) {
                console.error("Failed to fetch skills metadata", err);
            }
        };
        fetchMetadata();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'age' || name === 'experience' ? parseInt(value) : value
        }));
    };

    const toggleSkill = (skill) => {
        const currentSkills = formData.skills ? formData.skills.split(' ').map(s => s.trim()) : [];
        let newSkills;
        if (currentSkills.includes(skill)) {
            newSkills = currentSkills.filter(s => s !== skill);
        } else {
            newSkills = [...currentSkills, skill];
        }
        setFormData(prev => ({
            ...prev,
            skills: newSkills.join(' ')
        }));
    };

    const removeSkill = (skillToRemove) => {
        const currentSkills = formData.skills.split(' ').map(s => s.trim());
        const newSkills = currentSkills.filter(s => s !== skillToRemove);
        setFormData(prev => ({
            ...prev,
            skills: newSkills.join(' ')
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await axios.post('/api/ml/predict', formData);
            if (response.data.success) {
                const prediction = response.data.recommendation;
                const confidence = response.data.confidence;

                // Process skills gap
                const typicalSkills = skillsMap[prediction] || [];
                const userSkills = formData.skills.split(' ').map(s => s.trim().toLowerCase());

                const foundSkills = typicalSkills.filter(s => userSkills.includes(s.toLowerCase()));
                const missingSkills = typicalSkills.filter(s => !userSkills.includes(s.toLowerCase()));

                setResult({
                    career: prediction,
                    confidence: confidence,
                    keySkills: foundSkills,
                    missingSkills: missingSkills
                });
            } else {
                setError(response.data.error || "Prediction failed");
            }
        } catch (err) {
            setError("Server connection failed. Make sure the backend is running.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ai-recommender-container">
            <div className="ai-recommender-header">
                <h1>AI Career Recommender</h1>
                <p>Unlock your potential with our advanced ML-driven insights</p>
            </div>

            <form className="recommender-form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Full Name</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Age</label>
                    <input
                        type="number"
                        name="age"
                        value={formData.age}
                        onChange={handleChange}
                        min="15"
                        max="65"
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Gender</label>
                    <select name="gender" value={formData.gender} onChange={handleChange}>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Education Level</label>
                    <select name="education" value={formData.education} onChange={handleChange}>
                        <option value="B.Tech">B.Tech</option>
                        <option value="B.E">B.E</option>
                        {/* <option value="Degree">Degree</option> */}
                        <option value="M.E">M.E</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Department</label>
                    <select name="department" value={formData.department} onChange={handleChange}>
                        <option value="IT">IT</option>
                        <option value="CSE">CSE</option>
                        <option value="AIDS">AIDS</option>
                        <option value="ECE">ECE</option>
                        <option value="MECH">MECH</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Experience (Years)</label>
                    <input
                        type="number"
                        name="experience"
                        value={formData.experience}
                        onChange={handleChange}
                        min="0"
                        required
                    />
                </div>

                <div className="form-group full-width">
                    <label>Your Current Skills</label>
                    <div className="skills-selector-container" ref={dropdownRef}>
                        <div className="selected-skills-area" onClick={() => setShowSkillDropdown(!showSkillDropdown)}>
                            {formData.skills ? (
                                formData.skills.split(' ').map((skill, index) => (
                                    <span key={index} className="selected-skill-tag">
                                        {skill.trim()}
                                        <button type="button" onClick={(e) => { e.stopPropagation(); removeSkill(skill.trim()); }}>&times;</button>
                                    </span>
                                ))
                            ) : (
                                <span className="placeholder">Select your skills...</span>
                            )}
                        </div>

                        {showSkillDropdown && (
                            <div className="skills-dropdown">
                                <input
                                    type="text"
                                    placeholder="Search skills..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    autoFocus
                                />
                                <div className="skills-list">
                                    {allSkills
                                        .filter(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
                                        .slice(0, 50) // Limit display for performance
                                        .map((skill, index) => {
                                            const isSelected = formData.skills.split(' ').map(s => s.trim()).includes(skill);
                                            return (
                                                <div
                                                    key={index}
                                                    className={`skill-option ${isSelected ? 'selected' : ''}`}
                                                    onClick={() => toggleSkill(skill)}
                                                >
                                                    {skill}
                                                    {isSelected && <span className="check">✓</span>}
                                                </div>
                                            );
                                        })
                                    }
                                    {allSkills.filter(skill => skill.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 && (
                                        <div className="no-skills">No matching skills found</div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="form-group full-width">
                    <label>Your Interests</label>
                    <input
                        type="text"
                        name="interests"
                        value={formData.interests}
                        onChange={handleChange}
                        placeholder="e.g. Finance, Web Designing, Data Analysis"
                        required
                    />
                </div>

                <button type="submit" className="analyze-button" disabled={loading}>
                    {loading ? (
                        <span>Analyzing...</span>
                    ) : (
                        <>
                            <span>Analyze My Profile 🚀</span>
                        </>
                    )}
                </button>
            </form>

            {error && <div className="error-message">{error}</div>}

            {result && (
                <div className="results-section">
                    <div className="recommendation-card">
                        <h2>Personalized Recommendation</h2>
                        <div className="career-title">{result.career}</div>
                        <div className="confidence-badge">
                            {result.confidence}% Compatibility Match
                        </div>
                    </div>

                    <div className="skills-grid">
                        <div className="skills-column">
                            <h3>✅ Your Matched Skills</h3>
                            <div className="skill-tags">
                                {result.keySkills.length > 0 ? (
                                    result.keySkills.map((skill, index) => (
                                        <span key={index} className="skill-tag found">{skill}</span>
                                    ))
                                ) : (
                                    <p>No direct matches found yet.</p>
                                )}
                            </div>
                        </div>

                        <div className="skills-column">
                            <h3>🎯 Bridge the Gap</h3>
                            <p style={{ fontSize: '0.9rem', color: '#090909ff', marginBottom: '15px' }}>
                                Consider learning these to excel as a {result.career}:
                            </p>
                            <div className="skill-tags">
                                {result.missingSkills.length > 0 ? (
                                    result.missingSkills.map((skill, index) => (
                                        <span key={index} className="skill-tag missing">{skill}</span>
                                    ))
                                ) : (
                                    <p>You already have all the core skills for this role!</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AIJobRecommender;
