import { useRef } from "react";
import { finePointer, gsap, isSmall, useScene } from "../lib/gsap";
import { Scrub } from "../components/Words";

const scat = [
  { x: -420, y: -260, r: -40 },
  { x: -500, y: 80, r: 30 },
  { x: 300, y: -300, r: 60 },
  { x: 480, y: -60, r: -50 },
  { x: -300, y: 380, r: 25 },
  { x: 420, y: 320, r: -30 },
  { x: 0, y: 460, r: 10 },
];

const steps = [
  {
    k: "Scene 05 — Something I'm building",
    h: (
      <>
        Campus<span className="text-amber">+</span>
      </>
    ),
    p: "Current builds span Campus+ for student life, SiteMango for local businesses, EcoSwitch for classroom energy, and Civic Issue for community reporting.",
  },
  {
    k: "01 / Announcements",
    h: <>What's happening, <span className="italic text-teal">in one place.</span></>,
    p: "Campus announcements, gathered where students will actually look.",
  },
  {
    k: "02 / Peer-shared resources",
    h: <>Students <span className="italic text-amber">helping</span> students.</>,
    p: "Resources shared by peers, for peers.",
  },
  {
    k: "03 / Clubs & events",
    h: <>Find where <span className="italic text-turq">to belong.</span></>,
    p: "Clubs and events side by side — what's on, and who's behind it.",
  },
  {
    k: "Status — work in progress",
    h: <>Still being built.</>,
    p: "Campus+ is an active work in progress. It isn't finished, and I'm not going to pretend it is.",
  },
];

const cam = (px: number, py: number, s: number) =>
  isSmall()
    ? { scale: 1.04, xPercent: 0, yPercent: 0 }
    : camFull(px, py, s);
const camFull = (px: number, py: number, s: number) => ({
  scale: s,
  xPercent: (0.5 - px) * s * 100 * 0.45,
  yPercent: (0.5 - py) * s * 100 * 0.45,
});

const Lines = ({ n, w = ["80%", "55%"] }: { n: number; w?: string[] }) => (
  <>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} className="flex items-center gap-[6%]">
        <span className="skel h-[0.9em] w-[0.9em] shrink-0 !rounded-[1px]" />
        <div className="flex-1 space-y-[0.35em]">
          <div className="skel h-[0.4em]" style={{ width: w[i % w.length] }} />
          <div className="skel h-[0.3em] !opacity-60" style={{ width: "40%" }} />
        </div>
      </div>
    ))}
  </>
);

