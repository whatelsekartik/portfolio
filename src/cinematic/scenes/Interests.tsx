import { useRef } from "react";
import { gsap, reduced, useScene } from "../lib/gsap";

/* ---------------------------------------------------------------- 04.0 intro */
function Intro() {
  const root = useScene<HTMLElement>((el) => {
    gsap.from(".int-head .iw", { yPercent: 115, duration: 1.2, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 70%" } });
    gsap.from(".int-li", { opacity: 0, x: -30, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 50%" } });
    gsap.to(".int-bg", { xPercent: -25, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 } });
  });
  return (
    <section ref={root} aria-labelledby="int-title" className="relative flex min-h-[90svh] flex-col justify-center overflow-hidden bg-ink px-6 py-[14vh] md:px-16">
      <div aria-hidden="true" className="int-bg pointer-events-none absolute left-0 top-[8%] whitespace-nowrap font-grot text-[28vw] font-extrabold leading-none text-paper/[0.025]">
        build · solve · design · build · solve ·
      </div>
      <p className="eyebrow relative text-amber">Scene 04</p>
      <h2 id="int-title" className="int-head relative mt-5 font-display text-[clamp(3rem,11vw,12rem)] leading-[0.88] tracking-[-0.02em]">
        <span className="sr-only">What I like building</span>
        <span aria-hidden="true">
          {["What I like", "building"].map((l, i) => (
            <span className="block" key={l}>
              <span className="ow"><span className={`iw ${i ? "italic text-teal" : ""}`}>{l}</span></span>
            </span>
          ))}
        </span>
      </h2>
      <ol className="relative mt-10 grid gap-3 font-mono text-xs uppercase tracking-[0.18em] md:mt-16 md:grid-cols-3 md:gap-8">
        {["Building websites", "Logic & puzzles", "Pressure-free design"].map((t, i) => (
          <li key={t} className="int-li flex items-center gap-3 border-t border-paper/20 pt-3">
            <span className="text-amber">0{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------------------------------------------------------------- 04.1 websites */
const code = [
  '<main class="page">',
  '  <header class="nav"> … </header>',
  '  <section class="hero"> … </section>',
  "</main>",
  ".hero { display: grid; place-items: center; }",
  ".btn:hover { transform: translateY(-2px); }",
  "button.onclick = () => open(menu);",
];

function Websites() {
  const root = useScene<HTMLElement>((el) => {
    gsap.set(".stack", { rotationX: 62, rotationZ: -32 });
    gsap.set(".code-l", { opacity: 0, x: -10 });
    gsap.set(".pl-label", { opacity: 0 });
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top 60%", end: "bottom bottom", scrub: 0.8 },
    });
    tl.from(".web-head .iw", { yPercent: 110, stagger: 0.06, duration: 0.4, ease: "power3.out" }, 0)
      .from(".pl", { opacity: 0, y: 80, stagger: 0.12, duration: 0.5, ease: "power2.out" }, 0.1)
      .to(".stack", { rotationZ: -48, rotationX: 56, duration: 2.4 }, 0)
      .to(".pl-0", { z: -130, duration: 1 }, 0.7)
      .to(".pl-2", { z: 130, duration: 1 }, 0.7)
      .to(".pl-label", { opacity: 1, duration: 0.4 }, 1.4)
      .to(".code-l", { opacity: 1, x: 0, stagger: 0.12, duration: 0.3, ease: "power2.out" }, 0.4)
      .to(".pl-2 .ripple", { scale: 2.6, opacity: 0, duration: 0.8 }, 1.5)
      .to(".pl-2 .btn-ghost", { y: -6, duration: 0.5 }, 1.5)
      .to(".stack", { z: -40, duration: 0.6 }, 2)
      .to({}, { duration: 0.4 });
  });

  return (
    <section ref={root} aria-labelledby="web-title" className="pin-wrap relative h-[260vh] bg-[#0b1215]">
      <div className="pin-stage">
        <div className="layer mx-auto grid max-w-[90rem] grid-rows-[auto_1fr] px-6 pt-20 md:grid-cols-[0.9fr_1.1fr] md:grid-rows-1 md:items-center md:gap-8 md:px-16 md:pt-0">
          <div className="relative">
            <p className="eyebrow text-teal">01 — Interest</p>
            <h3 id="web-title" className="web-head mt-2 font-display text-[clamp(2.4rem,6.2vw,6.5rem)] leading-[0.92] md:mt-4">
              <span className="sr-only">Building websites</span>
              <span aria-hidden="true">
                {["Building", "websites"].map((l, i) => (
                  <span key={l} className="block">
                    <span className="ow"><span className={`iw ${i ? "italic text-teal" : ""}`}>{l}</span></span>
                  </span>
                ))}
              </span>
            </h3>
            <p className="mt-3 max-w-md text-[clamp(0.95rem,1.4vw,1.2rem)] font-light leading-snug text-paper/80 md:mt-6">
              Turning an idea into something people can click, read and use — one layer at a time.
            </p>
            <pre aria-hidden="true" className="mt-6 hidden font-mono text-[0.7rem] leading-[1.9] text-turq/70 md:block">
              {code.map((l, i) => (
                <span key={i} className="code-l block whitespace-pre">{l}</span>
              ))}
            </pre>
          </div>

          <div className="relative min-h-0" style={{ perspective: "1400px" }} aria-hidden="true">
            <div className="stack absolute left-1/2 top-1/2 aspect-[4/3] w-[min(78vw,30rem)] -translate-x-1/2 -translate-y-1/2 [transform-style:preserve-3d]">
              {/* structure */}
              <div className="pl pl-0 absolute inset-0 border border-teal/60 [background-image:linear-gradient(rgba(79,179,169,.25)_1px,transparent_1px),linear-gradient(90deg,rgba(79,179,169,.25)_1px,transparent_1px)] [background-size:25%_33.3%] bg-[#0d1d20]/80">
                <span className="pl-label absolute -left-1 -top-6 font-mono text-[0.62rem] uppercase tracking-widest text-teal">Structure</span>
              </div>
              {/* style */}
              <div className="pl pl-1 absolute inset-0 border border-amber/60 bg-[#1a1710]/45">
                <span className="pl-label absolute -left-1 -top-6 font-mono text-[0.62rem] uppercase tracking-widest text-amber">Style</span>
                <div className="absolute left-[6%] top-[8%] h-[14%] w-[88%] bg-amber/70" />
                <div className="absolute left-[6%] top-[30%] h-[44%] w-[52%] bg-teal/60" />
                <div className="absolute left-[64%] top-[30%] h-[44%] w-[30%] border border-paper/50" />
                <div className="absolute bottom-[8%] left-[6%] h-[8%] w-[40%] bg-paper/40" />
              </div>
              {/* interaction */}
              <div className="pl pl-2 absolute inset-0 border border-paper/60">
                <span className="pl-label absolute -left-1 -top-6 font-mono text-[0.62rem] uppercase tracking-widest text-paper">Interaction</span>
                <div className="btn-ghost absolute bottom-[14%] right-[10%] grid h-[16%] w-[34%] place-items-center rounded-full border border-turq text-[0.6rem] text-turq">
                  <span className="ripple absolute inset-0 rounded-full border border-turq" />
                  click
                </div>
                <svg className="absolute right-[28%] top-[56%] h-[18%] w-[10%] text-paper" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 2l7 18 3-8 8-3z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 04.2 puzzles */
// A tangram on a 400-unit square.
const pieces = [
  { id: "a", pts: "0,0 400,0 200,200", c: "#4fb3a9", from: [-380, -240, 140] },
  { id: "b", pts: "0,0 200,200 0,400", c: "#e5a24d", from: [-420, 120, -110] },
  { id: "c", pts: "400,0 400,200 300,100", c: "#d4682f", from: [360, -280, 200] },
  { id: "d", pts: "400,200 300,100 200,200 300,300", c: "#86dccf", from: [420, 40, -160] },
  { id: "e", pts: "200,200 300,300 200,400 100,300", c: "#eee8da", from: [260, 380, 90] },
  { id: "f", pts: "400,200 400,400 200,400", c: "#2f8d85", from: [440, 340, -240] },
  { id: "g", pts: "0,400 100,300 200,400", c: "#b9863d", from: [-300, 420, 300] },
];

function Puzzles() {
  const root = useScene<HTMLElement>((el) => {
    pieces.forEach((p) => gsap.set(`.tg-${p.id}`, { x: p.from[0], y: p.from[1], rotation: p.from[2], opacity: 0 }));
    gsap.set(".tg-frame", { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(".solved", { opacity: 0, y: 14 });
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top 60%", end: "bottom bottom", scrub: 0.8 },
    });
    tl.from(".pz-head .iw", { yPercent: 110, stagger: 0.06, duration: 0.4, ease: "power3.out" }, 0);
    pieces.forEach((p, i) => {
      tl.to(`.tg-${p.id}`, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 1.1, ease: "power3.inOut" }, 0.2 + i * 0.22);
    });
    tl.to(".tg-frame", { strokeDashoffset: 0, duration: 0.8 }, 2.1)
      .to(".tg-p", { fill: "#245c58", duration: 0.7 }, 2.4)
      .to(".tg-p", { stroke: "#eee8da", duration: 0.5 }, 2.4)
      .to(".tg-svg", { rotation: 90, duration: 0.8, ease: "power3.inOut", transformOrigin: "50% 50%" }, 3.1)
      .to(".solved", { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 3.4)
      .to({}, { duration: 0.5 });
  });

  return (
    <section ref={root} aria-labelledby="pz-title" className="pin-wrap relative h-[280vh] bg-[#0a1013]">
      <div className="pin-stage">
        <div className="layer mx-auto grid max-w-[90rem] grid-rows-[auto_1fr] px-6 pt-20 md:grid-cols-[1.1fr_0.9fr] md:grid-rows-1 md:items-center md:gap-8 md:px-16 md:pt-0">
          <div className="relative order-2 min-h-0 md:order-1">
            <svg viewBox="-60 -60 520 520" className="tg-svg mx-auto h-full max-h-[min(76svh,46rem)] w-full overflow-visible" role="img" aria-label="Seven geometric pieces assembling into a square">
              {pieces.map((p) => (
                <polygon key={p.id} className={`tg-${p.id} tg-p`} points={p.pts} fill={p.c} stroke="#0a1013" strokeWidth="2" strokeLinejoin="round" />
              ))}
              <rect className="tg-frame" pathLength={1} x="-14" y="-14" width="428" height="428" fill="none" stroke="#e5a24d" strokeWidth="1.5" />
            </svg>
          </div>
          <div className="relative order-1 md:order-2">
            <p className="eyebrow text-amber">02 — Interest</p>
            <h3 id="pz-title" className="pz-head mt-2 font-display text-[clamp(2.4rem,6.2vw,6.5rem)] leading-[0.92] md:mt-4">
              <span className="sr-only">Logic and puzzles</span>
              <span aria-hidden="true">
                {["Logic &", "puzzles"].map((l, i) => (
                  <span key={l} className="block">
                    <span className="ow"><span className={`iw ${i ? "italic text-amber" : ""}`}>{l}</span></span>
                  </span>
                ))}
              </span>
            </h3>
            <p className="mt-3 max-w-md text-[clamp(0.95rem,1.4vw,1.2rem)] font-light leading-snug text-paper/80 md:mt-6">
              Scattered pieces, one answer. I enjoy the moment when the mess clicks into place.
            </p>
            <p className="solved mt-4 inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-teal md:mt-8">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 9.5l4 4 8-9" /></svg>
              Solved. It fits.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 04.3 design */
const shapes = [
  { cls: "rounded-full bg-amber", s: "h-[14vmin] w-[14vmin]", p: "left-[8%] top-[14%]" },
  { cls: "rounded-full border-[1.5px] border-turq", s: "h-[22vmin] w-[22vmin]", p: "left-[62%] top-[10%]" },
  { cls: "bg-teal", s: "h-[5vmin] w-[30vmin]", p: "left-[28%] top-[70%]" },
  { cls: "bg-ember [clip-path:polygon(50%_0,100%_100%,0_100%)]", s: "h-[16vmin] w-[16vmin]", p: "left-[78%] top-[62%]" },
  { cls: "bg-paper [clip-path:inset(0_0_50%_0_round_999px_999px_0_0)]", s: "h-[12vmin] w-[24vmin]", p: "left-[6%] top-[60%]" },
  { cls: "border border-paper/60", s: "h-[12vmin] w-[12vmin] rotate-12", p: "left-[44%] top-[16%]" },
  { cls: "font-display text-[18vmin] italic leading-none text-paper/90", s: "", p: "left-[52%] top-[44%]", txt: "Aa" },
  { cls: "font-mono text-[9vmin] leading-none text-amber", s: "", p: "left-[22%] top-[36%]", txt: "+" },
];

function Design() {
  const board = useRef<HTMLDivElement>(null);
  const root = useScene<HTMLElement>((el) => {
    gsap.from(".shape", { scale: 0, rotation: () => gsap.utils.random(-120, 120), duration: 1.4, stagger: 0.08, ease: "elastic.out(1,0.6)", scrollTrigger: { trigger: el, start: "top 55%" } });
    gsap.from(".ds-w", { yPercent: 110, duration: 1.1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 65%" } });
  });

  const shuffle = () => {
    const b = board.current;
    if (!b) return;
    b.querySelectorAll<HTMLElement>(".shape").forEach((el) => {
      const minX = -el.offsetLeft;
      const maxX = b.clientWidth - el.offsetLeft - el.offsetWidth;
      const minY = -el.offsetTop;
      const maxY = b.clientHeight - el.offsetTop - el.offsetHeight;
      const props = {
        x: gsap.utils.random(minX, Math.max(minX, maxX)),
        y: gsap.utils.random(minY, Math.max(minY, maxY)),
        rotation: gsap.utils.random(-180, 180),
        scale: gsap.utils.random(0.7, 1.35),
      };
      if (reduced) gsap.set(el, props);
      else gsap.to(el, { ...props, duration: 1.3, ease: "back.out(1.5)" });
    });
  };

  return (
    <section ref={root} aria-labelledby="ds-title" className="relative overflow-hidden bg-[#0d1114] px-6 py-[12vh] md:px-16">
      <div className="mx-auto max-w-[90rem]">
        <p className="eyebrow text-ember">03 — Interest</p>
        <h3 id="ds-title" className="mt-3 flex flex-wrap items-baseline gap-x-[0.3em] leading-[0.9]">
          <span className="sr-only">Pressure-free design</span>
          <span aria-hidden="true" className="ow"><span className="iw ds-w font-grot text-[clamp(2.4rem,8vw,8.5rem)] font-extrabold tracking-[-0.05em]">Pressure-</span></span>
          <span aria-hidden="true" className="ow"><span className="iw ds-w font-display text-[clamp(2.8rem,9vw,9.5rem)] italic text-amber">free</span></span>
          <span aria-hidden="true" className="ow"><span className="iw ds-w outline-text font-grot text-[clamp(2.4rem,8vw,8.5rem)] font-light uppercase tracking-[0.02em] text-paper">design</span></span>
        </h3>
        <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-[clamp(0.95rem,1.4vw,1.2rem)] font-light leading-snug text-paper/80">
            Design is where I experiment without a rulebook — shapes, type and colour, moved around until something feels right.
          </p>
          <button
            onClick={shuffle}
            className="group inline-flex w-fit items-center gap-3 rounded-full border border-paper/30 py-2 pl-5 pr-2 font-mono text-[0.7rem] uppercase tracking-[0.18em] transition-colors hover:border-amber hover:text-amber"
          >
            Rearrange — no wrong answers
            <span className="grid h-8 w-8 place-items-center rounded-full bg-paper/10 transition-transform duration-700 group-hover:rotate-[360deg] group-hover:bg-amber group-hover:text-ink">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M12 7a5 5 0 1 1-1.8-3.8M12 1.5v3h-3" /></svg>
            </span>
          </button>
        </div>
        <div ref={board} className="relative mt-8 h-[58svh] overflow-hidden border border-paper/15" role="img" aria-label="A board of loose geometric shapes and letters that can be rearranged">
          <div aria-hidden="true" className="absolute inset-0 [background-image:radial-gradient(rgba(238,232,218,.12)_1px,transparent_1px)] [background-size:28px_28px]" />
          {shapes.map((s, i) => (
            <div key={i} className={`shape absolute ${s.p} ${s.s} ${s.cls}`} style={{ willChange: "transform" }}>
              {s.txt}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Interests() {
  return (
    <>
      <Intro />
      <Websites />
      <Puzzles />
      <Design />
    </>
  );
}
