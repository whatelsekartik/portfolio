import { useEffect, useRef } from "react";
import { fx, reduced } from "../lib/gsap";

type Mode = "warp" | "drift";

interface P {
  x: number;
  y: number;
  z: number;
  c: number;
  px: number;
  py: number;
}

const COLORS = ["238,232,218", "134,220,207", "229,162,77"];

/**
 * Depth particles on a single 2D canvas. Pseudo-3D (x/z projection),
 * reacts to scroll (`fx.warp`) and pointer parallax. Runs only while visible.
 */
export default function Particles({
  mode = "warp",
  className = "",
}: {
  mode?: Mode;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const small = window.innerWidth < 768;
    const count = mode === "warp" ? (small ? 55 : 110) : small ? 40 : 80;
    const ps: P[] = Array.from({ length: count }, () => ({
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      z: Math.random() * 0.95 + 0.05,
      c: Math.random() < 0.7 ? 0 : Math.random() < 0.6 ? 1 : 2,
      px: 0,
      py: 0,
    }));
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let last = performance.now();
    let visible = true;

    const draw = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      ctx.clearRect(0, 0, w, h);
      const warp = mode === "warp" ? fx.warp : 0;
      const base = mode === "warp" ? 0.00006 : 0.00002;
      const scale = Math.max(w, h) * 0.55;
      for (const p of ps) {
        p.z -= (base + warp * 0.0016) * dt;
        if (mode === "drift") p.y -= 0.00004 * dt;
        if (p.z < 0.04 || p.y < -1.2) {
          p.z = 1;
          p.x = Math.random() * 2 - 1;
          p.y = mode === "drift" ? 1.1 : Math.random() * 2 - 1;
        }
        const sx = w / 2 + (p.x / p.z) * scale * 0.5 + mouse.x * (1 - p.z) * 38;
        const sy = h / 2 + (p.y / p.z) * scale * 0.5 + mouse.y * (1 - p.z) * 26;
        const a = Math.min(1, (1 - p.z) * 1.5) * (mode === "drift" ? 0.55 : 0.8);
        const r = (1 - p.z) * 1.9 + 0.35;
        ctx.fillStyle = `rgba(${COLORS[p.c]},${a})`;
        if (warp > 0.08 && p.px) {
          ctx.strokeStyle = `rgba(${COLORS[p.c]},${a * 0.6})`;
          ctx.lineWidth = r;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        } else {
          ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
        }
        p.px = sx;
        p.py = sy;
      }
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible) {
          last = performance.now();
          raf = requestAnimationFrame(draw);
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [mode]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
