import { Link } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext.jsx';

export default function Home() {
  const { movies } = useLibrary();
  const watchedCount = movies.filter((m) => m.watched).length;
  const avgRating = movies.length
    ? (movies.reduce((acc, m) => acc + m.rating, 0) / movies.length).toFixed(1)
    : 0;

  return (
    <section className="hero">
      <div className="hero__content">
        <h1 className="hero__title">
          Твой <span className="hero__highlight">киноархив</span> в одном месте
        </h1>
        <p className="hero__subtitle">
          Веди библиотеку любимых фильмов, ищи новые в базе Кинопоиска и
          сохраняй их одним кликом. Всё работает в браузере и хранится
          на твоём устройстве.
        </p>

        <div className="hero__actions">
          <Link to="/library" className="btn btn--primary">
            Моя библиотека
          </Link>
          <Link to="/discover" className="btn btn--ghost">
            Искать новое
          </Link>
        </div>

        <div className="hero__stats">
          <div className="stat-card">
            <span className="stat-card__value">{movies.length}</span>
            <span className="stat-card__label">Всего фильмов</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__value">{watchedCount}</span>
            <span className="stat-card__label">Просмотрено</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__value">{avgRating || '—'}</span>
            <span className="stat-card__label">Средняя оценка</span>
          </div>
        </div>

        <ul className="hero__features">
          <li>⚡ Загрузка через <strong>fetch + useEffect</strong></li>
          <li>🧭 Маршрутизация на <strong>React Router</strong></li>
          <li>🌗 Светлая и тёмная тема</li>
          <li>💾 Библиотека хранится в <strong>localStorage</strong></li>
        </ul>
      </div>
    </section>
  );
}
