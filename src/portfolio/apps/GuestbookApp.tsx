"use client";
import { DailyActivityCalendarWidget } from "../components/DailyActivityCalendarWidget";
import { JournalWritingCard } from "../components/JournalWritingCard";
import Pen from "./Pen";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { encode, decode, type Stroke } from "./ink";
import styles from "./Guestbook.module.css";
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

const buttonClass =
  "border-2 border-black bg-[#e7dfcf] px-3 py-1 font-mono text-[12px] font-bold shadow-[2px_2px_0_#29271f] transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#e7dfcf] disabled:hover:text-black";
const fieldClass =
  "w-full border-2 border-black bg-white px-2 py-1 font-mono text-[12px] outline-none placeholder:text-black/30 focus:bg-[#fffdea]";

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
  const [notice, setNotice] = useState<{ text: string; bad?: boolean } | null>(
    null,
  );
  const alive = useRef(true);

  const requestEntries = useCallback(async (): Promise<Entry[]> => {
    const response = await fetch("/api/guestbook", {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const data = (await response
      .json()
      .catch(() => null)) as GuestbookResponse | null;
    if (!response.ok || !data?.ok || !Array.isArray(data.entries)) {
      throw new Error(data?.error || "The guestbook could not be loaded.");
    }
    return data.entries;
  }, []);

  const reportLoadError = useCallback(
    (error: unknown) => {
      const messageText =
        error instanceof Error
          ? error.message
          : "The guestbook could not be loaded.";
      setLoadError(messageText);
      showToast({
        title: "Guestbook unavailable",
        description: messageText,
        tone: "error",
      });
    },
    [showToast],
  );

  useEffect(() => {
    let cancelled = false;
    alive.current = true;
    requestEntries()
      .then((items) => {
        if (cancelled) return;
        setEntries(items);
        setLoadError("");
      })
      .catch((error: unknown) => {
        if (!cancelled) reportLoadError(error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      alive.current = false;
    };
  }, [requestEntries, reportLoadError]);

  function refresh() {
    setLoading(true);
    setLoadError("");
    requestEntries()
      .then((items) => {
        if (!alive.current) return;
        setEntries(items);
        setLoadError("");
      })
      .catch((error: unknown) => {
        if (alive.current) reportLoadError(error);
      })
      .finally(() => {
        if (alive.current) setLoading(false);
      });
  }

  async function handleSubmit(
    event: FormEvent,
    cleanName: string,
    cleanMessage: string,
  ) {
    event.preventDefault();
    if (!cleanName || !cleanMessage || sending || loading) return;

    const wait = secondsLeft();
    if (wait > 0) {
      setNotice({
        text: `Please wait ${wait}s before signing again.`,
        bad: true,
      });
      return;
    }

    const entry: Entry = {
      name: cleanName,
      message: cleanMessage,
      date: new Date().toISOString().slice(0, 10),
    };
    setSending(true);
    setNotice(null);
    try {
      const response = await fetch("/api/guestbook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: cleanName,
          message: cleanMessage,
          website: trap,
        }),
      });
      const data = (await response
        .json()
        .catch(() => null)) as GuestbookResponse | null;
      if (!response.ok || !data?.ok)
        throw new Error(data?.error || "The entry could not be saved.");

      setEntries((current) => [entry, ...current]);
      setStrokes([]);
      setPreview("");
      setName("");
      setMessage("");
      setTrap("");
      setNotice({ text: "Thanks for signing!" });
      showToast({
        title: "Thanks for signing",
        description: "Your entry was added to the guestbook.",
        tone: "success",
      });
      try {
        localStorage.setItem(LAST_POST_KEY, String(Date.now()));
      } catch {
        /* storage is optional */
      }
    } catch (error) {
      const messageText =
        error instanceof Error
          ? error.message
          : "The entry could not be saved.";
      setNotice({ text: messageText, bad: true });
      showToast({
        title: "Could not save entry",
        description: messageText,
        tone: "error",
      });
    } finally {
      setSending(false);
    }
  }

  const today = useMemo(() => new Date(), []);

  const activeDays = useMemo(() => {
    const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
    return entries
      .filter((entry) => entry.date.startsWith(month))
      .map((entry) => Number(entry.date.slice(8, 10)))
      .filter((day) => Number.isInteger(day) && day > 0);
  }, [entries, today]);

  const [mode, setMode] = useState("Journal");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [preview, setPreview] = useState("");
  const [style, setStyle] = useState(3);
  const pointer = useRef<number | null>(null);
  const drawing = mode === "Draw",
    typing = mode === "Handwriting";
  const ink = useMemo(() => encode(strokes), [strokes]);
  const busy = loading || sending;
  function point(e: React.PointerEvent<SVGSVGElement>): [number, number] {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      Math.max(0, Math.min(511, ((e.clientX - r.left) * 511) / r.width)),
      Math.max(0, Math.min(126, ((e.clientY - r.top) * 126) / r.height)),
    ];
  }
  function generate() {
    if (!name.trim()) return;
    setPreview(name.trim());
    setStyle((s) => (s + 1) % 4);
    setNotice(null);
  }
  const journalDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="@container flex min-h-full flex-col gap-3 bg-[#fffaf0] p-3 font-mono text-[12px] text-[#29271f]">
      <header className="flex items-center justify-between gap-3 border-b-2 border-black pb-2">
        <div>
          <p className="font-chicago text-[18px] font-bold leading-none">
            Guestbook
          </p>
          <p className="mt-1 text-[9px] text-black/55">
            Leave a note, draw a doodle or sign your name.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={busy}
          className="border border-black bg-[#f0e6d3] px-2 py-1 text-[10px] hover:bg-black hover:text-white disabled:opacity-40"
        >
          Refresh
        </button>
      </header>

      <div className="grid gap-3 items-start @min-[490px]:grid-cols-[176px_minmax(0,1fr)]">
        <DailyActivityCalendarWidget
          className="@max-[490px]:order-last @max-[490px]:justify-self-center"
          activeDays={activeDays}
          highlightDay={today.getDate()}
        />
        <form
          className="flex min-w-0 flex-col gap-2"
          onSubmit={(e) => {
            if (typing && !preview) {
              e.preventDefault();
              generate();
              return;
            }
            void handleSubmit(
              e,
              drawing ? "Sketch" : typing ? preview : name.trim(),
              drawing ? ink : typing ? "hand1:" + style : message.trim(),
            );
          }}
        >
          <input
            hidden
            name="website"
            value={trap}
            onChange={(e) => setTrap(e.target.value)}
          />

          <div
            role="group"
            aria-label="Entry type"
            className="flex border-2 border-black bg-[#e7dfcf]"
          >
            {["Journal", "Draw", "Handwriting"].map((label) => (
              <button
                type="button"
                key={label}
                disabled={sending}
                aria-pressed={mode === label}
                className="flex-1 border-r border-black px-1 py-1 font-mono text-[11px] font-bold last:border-0 hover:bg-[#f0e6d3] aria-pressed:bg-black aria-pressed:text-white"
                onClick={() => {
                  setMode(label);
                  setNotice(null);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {!drawing && (
            <label className="flex flex-col gap-1 text-[10px] font-bold text-black/65">
              {typing ? "Text to write" : "Your name"}
              <input
                className={fieldClass}
                disabled={sending}
                required
                maxLength={MAX_NAME}
                placeholder={
                  typing ? "Your name or a little hello" : "Your name"
                }
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setPreview("");
                }}
              />
            </label>
          )}
          {mode === "Journal" ? (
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
          ) : (
            <div className="overflow-hidden border-2 border-black bg-white shadow-[3px_3px_0_#29271f]">
              <div className="border-b-2 border-black bg-[#e7dfcf] px-3 py-2">
                <p className="font-chicago text-[13px] font-bold leading-tight">
                  {drawing ? "Sketch pad" : "Signature preview"}
                </p>
                <p className="mt-1 text-[9px] leading-none text-black/60">
                  {journalDate}
                </p>
              </div>
              <div className={styles.paper}>
                {drawing ? (
                  <svg
                    className={styles.pad}
                    aria-label="Draw your signature or a doodle"
                    viewBox="0 0 511 126"
                    preserveAspectRatio="none"
                    onPointerDown={(e) => {
                      if (
                        sending ||
                        e.button !== 0 ||
                        pointer.current !== null ||
                        strokes.length >= 80
                      )
                        return;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      pointer.current = e.pointerId;
                      const p = point(e);
                      setStrokes((old) => [...old, [p]]);
                      setNotice(null);
                    }}
                    onPointerMove={(e) => {
                      if (pointer.current !== e.pointerId) return;
                      const p = point(e);
                      setStrokes((old) => {
                        const line = old.at(-1);
                        if (!line || line.length >= 1000) return old;
                        const [x, y] = line[line.length - 1];
                        if (Math.hypot(p[0] - x, p[1] - y) < 1.8) return old;
                        return [...old.slice(0, -1), [...line, p]];
                      });
                    }}
                    onLostPointerCapture={(e) => {
                      if (pointer.current === e.pointerId)
                        pointer.current = null;
                    }}
                  >
                    {!ink && (
                      <text
                        x="255"
                        y="69"
                        textAnchor="middle"
                        fontSize="19"
                        fill="#636059"
                      >
                        Draw here
                      </text>
                    )}
                    <Paths lines={decode(ink)} />
                  </svg>
                ) : (
                  <div className={styles.preview}>
                    {preview ? (
                      <Writing key={style} value={preview} variant={style} />
                    ) : (
                      <span className="text-[11px] text-black/55">
                        Your handwriting will appear here.
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t-2 border-black bg-[#e7dfcf] px-2 py-1.5 text-[10px]">
                {drawing ? (
                  <>
                    <button
                      className={styles.tool}
                      type="button"
                      disabled={sending || !ink}
                      onClick={() => setStrokes((s) => s.slice(0, -1))}
                    >
                      Undo
                    </button>
                    <button
                      className={styles.tool}
                      type="button"
                      disabled={sending || !ink}
                      onClick={() => setStrokes([])}
                    >
                      Clear
                    </button>
                    <span className="ml-auto">{strokes.length}/80 strokes</span>
                  </>
                ) : (
                  <>
                    <button
                      className={styles.tool}
                      type="button"
                      disabled={sending || !name.trim()}
                      onClick={generate}
                    >
                      {preview ? "Write again" : "Write it"}
                    </button>
                    {preview && (
                      <span className="ml-auto">Style {style + 1}/4</span>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className={buttonClass}
              disabled={
                busy ||
                (drawing
                  ? !ink
                  : typing
                    ? !preview
                    : !name.trim() || !message.trim())
              }
            >
              {sending ? "Signing…" : "Sign guestbook"}
            </button>
            {mode === "Journal" && (
              <span className="text-[9px] text-black/50">
                {message.length}/{MAX_MESSAGE}
              </span>
            )}
          </div>
          {drawing && (
            <p className="text-[10px] text-black/65">
              Public drawing. Avoid using your legal signature.
            </p>
          )}
          {notice && (
            <p
              role={notice.bad ? "alert" : "status"}
              aria-live={notice.bad ? "assertive" : "polite"}
              className={
                notice.bad
                  ? "text-[10px] text-[#a00]"
                  : "text-[10px] text-[#66704a]"
              }
            >
              {notice.text}
            </p>
          )}
        </form>
      </div>

      {loading && (
        <p
          role="status"
          className="border border-dashed border-black/35 bg-[#f0e6d3] p-3 text-[10px] text-black/60"
        >
          Loading messages…
        </p>
      )}
      {loadError && !loading && (
        <div
          role="alert"
          className="border-2 border-[#a00] bg-[#fff4e8] p-3 text-[10px] text-[#a00]"
        >
          <p>{loadError}</p>
          <button type="button" onClick={refresh} className="mt-2 underline">
            Try again
          </button>
        </div>
      )}
      {!loading && !loadError && entries.length === 0 && (
        <p className="text-[10px] text-black/55">
          No messages yet. Be the first to sign!
        </p>
      )}

      <ul className="flex flex-col gap-2" aria-label="Guestbook entries">
        {entries.map((entry, index) => {
          const lines = entry.name === "Sketch" ? decode(entry.message) : [];
          const hand = /^hand1:[0-3]$/.test(entry.message);
          return (
            <li
              key={entry.date + "-" + index}
              className="border-2 border-black/25 bg-[#f8f0e1] p-2"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-chicago text-[13px] font-bold break-words">
                  {hand ? "Signature" : entry.name}
                </p>
                <time
                  className="shrink-0 text-[9px] text-black/50"
                  dateTime={entry.date}
                >
                  {entry.date}
                </time>
              </div>
              {lines.length ? (
                <svg
                  className="w-full max-w-[300px] aspect-[5/2]"
                  preserveAspectRatio="none"
                  viewBox="0 0 511 126"
                  role="img"
                  aria-label="Visitor drawing"
                >
                  <Paths lines={lines} />
                </svg>
              ) : hand ? (
                <div className={styles.signature}>
                  <Writing
                    value={entry.name}
                    variant={Number(entry.message.at(-1))}
                  />
                </div>
              ) : (
                <p className="mt-1 whitespace-pre-wrap break-words font-serif text-[12px] leading-relaxed">
                  {entry.message}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-auto text-[9px] leading-relaxed text-black/45">
        Entries are stored in the portfolio Entries sheet. Hidden rows are not
        shown.
      </p>
    </div>
  );
}

function Paths({ lines }: { lines: Stroke[] }) {
  return (
    <g
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      {lines.map((line, i) => (
        <path key={i} d={"M" + line.join(" L") + "l.01 0"} />
      ))}
    </g>
  );
}

function Writing({ value, variant }: { value: string; variant: number }) {
  if (/^[A-Za-z !.]+$/.test(value))
    return <Pen value={value} variant={variant} />;
  return (
    <div
      className={styles.writing}
      style={{
        fontFamily:
          ["Bradley Hand", "Segoe Print", "Comic Sans MS", "Chalkboard SE"][
            variant
          ] + ', "Segoe Print", "Bradley Hand", cursive',
        fontSize: Math.min(21, 135 / Array.from(value).length) + "cqw",
      }}
    >
      {Array.from(value).map((letter, i) => (
        <span
          key={i}
          style={{
            transform:
              "rotate(" +
              (((i * 17 + variant * 5) % 11) - 5) +
              "deg) translateY(" +
              (((i * 3 + variant) % 7) - 3) +
              "%)",
          }}
        >
          {letter}
        </span>
      ))}
    </div>
  );
}
