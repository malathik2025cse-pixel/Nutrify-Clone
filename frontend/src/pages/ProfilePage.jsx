import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getMyTracksByUserId } from '../services/trackService';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [trackCount, setTrackCount] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadSummary() {
      if (!user?.id) return;
      try {
        const logs = await getMyTracksByUserId(user.id);
        if (active) setTrackCount(logs.length);
      } catch {
        if (active) setTrackCount(0);
      }
    }
    loadSummary();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully.', 'info');
    navigate('/login');
  };

  const bmi =
    user?.height && user?.weight
      ? (user.weight / ((user.height / 100) * (user.height / 100))).toFixed(1)
      : null;

  return (
    <div className="profile-page">
      <div className="page-header">
        <div className="container page-header-inner">
          <div>
            <span className="section-kicker">Account Overview</span>
            <h1 className="page-title">Member Profile</h1>
            <p className="page-subtitle">
              Inspect your active JWT session details and tracking activity.
            </p>
          </div>
          <button type="button" className="btn btn-outline-gold btn-sm" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </div>

      <div className="container profile-grid">
        <div className="surface-card profile-card">
          <div className="profile-identity">
            <div className="profile-avatar-lg">
              {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="display-heading">{user?.name || 'Nutrify Member'}</h2>
              <p className="profile-email">{user?.email}</p>
              <span className={`badge ${isAdmin ? 'badge-orange' : 'badge-gold'}`}>
                Role: {user?.role}
              </span>
            </div>
          </div>

          <div className="profile-details-list">
            <div className="profile-detail-row">
              <span>User ID</span>
              <code>{user?.id}</code>
            </div>
            <div className="profile-detail-row">
              <span>Total Tracked Meals</span>
              <strong>{trackCount === null ? 'Loading...' : trackCount}</strong>
            </div>
            {user?.Age && (
              <div className="profile-detail-row">
                <span>Age (from registration)</span>
                <strong>{user.Age} yrs</strong>
              </div>
            )}
            {user?.height && (
              <div className="profile-detail-row">
                <span>Height (from registration)</span>
                <strong>{user.height} cm</strong>
              </div>
            )}
            {user?.weight && (
              <div className="profile-detail-row">
                <span>Weight (from registration)</span>
                <strong>{user.weight} kg</strong>
              </div>
            )}
            {bmi && (
              <div className="profile-detail-row">
                <span>Estimated BMI</span>
                <strong>{bmi}</strong>
              </div>
            )}
          </div>
        </div>

        <div className="surface-card profile-actions-card">
          <span className="section-kicker">Quick Navigation</span>
          <h3 className="display-heading">Workspace Shortcuts</h3>
          <div className="profile-links-stack">
            <Link to="/dashboard" className="btn btn-primary">
              Go to Dashboard
            </Link>
            <Link to="/tracker" className="btn btn-outline-gold">
              Open Food Tracker
            </Link>
            <Link to="/foods" className="btn btn-ghost">
              Browse Food Catalog
            </Link>
            {isAdmin && (
              <Link to="/admin" className="btn btn-outline-gold">
                Open Admin Studio
              </Link>
            )}
          </div>

          <p className="profile-api-note">
            Note: Your backend authenticates via JWT payload (<code>id</code>, <code>email</code>,{' '}
            <code>role</code>) and does not expose a <code>GET /api/users/me</code> or profile-update
            endpoint. Metrics entered during registration on this device are cached locally for
            convenience.
          </p>
        </div>
      </div>
    </div>
  );
}
