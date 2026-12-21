import Cover from '../components/Cover';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { courseService } from '../services/api';

const IconBook = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
  </svg>
);
const IconUsers = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const IconCheck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const IconClock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const IconAward = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>
  </svg>
);
const IconFileText = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
  </svg>
);

const Dashboard = () => {
  const { currentUser, hasRole } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await courseService.getMyCourses();
        setCourses(res.data);
      } catch (err) {
        setError('Failed to load your courses.');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const roleLabel = currentUser?.role
    ? currentUser.role.charAt(0) + currentUser.role.slice(1).toLowerCase()
    : '';

  const initials = currentUser
    ? `${currentUser.firstName?.[0] || ''}${currentUser.lastName?.[0] || ''}`.toUpperCase()
    : '';

  const statsData = hasRole(['INSTRUCTOR', 'ADMIN'])
    ? [
        { icon: <IconBook />, label: 'My Courses', value: courses.length, cls: 'stat-icon--navy' },
        { icon: <IconUsers />, label: 'Enrollments', value: courses.reduce((a, c) => a + (c.enrollmentsCount || 0), 0), cls: 'stat-icon--terra' },
        { icon: <IconFileText />, label: 'Total Lessons', value: courses.reduce((a, c) => a + (c.lessonsCount || 0), 0), cls: 'stat-icon--sage' },
        { icon: <IconAward />, label: 'Active Courses', value: courses.filter(c => c.active).length, cls: 'stat-icon--amber' },
      ]
    : [
        { icon: <IconBook />, label: 'Enrolled Courses', value: courses.length, cls: 'stat-icon--navy' },
        { icon: <IconCheck />, label: 'Completed', value: courses.filter(c => c.completionPercentage === 100).length, cls: 'stat-icon--sage' },
        { icon: <IconClock />, label: 'In Progress', value: courses.filter(c => c.completionPercentage > 0 && c.completionPercentage < 100).length, cls: 'stat-icon--terra' },
        { icon: <IconAward />, label: 'Total Lessons', value: courses.reduce((sum, c) => sum + c.lessonsCount, 0), cls: 'stat-icon--amber' },
      ];

  return (
    <div className="slide-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="avatar avatar-lg">{initials}</div>
          <div>
            <h1 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '0.1rem' }}>
              Hey, {currentUser?.firstName}!
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="badge badge--terra">{roleLabel}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{currentUser?.email}</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          {hasRole(['INSTRUCTOR', 'ADMIN']) && (
            <Link to="/create-course" className="btn btn-primary">New Course</Link>
          )}
          {hasRole(['STUDENT']) && (
            <Link to="/courses" className="btn btn-outline">Browse Courses</Link>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
        {statsData.map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Courses Section */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <h2 className="section-heading">
            {hasRole(['INSTRUCTOR', 'ADMIN']) ? 'My Courses' : 'My Learning'}
          </h2>
          {hasRole(['STUDENT']) && (
            <Link to="/courses" style={{ color: 'var(--terracotta)', fontSize: '0.85rem', textDecoration: 'none', fontWeight: 600 }}>
              View All
            </Link>
          )}
        </div>

        {loading ? (
          <div className="loading">
            <div className="loading-ring" />
            <p style={{ color: 'var(--text-muted)' }}>Loading your courses...</p>
          </div>
        ) : error ? (
          <div className="alert alert--error">{error}</div>
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
              </svg>
            </div>
            <div className="empty-state-title">
              {hasRole(['INSTRUCTOR', 'ADMIN']) ? "You haven't created any courses yet" : "You haven't enrolled in any courses yet"}
            </div>
            <div className="empty-state-text" style={{ marginBottom: '1.25rem' }}>
              {hasRole(['INSTRUCTOR', 'ADMIN']) ? 'Create your first course and start teaching!' : 'Browse our catalog and start learning today!'}
            </div>
            {hasRole(['INSTRUCTOR', 'ADMIN']) ? (
              <Link to="/create-course" className="btn btn-primary">Create Course</Link>
            ) : (
              <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.15rem' }}>
            {courses.map((course) => (
              <div key={course.id} className="card card--interactive course-card">
                <Cover title={course.title} />
                <div className="course-card-label">Course</div>
                <div className="course-card-title">{course.title}</div>
                <div className="course-card-desc">{course.description}</div>

                {hasRole(['STUDENT']) && (
                  <div style={{ marginTop: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                      <span>Progress</span>
                      <span>{course.completionPercentage || 0}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-bar" style={{ width: `${course.completionPercentage || 0}%` }} />
                    </div>
                  </div>
                )}

                <div className="course-card-footer">
                  <div className="avatar" style={{ width: '22px', height: '22px', fontSize: '0.6rem' }}>
                    {course.instructor?.firstName?.[0] || 'I'}
                  </div>
                  <span>{course.instructor ? `${course.instructor.firstName} ${course.instructor.lastName}` : 'Instructor'}</span>
                  {course.lessonsCount !== undefined && (
                    <span style={{ marginLeft: 'auto' }}>{course.lessonsCount} {course.lessonsCount === 1 ? 'lesson' : 'lessons'}</span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.85rem' }}>
                  <Link to={`/course/${course.id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                    View Course
                  </Link>
                  {hasRole(['INSTRUCTOR', 'ADMIN']) && (
                    <Link to={`/edit-course/${course.id}`} className="btn btn-ghost btn-sm">
                      Edit
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
