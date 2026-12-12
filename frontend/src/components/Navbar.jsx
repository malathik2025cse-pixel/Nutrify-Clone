import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import './Navbar.css';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    showToast('You have been signed out.', 'info');
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-navbar">
      <div className="container navbar-inner">
        {/* Left brand wordmark (matches reference top-left label) */}
        <Link to="/" className="navbar-brand-text" onClick={closeMenu}>
          Nutrify
        </Link>

        {/* Centered gold emblem crest (signature visual anchor from reference) */}
        <Link to="/" className="navbar-crest" aria-label="Nutrify Home" onClick={closeMenu}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3c4.5 2 7 5.5 7 9.5a7 7 0 0 1-14 0C5 8.5 7.5 5 12 3z" />
            <path d="M12 8v10" />
            <path d="M9 12l3 2.5 3-2.5" />
          </svg>
          <span className="crest-label">NUTRIFY</span>
        </Link>

        {/* Desktop Navigation + Gold Account Circle */}
        <div className="navbar-right">
          <nav className={`navbar-links ${menuOpen ? 'is-open' : ''}`} aria-label="Primary Navigation">
            <NavLink to="/" end className="nav-link" onClick={closeMenu}>
              Home
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to="/dashboard" className="nav-link" onClick={closeMenu}>
                  Dashboard
                </NavLink>
                <NavLink to="/foods" className="nav-link" onClick={closeMenu}>
                  Foods
                </NavLink>
                <NavLink to="/tracker" className="nav-link" onClick={closeMenu}>
                  Tracker
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" className="nav-link nav-link-admin" onClick={closeMenu}>
                    Admin
                  </NavLink>
                )}
                <button type="button" className="nav-link nav-logout-mobile" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="nav-link" onClick={closeMenu}>
                  Login
                </NavLink>
                <NavLink to="/register" className="nav-link" onClick={closeMenu}>
                  Register
                </NavLink>
              </>
            )}
          </nav>

          {isAuthenticated ? (
            <div className="navbar-account-group">
              <Link
                to="/profile"
                className="navbar-avatar-btn"
                title={user?.email || 'Account Profile'}
                aria-label="User Profile"
              >
                <span className="avatar-initial">
                  {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                </span>
              </Link>
              <button
                type="button"
                className="navbar-logout-btn"
                onClick={handleLogout}
                title="Sign out"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="navbar-avatar-btn"
              title="Sign In"
              aria-label="Sign In"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </Link>
          )}

          <button
            type="button"
            className="navbar-hamburger"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
