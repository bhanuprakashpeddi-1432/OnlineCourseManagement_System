import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

import Cover, { topic } from '../components/Cover';

const Courses = ({ home }) => {
  const { currentUser, hasRole } = useAuth();
  const [courses, setCourses] = useState([]);
  const [category, setCategory] = useState('All courses');
  const [sort, setSort] = useState('Most popular');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await (currentUser ? courseService.getAllCourses() : courseService.getPublicCourses());
        setCourses(res.data);

      } catch (err) {
        setError('Failed to load courses. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, [currentUser]);

  const popular = [...courses].sort((a, b) => b.enrollmentsCount - a.enrollmentsCount || a.id - b.id);
  const categories = ['All courses', ...new Set(popular.map(c => topic(c.title)))];
  const query = search.trim().toLowerCase();
  const filtered = popular.filter(c =>
    (category === 'All courses' || category === topic(c.title)) &&
    [c.title, c.description, topic(c.title), c.instructor?.firstName, c.instructor?.lastName]
      .join(' ').toLowerCase().includes(query)
  );
  if (sort === 'Newest') filtered.sort((a, b) => b.id - a.id);
  if (sort === 'Title A–Z') filtered.sort((a, b) => a.title.localeCompare(b.title));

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
      <section className={home ? 'banner' : 'catalog-search'}>
        {home && <><h1>Learn at<br />your pace.</h1>
          <p>Bite-sized, expert-led courses for real-world skills.</p></>}
        <form role="search" onSubmit={event => {
          event.preventDefault();
          document.getElementById('results').scrollIntoView();
        }}>
          <svg width="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="10" cy="10" r="8"/><path d="m16 16 6 6"/>
          </svg>
          <input type="search" aria-label="Search courses" placeholder="Search for courses, topics, or skills..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <button aria-label="Show results">→</button>
        </form>
      </section>
      <div id="results">
        {home ? <h2>Explore courses</h2> : <h1>Explore courses</h1>}
        <select aria-label="Sort courses" value={sort} onChange={e => setSort(e.target.value)}>
          {['Most popular','Newest','Title A–Z'].map(name =>
            <option key={name} value={name}>Sort by: {name}</option>)}
        </select>
      </div>
      <div className="topics">
        {categories.map(name => <button key={name} aria-pressed={name === category}
          onClick={() => setCategory(name)}>{name}</button>)}
      </div>
      {error && <div role="alert" className="alert alert--error">{error}</div>}
      {loading ? (
        <div className="loading">
          <div className="loading-ring" />
          <p style={{ color: 'var(--text-muted)' }}>Loading courses...</p>
        </div>
      ) : error && !courses.length ? null : filtered.length === 0 ? (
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
        <div className="shelf">
          {filtered.map((course) => {
            const isEnrolled = course.enrolled;
            return (
              <div key={course.id} className="card card--interactive course-card">
                <Cover title={course.title} />
                <div className="course-card-title">{course.title}</div>
                <div className="course-card-desc">{course.description}</div>

                <div className="course-card-footer">
                  <div className="avatar" style={{ width: '22px', height: '22px', fontSize: '0.6rem' }}>
                    {(course.instructor?.firstName || 'I')[0].toUpperCase()}
                  </div>
                  <span>{course.instructor ? `${course.instructor.firstName} ${course.instructor.lastName}` : 'Instructor'}</span>
                  {course.lessonsCount !== undefined && (
                    <span style={{ marginLeft: 'auto' }}>{course.lessonsCount} {course.lessonsCount === 1 ? 'lesson' : 'lessons'}</span>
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
