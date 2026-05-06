const BASE_URL = 'https://kinopoiskapiunofficial.tech/api';
const API_KEY = import.meta.env.VITE_KINOPOISK_API_KEY;

const FALLBACK_SHOWS = [
  {
    id: 'fallback-1',
    title: 'Интерстеллар',
    genre: 'Фантастика',
    genres: ['Фантастика', 'Драма', 'Приключения'],
    rating: 5,
    apiRating: 8.6,
    poster: null,
    poster_lg: null,
    summary:
      'Группа исследователей отправляется через червоточину в космосе, чтобы найти новый дом для человечества.',
    year: '2014',
    status: 'FILM',
    runtime: '169 мин',
    network: 'США',
    language: null,
    officialSite: null,
  },
  {
    id: 'fallback-2',
    title: 'Начало',
    genre: 'Фантастика',
    genres: ['Фантастика', 'Боевик', 'Триллер'],
    rating: 4,
    apiRating: 8.3,
    poster: null,
    poster_lg: null,
    summary:
      'Вор, способный проникать в сны, получает шанс вернуть прежнюю жизнь, если выполнит невозможную задачу.',
    year: '2010',
    status: 'FILM',
    runtime: '148 мин',
    network: 'США',
    language: null,
    officialSite: null,
  },
  {
    id: 'fallback-3',
    title: 'Зелёная миля',
    genre: 'Драма',
    genres: ['Драма', 'Фэнтези', 'Криминал'],
    rating: 5,
    apiRating: 9.1,
    poster: null,
    poster_lg: null,
    summary:
      'История тюремного надзирателя и необычного заключённого, обладающего загадочным даром.',
    year: '1999',
    status: 'FILM',
    runtime: '189 мин',
    network: 'США',
    language: null,
    officialSite: null,
  },
  {
    id: 'fallback-4',
    title: 'Матрица',
    genre: 'Фантастика',
    genres: ['Фантастика', 'Боевик'],
    rating: 4,
    apiRating: 8.5,
    poster: null,
    poster_lg: null,
    summary:
      'Программист узнаёт, что привычная реальность является компьютерной симуляцией.',
    year: '1999',
    status: 'FILM',
    runtime: '136 мин',
    network: 'США',
    language: null,
    officialSite: null,
  },
  {
    id: 'fallback-5',
    title: '1+1',
    genre: 'Драма',
    genres: ['Драма', 'Комедия', 'Биография'],
    rating: 5,
    apiRating: 8.8,
    poster: null,
    poster_lg: null,
    summary:
      'Аристократ после несчастного случая нанимает помощника, который меняет его взгляд на жизнь.',
    year: '2011',
    status: 'FILM',
    runtime: '112 мин',
    network: 'Франция',
    language: null,
    officialSite: null,
  },
  {
    id: 'fallback-6',
    title: 'Побег из Шоушенка',
    genre: 'Драма',
    genres: ['Драма'],
    rating: 5,
    apiRating: 9.1,
    poster: null,
    poster_lg: null,
    summary:
      'Банкир, обвинённый в убийстве, проходит через годы заключения, не теряя надежды.',
    year: '1994',
    status: 'FILM',
    runtime: '142 мин',
    network: 'США',
    language: null,
    officialSite: null,
  },
];

function hasApiKey() {
  return Boolean(API_KEY?.trim());
}

function fallbackReason(message) {
  return Object.assign(new Error(message), { useFallback: true });
}

function isFallbackReason(error) {
  return error?.useFallback === true;
}

function fallbackList() {
  return FALLBACK_SHOWS;
}

function fallbackSearch(query) {
  const q = query.trim().toLowerCase();
  return FALLBACK_SHOWS.filter((film) => {
    const text = [film.title, film.year, ...film.genres].join(' ').toLowerCase();
    return text.includes(q);
  });
}

function fallbackById(id) {
  return FALLBACK_SHOWS.find((film) => String(film.id) === String(id)) ?? null;
}

function getApiKey() {
  if (!hasApiKey()) {
    throw fallbackReason('Kinopoisk API key не указан');
  }
  return API_KEY;
}

function buildUrl(path, params = {}) {
  const url = new URL(`${BASE_URL}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });
  return url;
}

async function safeFetch(path, params, signal) {
  const res = await fetch(buildUrl(path, params), {
    signal,
    headers: {
      'X-API-KEY': getApiKey(),
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw fallbackReason('Kinopoisk API: неверный или неактивный API key');
    }
    if (res.status === 402) {
      throw fallbackReason('Kinopoisk API: превышен лимит запросов');
    }
    throw new Error(`Ошибка запроса: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

function normalizeGenres(genres) {
  return (genres ?? [])
    .map((item) => item.genre)
    .filter(Boolean)
    .map((genre) => genre[0].toUpperCase() + genre.slice(1));
}

function normalizeRating(value) {
  const rating = Number.parseFloat(value);
  if (!Number.isFinite(rating) || rating <= 0 || rating > 10) return null;
  return rating;
}

function normalizeRuntime(value) {
  if (!value) return null;
  if (typeof value === 'number') return `${value} мин`;
  return String(value);
}

function normalizeShow(film) {
  const id = film.kinopoiskId ?? film.filmId;
  const genres = normalizeGenres(film.genres);
  const apiRating = normalizeRating(
    film.ratingKinopoisk ?? film.ratingImdb ?? film.rating,
  );

  return {
    id,
    title: film.nameRu ?? film.nameEn ?? film.nameOriginal ?? 'Без названия',
    genre: genres[0] ?? 'Other',
    genres,
    rating: apiRating ? Math.round(apiRating / 2) : 0,
    apiRating,
    poster: film.posterUrlPreview ?? film.posterUrl ?? null,
    poster_lg: film.posterUrl ?? film.posterUrlPreview ?? null,
    summary: film.description ?? film.shortDescription ?? '',
    year: film.year ? String(film.year) : null,
    status: film.type ?? null,
    runtime: normalizeRuntime(film.filmLength),
    network: film.countries?.[0]?.country ?? null,
    language: null,
    officialSite: null,
  };
}

export async function fetchPopularShows(signal) {
  try {
    const data = await safeFetch(
      '/v2.2/films/collections',
      { type: 'TOP_POPULAR_MOVIES', page: 1 },
      signal,
    );
    return (data.items ?? []).slice(0, 30).map(normalizeShow);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    if (isFallbackReason(error)) return fallbackList();
    throw error;
  }
}

export async function searchShows(query, signal) {
  if (!query || !query.trim()) return [];
  try {
    const data = await safeFetch(
      '/v2.1/films/search-by-keyword',
      { keyword: query.trim(), page: 1 },
      signal,
    );
    return (data.films ?? []).map(normalizeShow);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    if (isFallbackReason(error)) return fallbackSearch(query);
    throw error;
  }
}

export async function fetchShowById(id, signal) {
  const fallbackFilm = fallbackById(id);
  if (fallbackFilm && !hasApiKey()) return fallbackFilm;

  try {
    const data = await safeFetch(`/v2.2/films/${id}`, undefined, signal);
    return normalizeShow(data);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    if (isFallbackReason(error) && fallbackFilm) return fallbackFilm;
    throw error;
  }
}
