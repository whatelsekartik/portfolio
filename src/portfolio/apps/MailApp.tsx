"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { socials } from "../data/portfolioData";

const DRAFT_KEY = "portfolio-mail-draft-v1";
const MAX = 4000;
const TO = `Kartik Gaikwad <${socials.email}>`;
const SUBJECT = "Message from your portfolio";

const mono = 'Monaco, "Lucida Console", ui-monospace, "Courier New", monospace';
const tool =
  "border-2 border-black bg-[#e6e6e6] px-3 py-0.5 text-[13px] shadow-[2px_2px_0_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none enabled:hover:bg-black enabled:hover:text-white disabled:text-black/40 disabled:shadow-[2px_2px_0_rgba(0,0,0,0.35)]";

type Status = "idle" | "sending" | "sent" | "error";
type MailResponse = { ok?: boolean; delivered?: boolean; error?: string; warning?: string };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 border-b border-black/30 px-2 py-1">
      <span className="w-[58px] shrink-0 text-right text-[13px] text-black/60">{label}</span>
      {children}
    </div>
  );
}

export default function MailApp() {
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<Status>("idle");
  const [delivered, setDelivered] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const loaded = useRef(false);

  // Restore an unsent draft, like a real mail client would.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw) as { body?: string; replyTo?: string };
        setBody(d.body ?? "");
        setReplyTo(d.replyTo ?? "");
      }
    } catch {
      /* no storage, no drafts */
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      if (body || replyTo) localStorage.setItem(DRAFT_KEY, JSON.stringify({ body, replyTo }));
      else localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
  }, [body, replyTo]);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    if (status === "sending" || !body.trim()) return;
    setStatus("sending");
    setError("");
    setWarning("");
    setDelivered(false);
    try {
      const res = await fetch("/api/mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body, replyTo, website }),
      });
      const data = (await res.json()) as MailResponse;
      if (!res.ok || !data.ok) throw new Error(data.error || "Couldn't send that.");
      setDelivered(Boolean(data.delivered));
      setWarning(data.warning || "");
      setBody("");
      setReplyTo("");
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send that.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="flex min-h-full flex-col items-center justify-center gap-4 p-6 text-center" style={{ fontFamily: mono }}>
        <div className="max-w-[320px] border-2 border-black bg-white p-4 shadow-[4px_4px_0_#000]">
          <p className="font-chicago mb-2 text-[16px]">{delivered ? "Message sent." : "Message saved."}</p>
          <p className="text-[13px] leading-relaxed">
            {delivered
              ? "It's in my inbox now."
              : "It's saved. I'll see it when I check my messages."}
          </p>
          {warning && <p className="mt-2 text-[12px] leading-relaxed text-[#a00]">{warning}</p>}
          <button type="button" className={`${tool} mt-4`} onClick={() => setStatus("idle")}>
            OK
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={send}
      className="flex min-h-full flex-col text-[14px]"
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") void send();
      }}
    >
      <div className="flex items-center gap-2 border-b-2 border-black bg-[#d9d9d9] px-2 py-1.5">
        <button type="submit" className={tool} disabled={status === "sending" || !body.trim()}>
          {status === "sending" ? "Sending…" : "Send"}
        </button>
        <button
          type="button"
          className={tool}
          disabled={status === "sending" || (!body && !replyTo)}
          onClick={() => {
            setBody("");
            setReplyTo("");
            setError("");
            setWarning("");
            setStatus("idle");
          }}
        >
          Discard
        </button>
        <span className="ml-auto text-[12px] text-black/55 max-sm:hidden">⌘/Ctrl+Enter sends</span>
      </div>

      <div className="bg-white">
        <Row label="To:">
          <span className="min-w-0 flex-1 truncate" style={{ fontFamily: mono, fontSize: 13 }} title="The recipient is fixed">
            {TO}
          </span>
        </Row>
        <Row label="From:">
          <input
            type="email"
            value={replyTo}
            onChange={(e) => setReplyTo(e.target.value)}
            placeholder="your email, if you want a reply"
            autoComplete="email"
            maxLength={200}
            className="min-w-0 flex-1 bg-transparent py-0.5 outline-none placeholder:text-black/35 focus:bg-[#fffdea]"
            style={{ fontFamily: mono, fontSize: 13 }}
          />
        </Row>
        <Row label="Subject:">
          <span className="min-w-0 flex-1 truncate" style={{ fontFamily: mono, fontSize: 13 }}>
            {SUBJECT}
          </span>
        </Row>
      </div>

      {/* Honeypot, hidden from people. */}
      <input
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        name="website"
      />

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value.slice(0, MAX))}
        placeholder={"Hi Kartik,\n\n"}
        aria-label="Message body"
        required
        className="min-h-[160px] w-full flex-1 resize-none bg-white p-3 text-[13px] leading-[1.55] outline-none focus:bg-[#fffdea]"
        style={{ fontFamily: mono }}
      />

      <div className="flex items-center gap-3 border-t-2 border-black bg-[#d9d9d9] px-2 py-1 text-[12px]">
        <span className={status === "error" ? "text-[#a00]" : "text-black/65"} role="status">
          {status === "error" ? error : status === "sending" ? "Sending…" : "Draft saved on this device"}
        </span>
        <span className="ml-auto tabular-nums text-black/55">
          {body.length}/{MAX}
        </span>
        <span className="text-black/35 max-sm:hidden">|</span>
        <a href={socials.github} target="_blank" rel="noreferrer" className="underline max-sm:hidden">
          GitHub
        </a>
        <a href={socials.linkedin} target="_blank" rel="noreferrer" className="underline max-sm:hidden">
          LinkedIn
        </a>
      </div>
    </form>
  );
}
