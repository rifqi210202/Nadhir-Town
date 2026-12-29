import type { ReactNode } from "react";
import { depthSort, iso, points } from "@/game/iso";
import { landOf, type LandId, type Plot } from "@/game/land";
import { Area, box, can, Shape, type Part } from "./art";

export const Parts = ({ list }: { list: Part[] }) => <>{depthSort(list).map((p, i) => <Shape key={i} p={p} />)}</>;
/** Where every building was drawn, in tiles. The map moves it to the spot it got. */
const plots: Record<LandId, [x: number, y: number, w: number, d: number]> = { travel: [-8.2, -7.6, 6.6, 6], taxi: [-6.6, 0.1, 6.4, 5.7], tow: [-5, 7.8, 4.6, 4], hospital: [0, 0, 6.6, 5.8], truck: [0, 0, 6.6, 5.8] };

/** What stands there once the land is yours: the travel office with two vans, the taxi office with a phone on its roof, the shed of the tow truck, the hospital with an ambulance in front, and the warehouse of Nadh Truck. */
const buildings: Record<LandId, ReactNode> = {
  travel: <>
      <Area x={-8.2} y={-7.6} w={6.6} d={6} c="#e9edf1" /><Area x={-8.050} y={-7.450} w={6.3} d={5.7} c="#7d8894" />{[-6.9, -5.6, -4.3, -3].map((y) => <Area key={y} x={-4.1} y={y} w={2.2} d={0.08} c="#ffffff" />)}
      <Parts list={[box(-7.8, -7, 0, 2.6, 4.6, 1.6, "#fbfaf4"), box(-7.95, -7.15, 1.6, 2.9, 4.9, 0.1, "#ff9a1f"), box(-7.95, -7.15, 1.7, 2.9, 4.9, 0.24, "#12808d"), box(-5.2, -5.2, 0, 0.06, 1, 1.1, "#8fd6f5"), box(-5.2, -5.7, 1.2, 0.8, 2, 0.12, "#12808d"), ...[-6.7, -3.5].map((y) => box(-5.2, y, 0.55, 0.04, 0.8, 0.6, "#8fd6f5")), ...[-7.4, -6.6, -5.8].map((x) => box(x, -2.4, 0.55, 0.5, 0.04, 0.6, "#8fd6f5")),
        ...[-6.65, -4.05].flatMap((y) => [box(-4, y, 0.1, 1.9, 0.95, 0.24, "#12808d"), box(-4, y, 0.34, 1.9, 0.95, 0.08, "#ff9a1f"), box(-4, y, 0.42, 1.86, 0.95, 0.24, "#ffffff"), box(-3.97, y + 0.03, 0.66, 1.68, 0.89, 0.34, "#2b3742"), box(-3.97, y + 0.03, 1, 1.6, 0.89, 0.1, "#ffffff")])]} />
  </>,
  taxi: <>
      <Area x={-6.6} y={0.1} w={6.4} d={5.7} c="#e9edf1" /><Area x={-6.45} y={0.25} w={6.1} d={5.4} c="#7d8894" />{[0.9, 2.2, 3.5, 4.8].map((y) => <Area key={y} x={-2.7} y={y} w={2.1} d={0.08} c="#ffffff" />)}
      <Parts list={[box(-6.2, 0.7, 0, 2.6, 4.4, 1.7, "#eafff3"), box(-6.35, 0.55, 1.7, 2.9, 4.7, 0.24, "#12915a"), box(-3.6, 2.4, 0, 0.06, 1, 1.15, "#8fd6f5"), box(-3.6, 2.15, 1.2, 0.4, 1.5, 0.12, "#ffd23f"), ...[0.95, 1.65, 3.7, 4.4].map((y) => box(-3.6, y, 0.55, 0.04, 0.5, 0.65, "#8fd6f5")), ...[-5.8, -5, -4.2].map((x) => box(x, 5.1, 0.55, 0.5, 0.04, 0.65, "#8fd6f5")), box(-5.5, 2.3, 1.94, 0.24, 1.2, 1.7, "#26333f"), box(-5.26, 2.4, 2.1, 0.03, 1, 1.38, "#dffbe9"), box(-5.23, 2.55, 2.5, 0.03, 0.7, 0.36, "#22b573"), box(-5.23, 2.7, 2.86, 0.03, 0.4, 0.2, "#22b573"),
        ...([[1.15, "#22b573"], [2.45, "#ffc21a"], [3.75, "#22b573"]] as const).flatMap(([y, c]) => [box(-2.5, y, 0.08, 1.6, 0.8, 0.34, c), box(-2.2, y + 0.08, 0.42, 0.8, 0.64, 0.26, "#2b3742"), box(-2.2, y + 0.08, 0.68, 0.8, 0.64, 0.05, c), box(-1.88, y + 0.2, 0.73, 0.16, 0.4, 0.16, "#ffffff")])]} />
  </>,
  hospital: <>
      <Area x={0} y={0} w={6.6} d={5.8} c="#e9edf1" /><Area x={0.15} y={0.15} w={6.3} d={5.5} c="#7d8894" />{[0.8, 2.2, 3.6, 5].map((y) => <Area key={y} x={4.1} y={y} w={2.2} d={0.08} c="#ffffff" />)}
      <Parts list={[box(0.4, 0.4, 0, 2.8, 1.5, 1.7, "#fbfdff"), box(0.25, 0.25, 1.7, 3.1, 1.65, 0.2, "#e0261c"), box(0.4, 1.9, 0, 2.9, 2, 2.6, "#fbfdff"), box(0.25, 1.9, 2.6, 3.2, 2, 0.24, "#1f63c4"), box(0.4, 3.9, 0, 2.8, 1.5, 1.7, "#fbfdff"), box(0.25, 3.9, 1.7, 3.1, 1.65, 0.2, "#e0261c"),
        box(3.3, 2.35, 1.35, 0.06, 1.1, 1.1, "#1f63c4"), box(3.36, 2.78, 1.47, 0.04, 0.24, 0.86, "#ffffff"), box(3.36, 2.47, 1.78, 0.04, 0.86, 0.24, "#ffffff"), box(3.3, 2.3, 0, 0.05, 1.2, 0.95, "#8fd6f5"), box(3.3, 2.1, 1, 0.7, 1.6, 0.12, "#e0261c"),
        ...[0.6, 1.3, 4.1, 4.8].flatMap((y) => [0.35, 1.05].map((z) => box(3.2, y, z, 0.04, 0.42, 0.42, "#8fd6f5"))), ...[0.7, 1.5, 2.3].flatMap((x) => [0.35, 1.05].map((z) => box(x, 5.4, z, 0.46, 0.04, 0.42, "#8fd6f5"))), can(1.8, 2.9, 2.84, 0.72, 0.08, "#59636e"), can(1.8, 2.9, 2.92, 0.5, 0.03, "#ffd23f"),
        ...[1.05, 3.85].flatMap((y) => [box(4.2, y, 0.1, 1.9, 0.95, 0.22, "#ffffff"), box(4.2, y, 0.32, 1.9, 0.95, 0.12, "#e0261c"), box(4.2, y, 0.44, 1.86, 0.95, 0.24, "#ffffff"), box(4.23, y + 0.03, 0.68, 1.68, 0.89, 0.32, "#2b3742"), box(4.23, y + 0.03, 1, 1.6, 0.89, 0.12, "#ffffff"), box(5.35, y + 0.1, 1.12, 0.26, 0.36, 0.14, "#2f7ff0"), box(5.35, y + 0.49, 1.12, 0.26, 0.36, 0.14, "#f0382c")])]} />
  </>,
  truck: <>
      <Area x={0} y={0} w={6.6} d={5.8} c="#e9edf1" /><Area x={0.15} y={0.15} w={6.3} d={5.5} c="#7d8894" />{[0.35, 2.05, 3.75, 5.4].map((y) => <Area key={y} x={3.8} y={y} w={2.5} d={0.08} c="#ffd23f" />)}
      <Parts list={[box(0.4, 0.4, 0, 2.8, 5, 1.9, "#1a5aa8"), box(0.25, 0.25, 1.9, 3.1, 5.3, 0.26, "#ff8a1c"), ...[0.7, 2.3, 3.9].flatMap((y) => [box(3.2, y, 0, 0.05, 1.2, 1.3, "#dfe7ee"), ...[0.3, 0.6, 0.9].map((z) => box(3.25, y, z, 0.01, 1.2, 0.05, "#a9b7c2"))]), ...[0.7, 1.6, 2.5].map((x) => box(x, 5.4, 0.9, 0.5, 0.04, 0.5, "#8fd6f5")),
        box(1.6, 1.5, 2.16, 0.2, 2.8, 0.9, "#ffffff"), box(1.8, 1.7, 2.32, 0.03, 2.4, 0.24, "#ff8a1c"), box(1.8, 1.7, 2.62, 0.03, 2.4, 0.28, "#0b3a73"),
        box(3.9, 0.72, 0.1, 2.4, 0.95, 0.22, "#2b3034"), box(3.9, 0.72, 0.32, 1.6, 0.95, 1.1, "#ffffff"), box(3.9, 1.67, 0.5, 1.6, 0.02, 0.3, "#ff8a1c"), box(5.55, 0.72, 0.2, 0.85, 0.95, 0.5, "#e8402c"), box(5.55, 0.75, 0.7, 0.72, 0.89, 0.42, "#2b3742"), box(5.55, 0.72, 1.12, 0.72, 0.95, 0.12, "#e8402c"),
        box(3.9, 2.42, 0.1, 2.4, 0.95, 0.22, "#2b3034"), box(3.9, 2.42, 0.32, 1.6, 0.95, 0.34, "#2467b8"), ...[0, 1, 2].flatMap((i) => [0, 1].map((k) => box(3.98 + i * 0.5, 2.5 + k * 0.42, 0.66, 0.42, 0.36, 0.2, ["#ff8a1c", "#58b947", "#e8402c"][(i + k) % 3]))), box(5.55, 2.42, 0.2, 0.85, 0.95, 0.5, "#2467b8"), box(5.55, 2.45, 0.7, 0.72, 0.89, 0.42, "#2b3742"), box(5.55, 2.42, 1.12, 0.72, 0.95, 0.12, "#2467b8"),
        box(3.9, 4.12, 0.1, 2.4, 0.95, 0.22, "#2b3034"), box(3.9, 4.12, 0.32, 1.6, 0.95, 1.05, "#ffc92e"), box(3.82, 4.05, 1.37, 1.72, 1.1, 0.14, "#e8301f"), box(5.55, 4.12, 0.2, 0.85, 0.95, 0.5, "#ffffff"), box(5.55, 4.15, 0.7, 0.72, 0.89, 0.42, "#2b3742"), box(5.55, 4.12, 1.12, 0.72, 0.95, 0.12, "#ffffff")]} />
  </>,
  tow: <>
      <Area x={-5} y={7.8} w={4.6} d={4} c="#8b97a3" /><Area x={-4.85} y={7.95} w={4.3} d={3.7} c="#a3afba" />
      <Parts list={[box(-4.6, 8.1, 0, 2.6, 1.3, 1.4, "#ffc823"), box(-4.75, 7.95, 1.4, 2.9, 1.6, 0.2, "#c8431a"), box(-4.3, 9.4, 0, 1.4, 0.05, 1.05, "#e6edf3"), box(-3.9, 10.3, 0.12, 2, 0.8, 0.28, "#59636e"), box(-2.4, 10.3, 0.12, 0.9, 0.8, 0.85, "#e8402c"), box(-2.2, 10.35, 0.6, 0.74, 0.72, 0.3, "#c4ecff"), ...Array.from({ length: 5 }, (_, i) => box(-3.1 - i * 0.2, 10.62, 0.4 + i * 0.17, 0.22, 0.16, 0.18, "#26333f")), can(-1, 8.4, 0, 0.32, 0.16, "#3d4852"), can(-1, 8.4, 0.16, 0.32, 0.16, "#3d4852"), can(-1, 8.4, 0.32, 0.32, 0.16, "#3d4852")]} />
  </>,
};
const Building = ({ id }: { id: LandId }) => <g data-building={id}>{buildings[id]}</g>;

