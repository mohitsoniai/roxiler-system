import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import FormField from '../components/FormField';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ROLE_HOME_ROUTES } from '../utils/formatters';
import {
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validators';

export default function SignupPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register, isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(ROLE_HOME_ROUTES[user.role] || '/user', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateAll = () => {
    const nextErrors = {
      name: validateName(form.name, 'Full Name'),
      email: validateEmail(form.email),
      address: validateAddress(form.address),
      password: validatePassword(form.password),
    };
    setErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validateAll()) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        password: form.password,
      });
      showToast('Account created successfully!', 'success');
      navigate('/user', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-brand">
            <Star size={24} fill="#f59e0b" stroke="#f59e0b" />
            <span>StoreRate</span>
          </div>
          <h2 className="auth-title">Create your account</h2>
          <p className="auth-subtitle">
            Register as a Normal User to browse and rate stores
          </p>
        </div>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <FormField
            id="signup-name"
            label="Full Name"
            value={form.name}
            onChange={handleChange('name')}
            error={errors.name}
            placeholder="Minimum 20 characters, maximum 60"
            maxLength={60}
            showCounter
            required
          />

          <FormField
            id="signup-email"
            label="Email Address"
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            error={errors.email}
            placeholder="you@example.com"
            required
          />

          <FormField
            id="signup-address"
            label="Address"
            type="textarea"
            value={form.address}
            onChange={handleChange('address')}
            error={errors.address}
            placeholder="Your address (maximum 400 characters)"
            maxLength={400}
            showCounter
            required
          />

          <FormField
            id="signup-password"
            label="Password"
            type="password"
            value={form.password}
            onChange={handleChange('password')}
            error={errors.password}
            placeholder="8–16 chars, 1 uppercase, 1 special char"
            hint="Example: Mohit@123"
            required
          />

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
