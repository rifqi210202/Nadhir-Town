import { depthSort, iso, points, SPRITE } from "@/game/iso";
import type { OwnedCar } from "@/game/engine";
import { CarSprite } from "@/components/ui/car-sprite";
import { Area, box as B, can as C, Shape, Tree, type Part } from "./art";

const W = "#f7fafc", K = "#26333f", GREEN = "#2fb85a", LIME = "#7ee06b", GOLD = "#ffd23f", SCREEN = "#0c1b2b", PANEL = "#1d4f8f", GLASS = "#8fd6f5";
/** One charger as tall as a person, its screen to the front. */
const post = (x: number, y: number, k = 1): Part[] => [B(x - 0.3 * k, y - 0.22 * k, 0, 0.6 * k, 0.44 * k, 0.08, K), B(x - 0.22 * k, y - 0.15 * k, 0.08, 0.44 * k, 0.3 * k, 1.35 * k, W), B(x - 0.24 * k, y - 0.17 * k, 0.08 + 1.35 * k, 0.48 * k, 0.34 * k, 0.12 * k, GREEN), B(x - 0.15 * k, y + 0.15 * k, 0.08 + 0.95 * k, 0.3 * k, 0.01, 0.26 * k, SCREEN), B(x - 0.11 * k, y + 0.16 * k, 0.08 + 1.02 * k, 0.17 * k, 0.005, 0.08 * k, LIME), B(x - 0.1 * k, y + 0.15 * k, 0.08 + 0.3 * k, 0.2 * k, 0.01, 0.4 * k, GREEN)];
const roof = (x: number, y: number, w: number, d: number, z: number): Part[] => [B(x, y, z, w, d, 0.24, W), B(x + 0.02, y + d, z + 0.05, w - 0.04, 0.02, 0.14, GREEN), B(x + w, y + 0.02, z + 0.05, 0.02, d - 0.04, 0.14, GREEN)];
/** Solar panels on the canopy. */
const sun = (x: number, y: number, w: number, d: number, z: number, n: number): Part[] => Array.from({ length: n }, (_, i) => B(x + 0.12 + i * ((w - 0.12) / n), y + 0.14, z, (w - 0.12) / n - 0.12, d - 0.28, 0.06, PANEL));

/** The station on the map, around the middle of its plot: a canopy with solar panels, three chargers, a car that charges and a sign. */
export const spkluParts: Part[] = [...[-1.35, 1.2].map((x) => B(x, -1.15, 0, 0.14, 0.14, 1.3, K)), ...[-0.95, 0, 0.95].flatMap((x) => post(x, -0.75, 0.62)), ...roof(-1.6, -1.55, 3.2, 1.35, 1.3), ...sun(-1.6, -1.55, 3.2, 1.35, 1.54, 4),
  B(-1.28, 0.1, 0.1, 0.72, 1.35, 0.3, "#35a5e0"), B(-1.2, 0.35, 0.4, 0.56, 0.75, 0.24, K), B(-1.2, 0.35, 0.64, 0.56, 0.75, 0.04, "#35a5e0"), B(-1.15, 1.45, 0.2, 0.16, 0.02, 0.1, GOLD), B(-0.85, 1.45, 0.2, 0.16, 0.02, 0.1, GOLD),
  B(1.32, 1.2, 0, 0.2, 0.2, 1.5, K), B(1.05, 1.25, 1.05, 0.62, 0.14, 0.75, GREEN), B(1.3, 1.39, 1.38, 0.13, 0.01, 0.3, GOLD), B(1.2, 1.39, 1.34, 0.26, 0.01, 0.08, GOLD), B(1.24, 1.39, 1.12, 0.13, 0.01, 0.26, GOLD)];

const LANE = 2.7, VIEW = { x: -330, y: -128, w: 800, h: 400 };
const Bolt = ({ x, y, z, k }: { x: number; y: number; z: number; k: number }) => { const at = (u: number, v: number) => [x + u * k, y, z + v * k] as [number, number, number]; return <polygon points={points(at(0.16, 1), at(-0.3, 0.4), at(-0.02, 0.4), at(-0.16, -0.1), at(0.32, 0.56), at(0.04, 0.56))} fill={GOLD} />; };
/** The same station from close by, with your cars on the chargers. */
export function SpkluScene({ cars, label }: { cars: OwnedCar[]; label: string }) {
  const lanes = [0, 1, 2], mid = (i: number) => 0.4 + (i + 0.5) * LANE;
  return (
    <div role="img" aria-label={label} data-testid="spklu-scene" className="relative overflow-hidden rounded-md border-3 border-hud bg-sky" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
      <svg aria-hidden viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="absolute inset-0 size-full">
        <Area x={-30} y={-30} w={70} d={70} c="#8fce55" /><Area x={-30} y={6.6} w={70} d={2.4} c="#59636e" />{Array.from({ length: 26 }, (_, i) => <Area key={i} x={-12 + i * 1.5} y={7.75} w={0.7} d={0.1} c={GOLD} />)}
        <Area x={-0.6} y={-1.6} w={12.2} d={8.2} c="#c3ccd4" /><Area x={-0.4} y={-1.4} w={11.8} d={7.8} c="#dfe7ee" />
        {lanes.map((i) => <g key={i}><Area x={mid(i) - 1.15} y={0.9} w={2.3} d={4.9} c="#59b978" /><Area x={mid(i) - 1.02} y={1.03} w={2.04} d={4.64} c="#48a867" /></g>)}
        <Tree x={-2.4} y={0.4} k={0.8} /><Tree x={-3.6} y={4} k={0.9} /><Tree x={13} y={-1.6} k={0.8} /><Tree x={4} y={-4} k={0.8} />
        {depthSort([...[0.1, 8.5].map((x) => B(x, -0.9, 0, 0.2, 0.2, 2.5, K)), ...lanes.flatMap((i) => post(mid(i) - 0.9, 0.2, 1.05)), ...roof(-0.3, -1.3, 9.2, 1.9, 2.5), ...sun(-0.3, -1.3, 9.2, 1.9, 2.74, 7),
          B(9.5, -1, 0, 1.6, 2, 1.7, W), B(9.4, -1.1, 1.7, 1.8, 2.2, 0.18, GREEN), B(9.7, 1, 0.5, 0.5, 0.02, 0.8, GLASS), B(10.4, 1, 0, 0.5, 0.02, 1.3, K), B(11.1, -0.6, 0.6, 0.02, 1.2, 0.7, GLASS), C(10.3, -0.1, 1.88, 0.42, 0.14, GOLD)]).map((p, i) => <Shape key={i} p={p} />)}
        {depthSort([B(10.7, 4.9, 0, 0.24, 0.24, 1.2, K), B(10, 4.96, 1.2, 1.6, 0.2, 1.5, GREEN)]).map((p, i) => <Shape key={i} p={p} />)}<Bolt x={10.8} y={5.17} z={1.5} k={0.95} />
      </svg>
      {cars.slice(0, 3).map((c, i) => { const p = iso(mid(i), 3.3); return <div key={c.id} data-charging={c.id} className="pointer-events-none absolute" style={{ width: `${((SPRITE.w * 1.12) / VIEW.w) * 100}%`, left: `${((p.x - VIEW.x) / VIEW.w) * 100}%`, top: `${((p.y - VIEW.y) / VIEW.h) * 100}%`, transform: `translate(-50%, -${(SPRITE.ground * 100) / 0.875}%)` }}><CarSprite model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} view="front" /></div>; })}
    </div>
  );
}
