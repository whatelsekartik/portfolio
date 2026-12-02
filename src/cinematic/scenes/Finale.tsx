import { gsap, reduced, useScene } from "../lib/gsap";
import { education, socials } from "../../data/portfolioData";
import Particles from "../components/Particles";

// the journey as a constellation — one small glyph per earlier scene
const pts: [number, number][] = [
  [90, 440], [200, 270], [320, 410], [440, 240], [560, 390], [680, 220], [800, 370], [920, 210], [1030, 340], [1120, 190],
];

function smooth(p: [number, number][]) {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

const glyphs = [
  <><circle r="5" fill="currentColor" stroke="none" /><circle r="14" /></>,
  <><rect x="-15" y="-11" width="30" height="22" rx="2" /><path d="M-15 -4H15" /></>,
  <>{[-16, -8, 0, 8, 16].map((x, i) => <circle key={x} cx={x} cy={0} r={2 + i * 0.8} fill="currentColor" stroke="none" />)}</>,
  <><circle r="14" /><path d="M0 -14a14 14 0 0 1 0 28z" fill="currentColor" /></>,
  <><path d="M0 -15L15 12H-15z" /><path d="M0 -15V12" opacity=".5" /></>,
  <><rect x="-14" y="-14" width="28" height="28" rx="2" /><path d="M-7 0H7M0 -7V7" /></>,
  <path d="M-16 0q8-14 16 0t16 0" />,
  <><rect x="-14" y="-14" width="12" height="12" /><rect x="2" y="-14" width="12" height="12" /><rect x="-14" y="2" width="12" height="12" /><rect x="2" y="2" width="12" height="12" fill="currentColor" /></>,
  <path d="M-16 0H14M6 -8l8 8-8 8" />,
  <><circle r="14" strokeDasharray="3 4" /><circle r="4" /></>,
];

export default function Finale() {
  const root = useScene<HTMLElement>((el) => {
    const len = el.querySelector<SVGPathElement>(".map-path")!.getTotalLength();
    gsap.set(".map-path", { strokeDasharray: len, strokeDashoffset: len });
    gsap.set(".map-g", { opacity: 0, scale: 0.2 });
    gsap.set(".f-card > *", { opacity: 0, y: 24 });
    gsap.set(".f-dot", { opacity: 0 });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top 50%", end: "bottom bottom", scrub: 0.9 },
    });
    tl.fromTo(".map", { scale: 2.6, xPercent: 24, yPercent: 8, opacity: 0.2 }, { scale: 1, xPercent: 0, yPercent: 0, opacity: 1, duration: 2.4, ease: "power2.inOut" }, 0)
      .to(".map-path", { strokeDashoffset: 0, duration: 2.2 }, 0.1)
      .to(".map-g", { opacity: 1, scale: 1, duration: 0.3, stagger: 0.2, ease: "back.out(2)", transformOrigin: "50% 50%" }, 0.2)
      .to(".map-lbl", { opacity: 1, duration: 0.3, stagger: 0.2 }, 0.5)
      // title
      .to(".map", { opacity: 0.3, scale: 0.78, yPercent: -12, duration: 1.2 }, 2.5)
      .from(".f-title .iw", { yPercent: 118, rotate: 4, duration: 0.8, stagger: 0.06, ease: "power3.out" }, 2.6)
      .to(".f-dot", { opacity: 1, duration: 0.2 }, 3.4)
      .to(".f-title", { yPercent: -62, scale: 0.55, duration: 1, ease: "power2.inOut" }, 4.2)
      .to(".f-card > *", { opacity: 1, y: 0, duration: 0.5, stagger: 0.15, ease: "power2.out" }, 4.7)
      .to({}, { duration: 0.8 });
  });

  return (
    <section ref={root} aria-labelledby="final-title" className="pin-wrap relative h-[420vh]">
      <div className="pin-stage bg-ink">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 70% 60% at 50% 60%, rgba(79,179,169,.14), transparent 70%), radial-gradient(ellipse 50% 40% at 85% 100%, rgba(229,162,77,.14), transparent 70%)" }} />
        <Particles mode="drift" />

        <div className="map absolute inset-0 grid place-items-center" aria-hidden="true">
          <svg viewBox="0 0 1200 560" className="h-auto w-[96vw] max-w-[90rem] text-paper" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            <path className="map-path" d={smooth(pts)} stroke="#e5a24d" strokeWidth="1" opacity=".7" />
            {pts.map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <g className="map-g">{glyphs[i]}</g>
                <text className="map-lbl" y="36" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="2" opacity=".55">
                  {String(i).padStart(2, "0")}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="layer flex items-center justify-center px-4 text-center">
          <h2 id="final-title" className="f-title font-display text-[clamp(3.4rem,min(16.5vw,26vh),19rem)] uppercase leading-[0.86] tracking-[-0.02em]" style={{ willChange: "transform" }}>
            <span className="sr-only">Still becoming.</span>
            <span aria-hidden="true" className="block">
              <span className="ow"><span className="iw italic text-paper/90">Still</span></span>
            </span>
            <span aria-hidden="true" className="block">
              <span className="ow"><span className="iw">Becoming</span></span>
              <span className="f-dot blink text-amber">.</span>
            </span>
          </h2>
        </div>

        <div className="layer flex items-end justify-center px-6 pb-[11svh] text-center md:pb-[9svh]">
          <div className="f-card flex max-w-xl flex-col items-center">
            <p className="font-display text-[clamp(2rem,5vw,4rem)] leading-none">Kartik Gaikwad</p>
            <p className="eyebrow mt-3 !text-paper/80">B.Tech Information Technology · PCCOE</p>
            <p className="eyebrow mt-2 !text-paper/55">Also studying Applied AI &amp; Data Science</p>
            <p className="mt-5 text-[clamp(0.95rem,1.4vw,1.15rem)] font-light leading-relaxed text-paper/80">
              Thank you for taking the time to get to know me. This is a work in progress — and so am I.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-5 font-mono text-[0.62rem] uppercase tracking-[0.16em]">
              <a className="text-amber transition-colors hover:text-paper" href={`mailto:${socials.email}`}>Email me ↗</a>
              <a className="text-paper/70 transition-colors hover:text-teal" href={socials.github} target="_blank" rel="noreferrer">GitHub ↗</a>
              <a className="text-paper/70 transition-colors hover:text-teal" href={socials.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            </div>
            <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 font-mono text-[0.52rem] uppercase tracking-wider text-paper/45" aria-label="Academic highlights">
              {education.achievements.slice(0, 3).map((achievement) => <li key={achievement}>{achievement}</li>)}
            </ul>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })}
              className="group mt-6 inline-flex items-center gap-3 rounded-full border border-paper/30 py-2 pl-5 pr-2 font-mono text-[0.7rem] uppercase tracking-[0.18em] transition-colors hover:border-amber hover:text-amber"
            >
              Back to the beginning
              <span className="grid h-8 w-8 place-items-center rounded-full bg-paper/10 transition-all duration-500 group-hover:-translate-y-1 group-hover:bg-amber group-hover:text-ink">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M6 11V1M2 5l4-4 4 4" /></svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
