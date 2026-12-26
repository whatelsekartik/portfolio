"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import { DailyActivityCalendarWidget } from "../components/DailyActivityCalendarWidget";
import { JournalWritingCard } from "../components/JournalWritingCard";
import { useToast } from "../context/ToastContext";

interface Entry {
  name: string;
  message: string;
  date: string;
}

interface GuestbookResponse {
  ok?: boolean;
  entries?: Entry[];
  error?: string;
}

const MAX_NAME = 40;
const MAX_MESSAGE = 280;
const COOLDOWN_MS = 30_000;
const LAST_POST_KEY = "mac-portfolio-guestbook-last";

const buttonClass = "border-2 border-black bg-[#e7dfcf] px-3 py-1 font-mono text-[12px] font-bold shadow-[2px_2px_0_#29271f] transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#e7dfcf] disabled:hover:text-black";
const fieldClass = "w-full border-2 border-black bg-white px-2 py-1 font-mono text-[12px] outline-none placeholder:text-black/30 focus:bg-[#fffdea]";

function secondsLeft() {
  try {
    const last = Number(localStorage.getItem(LAST_POST_KEY) ?? 0);
    return Math.max(0, Math.ceil((last + COOLDOWN_MS - Date.now()) / 1000));
  } catch {
    return 0;
  }
}

