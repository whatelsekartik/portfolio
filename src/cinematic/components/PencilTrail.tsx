import { useEffect, useRef } from "react";
import { finePointer, reduced } from "../lib/gsap";

interface Pt {
  x: number;
  y: number;
  t: number;
}

/**
 * A short graphite-pencil trail that follows the pointer with a slight delay.
 * Pointer-events: none, never replaces the system cursor, disabled on touch
 * and under reduced-motion. The RAF loop sleeps when the trail has faded.
 */
export default function PencilTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!finePointer || reduced) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const LIFE = 650;
    const pts: Pt[] = [];
    const head = { x: -100, y: -100, init: false };
    const target = { x: 0, y: 0 };
    let raf = 0;
    let running = false;
    let overUi = false;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!head.init) {
        head.x = e.clientX;
        head.y = e.clientY;
        head.init = true;
      }
      const el = e.target as Element | null;
      overUi = !!el?.closest?.("a,button,input,textarea,select,[role='button']");
      if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const frame = (now: number) => {
      head.x += (target.x - head.x) * 0.28;
      head.y += (target.y - head.y) * 0.28;
      const last = pts[pts.length - 1];
      if (!overUi && (!last || Math.hypot(head.x - last.x, head.y - last.y) > 1.2)) {
        pts.push({ x: head.x, y: head.y, t: now });
      }
      while (pts.length && now - pts[0].t > LIFE) pts.shift();

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (pts.length > 2) {
        for (let pass = 0; pass < 2; pass++) {
          const off = pass === 0 ? 0 : 0.7;
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1];
            const b = pts[i];
            const age = 1 - (now - b.t) / LIFE;
            const grow = i / pts.length;
            ctx.strokeStyle =
              pass === 0
                ? `rgba(226,222,208,${0.5 * age * grow})`
                : `rgba(140,150,145,${0.4 * age * grow})`;
            ctx.lineWidth = (pass === 0 ? 1.15 : 0.6) * (0.5 + grow);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(a.x + off, a.y - off);
            ctx.lineTo(b.x + off, b.y - off);
            ctx.stroke();
          }
        }
      }
      const idle = Math.hypot(target.x - head.x, target.y - head.y) < 0.5;
      if (pts.length === 0 && idle) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  if (!finePointer || reduced) return null;
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[95] h-full w-full"
    />
  );
}
