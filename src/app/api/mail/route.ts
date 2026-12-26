import { desc } from "drizzle-orm";
import { appsScriptEndpoint, postAppsScript } from "@/lib/appsScript";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { socials } from "@/portfolio/data/portfolioData";

export const dynamic = "force-dynamic";

const SUBJECT = "Message from your portfolio";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ForwardResult = { delivered: boolean; warning?: string; error?: string };

async function forward(body: string, replyTo: string | null): Promise<ForwardResult> {
  if (appsScriptEndpoint()) {
    try {
      const data = await postAppsScript({ action: "mail", body, replyTo: replyTo || "" });
      if (!data.ok) return { delivered: false, error: data.error || "The mail service couldn't send that." };
      return { delivered: Boolean(data.delivered), warning: data.warning };
    } catch {
      return { delivered: false, error: "The Apps Script mail service couldn't be reached. Try again." };
    }
  }

  // Existing fallback for deployments that have not wired Apps Script yet.
  const key = process.env.RESEND_API_KEY;
  if (!key) return { delivered: false };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "Portfolio <onboarding@resend.dev>",
        to: [process.env.MAIL_TO || socials.email],
        subject: SUBJECT,
        text: `${body}\n\n${replyTo ? `Reply to: ${replyTo}` : "(no reply address given)"}`,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    return { delivered: res.ok };
  } catch {
    return { delivered: false };
  }
}

export async function POST(req: Request) {
  let data: { body?: unknown; replyTo?: unknown; website?: unknown };
  try {
    data = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Bad request." }, { status: 400 });
  }
  // Honeypot: real visitors never see this field.
  if (typeof data.website === "string" && data.website) return Response.json({ ok: true, delivered: true });

  const body = typeof data.body === "string" ? data.body.trim() : "";
  const replyTo = typeof data.replyTo === "string" && data.replyTo.trim() ? data.replyTo.trim().slice(0, 200) : null;
  if (body.length < 2) return Response.json({ ok: false, error: "The message is empty." }, { status: 400 });
  if (body.length > 4000) return Response.json({ ok: false, error: "That's over 4000 characters. Trim it a bit." }, { status: 400 });
  if (replyTo && !EMAIL.test(replyTo)) return Response.json({ ok: false, error: "That reply address doesn't look right." }, { status: 400 });
  if (!rateLimit(`mail:${clientIp(req)}`, 4, 60 * 60_000)) {
    return Response.json({ ok: false, error: "You've sent a few already. Try again later." }, { status: 429 });
  }

  const useAppsScript = Boolean(appsScriptEndpoint());
  const result = await forward(body, replyTo);
  if (result.error) return Response.json({ ok: false, error: result.error }, { status: 502 });

  // Apps Script keeps its own private Mail tab. Only use the Postgres fallback
  // when the Apps Script endpoint is not configured.
  if (!useAppsScript) {
    try {
      await db.insert(messages).values({ body, replyTo, delivered: result.delivered });
    } catch {
      if (!result.delivered) return Response.json({ ok: false, error: "Couldn't save that. Try again in a bit." }, { status: 500 });
    }
  }
  return Response.json({ ok: true, delivered: result.delivered, warning: result.warning });
}

/** Read the inbox: GET /api/mail with `Authorization: Bearer $ADMIN_TOKEN`. Disabled unless ADMIN_TOKEN is set. */
export async function GET(req: Request) {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return new Response("Not found", { status: 404 });
  if (req.headers.get("authorization") !== `Bearer ${token}`) return new Response("Unauthorized", { status: 401 });
  const rows = await db.select().from(messages).orderBy(desc(messages.createdAt)).limit(200);
  return Response.json({ messages: rows });
}
