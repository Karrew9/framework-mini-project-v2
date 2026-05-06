import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchShowById } from '../api/kinopoiskApi.js';
import { useLibrary } from '../context/LibraryContext.jsx';
import Loader from '../components/Loader.jsx';
import Poster from '../components/Poster.jsx';
import RatingStars from '../components/RatingStars.jsx';

export default function ShowDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addMovie, isInLibrary } = useLibrary();

  const [show, setShow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setShow(null);

    fetchShowById(id, controller.signal)
      .then(setShow)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [id]);

  const handleAddToLibrary = () => {
    if (!show) return;
    addMovie({
      id: `kp-${show.id}`,
      title: show.title,
      genre: show.genre,
      rating: show.rating,
      poster: show.poster,
      watched: false,
    });
  };

  if (loading) return <Loader label="Загружаем данные..." />;

  if (error) {
    return (
      <div className="page">
        <div className="alert alert--error">
          Не удалось загрузить шоу: {error}
        </div>
        <button className="btn btn--ghost" onClick={() => navigate(-1)}>
          ← Назад
        </button>
      </div>
    );
  }

  if (!show) return null;

  const inLibrary = isInLibrary(`kp-${show.id}`);

  return (
    <section className="page details">
      <button className="btn btn--ghost details__back" onClick={() => navigate(-1)}>
        ← Назад
      </button>

      <div className="details__card">
        <div className="details__poster">
          <Poster src={show.poster_lg ?? show.poster} title={show.title} size="hero" />
        </div>

        <div className="details__info">
          <h1 className="details__title">{show.title}</h1>

          <div className="details__chips">
            {show.genres.map((g) => (
              <span key={g} className="chip">{g}</span>
            ))}
          </div>

          <div className="details__meta">
            {show.year && (
              <div>
                <span className="details__label">Год</span>
                <strong>{show.year}</strong>
              </div>
            )}
            {show.network && (
              <div>
                <span className="details__label">Страна</span>
                <strong>{show.network}</strong>
              </div>
            )}
            {show.runtime && (
              <div>
                <span className="details__label">Длительность</span>
                <strong>{show.runtime}</strong>
              </div>
            )}
            {show.status && (
              <div>
                <span className="details__label">Тип</span>
                <strong>{show.status}</strong>
              </div>
            )}
            {show.apiRating && (
              <div>
                <span className="details__label">Рейтинг Кинопоиска</span>
                <strong>★ {show.apiRating.toFixed(1)} / 10</strong>
              </div>
            )}
          </div>

          {show.summary && (
            <p className="details__summary">{show.summary}</p>
          )}

          <div className="details__rating">
            <span className="field__label">Оценка по умолчанию</span>
            <RatingStars value={show.rating} readOnly />
          </div>

          <div className="details__actions">
            {inLibrary ? (
              <Link to="/library" className="btn btn--ghost">
                ✓ Уже в библиотеке
              </Link>
            ) : (
              <button className="btn btn--primary" onClick={handleAddToLibrary}>
                + Добавить в библиотеку
              </button>
            )}
            <Link to="/discover" className="btn btn--ghost">
              К поиску
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
