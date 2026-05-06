export default function SearchBar({ value, onChange, placeholder = 'Поиск...' }) {
  return (
    <div className="search">
      <span className="search__icon" aria-hidden="true">🔍</span>
      <input
        className="search__input"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button
          type="button"
          className="search__clear"
          onClick={() => onChange('')}
          aria-label="Очистить"
        >
          ×
        </button>
      )}
    </div>
  );
}
