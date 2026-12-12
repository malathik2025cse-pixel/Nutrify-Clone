import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './Footer.css';

export default function Footer() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <h3 className="display-heading footer-title">Nutrify Kitchen &amp; Lab</h3>
            <p className="footer-desc">
              Precision daily nutrition tracking crafted around real Indian dishes, fresh fruits,
              and wholesome grains.
            </p>
            <div className="footer-status-pill">
              <span className="status-dot" />
              <span>Connected to Nutrify REST API</span>
            </div>
          </div>

          <div className="footer-col">
            <h4>Navigation</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to={isAuthenticated ? '/dashboard' : '/login'}>Dashboard</Link></li>
              <li><Link to={isAuthenticated ? '/foods' : '/login'}>Food Catalog</Link></li>
              <li><Link to={isAuthenticated ? '/tracker' : '/login'}>Daily Tracker</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Categories</h4>
            <ul>
              <li><Link to="/foods?category=Fruits">Fresh Fruits</Link></li>
              <li><Link to="/foods?category=Indian%20Dishes">Indian Dishes</Link></li>
              <li><Link to="/foods?category=Grains">Whole Grains</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Account</h4>
            <ul>
              {isAuthenticated ? (
                <>
                  <li><Link to="/profile">My Profile</Link></li>
                  {isAdmin && <li><Link to="/admin">Admin Studio</Link></li>}
                </>
              ) : (
                <>
                  <li><Link to="/login">Sign In</Link></li>
                  <li><Link to="/register">Create Account</Link></li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Nutrify. Mindful Diet &amp; Macro Tracking.</p>
          <p className="footer-note">Powered by React &amp; Existing Express/MongoDB Backend</p>
        </div>
      </div>
    </footer>
  );
}
