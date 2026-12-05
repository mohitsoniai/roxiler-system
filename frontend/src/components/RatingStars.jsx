import { Star } from 'lucide-react';

export default function RatingStars({ rating, totalRatings, showEmptyText = true }) {
  if (rating === null || rating === undefined) {
    return (
      <span className="badge badge-muted">
        {showEmptyText ? 'Not Rated' : '—'}
      </span>
    );
  }

  const numericRating = Number(rating);

  return (
    <div className="rating-stars">
      <div className="rating-stars-icons" aria-label={`Rating ${numericRating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(numericRating);
          return (
            <Star
              key={star}
              size={15}
              fill={filled ? '#f59e0b' : 'none'}
              stroke={filled ? '#f59e0b' : '#cbd5e1'}
            />
          );
        })}
      </div>
      <span className="rating-score">{numericRating.toFixed(1)}</span>
      {typeof totalRatings === 'number' && (
        <span className="rating-count">({totalRatings})</span>
      )}
    </div>
  );
}
