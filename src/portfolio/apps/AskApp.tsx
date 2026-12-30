"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ai } from "../data/portfolioData";
import { useOpenApp } from "./appDefs";
import { askAssistant, type ChatMessage } from "../utils/assistant";
import { TextLoader } from "../components/TextLoader";
import { ParticleAgent, type ParticleAgentState } from "../components/ui/particle-agent";

const mono = 'Monaco, "Lucida Console", ui-monospace, "Courier New", monospace';
const STARTERS = ["What have you built?", "What are you good at?", "How do I reach you?"];

export default function AskApp() {
  const openApp = useOpenApp();
  const [log, setLog] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // The figure reflects the same interaction as the chat: listening while the
  // question box is focused and thinking while a reply is being requested.
  const agentState: ParticleAgentState = busy
    ? "thinking"
    : inputFocused
      ? "listening"
      : "idle";
  const agentLabel = busy ? "Thinking…" : inputFocused ? "Listening…" : "Ready to ask";

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [log, busy]);

  async function ask(text: string) {
    const q = text.trim().slice(0, 500);
    if (!q || busy) return;
    const next: ChatMessage[] = [...log, { role: "user", content: q }];
    setLog(next);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const reply = await askAssistant(next.slice(-8));
      setLog([...next, { role: "assistant", content: reply }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something broke. Try again.");
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(input);
  }

  return (
    <div className="flex h-full min-h-0 flex-col text-[13px]" style={{ fontFamily: mono }}>
      <div className="relative h-32 shrink-0 overflow-hidden border-b-2 border-black bg-black">
        <ParticleAgent state={agentState} className="absolute inset-0" />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <div>
            <p className="font-chicago text-[12px] font-bold tracking-[0.08em] text-white">DIGITAL KARTIK</p>
            <p className="mt-0.5 text-[9px] uppercase tracking-[0.12em] text-white/50">AI counterpart · portfolio only</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2 py-1 text-[9px] uppercase tracking-[0.08em] text-white/70 backdrop-blur-sm">
            <span className={`h-1.5 w-1.5 rounded-full ${busy ? "bg-[#e7ad5a]" : "bg-white/70"}`} aria-hidden="true" />
            {agentLabel}
          </span>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto bg-white p-3 leading-[1.55] select-text" aria-live="polite" aria-label="Conversation with Kartik">
        {log.length === 0 && (
          <div className="text-black/70">
            <p>
              {ai.name} here. I&apos;m a bot that answers as Kartik, using only what&apos;s on this site.
            </p>
            <p className="mt-2 flex flex-wrap gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void ask(s)}
                  className="border border-black bg-[#efefef] px-2 py-0.5 text-[12px] hover:bg-black hover:text-white"
                >
                  {s}
                </button>
              ))}
            </p>
          </div>
        )}
        {log.map((m, i) => (
          <p key={i} className="mb-2 whitespace-pre-wrap">
            <b className={m.role === "user" ? "text-black/60" : ""}>{m.role === "user" ? "you" : "kartik"}:</b> {m.content}
          </p>
        ))}
        {busy && <TextLoader text="Kartik is typing…" variant="sunset" textColor="#29271f" className="mt-2" />}
        {error && (
          <p className="text-[#a00]">
            {error}{" "}
            <button type="button" className="underline" onClick={() => openApp("mail")}>
              Write to the real one
            </button>
          </p>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={onSubmit} className="flex shrink-0 gap-2 border-t-2 border-black bg-[#d9d9d9] p-2">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
          maxLength={500}
          placeholder="Ask something…"
          aria-label="Your question"
          className="min-w-0 flex-1 border-2 border-black bg-white px-2 py-1 outline-none focus:bg-[#fffdea]"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="border-2 border-black bg-[#e6e6e6] px-3 text-[13px] shadow-[2px_2px_0_#000] enabled:hover:bg-black enabled:hover:text-white disabled:text-black/40"
        >
          Send
        </button>
      </form>
      <div className="flex shrink-0 items-center justify-between border-t-2 border-black bg-[#d9d9d9] px-2 py-0.5 text-[11px] text-black/60">
        <span>Bot, not the real me. It can be wrong.</span>
        <button type="button" className="underline" onClick={() => openApp("mail")}>
          Write to me instead
        </button>
      </div>
    </div>
  );
}
