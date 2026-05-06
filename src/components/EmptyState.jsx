export default function EmptyState({ icon = '🎞️', title, text, children }) {
  return (
    <div className="empty">
      <span className="empty__icon" aria-hidden="true">{icon}</span>
      <h3 className="empty__title">{title}</h3>
      {text && <p className="empty__text">{text}</p>}
      {children}
    </div>
  );
}
