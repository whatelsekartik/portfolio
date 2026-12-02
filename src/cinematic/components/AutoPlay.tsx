import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Auto-scroll controls: walk the whole page from top to bottom at an adjustable rate.
 *
 * Pacing is computed section by section, because the chapters are not equal:
 * some are 700vh of pinned, scrubbed animation (Five words, Something I'm
 * building) and others are barely one screen of dense copy (SWOT, Action,
 * Wellbeing). A single px/s figure starves the copy and over-credits the
 * animations, so each chapter gets a share of time from its own content:
 *
 *   anim  = pinned screens  × SEC_PER_SCREEN   (time to let a scrub play out)
 *   read  = words           / WORDS_PER_MIN    (time to actually read it)
 *   share = max(anim, read), clamped
 *
 * The shares are then normalised to a target run-time, and velocity inside a
 * chapter is px ÷ share, eased at boundaries so it never jumps. A playback
 * multiplier makes the whole walk faster without changing relative pacing.
 *
 * - rAF + window.scrollBy keeps ScrollTrigger pins/scrubs in sync
 * - any wheel / touch / key / link press hands control back
 * - stops at the bottom and turns into a "replay from the top" control
 * - the ring around the button doubles as whole-page progress
 */

type Phase = "idle" | "playing" | "done";

const cfg = {
  /** Whole-run target, with a band we tolerate before rescaling. */
  targetTotal: 330,
  band: [280, 420] as const,
  /** Seconds to drink in one screen-height of pinned, scrubbed animation. */
  secPerScreen: 3,
  /** Deliberate reading speed (words per minute) — slower than a report. */
  wordsPerMin: 170,
  /** Per-chapter share bounds (seconds). */
  minShare: 9,
  maxShare: 75,
  /** Base velocity bounds (px per second) before the playback multiplier. */
  minSpeed: 32,
  maxSpeed: 165,
  /** Default and adjustable range for the playback-speed control. */
  playbackRate: 1.75,
  minPlaybackRate: 0.5,
  maxPlaybackRate: 3,
  playbackStep: 0.25,
  /** The opening and closing frames deserve room to breathe. */
  edgeBias: 1.25,
};

