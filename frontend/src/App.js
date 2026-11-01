import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import LessonDetail from './pages/LessonDetail';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import CreateCourse from './pages/CreateCourse';
import EditCourse from './pages/EditCourse';
import CreateLesson from './pages/CreateLesson';
import EditLesson from './pages/EditLesson';

// Scroll to top on every route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const NotFound = () => (
  <div className="empty-state">
    <div className="empty-state-icon">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    </div>
    <div className="empty-state-title">Page not found</div>
    <div className="empty-state-text">The page you requested does not exist.</div>
  </div>
);

function AppRoutes() {
  return (
    <AuthProvider>
      <div className="App">
        <ScrollToTop />
        <Navigation />
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/courses" element={<Courses />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />

            <Route path="/course/:id" element={
              <ProtectedRoute>
                <CourseDetail />
              </ProtectedRoute>
            } />

            <Route path="/lesson/:id" element={
              <ProtectedRoute>
                <LessonDetail />
              </ProtectedRoute>
            } />

            <Route path="/create-course" element={
              <ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']}>
                <CreateCourse />
              </ProtectedRoute>
            } />

            <Route path="/edit-course/:id" element={
              <ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']}>
                <EditCourse />
              </ProtectedRoute>
            } />

            <Route path="/course/:courseId/create-lesson" element={
              <ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']}>
                <CreateLesson />
              </ProtectedRoute>
            } />

            <Route path="/edit-lesson/:id" element={
              <ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']}>
                <EditLesson />
              </ProtectedRoute>
            } />

            <Route path="/admin" element={
              <ProtectedRoute roles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>

        <footer className="site-footer">
          <div className="footer-inner">
            <span className="footer-brand">LearnHub</span>
            <span className="footer-copy">&copy; 2025 Online Course Management System. All rights reserved.</span>
          </div>
        </footer>
      </div>
    </AuthProvider>
  );
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
