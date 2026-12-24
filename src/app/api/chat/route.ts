import { clientIp, rateLimit } from "@/lib/rateLimit";
import { llmReply, localReply, type ChatTurn } from "@/lib/clone";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!rateLimit(`chat:${clientIp(req)}`, 20, 60_000)) {
    return Response.json({ ok: false, error: "Slow down a little. Try again in a minute." }, { status: 429 });
  }
  let body: { messages?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Bad request." }, { status: 400 });
  }
  const raw = Array.isArray(body.messages) ? body.messages : [];
  const history: ChatTurn[] = raw
    .filter((m): m is ChatTurn => !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }))
    .slice(-8);
  const last = history[history.length - 1];
  if (!last || last.role !== "user" || !last.content.trim()) {
    return Response.json({ ok: false, error: "Ask me something first." }, { status: 400 });
  }

  const llm = await llmReply(history);
  if (llm) return Response.json({ ok: true, reply: llm, mode: "llm" });
  return Response.json({ ok: true, reply: localReply(last.content), mode: "local" });
}
