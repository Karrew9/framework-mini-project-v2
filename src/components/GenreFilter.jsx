export default function GenreFilter({ genres, selected, onChange }) {
  return (
    <div className="filter" role="group" aria-label="Фильтр по жанру">
      {genres.map((genre) => (
        <button
          key={genre}
          type="button"
          className={`filter__btn ${selected === genre ? 'filter__btn--active' : ''}`}
          onClick={() => onChange(genre)}
        >
          {genre}
        </button>
      ))}
    </div>
  );
}
