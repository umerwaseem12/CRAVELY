import { Star } from "lucide-react";

export default function StarRating({ value = 0, count, onChange, size = 14 }) {
  const rounded = Math.round(Number(value));

  if (!onChange) {
    return (
      <span className="star-rating" title={`${Number(value).toFixed(1)} out of 5`}>
        <Star size={size} fill="currentColor" />
        <strong>{Number(value).toFixed(1)}</strong>
        {count !== undefined ? <em>({count})</em> : null}
      </span>
    );
  }

  return (
    <div className="star-input" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={rounded === star}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          onClick={() => onChange(star)}
          className={star <= rounded ? "is-active" : ""}
        >
          <Star size={22} fill={star <= rounded ? "currentColor" : "none"} />
        </button>
      ))}
    </div>
  );
}
