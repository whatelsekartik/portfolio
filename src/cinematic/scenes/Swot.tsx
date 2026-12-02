import { useState } from "react";
import { gsap, useScene } from "../lib/gsap";
import { swot } from "../data";
import { cn } from "../utils/cn";

type K = "S" | "W" | "O" | "T";
const order: K[] = ["S", "W", "O", "T"];

const visuals: Record<K, React.ReactNode> = {
  S: (
    <g fill="none" stroke="currentColor" strokeWidth="1.4">
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={10 + i * 22} y={80 - (i + 1) * 14} width="14" height={(i + 1) * 14} className="origin-bottom transition-transform duration-700 group-data-[active=true]:[transform:scaleY(1.15)]" style={{ transformBox: "fill-box", transformOrigin: "bottom" }} />
      ))}
    </g>
  ),
  W: (
    <g fill="none" stroke="currentColor" strokeWidth="1">
      {[8, 16, 24, 32, 40].map((r) => (
        <circle key={r} cx="60" cy="48" r={r} opacity={0.35 + r / 80} strokeDasharray={r % 16 === 0 ? "2 3" : undefined} />
      ))}
    </g>
  ),
  O: (
    <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 90V40a30 30 0 0 1 60 0v50" />
      <path d="M50 90V52" opacity=".5" />
      <path d="M62 64h46M96 52l12 12-12 12" className="transition-transform duration-700 group-data-[active=true]:translate-x-3" />
    </g>
  ),
  T: (
    <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      {[30, 50, 70].map((y, i) => (
        <path key={y} d={`M5 ${y}q15-14 30 0t30 0t30 0t30 0`} opacity={1 - i * 0.25} className="transition-transform duration-700 group-data-[active=true]:translate-x-2" />
      ))}
    </g>
  ),
};

const sub: Record<K, string> = {
  S: "What carries me",
  W: "What trips me",
  O: "Where I can grow",
  T: "What pulls me off course",
};

