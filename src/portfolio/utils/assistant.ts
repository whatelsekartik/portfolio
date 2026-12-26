export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Sends the conversation to /api/chat. The server uses the Apps Script/Groq
 * backend when APPS_SCRIPT_URL is configured, with the existing local fallback
 * otherwise. No API key is exposed; the browser calls only same-origin API routes.
 */
export async function askAssistant(messages: ChatMessage[]): Promise<string> {
  let data: { ok?: boolean; reply?: string; error?: string };
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
      signal: AbortSignal.timeout(30_000),
    });
    data = await res.json();
  } catch {
    throw new Error("Couldn't reach the bot. Check your connection and try again.");
  }
  if (!data.ok || !data.reply) throw new Error(data.error || "The bot didn't answer. Try again.");
  return data.reply;
}
