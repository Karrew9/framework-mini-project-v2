import { NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import { useLibrary } from '../context/LibraryContext.jsx';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { movies } = useLibrary();

  const linkClass = ({ isActive }) =>
    isActive ? 'nav-link nav-link--active' : 'nav-link';

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <NavLink to="/" className="brand">
          <span className="brand__icon" aria-hidden="true">🎬</span>
          <span>Movies List</span>
        </NavLink>

        <nav className="nav-links" aria-label="Главная навигация">
          <NavLink to="/" end className={linkClass}>
            Главная
          </NavLink>
          <NavLink to="/library" className={linkClass}>
            Библиотека
            {movies.length > 0 && <span className="badge">{movies.length}</span>}
          </NavLink>
          <NavLink to="/discover" className={linkClass}>
            Поиск
          </NavLink>
          <NavLink to="/about" className={linkClass}>
            О проекте
          </NavLink>
        </nav>

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="Переключить тему"
          title="Переключить тему"
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </div>
    </header>
  );
}
