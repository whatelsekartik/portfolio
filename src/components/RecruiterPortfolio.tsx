import { useEffect, useRef, useState } from "react";
import { education, profile, projects, resume, skillGroups, socials } from "../data/portfolioData";
import { projectCaseStudies } from "../data/projectCaseStudies";
import { campusAnalytics } from "../data/campusAnalytics";
import "./RecruiterPortfolio.css";
import "./scroll-reveal.css";
import "./pinned-projects.css";

interface RecruiterPortfolioProps {
  onReturnToDesktop: () => void;
}

const chapters = [
  { id: "top", n: "00", label: "Start" },
  { id: "about", n: "01", label: "About" },
  { id: "work", n: "02", label: "Work" },
  { id: "toolkit", n: "03", label: "Toolkit" },
  { id: "education", n: "04", label: "Education" },
  { id: "contact", n: "05", label: "Contact" },
];

const projectSummaries: Record<string, string> = {
  "campus-plus": "A campus platform for posts, communities, direct messages, events, notices and a student marketplace. Built with Next.js and Supabase. A supplied analytics snapshot shows deployment traffic; production configuration and security checks still need verification.",
  sitemango: "A small web studio focused on websites for local businesses. The site uses plain HTML, CSS and JavaScript. The enquiry flow is connected to Apps Script and Sheets, but still needs a live submission check.",
  ecoswitch: "A classroom energy-control concept using PIR and 24 GHz mmWave sensors with an ESP32-S3. The current work is an interactive design; the hardware prototype and measured results are still pending.",
  "civic-issue": "A reporting workflow for residents and municipal teams, from submitting an issue to assigning and tracking its resolution. The local demo is working; production database and service integrations still need validation.",
};

function ProjectGlyph({ kind }: { kind: string }) {
  return (
    <svg className="rv-project-glyph" viewBox="0 0 120 120" aria-hidden="true">
      <circle className="rv-glyph-orbit rv-glyph-draw-fast" pathLength="1" cx="60" cy="60" r="43" />
      <circle className="rv-glyph-orbit rv-glyph-orbit--inner rv-glyph-draw-slow" pathLength="1" cx="60" cy="60" r="27" />
      {kind === "chip" ? (
        <><rect className="rv-glyph-draw-mid" pathLength="1" x="43" y="43" width="34" height="34" rx="4" /><path className="rv-glyph-draw-slow" pathLength="1" d="M50 50h20v20H50zM60 31v12m0 34v12M31 60h12m34 0h12M39 39l8 8m26 26 8 8m0-42-8 8m-26 26-8 8" /></>
      ) : kind === "web" ? (
        <><path className="rv-glyph-draw-mid" pathLength="1" d="m44 48-13 12 13 12m32-24 13 12-13 12m-12-31-9 42" /><circle className="rv-glyph-draw-slow" pathLength="1" cx="60" cy="60" r="4" /></>
      ) : (
        <><path className="rv-glyph-draw-mid" pathLength="1" d="M60 35 82 60 60 85 38 60Z" /><path className="rv-glyph-draw-slow" pathLength="1" d="M60 46v28m-14-14h28" /><circle className="rv-glyph-draw-slow" pathLength="1" cx="60" cy="60" r="5" /></>
      )}
    </svg>
  );
}

