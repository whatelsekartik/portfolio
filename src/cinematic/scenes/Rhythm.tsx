import { useRef } from "react";
import { gsap, useScene } from "../lib/gsap";

const stages = [
  {
    t: "Lectures & Labs",
    d: "Learning in the classroom, then trying it out hands-on in the lab.",
    sky: "radial-gradient(ellipse 80% 70% at 70% 40%, #17403f 0%, #0b1a1d 70%)",
    c: "#86dccf",
    icon: (
      <>
        <path className="ic" pathLength={1} d="M125 30h50M135 30v78L62 240a22 22 0 0 0 19 33h138a22 22 0 0 0 19-33L165 108V30" />
        <path className="ic" pathLength={1} d="M90 200q30-16 60 0t60 0" />
        <circle className="ic" pathLength={1} cx="140" cy="228" r="7" />
        <circle className="ic" pathLength={1} cx="172" cy="214" r="4" />
        <circle className="ic" pathLength={1} cx="150" cy="70" r="3" />
        <circle className="ic" pathLength={1} cx="164" cy="52" r="5" />
      </>
    ),
  },
  {
    t: "Study & Revision",
    d: "Going back over what I've learned until it actually sticks.",
    sky: "radial-gradient(ellipse 80% 70% at 30% 50%, #3a2c14 0%, #14110c 70%)",
    c: "#e5a24d",
    icon: (
      <>
        <path className="ic" pathLength={1} d="M30 80q60-30 120 8 60-38 120-8v165q-60-30-120 8-60-38-120-8z" />
        <path className="ic" pathLength={1} d="M150 88v165" />
        <path className="ic" pathLength={1} d="M55 120q35-12 70 6M55 150q35-12 70 6M55 180q35-12 70 6M175 126q35-18 70-6M175 156q35-18 70-6" />
      </>
    ),
  },
  {
    t: "Skill Exploration",
    d: "Following curiosity into things the syllabus doesn't hand me.",
    sky: "radial-gradient(ellipse 80% 70% at 65% 55%, #0f3446 0%, #0a1620 70%)",
    c: "#4fb3a9",
    icon: (
      <>
        <path className="ic" pathLength={1} d="M105 80L40 150l65 70M195 80l65 70-65 70" />
        <path className="ic" pathLength={1} d="M170 60l-40 180" />
        <path className="ic" pathLength={1} d="M230 40v36M212 58h36M60 250v24M48 262h24" />
      </>
    ),
  },
  {
    t: "Meals & Rest",
    d: "Eating properly and switching off — the part that keeps everything else going.",
    sky: "radial-gradient(ellipse 80% 70% at 35% 55%, #4a2514 0%, #1a110d 70%)",
    c: "#d4682f",
    icon: (
      <>
        <path className="ic" pathLength={1} d="M60 120h150v70a55 55 0 0 1-55 55h-40a55 55 0 0 1-55-55z" />
        <path className="ic" pathLength={1} d="M210 140h18a26 26 0 0 1 0 52h-18" />
        <path className="ic" pathLength={1} d="M105 100q-14-20 0-40M140 100q-14-20 0-40M175 100q-14-20 0-40" />
        <path className="ic" pathLength={1} d="M50 262h180" />
      </>
    ),
  },
];

const NODE_X = [80, 360, 640, 920];
const PATH = "M80 70C200 70 240 40 360 40S520 80 640 80S800 50 920 50";

