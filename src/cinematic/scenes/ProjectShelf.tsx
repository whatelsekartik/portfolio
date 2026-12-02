import { gsap, useScene } from "../lib/gsap";
import { campusAnalytics } from "../../data/campusAnalytics";
import { projects } from "../../data/portfolioData";
import { projectCaseStudies } from "../../data/projectCaseStudies";

function ProjectMark({ kind, index }: { kind: string; index: number }) {
  return (
    <svg viewBox="0 0 240 180" aria-hidden="true" className="h-32 w-full text-teal/80 md:h-48" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <path className={`project-draw project-draw-${index}`} pathLength="1" d={kind === "chip" ? "M120 38v22m0 60v22M58 90h22m80 0h22M84 54l16 16m40 40 16 16m0-72-16 16m-40 40-16 16M88 58h64v64H88z" : kind === "web" ? "M40 52h160v92H40zM40 72h160M57 62h1m13 0h1m13 0h1M60 94h55m-55 16h88m-88 16h68m62-32-16 16 16 16" : "M48 90h144M120 38v104M79 49l82 82m0-82-82 82M120 38l45 52-45 52-45-52z"} />
      <circle className="project-orbit" cx="120" cy="90" r="68" pathLength="1" />
      <circle cx="188" cy="51" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function ProjectShelf() {
  const root = useScene<HTMLElement>((el) => {
    gsap.from(".shelf-title .iw", { yPercent: 115, stagger: 0.08, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 70%" } });
    gsap.from(".shelf-entry", { opacity: 0, y: 48, stagger: 0.16, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".shelf-list", start: "top 80%" } });
    gsap.utils.toArray<HTMLElement>(".shelf-entry").forEach((card, i) => {
      gsap.to(card.querySelector(".project-draw"), { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: card, start: "top 78%", end: "center 45%", scrub: 0.8 } });
      gsap.fromTo(card.querySelector(".shelf-number"), { x: i % 2 ? 50 : -50, opacity: 0.18 }, { x: 0, opacity: 0.6, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "center center", scrub: 0.7 } });
    });
  });

  return (
    <section ref={root} aria-labelledby="shelf-title" className="relative bg-[#0b1114] px-6 py-[14vh] md:px-16">
      <div className="mx-auto max-w-[96rem]">
        <p className="eyebrow text-amber">Selected work · 2025—26</p>
        <h2 id="shelf-title" className="shelf-title mt-4 font-display text-[clamp(3rem,9vw,9rem)] leading-[0.9] tracking-[-0.02em]">
          <span className="block"><span className="ow"><span className="iw">Projects,</span></span></span>
          <span className="block"><span className="ow"><span className="iw italic text-teal">in progress.</span></span></span>
        </h2>
        <p className="mt-6 max-w-xl text-[clamp(1rem,1.5vw,1.3rem)] font-light leading-relaxed text-paper/75">A few things I’m making: software for campus life, websites for local businesses, and experiments that connect code with the physical world.</p>

        <div className="shelf-list mt-16 border-t border-paper/20">
          {projects.map((project, index) => {
            const study = projectCaseStudies[project.id];
            return (
              <article key={project.id} className="shelf-entry relative grid min-h-[78svh] items-center gap-6 border-b border-paper/20 py-14 md:grid-cols-[0.7fr_1.3fr] md:gap-16">
                <span className="shelf-number pointer-events-none absolute right-0 top-5 font-display text-[clamp(9rem,23vw,20rem)] leading-none text-paper/[0.06]">0{index + 1}</span>
                <div className="relative grid min-h-52 place-items-center border border-teal/25 bg-[#0d171a] p-5 md:min-h-72">
                  <ProjectMark kind={project.kind} index={index} />
                  <span className="absolute bottom-3 left-4 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-teal/70">Sketch / 0{index + 1}</span>
                </div>
                <div className="relative z-10">
                  <p className="eyebrow text-amber">{project.kind === "chip" ? "Hardware / concept" : project.kind === "web" ? "Web / product" : "Software / product"} <span className="text-paper/45">— {project.year}</span></p>
                  <h3 className="mt-3 font-display text-[clamp(2.6rem,6vw,6rem)] leading-[0.95]">{project.name}<span className="text-amber">.</span></h3>
                  <p className="mt-4 text-[clamp(1.1rem,2vw,1.7rem)] font-light text-paper/90">{project.tagline}</p>
                  <p className="mt-4 max-w-2xl text-sm font-light leading-relaxed text-paper/65">{project.description}</p>
                  <p className="mt-4 max-w-2xl border-l border-amber/60 pl-4 text-sm leading-relaxed text-paper/75">{study.contribution}</p>
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${project.name} technologies`}>
                    {project.tags.map((tag) => <li key={tag} className="border border-paper/20 px-2 py-1 font-mono text-[0.58rem] uppercase tracking-wider text-paper/70">{tag}</li>)}
                  </ul>
                  {project.id === "campus-plus" && <div className="mt-5 grid max-w-xl grid-cols-3 gap-3 border-y border-paper/15 py-3" aria-label="Historical Campus+ analytics snapshot">
                    {campusAnalytics.metrics.map((metric) => <div key={metric.label}><span className="block font-display text-2xl text-teal">{metric.value}</span><span className="eyebrow text-[0.52rem]">{metric.label}</span></div>)}
                    <p className="col-span-3 font-mono text-[0.55rem] uppercase tracking-wider text-paper/40">{campusAnalytics.period} · historical snapshot, not live data</p>
                  </div>}
                  <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[0.65rem] uppercase tracking-[0.15em]">
                    {project.link && <a className="border-b border-amber/60 pb-1 text-amber transition-colors hover:text-paper" href={project.link} target="_blank" rel="noreferrer">Open project ↗</a>}
                    {project.repo && <a className="border-b border-paper/25 pb-1 text-paper/70 transition-colors hover:border-teal hover:text-teal" href={project.repo} target="_blank" rel="noreferrer">Source code ↗</a>}
                  </div>
                  <p className="mt-4 font-mono text-[0.6rem] uppercase tracking-[0.13em] text-paper/40">{study.stageLabel}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
