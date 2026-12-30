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

export function encode(lines: Stroke[]) {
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
  while (result.length > 280) {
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
