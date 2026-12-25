// Garage furniture, built from boxes and round parts so it can turn. All of it is ours.
import { memo } from "react";
import { item as itemOf } from "@/game/catalog";
import { depthSort, iso, points, TILE, type Solid } from "@/game/iso";

type Part = Solid & { h: number; c: string; /** Round part. top is the radius at the top, as a share of the bottom. */ round?: true; top?: number };
const box = (x: number, y: number, z: number, w: number, d: number, h: number, c: string): Part => ({ x, y, z, w, d, h, c });
const can = (x: number, y: number, z: number, r: number, h: number, c: string, top = 1): Part => ({ x: x - r, y: y - r, z, w: 2 * r, d: 2 * r, h, c, round: true, top });

const steel = "#9aa3a8", dark = "#2b3135", rubber = "#3a4044", red = "#b8402f", wood = "#b98a55", cream = "#f0ead9", leaf = "#4f8a57", teal = "#2f7f78", orange = "#e27a2c";
const parts: Record<string, Part[]> = {
  bay: [box(0.05, 0.05, 0, 0.22, 0.22, 1.7, teal), box(0.02, 0.02, 1.7, 0.7, 0.28, 0.16, cream)],
  cone: [box(0.2, 0.2, 0, 0.6, 0.6, 0.07, dark), can(0.5, 0.5, 0.07, 0.22, 0.3, orange, 0.68), can(0.5, 0.5, 0.37, 0.15, 0.16, cream, 0.72), can(0.5, 0.5, 0.53, 0.108, 0.24, orange, 0.4)],
  tires: [0, 1, 2].flatMap((i) => [can(0.5, 0.5, i * 0.27, 0.4, 0.23, rubber), can(0.5, 0.5, i * 0.27 + 0.23, 0.35, 0.04, "#23282b")]).concat(can(0.5, 0.5, 0.81, 0.2, 0.01, "#6d767b")),
  toolbox: [box(0.12, 0.18, 0, 0.76, 0.6, 0.12, dark), ...[0, 1, 2, 3].flatMap((i) => [box(0.1, 0.15, 0.12 + i * 0.25, 0.8, 0.66, 0.21, red), box(0.13, 0.18, 0.33 + i * 0.25, 0.74, 0.6, 0.04, "#6f261c")]), box(0.1, 0.15, 1.12, 0.8, 0.66, 0.05, steel)],
  plant: [can(0.5, 0.5, 0, 0.2, 0.36, "#c4694a", 1.35), can(0.5, 0.5, 0.36, 0.24, 0.04, "#57402f"), can(0.5, 0.5, 0.4, 0.2, 0.3, leaf, 1.8), can(0.5, 0.5, 0.7, 0.36, 0.3, "#5e9d63", 0.6), can(0.5, 0.5, 1, 0.21, 0.25, "#73b174", 0.2)],
  bench: [box(0.12, 0.2, 0, 0.12, 0.6, 0.7, steel), box(1.76, 0.2, 0, 0.12, 0.6, 0.7, steel), box(0.3, 0.25, 0.1, 1.4, 0.5, 0.3, red), box(0.05, 0.12, 0.7, 1.9, 0.76, 0.1, wood), box(0.2, 0.3, 0.8, 0.4, 0.3, 0.22, teal), can(1.1, 0.45, 0.8, 0.12, 0.26, cream), can(1.5, 0.5, 0.8, 0.1, 0.16, orange)],
  sofa: [box(0.1, 0.1, 0.08, 1.8, 0.8, 0.28, teal), box(0.1, 0.1, 0.36, 1.8, 0.24, 0.5, "#3c948c"), box(0.1, 0.34, 0.36, 0.2, 0.56, 0.24, "#3c948c"), box(1.7, 0.34, 0.36, 0.2, 0.56, 0.24, "#3c948c"), box(0.32, 0.36, 0.36, 0.67, 0.5, 0.1, cream), box(1.01, 0.36, 0.36, 0.67, 0.5, 0.1, cream)],
  drinks: [box(0.12, 0.15, 0, 0.76, 0.62, 1.7, red), box(0.2, 0.77, 0.3, 0.6, 0.04, 1.05, "#cfe6ea"), box(0.18, 0.77, 1.42, 0.64, 0.04, 0.2, cream), ...[0.45, 0.8, 1.12].map((z) => box(0.22, 0.81, z, 0.56, 0.01, 0.1, orange))],
  pump: [box(0.15, 0.2, 0, 0.7, 0.6, 0.12, dark), box(0.22, 0.26, 0.12, 0.56, 0.48, 1.2, orange), box(0.27, 0.74, 0.75, 0.46, 0.03, 0.42, cream), can(0.5, 0.5, 1.32, 0.12, 0.12, steel), can(0.5, 0.5, 1.44, 0.24, 0.32, cream)],
};

