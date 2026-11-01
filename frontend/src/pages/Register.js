import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await register(formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(175deg, var(--bg-page) 0%, var(--sand) 100%)',
      padding: '2rem 1rem',
      marginLeft: '-2rem', marginRight: '-2rem', marginTop: '-2.5rem',
    }}>
      <div style={{ width: '100%', maxWidth: '480px' }} className="slide-in">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="brand-mark" style={{ width: '48px', height: '48px', fontSize: '1.1rem', margin: '0 auto 0.85rem', borderRadius: '12px' }}>LH</div>
          <h1 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: '1.65rem', fontWeight: 700, color: 'var(--navy)', marginBottom: '0.3rem' }}>
            Create Account
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Join LearnHub and start your learning journey today
          </p>
        </div>

        <div className="form-panel">
          {error && (
            <div className="alert alert--error" style={{ marginBottom: '1.25rem' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Name Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input
                  type="text" name="firstName" className="form-input"
                  placeholder="Jane" value={formData.firstName}
                  onChange={handleChange} required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  type="text" name="lastName" className="form-input"
                  placeholder="Doe" value={formData.lastName}
                  onChange={handleChange} required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email" name="email" className="form-input"
                placeholder="you@example.com" value={formData.email}
                onChange={handleChange} required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password" name="password" className="form-input"
                placeholder="Minimum 6 characters" value={formData.password}
                onChange={handleChange} required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-block"
              style={{ marginTop: '0.5rem', padding: '0.75rem', fontSize: '0.9rem', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? (
                <>
                  <div className="loading-ring" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="divider" />

          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--terracotta)', fontWeight: 600, textDecoration: 'none' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
