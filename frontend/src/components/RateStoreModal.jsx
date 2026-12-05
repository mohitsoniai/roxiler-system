import { useEffect, useState } from 'react';
import Modal from './Modal';
import RatingInput from './RatingInput';
import * as storeService from '../services/storeService';
import { validateRating } from '../utils/validators';
import { useToast } from '../hooks/useToast';

export default function RateStoreModal({ store, onClose, onRated }) {
  const isEditing = Boolean(store?.myRating);
  const [selectedRating, setSelectedRating] = useState(
    store?.myRating?.rating || 0
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    setSelectedRating(store?.myRating?.rating || 0);
    setError('');
  }, [store]);

  if (!store) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validateRating(selectedRating);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      let result;
      if (isEditing) {
        result = await storeService.updateRating(store.myRating.id, {
          rating: selectedRating,
        });
        showToast('Your rating was updated.', 'success');
      } else {
        result = await storeService.submitRating({
          storeId: store.id,
          rating: selectedRating,
        });
        showToast('Thank you! Your rating was submitted.', 'success');
      }
      onRated?.(store.id, result);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save rating');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(store)}
      title={isEditing ? 'Update Store Rating' : 'Rate Store'}
      onClose={onClose}
    >
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{store.name}</div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          {store.address}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <RatingInput
          value={selectedRating}
          onChange={(val) => {
            setSelectedRating(val);
            setError('');
          }}
          error={error}
        />

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Saving...'
              : isEditing
              ? 'Update Rating'
              : 'Submit Rating'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
