import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { WindowInstance } from "../types";
import { useWindowManager } from "../context/WindowManagerContext";
import type { AppId } from "../types";
import { useCoarsePointer } from "../utils/useCoarsePointer";
import { useToast } from "../context/ToastContext";
import { TOUR_STEPS, type TourApi, type TourStep } from "./tourSteps";
import "./tour.css";

/**
 * "Take me on a tour" — a scripted walkthrough that drives the *real* desktop.
 * A drawn cursor travels to real elements, rests on them so their own hover
 * styles fire (plus a floating info card), double-clicks desktop icons, opens
 * real windows through the window manager, and sweeps an amber selection across
 * specific sentences. Nothing in the UI is faked for the tour.
 */

type Phase = "idle" | "travelling" | "hovering" | "selecting" | "clicking" | "typing" | "finishing";

interface Point {
  x: number;
  y: number;
}

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const SELECT_DURATION = 1250;
const TRAVEL_MS = 620;
const CURSOR_W = 26;
const CURSOR_H = 34;

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(n, hi));

function unionRect(el: Element): Rect {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

interface WordRange {
  node: Text;
  start: number;
  end: number;
}

/**
 * Real text selection, not a painted overlay: we collect the words to highlight
 * and extend one live Selection across them word by word, so the browser paints
 * it with the site's own amber ::selection — legible on cream and on the dark
 * hero alike, and it sweeps like a hand dragging across the sentence.
 */
function wordRanges(scope: HTMLElement, needle?: string): WordRange[] {
  const out: WordRange[] = [];
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const text = node.textContent ?? "";
    if (!text.trim()) continue;
    if (needle && !text.includes(needle)) continue;
    const from = needle ? text.indexOf(needle) : 0;
    const to = needle ? from + needle.length : text.length;
    const words = /\S+/g;
    let match: RegExpExecArray | null;
    while ((match = words.exec(text))) {
      const start = Math.max(match.index, from);
      const end = Math.min(match.index + match[0].length, to);
      if (end > start) out.push({ node, start, end });
    }
  }
  return out;
}

function selectUpTo(words: WordRange[], count: number) {
  const selection = window.getSelection?.();
  if (!selection || !words.length) return;
  const last = words[Math.min(count, words.length) - 1];
  if (!last) return;
  const range = document.createRange();
  range.setStart(words[0].node, words[0].start);
  range.setEnd(last.node, last.end);
  selection.removeAllRanges();
  selection.addRange(range);
}

function clearSelection() {
  window.getSelection?.()?.removeAllRanges();
}

