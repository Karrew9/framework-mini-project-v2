# Отчёт по проекту: Movies List v2

## 1. Идея проекта

**Movies List v2** — это доработка предыдущего учебного мини-проекта
«Список фильмов». В первой версии было базовое CRUD-приложение для
управления собственным списком фильмов: добавление, редактирование,
удаление, оценка, фильтр по жанру и поиск по названию.

Во второй версии задача расширилась — нужно было показать четыре новые
концепции React: **`useEffect`**, **работа с API**, **маршрутизация** и
**общее состояние**. Чтобы сохранить идею и не выбрасывать наработки,
к существующей «Библиотеке» добавлены два новых раздела:

- **«Поиск»** — живой поиск по базе Кинопоиска. При пустом запросе
  показывается подборка популярных фильмов, при вводе текста
  выполняется поиск по названию.
- **«Детали»** — отдельная страница с постером, жанрами, рейтингом,
  описанием и кнопкой «Добавить в библиотеку».

Таким образом, теперь это полноценное мини-SPA с навигацией: пользователь
ведёт свою библиотеку, ищет интересные шоу в большой базе и одним кликом
добавляет их к себе.

## 2. Стек технологий

| Технология       | Версия | Назначение                          |
| ---------------- | ------ | ----------------------------------- |
| React            | 18.3   | UI-библиотека                       |
| React Router DOM | 6.26   | Маршрутизация                       |
| Vite             | 7.3    | Сборщик и dev-сервер                |
| Kinopoisk Unofficial API | v2.2 / v2.1 | Источник данных (требуется API key) |

Внешний API: `https://kinopoiskapiunofficial.tech/api`.

## 3. Структура компонентов

```
App
└── Navbar                          — навигация + переключатель темы
└── Routes
    ├── Home                        — статистика и быстрые ссылки
    ├── Library                     — личный CRUD-список
    │   ├── MovieForm
    │   │   └── RatingStars
    │   ├── SearchBar
    │   ├── GenreFilter
    │   ├── MovieList
    │   │   └── MovieItem (×N)
    │   │       ├── Poster
    │   │       └── RatingStars
    │   └── EmptyState
    ├── Discover                    — поиск по API
    │   ├── SearchBar
    │   ├── Loader
    │   ├── EmptyState
    │   └── ShowCard (×N)
    │       └── Poster
    ├── ShowDetails (/:id)          — детали шоу из API
    │   ├── Poster
    │   └── RatingStars
    ├── About
    └── NotFound
```

Глобальные провайдеры обёрнуты в `main.jsx`:

```
<BrowserRouter>
  <ThemeProvider>          ← общее состояние темы
    <LibraryProvider>      ← общее состояние библиотеки
      <App />
    </LibraryProvider>
  </ThemeProvider>
</BrowserRouter>
```

## 4. Где и как используются ключевые концепции

### 4.1 `useState`

`useState` используется в нескольких местах:

| Файл                                      | Что хранит                                                        |
| ----------------------------------------- | ----------------------------------------------------------------- |
| `src/context/ThemeContext.jsx`            | текущая тема (`'light'` / `'dark'`)                              |
| `src/context/LibraryContext.jsx`          | массив фильмов библиотеки                                         |
| `src/pages/Library.jsx`                   | редактируемый фильм, поисковый запрос, выбранный жанр            |
| `src/pages/Discover.jsx`                  | список шоу из API, состояние загрузки, ошибка, поисковый запрос  |
| `src/pages/ShowDetails.jsx`               | объект шоу, состояние загрузки, ошибка                           |
| `src/components/MovieForm.jsx`            | состояние формы (title, genre, rating), ошибка валидации          |

Пример иммутабельного обновления массива:

```jsx
// LibraryContext.jsx
setMovies((prev) => prev.filter((m) => m.id !== id));
setMovies((prev) =>
  prev.map((m) => (m.id === id ? { ...m, watched: !m.watched } : m)),
);
```

### 4.2 `useEffect`

`useEffect` используется в проекте **шесть раз** для четырёх типичных
сценариев:

#### 1. Загрузка темы и применение её к DOM — `ThemeContext.jsx`

```jsx
useEffect(() => {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('mlv2_theme', theme);
}, [theme]);
```

При изменении темы выставляется атрибут `data-theme` на `<html>` и
значение сохраняется в `localStorage`.

#### 2. Сохранение библиотеки в `localStorage` — `LibraryContext.jsx`

```jsx
useEffect(() => {
  localStorage.setItem('mlv2_library', JSON.stringify(movies));
}, [movies]);
```

