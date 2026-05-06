import RatingStars from './RatingStars.jsx';
import Poster from './Poster.jsx';

export default function MovieItem({
  movie,
  onDelete,
  onEdit,
  onToggleWatched,
  onRate,
}) {
  const handleDelete = () => {
    if (confirm(`Удалить «${movie.title}»?`)) {
      onDelete(movie.id);
    }
  };

  return (
    <li className={`movie ${movie.watched ? 'movie--watched' : ''}`}>
      <Poster src={movie.poster} title={movie.title} size="sm" />

      <div className="movie__main">
        <div className="movie__header">
          <h3 className="movie__title">{movie.title}</h3>
          {movie.watched && <span className="badge badge--success">Просмотрено</span>}
        </div>

        <div className="movie__meta">
          <span className="chip">{movie.genre}</span>
          <RatingStars
            value={movie.rating}
            onChange={(r) => onRate(movie.id, r)}
          />
        </div>
      </div>

      <div className="movie__actions">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onToggleWatched(movie.id)}
          title={movie.watched ? 'Отметить как не просмотрено' : 'Отметить как просмотрено'}
        >
          {movie.watched ? '↺' : '✓'}
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onEdit(movie)}
          title="Редактировать"
        >
          ✎
        </button>
        <button
          type="button"
          className="icon-btn icon-btn--danger"
          onClick={handleDelete}
          title="Удалить"
        >
          🗑
        </button>
      </div>
    </li>
  );
}
