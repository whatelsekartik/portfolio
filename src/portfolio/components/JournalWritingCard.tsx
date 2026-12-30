"use client";

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react";

import { cn } from "../utils/cn";

export type JournalWritingCardProps = Readonly<
  {
    title?: string;
    date?: string;
    placeholder?: string;
    defaultText?: string;
    /** Controlled value for forms that need to clear or restore the writer. */
    value?: string;
    maxLength?: number;
    required?: boolean;
    disabled?: boolean;
    ruled?: boolean;
    onChange?: (text: string) => void;
  } & Omit<ComponentPropsWithoutRef<"div">, "onChange">
>;

/** A retro journal writer with a short saving indicator. */
export const JournalWritingCard = forwardRef<HTMLDivElement, JournalWritingCardProps>(
  (
    {
      className,
      title = "Morning pages",
      date = "Saturday, Jun 6",
      placeholder = "Write freely. No edits, no judgment…",
      defaultText = "",
      value,
      maxLength,
      required,
      disabled,
      ruled = true,
      onChange,
      ...props
    },
    ref,
  ) => {
    const [internalText, setInternalText] = useState(defaultText);
    const [saveState, setSaveState] = useState<"saved" | "saving">("saved");
    const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const text = value !== undefined ? value : internalText;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const visibleSaveState = text ? saveState : "saved";

    useEffect(() => () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    }, []);

    function updateText(next: string) {
      if (value === undefined) setInternalText(next);
      onChange?.(next);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (!next) {
        setSaveState("saved");
        return;
      }
      setSaveState("saving");
      saveTimer.current = setTimeout(() => setSaveState("saved"), 900);
    }

    return (
      <div
        ref={ref}
        data-slot="journal-writing-card"
        className={cn(
          "w-72 max-w-full overflow-hidden border-2 border-black bg-white font-mono text-[#29271f] shadow-[3px_3px_0_#29271f]",
          className,
        )}
        {...props}
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-black bg-[#e7dfcf] px-3 py-2">
          <div className="min-w-0">
            <p className="font-chicago text-[13px] leading-tight font-bold">{title}</p>
            <p className="mt-1 text-[9px] leading-none text-black/60">{date}</p>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="mt-0.5 shrink-0 text-black">
            <path d="M3 18.5h18M4.5 15.5c2.2-5 4.2-8.5 5.4-8.5s-.8 6.5.8 6.5 2.7-3.5 3.8-3.5.3 3.5 1.8 3.5c1.1 0 2.1-.9 3.2-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
          </svg>
        </div>

        <div
          className="relative min-h-50 border-b-2 border-black bg-white"
          style={ruled ? {
            backgroundImage: "repeating-linear-gradient(transparent, transparent 27px, #e7dfcf 27px, #e7dfcf 28px)",
            backgroundPosition: "0 12px",
          } : undefined}
        >
          <textarea
            value={text}
            onChange={(event) => updateText(event.target.value)}
            placeholder={placeholder}
            aria-label="Journal entry"
            data-slot="journal-writing-card-input"
            maxLength={maxLength}
            required={required}
            disabled={disabled}
            readOnly={value !== undefined && !onChange}
            className="relative z-10 h-50 w-full resize-none bg-transparent px-4 py-3 pl-5 font-serif text-[13px] leading-7 text-black/80 outline-none placeholder:text-black/30 focus:bg-[#fffdea] disabled:cursor-not-allowed disabled:opacity-50"
          />
          {ruled && <div aria-hidden="true" className="absolute top-0 bottom-0 left-3 w-px bg-[#d98c8c]/80" />}
        </div>

        <div className="flex h-9 items-center justify-between bg-[#e7dfcf] px-3">
          <span className="text-[9px] leading-none text-black/55">{`${words} words`}</span>
          <div
            className="flex h-4 items-center justify-end gap-1.5"
            role="status"
            aria-live="polite"
            aria-label={visibleSaveState === "saving" ? "Saving" : "Saved"}
          >
            {visibleSaveState === "saving" && <span className="text-[9px] leading-none text-black/55">Saving…</span>}
            <span className={cn("inline-flex size-2 shrink-0 border border-black", visibleSaveState === "saving" ? "animate-pulse bg-[#e7ad5a] motion-reduce:animate-none" : "bg-[#66704a]")} />
          </div>
        </div>
      </div>
    );
  },
);

JournalWritingCard.displayName = "JournalWritingCard";
