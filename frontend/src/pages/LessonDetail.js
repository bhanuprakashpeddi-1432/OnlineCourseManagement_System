import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { lessonService } from '../services/api';

const LessonDetail = () => {
  const { id } = useParams();
  const { currentUser, hasRole } = useAuth();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [completed, setCompleted] = useState(false);

  const fetchLessonDetails = useCallback(async () => {
    try {
      const response = await lessonService.getLessonById(id);
      setLesson(response.data);
      setCompleted(response.data.completed);
      setError('');
    } catch (error) {
      console.error('Failed to fetch lesson details:', error);
      setError('Failed to fetch lesson details. Please try again later.');
      setLesson(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchLessonDetails();
  }, [fetchLessonDetails]);

  const handleMarkComplete = async () => {
    try {
      await lessonService.markLessonComplete(id);
      setCompleted(true);
      setActionMessage('Lesson marked as completed.');
      setActionError('');
    } catch (error) {
      console.error('Failed to mark lesson as completed:', error);
      setActionError(error.response?.data?.message || 'Failed to mark lesson as completed');
    }
  };

  const handleDeleteLesson = async () => {
    if (window.confirm('Are you sure you want to delete this lesson? This action cannot be undone.')) {
      try {
        await lessonService.deleteLesson(id);
        navigate(`/course/${lesson.courseId}`);
      } catch (error) {
        console.error('Failed to delete lesson:', error);
        setActionError(error.response?.data?.message || 'Failed to delete lesson');
      }
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-ring" />
        <p style={{ color: 'var(--text-muted)' }}>Loading lesson...</p>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="alert alert--error">{error || 'Lesson not found'}</div>
    );
  }

  const isInstructor = hasRole(['ADMIN']) ||
    (hasRole(['INSTRUCTOR']) && lesson.courseInstructorId === currentUser?.id);

  return (
    <div className="slide-in">
      {actionMessage && <div className="alert alert--success" style={{ marginBottom: '1rem' }}>{actionMessage}</div>}
      {actionError && <div className="alert alert--error" style={{ marginBottom: '1rem' }}>{actionError}</div>}

      {/* Breadcrumb */}
      <div className="breadcrumb-nav">
        <Link to={`/course/${lesson.courseId}`}>{lesson.courseTitle}</Link>
        <span className="breadcrumb-sep">/</span>
        <span>{lesson.title}</span>
      </div>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 className="page-title">{lesson.title}</h1>
        <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
          {isInstructor && (
            <>
              <Link to={`/edit-lesson/${lesson.id}`} className="btn btn-outline btn-sm">Edit Lesson</Link>
              <button onClick={handleDeleteLesson} className="btn btn-danger btn-sm">Delete</button>
            </>
          )}
          {hasRole(['STUDENT']) && (
            <button onClick={handleMarkComplete} className="btn btn-success btn-sm" disabled={completed}>
              {completed ? 'Completed' : 'Mark as Complete'}
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem', alignItems: 'start' }}>
        <div className="card">
          {lesson.videoUrl && (
            <div className="video-frame">
              <iframe
                src={lesson.videoUrl}
                title={lesson.title}
                allowFullScreen
              ></iframe>
            </div>
          )}

          {lesson.content && (
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.85rem', color: 'var(--text-primary)' }}>Lesson Content</h3>
              <div className="lesson-content-body">
                {lesson.content.split('\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          )}

          {!lesson.content && !lesson.videoUrl && (
            <div className="alert alert--info">
              This lesson doesn't have any content yet.
              {isInstructor && (
                <>{' '}
                  <Link to={`/edit-lesson/${lesson.id}`} style={{ color: 'var(--terracotta)', fontWeight: 600 }}>
                    Add content to this lesson
                  </Link>
                </>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="sidebar-card">
          <div className="sidebar-card-header">Course Information</div>
          <div className="sidebar-card-body">
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem' }}>{lesson.courseTitle}</h4>
            <Link to={`/course/${lesson.courseId}`} className="btn btn-outline btn-sm btn-block">
              Back to Course
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonDetail;
