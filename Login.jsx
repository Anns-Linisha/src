import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaEnvelope, FaLock, FaArrowRight, FaEye, FaEyeSlash } from 'react-icons/fa';
import './Register.css';
export function Login() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [credentials, setCredentials] = useState({ email: '', password: '' });

    const handleLogin = async (e) => {
        e.preventDefault();

        if (credentials.email === 'admin' && credentials.password === '12345678') {
            sessionStorage.setItem('isLoggedIn', 'true');
            sessionStorage.setItem('isAdmin', 'true');
            navigate('/Admin');
            return;
        }

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: credentials.email,
                    password: credentials.password
                })
            });

            const data = await response.json();

            if (response.ok) {
                // 1. Keep your existing login status
                sessionStorage.setItem('isLoggedIn', 'true');

                // 2. Keep your existing user data
                sessionStorage.setItem('user', JSON.stringify(data.user));

                // 2.5 Save the auth token
                if (data.token) sessionStorage.setItem('token', data.token);

                // 3. ADD THIS LINE: Save the role from the nested user object
                // Based on your previous screens, the role is inside data.user
                sessionStorage.setItem('role', data.user.role);

                // 4. Change navigate if you want to go straight to internships
                navigate('/Profile');
            } else {
                alert(data.message || "Account not found. Please register.");
                navigate('/Register');
            }
        } catch (err) {
            console.error("Login error:", err);
            alert("Server is not responding. Please try again later.");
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
                    <h1>Welcome Back.</h1>
                    <h2 className="hero-desc">
                        Log in to continue your academic journey and stay connected with the AURCT community.
                    </h2>
                </div>
            </div>
            <div className="form-panel">
                <div className="form-container">
                    <div className="form-header">
                        <div>
                            <h2>Login</h2>
                            <p>Enter your credentials to access the portal.</p>
                        </div>
                    </div>

                    <form onSubmit={handleLogin} className="portal-form" autoComplete="off">
                        <label>Email Address</label>
                        <div className="input-group">
                            <FaEnvelope className="input-icon" />
                            <input
                                type="text"
                                placeholder="Email or admin"
                                required
                                onChange={e => setCredentials({ ...credentials, email: e.target.value })}
                                autoComplete="off"
                            />
                        </div>

                        <label>Password</label>
                        <div className="input-group">
                            <FaLock className="input-icon" />
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                required
                                onChange={e => setCredentials({ ...credentials, password: e.target.value })}
                                autoComplete="new-password"
                            />
                            <div className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </div>
                        </div>

                        <button type="submit" className="submit-btn" style={{ marginTop: '2rem' }}>
                            Login to Portal <FaArrowRight />
                        </button>

                        <p className="interactive-footer" style={{ textAlign: 'center', marginTop: '1.5rem', color: '#666' }}>
                            New here? <span onClick={() => navigate('/Register')} className="policy-link" style={{ cursor: 'pointer', fontWeight: 'bold' }}>Create an account</span>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}