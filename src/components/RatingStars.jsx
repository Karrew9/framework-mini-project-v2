export default function RatingStars({ value, onChange, readOnly = false }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="rating" role={readOnly ? 'img' : 'radiogroup'} aria-label="Оценка">
      {stars.map((n) => (
        <button
          key={n}
          type="button"
          className={`rating__star ${n <= value ? 'rating__star--active' : ''}`}
          onClick={() => !readOnly && onChange?.(n)}
          aria-label={`${n} из 5`}
          disabled={readOnly}
        >
          ★
        </button>
      ))}
    </div>
  );
}
