/**
 * App.jsx
 * 
 * Why this file exists:
 * This is the main "Router" component. Because we want to keep things simple for faculty explanation,
 * we are conditionally rendering components instead of using a complex library like React-Router.
 * If there is a user logged in, we check their role and show the appropriate dashboard.
 * If not, we show the Auth (Login/Register) screen.
 */

import React, { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import Auth from './components/Auth';
import FacultyDashboard from './components/FacultyDashboard';
import StudentDashboard from './components/StudentDashboard';

function App() {
  // Grab the currenUser and logout function from our global context
  const { currentUser, logout } = useContext(AuthContext);

  // If no one is logged in, show the Login/Register page
  if (!currentUser) {
    return <Auth />;
  }

  // If someone is logged in, show the main application shell
  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
      <aside className="sidebar glass-panel">
        <div className="brand">
          <i className="fa-solid fa-chart-line"></i> Trackify
        </div>
        <div className="user-profile">
          <div className="avatar"><i className="fa-solid fa-user"></i></div>
          <div className="user-info">
            <h4>{currentUser.name}</h4>
            <span className="role-badge">{currentUser.role}</span>
          </div>
        </div>

        {/* Dynamic Navigation Menu based on Role */}
        <nav>
          <ul className="nav-list">
            {currentUser.role === 'faculty' ? (
              <>
                <li className="active"><i className="fa-solid fa-book"></i> Faculty Dashboard</li>
              </>
            ) : (
              <>
                <li className="active"><i className="fa-solid fa-chart-pie"></i> Student Dashboard</li>
              </>
            )}
          </ul>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header className="top-header glass-panel">
          <div>
            <h2 style={{ margin: 0, fontWeight: 'bold' }}>
              <span style={{ color: '#8a2be2' }}>Trackify</span> Dashboard
            </h2>
            <p id="current-date" style={{ color: 'var(--text-muted)', marginTop: '5px' }}>{new Date().toDateString()}</p>
          </div>
          <button className="btn btn-outline" onClick={logout}>
            <i className="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        </header>

        <div className="content-area">
          {/* Render the specific dashboard based on role */}
          {currentUser.role === 'faculty' ? <FacultyDashboard /> : <StudentDashboard />}
        </div>
      </main>
    </div>
  );
}

export default App;