export default function RecruiterPortfolio({ onReturnToDesktop }: RecruiterPortfolioProps) {
  const progressRef = useRef<HTMLDivElement>(null);
  const [activeChapter, setActiveChapter] = useState("top");

  useEffect(() => {
    document.title = `${profile.name} — Portfolio`;
    const sections = chapters.map(({ id }) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const chapterObserver = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActiveChapter(entry.target.id); });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    sections.forEach((section) => chapterObserver?.observe(section));

    const reveals = [...document.querySelectorAll<HTMLElement>(".rv-scroll-reveal")];
    const revealObserver = reducedMotion || typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle("is-in-view", entry.isIntersecting));
    }, { threshold: 0.08, rootMargin: "-7% 0px -7% 0px" });
    reveals.forEach((element) => {
      if (reducedMotion || !revealObserver) element.classList.add("is-in-view");
      else revealObserver.observe(element);
    });

    const scenes = [...document.querySelectorAll<HTMLElement>("[data-project-scene]")];
    let frame = 0;
    const updateProgress = () => {
      frame = 0;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      progressRef.current?.style.setProperty("transform", `scaleX(${maxScroll > 0 ? window.scrollY / maxScroll : 0})`);
      scenes.forEach((scene) => {
        const stage = scene.querySelector<HTMLElement>(".rv-project-stage");
        if (!stage) return;
        const travel = Math.max(1, scene.offsetHeight - stage.offsetHeight);
        const stickyTop = Number.parseFloat(window.getComputedStyle(stage).top) || 0;
        const rect = scene.getBoundingClientRect();
        const progress = reducedMotion ? 1 : Math.max(0, Math.min(1, (stickyTop - rect.top) / travel));
        scene.style.setProperty("--scene-progress", progress.toFixed(4));
        scene.style.setProperty("--scene-progress-width", `${(progress * 100).toFixed(1)}%`);
        scene.style.setProperty("--draw-fast", Math.max(0, 1 - progress / .62).toFixed(4));
        scene.style.setProperty("--draw-mid", Math.max(0, 1 - Math.max(0, (progress - .12) / .88)).toFixed(4));
        scene.style.setProperty("--draw-slow", Math.max(0, 1 - Math.max(0, (progress - .34) / .66)).toFixed(4));
        stage.classList.toggle("is-complete", progress >= .999);
      });
    };
    const requestProgressUpdate = () => { if (!frame) frame = window.requestAnimationFrame(updateProgress); };
    updateProgress();
    window.addEventListener("scroll", requestProgressUpdate, { passive: true });
    window.addEventListener("resize", requestProgressUpdate);
    return () => {
      chapterObserver?.disconnect();
      revealObserver?.disconnect();
      window.removeEventListener("scroll", requestProgressUpdate);
      window.removeEventListener("resize", requestProgressUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <main className="recruiter-view">
      <a className="rv-skip-link" href="#main-content">Skip to content</a>
      <div className="rv-progress" aria-hidden="true"><div ref={progressRef} /></div>
      <div className="rv-atmosphere" aria-hidden="true"><span /><span /><span /></div>

      <header className="rv-topbar">
        <a className="rv-wordmark" href="#top" aria-label={`${profile.name}, home`}><span className="rv-wordmark-mark">K</span><span className="rv-wordmark-dot">.</span></a>
        <nav className="rv-nav" aria-label="Main navigation">
          {chapters.slice(1).map((chapter) => (
            <a key={chapter.id} className={activeChapter === chapter.id ? "is-active" : ""} href={`#${chapter.id}`}>
              <span>{chapter.n}</span>{chapter.label}
            </a>
          ))}
        </nav>
        <button className="rv-mode-link" type="button" onClick={onReturnToDesktop} title="Explore the interactive Macintosh desktop">
          <span className="rv-mode-dot" /> Interactive desktop
        </button>
      </header>

      <div id="main-content">
        <section className="rv-hero rv-shell" id="top" aria-labelledby="rv-hero-title">
          <div className="rv-hero-copy">
            <p className="rv-eyebrow"><span className="rv-eyebrow-index">00 / PORTFOLIO</span><span className="rv-eyebrow-divider" />{profile.location}</p>
            <h1 id="rv-hero-title"><span className="rv-hero-first">Kartik</span><span className="rv-hero-last">Gaikwad<span className="rv-period">.</span></span></h1>
            <p className="rv-hero-role">Student developer <i>·</i> independent builder</p>
            <p className="rv-lead">I like turning curious ideas into useful software — from calm web interfaces to campus products and little experiments with electronics.</p>
            <div className="rv-hero-actions">
              <a className="rv-button rv-button-primary" href="#work">Explore selected work <span aria-hidden="true">↓</span></a>
              <a className="rv-button rv-button-secondary" href={resume.pdfUrl} download={resume.downloadName}>Résumé <span aria-hidden="true">↗</span></a>
            </div>
            <div className="rv-social-row" aria-label="Contact links">
              <a href={socials.github} target="_blank" rel="noreferrer">GitHub <span>↗</span></a>
              <a href={socials.linkedin} target="_blank" rel="noreferrer">LinkedIn <span>↗</span></a>
              <a href={`mailto:${socials.email}`}>Email <span>↗</span></a>
            </div>
          </div>
          <aside className="rv-hero-art" aria-label="A visual study of connecting ideas and building systems">
            <div className="rv-art-topline"><span>FIELD NOTES</span><span>PC / 2026</span></div>
            <div className="rv-orbit-art">
              <svg viewBox="0 0 440 440" role="img" aria-label="Abstract orbit illustration of connected ideas">
                <circle className="rv-orbit orbit-one" cx="220" cy="220" r="154" />
                <circle className="rv-orbit orbit-two" cx="220" cy="220" r="111" />
                <circle className="rv-orbit orbit-three" cx="220" cy="220" r="67" />
                <path className="rv-orbit-cross" d="M220 27v386M27 220h386M83 83l274 274M357 83 83 357" />
                <path className="rv-orbit-shape" d="m220 119 88 101-88 101-88-101z" />
                <circle className="rv-orbit-core" cx="220" cy="220" r="22" />
                <circle className="rv-orbit-node node-a" cx="220" cy="66" r="7" />
                <circle className="rv-orbit-node node-b" cx="374" cy="220" r="6" />
                <circle className="rv-orbit-node node-c" cx="112" cy="328" r="5" />
              </svg>
              <span className="rv-art-label rv-art-label--one">IDEA</span>
              <span className="rv-art-label rv-art-label--two">BUILD</span>
              <span className="rv-art-label rv-art-label--three">REFINE</span>
            </div>
            <div className="rv-art-caption"><span>Curiosity → prototypes → useful things</span><span>01 — 04</span></div>
          </aside>
        </section>

        <section className="rv-section rv-shell rv-about-section" id="about" aria-labelledby="rv-about-title">
          <div className="rv-section-index rv-scroll-reveal" data-reveal="up"><span>01</span><i />A LITTLE CONTEXT</div>
          <div className="rv-about-layout">
            <h2 className="rv-display rv-scroll-reveal" data-reveal="left" id="rv-about-title">Curious by nature.<br /><em>Builder by practice.</em></h2>
            <div className="rv-about-copy rv-scroll-reveal" data-reveal="right">
              <p>I'm studying Information Technology at PCCOE. Most of my experience so far comes from independent projects rather than formal industry roles.</p>
              <p>I like working across the whole shape of a project: figuring out what it should do, building the interface, connecting the data and checking the details that make it usable.</p>
              <div className="rv-about-facts"><span>Currently learning</span><strong>Software · product · electronics</strong></div>
            </div>
          </div>
        </section>

        <section className="rv-section rv-shell rv-work-section" id="work" aria-labelledby="rv-work-title">
          <div className="rv-section-heading rv-scroll-reveal" data-reveal="up">
            <div><div className="rv-section-index"><span>02</span><i />SELECTED PROJECTS</div><h2 className="rv-display" id="rv-work-title">Things in progress<br /><em>and out in the world.</em></h2></div>
            <p className="rv-section-intro">A mix of software, web work and hardware ideas. Each project includes a straight answer about what’s built and what’s still being tested.</p>
          </div>
          <div className="rv-project-list">
            {projects.map((project, index) => {
              const study = projectCaseStudies[project.id];
              return (
                <section className="rv-project-scene" data-project-scene id={`project-${project.id}`} key={project.id}>
                  <article className={`rv-project rv-project--${project.kind} rv-project-stage`}>
                    <div className="rv-stage-topline">
                      <span><b>{String(index + 1).padStart(2, "0")}</b> / 0{projects.length} <i>·</i> {project.kind === "chip" ? "HARDWARE STUDY" : "BUILD NOTES"}</span>
                      <span className="rv-stage-scroll-label">Scroll to trace <i aria-hidden="true">↓</i></span>
                    </div>
                    <div className="rv-stage-layout">
                      <div className="rv-stage-art" aria-label={`${project.name} illustration is traced as you scroll`}>
                        <span className="rv-stage-art-kicker">DRAWING / {String(index + 1).padStart(2, "0")}</span>
                        <ProjectGlyph kind={project.kind} />
                        <span className="rv-stage-art-caption">{project.name} <i>·</i> {project.year}</span>
                        <div className="rv-stage-progress-track" aria-hidden="true"><span /></div>
                      </div>
                      <div className="rv-project-main">
                        <p className="rv-project-type">{project.kind === "chip" ? "HARDWARE / CONCEPT" : project.kind === "web" ? "WEB / PRODUCT" : "SOFTWARE / PRODUCT"}<span> — {project.year}</span></p>
                        <h3>{project.name}<span>·</span></h3>
                        <p className="rv-project-tagline">{project.tagline}</p>
                        <p className="rv-project-description">{projectSummaries[project.id] ?? project.description}</p>
                        <p className="rv-contribution">{study.contribution}</p>
                        <ul className="rv-tags" aria-label={`${project.name} technologies`}>
                          {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
                        </ul>
                        <p className="rv-project-status"><span className="rv-status-dot" />{study.stageLabel}</p>
                        {project.id === "campus-plus" && <div className="rv-analytics" aria-label="Campus+ usage snapshot">
                          <p>{campusAnalytics.period}</p>
                          <dl>{campusAnalytics.metrics.map((metric) => <div key={metric.label}>
                            <dt>{metric.label}</dt><dd>{metric.value}</dd>
                          </div>)}</dl>
                          <small>Historical Vercel Analytics snapshot, not live data.</small>
                        </div>}
                        <details className="rv-project-details">
                          <summary>Read current status <span aria-hidden="true">＋</span></summary>
                          <p>{study.stageNote}</p>
                        </details>
                        <div className="rv-project-links">
                          {project.link && <a href={project.link} target="_blank" rel="noreferrer">Open project <span>↗</span></a>}
                          {project.repo && <a href={project.repo} target="_blank" rel="noreferrer">Source code <span>↗</span></a>}
                        </div>
                      </div>
                    </div>
                    <div className="rv-stage-footer"><span>SCROLL PROGRESS <b>{String(index + 1).padStart(2, "0")}</b> / 0{projects.length}</span><span>Next: {projects[(index + 1) % projects.length].name} <i aria-hidden="true">↓</i></span></div>
                  </article>
                </section>
              );
            })}
          </div>
        </section>

        <section className="rv-section rv-shell rv-toolkit-section" id="toolkit" aria-labelledby="rv-toolkit-title">
          <div className="rv-section-heading rv-scroll-reveal" data-reveal="up">
            <div><div className="rv-section-index"><span>03</span><i />THE TOOLKIT</div><h2 className="rv-display" id="rv-toolkit-title">Tools for turning<br /><em>thought into form.</em></h2></div>
            <p className="rv-section-intro">A practical list, grouped by where I use them. No percentage bars or self-rated proficiency scores.</p>
          </div>
          <div className="rv-skill-grid">
            {skillGroups.map((group, index) => (
              <article className="rv-skill-group rv-scroll-reveal" data-reveal="up" key={group.name}>
                <span className="rv-skill-number">0{index + 1}</span>
                <h3>{group.name}</h3>
                <ul>{group.items.map((skill) => <li key={skill.name}>{skill.name}<span aria-hidden="true">↗</span></li>)}</ul>
              </article>
            ))}
          </div>
        </section>

        <section className="rv-section rv-shell rv-education-section" id="education" aria-labelledby="rv-education-title">
          <div className="rv-section-heading rv-scroll-reveal" data-reveal="up">
            <div><div className="rv-section-index"><span>04</span><i />LEARNING IN MOTION</div><h2 className="rv-display" id="rv-education-title">Foundations for<br /><em>what comes next.</em></h2></div>
          </div>
          <div className="rv-education-grid">
            <div className="rv-education-column rv-scroll-reveal" data-reveal="left">
              <h3><span>01</span> Current</h3>
              {education.current.map((item) => (
                <article className="rv-education-entry" key={item.degree + item.program}>
                  <span className="rv-education-marker" aria-hidden="true" />
                  <div><h4>{item.degree} <i>·</i> {item.program}</h4>{item.institution && <p>{item.institution}</p>}<small>{item.status}</small></div>
                </article>
              ))}
            </div>
            <div className="rv-education-column rv-scroll-reveal" data-reveal="right">
              <h3><span>02</span> Previous</h3>
              {education.schools.map((school) => (
                <article className="rv-education-entry" key={school.school}>
                  <span className="rv-education-marker" aria-hidden="true" />
                  <div><h4>{school.degree}</h4><p>{school.school} <i>·</i> {school.period}</p>{school.details.map((detail) => <small key={detail}>{detail}</small>)}</div>
                </article>
              ))}
            </div>
          </div>
          <div className="rv-academic-notes rv-scroll-reveal" data-reveal="up">
            <h3>Academic highlights <span>— a few milestones</span></h3>
            <ul>{education.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}</ul>
          </div>
        </section>

        <section className="rv-contact" id="contact" aria-labelledby="rv-contact-title">
          <div className="rv-contact-ornament" aria-hidden="true"><span /><span /><span /></div>
          <div className="rv-shell rv-contact-inner rv-scroll-reveal" data-reveal="left">
            <div><div className="rv-section-index"><span>05</span><i />THE NEXT CHAPTER</div><h2 id="rv-contact-title">Let's make<br /><em>something useful.</em></h2><p>For opportunities, project enquiries or a good conversation.</p></div>
            <div className="rv-contact-actions">
              <a className="rv-button rv-button-primary" href={`mailto:${socials.email}`}>Start a conversation <span>↗</span></a>
              <a href={socials.linkedin} target="_blank" rel="noreferrer">LinkedIn <span>↗</span></a>
              <a href={socials.github} target="_blank" rel="noreferrer">GitHub <span>↗</span></a>
            </div>
          </div>
        </section>
      </div>

      <footer className="rv-footer rv-shell">
        <a className="rv-wordmark" href="#top" aria-label="Back to top"><span className="rv-wordmark-mark">K</span><span className="rv-wordmark-dot">.</span></a>
        <p>{profile.name} <i>·</i> Pune, India <i>·</i> {new Date().getFullYear()}</p>
        <button type="button" onClick={onReturnToDesktop}>Back to the desktop <span>↗</span></button>
      </footer>
    </main>
  );
}
