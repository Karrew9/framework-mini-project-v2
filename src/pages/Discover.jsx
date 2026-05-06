import { useEffect, useState } from 'react';
import { fetchPopularShows, searchShows } from '../api/kinopoiskApi.js';
import SearchBar from '../components/SearchBar.jsx';
import ShowCard from '../components/ShowCard.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Discover() {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    const trimmed = query.trim();
    const promise = trimmed
      ? searchShows(trimmed, controller.signal)
      : fetchPopularShows(controller.signal);

    const timer = setTimeout(() => {
      promise
        .then((data) => setShows(data))
        .catch((err) => {
          if (err.name !== 'AbortError') setError(err.message);
        })
        .finally(() => setLoading(false));
    }, query ? 350 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <section className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Поиск шоу</h1>
          <p className="page__subtitle">
            {query
              ? `Результаты по запросу «${query}»`
              : 'Популярные фильмы из Кинопоиска'}
          </p>
        </div>
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Введите название..."
        />
      </div>

      {loading && <Loader label="Загружаем данные с Кинопоиска..." />}

      {error && (
        <div className="alert alert--error">
          Не удалось загрузить данные: {error}
        </div>
      )}

      {!loading && !error && shows.length === 0 && (
        <EmptyState
          icon="🔎"
          title="Ничего не найдено"
          text={`По запросу «${query}» ничего не нашлось. Попробуй другой запрос.`}
        />
      )}

      {!loading && !error && shows.length > 0 && (
        <div className="show-grid">
          {shows.map((show) => (
            <ShowCard key={show.id} show={show} />
          ))}
        </div>
      )}
    </section>
  );
}
