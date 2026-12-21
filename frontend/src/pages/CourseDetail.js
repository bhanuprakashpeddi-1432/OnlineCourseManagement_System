import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { courseService, lessonService, adminService } from '../services/api';

const CourseDetail = () => {
  const { id } = useParams();
  const { currentUser, hasRole } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [showStudents, setShowStudents] = useState(false);
  const [instructors, setInstructors] = useState([]);
  const [selectedInstructor, setSelectedInstructor] = useState('');

  const fetchCourseDetails = useCallback(async () => {
    try {
      const [courseResponse, lessonsResponse] = await Promise.all([
        courseService.getCourseById(id),
        lessonService.getLessonsByCourse(id)
      ]);
      
      setCourse(courseResponse.data);
      // Ensure lessons is always an array
      const lessonsData = Array.isArray(lessonsResponse.data) ? lessonsResponse.data : [];
      setLessons(lessonsData);
      setError(''); // Clear any previous errors
    } catch (error) {
      console.error('Failed to fetch course details:', error);
      setError('Failed to fetch course details. Please try again later.');
      setCourse(null);
      setLessons([]);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCourseDetails();
  }, [fetchCourseDetails]);

  const handleEnroll = async () => {
    setActionLoading(true);
    setActionError('');
    try {
      await courseService.enrollInCourse(id);
      setCourse(previous => ({ ...previous, enrolled: true }));
      await fetchCourseDetails();
    } catch (error) {
      setActionError(error.response?.data?.message || error.response?.data || 'Failed to enroll in course');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnenroll = async () => {
    if (window.confirm('Are you sure you want to unenroll from this course?')) {
      setActionLoading(true);
      setActionError('');
      try {
        await courseService.unenrollFromCourse(id);
        setCourse(previous => ({ ...previous, enrolled: false }));
        navigate('/dashboard');
      } catch (error) {
        setActionError(error.response?.data?.message || error.response?.data || 'Failed to unenroll from course');
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleDeleteCourse = async () => {
    if (window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      try {
        await courseService.deleteCourse(id);
        navigate('/dashboard');
      } catch (error) {
        console.error('Failed to delete course:', error);
        setActionError(error.response?.data?.message || error.message || 'Failed to delete course');
      }
    }
  };

  const handleDeleteLesson = async (lessonId, lessonTitle) => {
    if (window.confirm(`Are you sure you want to delete the lesson "${lessonTitle}"? This action cannot be undone.`)) {
      try {
        await lessonService.deleteLesson(lessonId);
        // Refresh the course details to update the lessons list
        fetchCourseDetails();
      } catch (error) {
        console.error('Failed to delete lesson:', error);
        setActionError(error.response?.data?.message || error.message || 'Failed to delete lesson');
      }
    }
  };

  const handleShowStudents = async () => {
    if (showStudents) {
      setShowStudents(false);
      return;
    }
    setStudentsLoading(true);
    setActionError('');
    try {
      const response = await courseService.getCourseStudents(id);
      setStudents(response.data);
      setShowStudents(true);
    } catch (error) {
      setActionError(error.response?.data?.message || 'Failed to load enrolled students');
    } finally {
      setStudentsLoading(false);
    }
  };

  const handleAssignInstructor = async (event) => {
    const instructorId = event.target.value;
    setSelectedInstructor(instructorId);
    if (!instructorId) return;
    try {
      const response = await courseService.assignInstructor(id, Number(instructorId));
      setCourse(response.data);
    } catch (error) {
      setActionError(error.response?.data?.message || 'Failed to assign instructor');
    }
  };

  useEffect(() => {
    if (currentUser?.role === 'ADMIN') {
      adminService.getInstructors()
        .then(response => setInstructors(response.data))
        .catch(error => setActionError(error.response?.data?.message || 'Failed to load instructors'));
    }
  }, [currentUser?.role]);

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-ring" />
        <p style={{ color: 'var(--text-muted)' }}>Loading course details...</p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="alert alert--error">{error || 'Course not found'}</div>
    );
  }

  const isInstructor = hasRole(['INSTRUCTOR', 'ADMIN']) && 
    (course.instructor.id === currentUser.id || hasRole(['ADMIN']));

  return (
    <div className="slide-in syllabus">
      {actionError && <div className="alert alert--error" style={{ marginBottom: '1.25rem' }}>{actionError}</div>}

      {/* Course Header */}
      <div className="course-detail-header" style={{ marginBottom: '2rem' }}>
        <div style={{ flex: 1 }}>
          <h1 className="page-title" style={{ marginBottom: '0.6rem' }}>{course.title}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '0.85rem' }}>
            {course.description}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className="course-info-label">Instructor</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <div className="avatar" style={{ width: '24px', height: '24px', fontSize: '0.6rem' }}>
                {course.instructor.firstName?.[0] || 'I'}
              </div>
              <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>
                {course.instructor.firstName} {course.instructor.lastName}
              </span>
            </div>
          </div>
        </div>

        <div className="course-detail-actions">
          {hasRole(['ADMIN']) && (
            <select
              className="form-input"
              value={selectedInstructor || course.instructor.id}
              onChange={handleAssignInstructor}
              aria-label="Assign instructor"
            >
              <option value="">Assign instructor</option>
              {instructors.map(instructor => (
                <option key={instructor.id} value={instructor.id}>
                  {instructor.firstName} {instructor.lastName}
                </option>
              ))}
            </select>
          )}
          {isInstructor && (
            <>
              <Link to={`/edit-course/${course.id}`} className="btn btn-outline btn-sm">Edit Course</Link>
              <Link to={`/course/${course.id}/create-lesson`} className="btn btn-success btn-sm">Add Lesson</Link>
              <button onClick={handleDeleteCourse} className="btn btn-danger btn-sm">Delete Course</button>
            </>
          )}
          
          {hasRole(['STUDENT']) && !isInstructor && (
            <>
              {course.enrolled ? (
                <button onClick={handleUnenroll} className="btn btn-danger btn-sm" disabled={actionLoading}>
                  {actionLoading ? 'Updating...' : 'Unenroll'}
                </button>
              ) : (
                <button onClick={handleEnroll} className="btn btn-primary" disabled={actionLoading}>
                  {actionLoading ? 'Enrolling...' : 'Enroll in Course'}
                </button>
              )}
            </>
          )}
        </div>

        {hasRole(['INSTRUCTOR', 'ADMIN']) && (
          <div className="card" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="section-heading" style={{ fontSize: '1rem' }}>Enrolled Students</h3>
              <button onClick={handleShowStudents} className="btn btn-outline btn-sm" disabled={studentsLoading}>
                {studentsLoading ? 'Loading...' : showStudents ? 'Hide Students' : 'View Students'}
              </button>
            </div>
            {showStudents && (
              students.length === 0
                ? <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>No students are enrolled yet.</p>
                : <ul style={{ margin: '1rem 0 0', paddingLeft: '1.25rem' }}>
                  {students.map(student => (
                    <li key={student.id}>{student.firstName} {student.lastName} ({student.email})</li>
                  ))}
                </ul>
            )}
          </div>
        )}
      </div>

      {/* Lessons Section */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{
          padding: '1.15rem 1.5rem',
          borderBottom: '1px solid var(--border-light)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'var(--sand)',
        }}>
          <h3 className="section-heading" style={{ fontSize: '1rem' }}>Course Lessons</h3>
          {isInstructor && (
            <Link to={`/course/${course.id}/create-lesson`} className="btn btn-primary btn-sm">
              Add New Lesson
            </Link>
          )}
        </div>

        <div style={{ padding: '1.25rem' }}>
          {!Array.isArray(lessons) || lessons.length === 0 ? (
            <div className="alert alert--info">
              No lessons available in this course yet.
              {isInstructor && (
                <>{' '}
                  <Link to={`/course/${course.id}/create-lesson`} style={{ color: 'var(--terracotta)', fontWeight: 600 }}>
                    Add the first lesson
                  </Link>
                </>
              )}
            </div>
          ) : (
            <div>
              {lessons.map((lesson, index) => (
                <div key={lesson.id} className="lesson-row" style={{ cursor: 'default' }}>
                  <div className="lesson-number">{lesson.order || index + 1}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.15rem' }}>
                      {lesson.title}
                    </div>
                    {lesson.content && (
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                        {lesson.content.substring(0, 100)}{lesson.content.length > 100 ? '...' : ''}
                      </p>
                    )}
                    {lesson.videoUrl && (
                      <span style={{ fontSize: '0.78rem', color: 'var(--terracotta)', fontWeight: 500 }}>Video content available</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                    {hasRole(['STUDENT']) && !course.enrolled
                      ? <span className="role-chip">Locked</span>
                      : <Link to={`/lesson/${lesson.id}`} className="btn btn-outline btn-sm">View</Link>}
                    {isInstructor && (
                      <>
                        <Link to={`/edit-lesson/${lesson.id}`} className="btn btn-ghost btn-sm">Edit</Link>
                        <button onClick={() => handleDeleteLesson(lesson.id, lesson.title)} className="btn btn-danger btn-sm">Delete</button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