type Seg = { start: number; px: number; sec: number; speed: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Visible words only — skips aria-hidden decoration, screen-reader text, scripts. */
function countWords(el: HTMLElement) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const p = node.parentElement;
      if (!p) return NodeFilter.FILTER_REJECT;
      if (p.closest('[aria-hidden="true"], .sr-only, .rm-hide, script, style')) {
        return NodeFilter.FILTER_REJECT;
      }
      const st = getComputedStyle(p);
      if (st.display === "none" || st.visibility === "hidden") return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let text = "";
  let n: Node | null;
  while ((n = walker.nextNode())) text += " " + n.nodeValue;
  return (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
}

/**
 * Splits the page into chapter-length segments and gives each a velocity.
 *
 * Each chapter earns time from whichever is larger: the length of its pinned
 * scrub (so animations actually play out) or the time needed to read its copy
 * (so text chapters are not skipped). Time is then turned into px/s, which is
 * clamped so no chapter crawls to a halt or streaks past. Only if the total
 * run-time falls outside the comfortable band do we rescale once — the clamps
 * mean we converge on that band rather than snapping to an exact target.
 */
function buildSegments() {
  const vh = window.innerHeight || 1;
  const docBottom = document.documentElement.scrollHeight;
  const nodes = Array.from(document.querySelectorAll<HTMLElement>("main > [id^='ch-']"));

  const tops = nodes.map((el) => el.getBoundingClientRect().top + window.scrollY);
  const frames = nodes.map((el, i) => {
    const px = Math.max(1, (tops[i + 1] ?? docBottom) - tops[i]);
    const screens = px / vh;
    const anim = Math.max(0, screens - 1) * cfg.secPerScreen;
    const read = (countWords(el) / cfg.wordsPerMin) * 60;
    const edge = i === 0 || i === nodes.length - 1 ? cfg.edgeBias : 1;
    const share = clamp(Math.max(anim, read) * edge, cfg.minShare, cfg.maxShare);
    return { start: tops[i] ?? 0, px, share };
  });

  const pace = (fr: typeof frames) =>
    fr.map((f) => {
      const speed = clamp(f.px / f.share, cfg.minSpeed, cfg.maxSpeed);
      return { start: f.start, px: f.px, sec: f.px / speed, speed };
    });
  const sum = (s: Seg[]) => s.reduce((a, x) => a + x.sec, 0);

  let segs = pace(frames);
  const total = sum(segs);
  if (total > cfg.band[1] || total < cfg.band[0]) {
    const k = cfg.targetTotal / total;
    segs = pace(
      frames.map((f) => ({ ...f, share: clamp(f.share * k, cfg.minShare, cfg.maxShare) }))
    );
  }

  return { segs, totalSec: sum(segs) };
}

function segAt(segs: Seg[], y: number) {
  for (let i = segs.length - 1; i >= 0; i--) if (y >= segs[i].start - 2) return segs[i];
  return segs[0];
}

const SCROLL_KEYS = new Set([
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Home",
  "End",
  " ",
  "Spacebar",
]);

export default function AutoPlay() {
  const [phase, setPhase] = useState<Phase>("idle");
  const phaseRef = useRef<Phase>("idle");
  const setBoth = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  const segs = useRef<Seg[]>([]);
  const raf = useRef(0);
  const last = useRef(0);
  const carry = useRef(0);
  const ring = useRef<SVGCircleElement>(null);
  const [playbackRate, setPlaybackRate] = useState(cfg.playbackRate);
  const playbackRateRef = useRef(cfg.playbackRate);
  const baseTotalSec = useRef(0);
  const [estMin, setEstMin] = useState(0);

  const maxY = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const drawProgress = useCallback(() => {
    const c = ring.current;
    if (!c?.r?.baseVal) return;
    const len = c.r.baseVal.value * 2 * Math.PI;
    const max = maxY();
    const p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    c.style.strokeDasharray = `${len}`;
    c.style.strokeDashoffset = `${len * (1 - p)}`;
  }, []);

  const measure = useCallback(() => {
    const { segs: s, totalSec } = buildSegments();
    segs.current = s;
    baseTotalSec.current = totalSec;
    setEstMin(Math.max(1, Math.round(totalSec / playbackRateRef.current / 60)));
    return s;
  }, []);

  /** Estimate the run-time quietly, after the intro has settled. */
  useEffect(() => {
    const t = window.setTimeout(measure, 1200);
    return () => window.clearTimeout(t);
  }, [measure]);

  // --- the walk ------------------------------------------------------------
  useEffect(() => {
    if (phase !== "playing") {
      cancelAnimationFrame(raf.current);
      return;
    }
    const list = measure();
    let speed = segAt(list, window.scrollY)?.speed ?? 60;
    last.current = performance.now();
    carry.current = 0;

    const step = (t: number) => {
      if (phaseRef.current !== "playing") return;
      const max = maxY();
      const y = window.scrollY;
      if (y >= max - 1) {
        setBoth("done");
        drawProgress();
        return;
      }

      const dt = Math.min(0.06, (t - last.current) / 1000);
      last.current = t;

      // ease towards this section's pace instead of jumping at boundaries
      const target = segAt(list, y)?.speed ?? speed;
      speed += (target - speed) * Math.min(1, dt * 2.5);

      carry.current += speed * playbackRateRef.current * dt;
      const whole = Math.floor(carry.current);
      if (whole > 0) {
        carry.current -= whole;
        window.scrollBy(0, Math.min(whole, max - y));
        drawProgress();
      }
      raf.current = requestAnimationFrame(step);
    };

    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [phase, measure, drawProgress, setBoth]);

  // --- re-measure if the layout changes mid-walk ---------------------------
  useEffect(() => {
    if (phase !== "playing") return;
    let queued = 0;
    const onResize = () => {
      window.clearTimeout(queued);
      queued = window.setTimeout(measure, 400);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(queued);
      window.removeEventListener("resize", onResize);
    };
  }, [phase, measure]);

  // --- progress ring tracking (also for normal manual scrolling) -----------
  useEffect(() => {
    let queued = false;
    const onChange = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        drawProgress();
        // user took over after finishing → back to a play button
        if (phaseRef.current === "done" && window.scrollY < maxY() - 8) {
          setBoth("idle");
        }
      });
    };
    drawProgress();
    window.addEventListener("scroll", onChange, { passive: true });
    window.addEventListener("resize", onChange);
    window.addEventListener("load", onChange);
    return () => {
      window.removeEventListener("scroll", onChange);
      window.removeEventListener("resize", onChange);
      window.removeEventListener("load", onChange);
    };
  }, [drawProgress, setBoth]);

  // --- hand control back the moment the visitor scrolls themselves ---------
  useEffect(() => {
    const stop = () => {
      if (phaseRef.current === "playing") setBoth("idle");
    };
    const fromOurUi = (e: Event) => {
      const t = e.target as HTMLElement | null;
      return !!(t?.closest && t.closest("[data-autoplay]"));
    };
    const fromSpeedControl = (e: Event) => {
      const t = e.target as HTMLElement | null;
      return !!(t?.closest && t.closest("#autoplay-speed"));
    };

    const onWheel = (e: WheelEvent) => {
      if (!fromSpeedControl(e)) stop();
    };
    const onTouch = (e: TouchEvent) => {
      if (!fromSpeedControl(e)) stop();
    };
    const onKey = (e: KeyboardEvent) => {
      if (!SCROLL_KEYS.has(e.key)) return;
      if (fromOurUi(e)) return;
      stop();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (fromOurUi(e)) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("a, button, [role='dialog']")) stop();
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [setBoth]);

  const toggle = () => {
    if (phaseRef.current === "playing") {
      setBoth("idle");
      return;
    }
    // replay from the beginning once we've reached the end
    if (window.scrollY >= maxY() - 2) window.scrollTo(0, 0);
    last.current = performance.now();
    carry.current = 0;
    setBoth("playing");
  };

  const playing = phase === "playing";
  const est = estMin ? ` · ~${estMin} min` : "";

  return (
    <div data-autoplay className="autoplay-in fixed bottom-6 right-5 z-[98] flex items-center gap-2.5 md:bottom-8 md:right-8">
      <label
        htmlFor="autoplay-speed"
        className="flex w-36 flex-col gap-1 rounded-2xl border border-paper/15 bg-ink/80 px-3 py-2 shadow-lg backdrop-blur-md sm:w-40"
      >
        <span className="flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-[0.12em] text-paper/55">
          <span>Speed</span>
          <output htmlFor="autoplay-speed" className="text-[0.75rem] tracking-normal text-amber">
            {playbackRate}×
          </output>
        </span>
        <input
          id="autoplay-speed"
          type="range"
          min={cfg.minPlaybackRate}
          max={cfg.maxPlaybackRate}
          step={cfg.playbackStep}
          value={playbackRate}
          onChange={(event) => {
            const next = Number(event.currentTarget.value);
            playbackRateRef.current = next;
            setPlaybackRate(next);
            if (baseTotalSec.current > 0) {
              setEstMin(Math.max(1, Math.round(baseTotalSec.current / next / 60)));
            }
          }}
          aria-label="Auto-scroll speed"
          aria-valuetext={`${playbackRate} times speed`}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-paper/20"
          style={{ accentColor: "var(--color-amber)" }}
        />
        <span className="flex justify-between font-mono text-[0.62rem] leading-tight tabular-nums text-paper/35" aria-hidden="true">
          <span>{cfg.minPlaybackRate}×</span>
          <span>{cfg.maxPlaybackRate}×</span>
        </span>
      </label>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={
          playing
            ? "Pause the auto-scroll"
            : phase === "done"
              ? "Replay the site from the top"
              : `Play: auto-scroll through the whole site at ${playbackRate}× speed${est}`
        }
        title={
          playing
            ? "Pause"
            : phase === "done"
              ? "Replay from the top"
              : `Auto-scroll at ${playbackRate}× speed${est}`
        }
        className="group relative grid h-11 w-11 place-items-center rounded-full border border-paper/20 bg-ink/45 text-paper/75 backdrop-blur-[2px] transition-[color,border-color,transform] duration-300 hover:border-amber hover:text-amber focus-visible:border-amber focus-visible:text-amber active:scale-95 md:h-12 md:w-12"
      >
        {/* progress ring */}
        <svg
          viewBox="0 0 44 44"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
        >
          <circle
            ref={ring}
            cx="22"
            cy="22"
            r="20.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            className="text-amber/90"
            style={{ strokeDasharray: 128.8, strokeDashoffset: 128.8 }}
          />
        </svg>

        <span className="relative block h-3 w-3">
          {playing ? (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="currentColor">
              <rect x="2.4" y="1.2" width="2.4" height="9.6" rx="0.6" />
              <rect x="7.2" y="1.2" width="2.4" height="9.6" rx="0.6" />
            </svg>
          ) : phase === "done" ? (
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 4.6a4.2 4.2 0 1 1-.3 2.6" />
              <path d="M2.2 1.4v3.1h3.1" />
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="currentColor">
              <path d="M3 1.3c0-.5.55-.8.97-.53l6.4 4.2a.62.62 0 0 1 0 1.06l-6.4 4.2A.62.62 0 0 1 3 10.7V1.3Z" />
            </svg>
          )}
        </span>
      </button>

      <span className="sr-only" role="status" aria-live="polite">
        {playing
          ? `Auto-scrolling at ${playbackRate}× speed. Press the button again, or scroll, to stop.`
          : phase === "done"
            ? "Reached the end of the page."
            : ""}
      </span>
    </div>
  );
}
