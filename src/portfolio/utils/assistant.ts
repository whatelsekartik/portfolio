export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Sends the conversation to /api/chat. The server builds the "clone" prompt from
 * portfolioData.ts and holds the LLM key, so nothing secret reaches the browser.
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