export default function GuestbookApp() {
  const { showToast } = useToast();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [trap, setTrap] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; bad?: boolean } | null>(null);
  const alive = useRef(true);
  const today = useMemo(() => new Date(), []);

  const requestEntries = useCallback(async (): Promise<Entry[]> => {
    const response = await fetch("/api/guestbook", {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const data = (await response.json().catch(() => null)) as GuestbookResponse | null;
    if (!response.ok || !data?.ok || !Array.isArray(data.entries)) {
      throw new Error(data?.error || "The guestbook could not be loaded.");
    }
    return data.entries;
  }, []);

  const reportLoadError = useCallback((error: unknown) => {
    const messageText = error instanceof Error ? error.message : "The guestbook could not be loaded.";
    setLoadError(messageText);
    showToast({ title: "Guestbook unavailable", description: messageText, tone: "error" });
  }, [showToast]);

  useEffect(() => {
    let cancelled = false;
    alive.current = true;
    requestEntries()
      .then((items) => {
        if (cancelled) return;
        setEntries(items);
        setLoadError("");
      })
      .catch((error: unknown) => { if (!cancelled) reportLoadError(error); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; alive.current = false; };
  }, [requestEntries, reportLoadError]);

  const activeDays = useMemo(() => {
    const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
    return entries
      .filter((entry) => entry.date.startsWith(month))
      .map((entry) => Number(entry.date.slice(8, 10)))
      .filter((day) => Number.isInteger(day) && day > 0);
  }, [entries, today]);

  function refresh() {
    setLoading(true);
    setLoadError("");
    requestEntries()
      .then((items) => {
        if (!alive.current) return;
        setEntries(items);
        setLoadError("");
      })
      .catch((error: unknown) => { if (alive.current) reportLoadError(error); })
      .finally(() => { if (alive.current) setLoading(false); });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanMessage = message.trim();
    if (!cleanName || !cleanMessage || sending) return;

    const wait = secondsLeft();
    if (wait > 0) {
      setNotice({ text: `Please wait ${wait}s before signing again.`, bad: true });
      return;
    }

    const entry: Entry = { name: cleanName, message: cleanMessage, date: new Date().toISOString().slice(0, 10) };
    setSending(true);
    setNotice(null);
    try {
      const response = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: cleanName, message: cleanMessage, website: trap }),
      });
      const data = (await response.json().catch(() => null)) as GuestbookResponse | null;
      if (!response.ok || !data?.ok) throw new Error(data?.error || "The entry could not be saved.");

      setEntries((current) => [entry, ...current]);
      setName("");
      setMessage("");
      setTrap("");
      setNotice({ text: "Thanks for signing!" });
      showToast({ title: "Thanks for signing", description: "Your message was added to the guestbook.", tone: "success" });
      try { localStorage.setItem(LAST_POST_KEY, String(Date.now())); } catch { /* storage is optional */ }
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "The entry could not be saved.";
      setNotice({ text: messageText, bad: true });
      showToast({ title: "Could not save entry", description: messageText, tone: "error" });
    } finally {
      setSending(false);
    }
  }

  const journalDate = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="flex min-h-full flex-col gap-3 bg-[#fffaf0] p-3 font-mono text-[12px] text-[#29271f]">
      <header className="flex items-center justify-between gap-3 border-b-2 border-black pb-2">
        <div>
          <p className="font-chicago text-[18px] font-bold leading-none">Guestbook</p>
          <p className="mt-1 text-[9px] text-black/55">Leave a note in the portable Entries sheet.</p>
        </div>
        <button type="button" onClick={refresh} disabled={loading} className="border border-black bg-[#f0e6d3] px-2 py-1 text-[10px] hover:bg-black hover:text-white disabled:opacity-40">Refresh</button>
      </header>

      <div className="grid gap-3 sm:grid-cols-[176px_minmax(0,1fr)]">
        <DailyActivityCalendarWidget activeDays={activeDays} highlightDay={today.getDate()} />
        <form onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-2">
          <label className="flex flex-col gap-1 text-[10px] font-bold text-black/65">
            Your name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={MAX_NAME}
              required
              disabled={sending}
              aria-label="Your name"
              placeholder="Your name"
              className={fieldClass}
            />
          </label>
          <JournalWritingCard
            title="Guestbook journal"
            date={journalDate}
            value={message}
            onChange={setMessage}
            maxLength={MAX_MESSAGE}
            required
            disabled={sending}
            placeholder="Write freely. No edits, no judgment…"
            className="w-full"
          />
          <input
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={trap}
            onChange={(event) => setTrap(event.target.value)}
            className="absolute left-[-9999px] h-0 w-0 opacity-0"
            name="website"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button type="submit" disabled={sending || !name.trim() || !message.trim()} className={buttonClass}>
              {sending ? "Signing…" : "Sign guestbook"}
            </button>
            <span className="text-[9px] text-black/50">{message.length}/{MAX_MESSAGE}</span>
          </div>
          {notice && <p role={notice.bad ? "alert" : "status"} aria-live={notice.bad ? "assertive" : "polite"} className={notice.bad ? "text-[10px] text-[#a00]" : "text-[10px] text-[#66704a]"}>{notice.text}</p>}
        </form>
      </div>

      {loading && <p role="status" className="border border-dashed border-black/35 bg-[#f0e6d3] p-3 text-[10px] text-black/60">Loading messages…</p>}
      {loadError && !loading && (
        <div role="alert" className="border-2 border-[#a00] bg-[#fff4e8] p-3 text-[10px] text-[#a00]">
          <p>{loadError}</p>
          <button type="button" onClick={refresh} className="mt-2 underline">Try again</button>
        </div>
      )}
      {!loading && !loadError && entries.length === 0 && <p className="text-[10px] text-black/55">No messages yet. Be the first to sign!</p>}

      <ul className="flex flex-col gap-2" aria-label="Guestbook entries">
        {entries.map((entry, index) => (
          <li key={`${entry.date}-${index}`} className="border-2 border-black/25 bg-[#f8f0e1] p-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-chicago text-[13px] font-bold break-words">{entry.name}</p>
              <time className="shrink-0 text-[9px] text-black/50" dateTime={entry.date}>{entry.date}</time>
            </div>
            <p className="mt-1 whitespace-pre-wrap break-words font-serif text-[12px] leading-relaxed">{entry.message}</p>
          </li>
        ))}
      </ul>
      <p className="mt-auto text-[9px] leading-relaxed text-black/45">Entries are stored in the portfolio Entries sheet. Hidden rows are not shown.</p>
    </div>
  );
}
