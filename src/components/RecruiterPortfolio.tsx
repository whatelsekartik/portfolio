import { useEffect, useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { education, profile, projects, resume, skillGroups, socials } from "../data/portfolioData";
import { projectCaseStudies } from "../data/projectCaseStudies";
import { campusAnalytics } from "../data/campusAnalytics";
import RecruiterMenu from "./RecruiterMenu";
import "./RecruiterPortfolio.css";

interface RecruiterPortfolioProps {
  onReturnToDesktop: () => void;
}

const chapters = [
  { id: "top", n: "00", label: "Start", rotation: -2.4, hoverBg: "#9b3418", hoverColor: "#efeae0" },
  { id: "about", n: "01", label: "About", rotation: 1.8, hoverBg: "#5c6640", hoverColor: "#efeae0" },
  { id: "flow", n: "02", label: "Flow", rotation: -1.2, hoverBg: "#1a1917", hoverColor: "#e7e3da" },
  { id: "work", n: "03", label: "Work", rotation: 2.2, hoverBg: "#a96520", hoverColor: "#f6f0e4" },
  { id: "toolkit", n: "04", label: "Toolkit", rotation: -1.6, hoverBg: "#333f4a", hoverColor: "#e9e6de" },
  { id: "education", n: "05", label: "Study", rotation: 1.4, hoverBg: "#94543e", hoverColor: "#f2ece2" },
  { id: "contact", n: "06", label: "Contact", rotation: -2, hoverBg: "#9b3418", hoverColor: "#efeae0" },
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
      <circle className="rv-glyph-orbit" cx="60" cy="60" r="43" />
      <circle className="rv-glyph-orbit rv-glyph-orbit--inner" cx="60" cy="60" r="27" />
      {kind === "chip" ? (
        <><rect x="43" y="43" width="34" height="34" /><path d="M50 50h20v20H50zM60 31v12m0 34v12M31 60h12m34 0h12M39 39l8 8m26 26 8 8m0-42-8 8m-26 26-8 8" /></>
      ) : kind === "web" ? (
        <><path d="m44 48-13 12 13 12m32-24 13 12-13 12m-12-31-9 42" /><circle cx="60" cy="60" r="4" /></>
      ) : (
        <><path d="M60 35 82 60 60 85 38 60Z" /><path d="M60 46v28m-14-14h28" /><circle cx="60" cy="60" r="5" /></>
      )}
    </svg>
  );
}

