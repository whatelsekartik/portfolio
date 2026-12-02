import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, reduced } from "../lib/gsap";
import { chapters, goTo } from "../data";
import { cn } from "../utils/cn";

/**
 * Minimal floating navigation:
 *  - desktop: a vertical tick rail with progress + hover labels
 *  - all sizes: current-chapter readout and a full-screen index
 *  - mobile: hairline progress bar
 */
export default function Nav({ onReturnToDesktop }: { onReturnToDesktop: () => void }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const fill = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    chapters.forEach((c, i) => {
      const el = document.getElementById(c.id);
      if (!el) return;
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(i),
        })
      );
    });
    triggers.push(
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const p = self.progress;
          if (fill.current) fill.current.style.transform = `scaleY(${p})`;
          if (bar.current) bar.current.style.transform = `scaleX(${p})`;
        },
      })
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  useEffect(() => {
    if (!open) return;
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    // let overflow restore before measuring
    requestAnimationFrame(() => goTo(id, reduced));
  };

  const cur = chapters[active];

  return (
    <>
      {/* mobile hairline progress */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[2px] md:hidden">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-amber" />
      </div>

      {/* wordmark */}
      <button
        onClick={() => go("ch-0")}
        aria-label="Back to the beginning"
        className="group fixed left-5 top-5 z-[80] flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.22em] text-paper/70 transition-colors hover:text-amber md:left-8 md:top-7"
      >
        <span className="inline-block h-[7px] w-[7px] rounded-full bg-amber transition-transform duration-500 group-hover:scale-150" />
        KG
      </button>

      {/* index button */}
      <button
        ref={btn}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="group fixed right-5 top-4 z-[80] flex items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.22em] text-paper/70 transition-colors hover:text-amber md:right-8 md:top-6"
      >
        <span className="hidden sm:inline">Index</span>
        <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-paper/20 transition-colors group-hover:border-amber">
          <span className="relative block h-2.5 w-4">
            <span className="absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 group-hover:translate-y-[3px]" />
            <span className="absolute bottom-0 left-0 h-px w-2/3 bg-current transition-all duration-500 group-hover:w-full group-hover:-translate-y-[3px]" />
          </span>
        </span>
      </button>

      {/* chapter readout */}
      <div
        className="pointer-events-none fixed bottom-5 left-5 z-[80] max-w-[60vw] md:bottom-7 md:left-8"
        aria-live="polite"
      >
        <div className="eyebrow flex items-center gap-3 !text-paper/60">
          <span className="text-amber">{cur.n}</span>
          <span className="h-px w-6 bg-paper/25" />
          <span className="truncate">{cur.title}</span>
        </div>
      </div>

      {/* desktop rail */}
      <nav
        aria-label="Chapters"
        className="fixed right-6 top-1/2 z-[80] hidden -translate-y-1/2 md:block"
      >
        <div className="relative flex flex-col items-end gap-[14px] py-2">
          <div className="absolute bottom-2 right-0 top-2 w-px bg-paper/12">
            <div ref={fill} className="h-full origin-top scale-y-0 bg-amber/80" />
          </div>
          {chapters.map((c, i) => (
            <button
              key={c.id}
              onClick={() => go(c.id)}
              aria-label={`${c.n} ${c.title}`}
              aria-current={i === active ? "true" : undefined}
              className="group relative flex items-center justify-end gap-3 pr-3"
            >
              <span className="pointer-events-none translate-x-2 whitespace-nowrap font-mono text-[0.62rem] uppercase tracking-[0.2em] text-paper/80 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                {c.title}
              </span>
              <span
                className={cn(
                  "block h-px bg-paper/40 transition-all duration-500 group-hover:bg-amber",
                  i === active ? "w-6 bg-amber" : "w-2.5"
                )}
              />
            </button>
          ))}
        </div>
      </nav>

      {/* index overlay */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Chapter index"
        aria-hidden={!open}
        className={cn(
          "fixed inset-0 z-[100] bg-ink/97 transition-all duration-700 [transition-timing-function:cubic-bezier(.7,0,.2,1)]",
          open ? "visible opacity-100 [clip-path:circle(150%_at_100%_0%)]" : "invisible opacity-0 [clip-path:circle(0%_at_100%_0%)]"
        )}
      >
        <button
          onClick={() => {
            setOpen(false);
            btn.current?.focus();
          }}
          className="absolute right-5 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-paper/20 text-paper/80 transition-colors hover:border-amber hover:text-amber md:right-8 md:top-6"
          aria-label="Close index"
          tabIndex={open ? 0 : -1}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1">
            <path d="M1 1l10 10M11 1L1 11" />
          </svg>
        </button>
        <ul className="mx-auto flex h-full max-w-5xl flex-col justify-center gap-0.5 overflow-y-auto px-6 py-16 md:px-12">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <button
                ref={i === 0 ? firstLink : undefined}
                tabIndex={open ? 0 : -1}
                onClick={() => go(c.id)}
                className="group flex w-full items-baseline gap-4 border-b border-paper/10 py-[0.7vh] text-left md:gap-8"
              >
                <span className="w-8 font-mono text-[0.7rem] text-mute group-hover:text-amber">{c.n}</span>
                <span
                  className={cn(
                    "font-display text-[clamp(1.5rem,5.2vh,3.4rem)] leading-[1.05] transition-all duration-500 group-hover:translate-x-3 group-hover:italic group-hover:text-amber",
                    i === active ? "text-amber" : "text-paper"
                  )}
                >
                  {c.title}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button
          onClick={onReturnToDesktop}
          aria-label="Return to Interactive desktop"
          tabIndex={open ? 0 : -1}
          className="absolute bottom-6 left-6 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-paper/70 transition-colors hover:text-amber md:bottom-8 md:left-12"
        >
          ← Return to desktop
        </button>
      </div>
    </>
  );
}
