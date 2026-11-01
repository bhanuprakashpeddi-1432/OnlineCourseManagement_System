import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { lessonService } from '../services/api';

const CreateLesson = () => {
  const { courseId } = useParams();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    videoUrl: '',
    order: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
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
    setSuccess('');

    // Basic validation
    if (!formData.title.trim()) {
      setError('Title is required');
      setLoading(false);
      return;
    }

    if (!formData.content.trim()) {
      setError('Content is required');
      setLoading(false);
      return;
    }

    try {
      const lessonData = {
        ...formData,
        order: formData.order ? parseInt(formData.order) : null
      };
      
      await lessonService.createLesson(courseId, lessonData);
      navigate(`/course/${courseId}`);
    } catch (error) {
      console.error('Failed to create lesson:', error);
      setError(error.response?.data?.message || error.message || 'Failed to create lesson');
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
        <h1 className="page-title" style={{ textAlign: 'center', marginBottom: '2rem' }}>Create New Lesson</h1>

        <div className="form-panel">
          {error && (
            <div className="alert alert--error" style={{ marginBottom: '1.25rem' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
              {error}
            </div>
          )}
          {success && (
            <div className="alert alert--success" style={{ marginBottom: '1.25rem' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Lesson Title</label>
              <input
                type="text"
                name="title"
                className="form-input"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="e.g., Introduction to Variables"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Lesson Order (Optional)</label>
              <input
                type="number"
                name="order"
                className="form-input"
                value={formData.order}
                onChange={handleChange}
                min="1"
                placeholder="1"
              />
              <p className="form-hint">
                Specify the order of this lesson in the course (e.g., 1, 2, 3...).
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">Video URL (Optional)</label>
              <input
                type="url"
                name="videoUrl"
                className="form-input"
                value={formData.videoUrl}
                onChange={handleChange}
                placeholder="https://example.com/video"
              />
              <p className="form-hint">
                Provide a URL to an embedded video (YouTube, Vimeo, etc.).
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">Lesson Content</label>
              <textarea
                name="content"
                className="form-input"
                rows={7}
                value={formData.content}
                onChange={handleChange}
                placeholder="Enter the lesson content, instructions, or description..."
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={loading}
                style={{ opacity: loading ? 0.7 : 1 }}
              >
                {loading ? 'Creating Lesson...' : 'Create Lesson'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate(`/course/${courseId}`)}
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

export default CreateLesson;