/** The places in town where a business can end up: the middle in tiles, and how much room there is. The first three are where the businesses stood before land was sold. */
const spots: { at: [number, number]; w: number; d: number }[] = [{ at: [-3.4, 2.75], w: 6.6, d: 5.8 }, { at: [-4.9, -4.6], w: 6.6, d: 6 }, { at: [-3.6, 10.2], w: 6.4, d: 4.8 }, { at: [2.9, -10.6], w: 6, d: 6 }, { at: [-10.6, 2.75], w: 6, d: 5.8 }, { at: [25, 25.4], w: 6.4, d: 5.8 }];
/** This one lies in front of everything else, so it is drawn last. */
export const FRONT = 5;
const fit = (id: LandId, spot: number) => Math.min(1, spots[spot].w / plots[id][2], spots[spot].d / plots[id][3]);
const high: Record<LandId, number> = { taxi: 2.7, travel: 1.7, tow: 1.9, hospital: 3.4, truck: 3.1 };
/** Where the pin of a business floats. */
export const pinAt = (p: Plot): [number, number, number] => [...spots[p.spot].at, high[p.id] * fit(p.id, p.spot)];

/** What the builders have done so far, in three steps: the floor, half a wall, and the walls with a scaffold. A crane helps. */
function Site({ id, step }: { id: LandId; step: number }) {
  const [x, y, w, d] = plots[id], a = x + 0.7, b = y + 0.9, W = w * 0.5, D = d - 1.8, h = [0, 0.75, 1.5][step], brick = "#d98a5b", pole = "#f2b632", mast = [x + w - 1.3, y + 0.7], stakes = [[x + 0.2, y + d - 0.2], [x + w / 2, y + d - 0.2], [x + w - 0.2, y + d - 0.2], [x + w - 0.2, y + d / 2], [x + w - 0.2, y + 0.2]];
  const rope = (p: number[], q: number[]) => <polyline key={`${p}${q}`} points={points([p[0], p[1], 0.42], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0.32], [q[0], q[1], 0.42])} fill="none" stroke="#e8402c" strokeWidth="2.5" />;
  return (
    <g data-site={id} data-step={step}><Area x={x} y={y} w={w} d={d} c="#b98d57" /><Area x={x + 0.15} y={y + 0.15} w={w - 0.3} d={d - 0.3} c="#d2a870" />
      <Parts list={[box(a - 0.2, b - 0.2, 0, W + 0.4, D + 0.4, 0.14, "#c3ccd4"),
        ...(h ? [box(a, b, 0.14, W, 0.2, h, brick), box(a, b + 0.2, 0.14, 0.2, D - 0.4, h, brick), box(a, b + D - 0.2, 0.14, W, 0.2, h, brick), box(a + W - 0.2, b + 0.2, 0.14, 0.2, (D - 1.4) / 2, h, brick), box(a + W - 0.2, b + 0.2 + (D - 1.4) / 2 + 1, 0.14, 0.2, (D - 1.4) / 2, h, brick)] : [0, 1, 2].flatMap((i) => [0, 1, 2].map((k) => can(a + 0.2 + (i * (W - 0.4)) / 2, b + 0.2 + (k * (D - 0.4)) / 2, 0.14, 0.05, 0.7, "#8a5a30")))),
        ...(step === 2 ? [0, 1, 2].map((i) => box(a + 0.1 + (i * (W - 0.3)) / 2, b + D + 0.32, 0, 0.1, 0.1, 2, pole)) : []), ...(step === 2 ? [box(a, b + D + 0.02, 0.85, W, 0.28, 0.08, "#a8693a")] : []),
        ...Array.from({ length: 9 }, (_, i) => box(mast[0], mast[1], i * 0.42, 0.26, 0.26, 0.42, i % 2 ? "#26333f" : "#ffc823")), box(mast[0] - 3, mast[1] + 0.05, 3.78, 4, 0.16, 0.16, "#ffc823"), box(mast[0] + 0.7, mast[1], 3.4, 0.36, 0.26, 0.38, "#59636e"),
        box(x + w - 1.7, y + d - 1.6, 0, 1, 0.7, 0.22, "#c9573f"), box(x + w - 1.6, y + d - 1.5, 0.22, 0.8, 0.5, 0.2, "#d98a5b"), can(x + w - 1.2, y + d / 2 + 0.1, 0, 0.42, 0.34, "#e8dab4", 0.2), ...stakes.map(([p, q]) => box(p - 0.06, q - 0.06, 0, 0.12, 0.12, 0.5, "#fff6dd"))]} />
      {(() => { const q = iso(mast[0] - 2.4, mast[1] + 0.13, 3.78), z = iso(mast[0] - 2.4, mast[1] + 0.13, 2.6); return <g><line x1={q.x} y1={q.y} x2={z.x} y2={z.y} stroke="#26333f" strokeWidth="1.6" /><rect x={z.x - 7} y={z.y} width="14" height="7" rx="1.5" fill="#c9573f" /></g>; })()}
      {stakes.slice(1).map((q, i) => rope(stakes[i], q))}
    </g>
  );
}

/** Your business on the spot it got: the finished building, or the site as far as it is. Smaller where there is less room. */
export function OnSpot({ id, spot, step }: { id: LandId; spot: number; /** 3 is done. */ step: number }) {
  const [x, y, w, d] = plots[id], k = fit(id, spot), to = iso(...spots[spot].at), from = iso(x + w / 2, y + d / 2);
  return <g data-spot={spot} transform={`translate(${to.x - k * from.x} ${to.y - k * from.y}) scale(${k})`}>{step > 2 ? <Building id={id} /> : <Site id={id} step={step} />}</g>;
}

/** One plot by itself, for the shop and for the window that shows how far the builders are. */
export function LandPicture({ id, step = 3, className }: { id: LandId; step?: number; className?: string }) {
  const [x, y, w, d] = plots[id], l = iso(x, y + d, 0).x, r = iso(x + w, y, 0).x, b = iso(x + w, y + d, 0).y, top = iso(x, y, 3.6).y, pad = 14;
  return <svg role="img" aria-label={landOf(id).name[0]} viewBox={`${l - pad} ${top - pad} ${r - l + pad * 2} ${b - top + pad * 2}`} className={className}>{step > 2 ? <Building id={id} /> : <Site id={id} step={step} />}</svg>;
}
