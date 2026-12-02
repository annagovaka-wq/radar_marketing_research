"use client";

import { useMemo, useState } from "react";
import { KINDS, TOPICS } from "@/lib/constants";

type Card = { id: string; date: string; headline: string; organization: string | null; country: string;
  topic: string; kind: string; why: string; sample: string | null; methodology: string | null;
  data_period: string | null; url: string; source: string };

export function Feed({ cards }: { cards: Card[] }) {
  const [country, setCountry] = useState("");
  const [topic, setTopic] = useState("");
  const [kind, setKind] = useState("");
  const countries = useMemo(() => [...new Set(cards.map((card) => card.country))]
    .filter((value) => !["Беларусь", "РБ", "Республика Беларусь"].includes(value))
    .sort((a,b) => a.localeCompare(b, "ru")), [cards]);
  const filtered = cards.filter((card) => (!country || (country === "Беларусь"
    ? ["Беларусь", "РБ", "Республика Беларусь"].includes(card.country) : card.country === country))
    && (!topic || card.topic === topic) && (!kind || card.kind === kind));
  const filterActive = !!(country || topic || kind);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> Исследовательский радар · знакомства и отношения</div>
          <h1>Данные о том, <em>как мы знакомимся.</em></h1>
          <p>Свежие исследования о знакомствах, выборе партнёра и культуре отношений. Смотрим на людей, выборку и метод, чтобы видеть больше, чем громкий заголовок.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
          <div className="core"><span>♡</span><i /></div>
          <span className="orbit-marker marker-a" /><span className="orbit-marker marker-b" /><span className="orbit-marker marker-c" />
          <div className="art-caption">наблюдаем · связываем · проверяем</div>
        </div>
      </section>

      <section className="content-block feed-section" aria-labelledby="feed-title">
        <div className="section-head">
          <div><div className="kicker">01 / ЛЕНТА</div><h2 id="feed-title">Последние сигналы</h2></div>
          <div className="count-pill" aria-live="polite">{filtered.length} {filtered.length === 1 ? "карточка" : "карточек"}</div>
        </div>
        <div className="feed-grid">
          <aside className="filter-panel" aria-label="Фильтры ленты">
            <div className="filter-title">Фильтры <span>↘</span></div>
            <label>Страна<select value={country} onChange={(event) => setCountry(event.target.value)}>
              <option value="">Все страны</option>
              <option value="Беларусь">Беларусь (РБ)</option>
              {countries.map((value) => <option key={value}>{value}</option>)}
            </select></label>
            <label>Тема<select value={topic} onChange={(event) => setTopic(event.target.value)}>
              <option value="">Все темы</option>{TOPICS.map((value) => <option key={value}>{value}</option>)}
            </select></label>
            <label>Тип данных<select value={kind} onChange={(event) => setKind(event.target.value)}>
              <option value="">Все типы</option>{KINDS.map((value) => <option key={value}>{value}</option>)}
            </select></label>
            {filterActive && <button className="reset" onClick={() => { setCountry(""); setTopic(""); setKind(""); }}>Сбросить фильтры</button>}
            <p className="filter-note">Сначала новые. Каждая карточка ведёт к опубликованному материалу.</p>
          </aside>
          <div className="results">
            {filtered.length ? filtered.map((card) => <article className="news-card" key={card.id}>
              <div className="card-meta"><span>{new Date(card.date + "T12:00:00Z").toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</span><span className="meta-separator" /><span>{card.country}</span><span className="kind-tag">{card.kind}</span></div>
              <h3><a href={card.url} target="_blank" rel="noopener noreferrer">{card.headline}</a></h3>
              <p className="card-why">{card.why}</p>
              {(card.sample || card.methodology || card.data_period) && <p className="card-evidence">
                {[card.sample && `Выборка: ${card.sample}`, card.methodology && `Метод: ${card.methodology}`,
                  card.data_period && `Данные: ${card.data_period}`].filter(Boolean).join(" · ")}
              </p>}
              <div className="card-bottom"><span>{card.organization || "Организация не указана"} <span className="small-divider">/</span> {card.topic}</span><a href={card.url} target="_blank" rel="noopener noreferrer">Источник: {card.source} <span aria-hidden="true">↗</span></a></div>
            </article>) : <div className="empty-panel">
              <div className="empty-symbol" aria-hidden="true"><div /><span /></div>
              <div className="empty-kicker">ПОКА ТИХО</div>
              <h3>{cards.length ? "По этим фильтрам пока ничего нет" : "Радар ждёт первых исследований"}</h3>
              <p>{cards.length ? "Попробуйте выбрать другую страну, тему или тип данных." : "Когда появятся проверенные данные о знакомствах, они будут здесь — новые сверху."}</p>
            </div>}
          </div>
        </div>
      </section>
    </>
  );
}
