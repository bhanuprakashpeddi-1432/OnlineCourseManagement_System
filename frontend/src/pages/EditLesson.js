import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { lessonService } from '../services/api';

const EditLesson = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    videoUrl: '',
    order: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchLesson = useCallback(async () => {
    try {
      const response = await lessonService.getLessonById(id);
      const lesson = response.data;
      if (lesson) {
        setFormData({
          title: lesson.title || '',
          content: lesson.content || '',
          videoUrl: lesson.videoUrl || '',
          order: lesson.order !== null && lesson.order !== undefined ? lesson.order : ''
        });
        setError('');
      } else {
        setError('Lesson not found');
      }
    } catch (error) {
      console.error('Failed to fetch lesson details:', error);
      setError('Failed to fetch lesson details. Please try again later.');
    } finally {
      setFetchLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchLesson();
  }, [fetchLesson]);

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
      const lessonData = {
        ...formData,
        order: formData.order ? parseInt(formData.order, 10) : null
      };
      
      await lessonService.updateLesson(id, lessonData);
      navigate(`/lesson/${id}`);
    } catch (error) {
      console.error('Failed to update lesson:', error);
      setError(error.response?.data?.message || error.message || 'Failed to update lesson');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="loading">
        <div className="loading-ring" />
        <p style={{ color: 'var(--text-muted)' }}>Loading lesson details...</p>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px - 5rem)',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      paddingTop: '2rem',
    }}>
      <div style={{ width: '100%', maxWidth: '560px' }} className="slide-in">
        <h1 className="page-title" style={{ textAlign: 'center', marginBottom: '2rem' }}>Edit Lesson</h1>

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
              <label className="form-label">Lesson Title</label>
              <input
                type="text"
                name="title"
                className="form-input"
                value={formData.title}
                onChange={handleChange}
                required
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
                {loading ? 'Updating Lesson...' : 'Update Lesson'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate(`/lesson/${id}`)}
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

export default EditLesson;
