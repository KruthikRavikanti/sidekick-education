/** Exact fractions, so a mark on a line is never off by a hair. */
export type Frac = { n: number; d: number };

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a) || 1);

export function frac(value: string | number): Frac {
  const [n, d = 1] = String(value).split("/").map(Number);
  return tidy({ n, d });
}
function tidy({ n, d }: Frac): Frac {
  const by = gcd(n, d);
  return { n: n / by, d: d / by };
}
export const add = (a: Frac, b: Frac) => tidy({ n: a.n * b.d + b.n * a.d, d: a.d * b.d });
export const times = (a: Frac, by: number) => tidy({ n: a.n * by, d: a.d });
/** How many steps fit between two numbers. */
export const steps = (from: Frac, to: Frac, step: Frac) =>
  Math.round(((to.n / to.d - from.n / from.d) * step.d) / step.n);
/** The way an answer is saved: "7", "-3", "5/4". */
export const plain = (a: Frac) => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`);

/** The way a number is written on a board: {5|4} is a stacked fraction (see MathText). */
export function written(a: Frac, show = "plain"): string {
  const sign = a.n < 0 ? "−" : "";
  const n = Math.abs(a.n);
  if (a.d === 1) return sign + n.toLocaleString("en-US");
  if (show === "decimal") return sign + String(Number((n / a.d).toFixed(3)));
  if (show === "top-heavy" || n < a.d) return `${sign}{${n}|${a.d}}`;
  return `${sign}${Math.floor(n / a.d)}{${n % a.d}|${a.d}}`;
}

/** Which marks on a line get a number, by the label rule in the question. */
export function labelled(index: number, count: number, at: Frac, rule: string): boolean {
  if (index === 0 || index === count) return true;
  if (rule === "all") return true;
  if (rule === "whole") return at.d === 1;
  if (rule === "tens") return at.d === 1 && at.n % 10 === 0;
  if (rule === "ends and zero") return at.n === 0;
  return false;
}
