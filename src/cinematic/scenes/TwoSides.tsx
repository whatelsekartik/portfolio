import { gsap, useScene } from "../lib/gsap";

const group = ["Conversations", "Collaboration", "Active listening", "Dependability"];
const solo = ["Deep focus", "Reflection", "Mental recharge"];

const nodes = [
  [60, 80], [150, 40], [240, 90], [110, 160], [210, 190], [300, 150], [70, 250], [170, 280], [270, 260],
];
const links = [[0, 1], [1, 2], [0, 3], [1, 3], [2, 4], [3, 4], [2, 5], [4, 5], [3, 6], [4, 7], [6, 7], [7, 8], [5, 8], [4, 8]];

function Network() {
  return (
    <svg aria-hidden="true" viewBox="0 0 360 330" className="h-full w-full text-amber" fill="none" stroke="currentColor">
      {links.map(([a, b], i) => (
        <line key={i} className="net-l" x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} strokeWidth="0.8" opacity=".5" />
      ))}
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="5" fill="currentColor" stroke="none" />
          <circle
            className="pulse-ring"
            cx={x}
            cy={y}
            r="12"
            strokeWidth="0.8"
            style={{ animationDelay: `${i * -0.7}s`, transformBox: "fill-box", transformOrigin: "center" }}
          />
        </g>
      ))}
    </svg>
  );
}

function Solitude() {
  return (
    <svg aria-hidden="true" viewBox="0 0 360 330" className="h-full w-full text-turq" fill="none" stroke="currentColor">
      {[0, 1, 2, 3].map((i) => (
        <circle
          key={i}
          className="pulse-ring"
          cx="180"
          cy="165"
          r="120"
          strokeWidth="0.8"
          style={{ animationDuration: "12s", animationDelay: `${i * -3}s`, transformBox: "fill-box", transformOrigin: "center" }}
        />
      ))}
      <circle cx="180" cy="165" r="6" fill="currentColor" stroke="none" />
      <circle cx="180" cy="165" r="40" strokeWidth="0.6" strokeDasharray="1 7" opacity=".6" />
    </svg>
  );
}

