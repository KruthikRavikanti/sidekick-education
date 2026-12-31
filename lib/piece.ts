/** What each side of a puzzle piece does: 1 sticks a tab out, -1 takes one in, 0 is straight. Top, right, bottom, left. */
export type Edges = readonly [top: number, right: number, bottom: number, left: number];

const n = (value: number) => String(Math.round(value * 10) / 10);

function side(x0: number, y0: number, x1: number, y1: number, turn: number, knob: number) {
  const length = Math.hypot(x1 - x0, y1 - y0);
  // Straight on purpose, or too short for a tab.
  if (!turn || length < knob * 1.24) return `L${n(x1)} ${n(y1)}`;
  const [ux, uy] = [(x1 - x0) / length, (y1 - y0) / length];
  const [nx, ny] = [uy * turn, -ux * turn];
  // A point on the side: how far along from its middle, and how far out, both counted in tabs.
  const at = (along: number, out: number) => {
    const step = length / 2 + along * knob;
    return `${n(x0 + ux * step + nx * out * knob)} ${n(y0 + uy * step + ny * out * knob)}`;
  };
  return (
    `L${at(-0.62, 0)}C${at(-0.36, 0)} ${at(-0.24, 0.06)} ${at(-0.3, 0.24)}C${at(-0.36, 0.4)} ${at(-0.5, 0.46)} ${at(-0.5, 0.66)}` +
    `C${at(-0.5, 0.92)} ${at(-0.27, 1.06)} ${at(0, 1.06)}C${at(0.27, 1.06)} ${at(0.5, 0.92)} ${at(0.5, 0.66)}` +
    `C${at(0.5, 0.46)} ${at(0.36, 0.4)} ${at(0.3, 0.24)}C${at(0.24, 0.06)} ${at(0.36, 0)} ${at(0.62, 0)}L${n(x1)} ${n(y1)}`
  );
}

/** The outline of one puzzle piece as an SVG path. `knob` is the size of its tabs, `radius` rounds its corners. */
export function piecePath(width: number, height: number, edges: Edges, knob: number, radius = 0, x = 0, y = 0) {
  const r = Math.min(radius, width / 2, height / 2);
  const [right, bottom] = [x + width, y + height];
  const corner = (cx: number, cy: number, ex: number, ey: number) => (r ? `Q${n(cx)} ${n(cy)} ${n(ex)} ${n(ey)}` : "");
  return (
    `M${n(x + r)} ${n(y)}${side(x + r, y, right - r, y, edges[0], knob)}${corner(right, y, right, y + r)}` +
    `${side(right, y + r, right, bottom - r, edges[1], knob)}${corner(right, bottom, right - r, bottom)}` +
    `${side(right - r, bottom, x + r, bottom, edges[2], knob)}${corner(x, bottom, x, bottom - r)}` +
    `${side(x, bottom - r, x, y + r, edges[3], knob)}${corner(x, y, x + r, y)}Z`
  );
}

// Which way each shared side goes. It only has to look mixed, and to be the same every time.
const flip = (a: number, b: number) => (((a * 7 + b * 13 + ((a * b) % 5)) % 3) % 2 ? 1 : -1);

/** The sides of piece number `index` in a wall of `count` pieces, `columns` wide: every tab fits into the piece beside
 *  it, and the outside of the wall is straight. */
export function wallEdges(index: number, count: number, columns: number): Edges {
  const [column, row] = [index % columns, Math.floor(index / columns)];
  return [
    row > 0 ? -flip(row - 1, column + 40) : 0,
    column < columns - 1 && index + 1 < count ? flip(row + 90, column) : 0,
    index + columns < count ? flip(row, column + 40) : 0,
    column > 0 ? -flip(row + 90, column - 1) : 0,
  ];
}

/** The outlines of such a wall. */
export function pieceWall(count: number, columns: number, width: number, height: number, knob: number) {
  return Array.from({ length: count }, (_, index) =>
    piecePath(width, height, wallEdges(index, count, columns), knob, 0, (index % columns) * width, Math.floor(index / columns) * height),
  );
}
