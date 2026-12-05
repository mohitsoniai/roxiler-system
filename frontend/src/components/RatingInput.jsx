import { Star } from 'lucide-react';

const LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export default function RatingInput({ value, onChange, error }) {
  return (
    <div className="rating-input-wrap">
      <div className="rating-buttons" role="radiogroup" aria-label="Store Rating">
        {[1, 2, 3, 4, 5].map((score) => {
          const isSelected = Number(value) === score;
          return (
            <button
              key={score}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`rating-choice-btn${isSelected ? ' selected' : ''}`}
              onClick={() => onChange(score)}
            >
              <Star
                size={16}
                fill={isSelected ? '#f59e0b' : 'none'}
                stroke={isSelected ? '#f59e0b' : '#64748b'}
              />
              <span>{score}</span>
            </button>
          );
        })}
      </div>
      {value ? (
        <span className="form-hint">
          Selected: <strong>{value} / 5</strong> ({LABELS[value]})
        </span>
      ) : (
        <span className="form-hint">Choose a rating from 1 to 5</span>
      )}
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