function turned(p: Part, turn: number, W: number, D: number): Part {
  if (turn === 90) return { ...p, x: D - p.y - p.d, y: p.x, w: p.d, d: p.w };
  if (turn === 180) return { ...p, x: W - p.x - p.w, y: D - p.y - p.d };
  if (turn === 270) return { ...p, x: p.y, y: W - p.x - p.w, w: p.d, d: p.w };
  return p;
}
const shade = (c: string, k: number) => `color-mix(in srgb, ${c}, black ${k}%)`;

function Shape({ p }: { p: Part }) {
  const { x, y, w, d, h, c } = p, z = p.z ?? 0, t = z + h;
  if (p.round) {
    const r = (w / 2) * Math.SQRT2 * TILE, r2 = r * (p.top ?? 1), a = iso(x + w / 2, y + d / 2, z), b = iso(x + w / 2, y + d / 2, t);
    return <>
      <path d={`M${a.x - r} ${a.y}A${r} ${r / 2} 0 0 0 ${a.x + r} ${a.y}L${b.x + r2} ${b.y}A${r2} ${r2 / 2} 0 0 1 ${b.x - r2} ${b.y}Z`} style={{ fill: shade(c, 16) }} />
      <path d={`M${a.x} ${a.y + r / 2}A${r} ${r / 2} 0 0 0 ${a.x + r} ${a.y}L${b.x + r2} ${b.y}A${r2} ${r2 / 2} 0 0 1 ${b.x} ${b.y + r2 / 2}Z`} style={{ fill: shade(c, 32) }} />
      <ellipse cx={b.x} cy={b.y} rx={r2} ry={r2 / 2} style={{ fill: c }} />
    </>;
  }
  return <>
    <polygon points={points([x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t])} style={{ fill: shade(c, 14) }} />
    <polygon points={points([x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t])} style={{ fill: shade(c, 32) }} />
    <polygon points={points([x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t])} style={{ fill: c }} />
  </>;
}

/** Drawn with its back corner at 0, 0. */
export const ItemArt = memo(function ItemArt({ item, turn }: { item: string; turn: number }) {
  const { w, d } = itemOf(item);
  return <g>{depthSort((parts[item] ?? []).map((p) => turned(p, turn, w, d))).map((p, i) => <Shape key={i} p={p} />)}</g>;
});

/** The same art, framed for a shop card. */
export function ItemPicture({ item }: { item: string }) {
  const { w, d, kind } = itemOf(item), wide = kind === "bay" ? 270 : 130, high = (wide * 5) / 8, at = iso(w / 2, d / 2, kind === "bay" ? 0.3 : 0.65);
  return (
    <svg aria-hidden viewBox={`${at.x - wide / 2} ${at.y - high / 2} ${wide} ${high}`} className="w-full">
      {kind === "bay" ? <BayPad w={w} d={d} /> : <polygon points={points([0, 0], [w, 0], [w, d], [0, d])} className="fill-line" />}<ItemArt item={item} turn={0} />
    </svg>
  );
}

