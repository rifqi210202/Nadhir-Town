// What falls from the sky in each season. One small tile is repeated over the whole layer, and only the layer moves, so a phone has little to do.
import clsx from "clsx";
import { memo, useId, type ReactNode } from "react";
import type { ClimateId } from "@/game/climate";
import type { DayPart } from "@/game/daytime";
import { random } from "@/game/race";

/** Steps a second. Both layers step at the same moments, so the screen is drawn once for the two: at 60 a second it kept a processor without a graphics card busy all the time. */
const TILE = 240, FPS = 15;
type Bit = { x: number; y: number; k: number; i: number };
const petal = "M0-6C5-5 6 2 0 6-6 2-5-5 0-6Z", leaf = "M-10 0C-5-8 5-8 11 0 5 8-5 8-10 0Z";
/** `n` is how many are in a tile, `tilt` turns the way down, `secs` is the time for one tile. */
const kinds: Record<ClimateId, { n: number; tilt: number; secs: number; draw: (b: Bit) => ReactNode }> = {
  rain: { n: 15, tilt: 14, secs: 0.62, draw: (b) => <path d={`M0 0v${20 + b.k * 18}`} stroke={b.i % 3 ? "#eaf6ff" : "#a9d4f2"} strokeWidth={1.6 + b.k} strokeLinecap="round" opacity={0.5 + b.k * 0.35} /> },
  dry: { n: 5, tilt: -76, secs: 26, draw: (b) => <circle r={1.6 + b.k * 2.2} fill="#fff3b8" stroke="#e0a100" strokeWidth={0.7} opacity={0.75} /> },
  autumn: { n: 4, tilt: 32, secs: 8.5, draw: (b) => <g transform={`rotate(${b.k * 360}) scale(${0.75 + b.k * 0.4})`}><path d={leaf} fill={["#ec742a", "#f8c22e", "#cf4633"][b.i % 3]} stroke="#7a3a0c" strokeWidth={1.3} /><path d="M-10 0H7" stroke="#7a3a0c" strokeWidth={1.1} /></g> },
  snow: { n: 14, tilt: 9, secs: 8, draw: (b) => <circle r={2 + b.k * 3.2} fill="#fff" stroke="#a9c4dd" strokeWidth={0.9} /> },
  spring: { n: 8, tilt: 38, secs: 9.5, draw: (b) => <path transform={`rotate(${b.k * 360}) scale(${0.8 + b.k * 0.5})`} d={petal} fill={b.i % 3 ? "#ffb3d4" : "#ffe3ef"} stroke="#d9629b" strokeWidth={1} /> },
};
function Tile({ climate, id, seed, scale = 1 }: { climate: ClimateId; id: string; seed: number; scale?: number }) {
  const k = kinds[climate], r = random(seed);
  // Kept off the edges, where a tile would cut them in half.
  return <pattern id={id} width={TILE} height={TILE} patternUnits="userSpaceOnUse" patternTransform={`scale(${scale})`}>{Array.from({ length: k.n }, (_, i) => { const x = 14 + r() * (TILE - 28), y = 14 + ((i + r() * 0.8) / k.n) * (TILE - 52); return <g key={i} transform={`translate(${x} ${y})`}>{k.draw({ x, y, i, k: r() })}</g>; })}</pattern>;
}
/** The light of the season over the street. */
const light: Record<ClimateId, string> = {
  rain: "linear-gradient(rgb(38 74 120 / .24), rgb(60 104 150 / .1))",
  dry: "radial-gradient(circle at 12% -8%, rgb(255 246 190 / .95), rgb(255 226 120 / .5) 16%, rgb(255 214 90 / .16) 46%, transparent 72%)",
  autumn: "linear-gradient(200deg, rgb(255 176 84 / .26), rgb(255 150 60 / .06) 60%)",
  snow: "linear-gradient(rgb(206 226 246 / .38), rgb(226 238 250 / .08))",
  spring: "linear-gradient(200deg, rgb(255 214 232 / .3), transparent 60%)",
};

/** Kept as it is between renders: a race renders 60 times a second and nothing here changes with it. */
export const Weather = memo(function Weather({ climate, race, sky = "day", className }: { sky?: DayPart; climate: ClimateId; /** Over a race: only the near layer, and no light of its own. */ race?: boolean; className?: string }) {
  const id = useId(), k = kinds[climate];
  return (
    <div aria-hidden data-weather={climate} className={clsx("pointer-events-none absolute inset-0 overflow-hidden", className)} style={race || sky !== "day" ? undefined : { background: light[climate] }}>
      {/* A far layer that is smaller and slower, and a near one. */}
      {([[0.62, 1.5, 11], [1, 1, 4]] as const).slice(race ? 1 : 0).map(([scale, slow, seed]) => { const step = TILE * scale, steps = Math.round(k.secs * slow * FPS); return (
        <div key={seed} className="absolute -inset-[45%]" style={{ rotate: `${k.tilt * (climate === "snow" && scale < 1 ? -1 : 1)}deg` }}>
          <svg className="anim-falling absolute inset-x-0 top-0 w-full" style={{ height: `calc(100% + ${step}px)`, animationDuration: `${steps / FPS}s`, animationTimingFunction: `steps(${steps})`, ["--step" as string]: `${-step}px` }}>
            <defs><Tile climate={climate} id={`${id}${seed}`} seed={seed} scale={scale} /></defs><rect width="100%" height="100%" fill={`url(#${id}${seed})`} /></svg></div>); })}
    </div>
  );
});
/** The same, standing still inside a drawing, for the photo and the small pictures. */
export function StillWeather({ climate, box, scale = 1 }: { climate: ClimateId; box: { x: number; y: number; w: number; h: number }; scale?: number }) {
  const id = useId(), { tilt } = kinds[climate], cx = box.x + box.w / 2, cy = box.y + box.h / 2, r = Math.hypot(box.w, box.h) / 2;
  return <g transform={`rotate(${tilt} ${cx} ${cy})`}><defs><Tile climate={climate} id={id} seed={4} scale={scale} /></defs><rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={`url(#${id})`} /></g>;
}
