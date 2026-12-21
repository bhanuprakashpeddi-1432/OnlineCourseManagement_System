import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navigation = () => {
  const { currentUser, logout, hasRole } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
  };

  const initials = currentUser
    ? `${currentUser.firstName?.[0] || ''}${currentUser.lastName?.[0] || ''}`.toUpperCase()
    : '';

  const roleLabel = currentUser?.role
    ? currentUser.role.charAt(0) + currentUser.role.slice(1).toLowerCase()
    : '';

  return (
    <nav className="site-navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="navbar-brand-link">
          <svg width="36" height="34" viewBox="0 0 36 34" aria-hidden="true" fill="currentColor">
            <path d="M0 10 18 1 36 10 18 19ZM0 17l4-2 14 7 14-7 4 2-18 9ZM0 24l4-2 14 7 14-7 4 2-18 9Z"/>
          </svg>
          LearnHub
        </Link>

        {/* Nav Links */}
        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/courses" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
            Courses
          </NavLink>
          {currentUser && (
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
              Dashboard
            </NavLink>
          )}
          {hasRole(['INSTRUCTOR', 'ADMIN']) && (
            <NavLink to="/create-course" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
              Create Course
            </NavLink>
          )}
          {hasRole(['ADMIN']) && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
              Admin
            </NavLink>
          )}
        </div>

        {/* User Controls */}
        <div className="nav-actions">
          {currentUser ? (
            <div style={{ position: 'relative' }}>
              <button
                className="nav-user-toggle"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <div className="avatar">{initials}</div>
                <span>{currentUser.firstName}</span>
                <span className="role-chip">{roleLabel}</span>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ color: 'var(--text-muted)' }}>
                  <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>

              {menuOpen && (
                <div className="user-dropdown">
                  <Link
                    to="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="dropdown-link"
                  >
                    Dashboard
                  </Link>
                  <div className="dropdown-divider" />
                  <button
                    onClick={handleLogout}
                    className="dropdown-link dropdown-link--danger"
                    style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get started →
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
