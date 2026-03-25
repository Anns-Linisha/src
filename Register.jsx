import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock, FaIdCard, FaCalendarAlt, FaUniversity, FaArrowRight, FaEye, FaEyeSlash, FaUserTie } from 'react-icons/fa';
import './Register.css';

const HOD_DATABASE = {
    CSE: "Akila",
    ECE: "Suja",
    MECH: "Rajkumar",
    Geo: "Adishkumar"
};

export function Register() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showPolicy, setShowPolicy] = useState(false);
    const [formData, setFormData] = useState({
        role: 'Student', 
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        studentId: '',
        department: 'CSE',
        year: '',
        hodName: '',
        agreeToPolicy: false
    });
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ 
            ...formData, 
            [name]: type === 'checkbox' ? checked : value 
        });
    };

    const handleRoleSelect = (selectedRole) => {
        setFormData({ ...formData, role: selectedRole });
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        
 
        if (formData.hodName !== HOD_DATABASE[formData.department]) {
            setError(`Verification failed: ${formData.hodName} is not the HOD for ${formData.department}.`);
            return;
        }

        if (!formData.agreeToPolicy) {
            setError("You must agree to the Privacy Policy to register.");
            return;
        }

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                setError('');
                alert("Registration Successful!");
                navigate('/Login'); 
            } else {
                setError(data.error || "Registration failed. Email might already exist.");
            }
        } catch (err) {
            setError("Server error. Please check if the backend is running.");
        }
    };

    return (
        <div className="register-page">
            <div className="hero-panel">
                <div className="hero-content">
                    <div className="uni-header">
                        <h2>University Portal</h2>
                        <p>Connect with your legacy.</p>
                    </div>
                    <h1>Shape Your Future.</h1>
                    <p className="hero-desc">
                        Join a vibrant community of scholars and access exclusive resources for your academic journey.
                    </p>
                </div>
            </div>

            <div className="form-panel">
                <div className="form-container">
                    <div className="form-header">
                        <div>
                            <h2>Create Account</h2>
                            <p>All fields are mandatory.</p>
                        </div>
                        <div className="role-switcher">
                            <button type="button" className={formData.role === 'Student' ? 'active' : ''} onClick={() => handleRoleSelect('Student')}>Student</button>
                            <button type="button" className={formData.role === 'Alumni' ? 'active' : ''} onClick={() => handleRoleSelect('Alumni')}>Alumni</button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="portal-form">
                        <div className="grid-row">
                            <div className="grid-col">
                                <label>First Name</label>
                                <div className="input-group">
                                    <FaUser className="input-icon" />
                                    <input type="text" name="firstName" placeholder="John" required onChange={handleChange} />
                                </div>
                            </div>
                            <div className="grid-col">
                                <label>Last Name</label>
                                <div className="input-group">
                                    <FaUser className="input-icon" />
                                    <input type="text" name="lastName" placeholder="Doe" required onChange={handleChange} />
                                </div>
                            </div>
                        </div>

                        <label>Email Address</label>
                        <div className="input-group">
                            <FaEnvelope className="input-icon" />
                            <input type="email" name="email" placeholder="name@example.com" required onChange={handleChange} />
                        </div>

                        <label>Password</label>
                        <div className="input-group">
                            <FaLock className="input-icon" />
                            <input type={showPassword ? "text" : "password"} name="password" placeholder="••••••" required onChange={handleChange} />
                            <div className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </div>
                        </div>

                        <h4 className="academic-subheading">ACADEMIC DETAILS</h4>
                        
                        <div className="grid-row">
                            <div className="grid-col">
                                <label>Department</label>
                                <div className="input-group">
                                    <FaUniversity className="input-icon" />
                                    <select name="department" value={formData.department} required onChange={handleChange}>
                                        <option value="CSE">CSE</option>
                                        <option value="ECE">ECE</option>
                                        <option value="MECH">MECH</option>
                                        <option value="Geo">Geo</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid-col">
                                <label>HOD Name</label>
                                <div className="input-group">
                                    <FaUserTie className="input-icon" />
                                    <input type="text" name="hodName" placeholder="Enter HOD Name" required onChange={handleChange} />
                                </div>
                            </div>
                        </div>

                        <div className="grid-row">
                            <div className="grid-col">
                                <label>Student ID</label>
                                <div className="input-group">
                                    <FaIdCard className="input-icon" />
                                    <input type="text" name="studentId" placeholder="#ID123" required onChange={handleChange} />
                                </div>
                            </div>
                            <div className="grid-col">
                                <label>{formData.role === 'Alumni' ? 'Batch' : 'Current Year'}</label>
                                <div className="input-group">
                                    <FaCalendarAlt className="input-icon" />
                                    <input type="text" name="year" placeholder="e.g. 4th Year" required onChange={handleChange} />
                                </div>
                            </div>
                        </div>

                        <div className="policy-container">
                            <input type="checkbox" name="agreeToPolicy" id="policy" checked={formData.agreeToPolicy} onChange={handleChange} required />
                            <label htmlFor="policy">
                                I agree to the <span className="policy-link" onClick={() => setShowPolicy(true)}>Privacy Policy</span>
                            </label>
                        </div>

                        {error && <p className="error-txt">{error}</p>}

                        <button type="submit" className="submit-btn">
                            Join as {formData.role} <FaArrowRight />
                        </button>
                    </form>
                </div>
            </div>

            {showPolicy && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Privacy Policy</h3>
                        <p>Your data is used solely for verification and alumni engagement within the AURCT community.</p>
                        <ul>
                            <li><strong>Verification:</strong> HOD names are cross-referenced for identity security.</li>
                            <li><strong>Data Protection:</strong> Your password is encrypted and never shared.</li>
                        </ul>
                        <button className="close-btn" onClick={() => setShowPolicy(false)}>Close</button>
                    </div>
                </div>
            )}
        </div>
    );
}