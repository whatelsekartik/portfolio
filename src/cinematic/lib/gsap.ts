import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export const reduced =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const finePointer =
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export const isSmall = () =>
  typeof window !== "undefined" && window.innerWidth < 768;

/**
 * Scene hook: scopes a GSAP context to the root element, marks it as
 * `data-offscreen` when not visible (so CSS loops can pause) and
 * cleans everything up on unmount. Skipped entirely under reduced motion.
 */
export function useScene<T extends HTMLElement = HTMLElement>(
  setup: (el: T) => void | (() => void)
) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(
      ([e]) => {
        el.dataset.offscreen = e.isIntersecting ? "false" : "true";
      },
      { rootMargin: "120px" }
    );
    io?.observe(el);
    if (reduced) return () => io?.disconnect();
    let cleanup: void | (() => void);
    const ctx = gsap.context(() => {
      cleanup = setup(el);
    }, el);
    return () => {
      if (typeof cleanup === "function") cleanup();
      ctx.revert();
      io?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

/** Shared scroll-FX state that canvases can read without re-rendering React. */
export const fx = { warp: 0 };

export { gsap, ScrollTrigger };
