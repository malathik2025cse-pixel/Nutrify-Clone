import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import grainBowl from '../assets/images/grain-bowl.jpg';
import './AuthPages.css';

export default function RegisterPage() {
  const { isAuthenticated, isAdmin, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    Age: '',
    email: '',
    password: '',
    height: '',
    weight: '',
    role: 'user',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  }

  const updateField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  // Strict client validation aligned with backend Mongoose userSchema
  const validate = () => {
    const errors = {};
    if (!formData.name.trim() || formData.name.trim().length < 3) {
      errors.name = 'Name must be at least 3 characters.';
    }
    const ageNum = Number(formData.Age);
    if (!formData.Age || Number.isNaN(ageNum) || ageNum < 16) {
      errors.Age = 'Age must be at least 16.';
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Valid email address is required.';
    }
    if (!formData.password || formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    const heightNum = Number(formData.height);
    if (!formData.height || Number.isNaN(heightNum) || heightNum <= 0) {
      errors.height = 'Enter a valid height (e.g. 170 cm).';
    }
    const weightNum = Number(formData.weight);
    if (!formData.weight || Number.isNaN(weightNum) || weightNum <= 0) {
      errors.weight = 'Enter a valid weight (e.g. 68 kg).';
    }
    if (!['user', 'admin'].includes(formData.role)) {
      errors.role = 'Select a valid role.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setLoading(true);
    try {
      await register(formData);
      showToast('Account created! Please sign in with your credentials.', 'success');
      navigate('/login');
    } catch (err) {
      setServerError(err.message || 'Unable to register account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="container auth-container">
        <div className="auth-card auth-card-wide surface-card">
          <div className="auth-visual-panel" style={{ backgroundImage: `url(${grainBowl})` }}>
            <div className="auth-visual-overlay">
              <span className="section-kicker">Begin Your Journey</span>
              <h2 className="display-heading">Crafted Nutrition Profile</h2>
              <p>
                Register with your body metrics to track daily meals, explore balanced dishes, and
                stay aligned with your wellness targets.
              </p>
            </div>
          </div>

          <div className="auth-form-panel">
            <div className="auth-header">
              <span className="section-kicker">New Member</span>
              <h1 className="display-heading">Create Account</h1>
              <p>All fields below are required by your Nutrify profile.</p>
            </div>

            {serverError && <div className="alert alert-error">{serverError}</div>}

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              <div className="auth-two-col">
                <div className="form-group">
                  <label htmlFor="reg-name" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    className={`form-control ${fieldErrors.name ? 'has-error' : ''}`}
                    placeholder="Minimum 3 characters"
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                  />
                  {fieldErrors.name && <span className="form-error">{fieldErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="reg-age" className="form-label">
                    Age (16+)
                  </label>
                  <input
                    id="reg-age"
                    type="number"
                    min="16"
                    className={`form-control ${fieldErrors.Age ? 'has-error' : ''}`}
                    placeholder="e.g. 26"
                    value={formData.Age}
                    onChange={(e) => updateField('Age', e.target.value)}
                  />
                  {fieldErrors.Age && <span className="form-error">{fieldErrors.Age}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-email" className="form-label">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className={`form-control ${fieldErrors.email ? 'has-error' : ''}`}
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  autoComplete="email"
                />
                {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-password" className="form-label">
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  className={`form-control ${fieldErrors.password ? 'has-error' : ''}`}
                  placeholder="Minimum 8 characters"
                  value={formData.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  autoComplete="new-password"
                />
                {fieldErrors.password && <span className="form-error">{fieldErrors.password}</span>}
              </div>

              <div className="auth-three-col">
                <div className="form-group">
                  <label htmlFor="reg-height" className="form-label">
                    Height (cm)
                  </label>
                  <input
                    id="reg-height"
                    type="number"
                    min="1"
                    step="0.1"
                    className={`form-control ${fieldErrors.height ? 'has-error' : ''}`}
                    placeholder="172"
                    value={formData.height}
                    onChange={(e) => updateField('height', e.target.value)}
                  />
                  {fieldErrors.height && <span className="form-error">{fieldErrors.height}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="reg-weight" className="form-label">
                    Weight (kg)
                  </label>
                  <input
                    id="reg-weight"
                    type="number"
                    min="1"
                    step="0.1"
                    className={`form-control ${fieldErrors.weight ? 'has-error' : ''}`}
                    placeholder="68"
                    value={formData.weight}
                    onChange={(e) => updateField('weight', e.target.value)}
                  />
                  {fieldErrors.weight && <span className="form-error">{fieldErrors.weight}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="reg-role" className="form-label">
                    Account Role
                  </label>
                  <select
                    id="reg-role"
                    className={`form-control ${fieldErrors.role ? 'has-error' : ''}`}
                    value={formData.role}
                    onChange={(e) => updateField('role', e.target.value)}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                  {fieldErrors.role && <span className="form-error">{fieldErrors.role}</span>}
                </div>
              </div>

              <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className="auth-switch-text">
              Already registered? <Link to="/login">Sign in here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