function ModHead({ t, c }: { t: string; c: string }) {
  return (
    <div className="mb-[5%] flex items-center gap-2 font-mono text-[clamp(0.45rem,1vw,0.68rem)] uppercase tracking-[0.14em]" style={{ color: c }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
      {t}
    </div>
  );
}

export default function CampusPlus() {
  const tilt = useRef<HTMLDivElement>(null);

  const root = useScene<HTMLElement>((el) => {
    gsap.set(".mod", { opacity: 1, borderColor: "rgba(238,232,218,.25)" });
    gsap.set(".step", { opacity: 0, y: 30 });
    gsap.set(".cam", { rotationY: -22, rotationX: 10, transformOrigin: "50% 50%" });
    gsap.set(".chip-dot", { opacity: 1 });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top 40%", end: "bottom bottom", scrub: 0.9 },
    });

    // 0 — pieces from the previous scene fly in and assemble the interface
    tl.from(".ui-shell", { opacity: 0, duration: 1.2 }, 0.6)
      .from(".ui-part", {
        x: (i) => scat[i].x,
        y: (i) => scat[i].y,
        rotation: (i) => scat[i].r,
        opacity: 0,
        scale: 0.4,
        duration: 1.2,
        stagger: 0.14,
        ease: "power3.out",
      }, 0)
      .from(".skel", { scaleX: 0, transformOrigin: "left", duration: 0.5, stagger: 0.012, ease: "power2.out" }, 1)
      .to(".cam", { rotationY: 0, rotationX: 0, duration: 1.6, ease: "power2.inOut" }, 0.4)
      .to(".step-0", { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0.5);

    const dim = (t: number) => tl.to(".mod", { opacity: 0.28, borderColor: "rgba(238,232,218,.12)", duration: 0.3 }, t);
    const lit = (sel: string, t: number, c: string) => tl.to(sel, { opacity: 1, borderColor: c, duration: 0.3 }, t);
    const swap = (from: number, to: number, t: number) => {
      tl.to(`.step-${from}`, { opacity: 0, y: -24, duration: 0.3, ease: "power2.in" }, t).to(
        `.step-${to}`,
        { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
        t + 0.3
      );
    };

    // 1 — announcements
    swap(0, 1, 1.9);
    dim(1.9);
    lit(".mod-ann", 2.1, "#4fb3a9");
    tl.to(".cam", { ...cam(0.4, 0.34, 1.2), duration: 0.9, ease: "power2.inOut" }, 2);
    // 2 — resources
    swap(1, 2, 3.4);
    dim(3.4);
    lit(".mod-res", 3.6, "#e5a24d");
    tl.to(".cam", { ...cam(0.79, 0.34, 1.2), duration: 0.9, ease: "power2.inOut" }, 3.5);
    // 3 — clubs & events
    swap(2, 3, 4.9);
    dim(4.9);
    lit(".mod-clb", 5.1, "#86dccf");
    lit(".mod-evt", 5.1, "#86dccf");
    tl.to(".cam", { ...cam(0.6, 0.78, 1.15), duration: 0.9, ease: "power2.inOut" }, 5);
    // 4 — status: pull back, everything lit, still under construction
    swap(3, 4, 6.4);
    tl.to(".mod", { opacity: 1, borderColor: "rgba(238,232,218,.25)", duration: 0.5 }, 6.5)
      .to(".cam", { scale: 1, xPercent: 0, yPercent: 0, duration: 1, ease: "power2.inOut" }, 6.4)
      .to({}, { duration: 0.8 });

    // pointer tilt on the product (desktop only)
    if (finePointer && tilt.current) {
      const rx = gsap.quickTo(tilt.current, "rotationX", { duration: 0.9, ease: "power3.out" });
      const ry = gsap.quickTo(tilt.current, "rotationY", { duration: 0.9, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        const r = tilt.current!.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 8);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
      };
      const onLeave = () => {
        rx(0);
        ry(0);
      };
      const t = tilt.current;
      t.addEventListener("pointermove", onMove);
      t.addEventListener("pointerleave", onLeave);
      return () => {
        t.removeEventListener("pointermove", onMove);
        t.removeEventListener("pointerleave", onLeave);
      };
    }
  });

  return (
    <section ref={root} aria-labelledby="campus-title" className="pin-wrap relative h-[700vh]">
      <div className="pin-stage bg-[#080c0f]">
        <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(rgba(79,179,169,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(79,179,169,.06)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_60%_50%,black,transparent_75%)]" />
        <h2 id="campus-title" className="sr-only">
          Campus+, something I'm building
        </h2>

        <div className="layer mx-auto grid max-w-[96rem] grid-rows-[minmax(0,50%)_1fr] px-5 pt-16 md:grid-cols-[0.78fr_1.22fr] md:grid-rows-1 md:items-center md:gap-6 md:px-14 md:pt-0">
          {/* ---- product visual ---- */}
          <div className="relative order-1 flex min-h-0 items-center justify-center md:order-2" style={{ perspective: "1600px" }} aria-hidden="true">
            <div ref={tilt} className="w-full max-w-[52rem]" style={{ transformStyle: "preserve-3d" }}>
              <div className="cam relative w-full" style={{ willChange: "transform" }}>
                <div className="ui-shell absolute -inset-[2%] border border-paper/20 bg-[#0e1519]" />
                <div className="relative aspect-[16/11] w-full max-h-[44svh] md:max-h-none">
                  <div className="absolute inset-0 grid grid-cols-[17%_1fr] grid-rows-[12%_1fr] gap-[1.6%] p-[1.6%] text-[clamp(0.5rem,1.1vw,0.9rem)]">
                    {/* top bar */}
                    <div className="ui-part col-span-2 flex items-center justify-between border border-paper/15 bg-[#121b20] px-[2%]">
                      <span className="font-display text-[1.7em] leading-none">
                        Campus<span className="text-amber">+</span>
                      </span>
                      <span className="skel h-[0.6em] w-[30%]" />
                      <span className="h-[1.3em] w-[1.3em] rounded-full border border-teal" />
                    </div>
                    {/* sidebar */}
                    <div className="ui-part space-y-[18%] border border-paper/15 bg-[#121b20] p-[12%]">
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-[10%]">
                          <span className={`h-[0.9em] w-[0.9em] shrink-0 rounded-[1px] ${i === 0 ? "bg-amber" : "bg-paper/20"}`} />
                          <span className="skel h-[0.4em] flex-1" />
                        </div>
                      ))}
                    </div>
                    {/* modules */}
                    <div className="grid grid-cols-2 grid-rows-2 gap-[2%]">
                      <div className="ui-part mod mod-ann border border-paper/12 bg-[#121b20] p-[5%]">
                        <ModHead t="Announcements" c="#4fb3a9" />
                        <div className="mb-[6%] h-[18%] border-l-2 border-amber bg-amber/15" />
                        <div className="space-y-[6%]"><Lines n={3} /></div>
                      </div>
                      <div className="ui-part mod mod-res border border-paper/12 bg-[#121b20] p-[5%]">
                        <ModHead t="Peer-shared resources" c="#e5a24d" />
                        <div className="grid grid-cols-3 gap-[6%]">
                          {[0, 1, 2].map((i) => (
                            <div key={i} className="aspect-[3/4] border border-paper/20 p-[12%] [clip-path:polygon(0_0,72%_0,100%_24%,100%_100%,0_100%)]">
                              <div className="skel mb-[20%] h-[0.3em]" />
                              <div className="skel mb-[20%] h-[0.3em] !w-2/3" />
                              <div className="skel h-[0.3em] !w-1/2" />
                            </div>
                          ))}
                        </div>
                        <div className="mt-[6%] flex gap-[4%]">
                          <span className="skel h-[0.8em] w-[26%] !rounded-full" />
                          <span className="skel h-[0.8em] w-[20%] !rounded-full" />
                        </div>
                      </div>
                      <div className="ui-part mod mod-clb border border-paper/12 bg-[#121b20] p-[5%]">
                        <ModHead t="Clubs" c="#86dccf" />
                        <div className="flex">
                          {["#4fb3a9", "#e5a24d", "#86dccf", "#d4682f"].map((c, i) => (
                            <span key={i} className="-ml-[3%] h-[2.2em] w-[2.2em] rounded-full border-2 border-[#121b20] first:ml-0" style={{ background: c, opacity: 0.8 }} />
                          ))}
                        </div>
                        <div className="mt-[8%] space-y-[6%]"><Lines n={2} w={["70%", "50%"]} /></div>
                      </div>
                      <div className="ui-part mod mod-evt border border-paper/12 bg-[#121b20] p-[5%]">
                        <ModHead t="Events" c="#86dccf" />
                        <div className="grid grid-cols-7 gap-[5%]">
                          {Array.from({ length: 21 }).map((_, i) => (
                            <span key={i} className={`aspect-square rounded-full ${i === 9 || i === 16 ? "bg-amber" : "bg-paper/20"}`} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* honest label */}
                <div className="ui-part mt-3 flex items-center gap-3 font-mono text-[clamp(0.5rem,1vw,0.68rem)] uppercase tracking-[0.16em] text-paper/70">
                  <span className="chip-dot relative inline-block h-2 w-2 rounded-full bg-amber">
                    <span className="pulse-ring absolute inset-0 rounded-full bg-amber" />
                  </span>
                  Concept layout · work in progress · not a live screenshot
                </div>
              </div>
            </div>
          </div>

          {/* ---- narrative ---- */}
          <div className="relative order-2 min-h-0 md:order-1">
            {steps.map((s, i) => (
              <div key={i} className={`step step-${i} layer flex flex-col justify-start pt-4 md:justify-center md:pt-0`}>
                <p className="eyebrow text-amber">{s.k}</p>
                <p className={`mt-3 font-display leading-[0.95] tracking-[-0.01em] ${i === 0 ? "text-[clamp(3.4rem,9.5vw,9rem)]" : "text-[clamp(2rem,5vw,5rem)]"}`}>{s.h}</p>
                <p className="mt-3 max-w-md text-[clamp(0.9rem,1.35vw,1.2rem)] font-light leading-snug text-paper/80 md:mt-6">{s.p}</p>
                {i === 4 && (
                  <p className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-teal md:mt-6">
                    building<span className="blink text-amber">_</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CampusLesson() {
  const root = useScene<HTMLElement>((el) => {
    gsap.set(".w", { opacity: 0.12 });
    gsap.to(".w", {
      opacity: 1,
      stagger: 0.12,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top 70%", end: "center 45%", scrub: 0.6 },
    });
    gsap.from(".les-line", { scaleX: 0, transformOrigin: "left", duration: 1.6, ease: "power3.inOut", scrollTrigger: { trigger: el, start: "top 50%" } });
  });
  return (
    <section ref={root} aria-labelledby="lesson-title" className="relative bg-[#080c0f] px-6 py-[16vh] md:px-16">
      <div className="mx-auto max-w-[90rem]">
        <p className="eyebrow mb-6 text-amber">What building it is teaching me</p>
        <h3 id="lesson-title" className="font-display text-[clamp(2.6rem,9vw,9.5rem)] leading-[0.95] tracking-[-0.02em]">
          <Scrub text="Plan upfront." />
          <br />
          <Scrub className="italic text-teal" text="Design for the user first." />
        </h3>
        <div className="les-line mt-10 h-px w-full bg-gradient-to-r from-amber via-paper/20 to-transparent" />
      </div>
    </section>
  );
}
