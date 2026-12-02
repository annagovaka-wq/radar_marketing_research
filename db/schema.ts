import { pgTable, text, bigint, uniqueIndex, primaryKey } from "drizzle-orm/pg-core";

export const cards = pgTable("cards", {
  id: text("id").primaryKey(),
  date: text("date").notNull(),
  headline: text("headline").notNull(),
  organization: text("organization"),
  country: text("country").notNull(),
  topic: text("topic").notNull(),
  kind: text("kind").notNull(),
  sample: text("sample"),
  methodology: text("methodology"),
  dataPeriod: text("data_period"),
  why: text("why").notNull(),
  url: text("url").notNull(),
  canonicalUrl: text("canonical_url").notNull(),
  source: text("source").notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull()
}, (table) => [uniqueIndex("cards_canonical_url_unique").on(table.canonicalUrl)]);

export const trends = pgTable("trends", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  researcherCheck: text("researcher_check").notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull()
});

export const trendCards = pgTable("trend_cards", {
  trendId: text("trend_id").notNull().references(() => trends.id, { onDelete: "cascade" }),
  cardId: text("card_id").notNull().references(() => cards.id, { onDelete: "cascade" })
}, (table) => [primaryKey({ columns: [table.trendId, table.cardId] })]);

export const weakSignals = pgTable("weak_signals", {
  id: text("id").primaryKey(),
  cardId: text("card_id").notNull().references(() => cards.id, { onDelete: "cascade" }),
  reason: text("reason").notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull()
}, (table) => [uniqueIndex("weak_signals_card_unique").on(table.cardId)]);
