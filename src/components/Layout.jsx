import React from 'react';
import Sidebar from './Sidebar';
import './Layout.css';

const Layout = ({ children }) => {
  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <header className="top-header">
          <div className="greeting">
            <h1>Welcome to Agriguide</h1>
            <p className="text-muted">Your AI-powered farming assistant.</p>
          </div>
          <div className="header-actions">
            <button className="btn btn-secondary">Settings</button>
            <div className="user-profile">
              <span>Farmer Profile</span>
            </div>
          </div>
        </header>
        <div className="page-content animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
