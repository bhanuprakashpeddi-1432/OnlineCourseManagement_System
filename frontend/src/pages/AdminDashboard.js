import React, { useState, useEffect } from 'react';
import { adminService } from '../services/api';

const IconUsers = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const IconStudents = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
  </svg>
);
const IconInstructors = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
  </svg>
);
const IconActive = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
);

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [togglingId, setTogglingId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [updatingRoleId, setUpdatingRoleId] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await adminService.getAllUsers();
        setUsers(res.data);
        setFiltered(res.data);
      } catch (err) {
        setError('Failed to load users.');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!search.trim()) { setFiltered(users); return; }
    const q = search.toLowerCase();
    setFiltered(users.filter(u =>
      u.firstName?.toLowerCase().includes(q) ||
      u.lastName?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    ));
  }, [search, users]);

  const handleToggle = async (userId) => {
    setTogglingId(userId);
    try {
      const res = await adminService.toggleUserStatus(userId);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, enabled: res.data.enabled } : u));
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update user status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleRoleChange = async (userId, role) => {
    const user = users.find(currentUser => currentUser.id === userId);
    if (!user || user.role === role) return;

    const confirmed = window.confirm(
      `Change ${user.firstName} ${user.lastName}'s role from ${user.role} to ${role}?`
    );
    if (!confirmed) return;

    setUpdatingRoleId(userId);
    setActionError('');
    try {
      const res = await adminService.assignUserRole(userId, role);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: res.data.role } : u));
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update user role.');
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const stats = [
    { icon: <IconUsers />, label: 'Total Users', value: users.length, cls: 'stat-icon--navy' },
    { icon: <IconStudents />, label: 'Students', value: users.filter(u => u.role === 'STUDENT').length, cls: 'stat-icon--terra' },
    { icon: <IconInstructors />, label: 'Instructors', value: users.filter(u => u.role === 'INSTRUCTOR').length, cls: 'stat-icon--sage' },
    { icon: <IconActive />, label: 'Active Users', value: users.filter(u => u.enabled).length, cls: 'stat-icon--amber' },
  ];

  const roleBadges = {
    ADMIN: 'badge--danger',
    INSTRUCTOR: 'badge--terra',
    STUDENT: 'badge--navy',
  };

  const initials = (u) => `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className="slide-in">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">
          Admin <span className="accent">Dashboard</span>
        </h1>
        <p className="page-subtitle">Manage users, roles, and monitor platform activity</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{
          padding: '1.25rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border-light)',
          background: 'var(--sand)',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          <h2 className="section-heading" style={{ fontSize: '1rem' }}>
            User Directory
          </h2>
          <div className="search-wrap" style={{ maxWidth: '280px' }}>
            <span className="search-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </span>
            <input
              type="text"
              className="search-field"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="loading">
            <div className="loading-ring" />
            <p style={{ color: 'var(--text-muted)' }}>Loading users...</p>
          </div>
        ) : error ? (
          <div style={{ padding: '1.5rem' }}>
            <div className="alert alert--error">{error}</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            {actionError && (
              <div style={{ padding: '1rem 1.5rem 0' }}>
                <div className="alert alert--error">{actionError}</div>
              </div>
            )}
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="avatar" style={{ width: '34px', height: '34px', fontSize: '0.75rem' }}>
                          {initials(user)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                            {user.firstName} {user.lastName}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID #{user.id}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{user.email}</td>
                    <td>
                      {user.role === 'ADMIN' ? (
                        <span className={`badge ${roleBadges[user.role]}`}>ADMIN</span>
                      ) : (
                        <select
                          className="form-input"
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          disabled={updatingRoleId === user.id}
                          aria-label={`Assign role for ${user.email}`}
                          style={{ minWidth: '125px', padding: '0.35rem 0.5rem' }}
                        >
                          <option value="STUDENT">Student</option>
                          <option value="INSTRUCTOR">Instructor</option>
                        </select>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${user.enabled ? 'badge--success' : 'badge--danger'}`}>
                        {user.enabled ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleToggle(user.id)}
                        disabled={togglingId === user.id}
                        className={`btn btn-sm ${user.enabled ? 'btn-danger' : 'btn-success'}`}
                        style={{
                          minWidth: '78px',
                          opacity: togglingId === user.id ? 0.6 : 1,
                        }}
                      >
                        {togglingId === user.id ? '...' : user.enabled ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="empty-state" style={{ padding: '3rem 2rem' }}>
                <div className="empty-state-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                </div>
                <div className="empty-state-title">No users found</div>
                <div className="empty-state-text">No users match your query "{search}".</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
