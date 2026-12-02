import { gsap, useScene } from "../lib/gsap";
import { Words } from "../components/Words";

const items = [
  {
    w: "Curious",
    d: "I keep asking how things work — and teach myself to find out.",
    cls: "font-display italic text-teal text-[clamp(4rem,min(23vw,34vh),24rem)] leading-[0.9]",
    echo: "text-teal/25",
  },
  {
    w: "Creative",
    d: "I like making things look and feel right, and I start by simply trying ideas.",
    cls: "font-grot font-extrabold tracking-[-0.04em] text-amber text-[clamp(3.2rem,min(17vw,28vh),20rem)] leading-[0.95]",
    echo: "text-amber/25",
  },
  {
    w: "Independent",
    d: "I'm at ease learning on my own and working things out without a map.",
    cls: "font-display text-paper text-[clamp(3rem,min(17.5vw,30vh),21rem)] leading-[0.9] tracking-[-0.02em]",
    echo: "text-paper/20",
  },
  {
    w: "Thoughtful",
    d: "I listen first, reflect often, and think before I move.",
    cls: "font-grot font-light tracking-[-0.03em] text-turq text-[clamp(3rem,min(15.5vw,26vh),18rem)] leading-[0.95]",
    echo: "text-turq/25",
  },
  {
    w: "Determined",
    d: "Once I pick something, I keep at it — a little better each time.",
    cls: "font-grot font-extrabold uppercase tracking-[-0.045em] text-ember text-[clamp(2.6rem,min(13.2vw,22vh),16rem)] leading-[0.95]",
    echo: "text-ember/25",
  },
];

function Ghost({ i }: { i: number }) {
  const common = "pointer-events-none absolute left-1/2 top-1/2 h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2";
  switch (i) {
    case 0:
      return (
        <div aria-hidden="true" className={`${common} grid place-items-center font-display text-[70vmin] italic leading-none text-teal/[0.07]`}>
          ?
        </div>
      );
    case 1:
      return (
        <svg aria-hidden="true" viewBox="0 0 400 400" className={`${common} text-amber/20`} fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M20 280c40-80 70 40 110-20s60-140 100-60 50 80 80 20 50-60 70-30" />
          <path d="M20 310c40-80 70 40 110-20s60-140 100-60 50 80 80 20 50-60 70-30" opacity=".5" />
          <circle cx="200" cy="120" r="46" />
          <rect x="60" y="60" width="60" height="60" transform="rotate(14 90 90)" />
        </svg>
      );
    case 2:
      return (
        <svg aria-hidden="true" viewBox="0 0 400 400" className={`${common} text-paper/30`} fill="currentColor">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
            <circle key={n} cx={100 + (n % 3) * 22} cy={200 + Math.floor(n / 3) * 22} r="3" opacity=".5" />
          ))}
          <circle cx="330" cy="110" r="6" fill="#e5a24d" />
          <path d="M150 220C220 200 280 150 322 116" stroke="currentColor" fill="none" strokeDasharray="2 6" />
        </svg>
      );
    case 3:
      return (
        <svg aria-hidden="true" viewBox="0 0 400 400" className={`${common} text-turq/25`} fill="none" stroke="currentColor" strokeWidth="1">
          {[40, 80, 120, 160, 195].map((r) => (
            <circle key={r} cx="200" cy="200" r={r} opacity={1 - r / 260} />
          ))}
        </svg>
      );
    default:
      return (
        <svg aria-hidden="true" viewBox="0 0 400 400" className={`${common} text-ember/25`} fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M40 360H110V300H180V240H250V180H320V120" />
          <path d="M320 120V70M320 70l-20 22M320 70l20 22" />
          <path d="M40 380H360" opacity=".5" />
        </svg>
      );
  }
}

export default function FiveWords() {
  const root = useScene<HTMLElement>((el) => {
    gsap.set(".wl", { opacity: 0 });
    gsap.set(".wdot", { opacity: 0.25, scaleX: 1 });
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top 75%", end: "bottom bottom", scrub: 0.8 },
    });
    // lead-in: the very first word needs room to arrive
    tl.to({}, { duration: 0.15 }, 0);
    items.forEach((_, i) => {
      const t = i * 1 + 0.15;
      tl.fromTo(`.wl-${i}`, { opacity: 0, z: -2400 }, { opacity: 1, z: 0, duration: 0.5, ease: "power2.out" }, t)
        .fromTo(`.wl-${i} .echo-a`, { x: -80, scale: 1.12 }, { x: 80, duration: 1.2 }, t)
        .fromTo(`.wl-${i} .echo-b`, { x: 140, scale: 1.4 }, { x: -140, duration: 1.2 }, t)
        .fromTo(`.wl-${i} .iw.d`, { yPercent: 115 }, { yPercent: 0, duration: 0.3, stagger: 0.02, ease: "power3.out" }, t + 0.35)
        .fromTo(`.wl-${i} .dline`, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power2.out" }, t + 0.3)
        .to(`.wdot-${i}`, { opacity: 1, scaleX: 3, duration: 0.2 }, t);
      if (i < items.length - 1) {
        tl.to(`.wl-${i}`, { opacity: 0, z: 520, duration: 0.4, ease: "power2.in" }, t + 0.8).to(
          `.wdot-${i}`,
          { opacity: 0.25, scaleX: 1, duration: 0.2 },
          t + 0.8
        );
      }
    });
    tl.to({}, { duration: 0.25 });
  });

  return (
    <section ref={root} aria-labelledby="words-title" className="pin-wrap relative h-[560vh]">
      <div className="pin-stage bg-ink" style={{ perspective: "900px" }}>
        <h2 id="words-title" className="sr-only">
          Five words: Curious, Creative, Independent, Thoughtful, Determined
        </h2>
        <div className="rm-hide absolute left-5 top-[4.6rem] z-10 md:left-8 md:top-[5.2rem]">
          <p className="eyebrow">
            <span className="text-amber">Scene 02</span> — Five words
          </p>
        </div>
        {items.map((it, i) => (
          <div key={it.w} className={`layer wl wl-${i} flex flex-col items-center justify-center px-4 text-center`} style={{ willChange: "transform, opacity" }}>
            <Ghost i={i} />
            <div className="relative">
              <div aria-hidden="true" className={`echo-b outline-text pointer-events-none absolute inset-0 grid place-items-center whitespace-nowrap ${it.cls} ${it.echo}`}>
                {it.w}
              </div>
              <div aria-hidden="true" className={`echo-a outline-text pointer-events-none absolute inset-0 grid place-items-center whitespace-nowrap ${it.cls} ${it.echo}`}>
                {it.w}
              </div>
              <h3 className={`relative whitespace-nowrap ${it.cls}`}>{it.w}</h3>
            </div>
            <div className="dline mt-5 h-px w-24 origin-left bg-amber md:mt-8" />
            <p className="mt-4 max-w-[26rem] text-[clamp(1rem,1.5vw,1.3rem)] font-light leading-snug text-paper/85 md:mt-6">
              <Words text={it.d} inner="d" />
            </p>
            <span className="eyebrow mt-6 hidden md:block">
              0{i + 1} / 05
            </span>
          </div>
        ))}
        <div className="rm-hide absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 md:bottom-8" aria-hidden="true">
          {items.map((_, i) => (
            <span key={i} className={`wdot wdot-${i} block h-[3px] w-3 origin-center bg-paper`} />
          ))}
        </div>
      </div>
    </section>
  );
}
