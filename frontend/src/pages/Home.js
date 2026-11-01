import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const STATS = [
  { value: '10K+', label: 'Active Students' },
  { value: '500+', label: 'Courses Available' },
  { value: '200+', label: 'Expert Instructors' },
  { value: '98%', label: 'Satisfaction Rate' },
];

const FEATURES = [
  {
    title: 'Expert-Led Courses',
    desc: 'Learn from industry professionals with real-world experience. Our curated courses cover cutting-edge topics designed to accelerate your career.',
    iconClass: 'feature-icon--terra',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
      </svg>
    ),
  },
  {
    title: 'Track Your Progress',
    desc: 'Stay motivated with detailed progress analytics. Mark lessons complete, track completion rates, and celebrate every milestone.',
    iconClass: 'feature-icon--sage',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
      </svg>
    ),
  },
  {
    title: 'Learn at Your Pace',
    desc: 'No deadlines, no pressure. Access course materials anytime, anywhere and learn at a pace that works for your schedule.',
    iconClass: 'feature-icon--navy',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
  },
  {
    title: 'Role-Based Access',
    desc: 'Distinct experiences for Students, Instructors, and Admins. Every user gets exactly the tools they need, nothing more.',
    iconClass: 'feature-icon--amber',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
      </svg>
    ),
  },
  {
    title: 'Responsive Design',
    desc: 'Seamlessly switch between desktop and mobile. Your learning journey is always right there in your pocket.',
    iconClass: 'feature-icon--terra',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>
      </svg>
    ),
  },
  {
    title: 'Certificates',
    desc: 'Earn verifiable certificates upon course completion to showcase your newly acquired skills to the world.',
    iconClass: 'feature-icon--sage',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>
      </svg>
    ),
  },
];

const Home = () => {
  const { currentUser } = useAuth();

  return (
    <div style={{ marginLeft: '-2rem', marginRight: '-2rem', marginTop: '-2.5rem' }}>
      {/* ── Hero Section ── */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-tag">
            <span className="hero-tag-dot" />
            Platform for purposeful learning
          </div>
          <h1 className="hero-heading">
            Learn Without<br />
            <span className="accent">Limits.</span>
          </h1>
          <p className="hero-body">
            Discover courses taught by world-class instructors.
            Build real skills, earn certificates, and unlock your potential — all in one place.
          </p>
          <div className="hero-cta">
            {currentUser ? (
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Start Learning Free
                </Link>
                <Link to="/courses" className="btn btn-outline btn-lg">
                  Browse Courses
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <div style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* ── Stats Row ── */}
        <div className="stats-row" style={{ marginBottom: '4.5rem' }}>
          {STATS.map((stat) => (
            <div key={stat.label} className="stat-card">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* ── Features ── */}
        <div className="page-header" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 className="page-title">
            Everything you need to <span className="accent">succeed</span>
          </h2>
          <p className="page-subtitle">
            A complete learning ecosystem designed with students, instructors, and admins in mind.
          </p>
        </div>

        <div className="features-grid" style={{ marginBottom: '4.5rem' }}>
          {FEATURES.map((f) => (
            <div key={f.title} className="feature-card">
              <div className={`feature-icon-wrap ${f.iconClass}`}>
                {f.icon}
              </div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* ── CTA Section ── */}
        {!currentUser && (
          <div className="cta-section">
            <h2 className="page-title" style={{ marginBottom: '0.75rem' }}>
              Ready to <span className="accent">start your journey?</span>
            </h2>
            <p className="page-subtitle" style={{ marginBottom: '1.75rem' }}>
              Join thousands of learners who are already building their future with LearnHub.
            </p>
            <Link to="/register" className="btn btn-primary btn-lg">
              Create Free Account
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
