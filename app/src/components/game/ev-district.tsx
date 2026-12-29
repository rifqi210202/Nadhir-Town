import { Fragment } from "react";
import { brands } from "@/game/ev";
import { depthSort } from "@/game/iso";
import { spkluParts } from "./spklu-art";
import { Area, box as B, can as C, Shape, Tree, type Part } from "./art";

const W = "#f7fafc", G = "#8fd6f5", K = "#2b3742", GOLD = "#e2b64a", GREY = "#c9d2da", WOOD = "#9a6236";
/** A hall with a glass front to both streets and a flat roof that sticks out. */
const hall = (x: number, y: number, w: number, d: number, h: number, wall: string, roof: string, z = 0): Part[] => [B(x, y, z, w, d, h, wall), B(x + 0.12, y + d, z + 0.08, w - 0.24, 0.05, h - 0.2, G), B(x + w, y + 0.15, z + 0.15, 0.05, d - 0.3, h - 0.32, G), B(x - 0.08, y - 0.08, z + h, w + 0.18, d + 0.18, 0.14, roof)];
/** The same steps again and again, each on top of the last. */
const pile = (n: number, f: (i: number) => Part) => Array.from({ length: n }, (_, i) => f(i));

/** The building of every brand, each one different, around the middle of its plot. `c` is the color of the brand. */
const buildings: Record<string, (c: string) => Part[]> = {
  byd: (c) => [...hall(-1.4, -1.2, 2.7, 2.4, 0.7, W, c), B(-1.2, -1, 0.84, 1, 1, 1, G), B(-1.27, -1.07, 1.84, 1.14, 1.14, 0.13, c)],                                     // a glass tower on a hall
  denza: (c) => [C(0, 0, 0, 1.05, 0.75, G), C(0, 0, 0.75, 1.15, 0.18, c), C(0, 0, 0.93, 0.62, 0.45, W, 0.15)],                                                       // a rotunda
  seres: (c) => [...hall(-1.4, -1.4, 1.2, 2.7, 1.35, W, c), ...hall(0, -0.5, 1.3, 1.8, 0.6, GREY, c)],                                                               // a high wing and a low one
  wuling: (c) => [["#ffc23d", -1.35, -1.35, 0.8], ["#7cc84a", 0.1, -1.35, 1.15], [c, -1.35, 0.1, 0.55], ["#35a5e0", 0.1, 0.1, 0.8]].flatMap(([p, x, y, h]) => [B(x as number, y as number, 0, 1.2, 1.2, h as number, p as string), B((x as number) + 0.2, (y as number) + 1.2, 0.1, 0.8, 0.04, (h as number) - 0.25, W)]),   // four little cubes
  hyundai: (c) => pile(4, (i) => B(-1.4, -1.2, i * 0.36, 2.8 - i * 0.66, 2.4, 0.36, i % 2 ? c : G)),                                                                    // terraces, like stairs
  aion: (c) => pile(6, (i) => B(-1.35 + i * 0.21, -1.35 + i * 0.21, i * 0.28, 2.7 - i * 0.42, 2.7 - i * 0.42, 0.28, i % 2 ? c : G)),                                   // a pyramid
  vinfast: (c) => [B(-1.4, -0.6, 0, 1, 1.2, 1.7, G), B(-1.45, -0.65, 1.7, 1.1, 1.3, 0.12, c), B(0.4, -0.6, 0, 1, 1.2, 1.35, G), B(0.35, -0.65, 1.35, 1.1, 1.3, 0.12, c), B(-0.4, -0.3, 0.7, 0.8, 0.6, 0.28, W)],   // two towers and a bridge
  xpeng: (c) => [B(-0.5, -0.5, 0, 1, 1, 1.3, G), B(-0.56, -0.56, 1.3, 1.12, 1.12, 0.14, c), B(-1.4, -0.5, 0, 0.88, 1, 0.65, W), B(0.52, -0.5, 0, 0.88, 1, 0.65, W), B(-0.5, -1.4, 0, 1, 0.88, 0.65, W), B(-0.5, 0.52, 0, 1, 0.88, 0.65, W), B(-1.4, -0.5, 0.65, 0.82, 1, 0.1, c), B(0.58, -0.5, 0.65, 0.82, 1, 0.1, c), B(-0.5, -1.4, 0.65, 1, 0.82, 0.1, c), B(-0.5, 0.58, 0.65, 1, 0.82, 0.1, c)],   // a cross
  leapmotor: (c) => [...hall(-1.4, -1.4, 2.8, 1, 0.95, W, c), ...hall(-1.4, -0.2, 1, 1.5, 0.95, W, c), C(0.5, 0.6, 0, 0.4, 0.12, "#58b8e8")],                             // around a yard with a pond
  zeekr: (c) => [B(-1.3, -0.9, 0, 2.6, 1.7, 0.4, G), B(-1.4, -1, 0.4, 2.8, 1.9, 0.55, K), B(-1.4, -1, 0.95, 2.8, 1.9, 0.08, GOLD), B(-0.9, -0.7, 1.03, 1.8, 1.3, 0.4, K), B(-0.9, -0.7, 1.43, 1.8, 1.3, 0.06, c)],   // black and gold
  neta: (c) => [C(0, 0, 0, 1.12, 0.4, W), C(0, 0, 0.4, 1.12, 0.35, c, 0.86), C(0, 0, 0.75, 0.96, 0.3, c, 0.7), C(0, 0, 1.05, 0.67, 0.18, c, 0.3)],                       // a dome
  smart: (c) => [...pile(8, (i) => (i % 2 ? B(-0.75, -0.75, i * 0.26, 1.5, 1.5, 0.08, c) : B(-0.65, -0.65, i * 0.26 - (i ? 0.18 : 0), 1.3, 1.3, i ? 0.44 : 0.26, G))), B(0.85, -0.5, 0, 0.6, 1.2, 0.5, W)],   // a vending machine for cars
  icaur: (c) => [B(-1.4, -1.2, 0, 2.8, 0.85, 0.55, c), B(-1.4, 0.1, 0, 2.8, 0.85, 0.55, "#ff8a3c"), B(-1.1, -1.2, 0.55, 0.85, 2.15, 0.55, "#7cc84a"), B(0.2, -1.2, 0.55, 0.85, 2.15, 0.55, W), B(-1.1, -0.7, 1.1, 2.15, 0.85, 0.5, K)],   // stacked containers
  lepas: (c) => [...[-1.3, 1.15].flatMap((x) => [-1.3, 1.15].map((y) => B(x, y, 0, 0.15, 0.15, 1, K))), B(-0.8, -0.8, 0, 1.6, 1.6, 0.85, G), B(-1.45, -1.45, 1, 2.9, 2.9, 0.16, c)],   // one big roof on four posts
  aletra: (c) => [B(-1.2, -1.2, 0, 2.4, 2.4, 0.5, "#f3e3c3"), B(-1.1, 1.2, 0.05, 2.2, 0.04, 0.4, WOOD), ...pile(2, (i) => B(-1.45 + i * 0.25, -1.45 + i * 0.25, 0.5 + i * 0.14, 2.9 - i * 0.5, 2.9 - i * 0.5, 0.14, c)), ...pile(4, (i) => B(-0.75 + i * 0.12, -0.75 + i * 0.12, 0.78 + i * 0.18, 1.5 - i * 0.24, 1.5 - i * 0.24, 0.18, i % 2 ? c : WOOD))],   // a joglo
  polytron: (c) => [B(-1.4, -0.4, 0, 2.8, 0.7, 1.75, K), B(-1.25, 0.3, 0.45, 2.5, 0.05, 1.15, c), B(-0.4, 0.35, 0.7, 0.9, 0.03, 0.6, W), B(-1.2, 0.5, 0, 2.4, 0.8, 0.28, GREY)],   // a giant screen
  mab: (c) => [...hall(-1.4, -1.4, 2.8, 1.3, 1, W, c), B(-1.2, 0.35, 0.12, 2.3, 0.75, 0.75, c), B(-1.1, 1.1, 0.5, 2.1, 0.03, 0.25, K), B(1.1, 0.45, 0.45, 0.03, 0.55, 0.3, K), B(-0.9, 1.0, 0, 0.3, 0.12, 0.12, K), B(0.6, 1.0, 0, 0.3, 0.12, 0.12, K)],   // a depot with a bus
  kia: (c) => pile(6, (i) => C(0, 0, i * 0.26, i % 2 ? 1.12 - i * 0.1 : 0.98 - i * 0.1, 0.26, i % 2 ? c : W)),                                                           // rings, one above the other
  chery: (c) => [...hall(-1.3, -1.1, 2.6, 2.2, 0.75, W, "#58b04a"), C(-0.45, 0, 0.89, 0.42, 0.55, c, 0.75), C(0.55, 0, 0.89, 0.42, 0.55, c, 0.75)],                       // two cherries on the roof
  jaecoo: (c) => [...pile(7, (i) => B(-1.4 + i * 0.2, -1.1, i * 0.24, 2.8 - i * 0.4, 2.2, 0.24, i ? c : WOOD)), B(-0.45, 1.1, 0, 0.9, 0.05, 0.85, G)],                    // a mountain hut with a steep roof
  mg: (c) => [C(0.35, 0.25, 0, 0.95, 0.6, W), C(0.35, 0.25, 0.6, 1.02, 0.14, c), B(-1.4, -1.4, 0, 0.7, 0.7, 1.75, "#d9b27a"), B(-1.3, -0.7, 1.2, 0.5, 0.04, 0.4, W), B(-1.46, -1.46, 1.75, 0.82, 0.82, 0.16, c), C(-1.05, -1.05, 1.91, 0.32, 0.45, K, 0.05)],   // a clock tower
  geely: (c) => [0, 1, 2].flatMap((i) => [0, 1].flatMap((j) => [B(-1.4 + i * 0.95, -0.95 + j * 0.95, 0, 0.9, 0.9, 0.62, (i + j) % 2 ? G : W), ...((i + j) % 2 ? [] : [B(-1.4 + i * 0.95, -0.95 + j * 0.95, 0.62, 0.9, 0.9, 0.62, c)])])),   // a chessboard
  changan: (c) => [0, 1, 2].flatMap((i) => [B(-1.05 + i * 0.22, -1.05 + i * 0.22, i * 0.62, 2.1 - i * 0.44, 2.1 - i * 0.44, 0.45, i ? "#fff1d0" : G), B(-1.35 + i * 0.22, -1.35 + i * 0.22, i * 0.62 + 0.45, 2.7 - i * 0.44, 2.7 - i * 0.44, 0.17, c)]),   // a pagoda
  baic: (c) => [B(-0.85, -0.85, 0, 1.7, 1.7, 0.8, "#d8c19a"), B(-0.4, 0.85, 0, 0.8, 0.05, 0.55, K), ...[-1.4, 0.87].flatMap((x) => [-1.4, 0.87].flatMap((y) => [B(x, y, 0, 0.53, 0.53, 1.15, "#c9ae82"), B(x - 0.04, y - 0.04, 1.15, 0.61, 0.61, 0.16, c)]))],   // a fort
  citroen: (c) => [B(-1.4, -1.2, 0, 2.8, 1.7, 1.15, "#fff1d0"), B(-1.45, -1.25, 1.15, 2.9, 1.8, 0.12, "#5b6b8c"), B(-1.2, 0.5, 0.05, 2.4, 0.04, 0.5, G), ...pile(7, (i) => B(-1.4 + i * 0.4, 0.55, 0.62, 0.4, 0.55, 0.08, i % 2 ? W : c)), C(-0.8, 1.35, 0, 0.14, 0.25, W), C(0.7, 1.35, 0, 0.14, 0.25, W)],   // a corner cafe with an awning
  nissan: (c) => [...hall(-1.2, -1.4, 2.4, 1.5, 0.8, W, K), B(-1.2, 0.9, 0, 0.2, 0.2, 1.15, c), B(1, 0.9, 0, 0.2, 0.2, 1.15, c), B(-1, 0.92, 0.8, 2, 0.14, 0.14, c), B(-1.45, 0.85, 1.15, 2.9, 0.3, 0.16, c)],   // behind a gate
  suzuki: (c) => [[-1.4, 0.65, c], [-0.45, 0.95, "#ffc23d"], [0.5, 1.25, W]].flatMap(([x, h, p]) => [B(x as number, -1, 0, 0.9, 2, h as number, p as string), B((x as number) + 0.1, 1, 0, 0.7, 0.04, 0.5, GREY), B(x as number, -1, h as number, 0.9, 2.04, 0.1, K)]),   // three garages, small, medium and large
  mazda: (c) => [C(-0.5, 0, 0, 0.85, 1.15, G), C(-0.5, 0, 1.15, 0.92, 0.14, c), ...hall(0.42, -1.2, 0.95, 2.4, 0.6, W, c)],                                           // a drum and a gallery
  lexus: (c) => [C(0, 0, 0, 1.1, 0.75, K, 0.55), C(0, 0, 0.75, 0.6, 0.75, G, 1.75), C(0, 0, 1.5, 1.05, 0.12, c)],                                                      // an hourglass
  bmw: (c) => [...[[-0.95, -0.95], [-0.15, -0.95], [-0.95, -0.15], [-0.15, -0.15]].flatMap(([x, y]) => [C(x, y, 0, 0.38, 1.65, GREY), C(x, y, 1.65, 0.38, 0.12, c)]), C(0.95, 0.95, 0, 0.32, 0.5, W, 1.5)],   // four cylinders and a bowl
  "mercedes-benz": (c) => [B(-1.4, -1.4, 0, 2.8, 2.8, 0.22, GREY), ...pile(5, (i) => C(0, 0, 0.22 + i * 0.3, i % 2 ? 0.8 : 0.9, 0.3, i % 2 ? G : W)), C(0, 0, 1.72, 0.12, 0.45, c, 0.4)],   // a round museum on a podium
  porsche: (c) => [B(-1, -0.9, 0, 0.3, 0.3, 0.7, K), B(0.7, -0.9, 0, 0.3, 0.3, 0.7, K), B(-0.2, 0.6, 0, 0.35, 0.35, 0.7, K), B(-1.45, -1.3, 0.7, 2.9, 2.5, 0.55, W), B(-1.3, 1.2, 0.82, 2.6, 0.04, 0.32, G), B(-1.45, -1.3, 1.25, 1.9, 2.5, 0.22, c)],   // a white block in the air
  audi: (c) => [B(-1.45, -0.9, 0, 2.9, 1.8, 0.7, GREY), B(-1.3, 0.9, 0.08, 2.6, 0.04, 0.5, G), B(-1.5, -0.95, 0.7, 3, 1.95, 0.1, c), ...pile(4, (i) => C(-1.05 + i * 0.7, 0, 0.8, 0.3, 0.3, W))],   // four drums in a row
  volvo: (c) => [-1.35, 0.15].flatMap((x, n) => [B(x, -1 + n * 0.3, 0, 1.2, 1.9, 0.65, "#c8402f"), B(x + 0.35, 0.9 + n * 0.3, 0, 0.5, 0.04, 0.5, W), ...pile(4, (i) => B(x - 0.06 + i * 0.16, -1.06 + n * 0.3, 0.65 + i * 0.14, 1.32 - i * 0.32, 2.02, 0.14, i % 2 ? K : c))]),   // two red cottages
  maxus: (c) => [B(-1.4, -1.2, 0, 2.8, 2.4, 0.7, W), B(-1.1, 1.2, 0, 0.8, 0.04, 0.55, c), B(0.2, 1.2, 0, 0.8, 0.04, 0.55, c), ...pile(4, (i) => B(-1.4 + i * 0.7, -1.2, 0.7, 0.35, 2.4, 0.4, c)), ...pile(4, (i) => B(-1.05 + i * 0.7, -1.2, 0.7, 0.35, 2.4, 0.18, G))],   // a works hall with a sawtooth roof
  dfsk: (c) => [B(-1.4, -1.3, 0, 1, 1.4, 0.75, W), B(-1.3, 0.1, 0.1, 0.8, 0.04, 0.5, G), C(0.4, 0.9, 0, 0.1, 1, GREY), C(1.1, -0.7, 0, 0.1, 1, GREY), B(-0.3, -1.3, 1, 1.75, 2.7, 0.22, c), B(0.2, -0.4, 0, 0.35, 0.6, 0.5, K)],   // drive in under the canopy
};

