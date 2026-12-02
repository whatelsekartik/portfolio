import { gsap, useScene } from "../lib/gsap";

const traits = [
  { w: "Curious", note: "Also on my own list of five.", align: "md:ml-[4vw]", c: "text-teal" },
  { w: "Focused", note: "", align: "md:ml-auto md:mr-[6vw] md:text-right", c: "text-paper" },
  { w: "Helpful", note: "", align: "md:ml-[14vw]", c: "text-amber" },
];

export default function Traits() {
  const root = useScene<HTMLElement>(() => {
    traits.forEach((_, i) => {
      gsap.fromTo(
        `.tr-${i} .tr-word`,
        { x: i % 2 === 0 ? "-18vw" : "18vw" },
        { x: i % 2 === 0 ? "6vw" : "-6vw", ease: "none", scrollTrigger: { trigger: `.tr-${i}`, start: "top bottom", end: "bottom top", scrub: 0.8 } }
      );
      gsap.from(`.tr-${i} .tr-line`, {
        scaleX: 0,
        transformOrigin: i % 2 ? "right" : "left",
        duration: 1.4,
        ease: "power3.inOut",
        scrollTrigger: { trigger: `.tr-${i}`, start: "top 70%" },
      });
    });
  });

  return (
    <section ref={root} aria-labelledby="traits-title" className="relative overflow-hidden bg-ink py-[14vh]">
      <div className="mx-auto max-w-[96rem] px-6 md:px-16">
        <p className="eyebrow">Friends would describe me as</p>
        <h2 id="traits-title" className="sr-only">
          What friends say: Curious, Focused, Helpful
        </h2>
      </div>
      <ul className="mt-10 space-y-[4vh] md:mt-16">
        {traits.map((t, i) => (
          <li key={t.w} className={`tr-${i} group relative px-6 md:px-16`}>
            <div className={`${t.align} w-fit`}>
              <div className="tr-word font-display text-[clamp(4.2rem,20vw,22rem)] leading-[0.95] tracking-[-0.03em]">
                <span className={`${t.c} transition-all duration-700 [font-variation-settings:'wght'_400] group-hover:italic group-hover:tracking-[-0.01em]`}>{t.w}</span>
                <span className="text-ember">.</span>
              </div>
              <div className="tr-line h-px w-full bg-paper/25" />
              {t.note && <p className="eyebrow mt-3">{t.note}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
