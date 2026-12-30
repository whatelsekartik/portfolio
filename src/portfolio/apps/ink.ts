// 9 bits across, 6 down, one BMP character per point. The existing
// Sheet accepts 280 UTF-16 units. A period separates pen lifts.
export type Stroke = [number, number][];
const prefix = "ink1:";
const offset = 0x3400;
function pack(lines: Stroke[]) {
  return (
    prefix +
    lines
      .map((line) =>
        line
          .map(([x, y]) =>
            String.fromCharCode(
              offset + Math.round(x) + 512 * Math.round(y / 2),
            ),
          )
          .join(""),
      )
      .join(".")
  );
}

export function encode(lines: Stroke[], limit = 280) {
  if (!lines.length) return "";
  const reduced = lines.map((line) => line.slice());
  while (reduced.reduce((sum, line) => sum + line.length, 0) > 520) {
    for (let i = 0; i < reduced.length; i++) {
      const last = reduced[i].length - 1;
      reduced[i] = reduced[i].filter((_, j) => j % 2 === 0 || j === last);
    }
  }
  let result = pack(reduced);
  // Remove the least significant bends first, preserving stroke endpoints.
  while (result.length > limit) {
    let best = Infinity,
      target: Stroke | undefined,
      index = 0;
    for (const line of reduced) {
      for (let i = 1; i < line.length - 1; i++) {
        const [x, y] = line[i],
          [a, b] = line[i - 1],
          [c, d] = line[i + 1];
        const error =
          Math.hypot(x - a, y - b) +
          Math.hypot(c - x, d - y) -
          Math.hypot(c - a, d - b);
        if (error < best) {
          target = line;
          index = i;
          best = error;
        }
      }
    }
    if (!target) return "";
    target.splice(index, 1);
    result = pack(reduced);
  }
  return result;
}
export function decode(message: string): Stroke[] {
  if (
    message.length > 280 ||
    !/^ink1:[\u3400-\ub3ff]+(?:\.[\u3400-\ub3ff]+)*$/.test(message)
  )
    return [];
  return message
    .slice(prefix.length)
    .split(".")
    .map((line) =>
      Array.from(line, (ch) => {
        const n = ch.charCodeAt(0) - offset;
        return [n % 512, 2 * Math.floor(n / 512)] as [number, number];
      }),
    );
}

// Carry the ink index in place of each pen-lift delimiter, keeping even
// 80 separate two-point strokes inside the existing 280-character field.
export type Line = { c: number; p: Stroke };
export function packDrawing(lines: Line[]) {
  if (!lines.length || lines.length > 80) return "";
  const compact = encode(
    lines.map((l) => l.p.map(([x, y]) => [x, (y * 126) / 185])),
    279, // Reserve one character for the first stroke colour.
  );
  if (!compact) return "";
  return (
    "ink2:" +
    compact
      .slice(5)
      .split(".")
      .map((s, i) => lines[i].c + s)
      .join("")
  );
}
export function readDrawing(value: string): Line[] {
  const modern = /^ink2:(?:[0-3][\u3400-\ub3ff]+)+$/.test(value);
  const colors = modern ? value.slice(5).match(/[0-3]/g) : null;
  const raw = modern ? "ink1:" + value.slice(6).replace(/[0-3]/g, ".") : value;
  return decode(raw).map((line, i) => ({
    c: Number(colors?.[i] ?? 0),
    p: line.map(
      ([x, y]) =>
        [modern ? x : (x * 500) / 511, (y * 185) / 126] as [number, number],
    ),
  }));
}
