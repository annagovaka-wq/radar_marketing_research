import { getDb } from "@/db";
import { cards, trends, trendCards, weakSignals } from "@/db/schema";
import { desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { TOPICS, KINDS } from "./constants";

export { TOPICS, KINDS };

const id = z.string().trim().min(1).max(120).optional();
const line = z.string().trim().min(1).max(600);
const url = z.string().url().max(2048).refine((value) => /^https?:\/\//i.test(value), "Нужен адрес http(s)");
export const cardInput = z.object({
  id, date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => !Number.isNaN(Date.parse(value)), "Неверная дата"), headline: line, organization: line.nullable(), country: line,
  topic: z.enum(TOPICS), kind: z.enum(KINDS), why: z.string().trim().min(1).max(2400),
  sample: line.nullable().optional(), methodology: line.nullable().optional(), data_period: line.nullable().optional(),
  url, source: line
}).strict();
export const trendInput = z.object({
  id, name: line, description: z.string().trim().min(1).max(2400),
  researcher_check: z.string().trim().min(1).max(2400),
  card_ids: z.array(z.string().trim().min(1)).min(3).max(100)
}).strict();
export const signalInput = z.object({
  id, card_id: z.string().trim().min(1),
  reason: z.string().trim().min(1).max(1200)
}).strict();

export function canonicalizeUrl(value: string) {
  const parsed = new URL(value);
  parsed.hash = "";
  parsed.hostname = parsed.hostname.toLowerCase();
  for (const key of [...parsed.searchParams.keys()]) {
    if (/^utm_/i.test(key) || ["fbclid", "gclid", "yclid"].includes(key.toLowerCase())) {
      parsed.searchParams.delete(key);
    }
  }
  parsed.searchParams.sort();
  parsed.pathname = parsed.pathname.replace(/\/+$/, "") || "/";
  return parsed.href;
}

export async function addCard(raw: unknown) {
  const input = cardInput.parse(raw);
  const { data_period, ...rest } = input;
  const card = { ...rest, dataPeriod: data_period ?? null, id: input.id || crypto.randomUUID(),
    canonicalUrl: canonicalizeUrl(input.url), createdAt: Date.now() };
  try {
    await getDb().insert(cards).values(card);
  } catch (error) {
    if ((error as { code?: string })?.code === "23505" || String(error).includes("cards_canonical_url_unique")) {
      throw new RadarError(409, "Карточка с этим URL уже есть");
    }
    throw error;
  }
  return { id: card.id, url: card.url };
}

export async function addTrend(raw: unknown) {
  const input = trendInput.parse(raw);
  const cardIds = [...new Set(input.card_ids)];
  if (cardIds.length < 3) throw new RadarError(400, "Для тренда нужны три разные карточки");
  const found = await getDb().select({ id: cards.id, organization: cards.organization }).from(cards).where(inArray(cards.id, cardIds));
  if (found.length !== cardIds.length) throw new RadarError(400, "Не все card_ids существуют");
  if (new Set(found.map((card) => card.organization).filter(Boolean)).size < 2) {
    throw new RadarError(400, "Для тренда нужны две разные организации");
  }
  const trendId = input.id || crypto.randomUUID();
  const db = getDb();
  await db.batch([
    db.insert(trends).values({
      id: trendId, name: input.name, description: input.description,
      researcherCheck: input.researcher_check, createdAt: Date.now()
    }),
    db.insert(trendCards).values(cardIds.map((cardId) => ({ trendId, cardId })))
  ]);
  return { id: trendId, card_ids: cardIds };
}

export async function addSignal(raw: unknown) {
  const input = signalInput.parse(raw);
  const [found] = await getDb().select({ id: cards.id }).from(cards).where(eq(cards.id, input.card_id)).limit(1);
  if (!found) throw new RadarError(400, "card_id не существует");
  const signalId = input.id || crypto.randomUUID();
  try {
    await getDb().insert(weakSignals).values({
      id: signalId, cardId: input.card_id, reason: input.reason, createdAt: Date.now()
    });
  } catch (error) {
    if ((error as { code?: string })?.code === "23505" || String(error).includes("weak_signals_card_unique")) throw new RadarError(409, "Для этой карточки уже есть слабый сигнал");
    throw error;
  }
  return { id: signalId, card_id: input.card_id };
}

export class RadarError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function writeError(error: unknown) {
  if (error instanceof RadarError) return { status: error.status, message: error.message };
  if (error instanceof z.ZodError) return { status: 400, message: error.issues.map((issue) => issue.message).join("; ") };
  return { status: 500, message: "Ошибка записи" };
}

export async function getCards() {
  return getDb().select({
    id: cards.id, date: cards.date, headline: cards.headline, organization: cards.organization,
    country: cards.country, topic: cards.topic, kind: cards.kind, why: cards.why,
    sample: cards.sample, methodology: cards.methodology, data_period: cards.dataPeriod,
    url: cards.url, source: cards.source
  }).from(cards).orderBy(desc(cards.date), desc(cards.createdAt));
}

export async function getTrendsAndSignals() {
  const db = getDb();
  const allTrends = await db.select().from(trends).orderBy(desc(trends.createdAt));
  const linked = await db.select({ trendId: trendCards.trendId, card: cards })
    .from(trendCards).innerJoin(cards, eq(cards.id, trendCards.cardId));
  const signals = await db.select({ id: weakSignals.id, reason: weakSignals.reason, card: cards })
    .from(weakSignals).innerJoin(cards, eq(cards.id, weakSignals.cardId))
    .orderBy(desc(weakSignals.createdAt));
  return { trends: allTrends.map((trend) => ({
    ...trend, cards: linked.filter((item) => item.trendId === trend.id).map((item) => item.card)
  })), signals };
}
