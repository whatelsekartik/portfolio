import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";

/**
 * The recruiter index, adapted from a bubble/pill navigation pattern.
 *
 * The reference component used Tailwind classes, white bubbles and an inline
 * <style> block. Here the same behaviour is rebuilt on the recruiter design
 * tokens: a small circular trigger opens a sheet of oversized numeral pills,
 * each with its own resting tilt and hover fill. GSAP only handles the
 * staggered entrance and exit; layout, colour and focus behaviour stay in CSS
 * and the native <dialog>, which gives us Esc, focus trapping and inertness for
 * free. The dialog is portalled to <body> so the top bar's backdrop-filter and
 * transform context cannot clip it.
 */

export interface RecruiterMenuItem {
  id: string;
  n: string;
  label: string;
  rotation: number;
  hoverBg: string;
  hoverColor: string;
}

interface RecruiterMenuProps {
  items: RecruiterMenuItem[];
  location: string;
  email: string;
}

export default function RecruiterMenu({ items, location, email }: RecruiterMenuProps) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);

  // Keep the native dialog and React state in step (including Esc).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  // A modal dialog makes the page inert; locking the scroll keeps it still too.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  // Entrance: bubbles pop in from small, then their labels rise into place.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        ".rv-bubble-pill",
        { scale: 0.55, yPercent: 24, autoAlpha: 0 },
        {
          scale: 1,
          yPercent: 0,
          autoAlpha: 1,
          rotate: (index: number) => items[index]?.rotation ?? 0,
          duration: 0.62,
          ease: "back.out(1.6)",
          stagger: 0.07,
        },
      );
      gsap.fromTo(
        ".rv-bubble-word",
        { yPercent: 130, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: "power4.out", stagger: 0.07, delay: 0.08 },
      );
      gsap.fromTo(
        ".rv-bubble-foot, .rv-bubble-sheet-head",
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", delay: 0.24, stagger: 0.06 },
      );
    }, dialog);

    return () => {
      context.revert();
      if (panelRef.current) gsap.killTweensOf(panelRef.current);
    };
  }, [open, items]);

  // Restore the panel after any close path (button, Esc, link, backdrop).
  function resetPanel() {
    const panel = panelRef.current;
    if (panel) gsap.set(panel, { clearProps: "opacity,visibility,transform" });
    closingRef.current = false;
  }

  function requestClose() {
    const panel = panelRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!panel || reduced || closingRef.current) {
      setOpen(false);
      return;
    }
    closingRef.current = true;
    gsap.to(panel, {
      autoAlpha: 0,
      scale: 0.985,
      duration: 0.2,
      ease: "power2.in",
      onComplete: () => {
        closingRef.current = false;
        setOpen(false);
      },
    });
  }

  return (
    <>
      <button
        className={`rv-menu-trigger${open ? " is-open" : ""}`}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="rv-menu"
        aria-label={open ? "Close the menu" : "Open the menu"}
        onClick={() => (open ? requestClose() : setOpen(true))}
      >
        <span className="rv-menu-lines" aria-hidden="true"><i /><i /></span>
        <span className="rv-menu-trigger-label" aria-hidden="true">{open ? "Close" : "Menu"}</span>
      </button>

      {createPortal(
        <dialog
          ref={dialogRef}
          id="rv-menu"
          className="rv-bubble-overlay"
          aria-labelledby="rv-bubble-title"
          onClose={() => {
            resetPanel();
            setOpen(false);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) requestClose();
          }}
        >
          <div className="rv-bubble-sheet" ref={panelRef}>
            <div className="rv-bubble-sheet-head">
              <p className="rv-bubble-kicker" id="rv-bubble-title">Index <i />{location}</p>
              <button className="rv-bubble-close" type="button" onClick={requestClose} aria-label="Close the menu">
                <span aria-hidden="true">×</span> Esc
              </button>
            </div>

            <nav className="rv-bubble-nav" aria-label="Sections">
              <ul className="rv-bubble-list">
                {items.map((item) => (
                  <li key={item.id}>
                    <a
                      className="rv-bubble-pill"
                      href={`#${item.id}`}
                      onClick={() => setOpen(false)}
                      style={
                        {
                          "--pill-hover-bg": item.hoverBg,
                          "--pill-hover-color": item.hoverColor,
                        } as CSSProperties
                      }
                    >
                      <span className="rv-bubble-n">{item.n}</span>
                      <span className="rv-bubble-word-wrap"><span className="rv-bubble-word">{item.label}</span></span>
                      <span className="rv-bubble-arrow" aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="rv-bubble-foot">
              <p>Open to internships, junior roles and small web builds.</p>
              <a href={`mailto:${email}`}>{email}<span aria-hidden="true"> ↗</span></a>
            </div>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
