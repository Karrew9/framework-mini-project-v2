import { Link } from 'react-router-dom';
import Poster from './Poster.jsx';

export default function ShowCard({ show }) {
  return (
    <Link to={`/discover/${show.id}`} className="show-card">
      <Poster src={show.poster} title={show.title} size="lg" />
      <div className="show-card__body">
        <h3 className="show-card__title">{show.title}</h3>
        <div className="show-card__meta">
          {show.year && <span className="show-card__year">{show.year}</span>}
          {show.apiRating && (
            <span className="show-card__rating">
              <span aria-hidden="true">★</span>
              {show.apiRating.toFixed(1)}
            </span>
          )}
        </div>
        {show.genres.length > 0 && (
          <div className="show-card__genres">
            {show.genres.slice(0, 2).map((g) => (
              <span key={g} className="chip chip--small">
                {g}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
