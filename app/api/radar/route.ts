import { getCards, getTrendsAndSignals } from "@/lib/radar";

export const dynamic = "force-dynamic";

export async function GET() {
  const [cards, { trends, signals }] = await Promise.all([
    getCards(),
    getTrendsAndSignals()
  ]);
  return Response.json({ cards, trends, signals }, {
    headers: { "Cache-Control": "no-store" }
  });
}