export default function RecruiterPortfolio({ onReturnToDesktop }: RecruiterPortfolioProps) {
  useEffect(() => {
    document.title = `${profile.name} — Portfolio`;
  }, []);

  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>(".recruiter-view");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    root.classList.add("rv-scroll-enhanced", "rv-entry-pending");
    const entryFrame = window.requestAnimationFrame(() => {
      root.classList.remove("rv-entry-pending");
      root.classList.add("rv-entry-ready");
    });
    const hero = root.querySelector<HTMLElement>(".rv-hero");
    let frame = 0;
    const updateHeroProgress = () => {
      frame = 0;
      if (!hero) return;
      const progress = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / Math.max(hero.offsetHeight * 0.82, 1)));
      hero.style.setProperty("--hero-progress", String(progress));
    };
    const requestHeroUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateHeroProgress);
    };
    requestHeroUpdate();
    window.addEventListener("scroll", requestHeroUpdate, { passive: true });
    window.addEventListener("resize", requestHeroUpdate);

    let flowContext: { revert: () => void } | undefined;
    const flowSection = root.querySelector<HTMLElement>(".rv-flow-section");
    const flowViewport = root.querySelector<HTMLElement>(".rv-flow-viewport");
    const flowTrack = root.querySelector<HTMLElement>(".rv-flow-track");
    const viewportWidth = flowViewport?.getBoundingClientRect().width ?? 0;
    if (flowSection && flowViewport && flowTrack && viewportWidth > 0 && flowTrack.scrollWidth > viewportWidth) {
      gsap.registerPlugin(ScrollTrigger);
      flowContext = gsap.context(() => {
        gsap.to(flowTrack, {
          x: () => -(flowTrack.scrollWidth - flowViewport.clientWidth),
          ease: "none",
          scrollTrigger: {
            trigger: flowSection,
            start: "top top+=28%",
            end: () => `+=${Math.max(1, flowTrack.scrollWidth - flowViewport.clientWidth)}`,
            pin: flowViewport,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
      }, flowSection);
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    }

    const targets = [...root.querySelectorAll<HTMLElement>("[data-scroll-reveal]")];
    const observer = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer?.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    targets.forEach((target) => observer?.observe(target));

    return () => {
      observer?.disconnect();
      flowContext?.revert();
      window.removeEventListener("scroll", requestHeroUpdate);
      window.removeEventListener("resize", requestHeroUpdate);
      if (frame) window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(entryFrame);
      hero?.style.removeProperty("--hero-progress");
      root.classList.remove("rv-scroll-enhanced", "rv-entry-pending", "rv-entry-ready");
      targets.forEach((target) => target.classList.remove("is-visible"));
    };
  }, []);

  return (
    <main className="recruiter-view">
      <a className="rv-skip-link" href="#main-content">Skip to content</a>
      <div className="rv-atmosphere" aria-hidden="true"><span /><span /><span /></div>

      <header className="rv-topbar">
        <a className="rv-wordmark" href="#top" aria-label={`${profile.name}, home`}>Kartik<span className="rv-wordmark-dot">.</span></a>
        <RecruiterMenu items={chapters} location={profile.location} email={socials.email} />
        <button className="rv-mode-link" type="button" onClick={onReturnToDesktop} title="Explore the interactive Macintosh desktop">
          <span className="rv-mode-dot" /> Interactive desktop
        </button>
      </header>

      <div id="main-content">
        <section className="rv-hero rv-shell" id="top" aria-labelledby="rv-hero-title">
          <div className="rv-hero-copy">
            <p className="rv-eyebrow"><span className="rv-eyebrow-index">00 / PORTFOLIO</span><span className="rv-eyebrow-divider" />{profile.location}</p>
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
          <h1 id="rv-hero-title"><span className="rv-hero-first">Kartik</span><span className="rv-hero-last">Gaikwad<span className="rv-period">.</span></span></h1>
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
          <div className="rv-section-index" data-scroll-reveal="up"><span>01</span><i />A LITTLE CONTEXT</div>
          <div className="rv-about-layout">
            <div className="rv-about-intro" data-scroll-reveal="left">
              <h2 className="rv-display" id="rv-about-title">Curious by nature.<br /><em>Builder by practice.</em></h2>
              <p className="rv-section-intro">A practical education in making ideas useful.</p>
              <svg className="rv-about-drawing" viewBox="0 0 360 230" role="img" aria-label="A line drawing connecting an idea, a prototype, and a useful thing">
                <path d="M38 145H321M80 111V179M180 79V179M280 111V179" />
                <path className="rv-drawing-connector" d="M80 145 180 79l100 66" />
                <circle cx="80" cy="145" r="8" /><circle cx="180" cy="79" r="8" /><circle cx="280" cy="145" r="8" />
                <text x="80" y="207">IDEA</text><text x="180" y="207">BUILD</text><text x="280" y="207">REFINE</text>
              </svg>
            </div>
            <div className="rv-about-copy" data-scroll-reveal="right">
              <p>I'm studying Information Technology at PCCOE. Most of my experience so far comes from independent projects rather than formal industry roles.</p>
              <p>I like working across the whole shape of a project: figuring out what it should do, building the interface, connecting the data and checking the details that make it usable.</p>
              <div className="rv-about-facts"><span>Currently learning</span><strong>Software · product · electronics</strong></div>
            </div>
          </div>
        </section>

        <section className="rv-flow-section" id="flow" aria-label="Horizontal sentence flow">
          <div className="rv-flow-viewport">
            <div className="rv-flow-track" role="text" aria-label="I turn curious ideas into thoughtful web experiences, campus products, and small electronics experiments — learning by building, refining, and making useful software.">
              <span className="rv-flow-copy">I turn curious ideas</span>
              <svg className="rv-flow-mark rv-flow-idea" viewBox="0 0 84 84" aria-hidden="true">
                <path d="M42 7v12M35 15a21 21 0 1 0 14 0M27 27a21 21 0 0 1 30 30M57 27a21 21 0 0 0-30 30M42 34a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z" />
                <path d="M42 1v8M9 42h8M67 42h8M18 18l6 6M60 60l6 6" />
              </svg>
              <span className="rv-flow-copy rv-flow-copy--wide"> into thoughtful web experiences,</span>
              <svg className="rv-flow-mark rv-flow-interface" viewBox="0 0 90 90" aria-hidden="true">
                <rect x="14" y="14" width="62" height="62" />
                <path d="M14 29h62M27 14v15M25 42h40M25 53h31M25 64h22" />
              </svg>
              <span className="rv-flow-copy rv-flow-copy--accent"> campus products,</span>
              <svg className="rv-flow-mark rv-flow-campus" viewBox="0 0 112 64" aria-hidden="true">
                <path d="M8 32h25l13-18 20 36 14-18h24M8 48h17M87 48h17" />
                <circle cx="8" cy="32" r="4" /><circle cx="104" cy="32" r="4" />
              </svg>
              <span className="rv-flow-copy"> and small electronics experiments</span>
              <svg className="rv-flow-mark rv-flow-circuit" viewBox="0 0 70 90" aria-hidden="true">
                <path d="M8 45h17l10-21 16 42 11-21h8" />
                <circle cx="8" cy="45" r="4" /><circle cx="70" cy="45" r="4" />
              </svg>
              <span className="rv-flow-copy rv-flow-copy--wide"> — learning by building,</span>
              <svg className="rv-flow-mark rv-flow-process" viewBox="0 0 100 70" aria-hidden="true">
                <path d="M16 35a21 21 0 0 1 37-14l7 8M60 29l1-11M60 29l-11 1M84 35a21 21 0 0 1-37 14l-7-8M40 41l-1 11M40 41l11-1" />
                <circle cx="16" cy="35" r="4" /><circle cx="84" cy="35" r="4" />
              </svg>
              <span className="rv-flow-copy"> refining, and making</span>
              <span className="rv-flow-copy rv-flow-copy--accent"> useful software.</span>
            </div>
          </div>
        </section>

        <section className="rv-section rv-shell rv-work-section" id="work" aria-labelledby="rv-work-title">
          <div className="rv-section-heading" data-scroll-reveal="up">
            <div><div className="rv-section-index"><span>03</span><i />SELECTED PROJECTS</div><h2 className="rv-display" id="rv-work-title">Things in progress<br /><em>and out in the world.</em></h2></div>
            <p className="rv-section-intro">A mix of software, web work and hardware ideas. Each project includes a straight answer about what’s built and what’s still being tested.</p>
          </div>
          <div className="rv-project-list">
            {projects.map((project, index) => {
              const study = projectCaseStudies[project.id];
              return (
                <article className={`rv-project rv-project--${project.kind} rv-scroll-delay-${Math.min(index, 3)}`} data-scroll-reveal="up" id={`project-${project.id}`} key={project.id}>
                  <div className="rv-project-visual">
                    <span className="rv-project-number">{String(index + 1).padStart(2, "0")}</span>
                    <ProjectGlyph kind={project.kind} />
                    <span className="rv-project-visual-note">{project.year}</span>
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
                  </div>
                  <aside className="rv-project-meta">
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
                  </aside>
                </article>
              );
            })}
          </div>
        </section>

        <section className="rv-section rv-shell rv-toolkit-section" id="toolkit" aria-labelledby="rv-toolkit-title">
          <div className="rv-section-heading" data-scroll-reveal="up">
            <div><div className="rv-section-index"><span>04</span><i />THE TOOLKIT</div><h2 className="rv-display" id="rv-toolkit-title">Tools for turning<br /><em>thought into form.</em></h2></div>
            <p className="rv-section-intro">A practical list, grouped by where I use them. No percentage bars or self-rated proficiency scores.</p>
          </div>
          <div className="rv-skill-grid">
            {skillGroups.map((group, index) => (
              <article className={`rv-skill-group rv-scroll-delay-${Math.min(index, 3)}`} data-scroll-reveal="up" key={group.name}>
                <span className="rv-skill-number">0{index + 1}</span>
                <h3>{group.name}</h3>
                <ul>{group.items.map((skill) => <li key={skill.name}>{skill.name}<span aria-hidden="true">↗</span></li>)}</ul>
              </article>
            ))}
          </div>
        </section>

        <section className="rv-section rv-shell rv-education-section" id="education" aria-labelledby="rv-education-title">
          <div className="rv-section-heading" data-scroll-reveal="up">
            <div><div className="rv-section-index"><span>05</span><i />LEARNING IN MOTION</div><h2 className="rv-display" id="rv-education-title">Foundations for<br /><em>what comes next.</em></h2></div>
          </div>
          <div className="rv-education-grid">
            <div className="rv-education-column" data-scroll-reveal="left">
              <h3><span>01</span> Current</h3>
              {education.current.map((item) => (
                <article className="rv-education-entry" key={item.degree + item.program}>
                  <span className="rv-education-marker" aria-hidden="true" />
                  <div><h4>{item.degree} <i>·</i> {item.program}</h4>{item.institution && <p>{item.institution}</p>}<small>{item.status}</small></div>
                </article>
              ))}
            </div>
            <div className="rv-education-column" data-scroll-reveal="right">
              <h3><span>02</span> Previous</h3>
              {education.schools.map((school) => (
                <article className="rv-education-entry" key={school.school}>
                  <span className="rv-education-marker" aria-hidden="true" />
                  <div><h4>{school.degree}</h4><p>{school.school} <i>·</i> {school.period}</p>{school.details.map((detail) => <small key={detail}>{detail}</small>)}</div>
                </article>
              ))}
            </div>
          </div>
          <div className="rv-academic-notes" data-scroll-reveal="up">
            <h3>Academic highlights <span>— a few milestones</span></h3>
            <ul>{education.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}</ul>
          </div>
        </section>

        <section className="rv-contact" id="contact" aria-labelledby="rv-contact-title">
          <div className="rv-contact-ornament" aria-hidden="true"><span /><span /><span /></div>
          <div className="rv-shell rv-contact-inner" data-scroll-reveal="up">
            <div><div className="rv-section-index"><span>06</span><i />THE NEXT CHAPTER</div><h2 id="rv-contact-title">Let's make<br /><em>something useful.</em></h2><p>For opportunities, project enquiries or a good conversation.</p></div>
            <div className="rv-contact-actions">
              <a className="rv-button rv-button-primary" href={`mailto:${socials.email}`}>Start a conversation <span>↗</span></a>
              <a href={socials.linkedin} target="_blank" rel="noreferrer">LinkedIn <span>↗</span></a>
              <a href={socials.github} target="_blank" rel="noreferrer">GitHub <span>↗</span></a>
            </div>
          </div>
        </section>
      </div>

      <footer className="rv-footer">
        <div className="rv-footer-strip rv-shell">
          <a className="rv-wordmark" href="#top" aria-label="Back to top">Kartik<span>.</span></a>
          <p>{profile.name} <i>·</i> Pune, India <i>·</i> {new Date().getFullYear()}</p>
          <button type="button" onClick={onReturnToDesktop}>Back to the desktop <span>↗</span></button>
        </div>
        <div className="rv-footer-wordmark" aria-hidden="true">Kartik Gaikwad</div>
      </footer>
    </main>
  );
}
