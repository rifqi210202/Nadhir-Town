// The drive-in at night: a big screen, lanes of cars in front of it, the snack stand on the right and the projector at the back.
import clsx from "clsx";
import { memo, type CSSProperties, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { CarSprite } from "@/components/ui/car-sprite";
import type { Look } from "@/game/catalog";
import { CINEMA, spotAt, type Guest, type SnackId } from "@/game/cinema";
import { depthSort, iso, points, RISE, SPRITE, TILE } from "@/game/iso";
import { Area, box, can, Shape, type Part } from "./art";
import { FilmStage, SnackArt } from "./film-art";

/** One spot is LANE wide and ROW deep. The cars face the screen, which stands behind the first row. */
const LANE = 2.5, ROW = 3.45, TOP = 1.1, WALL = -1.7;
const sizeOf = (cols: number, big: number) => { const W = cols * LANE, w = 6.7 + big * 0.35 + (cols - CINEMA.cols) * 1.1; return { W, D: TOP + ROW * CINEMA.rows, w, h: w * 0.565, x: (W - w) / 2, z: 1.15 }; };
const viewOf = (cols: number) => { const { W, D } = sizeOf(cols, 0), tall = sizeOf(cols, 4), l = iso(-0.7, D).x - 14, r = iso(W + 3, 1).x, t = iso(tall.x, WALL, tall.z + tall.h).y - 14, b = iso(W, D + 0.6).y + 14; return { x: l, y: t, w: r - l, h: b - t }; };
const Parts = ({ list }: { list: Part[] }) => <>{depthSort(list).map((p, i) => <Shape key={i} p={p} />)}</>;

/** A house of the town at night, with lit windows on both sides. */
function House({ x, y, h, c, i }: { x: number; y: number; h: number; c: string; i: number }) {
  const w = 2.6, lit = (n: number) => ((n * 7 + i * 5) % 4 ? "#ffe08a" : "#2c3c66"), floors = Array.from({ length: Math.floor(h / 1.05) }, (_, k) => 0.45 + k * 1.05);
  return <g><Shape p={box(x, y, 0, w, w, h, c)} /><Shape p={box(x - 0.1, y - 0.1, h, w + 0.2, w + 0.2, 0.18, "#5f77b8")} />{floors.flatMap((z, k) => [0.35, 1.5].flatMap((d, m) => [<polygon key={`a${k}${m}`} points={points([x + d, y + w, z], [x + d + 0.7, y + w, z], [x + d + 0.7, y + w, z + 0.55], [x + d, y + w, z + 0.55])} fill={lit(k * 2 + m)} />, <polygon key={`b${k}${m}`} points={points([x + w, y + d, z], [x + w, y + d + 0.7, z], [x + w, y + d + 0.7, z + 0.55], [x + w, y + d, z + 0.55])} fill={lit(k * 2 + m + 3)} opacity={0.9} />]))}</g>;
}
const Yard = memo(function Yard({ cols, big, stand }: { cols: number; big: number; stand: number }) {
  const { W, D, w, h, x, z } = sizeOf(cols, big), R = 26, S = W + 0.7, colors = ["#ffd23f", "#ff6f91", "#7df0ff", "#9ff07a"], posts = [[-0.45, 0.4], [-0.45, D / 2], [-0.45, D + 0.2]], rope = posts.slice(1).flatMap(([px, py], i) => { const from = posts[i]; return Array.from({ length: 9 }, (_, k) => { const s = (k + 0.5) / 9; return { x: from[0] + (px - from[0]) * s, y: from[1] + (py - from[1]) * s, z: 2 - 0.55 * Math.sin(Math.PI * s), c: colors[(k + i) % 4] }; }); });
  return <>
    <Area x={-R} y={-R} w={70} d={70} c="#1c5a4a" /><Area x={-6.3} y={-R} w={1.7} d={70} c="#46536f" />{Array.from({ length: 24 }, (_, i) => <Area key={i} x={-5.5} y={-16 + i * 1.6} w={0.1} d={0.8} c="#ffd23f" />)}
    {([[-10.4, -9, 4.4, "#3a4f8f"], [-13.4, -5, 5.6, "#5a4a94"], [-10.2, -5.2, 3.4, "#7a4f8c"], [-13.6, -1.2, 4.4, "#3a6a94"], [-10.3, -1.4, 2.5, "#4a5fa8"], [-13.4, 2.6, 3.4, "#7a4f8c"], [-10.4, 2.4, 3.2, "#36708c"], [-3.6, -8.6, 3.2, "#7a4f8c"], [-3.8, -5, 2.2, "#3f6a9c"], [0.2, -7.6, 2.3, "#5a4a94"]] as const).map(([a, b, tall, c], i) => <House key={i} x={a} y={b} h={tall} c={c} i={i} />)}<Area x={-0.9} y={WALL - 0.9} w={W + 4.1} d={D + 3.2} c="#2b6b46" /><Area x={-0.35} y={TOP - 1.4} w={W + 0.7} d={D + 0.75} c="#6b7690" /><Area x={-0.2} y={TOP - 1.250} w={W + 0.4} d={D + 0.45} c="#3c465e" />
    {Array.from({ length: CINEMA.rows }, (_, r) => <g key={r}>{Array.from({ length: cols + 1 }, (_, c) => <Area key={c} x={c * LANE - 0.05} y={TOP + r * ROW + 0.15} w={0.1} d={ROW - 0.6} c="#e8eefc" />)}<Area x={0} y={TOP + r * ROW + 0.1} w={W} d={0.1} c="#e8eefc" /></g>)}
    {[[-3.1, 0.4], [-2.6, 5], [-3.2, 8.4], [-2.7, 12], [S + 4, -1.6], [W - 0.5, -4.2]].map(([a, b]) => { const p = iso(a, b); return <g key={`${a}${b}`} transform={`translate(${p.x} ${p.y})`}><path d="M-5 0V-28H5V0Z" fill="#4a3426" /><circle cx={-13} cy={-40} r={18} fill="#17503a" /><circle cx={13} cy={-39} r={19} fill="#11432f" /><circle cy={-58} r={21} fill="#1f6547" /></g>; })}
    <Parts list={[...[0.12, 0.5, 0.88].map((k) => box(x + w * k - 0.12, WALL - 0.45, 0, 0.24, 0.3, z + h * 0.6, "#4d5d7a")), box(x - 0.2, WALL - 0.2, z - 0.2, w + 0.4, 0.18, h + 0.4, "#ffc823")]} />
    <polygon points={points([x, WALL, z], [x + w, WALL, z], [x + w, WALL, z + h], [x, WALL, z + h])} fill="#0b1226" />
    {/* The stand: a striped roof, a counter with light behind it, and more on the counter when it was built up. */}
    <Parts list={[box(S, 3, 0, 1.9, 2.8, 1.75, "#e8402c"), box(S - 0.03, 3.25, 0.75, 0.03, 2.3, 0.75, "#ffe9a8"), box(S + 0.2, 5.8, 0.75, 1.5, 0.03, 0.75, "#ffe9a8"), box(S + 0.1, 5.8, 0.6, 1.7, 0.3, 0.12, "#d9974f"), ...Array.from({ length: 6 }, (_, i) => box(S - 0.15 + i * 0.367, 2.9, 1.75, 0.367, 3.35, 0.16, i % 2 ? "#ffffff" : "#e8402c")),
      can(S + 0.95, 4.2, 1.91, 0.42, 0.62, "#ffffff", 1.35), can(S + 0.95, 4.2, 2.53, 0.62, 0.3, "#fff1b0", 0.7), can(S + 0.95, 4.2, 2.83, 0.4, 0.18, "#ffe48a", 0.5), ...(stand > 0 ? [box(S + 0.25, 7, 0, 0.95, 0.7, 0.55, "#7a4a28"), box(S + 0.2, 6.95, 0.55, 1.050, 0.8, 0.1, "#2b3742"), box(S + 0.3, 7.1, 0.65, 0.8, 0.1, 0.08, "#ff8a1f"), box(S + 0.3, 7.4, 0.65, 0.8, 0.1, 0.08, "#ff8a1f")] : []), ...(stand > 1 ? [box(S + 0.2, 8.5, 0, 1.1, 0.8, 0.75, "#8fdcc0"), can(S + 0.75, 8.9, 0.75, 0.05, 0.9, "#ffffff"), can(S + 0.75, 8.9, 1.6, 0.85, 0.32, "#ff9ec4", 0.1)] : [])]} />
    {posts.map(([a, b]) => <Shape key={b} p={can(a, b, 0, 0.07, 2, "#8a97b5")} />)}{rope.map((p, i) => { const q = iso(p.x, p.y, p.z); return <g key={i}><circle cx={q.x} cy={q.y} r={7} fill={p.c} opacity={0.25} /><circle cx={q.x} cy={q.y} r={3.2} fill={p.c} /></g>; })}
  </>;
});
/** What is on the screen, put on the wall with a matrix. The stage is 320 by 180. */
function Screen({ cols, big, film, state }: { cols: number; big: number; film: string; state: "still" | "on" | "off" }) {
  const { w, h, x, z } = sizeOf(cols, big), at = iso(x, WALL, z + h), k = w / 320;
  return <g transform={`matrix(${k * TILE} ${(k * TILE) / 2} 0 ${(h * RISE) / 180} ${at.x} ${at.y})`}><clipPath id="cinema-screen"><path d="M0 0h320v180H0Z" /></clipPath><g clipPath="url(#cinema-screen)">
    {state === "off" ? <><path d="M0 0h320v180H0Z" fill="#101a38" /><path d="M0 0h320v180H0Z" fill="#fff" opacity=".05" /></> : <FilmStage id={film} moving={state === "on"} />}<path d="M0 0h130L40 180H0Z" fill="#fff" opacity=".07" /></g></g>;
}

/** The board with the name, on two posts on top of the screen. */
function Marquee({ cols, big, name }: { cols: number; big: number; name: string }) {
  const { w, h, x, z } = sizeOf(cols, big), W = 320, H = 34, at = iso(x + w * 0.09, WALL, z + h + 1), k = (w * 0.82) / W, size = Math.min(26, (W - 26) / (Math.max(4, [...name].length) * 0.58));
  return <g data-sign="cinema" transform={`matrix(${k * TILE} ${(k * TILE) / 2} 0 ${(0.95 * RISE) / H} ${at.x} ${at.y})`}><path d={`M40 ${H}V${H + 6}M280 ${H}V${H + 6}`} stroke="#4d5d7a" strokeWidth={6} /><rect width={W} height={H} rx={4} fill="#ffc823" /><rect x={4} y={4} width={W - 8} height={H - 8} rx={2} fill="#7a1530" /><text x={W / 2} y={H / 2 + size * 0.36} textAnchor="middle" fontSize={size} fill="#fff3c4" style={{ fontFamily: '"Lilita One", sans-serif' }}>{name}</text></g>;
}

export type Lit = "still" | "on" | "off";
/** `at` says where every guest stands. The parent draws its own buttons over it with `over`. */
export function CinemaLot({ name, cols, big, stand, film, lit, guests = [], at = [], picked, over, helper, className }: { /** The name of the drive-in, on a board over the screen. */ name?: string; cols: number; big: number; stand: number; film: string; lit: Lit; guests?: Guest[]; at?: (number | null)[]; picked?: number | null; over?: ReactNode; /** You, next to the stand, with what is in your hand. */ helper?: { look: Look; item: SnackId | null }; className?: string }) {
  const v = viewOf(cols), { W, D, w, h, x, z } = sizeOf(cols, big), booth = iso(W / 2 + 1.4, D + 0.25, 0.9), cars = guests.map((g, i) => ({ g, i, spot: at[i] ?? null })).filter((c) => c.spot !== null).sort((a, b) => { const p = spotAt(cols, a.spot!), q = spotAt(cols, b.spot!); return p.col + p.row * 1.4 - q.col - q.row * 1.4; });
  const beam = [iso(x, WALL, z + h), iso(x + w, WALL, z + h), iso(x + w, WALL, z), iso(x, WALL, z)].map((p) => `${p.x},${p.y}`);
  return (
    <div data-lit={lit} className={clsx("relative overflow-hidden rounded-md border-3 border-hud bg-linear-to-b from-[#0b1640] to-[#274a86]", className)} style={{ aspectRatio: `${v.w} / ${v.h}` }}>
      <svg aria-hidden viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`} className="absolute inset-0 size-full"><Yard cols={cols} big={big} stand={stand} /><Screen cols={cols} big={big} film={film} state={lit} />{name && <Marquee cols={cols} big={big} name={name} />}
        {lit === "on" && <polygon points={points([x - 0.6, WALL + 0.2, 0], [x + w + 0.6, WALL + 0.2, 0], [W, TOP + ROW * 1.4, 0], [0, TOP + ROW * 1.4, 0])} fill="#bcd8ff" opacity={0.16} className="film-twinkle motion-safe:animate-pulse" />}</svg>
      {cars.map(({ g, i, spot }) => { const { col, row } = spotAt(cols, spot!), p = iso((col + 0.5) * LANE, TOP + (row + 0.5) * ROW - 0.05); return (
        <div key={g.p.id} data-parked={spot} className={clsx("pointer-events-none absolute transition-[filter] duration-300", picked === i && "brightness-125 drop-shadow-[0_0_6px_#ffc823]", lit === "on" && picked !== i && "brightness-[.82]")} style={{ width: `${((SPRITE.w * 1.02) / v.w) * 100}%`, left: `${((p.x - v.x) / v.w) * 100}%`, top: `${((p.y - v.y) / v.h) * 100}%`, transform: `translate(-50%, -${(SPRITE.ground * 100) / 0.875}%)` }}><CarSprite small model={g.p.car.model} paint={g.p.car.paint} rim={g.p.car.rim} fit={g.p.car.fit} view="rear" /></div>); })}
      {lit === "on" && <svg aria-hidden viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`} className="pointer-events-none absolute inset-0 size-full mix-blend-screen">{[[0, 1], [1, 2], [2, 3], [3, 0]].map(([a, b]) => <polygon key={a} points={`${booth.x},${booth.y} ${beam[a]} ${beam[b]}`} fill="#9fc4ff" opacity={0.055} />)}</svg>}
      {helper && (() => { const p = iso(W + 3.7, 6.4); return <div aria-hidden className="pointer-events-none absolute w-[9%]" style={{ left: `${((p.x - v.x) / v.w) * 100}%`, top: `${((p.y - v.y) / v.h) * 100}%`, transform: "translate(-50%, -94%)" }}><Avatar look={helper.look} className="w-full" />{helper.item && <span key={helper.item} className="anim-pop absolute -top-[14%] -left-[30%] w-[75%] rounded-pill border-2 border-hud bg-surface p-[8%]"><SnackArt id={helper.item} className="w-full" /></span>}</div>; })()}
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_60%_55%,transparent_45%,rgb(8_16_48/.5))]" />
      {over}
    </div>
  );
}
/** The place of a spot over the picture: a box as big as the spot, cut to its shape. */
export function spotStyle(cols: number, spot: number): CSSProperties {
  const v = viewOf(cols), { col, row } = spotAt(cols, spot), x0 = col * LANE, y0 = TOP + row * ROW, z = 0.35, c = [iso(x0, y0, z), iso(x0 + LANE, y0, z), iso(x0 + LANE, y0 + ROW, z), iso(x0, y0 + ROW, z)], l = c[3].x, r = c[1].x, t = c[0].y, b = c[2].y;
  return { left: `${((l - v.x) / v.w) * 100}%`, top: `${((t - v.y) / v.h) * 100}%`, width: `${((r - l) / v.w) * 100}%`, height: `${((b - t) / v.h) * 100}%`, clipPath: `polygon(${c.map((p) => `${((p.x - l) / (r - l)) * 100}% ${((p.y - t) / (b - t)) * 100}%`).join(", ")})` };
}
/** A point above the roof of the car in a spot. */
export function roofStyle(cols: number, spot: number, up = 1.75): CSSProperties { const v = viewOf(cols), { col, row } = spotAt(cols, spot), p = iso((col + 0.5) * LANE, TOP + (row + 0.5) * ROW, up); return { left: `${((p.x - v.x) / v.w) * 100}%`, top: `${((p.y - v.y) / v.h) * 100}%` }; }
