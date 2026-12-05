import { useState } from 'react';
import FormField from '../components/FormField';
import * as authService from '../services/authService';
import { useToast } from '../hooks/useToast';
import { validatePassword } from '../utils/validators';

export default function ChangePasswordPage() {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateAll = () => {
    const nextErrors = {
      currentPassword: form.currentPassword ? '' : 'Current password is required',
      newPassword: validatePassword(form.newPassword, 'New password'),
      confirmPassword:
        form.confirmPassword !== form.newPassword
          ? 'Passwords do not match'
          : '',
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
      await authService.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      showToast('Password updated successfully!', 'success');
      setForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (err) {
      setServerError(err.message || 'Failed to update password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '520px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">Change Password</h2>
          <p className="page-subtitle">
            Update your account password securely.
          </p>
        </div>
      </div>

      <div className="card">
        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <FormField
            id="current-password"
            label="Current Password"
            type="password"
            value={form.currentPassword}
            onChange={handleChange('currentPassword')}
            error={errors.currentPassword}
            placeholder="Enter current password"
            required
          />

          <FormField
            id="new-password"
            label="New Password"
            type="password"
            value={form.newPassword}
            onChange={handleChange('newPassword')}
            error={errors.newPassword}
            placeholder="8–16 chars, 1 uppercase, 1 special char"
            hint="Must be 8–16 characters with at least one uppercase letter and one special character."
            required
          />

          <FormField
            id="confirm-password"
            label="Confirm New Password"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange('confirmPassword')}
            error={errors.confirmPassword}
            placeholder="Re-enter new password"
            required
          />

          <div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
