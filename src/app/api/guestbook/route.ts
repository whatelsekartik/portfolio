import { appsScriptEndpoint, getAppsScript, postAppsScript } from "@/lib/appsScript";
import { clientIp, rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const MAX_NAME = 40;
const MAX_MESSAGE = 280;
const MAX_ENTRIES = 100;

function unavailable(message: string, status = 503) {
  return Response.json({ ok: false, error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET() {
  if (!appsScriptEndpoint()) return unavailable("The guestbook service is not configured yet.");
  try {
    const data = await getAppsScript();
    if (!data.ok || !Array.isArray(data.entries)) {
      return unavailable(data.error || "The guestbook returned an unexpected response.", 502);
    }
    const entries = data.entries
      .filter((entry) => entry && typeof entry.date === "string" && typeof entry.name === "string" && typeof entry.message === "string")
      .map((entry) => ({ date: entry.date, name: entry.name, message: entry.message }))
      .slice(0, MAX_ENTRIES);
    return Response.json(
      { ok: true, entries },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return unavailable("The guestbook service could not be reached. Try again shortly.", 502);
  }
}

export async function POST(req: Request) {
  let data: { name?: unknown; message?: unknown; website?: unknown };
  try {
    data = await req.json();
  } catch {
    return unavailable("Bad request.", 400);
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return unavailable("Bad request.", 400);

  // Match the existing Apps Script honeypot without storing bot submissions.
  if (typeof data.website === "string" && data.website) {
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  }

  const name = typeof data.name === "string" ? data.name.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";
  if (!name || !message) return unavailable("Please enter your name and a message.", 400);
  if (name.length > MAX_NAME) return unavailable(`Names must be ${MAX_NAME} characters or fewer.`, 400);
  if (message.length > MAX_MESSAGE) return unavailable(`Messages must be ${MAX_MESSAGE} characters or fewer.`, 400);
  if (!appsScriptEndpoint()) return unavailable("The guestbook service is not configured yet.");
  if (!rateLimit(`guestbook:${clientIp(req)}`, 5, 60 * 60_000)) {
    return unavailable("You have signed recently. Please try again later.", 429);
  }

  try {
    const result = await postAppsScript({ action: "guestbook", name, message, website: "" });
    if (!result.ok) return unavailable(result.error || "The guestbook could not save that entry.", 502);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return unavailable("The guestbook service could not be reached. Try again shortly.", 502);
  }
}