export default function Swot() {
  const [active, setActive] = useState<K | null>(null);

  const root = useScene<HTMLElement>((el) => {
    gsap.from(".sw-head .iw", { yPercent: 115, duration: 1.1, stagger: 0.07, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 65%" } });
    const clip: Record<string, string> = {
      S: "inset(0 100% 100% 0)",
      W: "inset(0 0 100% 100%)",
      O: "inset(100% 100% 0 0)",
      T: "inset(100% 0 0 100%)",
    };
    order.forEach((k, i) => {
      gsap.fromTo(`.tile-${k}`, { clipPath: clip[k] }, { clipPath: "inset(-1% -1% -1% -1%)", duration: 1.3, ease: "power3.inOut", delay: i * 0.12, scrollTrigger: { trigger: ".sw-grid", start: "top 75%" } });
      gsap.from(`.tile-${k} .tile-in > *`, { opacity: 0, y: 24, duration: 0.9, stagger: 0.07, delay: 0.5 + i * 0.12, ease: "power2.out", scrollTrigger: { trigger: ".sw-grid", start: "top 75%" } });
    });
    gsap.from(".sw-node", { scale: 0, duration: 1, ease: "back.out(2)", delay: 1, scrollTrigger: { trigger: ".sw-grid", start: "top 75%" } });
  });

  const colFr = active === "S" || active === "O" ? "1.45fr 1fr" : active === "W" || active === "T" ? "1fr 1.45fr" : "1fr 1fr";
  const rowFr = active === "S" || active === "W" ? "1.35fr 1fr" : active === "O" || active === "T" ? "1fr 1.35fr" : "1fr 1fr";
  const nodeX = active === "S" || active === "O" ? 59 : active === "W" || active === "T" ? 41 : 50;
  const nodeY = active === "S" || active === "W" ? 57.4 : active === "O" || active === "T" ? 42.6 : 50;

  return (
    <section ref={root} aria-labelledby="swot-title" className="relative bg-ink px-4 py-[12vh] md:px-12">
      <div className="mx-auto max-w-[96rem]">
        <div className="flex flex-col justify-between gap-6 px-2 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-amber">Scene 07</p>
            <h2 id="swot-title" className="sw-head mt-4 font-display text-[clamp(2.8rem,8.4vw,9rem)] leading-[0.9] tracking-[-0.02em]">
              <span className="sr-only">An honest look inward</span>
              <span aria-hidden="true">
                {["An honest", "look inward"].map((l, i) => (
                  <span key={l} className="block">
                    <span className="ow"><span className={`iw ${i ? "italic text-teal" : ""}`}>{l}</span></span>
                  </span>
                ))}
              </span>
            </h2>
          </div>
          <p className="max-w-xs text-sm font-light leading-relaxed text-paper/70">
            A SWOT of myself — what's inside me, and what's around me. Hover or tap a quadrant to lean into it.
          </p>
        </div>

        <div className="mt-10 flex items-center justify-between px-2 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-mute md:hidden">
          <span>Inside me</span>
          <span>Around me</span>
        </div>

        <div
          className="sw-grid relative mt-4 grid gap-px bg-paper/15 md:mt-12 md:h-[78svh] md:min-h-[34rem] md:[grid-template-columns:var(--cols)] md:[grid-template-rows:var(--rows)] md:transition-[grid-template-columns,grid-template-rows] md:duration-700 md:[transition-timing-function:cubic-bezier(.7,0,.2,1)]"
          style={{ "--cols": colFr, "--rows": rowFr } as React.CSSProperties}
          onMouseLeave={() => setActive(null)}
        >
          {order.map((k) => {
            const d = swot[k];
            const on = active === k;
            return (
              <article
                key={k}
                data-active={on}
                onMouseEnter={() => setActive(k)}
                className={cn("tile group relative overflow-hidden bg-ink transition-colors duration-700", `tile-${k}`)}
                style={{ backgroundColor: on ? `color-mix(in srgb, ${d.color} 9%, #0a0e11)` : undefined }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[0.18em] -right-[0.04em] select-none font-display text-[clamp(10rem,28vw,24rem)] leading-none transition-all duration-700 group-data-[active=true]:-translate-y-4"
                  style={{ color: d.color, opacity: on ? 0.2 : 0.07 }}
                >
                  {k}
                </span>
                <div className="tile-in relative flex h-full flex-col justify-between p-6 md:p-9">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="eyebrow" style={{ color: d.color }}>{sub[k]}</p>
                      <h3 className="mt-1">
                        <button
                          type="button"
                          aria-expanded={on}
                          onClick={() => setActive(on ? null : k)}
                          onFocus={() => setActive(k)}
                          className="font-display text-[clamp(2rem,4.2vw,4.2rem)] leading-none transition-all duration-500 hover:italic focus-visible:italic"
                        >
                          {d.name}
                        </button>
                      </h3>
                    </div>
                    <svg aria-hidden="true" viewBox="0 0 120 96" className="hidden h-14 w-[4.5rem] shrink-0 md:block md:h-20 md:w-24" style={{ color: d.color }}>
                      {visuals[k]}
                    </svg>
                  </div>
                  <ul className="mt-6 space-y-2 md:mt-0 md:space-y-3">
                    {d.items.map((it) => (
                      <li key={it} className="flex items-baseline gap-3 text-[clamp(0.95rem,1.35vw,1.25rem)] font-light">
                        <span className="h-px w-4 shrink-0 translate-y-[-0.3em] transition-all duration-500 group-data-[active=true]:w-8" style={{ background: d.color }} />
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
          {/* the person in the middle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-10 hidden -translate-x-1/2 -translate-y-1/2 transition-all duration-700 [transition-timing-function:cubic-bezier(.7,0,.2,1)] md:block"
            style={{ left: `${nodeX}%`, top: `${nodeY}%` }}
          >
            <div className="sw-node grid h-16 w-16 place-items-center rounded-full border border-paper/50 bg-ink font-display text-lg italic">me</div>
          </div>
        </div>
        <div className="mt-3 hidden justify-between px-2 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-mute md:flex">
          <span>Helps me ← → Holds me back</span>
          <span>Top: inside me · Bottom: around me</span>
        </div>
      </div>
    </section>
  );
}
