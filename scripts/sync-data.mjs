import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";

if (process.env.VERCEL_ENV !== "production" && process.env.RADAR_SYNC !== "1") {
  console.log("Skipping database sync outside production");
  process.exit(0);
}
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required for production build");

const sql = neon(process.env.DATABASE_URL);
const root = process.cwd();
const bootstrap = JSON.parse(await readFile(join(root, "data/bootstrap.json"), "utf8"));
const sources = JSON.parse(await readFile(join(root, "data/sources.json"), "utf8"));
const topics = new Set(sources["Темы карточек"]);
const kinds = new Set(sources["Типы данных"]);

async function inbox(name) {
  const dir = join(root, "data/inbox", name);
  let names;
  try { names = await readdir(dir); }
  catch (error) { if (error.code === "ENOENT") return []; throw error; }
  const files = names.filter((file) => file.endsWith(".json")).sort();
  return Promise.all(files.map(async (file) => JSON.parse(await readFile(join(dir, file), "utf8"))));
}

function canonicalizeUrl(value) {
  const url = new URL(value);
  if (!/^https?:$/.test(url.protocol)) throw new Error(`Invalid card URL: ${value}`);
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) {
    if (/^utm_/i.test(key) || ["fbclid", "gclid", "yclid"].includes(key.toLowerCase())) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  url.pathname = url.pathname.replace(/\/+$/, "") || "/";
  return url.href;
}

await sql`CREATE TABLE IF NOT EXISTS cards (
  id text PRIMARY KEY, date text NOT NULL, headline text NOT NULL, organization text,
  country text NOT NULL, topic text NOT NULL, kind text NOT NULL, why text NOT NULL,
  url text NOT NULL, canonical_url text NOT NULL UNIQUE, source text NOT NULL,
  created_at bigint NOT NULL, sample text, methodology text, data_period text
)`;
await sql`CREATE TABLE IF NOT EXISTS trends (
  id text PRIMARY KEY, name text NOT NULL, description text NOT NULL,
  researcher_check text NOT NULL, created_at bigint NOT NULL
)`;
await sql`CREATE TABLE IF NOT EXISTS trend_cards (
  trend_id text NOT NULL REFERENCES trends(id) ON DELETE CASCADE,
  card_id text NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  PRIMARY KEY (trend_id, card_id)
)`;
await sql`CREATE TABLE IF NOT EXISTS weak_signals (
  id text PRIMARY KEY, card_id text NOT NULL UNIQUE REFERENCES cards(id) ON DELETE CASCADE,
  reason text NOT NULL, created_at bigint NOT NULL
)`;

const cards = [...bootstrap.tables.cards, ...(await inbox("cards")).flat()];
const cardEntries = cards.map((item) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || !topics.has(item.topic) || !kinds.has(item.kind)) {
    throw new Error(`Invalid card fields: ${item.url}`);
  }
  return { ...item, id: item.id || randomUUID(), canonicalUrl: canonicalizeUrl(item.url) };
});
const stagedCards = new Map(cardEntries.map((item) => [item.id, item.organization ?? null]));

const trendUpdates = await inbox("trend-updates");
const trends = [
  ...bootstrap.tables.trends,
  ...(await inbox("trends")).flat(),
  ...trendUpdates.flatMap((update) => update.trends ?? [])
];
const trendEntries = await Promise.all(trends.map(async (item) => {
  const id = item.id || randomUUID();
  const cardIds = [...new Set(item.card_ids ?? bootstrap.tables.trend_cards
    .filter((link) => link.trend_id === id).map((link) => link.card_id))];
  if (cardIds.length < 3) throw new Error(`Trend needs three cards: ${id}`);
  const found = await sql.query("SELECT id, organization FROM cards WHERE id = ANY($1::text[])", [cardIds]);
  const organizations = new Map(found.map((row) => [row.id, row.organization]));
  for (const cardId of cardIds) {
    if (stagedCards.has(cardId)) organizations.set(cardId, stagedCards.get(cardId));
  }
  if (organizations.size !== cardIds.length || new Set([...organizations.values()].filter(Boolean)).size < 2) {
    throw new Error(`Trend needs cards from two organizations: ${id}`);
  }
  return { ...item, id, cardIds };
}));

const signals = [
  ...bootstrap.tables.weak_signals,
  ...(await inbox("weak-signals")).flat(),
  ...trendUpdates.flatMap((update) => update.weak_signals ?? [])
];
const queries = [];
for (const item of cardEntries) {
  queries.push(sql.query(`INSERT INTO cards
    (id, date, headline, organization, country, topic, kind, why, url, canonical_url,
     source, created_at, sample, methodology, data_period)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
    ON CONFLICT (canonical_url) DO NOTHING`,
    [item.id, item.date, item.headline, item.organization ?? null, item.country, item.topic,
      item.kind, item.why, item.url, item.canonicalUrl, item.source, item.created_at ?? Date.now(),
      item.sample ?? null, item.methodology ?? null, item.data_period ?? null]));
}
for (const item of trendEntries) {
  queries.push(sql.query(`INSERT INTO trends (id, name, description, researcher_check, created_at)
    VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING`,
    [item.id, item.name, item.description, item.researcher_check ?? item.researcherCheck, item.created_at ?? Date.now()]));
  for (const cardId of item.cardIds) {
    queries.push(sql.query("INSERT INTO trend_cards (trend_id, card_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [item.id, cardId]));
  }
}
for (const item of signals) {
  queries.push(sql.query(`INSERT INTO weak_signals (id, card_id, reason, created_at)
    VALUES ($1,$2,$3,$4) ON CONFLICT (card_id) DO NOTHING`,
    [item.id || randomUUID(), item.card_id ?? item.cardId, item.reason, item.created_at ?? Date.now()]));
}
if (queries.length) await sql.transaction(queries);
console.log(`Database sync complete: ${cards.length} card files, ${trends.length} trend files, ${signals.length} signal files`);