export default function Rhythm() {
  const dot = useRef<SVGCircleElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const base = useRef<SVGPathElement>(null);

  const root = useScene<HTMLElement>((el) => {
    const path = base.current!;
    const total = path.getTotalLength();
    // length at each node, found by walking the (x-monotonic) path
    const nodeLen = NODE_X.map((x) => {
      let lo = 0;
      let hi = total;
      for (let i = 0; i < 30; i++) {
        const mid = (lo + hi) / 2;
        if (path.getPointAtLength(mid).x < x) lo = mid;
        else hi = mid;
      }
      return lo;
    });
    const state = { len: nodeLen[0] };
    const place = () => {
      const p = path.getPointAtLength(state.len);
      dot.current?.setAttribute("cx", String(p.x));
      dot.current?.setAttribute("cy", String(p.y));
      if (trail.current) trail.current.style.strokeDashoffset = String(total - state.len);
    };
    if (trail.current) trail.current.style.strokeDasharray = String(total);
    place();

    gsap.set(".rs", { opacity: 0 });
    gsap.set(".sky", { opacity: 0 });
    gsap.set(".sky-0", { opacity: 1 });
    gsap.set(".ic", { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(".nlabel", { opacity: 0.35 });
    gsap.set(".node", { attr: { r: 5 } });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top 70%", end: "bottom bottom", scrub: 0.8 },
    });
    tl.to({}, { duration: 0.1 }, 0);
    stages.forEach((_, i) => {
      const t = i + 0.1;
      tl.fromTo(`.rs-${i}`, { opacity: 0 }, { opacity: 1, duration: 0.3 }, t)
        .fromTo(`.rs-${i} .iw`, { yPercent: 115 }, { yPercent: 0, duration: 0.35, stagger: 0.05, ease: "power3.out" }, t + 0.05)
        .fromTo(`.rs-${i} .rs-p`, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, t + 0.3)
        .to(`.rs-${i} .ic`, { strokeDashoffset: 0, duration: 0.5, stagger: 0.05 }, t + 0.05)
        .to(`.nlabel-${i}`, { opacity: 1, duration: 0.2 }, t)
        .to(`.node-${i}`, { attr: { r: 9 }, fill: stages[i].c, duration: 0.2 }, t);
      if (i > 0) tl.to(`.sky-${i}`, { opacity: 1, duration: 0.4 }, t - 0.15);
      if (i < stages.length - 1) {
        tl.to(`.rs-${i}`, { opacity: 0, y: -30, duration: 0.3, ease: "power2.in" }, t + 0.7).to(
          state,
          { len: nodeLen[i + 1], duration: 0.5, ease: "power2.inOut", onUpdate: place },
          t + 0.6
        );
      }
    });
    tl.to({}, { duration: 0.3 });
  });

  return (
    <section ref={root} aria-labelledby="rhythm-title" className="rhythm-root pin-wrap relative h-[500vh]">
      <div className="pin-stage bg-ink">
        {stages.map((s, i) => (
          <div key={i} className={`sky sky-${i} layer rm-hide`} style={{ background: s.sky }} />
        ))}
        <h2 id="rhythm-title" className="sr-only">My day, my rhythm: Lectures and labs, study and revision, skill exploration, meals and rest</h2>
        <p className="rm-hide eyebrow absolute left-5 top-[4.6rem] z-10 md:left-8 md:top-[5.2rem]">
          <span className="text-amber">Scene 06</span> — My day, my rhythm
        </p>

        {stages.map((s, i) => (
          <div key={s.t} className={`rs rs-${i} layer flex items-center px-6 pb-[24svh] pt-24 md:px-20 md:pb-[22svh]`}>
            <div className="mx-auto grid w-full max-w-[84rem] items-center gap-4 md:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="eyebrow mb-3" style={{ color: s.c }}>
                  0{i + 1} / 04
                </p>
                <h3 className="font-display text-[clamp(2.6rem,8.4vw,9rem)] leading-[0.92] tracking-[-0.02em]">
                  <span className="sr-only">{s.t}</span>
                  <span aria-hidden="true">
                    {s.t.split(" ").map((w, k) => (
                      <span key={k}>
                        <span className="ow"><span className={`iw ${k === s.t.split(" ").length - 1 ? "italic" : ""}`} style={k === s.t.split(" ").length - 1 ? { color: s.c } : undefined}>{w}</span></span>{" "}
                      </span>
                    ))}
                  </span>
                </h3>
                <p className="rs-p mt-4 max-w-md text-[clamp(0.95rem,1.4vw,1.25rem)] font-light leading-snug text-paper/80 md:mt-6">{s.d}</p>
              </div>
              <svg aria-hidden="true" viewBox="0 0 300 300" className="mx-auto hidden h-[38vmin] w-[38vmin] md:block" fill="none" stroke={s.c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                {s.icon}
              </svg>
            </div>
          </div>
        ))}

        {/* progression track */}
        <div className="rm-hide absolute inset-x-0 bottom-[7svh] z-10 mx-auto w-[min(92vw,70rem)] md:bottom-[8svh]" aria-hidden="true">
          <div className="relative">
            <svg viewBox="0 0 1000 120" className="h-auto w-full overflow-visible" fill="none">
              <path ref={base} d={PATH} stroke="rgba(238,232,218,.2)" strokeWidth="1.2" strokeDasharray="3 6" />
              <path ref={trail} d={PATH} stroke="#eee8da" strokeWidth="1.6" />
              {NODE_X.map((x, i) => (
                <circle key={x} className={`node node-${i}`} cx={x} cy={[70, 40, 80, 50][i]} r="5" fill="#0a0e11" stroke="#eee8da" strokeWidth="1.4" />
              ))}
              <circle ref={dot} r="4" fill="#e5a24d" />
            </svg>
            <div className="relative -mt-2 h-10">
              {stages.map((s, i) => (
                <span
                  key={s.t}
                  className={`nlabel nlabel-${i} ${i === 0 ? "-translate-x-[30%]" : i === 3 ? "-translate-x-[70%]" : "-translate-x-1/2"} md:-translate-x-1/2 absolute w-[4.5rem] text-center font-mono text-[0.55rem] uppercase leading-tight tracking-[0.12em] md:w-40 md:text-[0.65rem]`}
                  style={{ left: `${NODE_X[i] / 10}%` }}
                >
                  {s.t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ habit audit */
const keep = ["Planning before tasks", "Taking screen breaks"];
const fix = ["Consistent sleep timing", "Single-task focus"];

export function HabitAudit() {
  const root = useScene<HTMLElement>((el) => {
    gsap.from(".au-head .iw", { yPercent: 115, duration: 1.1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 65%" } });
    gsap.from(".au-row", { opacity: 0, y: 40, duration: 1, stagger: 0.14, ease: "power3.out", scrollTrigger: { trigger: ".au-rows", start: "top 80%" } });
    gsap.from(".au-rule", { scaleX: 0, transformOrigin: "left", duration: 1.4, stagger: 0.14, ease: "power3.inOut", scrollTrigger: { trigger: ".au-rows", start: "top 80%" } });
    gsap.fromTo(".au-check", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, stagger: 0.3, ease: "power2.out", scrollTrigger: { trigger: ".au-rows", start: "top 70%" } });
  });
  return (
    <section ref={root} aria-labelledby="audit-title" className="relative bg-[#e8e2d2] px-6 py-[14vh] text-ink md:px-16">
      <div className="mx-auto max-w-[84rem]">
        <p className="eyebrow !text-ink/60">The habit audit</p>
        <h3 id="audit-title" className="au-head mt-4 font-display text-[clamp(2.6rem,8vw,8.5rem)] leading-[0.92] tracking-[-0.02em]">
          <span className="sr-only">An honest look at my habits</span>
          <span aria-hidden="true">
            {["A quick", "look at my habits."].map((l, i) => (
              <span key={l} className="block">
                <span className="ow"><span className={`iw ${i ? "italic text-[#1f7a72]" : ""}`}>{l}</span></span>
              </span>
            ))}
          </span>
        </h3>

        <div className="au-rows mt-14 grid gap-14 md:mt-20 md:grid-cols-2 md:gap-20">
          <div>
            <p className="eyebrow !text-[#1f7a72]">Working for me</p>
            <ul className="mt-4">
              {keep.map((k) => (
                <li key={k} className="au-row">
                  <div className="au-rule h-px w-full bg-ink/30" />
                  <div className="flex items-center gap-5 py-5 md:py-7">
                    <svg width="38" height="38" viewBox="0 0 38 38" fill="none" stroke="#1f7a72" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="19" cy="19" r="16" opacity=".35" />
                      <path className="au-check" pathLength={1} d="M10 20l6 6 12-14" />
                    </svg>
                    <span className="font-display text-[clamp(1.7rem,3.4vw,3.2rem)] leading-none">{k}</span>
                  </div>
                </li>
              ))}
              <li className="au-rule h-px w-full bg-ink/30" />
            </ul>
          </div>
          <div>
            <p className="eyebrow !text-[#b9731d]">Still improving</p>
            <ul className="mt-4">
              {fix.map((k) => (
                <li key={k} className="au-row">
                  <div className="au-rule h-px w-full bg-ink/30" />
                  <div className="flex items-center gap-5 py-5 md:py-7">
                    <svg width="38" height="38" viewBox="0 0 38 38" fill="none" stroke="#b9731d" strokeWidth="2" aria-hidden="true">
                      <circle className="spin-slow" style={{ transformOrigin: "center", animationDuration: "14s" }} cx="19" cy="19" r="16" strokeDasharray="4 6" strokeLinecap="round" />
                      <circle cx="19" cy="19" r="3" fill="#b9731d" stroke="none" />
                    </svg>
                    <span className="font-display text-[clamp(1.7rem,3.4vw,3.2rem)] italic leading-none">{k}</span>
                  </div>
                </li>
              ))}
              <li className="au-rule h-px w-full bg-ink/30" />
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
