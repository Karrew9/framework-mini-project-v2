import MovieItem from './MovieItem.jsx';

export default function MovieList({
  movies,
  onDelete,
  onEdit,
  onToggleWatched,
  onRate,
}) {
  return (
    <ul className="movie-list">
      {movies.map((movie) => (
        <MovieItem
          key={movie.id}
          movie={movie}
          onDelete={onDelete}
          onEdit={onEdit}
          onToggleWatched={onToggleWatched}
          onRate={onRate}
        />
      ))}
    </ul>
  );
}
