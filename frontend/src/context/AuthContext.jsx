/**
 * AuthContext.jsx
 * 
 * Why this file exists:
 * We need a way to share the "Logged In User" data across multiple components (Navbar, Dashboards, etc.)
 * without passing it down manually as props everywhere. React Context solves this.
 */

import React, { createContext, useState, useEffect } from 'react';

// Create the Context object
export const AuthContext = createContext();

// Create a Provider Component that wraps our app
export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);

    // On initial load, check if we saved a session in sessionStorage
    useEffect(() => {
        const savedSession = sessionStorage.getItem('trackify_session');
        if (savedSession) {
            setCurrentUser(JSON.parse(savedSession));
        }
    }, []);

    // Login function updates state and session storage
    const login = (userData) => {
        setCurrentUser(userData);
        sessionStorage.setItem('trackify_session', JSON.stringify(userData));
    };

    // Logout function clears state and session storage
    const logout = () => {
        setCurrentUser(null);
        sessionStorage.removeItem('trackify_session');
    };

    return (
        <AuthContext.Provider value={{ currentUser, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
