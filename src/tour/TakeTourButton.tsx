import { cn } from "../utils/cn";

/**
 * The invitation. Deliberately an object on the desk (not a menu item nobody
 * finds) with the same tactile, hand-lettered language as the rest of the UI.
 */
export default function TakeTourButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Take me on a tour of this portfolio"
      className={cn("take-tour-button", className)}
    >
      <span className="take-tour-dot" aria-hidden="true">✳</span>
      <span>
        <span className="take-tour-kicker">GUIDED · 2 MIN</span>
        <span className="take-tour-label">Take me on a tour</span>
      </span>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
        <path d="M2 7h8.5M7.5 3.5 11 7l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
      </svg>
    </button>
  );
}
