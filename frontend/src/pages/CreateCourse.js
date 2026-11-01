import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseService } from '../services/api';

const CreateCourse = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await courseService.createCourse(formData);
      navigate(`/course/${response.data.id}`);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px - 5rem)',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      paddingTop: '2rem',
    }}>
      <div style={{ width: '100%', maxWidth: '560px' }} className="slide-in">
        <h1 className="page-title" style={{ textAlign: 'center', marginBottom: '2rem' }}>Create New Course</h1>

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
            <div className="form-group">
              <label className="form-label">Course Title</label>
              <input
                type="text"
                name="title"
                className="form-input"
                value={formData.title}
                onChange={handleChange}
                required
                maxLength={100}
                placeholder="e.g., Introduction to Web Development"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Course Description</label>
              <textarea
                name="description"
                className="form-input"
                rows={5}
                value={formData.description}
                onChange={handleChange}
                required
                maxLength={1000}
                placeholder="Describe what students will learn in this course..."
              />
              <p className="form-hint">
                Provide a detailed description of what students will learn in this course.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={loading}
                style={{ opacity: loading ? 0.7 : 1 }}
              >
                {loading ? 'Creating Course...' : 'Create Course'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate('/dashboard')}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateCourse;