export const BayPad = memo(function BayPad({ w, d }: { w: number; d: number }) {
  const rect = (i: number) => points([i, i], [w - i, i], [w - i, d - i], [i, d - i]);
  return <g><polygon points={rect(0.06)} style={{ fill: "#a9b0a9" }} /><polygon points={rect(0.2)} fill="none" style={{ stroke: "#f2b632", strokeWidth: 3, strokeDasharray: "16 8" }} /><polygon points={rect(0.42)} style={{ fill: "#b9c0b8" }} /></g>;
});

const WALL = 2.7;
/** Floor and the two back walls of a lot with n by n tiles. */
export const Room = memo(function Room({ n, grid }: { n: number; grid: boolean }) {
  const back = (a: number, b: number, lo: number, hi: number) => points([a, 0, lo], [b, 0, lo], [b, 0, hi], [a, 0, hi]);
  const left = (a: number, b: number, lo: number, hi: number) => points([0, a, lo], [0, b, lo], [0, b, hi], [0, a, hi]);
  const windows = Array.from({ length: Math.floor(n / 4) }, (_, i) => 1.4 + i * 3.6);
  const lines = Array.from({ length: n + 1 }, (_, i) => { const [a, b, c, d] = [iso(i, 0), iso(i, n), iso(0, i), iso(n, i)]; return `M${a.x} ${a.y}L${b.x} ${b.y}M${c.x} ${c.y}L${d.x} ${d.y}`; }).join("");
  return (
    <g>
      <polygon points={points([-0.6, -0.6], [n + 1.4, -0.6], [n + 1.4, n + 1.4], [-0.6, n + 1.4])} style={{ fill: "#b3b9ae" }} />
      <polygon points={points([0, n], [n, n], [n, n, -0.22], [0, n, -0.22])} style={{ fill: "#8d948a" }} /><polygon points={points([n, 0], [n, n], [n, n, -0.22], [n, 0, -0.22])} style={{ fill: "#777f76" }} />
      <polygon points={points([0, 0], [n, 0], [n, n], [0, n])} style={{ fill: "#d9dcd3" }} />
      <path d={lines} fill="none" className="stroke-scene-grid" strokeWidth={1} opacity={grid ? 0.9 : 0.35} />
      <polygon points={left(0, n, 0, WALL)} style={{ fill: "#dfe6e1" }} /><polygon points={left(0, n, 0, 0.85)} style={{ fill: "#2f7f78" }} />
      <polygon points={back(0, n, 0, WALL)} style={{ fill: "#cbd5cf" }} /><polygon points={back(0, n, 0, 0.85)} style={{ fill: "#276b65" }} />
      <polygon points={left(0, n, 0.85, 0.93)} style={{ fill: "#f2b632" }} /><polygon points={back(0, n, 0.85, 0.93)} style={{ fill: "#d79f26" }} />
      {windows.map((w) => <g key={w}>
        <polygon points={left(w, w + 2, 1.2, 2.3)} style={{ fill: "#f7f8f5" }} /><polygon points={left(w + 0.1, w + 0.95, 1.27, 2.23)} style={{ fill: "#a9cfe0" }} /><polygon points={left(w + 1.05, w + 1.9, 1.27, 2.23)} style={{ fill: "#b9d9e6" }} />
        <polygon points={back(w, w + 2, 1.2, 2.3)} style={{ fill: "#eceee9" }} /><polygon points={back(w + 0.1, w + 0.95, 1.27, 2.23)} style={{ fill: "#98bfd1" }} /><polygon points={back(w + 1.05, w + 1.9, 1.27, 2.23)} style={{ fill: "#a5c9d9" }} />
      </g>)}
      <polygon points={points([0, 0, WALL], [n, 0, WALL], [n, -0.18, WALL], [-0.18, -0.18, WALL], [-0.18, n, WALL], [0, n, WALL])} style={{ fill: "#f7f8f5" }} />
    </g>
  );
});
export const WALL_PX = 110;
