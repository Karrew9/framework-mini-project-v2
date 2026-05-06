import { useState } from 'react';
import { useLibrary } from '../context/LibraryContext.jsx';
import MovieForm from '../components/MovieForm.jsx';
import MovieList from '../components/MovieList.jsx';
import SearchBar from '../components/SearchBar.jsx';
import GenreFilter from '../components/GenreFilter.jsx';
import EmptyState from '../components/EmptyState.jsx';

const ALL_GENRES = ['Все', 'Драма', 'Комедия', 'Боевик', 'Фантастика', 'Ужасы', 'Аниме'];

export default function Library() {
  const {
    movies,
    addMovie,
    updateMovie,
    deleteMovie,
    toggleWatched,
    rateMovie,
  } = useLibrary();

  const [editingMovie, setEditingMovie] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Все');

  const handleSubmit = (movie) => {
    if (editingMovie) {
      updateMovie(movie);
      setEditingMovie(null);
    } else {
      addMovie(movie);
    }
  };

  const handleDelete = (id) => {
    deleteMovie(id);
    if (editingMovie?.id === id) setEditingMovie(null);
  };

  const filtered = movies.filter((m) => {
    const matchesGenre = selectedGenre === 'Все' || m.genre === selectedGenre;
    const matchesQuery = m.title
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesGenre && matchesQuery;
  });

  return (
    <section className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Моя библиотека</h1>
          <p className="page__subtitle">
            Всего: <strong>{movies.length}</strong> • Найдено:{' '}
            <strong>{filtered.length}</strong>
          </p>
        </div>
      </div>

      <MovieForm
        onSubmit={handleSubmit}
        onCancel={() => setEditingMovie(null)}
        editingMovie={editingMovie}
        genres={ALL_GENRES.filter((g) => g !== 'Все')}
      />

      <div className="toolbar">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Поиск по названию..."
        />
        <GenreFilter
          genres={ALL_GENRES}
          selected={selectedGenre}
          onChange={setSelectedGenre}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={movies.length === 0 ? '🎞️' : '🔎'}
          title={movies.length === 0 ? 'Библиотека пуста' : 'Ничего не найдено'}
          text={
            movies.length === 0
              ? 'Добавь свой первый фильм через форму выше или найди в разделе «Поиск».'
              : 'Попробуй изменить условия поиска.'
          }
        />
      ) : (
        <MovieList
          movies={filtered}
          onDelete={handleDelete}
          onEdit={setEditingMovie}
          onToggleWatched={toggleWatched}
          onRate={rateMovie}
        />
      )}
    </section>
  );
}
