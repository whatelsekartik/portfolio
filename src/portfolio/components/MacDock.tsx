"use client";

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { APPS, useOpenApp } from "../apps/appDefs";
import type { AppId } from "../types";
import { cn } from "../utils/cn";
import { FileIcon } from "./Icons";

export type MacDockItem = Readonly<{
  appId: AppId;
  title?: string;
  icon?: ReactNode;
}>;

export type MacDockProps = Readonly<
  {
    items?: readonly MacDockItem[];
    desktopClassName?: string;
  } & Omit<ComponentPropsWithoutRef<"div">, "children">
>;

const DOCK_APP_IDS: AppId[] = [
  "finder", "about", "projects", "contributions", "education", "achievements",
  "experience", "trash", "mail", "guestbook", "ask", "resume", "terminal",
];

const DEFAULT_ITEMS: readonly MacDockItem[] = DOCK_APP_IDS.map((appId) => ({
  appId,
  title: APPS[appId].label,
  icon: <FileIcon kind={APPS[appId].icon} className="size-full" />,
}));

function DockIcon({
  item,
  reducedMotion,
  onOpen,
}: Readonly<{
  item: MacDockItem;
  reducedMotion: boolean;
  onOpen: () => void;
}>) {
  const [hovered, setHovered] = useState(false);
  const title = item.title ?? APPS[item.appId].label;

  return (
    <button
      type="button"
      aria-label={`Open ${title}`}
      title={title}
      onClick={onOpen}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="group relative flex size-9 shrink-0 items-center justify-center border border-transparent bg-transparent p-1 outline-none transition-colors hover:border-black hover:bg-[#e7dfcf] focus-visible:border-black focus-visible:bg-[#e7dfcf]"
    >
      <motion.span
        aria-hidden="true"
        className="block size-7"
        animate={reducedMotion ? undefined : { y: hovered ? -3 : 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
      >
        {item.icon ?? <FileIcon kind={APPS[item.appId].icon} className="size-full" />}
      </motion.span>
      <span className="pointer-events-none absolute bottom-0 left-1/2 size-1 -translate-x-1/2 translate-y-1 border border-black bg-transparent group-hover:bg-[#a96520]" aria-hidden="true" />
    </button>
  );
}

/** A ball that opens a classic-Mac application dock on hover, focus, or tap. */
export const MacDock = forwardRef<HTMLDivElement, MacDockProps>(
  ({ className, items = DEFAULT_ITEMS, desktopClassName, ...props }, ref) => {
    const openApp = useOpenApp();
    const reducedMotion = Boolean(useReducedMotion());
    const [open, setOpen] = useState(false);
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const cancelClose = () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      closeTimer.current = null;
    };
    const scheduleClose = () => {
      cancelClose();
      closeTimer.current = setTimeout(() => {
        closeTimer.current = null;
        setOpen(false);
      }, 220);
    };
    const handleHoverEnter = () => {
      cancelClose();
      setOpen(true);
    };

    useEffect(() => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    }, []);

    return (
      <div
        ref={ref}
        data-slot="mac-dock"
        data-open={open}
        className={cn("fixed bottom-4 left-1/2 z-[1000] -translate-x-1/2 max-sm:hidden", className)}
        {...props}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") handleHoverEnter();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "touch") return;
          const next = event.relatedTarget as Node | null;
          if (next && event.currentTarget.contains(next)) {
            cancelClose();
            return;
          }
          scheduleClose();
        }}
        onFocus={(event) => {
          if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) setOpen(true);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          setOpen(false);
          event.currentTarget.querySelector<HTMLButtonElement>("[data-dock-ball]")?.focus();
        }}
      >
        <AnimatePresence>
          {open && (
            <motion.div
              key="portfolio-dock"
              className="absolute bottom-full left-1/2 pb-2"
              style={{ x: "-50%" }}
              onPointerEnter={handleHoverEnter}
              onPointerLeave={scheduleClose}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 5, scale: 0.96 }}
              transition={{ duration: reducedMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              <nav
                id="portfolio-app-dock"
                aria-label="Application dock"
                className={cn("flex items-end gap-1 border-2 border-black bg-[#fffaf0] p-1.5 font-mono shadow-[4px_4px_0_#29271f]", desktopClassName)}
              >
                {items.map((item) => (
                  <DockIcon
                    key={item.appId}
                    item={item}
                    reducedMotion={reducedMotion}
                    onOpen={() => openApp(item.appId)}
                  />
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          data-dock-ball
          aria-label={open ? "Close application dock" : "Open application dock"}
          aria-expanded={open}
          aria-controls={open ? "portfolio-app-dock" : undefined}
          title={open ? "Close application dock" : "Open application dock"}
          onPointerEnter={(event) => {
            if (event.pointerType !== "touch") handleHoverEnter();
          }}
          onClick={(event) => {
            // Keyboard activation opens; pointer clicks can toggle an open dock.
            if (event.detail === 0) setOpen(true);
            else setOpen((current) => !current);
          }}
          whileHover={reducedMotion ? undefined : { y: -2 }}
          whileTap={reducedMotion ? undefined : { y: 1 }}
          className="flex size-11 items-center justify-center rounded-full border-2 border-black bg-[#e7ad5a] font-chicago text-[20px] font-bold text-[#29271f] shadow-[3px_3px_0_#29271f] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a96520]"
        >
          <span aria-hidden="true">•••</span>
        </motion.button>
      </div>
    );
  },
);

MacDock.displayName = "MacDock";
