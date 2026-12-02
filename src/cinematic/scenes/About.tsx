import { gsap, useScene } from "../lib/gsap";
import { Scrub } from "../components/Words";

const caps = [
  { k: "01", t: "Creating on the web" },
  { k: "02", t: "Solving things practically" },
  { k: "03", t: "Getting better, daily" },
];

export default function About() {
  const root = useScene<HTMLElement>((el) => {
    gsap.set(".dr", { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(".cap", { opacity: 0.25 });
    gsap.set(".cursor-dot", { x: 40, y: 30 });
    gsap.set(".orbit", { opacity: 0 });
    gsap.set(".w", { opacity: 0.12 });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7 },
    });
    tl.from(".about-head .iw", { yPercent: 110, duration: 0.5, stagger: 0.05, ease: "power3.out" }, 0)
      .to(".w", { opacity: 1, duration: 0.05, stagger: 0.03 }, 0.2)
      // 1: browser being built
      .to(".g1 .dr", { strokeDashoffset: 0, duration: 0.45, stagger: 0.04 }, 0.15)
      .to(".cap-0", { opacity: 1, duration: 0.1 }, 0.2)
      // 2: curiosity / problem solving
      .to(".g2 .dr", { strokeDashoffset: 0, duration: 0.4, stagger: 0.05 }, 1.05)
      .to(".orbit", { opacity: 0.5, duration: 0.3 }, 1.4)
      .to(".cap-0", { opacity: 0.45, duration: 0.1 }, 1.05)
      .to(".cap-1", { opacity: 1, duration: 0.1 }, 1.05)
      // 3: steady improvement
      .to(".g3 .dr", { strokeDashoffset: 0, duration: 0.5, stagger: 0.05 }, 1.9)
      .to(".cap-1", { opacity: 0.45, duration: 0.1 }, 1.9)
      .to(".cap-2", { opacity: 1, duration: 0.1 }, 1.9)
      .to(".cursor-dot", { x: 0, y: 0, duration: 0.5 }, 0.5)
      .to({}, { duration: 0.4 }); // hold at the end

  });

  return (
    <section ref={root} aria-labelledby="about-title" className="pin-wrap relative h-[320vh] bg-deep">
      <div className="pin-stage">
        <div className="absolute inset-0 opacity-60" style={{ background: "radial-gradient(ellipse 60% 60% at 75% 50%, rgba(79,179,169,.12), transparent 70%)" }} />
        <div className="layer mx-auto grid max-w-[88rem] grid-rows-[38%_1fr] gap-2 px-6 pb-16 pt-20 md:grid-cols-[1.05fr_1fr] md:grid-rows-1 md:items-center md:gap-10 md:px-16 md:pb-0 md:pt-0">
          {/* illustration */}
          <div className="relative order-first row-start-1 md:order-last md:col-start-2">
            <svg viewBox="0 0 400 400" className="mx-auto h-full max-h-[78svh] w-full text-paper" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="A line drawing of a website wireframe, a magnifying glass and a rising staircase">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M20 0H0V20" stroke="rgba(238,232,218,.07)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="400" height="400" fill="url(#grid)" stroke="none" />
              <g className="g1 text-teal">
                <rect className="dr" pathLength={1} x="40" y="48" width="250" height="172" rx="6" />
                <path className="dr" pathLength={1} d="M40 78H290" />
                <circle className="dr" pathLength={1} cx="56" cy="63" r="3.5" />
                <circle className="dr" pathLength={1} cx="70" cy="63" r="3.5" />
                <circle className="dr" pathLength={1} cx="84" cy="63" r="3.5" />
                <rect className="dr text-amber" pathLength={1} x="56" y="94" width="110" height="14" />
                <path className="dr" pathLength={1} d="M56 124H160M56 136H140M56 148H152" />
                <rect className="dr" pathLength={1} x="184" y="94" width="88" height="62" />
                <path className="dr" pathLength={1} d="M184 94L272 156M272 94L184 156" opacity=".5" />
                <rect className="dr" pathLength={1} x="56" y="170" width="68" height="34" />
                <rect className="dr" pathLength={1} x="134" y="170" width="68" height="34" />
                <rect className="dr" pathLength={1} x="212" y="170" width="60" height="34" />
              </g>
              <g className="cursor-dot">
                <path className="text-amber" d="M236 168l0 26 7-6 5 12 5-2-5-12 9-1z" fill="#e5a24d" stroke="none" />
              </g>
              <g className="g2 text-turq">
                <circle className="dr" pathLength={1} cx="300" cy="294" r="44" />
                <path className="dr" pathLength={1} d="M332 326L370 364" strokeWidth="5" />
                <path className="dr text-amber" pathLength={1} d="M284 284c0-12 9-19 17-19 9 0 16 6 16 15 0 8-6 11-12 15-3 2-5 4-5 9" />
                <circle className="dr text-amber" pathLength={1} cx="300" cy="318" r="2" />
                <g className="orbit spin-slow" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
                  <circle cx="300" cy="294" r="58" strokeDasharray="2 8" />
                </g>
              </g>
              <g className="g3 text-paper">
                <path className="dr" pathLength={1} d="M30 372H96V338H152V304H208V270" />
                <path className="dr text-amber" pathLength={1} d="M208 270V240M208 240l18 8-18 8" />
                <path className="dr" pathLength={1} d="M30 372H210" opacity=".35" />
              </g>
            </svg>
          </div>

          {/* words */}
          <div className="relative md:col-start-1 md:row-start-1">
            <p className="eyebrow mb-3 text-amber md:mb-5">Scene 01</p>
            <h2 id="about-title" className="about-head font-display text-[clamp(2.4rem,6.6vw,7rem)] leading-[0.92] tracking-[-0.01em]">
              <span className="sr-only">A little about me</span>
              <span aria-hidden="true">
                {["A little", "about me"].map((l, i) => (
                  <span key={i} className="block">
                    <span className="ow">
                      <span className={`iw ${i ? "italic text-teal" : ""}`}>{l}</span>
                    </span>
                  </span>
                ))}
              </span>
            </h2>
            <p className="mt-4 max-w-[34rem] text-[clamp(1rem,1.7vw,1.5rem)] font-light leading-[1.45] text-paper md:mt-8">
              <Scrub text="I'm studying Information Technology at PCCOE and building projects across web software, campus products, and electronics. I learn by making things, testing them, and improving what does not work yet." />
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 md:mt-9">
              {caps.map((c, i) => (
                <li key={c.k} className={`cap cap-${i} flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.16em]`}>
                  <span className="text-amber">{c.k}</span>
                  {c.t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
