import { useEffect, useState } from 'react';
import Modal from './Modal';
import FormField from './FormField';
import * as adminService from '../services/adminService';
import {
  validateAddress,
  validateEmail,
  validateName,
} from '../utils/validators';
import { useToast } from '../hooks/useToast';

const INITIAL_FORM = {
  name: '',
  email: '',
  address: '',
  ownerId: '',
};

export default function AddStoreModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [owners, setOwners] = useState([]);
  const [loadingOwners, setLoadingOwners] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const fetchOwners = async () => {
      setLoadingOwners(true);
      try {
        const res = await adminService.listUsers({
          role: 'STORE_OWNER',
          limit: 100,
          sortBy: 'name',
          order: 'asc',
        });
        if (active) {
          setOwners(res.users || []);
        }
      } catch {
        if (active) {
          setOwners([]);
        }
      } finally {
        if (active) setLoadingOwners(false);
      }
    };
    fetchOwners();
    return () => {
      active = false;
    };
  }, [isOpen]);

  const resetAndClose = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setServerError('');
    onClose();
  };

  const validateAll = () => {
    const nextErrors = {
      name: validateName(form.name, 'Store Name'),
      email: validateEmail(form.email),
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
      const created = await adminService.createStore({
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        ownerId: form.ownerId ? Number(form.ownerId) : null,
      });
      showToast(`Store "${created.name}" created successfully.`, 'success');
      setForm(INITIAL_FORM);
      setErrors({});
      onSuccess?.(created);
      onClose();
    } catch (err) {
      setServerError(err.message || 'Failed to create store');
    } finally {
      setSubmitting(false);
    }
  };

  const ownerOptions = [
    {
      value: '',
      label: loadingOwners
        ? 'Loading store owners...'
        : 'Unassigned (Select Store Owner)',
    },
    ...owners.map((owner) => ({
      value: String(owner.id),
      label: `${owner.name} (${owner.email})`,
    })),
  ];

  return (
    <Modal isOpen={isOpen} title="Add New Store" onClose={resetAndClose}>
      {serverError && <div className="alert alert-error">{serverError}</div>}
      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <FormField
          id="admin-store-name"
          label="Store Name"
          value={form.name}
          onChange={handleChange('name')}
          error={errors.name}
          placeholder="Enter store name (20–60 characters)"
          maxLength={60}
          showCounter
          required
        />

        <FormField
          id="admin-store-email"
          label="Store Email"
          type="email"
          value={form.email}
          onChange={handleChange('email')}
          error={errors.email}
          placeholder="store@example.com"
          required
        />

        <FormField
          id="admin-store-owner"
          label="Store Owner"
          type="select"
          value={form.ownerId}
          onChange={handleChange('ownerId')}
          options={ownerOptions}
          hint="Only users with the STORE_OWNER role appear here."
          disabled={loadingOwners}
        />

        <FormField
          id="admin-store-address"
          label="Store Address"
          type="textarea"
          value={form.address}
          onChange={handleChange('address')}
          error={errors.address}
          placeholder="Enter store address (max 400 characters)"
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
            {submitting ? 'Creating...' : 'Create Store'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
