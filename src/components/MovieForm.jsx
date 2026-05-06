import { useEffect, useState } from 'react';
import RatingStars from './RatingStars.jsx';

const emptyForm = {
  title: '',
  genre: 'Драма',
  rating: 0,
};

export default function MovieForm({ onSubmit, onCancel, editingMovie, genres }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const isEditing = Boolean(editingMovie);

  useEffect(() => {
    if (editingMovie) {
      setForm({
        title: editingMovie.title,
        genre: editingMovie.genre,
        rating: editingMovie.rating,
      });
      setError('');
    } else {
      setForm(emptyForm);
    }
  }, [editingMovie]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setError('Введите название фильма');
      return;
    }
    if (form.rating < 1) {
      setError('Поставьте оценку (1–5)');
      return;
    }

    const payload = { ...form, title: form.title.trim() };

    if (isEditing) {
      onSubmit({ ...editingMovie, ...payload });
    } else {
      onSubmit(payload);
    }

    setForm(emptyForm);
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setError('');
    onCancel?.();
  };

  return (
    <form className={`form ${isEditing ? 'form--editing' : ''}`} onSubmit={handleSubmit}>
      <h2 className="form__title">
        {isEditing ? 'Редактирование фильма' : 'Добавить фильм'}
      </h2>

      <div className="form__row">
        <label className="field">
          <span className="field__label">Название</span>
          <input
            className="field__input"
            type="text"
            value={form.title}
            onChange={handleChange('title')}
            placeholder="Например: Начало"
          />
        </label>

        <label className="field field--small">
          <span className="field__label">Жанр</span>
          <select
            className="field__input"
            value={form.genre}
            onChange={handleChange('genre')}
          >
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="form__row form__row--rating">
        <span className="field__label">Оценка</span>
        <RatingStars
          value={form.rating}
          onChange={(rating) => setForm((prev) => ({ ...prev, rating }))}
        />
      </div>

      {error && <div className="form__error">{error}</div>}

      <div className="form__actions">
        <button type="submit" className="btn btn--primary">
          {isEditing ? 'Сохранить' : 'Добавить'}
        </button>
        {isEditing && (
          <button type="button" className="btn btn--ghost" onClick={handleCancel}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}