При любом изменении массива фильмов он сериализуется и сохраняется.
Восстановление происходит в инициализаторе `useState` (один раз).

#### 3. Загрузка списка шоу из API с дебаунсом — `Discover.jsx`

```jsx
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
      .then(setShows)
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
```

Эффект:
- запускается при изменении `query`,
- дебаунсит запрос (350 мс) во избежание лишних вызовов при наборе,
- отменяет старый запрос через `AbortController`, если пользователь
  продолжает печатать,
- очищает таймер в функции возврата.

#### 4. Загрузка одного шоу — `ShowDetails.jsx`

```jsx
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
```

Эффект пересоздаётся при изменении `id` в URL.

#### 5. Синхронизация формы при выборе фильма для редактирования — `MovieForm.jsx`

```jsx
useEffect(() => {
  if (editingMovie) {
    setForm({
      title: editingMovie.title,
      genre: editingMovie.genre,
      rating: editingMovie.rating,
    });
  } else {
    setForm(emptyForm);
  }
}, [editingMovie]);
```

### 4.3 `props`

Props передают данные и колбэки от «умных» страниц к презентационным
компонентам:

```jsx
<MovieList
  movies={filtered}
  onDelete={handleDelete}
  onEdit={setEditingMovie}
  onToggleWatched={toggleWatched}
  onRate={rateMovie}
/>

<ShowCard show={show} />

<RatingStars value={form.rating} onChange={(r) => ...} />

<Poster src={show.poster_lg} title={show.title} size="hero" />
```

Через props передаются:
- **данные**: `movie`, `show`, `movies`, `genres`, `value`, `editingMovie`, `src`, `title`;
- **колбэки** (lifting state up): `onDelete`, `onEdit`, `onChange`,
  `onSubmit`, `onToggleWatched`, `onRate`, `onCancel`.

Компонент `RatingStars` — отличный пример переиспользования: он
работает и в форме (выбор оценки нового фильма), и в карточке (быстрая
смена оценки), и на странице деталей в режиме `readOnly`.

### 4.4 Sharing State (общее состояние)

Кроме props, для глобального состояния используется **Context API**.

#### `ThemeContext`

Хранит текущую тему и метод переключения. Подключается в:

- `Navbar` — отображает иконку и переключает по клику;
- через атрибут `data-theme` на `<html>` влияет на CSS-переменные.

```jsx
const { theme, toggleTheme } = useTheme();
```

#### `LibraryContext`

Хранит массив фильмов и методы:
- `addMovie`, `updateMovie`, `deleteMovie`,
- `toggleWatched`, `rateMovie`,
- `isInLibrary`.

Подключается в:
- `Navbar` — счётчик фильмов в бейдже;
- `Home` — статистика;
- `Library` — основная CRUD-страница;
- `ShowDetails` — кнопка «Добавить в библиотеку».

```jsx
const { movies, addMovie, isInLibrary } = useLibrary();
```

Доступ инкапсулирован в кастомных хуках `useTheme()` и `useLibrary()`,
которые бросают понятную ошибку, если хук вызвать вне провайдера.

## 5. Работа с API

Слой API вынесен в `src/api/kinopoiskApi.js`. Это упрощает поддержку и
позволяет переиспользовать функции в разных страницах.

```js
// src/api/kinopoiskApi.js
const BASE_URL = 'https://kinopoiskapiunofficial.tech/api';
const API_KEY = import.meta.env.VITE_KINOPOISK_API_KEY;

export async function fetchPopularShows(signal) { /* ... */ }
export async function searchShows(query, signal) { /* ... */ }
export async function fetchShowById(id, signal)   { /* ... */ }
```

Особенности реализации:

- Используется встроенный `fetch` без сторонних библиотек.
- Все ответы проверяются на `res.ok`; для 401 и 402 выводятся понятные
  сообщения про неверный ключ или превышенный лимит.
- API key читается из переменной окружения `VITE_KINOPOISK_API_KEY` и
  отправляется в заголовке `X-API-KEY`.
- Если ключ не указан, неверный или лимит запросов закончился, приложение
  автоматически переключается на локальный базовый список фильмов
  (`FALLBACK_SHOWS`). Поэтому интерфейс остаётся рабочим даже без API.
- Перед возвратом данные **нормализуются** в плоский объект
  (`normalizeShow`): `nameRu` превращается в `title`, `posterUrl` — в
  `poster`, массив `genres` приводится к строкам, рейтинг Кинопоиска
  1-10 переводится в 1-5 звёзд для совместимости с локальной библиотекой.
