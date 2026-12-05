import { useState } from 'react';
import Modal from './Modal';
import FormField from './FormField';
import * as adminService from '../services/adminService';
import {
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validators';
import { useToast } from '../hooks/useToast';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  address: '',
  role: 'USER',
};

export default function AddUserModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const resetAndClose = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setServerError('');
    onClose();
  };

  const validateAll = () => {
    const nextErrors = {
      name: validateName(form.name, 'Full Name'),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      address: validateAddress(form.address),
    };
    setErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validateAll()) return;

    setSubmitting(true);
    try {
      const created = await adminService.createUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        address: form.address.trim(),
        role: form.role,
      });
      showToast(`User "${created.name}" created successfully.`, 'success');
      setForm(INITIAL_FORM);
      setErrors({});
      onSuccess?.(created);
      onClose();
    } catch (err) {
      setServerError(err.message || 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} title="Add New User" onClose={resetAndClose}>
      {serverError && <div className="alert alert-error">{serverError}</div>}
      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <FormField
          id="admin-user-name"
          label="Full Name"
          value={form.name}
          onChange={handleChange('name')}
          error={errors.name}
          placeholder="Enter full name (20–60 characters)"
          maxLength={60}
          showCounter
          required
        />

        <FormField
          id="admin-user-email"
          label="Email Address"
          type="email"
          value={form.email}
          onChange={handleChange('email')}
          error={errors.email}
          placeholder="user@example.com"
          required
        />

        <FormField
          id="admin-user-password"
          label="Password"
          type="password"
          value={form.password}
          onChange={handleChange('password')}
          error={errors.password}
          placeholder="8–16 chars, 1 uppercase, 1 special char"
          hint="Example: Mohit@123"
          required
        />

        <FormField
          id="admin-user-role"
          label="Role"
          type="select"
          value={form.role}
          onChange={handleChange('role')}
          options={[
            { value: 'USER', label: 'Normal User (USER)' },
            { value: 'STORE_OWNER', label: 'Store Owner (STORE_OWNER)' },
            { value: 'ADMIN', label: 'Administrator (ADMIN)' },
          ]}
          required
        />

        <FormField
          id="admin-user-address"
          label="Address"
          type="textarea"
          value={form.address}
          onChange={handleChange('address')}
          error={errors.address}
          placeholder="Enter full address (max 400 characters)"
          maxLength={400}
          showCounter
          required
        />

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={resetAndClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create User'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