export default function GuidedTour({
  onDone,
  openAppDirect,
}: {
  onDone: () => void;
  /** Opens a window without touching the shareable URL hash. */
  openAppDirect: (id: AppId, payload?: Record<string, unknown>) => unknown;
}) {
  const { windows, closeWindow } = useWindowManager();
  const { showToast } = useToast();
  const coarse = useCoarsePointer();

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("travelling");
  const [cursor, setCursor] = useState<Point>({ x: window.innerWidth * 0.62, y: window.innerHeight * 0.8 });
  const [travelling, setTravelling] = useState(true);
  const [spotlight, setSpotlight] = useState<Rect | null>(null);
  const [info, setInfo] = useState<{ hover: NonNullable<TourStep["hover"]>; at: Point } | null>(null);
  const [typed, setTyped] = useState("");
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const [replay, setReplay] = useState(0);

  const cleanupRef = useRef<(() => void) | null>(null);
  const windowsRef = useRef<WindowInstance[]>(windows);
  windowsRef.current = windows;
  const indexRef = useRef(index);
  indexRef.current = index;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const api = useMemo<TourApi>(() => ({
    openApp: (id, payload) => { openAppDirect(id, payload); },
    closeApp: (id) => windowsRef.current.filter((win) => win.appId === id).forEach((win) => closeWindow(win.id)),
    closeAll: () => windowsRef.current.forEach((win) => closeWindow(win.id)),
  }), [closeWindow, openAppDirect]);

  /** Undoes every trace the tour leaves in the real DOM. */
  const restoreDom = useCallback(() => {
    document.querySelectorAll(".tour-hover-target").forEach((el) => el.classList.remove("tour-hover-target"));
  }, []);

  const teardownStep = useCallback(() => {
    cleanupRef.current?.();
    cleanupRef.current = null;
    setInfo(null);
  }, []);

  const finish = useCallback(() => {
    teardownStep();
    restoreDom();
    clearSelection();
    setPhase("finishing");
    setDone(true);
    showToast({
      title: "The desk is yours",
      description: "Replay the tour from the Apple menu, or take the quick, scrollable portfolio ↗",
      tone: "success",
      duration: 5200,
    });
    window.setTimeout(onDone, 260);
  }, [onDone, restoreDom, showToast, teardownStep]);

  const go = useCallback((next: number) => {
    teardownStep();
    restoreDom();
    clearSelection();
    setInfo(null);
    setTyped("");
    if (next >= TOUR_STEPS.length) { finish(); return; }
    setPhase("travelling");
    setIndex(next);
  }, [finish, restoreDom, teardownStep]);

  // -----------------------------------------------------------------------
  // Choreography
  // -----------------------------------------------------------------------
  useEffect(() => {
    const step = TOUR_STEPS[index];
    let cancelled = false;
    const timeouts: number[] = [];
    // Pausing holds the script where it is, mid-gesture, until the visitor resumes.
    const wait = (fn: () => void, ms: number, remaining = ms) => {
      const id = window.setTimeout(() => {
        if (cancelled) return;
        if (pausedRef.current) { wait(fn, ms, 200); return; }
        fn();
      }, remaining);
      timeouts.push(id);
      return id;
    };
    cleanupRef.current = () => { timeouts.forEach((id) => window.clearTimeout(id)); };

    step.enter?.(api);
    if (cancelled) return;

    if (step.centered || !step.target) {
      setSpotlight(null);
      setTravelling(false);
      setPhase("hovering");
      if (!step.final) wait(() => go(index + 1), step.hold ?? 5200);
      return () => { cancelled = true; timeouts.forEach((id) => window.clearTimeout(id)); };
    }

    let attempts = 0;
    const seek = () => {
      if (cancelled) return;
      const el = document.querySelector<HTMLElement>(step.target!);
      if (!el) {
        if (attempts++ > 50) { go(index + 1); return; }
        wait(seek, 80);
        return;
      }
      el.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
      wait(() => arrive(el), 110);
    };

    const arrive = (el: HTMLElement) => {
      if (cancelled) return;
      const rect = unionRect(el);
      const at: Point = {
        x: clamp(rect.left + Math.min(rect.width / 2, 48), 10, Math.max(10, window.innerWidth - CURSOR_W - 10)),
        y: clamp(rect.top + Math.min(rect.height / 2, 26), 30, Math.max(30, window.innerHeight - CURSOR_H - 10)),
      };

      setSpotlight(rect);
      setTravelling(true);
      setPhase("travelling");

      // Give the travel its time, then land and start interacting.
      wait(() => {
        setCursor(at);
        const land = () => {
          if (step.hover) {
            el.classList.add("tour-hover-target");
            setInfo({ hover: step.hover, at: { x: Math.min(rect.left, window.innerWidth - 268), y: rect.top } });
            setPhase("hovering");
          }
          if (step.select) {
            wait(() => {
              setPhase("selecting");
              const words = wordRanges(el, step.select?.text);
              if (!words.length) {
                if (!step.click) wait(() => go(index + 1), Math.max(2600, step.hold ?? 4200));
                return;
              }
              const perWord = Math.min(110, Math.max(26, Math.round(SELECT_DURATION / words.length)));
              let taken = 0;
              const sweep = () => {
                taken += 1;
                selectUpTo(words, taken);
                if (taken < words.length) wait(sweep, perWord);
                else if (!step.click) wait(() => go(index + 1), step.hold ?? 4200);
              };
              sweep();
            }, step.hover ? 640 : 120);
          }
          if (step.type) {
            wait(() => {
              setPhase("typing");
              const input = el as HTMLInputElement;
              input.focus();
              const value = step.type!;
              let n = 0;
              const typeNext = () => {
                if (cancelled) return;
                n += 1;
                setTyped(value.slice(0, n));
                // React keeps its own value tracker: use the native setter so the
                // controlled input (and the terminal's submit) sees every keystroke.
                const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
                if (nativeSetter) nativeSetter.call(input, value.slice(0, n));
                else input.value = value.slice(0, n);
                input.dispatchEvent(new Event("input", { bubbles: true }));
                if (n < value.length) { wait(typeNext, 92); return; }
                setPhase("clicking");
                wait(() => {
                  try { input.closest("form")?.requestSubmit(); } catch { /* older engines */ }
                  wait(() => go(index + 1), 3600);
                }, 420);
              };
              typeNext();
            }, step.hover ? 640 : 160);
          }
          if (step.click) {
            wait(() => {
              setPhase("clicking");
              if (step.click === "double") {
                el.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true, detail: 2 }));
              } else {
                el.click();
              }
              if (!step.select && !step.type) wait(() => go(index + 1), step.hold ?? 1100);
            }, step.hover ? 1000 : 420);
            return;
          }
          if (!step.select && !step.type && !step.final) {
            wait(() => go(index + 1), step.hold ?? 4200);
          }
        };
        land();
      }, TRAVEL_MS);
    };

    seek();

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
      restoreDom();
      clearSelection();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, replay]);

  // Overlays are measured in viewport space; a resize replays the current beat
  // so the spotlight, cursor and selection stay glued to the real element.
  useEffect(() => {
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => setReplay((n) => n + 1), 250);
    };
    window.addEventListener("resize", onResize);
    return () => { window.clearTimeout(t); window.removeEventListener("resize", onResize); };
  }, []);

  // Cursor travel is a transform transition; clear the flag once it lands.
  useEffect(() => {
    if (!travelling) return;
    const id = window.setTimeout(() => setTravelling(false), TRAVEL_MS + 40);
    return () => window.clearTimeout(id);
  }, [travelling, cursor]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { e.preventDefault(); finish(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); go(indexRef.current + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(Math.max(0, indexRef.current - 1)); }
      else if (e.key === " ") {
        const target = e.target;
        const onControl = target instanceof HTMLElement && Boolean(target.closest("button, a, input, textarea, select"));
        if (onControl) return;
        e.preventDefault();
        setPaused((p) => !p);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish, go]);

  useEffect(() => () => { cleanupRef.current?.(); restoreDom(); clearSelection(); }, [restoreDom]);

  const step = TOUR_STEPS[index];
  const progress = ((index + (done ? 1 : 0)) / TOUR_STEPS.length) * 100;
  const card = cardPosition(spotlight, info, step, coarse);

  return (
    <div className={"tour-layer" + (done ? " is-done" : "")}>
      <div className="tour-blocker" aria-hidden="true" />
      {spotlight && !step.centered && (
        <div
          className="tour-spotlight"
          style={{ left: spotlight.left - 9, top: spotlight.top - 9, width: spotlight.width + 18, height: spotlight.height + 18 }}
          aria-hidden="true"
        />
      )}

      {info && (
        <div className="tour-hover-info" style={{ left: info.at.x, top: Math.max(36, info.at.y - 92) }} role="status">
          <span className="tour-hover-meta">{info.hover.meta}</span>
          <strong>{info.hover.label}</strong>
          <p>{info.hover.detail}</p>
        </div>
      )}

      <div
        className={"tour-cursor" + (travelling ? " is-travelling" : "") + (phase === "clicking" ? " is-clicking" : "") + (step.centered ? " is-parked" : "")}
        style={{ transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)` }}
        aria-hidden="true"
        data-coarse={coarse ? "true" : undefined}
      >
        <TravelCursor />
        {phase === "clicking" && <span className="tour-click-ring" />}
      </div>

      <section
        role="dialog"
        aria-label={`Guided tour, step ${index + 1} of ${TOUR_STEPS.length}: ${step.title}`}
        className={"tour-card" + (step.centered ? " tour-card--centered" : "") + (coarse && !step.centered ? " tour-card--sheet" : "")}
        style={card}
        tabIndex={-1}
      >
        <div className="tour-card-chrome">
          <span className="tour-card-dots" aria-hidden="true" />
          <span className="tour-card-step">STEP {String(index + 1).padStart(2, "0")} / {String(TOUR_STEPS.length).padStart(2, "0")}</span>
          <button type="button" className="tour-card-close" onClick={finish} aria-label="End the tour">×</button>
        </div>
        <div className="tour-card-body" aria-live="polite">
          {step.id === "terminal-type" && typed && (
            <p className="tour-typed" aria-hidden="true">$ {typed}<span className="tour-caret" /></p>
          )}
          <h2>{step.title}</h2>
          <p className="tour-card-copy">{step.body}</p>
        </div>
        <div className="tour-card-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
        <div className="tour-card-actions">
          <button type="button" className="tour-btn tour-btn--ghost" onClick={() => go(Math.max(0, index - 1))} disabled={index === 0}>← Back</button>
          <button type="button" className="tour-btn tour-btn--quiet" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
            {paused ? "Resume" : "Pause"}
          </button>
          <button type="button" className="tour-btn tour-btn--primary" onClick={() => (step.final ? finish() : go(index + 1))}>
            {step.final ? "Explore it yourself" : "Next →"}
          </button>
        </div>
        <p className="tour-card-hint" aria-hidden="true">← → steer · space pause · esc leave</p>
      </section>
    </div>
  );
}

/**
 * Keeps the caption beside the spotlight, never on top of the hover info card,
 * and pins it to the bottom of the screen on touch devices.
 */
function cardPosition(spotlight: Rect | null, info: { at: Point } | null, step: TourStep, coarse: boolean): CSSProperties {
  const width = Math.min(360, window.innerWidth - 24);
  if (coarse) {
    return { left: "50%", bottom: 12, transform: "translateX(-50%)", width: `min(${width}px, calc(100vw - 20px))` };
  }
  if (step.centered || !spotlight) {
    return { left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: `min(${width}px, calc(100vw - 24px))` };
  }
  const gap = 20;
  const cardH = 244;
  const infoSpace = info ? 104 : 0;
  const maxTop = Math.max(34, window.innerHeight - cardH - 14);

  const fitsRight = spotlight.left + spotlight.width + gap + width < window.innerWidth - 12;
  let left = fitsRight ? spotlight.left + spotlight.width + gap : spotlight.left - width - gap;
  if (left < 12) left = clamp(spotlight.left + spotlight.width / 2 - width / 2, 12, Math.max(12, window.innerWidth - width - 12));

  // Below the element when there's room; otherwise above it, clear of the info card.
  let top = spotlight.top + spotlight.height + gap;
  if (top > maxTop) top = Math.max(34, spotlight.top - cardH - (infoSpace ? 34 : gap) - (info ? 78 : 0));
  return { left, top: clamp(top, 34, maxTop), width };
}

/** A chunky System 7 arrow instead of the visitor's OS pointer. */
function TravelCursor() {
  return (
    <svg className="tour-cursor-art" viewBox="0 0 26 34" width={CURSOR_W} height={CURSOR_H} aria-hidden="true" focusable="false">
      <path d="M1.5 1.5 L1.5 26 L7 20.5 L11 30 L15.5 28 L11.6 18.6 L19 18.6 Z" fill="#fffaf0" stroke="#29271f" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M4.5 7 L4.5 19.5 L7.2 16.8" fill="none" stroke="#a96520" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
