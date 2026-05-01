/**
 * Auth.jsx
 * 
 * Why this file exists:
 * Handles the UI and API calls for User Login and Registration.
 */

import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

// We use VITE_API_URL or fallback to relative /api for Vercel
const API_URL = import.meta.env.VITE_API_URL || '/api';

function Auth() {
    // Bring in login function from Global Context
    const { login } = useContext(AuthContext);

    // Local state for toggling between forms and showing errors
    const [isLoginView, setIsLoginView] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Local state for Login Form inputs
    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    // Local state for Register Form inputs
    const [regName, setRegName] = useState('');
    const [regUsername, setRegUsername] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regRole, setRegRole] = useState('student');

    // Handles the Login API Request
    const handleLogin = async (e) => {
        e.preventDefault();
        setErrorMsg('Logging in...');
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: loginUsername, password: loginPassword })
            });
            const data = await res.json();
            
            if (res.ok) {
                // Trigger global login with flattened user and token
                login({ ...data.user, token: data.token });
            } else {
                setErrorMsg(data.error || 'Invalid credentials');
            }
        } catch (error) {
            setErrorMsg('Network Error: Make sure Express server is running on port 3000.');
        }
    };

    // Handles the Register API Request
    const handleRegister = async (e) => {
        e.preventDefault();
        setErrorMsg('Creating account...');
        setSuccessMsg('');
        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: regName, username: regUsername, password: regPassword, role: regRole })
            });
            const data = await res.json();

            if (res.ok) {
                setErrorMsg('');
                setSuccessMsg('Account created! Please log in.');
                setIsLoginView(true); // Switch back to login view automatically
            } else {
                setErrorMsg(data.error || 'Registration failed.');
            }
        } catch (error) {
            setErrorMsg('Network Error: Make sure Express server is running.');
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-box glass-panel">
                <div className="auth-tabs">
                    <button className={`tab-btn ${isLoginView ? 'active' : ''}`} onClick={() => { setIsLoginView(true); setErrorMsg(''); setSuccessMsg(''); }}>Login</button>
                    <button className={`tab-btn ${!isLoginView ? 'active' : ''}`} onClick={() => { setIsLoginView(false); setErrorMsg(''); setSuccessMsg(''); }}>Register</button>
                </div>

                <div className="auth-content">
                    {/* Display Alerts */}
                    {errorMsg && <p style={{ color: '#ff4757', marginBottom: '10px' }}>{errorMsg}</p>}
                    {successMsg && <p style={{ color: '#2ecc71', marginBottom: '10px' }}>{successMsg}</p>}

                    {/* LOGIN FORM */}
                    {isLoginView ? (
                        <form onSubmit={handleLogin}>
                            <div className="form-group">
                                <label>Username</label>
                                <input type="text" value={loginUsername} onChange={(e) => setLoginUsername(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Password</label>
                                <input type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Login</button>
                        </form>
                    ) : 
                    /* REGISTER FORM */
                    (
                        <form onSubmit={handleRegister}>
                            <div className="form-group">
                                <label>Full Name</label>
                                <input type="text" value={regName} onChange={(e) => setRegName(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Username</label>
                                <input type="text" value={regUsername} onChange={(e) => setRegUsername(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Password</label>
                                <input type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Role</label>
                                <select value={regRole} onChange={(e) => setRegRole(e.target.value)}>
                                    <option value="student">Student</option>
                                    <option value="faculty">Faculty</option>
                                </select>
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Register</button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Auth;
