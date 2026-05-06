import { createContext, useContext, useEffect, useState } from 'react';

const LibraryContext = createContext(null);
const STORAGE_KEY = 'mlv2_library';

const seedMovies = [
  {
    id: 'seed-1',
    title: 'Интерстеллар',
    genre: 'Фантастика',
    rating: 5,
    watched: true,
    poster: null,
  },
  {
    id: 'seed-2',
    title: 'Зелёная миля',
    genre: 'Драма',
    rating: 5,
    watched: false,
    poster: null,
  },
];

export function LibraryProvider({ children }) {
  const [movies, setMovies] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      /* ignore */
    }
    return seedMovies;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
  }, [movies]);

  const addMovie = (movie) => {
    const newMovie = {
      ...movie,
      id: movie.id ?? `m-${Date.now()}`,
      watched: movie.watched ?? false,
    };
    setMovies((prev) => [newMovie, ...prev]);
  };

  const updateMovie = (updated) => {
    setMovies((prev) =>
      prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m)),
    );
  };

  const deleteMovie = (id) => {
    setMovies((prev) => prev.filter((m) => m.id !== id));
  };

  const toggleWatched = (id) => {
    setMovies((prev) =>
      prev.map((m) => (m.id === id ? { ...m, watched: !m.watched } : m)),
    );
  };

  const rateMovie = (id, rating) => {
    setMovies((prev) =>
      prev.map((m) => (m.id === id ? { ...m, rating } : m)),
    );
  };

  const isInLibrary = (id) => movies.some((m) => m.id === id);

  return (
    <LibraryContext.Provider
      value={{
        movies,
        addMovie,
        updateMovie,
        deleteMovie,
        toggleWatched,
        rateMovie,
        isInLibrary,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}