- Поддерживается отмена запросов через `AbortController` — и в
  `Discover`, и в `ShowDetails`.
- В `Discover` запросы дебаунсятся, чтобы не дёргать API на каждое
  нажатие клавиши.
- Для стартовой выдачи используется коллекция
  `TOP_POPULAR_MOVIES` из Kinopoisk Unofficial API.

В UI данные показываются через три страницы:
1. **Список** в `Discover` — карточки `ShowCard` в сетке.
2. **Детали** в `ShowDetails` — постер, метаданные и summary.
3. **Главная** не делает запросов, но показывает агрегаты по
   локальной библиотеке.

Состояния обработаны явно: `Loader` во время загрузки,
`alert--error` при ошибке, `EmptyState` при пустом результате поиска.

## 6. Маршрутизация (Routing)

Роутинг реализован на `react-router-dom@6`. В `main.jsx` приложение
обёрнуто в `<BrowserRouter>`, маршруты описаны в `App.jsx`:

```jsx
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/library" element={<Library />} />
  <Route path="/discover" element={<Discover />} />
  <Route path="/discover/:id" element={<ShowDetails />} />
  <Route path="/about" element={<About />} />
  <Route path="/404" element={<NotFound />} />
  <Route path="*" element={<Navigate to="/404" replace />} />
</Routes>
```

Используемые возможности роутера:

- **Динамический параметр** `:id` — читается через `useParams()` в
  `ShowDetails`.
- **`<Link>` и `<NavLink>`** — переходы без перезагрузки. `NavLink`
  автоматически добавляет CSS-класс активной ссылке.
- **`useNavigate()`** — кнопка «Назад» в деталях.
- **`<Navigate>` + wildcard `*`** — редирект на 404 для всех неизвестных
  путей.

Пример из `Navbar`:

```jsx
<NavLink to="/library" className={({ isActive }) =>
  isActive ? 'nav-link nav-link--active' : 'nav-link'
}>
  Библиотека {movies.length > 0 && <span className="badge">{movies.length}</span>}
</NavLink>
```

Здесь сразу видны и **роутинг**, и **общее состояние** (число в бейдже
приходит из `LibraryContext`), и **условный рендеринг**.

## 7. Основная логика приложения

Жизненный цикл взаимодействия пользователя:

1. На `/` пользователь видит статистику своей библиотеки (она читается
   из `localStorage` при монтировании `LibraryProvider`).
2. На `/library` он может добавить фильм через форму, отметить как
   просмотренный, изменить оценку прямо в карточке, отредактировать или
   удалить. Каждое изменение моментально пишется в `localStorage` через
   эффект.
3. На `/discover` срабатывает `useEffect`: при пустом запросе
   подгружается подборка популярных фильмов из коллекции Кинопоиска,
   при вводе текста — запрос к `search-by-keyword` с дебаунсом 350 мс.
   Если ключа нет или лимит закончился, вместо ошибки показывается
   локальный базовый список. Если пользователь быстро печатает — старый
   запрос отменяется через `AbortController`.
4. Клик по карточке ведёт на `/discover/:id` — там новый `useEffect`
   запрашивает детали по id и рендерит постер, жанры, метаданные и
   summary.
5. Кнопка «Добавить в библиотеку» вызывает `addMovie()` из
   `LibraryContext`. После добавления кнопка превращается в ссылку
   «Уже в библиотеке» — это видно благодаря `isInLibrary()`.
6. Пользователь возвращается на `/library` — добавленный фильм уже
   там, с постером, жанром и рейтингом.
7. Кнопка темы в `Navbar` переключает CSS-переменные через атрибут
   `data-theme` на `<html>`. Выбор темы сохраняется в `localStorage`.

## 8. Бонусные возможности

- **Светлая / тёмная тема** — `ThemeContext` + CSS-переменные +
  обнаружение системной темы при первом запуске.
- **localStorage** — и тема, и библиотека.
- **Улучшенный UI** — постеры из API, hover-эффекты, анимация
  появления карточек, градиентные счётчики, страница 404, адаптив.
- **Поиск/фильтрация** — поиск по названию и фильтр по жанру в
  библиотеке + живой поиск с дебаунсом в `Discover`.
- **Валидация формы** — пустое название и нулевой рейтинг блокируют
  отправку.

## 9. Запуск

```bash
npm install
npm run dev
```

Откроется http://localhost:5175.
