import sources from "@/data/sources.json";

const exa = sources["Запросы для Exa"];
const google = sources["Google Новости"];
const rss = sources["RSS-ленты"];
const research = sources["Исследовательские источники"];
export default function AboutPage() {
  return <>
    <section className="inner-hero about-hero"><div className="eyebrow"><span className="live-dot" /> Метод и источники</div>
      <h1>Как устроен <em>радар.</em></h1>
      <p>Радар ищет новые исследования о знакомствах, сверяет результаты с исходными данными и отмечает границы выборки. Тренды связывают несколько карточек, слабые сигналы — отдельные наблюдения.</p>
      <div className="hero-flower" aria-hidden="true">✳</div>
    </section>
    <section className="content-block cadence-section">
      <div className="section-head"><div><div className="kicker">МЕТОД</div><h2>От публикации до тренда</h2></div></div>
      <p className="cadence-intro">География — весь мир, с дополнительным вниманием к Беларуси и России. В ленту попадают новые данные о поведении людей, а не все новости дейтинг-сервисов.</p>
      <div className="cadence-grid">
        <div className="cadence-card"><span>ПОНЕДЕЛЬНИК · СРЕДА · ПЯТНИЦА · 09:00 ПО МИНСКУ</span><h3>Когда обновляется лента</h3><p>Новые проверенные карточки добавляются по понедельникам, средам и пятницам в 09:00 по Минску. В понедельник ищем материалы за последние четыре дня, в среду и пятницу — за три дня. Проверяем шесть запросов Exa, четыре ленты Google Новостей, шесть RSS и три исследовательских сайта; повторы не добавляем.</p></div>
        <div className="cadence-card"><span>ПЯТНИЦА · 18:00 ПО МИНСКУ</span><h3>Когда обновляются тренды</h3><p>Каждую пятницу в 18:00 по Минску смотрим карточки за последние семь дней и обновляем страницу трендов. Для каждого тренда нужны не менее трёх карточек от двух разных организаций. Если подтверждений нет, новый тренд не создаём; отдельные наблюдения с потенциалом развития отмечаем как слабые сигналы.</p></div>
      </div>
      <div className="card-guide"><div><span className="kicker">КАК ЧИТАТЬ КАРТОЧКУ</span><h3>Результат и его границы</h3></div><p>Заголовок называет изученную группу и результат. Ниже — зачем это исследователю Love, тип данных, тема, организация и страна. Если опубликованы сведения о выборке, методе и периоде сбора данных, они указаны отдельно. Ссылка ведёт к материалу, где можно проверить вывод.</p></div>
    </section>
    <section className="content-block sources-section">
      <div className="section-head"><div><div className="kicker">04 / ИСТОЧНИКИ</div><h2>Где смотрим</h2></div><div className="count-pill">Exa · 4 поисковые ленты · 6 RSS · 3 сайта</div></div>
      <div className="source-layout">
        <div className="source-group"><div className="source-group-top"><span className="source-icon">E</span><div><small>ПОИСК</small><h3>Exa</h3></div><span className="source-number">06 запросов</span></div>
          <ol className="query-list">{exa.map((query, index) => <li key={query}><span>{String(index + 1).padStart(2, "0")}</span>{query}</li>)}</ol>
        </div>
        <div className="source-stack">
          <div className="source-group"><div className="source-group-top"><span className="source-icon google-icon">G</span><div><small>ПОИСКОВЫЕ ЛЕНТЫ</small><h3>Google Новости</h3></div></div>
            <p className="source-help">Адрес ленты: <code>{google["адрес ленты"]}</code>. N — {google.N}.</p>
            {Object.entries(google.запросы).map(([name, item]) => <div className="search-source" key={name}>
              <b>{name}</b><p>{item.запрос}</p><code>{item.добавь}</code>
            </div>)}
          </div>
          <div className="source-group"><div className="source-group-top"><span className="source-icon rss-icon">✳</span><div><small>RSS-ЛЕНТЫ</small><h3>Прямые источники</h3></div></div>
            <ul className="rss-list">{Object.entries(rss).map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer"><span>{name}<small>{url}</small></span><span aria-hidden="true">↗</span></a></li>)}</ul>
          </div>
          <div className="source-group"><div className="source-group-top"><span className="source-icon rss-icon">✳</span><div><small>ИССЛЕДОВАТЕЛЬСКИЕ САЙТЫ</small><h3>Публикации и отчёты</h3></div></div>
            <ul className="rss-list">{Object.entries(research).map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer"><span>{name}<small>{url}</small></span><span aria-hidden="true">↗</span></a></li>)}</ul>
          </div>
        </div>
      </div>
      <div className="topic-strip"><div><span className="kicker">ТЕМЫ КАРТОЧЕК</span><h3>Всё, за чем следим</h3></div><div className="topic-tags">{sources["Темы карточек"].map((item) => <span key={item}>{item}</span>)}</div></div>
      <div className="topic-strip"><div><span className="kicker">ТИПЫ ДАННЫХ</span><h3>Что означает карточка</h3></div><div className="topic-tags">{sources["Типы данных"].map((item) => <span key={item}>{item}</span>)}</div></div>
      <div className="method-grid">
        <div><h3>Что берём</h3><ul>{sources["Что берём"].map((item) => <li key={item}>{item}</li>)}</ul></div>
        <div><h3>Что не берём</h3><ul>{sources["Что не берём"].map((item) => <li key={item}>{item}</li>)}</ul></div>
      </div>
      <div className="precision"><h3>Как проверяем</h3><ul>{sources["Правила точности"].map((item) => <li key={item}>{item}</li>)}</ul></div>
    </section>
  </>;
}
