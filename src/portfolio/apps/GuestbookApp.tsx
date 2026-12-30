"use client";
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

  const [mode, setMode] = useState("Draw");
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
  return (
    <div className={styles.book}>
      <form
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

        <div role="group" aria-label="Entry type" className={styles.tabs}>
          {["Draw", "Journal", "Handwriting"].map((label, i) => (
            <button
              type="button"
              key={label}
              disabled={sending}
              aria-pressed={mode === label}
              onClick={() => {
                setMode(label);
                setNotice(null);
              }}
            >
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              >
                <path
                  d={
                    [
                      "M2 14l1-4 9-9 3 3-9 9-4 1ZM10 3l3 3",
                      "M3 1.5h10v13H3zM6 5h5M6 8h5M6 11h3",
                      "M1 12Q8 -4 8 3Q8 7 3 11Q3 16 10 8Q8 14 15 10",
                    ][i]
                  }
                />
              </svg>
              {label}
            </button>
          ))}
        </div>
        {!drawing && (
          <input
            className={styles.field}
            aria-label={typing ? "Text to write" : "Your name"}
            placeholder={typing ? "Type a name or a few words" : "Your name"}
            required
            disabled={sending}
            maxLength={MAX_NAME}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setPreview("");
            }}
          />
        )}
        {drawing ? (
          <div className={styles.canvas}>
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
                if (pointer.current === e.pointerId) pointer.current = null;
              }}
            >
              <Paths lines={decode(ink)} />
            </svg>
            {!ink && (
              <div className={styles.hint}>
                <svg
                  aria-hidden="true"
                  width="64"
                  height="30"
                  viewBox="0 0 64 30"
                >
                  <path
                    d="M2 24C13 22 32 0 24 3S4 34 22 22S33 9 32 16S27 27 38 19S37 25 48 20Q54 18 62 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
                Draw here
              </div>
            )}
          </div>
        ) : typing ? (
          preview && (
            <div className={styles.preview}>
              <Writing key={style} value={preview} variant={style} />
            </div>
          )
        ) : (
          <textarea
            className={styles.field}
            aria-label="Journal entry"
            placeholder="Leave a note…"
            value={message}
            disabled={sending}
            maxLength={MAX_MESSAGE}
            required
            onChange={(e) => setMessage(e.target.value)}
          />
        )}
        <div className={styles.actions}>
          {drawing && ink && (
            <>
              <button
                type="button"
                disabled={sending}
                onClick={() => setStrokes((s) => s.slice(0, -1))}
              >
                Undo
              </button>
              <button
                type="button"
                disabled={sending}
                onClick={() => setStrokes([])}
              >
                Clear
              </button>
            </>
          )}
          {drawing && !ink && <span>Public doodles only</span>}
          {drawing && strokes.length === 80 && (
            <span>Stroke limit reached</span>
          )}
          {mode === "Journal" && (
            <span>
              {message.length} / {MAX_MESSAGE}
            </span>
          )}
          {typing && preview && (
            <button type="button" disabled={sending} onClick={generate}>
              Write again
            </button>
          )}
          {typing && !preview ? (
            <button
              className={styles.primary}
              type="submit"
              disabled={!name.trim()}
            >
              Write it
            </button>
          ) : (
            <button
              type="submit"
              className={styles.primary}
              disabled={
                busy ||
                (drawing ? !ink : !name.trim() || (!typing && !message.trim()))
              }
            >
              {sending ? "Signing…" : "Sign guestbook"}
            </button>
          )}
        </div>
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
      {loading ? (
        <p role="status">Loading entries…</p>
      ) : loadError ? (
        <p role="alert">
          {loadError}{" "}
          <button type="button" className="underline" onClick={refresh}>
            Try again
          </button>
        </p>
      ) : !entries.length ? (
        <p>Be the first to sign.</p>
      ) : null}
      {entries.length > 0 && <h2>Recent entries</h2>}
      <ul aria-label="Guestbook entries">
        {entries.map((entry, index) => {
          const lines = entry.name === "Sketch" ? decode(entry.message) : [];
          const hand = /^hand1:[0-3]$/.test(entry.message);
          return (
            <li key={entry.date + "-" + index}>
              <time dateTime={entry.date}>{entry.date}</time>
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
                <div className={styles.note}>
                  <strong className="font-chicago">{entry.name}</strong>
                  <p>{entry.message}</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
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
