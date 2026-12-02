import { gsap, useScene } from "../lib/gsap";
import { swot } from "../data";

const rows = [
  { k: "S" as const, verb: "Build", rest: "strength through hands-on mini projects." },
  { k: "W" as const, verb: "Fix", rest: "weaknesses with time limits — and ship the core work first." },
  { k: "O" as const, verb: "Seize", rest: "opportunities through campus events and collaborative projects." },
  { k: "T" as const, verb: "Mitigate", rest: "threats with weekly scheduling and phone-free study blocks." },
];

export default function Action() {
  const root = useScene<HTMLElement>((el) => {
    gsap.from(".ac-head .iw", { yPercent: 115, duration: 1.1, stagger: 0.07, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 65%" } });
    gsap.to(".ac-ghost", { xPercent: -30, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 } });

    rows.forEach((_, i) => {
      const trig = { trigger: `.ac-row-${i}`, start: "top 85%", end: "top 35%", scrub: 0.7 };
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: trig });
      tl.from(`.ac-row-${i} .ac-chip`, { opacity: 0, x: -40, duration: 0.3 }, 0)
        .fromTo(`.ac-row-${i} .ac-line`, { clipPath: "inset(-50% 100% -50% 0)" }, { clipPath: "inset(-50% -2% -50% 0)", duration: 0.5 }, 0.2)
        .from(`.ac-row-${i} .ac-head-dot`, { scale: 0, duration: 0.1 }, 0.7)
        .from(`.ac-row-${i} .ac-act`, { opacity: 0, x: 60, duration: 0.4 }, 0.55);
    });
  });

  return (
    <section ref={root} aria-labelledby="action-title" className="relative overflow-hidden bg-[#0b1114] px-6 py-[14vh] md:px-16">
      <div aria-hidden="true" className="ac-ghost pointer-events-none absolute left-[20%] top-[6%] whitespace-nowrap font-grot text-[26vw] font-extrabold leading-none text-paper/[0.025]">
        next → next → next →
      </div>
      <div className="relative mx-auto max-w-[90rem]">
        <p className="eyebrow text-amber">Scene 08</p>
        <h2 id="action-title" className="ac-head mt-4 font-display text-[clamp(2.8rem,8.4vw,9rem)] leading-[0.9] tracking-[-0.02em]">
          <span className="sr-only">Reflection into action</span>
          <span aria-hidden="true">
            {["Reflection", "into action"].map((l, i) => (
              <span key={l} className="block">
                <span className="ow"><span className={`iw ${i ? "italic text-amber" : ""}`}>{l}</span></span>
              </span>
            ))}
          </span>
        </h2>
        <div className="mt-10 hidden items-center justify-between font-mono text-[0.62rem] uppercase tracking-[0.22em] text-mute md:mt-16 md:flex">
          <span>← Looking back</span>
          <span className="h-px flex-1 mx-6 bg-paper/15" />
          <span className="text-paper/80">Moving forward →</span>
        </div>

        <ul className="mt-6 md:mt-10">
          {rows.map((r, i) => {
            const d = swot[r.k];
            return (
              <li key={r.k} className={`ac-row-${i} border-t border-paper/15 py-8 md:py-12`}>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-0">
                  <div className="ac-chip flex w-full shrink-0 items-center gap-4 md:w-[24%]">
                    <span className="grid h-12 w-12 place-items-center rounded-full border font-display text-2xl" style={{ borderColor: d.color, color: d.color }}>
                      {r.k}
                    </span>
                    <div>
                      <p className="font-display text-2xl leading-none md:text-3xl">{d.name}</p>
                      <p className="eyebrow mt-1 !text-[0.58rem]">{d.items.join(" · ")}</p>
                    </div>
                  </div>
                  <div className="ac-line relative hidden h-px flex-1 md:block" style={{ background: `linear-gradient(90deg, ${d.color}, ${d.color}88)` }}>
                    <svg className="ac-head-dot absolute -right-0.5 top-1/2 -translate-y-1/2" width="12" height="12" viewBox="0 0 12 12" fill={d.color} aria-hidden="true">
                      <path d="M0 0l12 6-12 6z" />
                    </svg>
                  </div>
                  <span className="font-mono text-lg md:hidden" style={{ color: d.color }} aria-hidden="true">↓</span>
                  <div className="ac-act md:w-[52%] md:pl-10">
                    <p className="font-display text-[clamp(1.8rem,4vw,4rem)] leading-[1.02]">
                      <span className="italic" style={{ color: d.color }}>{r.verb}</span> {r.rest}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
          <li className="border-t border-paper/15" />
        </ul>
      </div>
    </section>
  );
}
