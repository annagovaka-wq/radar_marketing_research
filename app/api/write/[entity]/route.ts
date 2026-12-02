import { WRITERS, writeRequest } from "@/lib/write-route";

export async function POST(request: Request, { params }: { params: Promise<{ entity: string }> }) {
  const { entity } = await params;
  const writer = WRITERS[entity];
  if (!writer) return Response.json({ error: "Неизвестный тип записи" }, { status: 404 });
  return writeRequest(request, writer);
}