/** The plots lie on a slant, three and four in a row, with a street of two lanes between all of them. The first row keeps two: one for trees, one for the charging station. */
const FROM = 31.7, STEP = 5.2, PLOT = 3.6;
const plots = Array.from({ length: 11 }, (_, s) => (s % 2 ? [-3, -1, 1, 3] : [-2, 0, 2]).map((d) => ({ x: FROM + ((s + d) / 2) * STEP, y: FROM + ((s - d) / 2) * STEP }))).flat();
const parks = [plots[0], plots[2]], sites = plots.filter((p) => !parks.includes(p));
export const evAt = brands.map((b, i) => ({ brand: b, ...sites[i] }));
/** The charging station stands on one of the two plots without a dealer, the other one has trees. */
export const spkluAt = parks[0];
/** The middle of what you see first, and how far down the map goes, both in pixels of the drawing. */
export const EV_LOOK: [number, number, number] = [FROM + 1.6 * STEP, FROM + 1.6 * STEP, 0], EV_END = (FROM * 2 + 10 * STEP) * 16 + 130;
const ring = (p: { x: number; y: number }, w: number, c: string) => <Area key={`${p.x} ${p.y} ${w}`} x={p.x - w / 2} y={p.y - w / 2} w={w} d={w} c={c} />;
/** The ground and the houses of the EV District. It never changes. */
export function EvDistrict() {
  const lane = FROM - STEP / 2, half = STEP / 2;
  return (
    <g>
      <Area x={-10} y={lane - 0.95} w={lane + 10} d={1.9} c="#c3ccd4" />{plots.map((p) => ring(p, STEP + 1.9, "#c3ccd4"))}
      <Area x={-10} y={lane - 0.7} w={lane + 10} d={1.4} c="#59636e" />{plots.map((p) => ring(p, STEP + 1.4, "#59636e"))}
      {plots.map(({ x, y }) => <Fragment key={`${x} ${y}`}>{[-1.5, -0.3, 0.9].map((u) => <Fragment key={u}><Area x={x + u} y={y + half - 0.05} w={0.6} d={0.1} c="#ffd23f" /><Area x={x + u} y={y - half - 0.05} w={0.6} d={0.1} c="#ffd23f" /><Area x={x + half - 0.05} y={y + u} w={0.1} d={0.6} c="#ffd23f" /><Area x={x - half - 0.05} y={y + u} w={0.1} d={0.6} c="#ffd23f" /></Fragment>)}</Fragment>)}
      {plots.map((p) => ring(p, PLOT + 0.2, "#c3ccd4"))}{plots.map((p) => ring(p, PLOT - 0.1, p === parks[1] ? "#a5dc6c" : "#e9eff3"))}
      <g>{depthSort(spkluParts).map((p, i) => <Shape key={i} p={{ ...p, x: p.x + spkluAt.x, y: p.y + spkluAt.y }} />)}</g>
      {parks.slice(1).map((p) => <g key={p.x}>{[[-1, -1], [0.9, -0.8], [-0.8, 0.9], [0.9, 0.9]].map(([a, b]) => <Tree key={`${a}${b}`} x={p.x + a} y={p.y + b} k={0.7} />)}</g>)}
      {evAt.map(({ brand, x, y }) => <g key={brand.id}>{depthSort([...(buildings[brand.id] ?? buildings.byd)(brand.color), B(-1.68, 1.5, 0, 0.14, 0.14, 0.45, K), B(-1.68, 1.5, 0.45, 0.14, 0.14, 0.1, "#58d64a")]).map((p, i) => <Shape key={i} p={{ ...p, x: p.x + x, y: p.y + y }} />)}</g>)}
    </g>
  );
}
