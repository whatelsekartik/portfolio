import { useRef } from "react";
import { fx, gsap, finePointer, useScene } from "../lib/gsap";
import Particles from "../components/Particles";

const KARTIK = "KARTIK".split("");

// floating typographic fragments, grouped by depth (1 = far, 3 = near)
const floats = [
  { t: "curious", d: 1, s: "left-[8%] top-[22%]", c: "italic font-display text-3xl text-turq/40 md:text-5xl" },
  { t: "{ }", d: 3, s: "right-[9%] top-[26%]", c: "font-mono text-3xl text-amber/70 md:text-6xl" },
  { t: "build", d: 2, s: "left-[12%] bottom-[24%]", c: "font-grot text-2xl font-extrabold text-paper/20 md:text-5xl" },
  { t: "?", d: 3, s: "left-[46%] top-[12%]", c: "font-display text-5xl italic text-paper/30 md:text-8xl" },
  { t: "iterate", d: 1, s: "right-[14%] bottom-[30%]", c: "italic font-display text-2xl text-paper/25 md:text-4xl" },
  { t: "</>", d: 2, s: "right-[30%] bottom-[16%]", c: "font-mono text-xl text-teal/60 md:text-3xl" },
  { t: "v0.1 — work in progress", d: 1, s: "left-[6%] top-[58%]", c: "font-mono text-[0.65rem] uppercase tracking-[0.25em] text-mute/70" },
  { t: "logic", d: 2, s: "right-[6%] top-[52%] max-md:top-[34%]", c: "font-grot text-xl font-light text-teal/50 md:text-3xl" },
];

