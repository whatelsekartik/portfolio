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

  const [mode, setMode] = useState("sign it myself");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [preview, setPreview] = useState("");
  const [style, setStyle] = useState(3);
  const pointer = useRef<number | null>(null);
  const drawing = mode === "sign it myself",
    typing = mode === "write it for me";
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
    <section className={styles.book}>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Caveat&family=Homemade+Apple&family=Jim+Nightshade&family=Kalam:wght@300&family=Patrick+Hand&family=Special+Elite&display=swap"
      />
      <h1>guestbook</h1>
      <nav>
        {["sign it myself", "write it for me", "leave a note"].map((label) => (
          <button
            key={label}
            disabled={sending}
            aria-pressed={mode === label}
            onClick={() => {
              setMode(label);
              setNotice(null);
            }}
          >
            {label}
          </button>
        ))}
      </nav>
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
              if (pointer.current === e.pointerId) pointer.current = null;
            }}
          >
            {!ink && (
              <text x="255" y="69" textAnchor="middle" fill="#997e70">
                sign or doodle here
              </text>
            )}
            <Paths lines={decode(ink)} />
          </svg>
        ) : (
          <div className={styles.row}>
            <input
              aria-label={typing ? "Text to write" : "Name"}
              disabled={sending}
              required
              maxLength={MAX_NAME}
              placeholder={typing ? "your name or a little hello" : "your name"}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setPreview("");
              }}
            />
            {typing && (
              <button
                type="button"
                className={styles.primary}
                disabled={sending || !name.trim()}
                onClick={generate}
              >
                write it
              </button>
            )}
          </div>
        )}
        {typing && preview && (
          <div className={styles.preview}>
            <Writing key={style} value={preview} variant={style} />
          </div>
        )}
        {!typing && !drawing && (
          <textarea
            disabled={sending}
            aria-label="Message"
            placeholder="leave a message"
            required
            maxLength={MAX_MESSAGE}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        )}
        {(!typing || preview) && (
          <>
            <p>
              {typing
                ? "like it? sign the guestbook, or have it written again"
                : drawing
                  ? strokes.length >= 80
                    ? "stroke limit reached · undo or sign"
                    : "public doodles only · skip your legal signature"
                  : "your note will be public"}
            </p>
            <div className={styles.row}>
              <button
                className={styles.primary}
                disabled={
                  busy ||
                  (drawing
                    ? !ink
                    : !name.trim() || (!typing && !message.trim()))
                }
              >
                {sending ? "saving…" : "sign the guestbook"}
              </button>
              {typing && (
                <button type="button" disabled={sending} onClick={generate}>
                  write it again
                </button>
              )}
              {drawing && (
                <>
                  <button
                    type="button"
                    disabled={sending || !ink}
                    onClick={() => setStrokes((s) => s.slice(0, -1))}
                  >
                    undo
                  </button>
                  <button
                    type="button"
                    disabled={sending || !ink}
                    onClick={() => setStrokes([])}
                  >
                    clear
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </form>
      {notice && <p role="status">{notice.text}</p>}
      <header>
        <span>
          {loading
            ? "reading entries…"
            : loadError ||
              (entries.length
                ? entries.length +
                  (entries.length === 1 ? " person has" : " people have") +
                  " signed the guestbook"
                : "be the first to sign")}
        </span>
        <button disabled={busy} onClick={refresh}>
          refresh
        </button>
      </header>
      {entries.map(({ name, message, date }, i) => {
        const lines = name === "Sketch" ? decode(message) : [];
        const hand = /^hand1:[0-3]$/.test(message);
        const day = new Date(date.slice(0, 10) + "T12:00:00");
        return (
          <article key={i}>
            {lines.length ? (
              <svg
                viewBox="0 0 511 126"
                aria-label="Visitor drawing"
                role="img"
              >
                <Paths lines={lines} />
              </svg>
            ) : hand ? (
              <Writing value={name} variant={Number(message.at(-1))} />
            ) : (
              <div>
                <strong>{name}</strong>
                <p>{message}</p>
              </div>
            )}
            <time>
              {isNaN(+day)
                ? date
                : day.toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
            </time>
          </article>
        );
      })}
    </section>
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
          ["Kalam", "Caveat", "Patrick Hand", "Homemade Apple"][variant] +
          ', "Segoe Print", "Bradley Hand", cursive',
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
