import { appsScriptEndpoint, postAppsScript } from "@/lib/appsScript";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { llmReply, localReply, type ChatTurn } from "@/lib/clone";
import { aiContext } from "@/portfolio/data/aiContext";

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

  // Prefer a server-side Groq key when one is configured (for example, in
  // Vercel). Apps Script remains a fallback for deployments that use it.
  const llm = await llmReply(history);
  if (llm) return Response.json({ ok: true, reply: llm, mode: "llm" });

  // Use Apps Script/Groq when no direct Groq reply is available. The browser
  // never calls Apps Script directly, so there is no CORS preflight to fail.
  if (appsScriptEndpoint()) {
    try {
      const data = await postAppsScript({
        action: "chat",
        messages: JSON.stringify(history),
        context: aiContext(),
      });
      if (!data.ok || !data.reply) {
        return Response.json(
          { ok: false, error: data.error || "The assistant didn't answer. Try again." },
          { status: 502 }
        );
      }
      return Response.json({ ok: true, reply: data.reply, mode: "apps-script" });
    } catch {
      return Response.json(
        { ok: false, error: "The Apps Script assistant couldn't be reached. Try again." },
        { status: 502 }
      );
    }
  }

  // Local portfolio-only fallback when neither backend is available.
  return Response.json({ ok: true, reply: localReply(last.content), mode: "local" });
}
