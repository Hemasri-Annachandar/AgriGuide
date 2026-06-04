import React from 'react';
import { NavLink } from 'react-router-dom';
import { Sprout, CloudRain, Search, BookOpen, MessageSquare, Menu } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Sprout className="logo-icon" size={32} />
        <h2 className="logo-text">Agriguide</h2>
      </div>
      
      <nav className="sidebar-nav">
        <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <CloudRain size={20} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/recommend" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Sprout size={20} />
          <span>Crop Recommender</span>
        </NavLink>
        <NavLink to="/disease" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Search size={20} />
          <span>Disease Detection</span>
        </NavLink>
        <NavLink to="/guidance" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <BookOpen size={20} />
          <span>Guidance Hub</span>
        </NavLink>
        <NavLink to="/chat" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <MessageSquare size={20} />
          <span>AI Chatbot</span>
        </NavLink>
      </nav>
      
      <div className="sidebar-footer">
        <div className="status-indicator">
          <div className="status-dot"></div>
          <span>AI Online</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
