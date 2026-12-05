import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import FormField from '../components/FormField';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ROLE_HOME_ROUTES } from '../utils/formatters';
import { validateEmail, validateLoginPassword } from '../utils/validators';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(ROLE_HOME_ROUTES[user.role] || '/user', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const nextErrors = {
      email: validateEmail(email),
      password: validateLoginPassword(password),
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setSubmitting(true);
    try {
      const loggedInUser = await login({
        email: email.trim(),
        password,
      });
      showToast(`Welcome back, ${loggedInUser.name}!`, 'success');
      navigate(ROLE_HOME_ROUTES[loggedInUser.role] || '/user', {
        replace: true,
      });
    } catch (err) {
      setServerError(err.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrors({});
    setServerError('');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-brand">
            <Star size={24} fill="#f59e0b" stroke="#f59e0b" />
            <span>StoreRate</span>
          </div>
          <h2 className="auth-title">Sign in to your account</h2>
          <p className="auth-subtitle">
            Unified portal for Administrators, Users, and Store Owners
          </p>
        </div>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <FormField
            id="login-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: '' }));
            }}
            error={errors.email}
            placeholder="you@example.com"
            required
          />

          <FormField
            id="login-password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((p) => ({ ...p, password: '' }));
            }}
            error={errors.password}
            placeholder="Enter your password"
            required
          />

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-box">
          <div className="demo-box-title">
            <span>Demo Accounts (Quick Fill)</span>
          </div>
          <div className="demo-btn-group">
            <button
              type="button"
              className="demo-fill-btn"
              onClick={() => fillDemo('admin@example.com', 'Admin@123')}
            >
              Admin
            </button>
            <button
              type="button"
              className="demo-fill-btn"
              onClick={() => fillDemo('user@example.com', 'User@1234')}
            >
              Normal User
            </button>
            <button
              type="button"
              className="demo-fill-btn"
              onClick={() => fillDemo('owner@example.com', 'Owner@123')}
            >
              Store Owner
            </button>
          </div>
        </div>

        <div className="auth-footer">
          Don&apos;t have an account? <Link to="/signup">Create a User Account</Link>
        </div>
      </div>
    </div>
  );
}
