import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Courses = () => {
  const { currentUser, hasRole } = useAuth();
  const [courses, setCourses] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await courseService.getAllCourses();
        setCourses(res.data);
        setFiltered(res.data);
      } catch (err) {
        setError('Failed to load courses. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(courses);
    } else {
      const q = search.toLowerCase();
      setFiltered(courses.filter(c =>
        c.title?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        `${c.instructor?.firstName || ''} ${c.instructor?.lastName || ''}`.toLowerCase().includes(q)
      ));
    }
  }, [search, courses]);

  const handleEnroll = async (courseId) => {
    if (!currentUser) return;
    setEnrolling(courseId);
    try {
      await courseService.enrollInCourse(courseId);
      setCourses(previous => previous.map(course =>
        course.id === courseId ? { ...course, enrolled: true } : course
      ));
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || 'Failed to enroll. You may already be enrolled.');
    } finally {
      setEnrolling(null);
    }
  };

  return (
    <div className="slide-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">
            Explore <span className="accent">Courses</span>
          </h1>
          <p className="page-subtitle">
            {filtered.length} course{filtered.length !== 1 ? 's' : ''} available
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="search-wrap">
            <span className="search-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </span>
            <input
              type="text"
              className="search-field"
              placeholder="Search courses, instructors..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {hasRole(['INSTRUCTOR', 'ADMIN']) && (
            <Link to="/create-course" className="btn btn-primary">
              Create Course
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="loading-ring" />
          <p style={{ color: 'var(--text-muted)' }}>Loading courses...</p>
        </div>
      ) : error ? (
        <div className="alert alert--error">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </div>
          <div className="empty-state-title">No courses found</div>
          <div className="empty-state-text">
            {search ? `No results for "${search}". Try a different search term.` : 'No courses available yet. Check back soon!'}
          </div>
          {search && (
            <button className="btn btn-outline" style={{ marginTop: '0.85rem' }} onClick={() => setSearch('')}>
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.15rem' }}>
          {filtered.map((course) => {
            const isEnrolled = course.enrolled;
            return (
              <div key={course.id} className="card card--interactive course-card">
                <div className={`course-card-label ${course.active ? 'course-card-label--active' : 'course-card-label--inactive'}`}>
                  {course.active ? 'Active' : 'Inactive'}
                </div>
                <div className="course-card-title">{course.title}</div>
                <div className="course-card-desc">{course.description}</div>

                <div className="course-card-footer">
                  <div className="avatar" style={{ width: '22px', height: '22px', fontSize: '0.6rem' }}>
                    {(course.instructor?.firstName || 'I')[0].toUpperCase()}
                  </div>
                  <span>{course.instructor ? `${course.instructor.firstName} ${course.instructor.lastName}` : 'Instructor'}</span>
                  {course.lessonsCount !== undefined && (
                    <span style={{ marginLeft: 'auto' }}>{course.lessonsCount} lessons</span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem' }}>
                  <Link
                    to={`/course/${course.id}`}
                    className="btn btn-outline btn-sm"
                    style={{ flex: 1 }}
                  >
                    View Details
                  </Link>
                  {hasRole(['STUDENT']) && (
                    <button
                      onClick={() => handleEnroll(course.id)}
                      disabled={isEnrolled || enrolling === course.id}
                      className={`btn btn-sm ${isEnrolled ? 'btn-success' : 'btn-primary'}`}
                      style={{
                        flex: 1,
                        opacity: enrolling === course.id ? 0.7 : 1,
                        cursor: isEnrolled ? 'default' : undefined,
                      }}
                    >
                      {isEnrolled ? 'Enrolled' : enrolling === course.id ? 'Enrolling...' : 'Enroll'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Courses;
