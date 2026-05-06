import { useEffect, useState } from 'react';

export default function Poster({ src, title, size = 'md' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <img
        className={`poster poster--${size}`}
        src={src}
        alt={title}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }

  const initials = title
    ? title
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('')
    : '?';

  return (
    <div className={`poster poster--${size} poster--placeholder`} aria-label={title}>
      <span>{initials}</span>
    </div>
  );
}