export default function TwoSides() {
  const root = useScene<HTMLElement>((el) => {
    const stage = el.querySelector<HTMLElement>(".split-stage")!;
    gsap.set(stage, { "--split": "50%" });
    gsap.set([".a-item", ".b-item"], { opacity: 0, y: 18 });
    gsap.set(".a-vis, .b-vis", { opacity: 0.35 });
    gsap.set(".balance", { opacity: 0, y: 20 });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top 60%", end: "bottom bottom", scrub: 0.9 },
    });
    tl.from(".two-title .iw", { yPercent: 115, duration: 0.5, stagger: 0.08, ease: "power3.out" }, 0)
      .to({}, { duration: 0.7 })
      // → group
      .to(".two-title", { opacity: 0, y: -30, duration: 0.5 }, 1.1)
      .to(stage, { "--split": "82%", duration: 1, ease: "power2.inOut" }, 1.1)
      .to(".a-vis", { opacity: 1, duration: 0.6 }, 1.3)
      .to(".a-item", { opacity: 1, y: 0, duration: 0.4, stagger: 0.18, ease: "power2.out" }, 1.6)
      .to({}, { duration: 0.9 })
      // → solitude
      .to(".a-item", { opacity: 0, y: -14, duration: 0.4, stagger: 0.05 }, 3.4)
      .to(".a-vis", { opacity: 0.2, duration: 0.5 }, 3.4)
      .to(stage, { "--split": "18%", duration: 1.5, ease: "power2.inOut" }, 3.4)
      .to(".b-vis", { opacity: 1, duration: 0.6 }, 4.1)
      .to(".b-item", { opacity: 1, y: 0, duration: 0.4, stagger: 0.18, ease: "power2.out" }, 4.5)
      .to({}, { duration: 0.9 })
      // → balance
      .to(".b-item", { opacity: 0, y: -14, duration: 0.4, stagger: 0.05 }, 6.2)
      .to(stage, { "--split": "50%", duration: 1.2, ease: "power2.inOut" }, 6.2)
      .to(".a-vis,.b-vis", { opacity: 0.7, duration: 0.8 }, 6.4)
      .to(".balance", { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 7)
      .to({}, { duration: 0.8 });
  });

  return (
    <section ref={root} aria-labelledby="two-title" className="pin-wrap relative h-[560vh]">
      <div className="split-stage pin-stage bg-ink">
        {/* GROUP SIDE */}
        <div className="side-a layer" style={{ background: "radial-gradient(ellipse 70% 70% at 25% 50%, #3a2412 0%, #17110c 60%, #100d0a 100%)" }}>
          <div className="a-vis absolute left-[48%] top-[6%] h-[38%] w-[50%] md:left-[44%] md:top-[18%] md:h-[64%] md:w-[38%]">
            <Network />
          </div>
          <div className="absolute inset-x-6 top-[11%] md:inset-x-auto md:left-[7%] md:top-1/2 md:w-[38%] md:-translate-y-1/2">
            <p className="eyebrow !text-amber">In a group</p>
            <h3 className="mt-2 font-display text-[clamp(2.2rem,5vw,5rem)] leading-none text-paper">Among people</h3>
            <ul className="mt-4 space-y-1.5 md:mt-6 md:space-y-3">
              {group.map((g) => (
                <li key={g} className="a-item flex items-baseline gap-3 text-[clamp(0.95rem,1.5vw,1.35rem)] font-light">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* SOLITUDE SIDE */}
        <div className="side-b layer" style={{ background: "radial-gradient(ellipse 70% 70% at 75% 50%, #0d3138 0%, #081a1e 60%, #061215 100%)" }}>
          <div className="b-vis absolute bottom-[4%] right-[2%] h-[38%] w-[50%] md:bottom-auto md:left-auto md:right-[44%] md:top-[18%] md:h-[64%] md:w-[38%]">
            <Solitude />
          </div>
          <div className="absolute inset-x-6 bottom-[11%] md:inset-x-auto md:bottom-auto md:right-[7%] md:top-1/2 md:w-[38%] md:-translate-y-1/2 md:text-right">
            <p className="eyebrow !text-turq">Alone</p>
            <h3 className="mt-2 font-display text-[clamp(2.2rem,5vw,5rem)] italic leading-none text-paper">With myself</h3>
            <ul className="mt-4 space-y-1.5 md:mt-6 md:space-y-3">
              {solo.map((g) => (
                <li key={g} className="b-item flex items-baseline gap-3 text-[clamp(0.95rem,1.5vw,1.35rem)] font-light md:flex-row-reverse">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-turq" />
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* divider */}
        <div className="split-line rm-hide pointer-events-none absolute bottom-0 top-0 z-10 w-px bg-paper/40">
          <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-paper bg-ink" />
        </div>

        {/* titles */}
        <div className="two-title rm-flow rm-first pointer-events-none absolute inset-0 z-20 grid place-items-center px-4 text-center">
          <div>
            <p className="eyebrow mb-4 text-amber">Scene 03</p>
            <h2 id="two-title" className="font-display text-[clamp(2.6rem,9vw,9.5rem)] leading-[0.9]">
              <span className="sr-only">Two sides, one person</span>
              <span aria-hidden="true" className="block">
                <span className="ow"><span className="iw">Two sides,</span></span>
              </span>
              <span aria-hidden="true" className="block italic">
                <span className="ow"><span className="iw">one person.</span></span>
              </span>
            </h2>
          </div>
        </div>
        <div className="balance rm-flow pointer-events-none absolute inset-0 z-20 grid place-items-center px-6 text-center">
          <div className="max-w-xl rounded-sm bg-ink/70 px-6 py-6 backdrop-blur-[2px]">
            <p className="eyebrow mb-3 text-paper/70">A balanced ambivert</p>
            <p className="font-display text-[clamp(1.6rem,3.6vw,3.2rem)] leading-[1.1]">
              I listen in a crowd. I think in the quiet. <span className="italic text-amber">Neither side wins</span> — I need both.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
