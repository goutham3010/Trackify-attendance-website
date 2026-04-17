/**
 * main.jsx
 * 
 * Why this file exists:
 * This is the entry point for our React application. 
 * It takes the <App /> component and injects it into the HTML DOM (id="root").
 * We also wrap our App in the AuthProvider so all components can access the logged-in user state.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
);
