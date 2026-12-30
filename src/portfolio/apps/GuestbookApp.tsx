"use client";
import Pen from "./Pen";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  type CSSProperties,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { packDrawing, readDrawing, type Line } from "./ink";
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

const inks = ["#282723", "#224d97", "#962e46", "#256149"],
  names = [
    "Charcoal black",
    "Fountain pen blue",
    "Burgundy red",
    "Forest green",
  ];
const icons = [
  "M2 14l1-4 9-9 3 3-9 9-4 1ZM10 3l3 3",
  "M3 1.5h10v13H3zM6 5h5M6 8h5M6 11h3",
  "M1 12Q8 -4 8 3Q8 7 3 11Q3 16 10 8Q8 14 15 10",
  "M2 6A6 6 0 1 1 3 12M2 2v5h5",
  "M2 7h8q4 0 4 4t-4 3M6 3L2 7l4 4",
  "M2 5h12M6 3h4M4 5l1 9h6l1-9M7 8v3M9 8v3",
];
function Icon({ i }: { i: number }) {
  return (
    <svg
      width="14"
      height="14"
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d={icons[i]} />
    </svg>
  );
}

type Signature = {
  name: string;
  variant: number;
  color: number;
  lines: Line[] | null;
  note: string | null;
};
type SignedEntry = Signature & { date: string };
function unpack({ name, message, date }: Entry): SignedEntry {
  const day = new Date(date.slice(0, 10) + "T12:00:00Z");
  const label = isNaN(+day)
    ? date
    : day.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
  const lines = name === "Sketch" ? readDrawing(message) : [];
  // New journals store colour and style in the name so all 280 note characters remain available.
  const note = name.match(/^gb2:([0-3])([0-3]):(.+)$/);
  const hand = note
    ? null
    : message.match(/^hand(?:1:([0-3])|2:([0-3])([0-3]))$/);
  return {
    name: note?.[3] ?? name,
    date: label,
    lines: lines.length ? lines : null,
    color: Number(note?.[1] ?? hand?.[2] ?? 0),
    variant: Number(note?.[2] ?? hand?.[3] ?? hand?.[1] ?? 1),
    note: note || (!hand && !lines.length) ? message : null,
  };
}
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
async function write(el: Element | null) {
  if (!el || reduced() || !el.getAnimations || !el.animate) return;
  el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  const paths = [...el.querySelectorAll("path")];
  if (!paths.length) {
    await el
      .animate(
        [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
        { duration: 750 },
      )
      .finished.catch(() => {});
    return;
  }
  const lengths = paths.map((p) => Math.max(6, p.getTotalLength())),
    total = lengths.reduce((a, b) => a + b, 0);
  let delay = 0;
  const animations = paths.map((p, i) => {
    const duration = (lengths[i] / total) * 1150;
    p.setAttribute("pathLength", "1");
    const a = p.animate(
      [
        { strokeDasharray: "1.01 1.01", strokeDashoffset: "1.01", opacity: 0 },
        { opacity: 1, offset: 0.012 },
        { strokeDasharray: "1.01 1.01", strokeDashoffset: "0", opacity: 1 },
      ],
      { delay, duration, fill: "backwards" },
    );
    delay += duration;
    return a.finished.catch(() => {});
  });
  await Promise.all(animations);
}

function Art({ e }: { e: Signature }) {
  if (e.lines)
    return (
      <svg
        viewBox="0 0 500 185"
        fill="none"
        strokeWidth={2.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {e.lines.map((l, i) => (
          <path key={i} stroke={inks[l.c]} d={"M" + l.p.join("L") + "l.01 0"} />
        ))}
      </svg>
    );
  return /^[a-zA-Z !.]+$/.test(e.name) ? (
    <Pen value={e.name} variant={e.variant} />
  ) : (
    <span className={styles.other}>{e.name}</span>
  );
}
function Envelope() {
  return (
    <svg
      width="20"
      height="16"
      viewBox="0 0 20 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinejoin="round"
    >
      <rect x="1.5" y="2" width="17" height="12" rx="1" fill="#ffe6a3" />
      <path d="M2 13L8 8M12 8l6 5M2 3l8 6 8-6" />
    </svg>
  );
}
function Letter({ entry, close }: { entry: SignedEntry; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={"Note from " + entry.name}
      onClose={close}
      onClick={(ev) => {
        if (ev.target === dialog.current) dialog.current?.close();
      }}
    >
      <div>
        <header>
          <b>Journal</b>
          <button
            aria-label="Close note"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </header>
        <div className={styles.inside}>
          <div className={styles.by}>
            <Envelope />
            <strong>{entry.name}</strong>
            <time>{entry.date}</time>
          </div>
          <p>{entry.note}</p>
          <button
            className={styles.signed}
            aria-label="Replay signature"
            style={{ color: inks[entry.color] }}
            onClick={(ev) => write(ev.currentTarget)}
          >
            <Art e={entry} />
          </button>
        </div>
      </div>
    </dialog>
  );
}
function Mark({
  e,
  i,
  open,
}: {
  e: SignedEntry;
  i: number;
  open: (e: SignedEntry) => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [active, set] = useState(false);
  const replay = () => {
    set(true);
    write(ref.current);
    setTimeout(() => set(false), 2400);
  };
  return (
    <div
      className={[
        styles.mark,
        e.note ? styles.letter : "",
        active ? styles.active : "",
      ].join(" ")}
      style={
        {
          "--c": inks[e.color],
          "--r": [-9, 11, 6, -8, 4, -13, 8, -4, 12, -6, 5, -11][i % 12] + "deg",
          "--y":
            [10, -13, 6, -6, 14, -9, -4, 8, 1, -11, 9, 4, 2, -8, 14][i % 15] +
            "px",
        } as CSSProperties
      }
    >
      <button
        className={styles.markbutton}
        aria-label={"Replay " + (e.lines ? "drawing" : e.name) + ", " + e.date}
        onClick={replay}
      >
        <span
          className={styles.image}
          ref={ref}
          data-mark={i}
          style={{
            width: e.lines ? "100%" : [98, 78, 92, 73, 96, 83, 91][i % 7] + "%",
          }}
        >
          <Art e={e} />
        </span>
        <span className={styles.details}>
          <time>{e.date}</time>
          <span className={styles.replay} title="Replay signature">
            <Icon i={3} />
          </span>
        </span>
      </button>
      {e.note && (
        <button
          className={styles.mail}
          aria-label={"Read note from " + e.name}
          title={"Read note from " + e.name}
          onClick={() => open(e)}
        >
          <Envelope />
        </button>
      )}
    </div>
  );
}
export default function GuestbookApp() {
  const { showToast } = useToast();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [name, type] = useState("");
  const [note, edit] = useState("");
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

  const [mode, modeTo] = useState(0),
    [color, choose] = useState(0),
    [lines, draw] = useState<Line[]>([]),
    [variant, vary] = useState(1),
    [opened, open] = useState<SignedEntry | null>(null);
  // Keep replay paths stable while drawing in the editor.
  const marks = useMemo(
    () =>
      entries.map((entry, i) => (
        <Mark
          key={entry.date + "-" + (entries.length - i)}
          i={i}
          e={unpack(entry)}
          open={open}
        />
      )),
    [entries],
  );
  const busy = sending;
  const pointer = useRef<number | null>(null),
    source = useRef<HTMLDivElement | SVGSVGElement | null>(null),
    flight = useRef<DOMRect | null>(null);
  const wall = useRef<HTMLDivElement>(null);
  const capture = (el: HTMLDivElement | SVGSVGElement | null) => {
    source.current = el;
  };
  const can =
    mode === 0 ? lines.length > 0 : name.trim() && (mode === 2 || note.trim());
  const point = (e: React.PointerEvent<SVGSVGElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      Math.max(0, Math.min(500, (500 * (e.clientX - r.left)) / r.width)),
      Math.max(0, Math.min(185, (185 * (e.clientY - r.top)) / r.height)),
    ];
  };
  const item = {
    name: name.trim(),
    note: mode === 1 ? note.trim() : null,
    variant,
    color,
    lines: mode === 0 ? lines : null,
  };
  useLayoutEffect(() => {
    if (mode === 2) write(source.current);
  }, [variant, mode]);
  useLayoutEffect(() => {
    const f = flight.current;
    if (!f) return;
    flight.current = null;
    const to = wall.current?.querySelector<HTMLElement>('[data-mark="0"]');
    if (!to || !to.offsetWidth || !to.offsetHeight || !to.animate) return;
    const b = to.getBoundingClientRect(),
      a = f;
    const dx = a.left + a.width / 2 - b.left - b.width / 2,
      dy = a.top + a.height / 2 - b.top - b.height / 2;
    const scale = Math.min(
      a.width / to.offsetWidth,
      a.height / to.offsetHeight,
    );
    const anim = to.animate(
      [
        {
          transform:
            "translate(" +
            dx +
            "px," +
            dy +
            "px) rotate(9deg) scale(" +
            scale +
            ")",
        },
        { transform: "translate(0,0) rotate(0) scale(1)" },
      ],
      { duration: reduced() ? 0 : 690, easing: "cubic-bezier(.25,.85,.28,1)" },
    );
    void anim.finished.catch(() => {});
  }, [entries]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!can || busy || loading) return;
    const cleanName =
      mode === 0
        ? "Sketch"
        : mode === 1
          ? "gb2:" + color + variant + ":" + name.trim()
          : name.trim();
    const cleanMessage =
      mode === 0
        ? packDrawing(lines)
        : mode === 1
          ? note.trim()
          : "hand2:" + color + variant;
    if (!cleanMessage || cleanName.length > MAX_NAME) {
      setNotice({ text: "Please shorten your entry.", bad: true });
      return;
    }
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

      await write(source.current).catch(() => {});
      if (!alive.current) return;
      flight.current = source.current?.getBoundingClientRect() ?? null;
      setEntries((current) => [entry, ...current].slice(0, 100));
      if (mode === 0) draw([]);
      if (mode === 1) edit("");
      if (mode !== 0) type("");

      setTrap("");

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

  return (
    <section className={styles.book}>
      <form onSubmit={submit}>
        <input
          hidden
          name="website"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
        />
        <nav>
          {["Draw", "Journal", "Handwriting"].map((m, i) => (
            <button
              key={m}
              type="button"
              disabled={busy}
              aria-pressed={i === mode}
              onClick={() => {
                modeTo(i);
                setNotice(null);
              }}
            >
              <Icon i={i} />
              {m}
            </button>
          ))}
        </nav>
        {mode !== 0 && (
          <input
            aria-label="Your name"
            disabled={busy}
            value={name}
            maxLength={32}
            onChange={(e) => type(e.target.value)}
            placeholder={
              mode === 1 ? "Your name" : "Your name or a short hello"
            }
          />
        )}
        {mode === 1 ? (
          <>
            <textarea
              disabled={busy}
              aria-label="Note"
              maxLength={MAX_MESSAGE}
              placeholder="Leave a note…"
              value={note}
              onChange={(e) => edit(e.target.value)}
            />
            <div
              ref={capture}
              className={styles.autograph}
              style={{ color: inks[color] }}
            >
              {name.trim() ? (
                <Art e={item} />
              ) : (
                <small>Your name becomes the signature.</small>
              )}
            </div>
          </>
        ) : (
          <div className={styles.pad} style={{ color: inks[color] }}>
            {mode === 0 ? (
              <svg
                className={styles.draw}
                viewBox="0 0 500 185"
                ref={capture}
                aria-label="Draw a public doodle"
                onPointerDown={(e) => {
                  if (
                    lines.length >= 80 ||
                    busy ||
                    pointer.current !== null ||
                    e.button !== 0
                  )
                    return;
                  pointer.current = e.pointerId;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const p = point(e);
                  draw((old) => [...old, { c: color, p: [p] }]);
                }}
                onPointerMove={(e) => {
                  if (e.pointerId !== pointer.current || busy) return;
                  const p = point(e);
                  draw((old) => {
                    const l = old.at(-1);
                    if (!l || l.p.length >= 1000) return old;
                    const [x, y] = l.p[l.p.length - 1];
                    if (Math.hypot(x - p[0], y - p[1]) < 1) return old;
                    return [...old.slice(0, -1), { ...l, p: [...l.p, p] }];
                  });
                }}
                onLostPointerCapture={() => (pointer.current = null)}
              >
                <Art e={item} />
              </svg>
            ) : (
              <div className={styles.typed} ref={capture}>
                {can && <Art e={item} />}
              </div>
            )}
            {!can && !busy && (
              <div className={styles.hint}>
                <svg width="61" height="30" viewBox="0 0 64 30">
                  <path
                    d="M2 24C13 22 32 0 24 3S4 34 22 22S33 9 32 16S27 27 38 19S37 25 48 20Q54 18 62 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
                {mode === 0 ? "Draw here" : "Your handwriting"}
              </div>
            )}
          </div>
        )}
        <div className={styles.tools}>
          {
            <div className={styles.inks}>
              {inks.map((c, i) => (
                <button
                  disabled={busy}
                  type="button"
                  key={c}
                  title={names[i]}
                  aria-label={names[i]}
                  aria-pressed={i === color}
                  onClick={() => choose(i)}
                >
                  <i style={{ background: c, color: c }} />
                </button>
              ))}
            </div>
          }
          {mode === 0 && can && (
            <>
              {["Undo", "Clear"].map((s, i) => (
                <button
                  type="button"
                  key={s}
                  title={s}
                  aria-label={s}
                  disabled={busy}
                  onClick={() => draw(i ? [] : lines.slice(0, -1))}
                >
                  <Icon i={4 + i} />
                </button>
              ))}
            </>
          )}
          {mode === 2 && can && (
            <button
              disabled={busy}
              type="button"
              title="Write again"
              aria-label="Write again"
              onClick={() => vary((variant + 1) % 4)}
            >
              <Icon i={3} />
            </button>
          )}
          <button className={styles.sign} disabled={!can || busy || loading}>
            {busy ? "Signing…" : mode === 1 ? "Sign note" : "Sign guestbook"}
          </button>
        </div>
      </form>
      {opened && <Letter entry={opened} close={() => open(null)} />}

      {notice && <p role="alert">{notice.text}</p>}
      {mode === 0 && lines.length >= 80 && (
        <p role="status">Stroke limit reached. Undo a stroke or sign.</p>
      )}
      {loading ? (
        <p role="status">Loading entries…</p>
      ) : loadError ? (
        <p role="alert">
          {loadError}{" "}
          <button type="button" onClick={refresh}>
            Try again
          </button>
        </p>
      ) : entries.length === 0 ? (
        <p>Be the first to sign.</p>
      ) : null}
      <div className={styles.wall} ref={wall}>
        {marks}
      </div>
      {entries.length > 0 && (
        <footer>
          {entries.length === 100
            ? "Latest 100 entries"
            : entries.length === 1
              ? "1 guestbook entry"
              : entries.length + " guestbook entries"}
        </footer>
      )}
    </section>
  );
}
