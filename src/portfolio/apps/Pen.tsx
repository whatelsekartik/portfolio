import styles from "./Guestbook.module.css";

// Single-line pen paths on a 40-unit baseline. Advance widths are independent
// of the browser's font metrics so saved signatures keep their spacing.
const alphabet: Record<string, [number, string]> = {
  a: [23, "M18 26Q13 14 5 26T4 40Q12 44 18 23L18 37Q18 41 22 40"],
  b: [23, "M3 3L2 40Q4 23 13 21C29 19 18 45 4 39"],
  c: [21, "M18 24C9 14 -3 34 5 39Q10 43 19 37"],
  d: [22, "M18 25C7 10 -5 43 7 40Q17 39 18 26L19 1L18 40"],
  e: [19, "M3 34C10 34 21 18 13 20C4 22 -5 45 17 39"],
  f: [16, "M16 4Q5 -5 5 18L6 49M0 25L14 23"],
  g: [23, "M18 24C8 11 -5 40 6 40Q15 40 18 21C20 43 21 62 1 50"],
  h: [25, "M1 5C4 15 1 42 4 39C11 18 21 10 21 31Q21 40 24 41"],
  i: [8, "M4 22L5 40M4 11l.2 1"],
  j: [11, "M8 21Q13 60 -3 51M8 11l.2 1"],
  k: [21, "M2 2L3 40M18 20L4 32L20 41"],
  l: [8, "M4 2Q2 40 6 40"],
  m: [34, "M2 22L3 40Q10 6 16 39Q27 4 31 39"],
  n: [23, "M2 20L3 40C12 11 20 16 20 40"],
  o: [24, "M16 22C8 15 -5 36 8 40C21 43 29 23 19 22"],
  p: [23, "M2 22L3 55M3 30C12 6 36 34 4 39"],
  q: [22, "M18 22C7 14 -6 44 8 40Q14 38 18 23L20 53"],
  r: [18, "M2 22L4 40Q4 20 16 21"],
  s: [18, "M15 22C6 16 -5 26 9 30C24 35 11 44 1 39"],
  t: [16, "M7 9Q3 46 15 39M0 24L14 22"],
  u: [23, "M2 21C0 48 14 46 18 21L20 40"],
  v: [22, "M1 21L11 40L20 20"],
  w: [32, "M1 20Q6 61 15 22Q24 59 30 20"],
  x: [20, "M1 21L18 40M18 20L1 40"],
  y: [23, "M2 20Q4 54 19 22Q17 60 1 52"],
  z: [21, "M1 22L19 21L2 40L20 39"],
  A: [29, "M1 40L14 4L28 40M5 28L23 27"],
  B: [26, "M3 40L3 6C18 -2 34 14 4 21C30 15 32 42 4 40"],
  C: [28, "M26 9C7 -10 -12 51 27 38"],
  D: [29, "M3 39L3 5C32 3 39 40 3 40"],
  E: [24, "M22 4L3 6L2 40L23 39M3 22L18 21"],
  F: [24, "M3 40L2 6L23 5M3 21L17 20"],
  G: [30, "M26 9C8 -10 -12 52 26 38L26 25L15 26"],
  H: [28, "M3 5L2 40M24 4L25 40M3 22L24 21"],
  I: [14, "M1 6L13 5M7 6L7 40M1 40L13 39"],
  J: [22, "M18 5Q23 54 0 36"],
  K: [26, "M3 4L2 40M24 5L3 25L25 40"],
  L: [23, "M3 4L2 40L22 39"],
  M: [36, "M2 40L5 5L18 30L30 5L34 40"],
  N: [30, "M3 40L2 4L27 40L26 4"],
  O: [32, "M20 5C-2 -1 -5 41 15 41C33 41 35 9 22 6"],
  P: [26, "M3 40L2 6C30 -2 32 26 4 24"],
  Q: [32, "M20 5C-2 -1 -5 41 15 41C33 41 35 9 22 6M17 29L31 44"],
  R: [28, "M3 40L2 6C30 -2 32 24 4 23L26 40"],
  S: [27, "M24 7C6 -4 -8 17 14 22C35 28 22 48 1 37"],
  T: [29, "M1 6L28 4M14 6L15 40"],
  U: [29, "M2 5C-2 53 30 53 26 4"],
  V: [29, "M1 5L15 40L28 4"],
  W: [40, "M1 5L11 40L20 10L29 40L39 5"],
  X: [28, "M1 5L27 40M26 5L2 40"],
  Y: [29, "M1 5L14 24L28 5M14 24L15 40"],
  Z: [27, "M1 6L26 5L1 40L26 39"],
  " ": [13, ""],
  "!": [8, "M4 7L4 31M4 39l0 1"],
  ".": [7, "M3 39l0 1"],
};
export default function Pen({
  value,
  variant,
}: {
  value: string;
  variant: number;
}) {
  const letters = Array.from(value);
  if (!letters.every((c) => Object.hasOwn(alphabet, c))) return null;
  let x = 10;
  const paths = letters.map((c, i) => {
    const [width, d] = alphabet[c];
    const tilt = [0, -12, 5, -6][variant];
    const y = ((i * 7 + variant * 3) % 5) - 2;
    const transform = `translate(${x} ${y}) rotate(${((i * 13 + variant * 4) % 9) - 4} 10 22) translate(0 40) skewX(${tilt}) translate(0 -40) scale(1 ${1 + y * 0.018})`;
    x += width + [4, 1, 6, 3][variant];
    return d ? (
      <path
        key={i}
        transform={transform}
        d={d}
        pathLength={1}
        style={{ animationDelay: i * 0.13 + "s" }}
      />
    ) : null;
  });
  return (
    <svg
      role="img"
      aria-label={value}
      className={styles.pen}
      viewBox={`0 -4 ${x + 8} 64`}
      preserveAspectRatio="xMinYMid meet"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={[1.55, 1.35, 1.8, 1.2][variant]}
    >
      {paths}
    </svg>
  );
}
