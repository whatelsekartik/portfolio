"use client";

import { forwardRef, useMemo, type ComponentPropsWithoutRef } from "react";

import { cn } from "../utils/cn";

/** Monthly activity calendar — active days and a selected date in a classic-Mac frame. */
const WEEKDAY_HEADERS = [
  { id: "sun", label: "S" },
  { id: "mon", label: "M" },
  { id: "tue", label: "T" },
  { id: "wed", label: "W" },
  { id: "thu", label: "T" },
  { id: "fri", label: "F" },
  { id: "sat", label: "S" },
] as const;

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

/** Up to six day numbers before today in the same month — demo streak. */
function defaultActiveDays(today: Date) {
  const day = today.getDate();
  const start = Math.max(1, day - 6);
  return Array.from({ length: day - start }, (_, index) => start + index);
}

export type DailyActivityCalendarWidgetProps = Readonly<
  {
    activeDays?: number[];
    highlightDay?: number;
  } & ComponentPropsWithoutRef<"div">
>;

export const DailyActivityCalendarWidget = forwardRef<
  HTMLDivElement,
  DailyActivityCalendarWidgetProps
>(({ className, activeDays: activeDaysProp, highlightDay: highlightDayProp, ...props }, ref) => {
  const today = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);

  const year = today.getFullYear();
  const monthIndex = today.getMonth();
  const daysCount = daysInMonth(year, monthIndex);
  const leadingBlanks = new Date(year, monthIndex, 1).getDay();
  const monthLabel = today.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const monthBadge = today.toLocaleDateString("en-US", { month: "short" });
  const activeDays = activeDaysProp ?? defaultActiveDays(today);
  const highlightDay = highlightDayProp ?? today.getDate();

  return (
    <div
      ref={ref}
      data-slot="daily-activity-calendar-widget"
      data-year={year}
      className={cn(
        "flex w-44 shrink-0 flex-col border-2 border-black bg-[#fffaf0] p-2 font-mono text-[#29271f] shadow-[3px_3px_0_#29271f]",
        className,
      )}
      {...props}
    >
      <div className="mb-2 flex items-center justify-between border-b-2 border-black pb-1.5">
        <p className="font-chicago text-[13px] font-bold leading-none">Daily Activity</p>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-black">
          <circle cx="12" cy="12" r="9" fill="#e7ad5a" stroke="currentColor" strokeWidth="2" />
          <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
        </svg>
      </div>

      <div className="mb-2 flex items-center justify-between gap-1">
        <span className="border border-black bg-[#e7ad5a] px-1.5 py-0.5 text-[9px] font-bold">{monthBadge}</span>
        <span className="text-right text-[9px] leading-tight text-black/65">{monthLabel}</span>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center text-[9px] font-bold text-black/55" aria-hidden="true">
        {WEEKDAY_HEADERS.map(({ id, label }) => <span key={id}>{label}</span>)}
      </div>

      <div className="grid grid-cols-7 gap-0.5 text-center" role="group" aria-label={`Daily activity for ${monthLabel}`}>
        {Array.from({ length: leadingBlanks }, (_, slot) => <span key={`start-${slot}`} aria-hidden="true" className="h-5 w-5" />)}
        {Array.from({ length: daysCount }, (_, dayIndex) => dayIndex + 1).map((day) => {
          const isActive = activeDays.includes(day);
          const isHighlight = day === highlightDay;
          return (
            <span
              key={day}
              title={`${day} ${isHighlight ? "selected" : isActive ? "active" : "quiet"}`}
              className={cn(
                "flex h-5 w-5 items-center justify-center border text-[9px] leading-none",
                isHighlight
                  ? "border-black bg-[#a96520] font-bold text-white"
                  : isActive
                    ? "border-black bg-[#66704a] font-bold text-white"
                    : "border-transparent text-black/45",
              )}
            >
              {day}
            </span>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-black/25 pt-1 text-[8px] text-black/55">
        <span className="inline-flex items-center gap-1"><i className="block size-2 border border-black bg-[#66704a]" />active</span>
        <span className="inline-flex items-center gap-1"><i className="block size-2 border border-black bg-[#a96520]" />selected</span>
      </div>
    </div>
  );
});

DailyActivityCalendarWidget.displayName = "DailyActivityCalendarWidget";
