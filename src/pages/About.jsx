export default function About() {
  return (
    <section className="page about">
      <h1 className="page__title">О проекте</h1>
      <p>
        <strong>Movies List v2</strong> — это доработка предыдущего
        мини-проекта. Помимо базового CRUD по личной библиотеке, теперь
        здесь есть полноценная маршрутизация, загрузка данных с внешнего
        API и общее состояние через Context API.
      </p>

      <div className="about__grid">
        <div className="about__card">
          <h2>useEffect</h2>
          <p>
            Используется для загрузки данных с Кинопоиска, синхронизации темы и
            библиотеки с <code>localStorage</code>, а также для отмены
            запросов при размонтировании компонента.
          </p>
        </div>

        <div className="about__card">
          <h2>API</h2>
          <p>
            Данные приходят с <code>kinopoiskapiunofficial.tech</code> через
            <code> fetch</code>. Слой запросов вынесен в
            <code> src/api/kinopoiskApi.js</code>.
          </p>
        </div>

        <div className="about__card">
          <h2>Routing</h2>
          <p>
            Реализован на <code>react-router-dom</code>. Поддерживаются 5
            страниц + 404. Используются <code>useParams</code>,
            <code> useNavigate</code> и <code>NavLink</code>.
          </p>
        </div>

        <div className="about__card">
          <h2>Sharing State</h2>
          <p>
            Тема и библиотека вынесены в Context. Кастомные хуки
            <code> useTheme</code> и <code>useLibrary</code> делают доступ
            компактным и безопасным.
          </p>
        </div>
      </div>

      <p className="about__note">
        Стек: React 18, React Router 6, Vite 7. Источник данных —
        Kinopoisk Unofficial API (требуется API key).
      </p>
    </section>
  );
}
