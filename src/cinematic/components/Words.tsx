import { cn } from "../utils/cn";

/** Splits text into masked words so GSAP can slide them up (`.iw` inside `.ow`). */
export function Words({
  text,
  className,
  inner = "iw",
}: {
  text: string;
  className?: string;
  inner?: string;
}) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={className}>
        {text.split(" ").map((w, i) => (
          <span key={i}>
            <span className="ow">
              <span className={cn("iw", inner)}>{w}</span>
            </span>{" "}
          </span>
        ))}
      </span>
    </>
  );
}

/** Splits text into plain word spans (`.w`) for opacity scrubbing. */
export function Scrub({ text, className }: { text: string; className?: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={className}>
        {text.split(" ").map((w, i) => (
          <span key={i} className="w inline-block">
            {w}&nbsp;
          </span>
        ))}
      </span>
    </>
  );
}