export default function Hero() {
  const depth = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];

  const root = useScene<HTMLElement>((el) => {
    // --- entrance (immediate, short; never blocks scrolling) ---
    const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
    intro
      .from(".k-letter", { yPercent: 118, rotate: 5, duration: 1.5, stagger: 0.07 }, 0.1)
      .fromTo(".g-wrap", { clipPath: "inset(-10% 100% -10% -2%)" }, { clipPath: "inset(-10% -4% -10% -2%)", duration: 1.8, ease: "power3.inOut" }, 0.8)
      .from(".g-line", { scaleX: 0, transformOrigin: "left", duration: 1.6, ease: "power3.inOut" }, 1)
      .from(".fw .bob", { opacity: 0, duration: 2, stagger: 0.12 }, 1)
      .from(".hero-fade", { opacity: 0, y: 12, duration: 1.2, stagger: 0.12 }, 1.4);

    // --- scroll: the title flies through the camera into the introduction ---
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8 },
    });
    tl.to(".hero-ui", { opacity: 0, duration: 1.2 }, 0)
      .to(".k-title", { scale: 3.6, yPercent: -14, ease: "power2.in", duration: 5 }, 0)
      .to(".k-title", { opacity: 0, duration: 2, ease: "power1.in" }, 3)
      .to(".g-title", { scale: 0.5, yPercent: 40, ease: "power2.in", duration: 5 }, 0)
      .to(".g-title", { opacity: 0, duration: 2 }, 3)
      .to(".fw", { scale: 2.6, opacity: 0, ease: "power2.in", duration: 5 }, 0)
      .to(fx, { warp: 1, duration: 5 }, 0)
      .to(fx, { warp: 0, duration: 2 }, 7)
      .to(".beam-wrap", { opacity: 0, duration: 3 }, 2)
      .fromTo(".hello", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.6, ease: "power2.out" }, 4.5)
      .to(".hello", { opacity: 0, y: -30, duration: 1.4, ease: "power1.in" }, 8)
      .fromTo(
        ".iris",
        { clipPath: "circle(0% at 50% 50%)" },
        { clipPath: "circle(100% at 50% 50%)", duration: 4, ease: "power2.inOut" },
        6
      );

    // --- pointer parallax by depth (desktop only) ---
    if (finePointer) {
      const setters = depth.map((r, i) => ({
        x: gsap.quickTo(r.current, "x", { duration: 1.4, ease: "power3.out" }),
        y: gsap.quickTo(r.current, "y", { duration: 1.4, ease: "power3.out" }),
        k: (i + 1) * 14,
      }));
      const k = gsap.quickTo(".k-title-mouse", "x", { duration: 1.6, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        setters.forEach((s) => {
          s.x(-nx * s.k * 2);
          s.y(-ny * s.k * 1.4);
        });
        k(nx * 14);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => window.removeEventListener("pointermove", onMove);
    }
  });

  return (
    <section ref={root} id="top" aria-labelledby="hero-title" className="pin-wrap relative h-[240vh]">
      <div className="pin-stage bg-ink">
        {/* atmosphere */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 110%, rgba(79,179,169,.16), transparent 70%), radial-gradient(ellipse 60% 50% at 80% 0%, rgba(229,162,77,.08), transparent 70%)",
          }}
        />
        <Particles mode="warp" />
        <div className="beam-wrap pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="beam absolute left-1/2 top-[8%] h-[90vh] w-[60vw] -translate-x-1/2"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(238,214,160,.13), rgba(79,179,169,.05) 45%, transparent 70%)",
              willChange: "transform",
            }}
          />
        </div>

        {/* floating type, three depth planes */}
        {[1, 2, 3].map((d, i) => (
          <div key={d} ref={depth[i]} className="pointer-events-none absolute inset-0">
            {floats
              .filter((f) => f.d === d)
              .map((f) => (
                <div key={f.t} className={`fw absolute ${f.s}`} aria-hidden="true">
                  <span className={`bob inline-block whitespace-nowrap ${f.c}`} style={{ animationDelay: `${(f.t.length % 5) * -1.3}s` }}>
                    {f.t}
                  </span>
                </div>
              ))}
          </div>
        ))}

        {/* title */}
        <div className="k-title-mouse absolute inset-0 grid place-items-center">
          <h1 id="hero-title" className="relative w-full select-none px-4 text-center">
            <span className="sr-only">Kartik Gaikwad</span>
            <div className="k-title font-display text-[clamp(4.5rem,min(27vw,40vh),30rem)] leading-[0.8] tracking-[-0.02em] text-paper [&_.ow]:pt-[0.1em]" aria-hidden="true" style={{ willChange: "transform" }}>
              {KARTIK.map((l, i) => (
                <span key={i} className="ow">
                  <span className="iw k-letter">{l}</span>
                </span>
              ))}
            </div>
            <div className="g-title relative mx-auto -mt-[0.5vh] w-fit" aria-hidden="true" style={{ willChange: "transform" }}>
              <div className="g-wrap relative">
                <div className="font-grot text-[clamp(2.2rem,min(14.5vw,21vh),17rem)] font-light uppercase leading-[1] tracking-[0.06em]">
                  <span className="outline-text text-paper/55">GAIKWAD</span>
                </div>
                <div className="light-text pointer-events-none absolute inset-0 font-grot text-[clamp(2.2rem,min(14.5vw,21vh),17rem)] font-light uppercase leading-[1] tracking-[0.06em]">
                  GAIKWAD
                </div>
              </div>
              <div className="g-line mx-auto mt-3 h-px w-full bg-gradient-to-r from-transparent via-amber to-transparent" />
            </div>
          </h1>
        </div>

        {/* quiet framing UI */}
        <div className="hero-ui pointer-events-none absolute inset-0">
          <div className="hero-fade eyebrow absolute left-5 top-[4.6rem] md:left-8 md:top-[5.2rem]">
            <span className="text-amber">(Know me)</span> — a portfolio in progress
          </div>
          <div className="hero-fade eyebrow absolute bottom-14 right-5 text-right md:bottom-7 md:right-8 md:pr-8">
            B.Tech Information Technology
            <br />
            PCCOE · Applied AI &amp; Data Science
          </div>
          <div className="hero-fade absolute bottom-16 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 md:bottom-8">
            <span className="eyebrow !text-paper/70">Scroll</span>
            <span className="relative block h-12 w-px overflow-hidden bg-paper/15">
              <span className="scrollcue absolute inset-0 bg-amber" />
            </span>
          </div>
        </div>

        {/* transition into scene 01 */}
        <div className="iris pointer-events-none absolute inset-0 bg-deep" style={{ clipPath: "circle(0% at 50% 50%)" }} />
        <div className="hello pointer-events-none absolute inset-0 z-10 grid place-items-center px-6 text-center opacity-0">
          <p className="font-display text-[clamp(2.4rem,7vw,6.5rem)] italic leading-[1.02] text-paper">
            Hello.
            <span className="block not-italic text-teal">Let me introduce myself.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
