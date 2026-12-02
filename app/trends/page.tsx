import { getTrendsAndSignals } from "@/lib/radar";

export const dynamic = "force-dynamic";
export default async function TrendsPage() {
  const { trends, signals } = await getTrendsAndSignals();
  return <>
    <section className="inner-hero"><div className="eyebrow"><span className="live-dot" /> Аналитика радара</div>
      <h1>От сигналов <em>к тенденциям.</em></h1>
      <p>Трендом становится то, что подтверждают несколько независимых исследований или наборов данных. Ниже — гипотезы, которые ещё предстоит проверить.</p>
      <div className="hero-flower" aria-hidden="true">✳</div>
    </section>
    <section className="content-block trend-section">
      <div className="section-head"><div><div className="kicker">02 / ТРЕНДЫ</div><h2>Что складывается в картину</h2></div><div className="count-pill">{trends.length} трендов</div></div>
      {trends.length ? <div className="trend-list">{trends.map((trend) => <article className="trend-card" key={trend.id}>
        <div className="trend-top"><span className="trend-glyph">✳</span><span className="kind-tag">{trend.cards.length} карточек</span></div>
        <h3>{trend.name}</h3><p className="trend-description">{trend.description}</p>
        <div className="research-question"><span>ЧТО ПРОВЕРИТЬ ИССЛЕДОВАТЕЛЮ</span><p>{trend.researcherCheck}</p></div>
        <div className="related-label">Карточки тренда</div>
        <ul className="related-list">{trend.cards.map((card) => <li key={card.id}><a href={card.url} target="_blank" rel="noopener noreferrer">{card.headline} <span>↗</span></a><small>{card.organization || "Организация не указана"} · {card.date}</small></li>)}</ul>
      </article>)}</div> : <div className="empty-band"><div className="empty-band-icon">✳</div><div><h3>Тренды ещё не сформированы</h3><p>Для тренда нужны как минимум три карточки от двух организаций. Пока можно посмотреть <a href="/">исследования в ленте</a>.</p></div></div>}
    </section>
    <section className="content-block weak-section">
      <div className="section-head"><div><div className="kicker">03 / В ПОЛЕ ЗРЕНИЯ</div><h2>Слабые сигналы</h2><p className="section-intro">Одно исследование пока не тенденция. Но оно может оказаться её началом.</p></div><div className="count-pill">{signals.length} сигналов</div></div>
      {signals.length ? <div className="weak-grid">{signals.map((signal) => <article key={signal.id} className="weak-card">
        <span className="weak-star">✳</span><span className="kind-tag">{signal.card.kind}</span>
        <h3><a href={signal.card.url} target="_blank" rel="noopener noreferrer">{signal.card.headline} ↗</a></h3>
        <p>{signal.reason}</p><small>{signal.card.organization || "Организация не указана"} · {signal.card.date}</small>
      </article>)}</div> : <div className="weak-empty"><span>✳</span><p>Слабых сигналов пока нет. Если заметим необычный факт, сохраним здесь вместе с объяснением, почему за ним стоит следить.</p></div>}
    </section>
  </>;
}
