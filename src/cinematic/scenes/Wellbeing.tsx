import { gsap, useScene } from "../lib/gsap";
import { Words } from "../components/Words";

const items = [
  {
    t: "A fixed sleep and wake schedule",
    d: "The same time to go to bed, and the same time to get up.",
    icon: (
      <>
        <path className="wb" pathLength={1} d="M120 30a80 80 0 1 0 70 118 64 64 0 0 1-70-118z" />
        <path className="wb" pathLength={1} d="M185 40v20M175 50h20M215 100v12M209 106h12" />
      </>
    ),
  },
  {
    t: "Daily physical movement",
    d: "Some movement, every single day.",
    icon: <path className="wb" pathLength={1} d="M10 110h58l16-60 28 120 22-80 14 20h82" />,
  },
  {
    t: "No more late-night scrolling",
    d: "Put the phone down before the night turns into a feed.",
    icon: (
      <>
        <rect className="wb" pathLength={1} x="82" y="22" width="76" height="136" rx="12" />
        <path className="wb" pathLength={1} d="M106 38h28M110 140h20" />
        <path className="wb" pathLength={1} d="M50 30l140 130" />
      </>
    ),
  },
  {
    t: "Pause. Breathe. Choose one thing.",
    d: "When stress rises: stop, breathe, list my priorities, and tackle one task.",
    icon: (
      <>
        {[22, 46, 70].map((r) => (
          <circle key={r} className="wb" pathLength={1} cx="120" cy="100" r={r} />
        ))}
        <circle cx="120" cy="100" r="4" fill="currentColor" stroke="none" />
      </>
    ),
    breath: true,
  },
  {
    t: "Short outdoor walks",
    d: "Without checking the phone.",
    icon: (
      <>
        <circle className="wb" pathLength={1} cx="190" cy="48" r="22" />
        <path className="wb" pathLength={1} d="M10 180C70 170 50 120 110 112S170 90 230 80" />
        <path className="wb" pathLength={1} d="M40 100v-26M40 74a12 12 0 1 0 .1 0M85 70v-30M85 40a10 10 0 1 0 .1 0" />
      </>
    ),
  },
];

export default function Wellbeing() {
  const root = useScene<HTMLElement>((el) => {
    gsap.set(".wb", { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.from(".wl-head .iw", { yPercent: 115, duration: 2, stagger: 0.12, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 60%" } });
    gsap.from(".wl-sub", { opacity: 0, y: 20, duration: 2.2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 40%" } });
    items.forEach((_, i) => {
      const st = { trigger: `.wi-${i}`, start: "top 72%" };
      gsap.from(`.wi-${i} .wi-n, .wi-${i} .wi-line`, { opacity: 0, scaleX: 0, transformOrigin: "left", duration: 2, ease: "power2.out", scrollTrigger: st });
      gsap.from(`.wi-${i} .wi-t .iw`, { yPercent: 105, opacity: 0, duration: 2, stagger: 0.12, ease: "power2.out", scrollTrigger: st });
      gsap.from(`.wi-${i} .wi-d`, { opacity: 0, y: 16, duration: 2.2, delay: 0.5, ease: "power2.out", scrollTrigger: st });
      gsap.to(`.wi-${i} .wb`, { strokeDashoffset: 0, duration: 3.2, stagger: 0.25, ease: "power1.inOut", scrollTrigger: st });
    });
    gsap.to(".dusk", { yPercent: -18, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.5 } });
  });

  return (
    <section
      ref={root}
      aria-labelledby="wb-title"
      className="relative [overflow:clip]"
      style={{ background: "linear-gradient(180deg, #0a0e11 0%, #0f2024 22%, #17302f 55%, #1b2a26 78%, #0a0e11 100%)" }}
    >
      {/* soft, slow light */}
      <div className="dusk pointer-events-none absolute -bottom-[10%] left-[-20%] h-[80%] w-[90%] opacity-70" style={{ background: "radial-gradient(ellipse at center, rgba(229,162,77,.16), transparent 65%)" }} />
      <div aria-hidden="true" className="pointer-events-none sticky top-0 -mb-[100svh] grid h-[100svh] place-items-center">
        <div
          className="breathe h-[min(70vmin,40rem)] w-[min(70vmin,40rem)] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(134,220,207,.22) 0%, rgba(79,179,169,.1) 40%, transparent 68%)", willChange: "transform, opacity" }}
        />
      </div>

      <div className="relative mx-auto max-w-[84rem] px-6 md:px-16">
        <header className="flex min-h-[100svh] flex-col justify-center">
          <p className="eyebrow text-turq">Scene 09</p>
          <h2 id="wb-title" className="wl-head mt-5 font-display text-[clamp(2.8rem,9.4vw,10rem)] leading-[0.92] tracking-[-0.02em]">
            <span className="sr-only">Taking care of the process</span>
            <span aria-hidden="true">
              {["Taking care", "of the process"].map((l, i) => (
                <span key={l} className="block">
                  <span className="ow"><span className={`iw ${i ? "italic text-turq" : ""}`}>{l}</span></span>
                </span>
              ))}
            </span>
          </h2>
          <p className="wl-sub mt-8 max-w-sm text-base font-light leading-relaxed text-paper/75">
            Slower from here. A few small promises to myself, so the work stays sustainable.
          </p>
        </header>

        {items.map((it, i) => (
          <article key={it.t} className={`wi-${i} flex min-h-[80svh] items-center py-16 ${i % 2 ? "md:justify-end" : ""}`}>
            <div className={`grid w-full items-center gap-8 md:w-[78%] md:grid-cols-[auto_1fr] md:gap-16 ${i % 2 ? "md:[direction:rtl] md:[&>*]:[direction:ltr]" : ""}`}>
              <svg aria-hidden="true" viewBox="0 0 240 200" className="h-28 w-36 text-turq/80 md:h-44 md:w-56" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                {it.icon}
              </svg>
              <div>
                <div className="flex items-center gap-4">
                  <span className="wi-n font-mono text-xs text-amber">0{i + 1}</span>
                  <span className="wi-line h-px w-16 bg-paper/30" />
                </div>
                <h3 className="wi-t mt-4 font-display text-[clamp(2rem,4.6vw,4.8rem)] leading-[1.02]">
                  <Words text={it.t} />
                </h3>
                <p className="wi-d mt-5 max-w-md text-[clamp(1rem,1.4vw,1.25rem)] font-light leading-relaxed text-paper/75">{it.d}</p>
                {it.breath && (
                  <p className="mt-5 font-mono text-[0.68rem] uppercase tracking-[0.3em] text-turq" aria-hidden="true">
                    <span className="breathe-label">in … and out</span>
                  </p>
                )}
              </div>
            </div>
          </article>
        ))}
        <div className="h-[30svh]" />
      </div>
    </section>
  );
}
