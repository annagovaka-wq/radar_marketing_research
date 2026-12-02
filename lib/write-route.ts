import { addCard, addTrend, addSignal, writeError } from "@/lib/radar";
import { timingSafeEqual } from "node:crypto";

type Writer = (input: unknown) => Promise<unknown>;
export const WRITERS: Record<string, Writer> = {
  cards: addCard, trends: addTrend, "weak-signals": addSignal
};

export async function writeRequest(request: Request, writer: Writer) {
  const expected = process.env.RADAR_WRITE_TOKEN;
  const provided = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const authorized = expected && provided && expected.length === provided.length &&
    timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
  if (!authorized) {
    return Response.json({ error: "Запись доступна только владельцу" }, { status: 403 });
  }
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "Недопустимый источник запроса" }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return Response.json({ error: "Ожидается application/json" }, { status: 415 });
  }
  try {
    const data = await request.json();
    return Response.json(await writer(data), { status: 201 });
  } catch (error) {
    const result = writeError(error);
    return Response.json({ error: result.message }, { status: result.status });
  }
}
