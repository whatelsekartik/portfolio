"use client";

import { motion, useReducedMotion } from "motion/react";

import { cn } from "../utils/cn";

export type TextLoaderVariant = "default" | "sunset" | "ocean" | "neon";

export type TextLoaderProps = Readonly<{
  text?: string;
  variant?: TextLoaderVariant;
  textColor?: string;
  className?: string;
}>;

const COLOR_SCHEMES: Record<TextLoaderVariant, { ball: string; ring: string; accent: string }> = {
  default: { ball: "#e7ad5a", ring: "#89551e", accent: "#fffaf0" },
  sunset: { ball: "#d98c6a", ring: "#94543e", accent: "#fffaf0" },
  ocean: { ball: "#9bb996", ring: "#4e7858", accent: "#fffaf0" },
  neon: { ball: "#a8c686", ring: "#66704a", accent: "#29271f" },
};

/** A small classic-Mac loading orb with the supplied text-loader variants. */
export function TextLoader({
  text = "Searching",
  variant = "default",
  textColor = "#29271f",
  className,
}: TextLoaderProps) {
  const scheme = COLOR_SCHEMES[variant];
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <motion.div
      data-slot="text-loader"
      data-variant={variant}
      initial={reducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.25 }}
      className={cn("relative inline-flex items-center justify-center gap-2 font-mono text-[12px] font-bold tracking-[-0.02em] select-none", className)}
      style={{ color: textColor }}
      role="status"
      aria-live="polite"
      aria-label={text}
    >
      <motion.span
        aria-hidden="true"
        className="relative block size-5 shrink-0 rounded-full border-2 border-black shadow-[2px_2px_0_#29271f]"
        style={{ backgroundColor: scheme.ball }}
        animate={reducedMotion ? undefined : { rotate: 360 }}
        transition={reducedMotion ? undefined : { duration: 2.6, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
      >
        <motion.span
          className="absolute inset-[3px] rounded-full border border-dashed"
          style={{ borderColor: scheme.ring }}
          animate={reducedMotion ? undefined : { rotate: -360 }}
          transition={reducedMotion ? undefined : { duration: 3.9, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
        />
        <span className="absolute top-1/2 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 border border-black" style={{ backgroundColor: scheme.accent }} />
      </motion.span>

      <span className="relative inline-block overflow-hidden" aria-hidden="true">
        <span className={reducedMotion ? "opacity-100" : "opacity-55"}>{text}</span>
        {!reducedMotion && (
          <motion.span
            className="absolute inset-0 text-transparent"
            style={{
              backgroundImage: `linear-gradient(105deg, transparent 34%, ${textColor} 50%, transparent 66%)`,
              backgroundSize: "300% 100%",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
            }}
            initial={{ backgroundPosition: "100% 0%" }}
            animate={{ backgroundPosition: "0% 0%" }}
            transition={{ duration: 1.65, repeat: Number.POSITIVE_INFINITY, repeatDelay: 0.25, ease: "linear" }}
          >
            {text}
          </motion.span>
        )}
      </span>
    </motion.div>
  );
}
