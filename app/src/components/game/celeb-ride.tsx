"use client";
import clsx from "clsx";
import type { CSSProperties } from "react";
import { Avatar } from "@/components/ui/avatar";
import { CarSprite } from "@/components/ui/car-sprite";
import type { Celeb } from "@/game/celeb";
import { climateNow } from "@/game/climate";
import { challengers } from "@/game/dare";
import { useLang } from "@/game/i18n";
import { iso, points, SPRITE } from "@/game/iso";
import type { Seen } from "@/game/people";
import type { BizId } from "@/game/biz";
import { Area, box, can, Shape, Tree, type Part } from "./art";
import { depthSort } from "@/game/iso";
import { BizArt, Sign } from "./biz-art";
import { lookOf } from "./climate-looks";

/** The street from the business to the door of the guest: along x, in front of both. */
const VIEW = { x: -215, y: -165, w: 680, h: 465 }, ROAD = 4.9, DOOR = 8.7;
const spot = (x: number, y: number, z = 0) => { const p = iso(x, y, z); return { left: `${((p.x - VIEW.x) / VIEW.w) * 100}%`, top: `${((p.y - VIEW.y) / VIEW.h) * 100}%` }; };
const gold = "#ffc823", red = "#c42838";
/** The place the guest has to go to: a stage, a red carpet and a gate with the word on it. */
const gate: Part[] = [box(DOOR, 0.3, 0, 3.6, 2.5, 0.35, "#5b3fb8"), box(DOOR + 0.1, 0.4, 0.35, 0.22, 0.22, 2.1, gold), box(DOOR + 3.28, 0.4, 0.35, 0.22, 0.22, 2.1, gold), box(DOOR, 0.35, 2.45, 3.6, 0.3, 0.62, "#26333f"), box(DOOR + 0.4, 0.45, 0.35, 2.8, 0.06, 2.1, red), box(DOOR + 1.3, 2.8, 0, 1, 1.2, 0.05, red), box(DOOR + 1.3, 2.4, 0.35, 1, 0.4, 0.03, red), ...[2.95, 3.75].flatMap((y) => [1.1, 2.4].flatMap((x) => [can(DOOR + x, y, 0, 0.05, 0.5, gold), can(DOOR + x, y, 0.5, 0.09, 0.1, gold, 0.5)])), ...[0.35, 1.3, 2.25, 3.2].map((x) => can(DOOR + x, 0.5, 3.07, 0.1, 0.16, "#fff2b0", 0.7))];
const fans = [4.5, 5.2, 5.9, 6.6, 7.3, 8].map((x, i) => ({ x, y: 3.55 + (i % 2) * 0.35, look: challengers[(i * 5 + 1) % challengers.length].look }));

/** S85. The ride itself, in four seconds: the car stops at the business, the guest gets in, fans cheer, and the guest gets out on the red carpet. */
export function CelebRide({ who, biz, level, car, done, now }: { who: Celeb; biz: BizId; level: number; car: Seen; /** Everybody has arrived. */ done: boolean; now: number }) {
  const { lang, t } = useLang(), climate = climateNow(now).climate.id, c = lookOf(climate), way = (n: number) => { const a = iso(0, 0), b = iso(n, 0); return { "--dx": `${((b.x - a.x) / VIEW.w) * 100}%`, "--dy": `${((b.y - a.y) / VIEW.h) * 100}%` }; }, w = (SPRITE.w / VIEW.w) * 100, pick = way(5.5), end = way(13.4);
  return (
    <div role="img" aria-label={t(`Kamu mengantar ${who.name} ke ${who.to[0]}`, `You drive ${who.name} to ${who.to[1]}`)} data-testid="ride" data-done={done} className="relative aspect-[680/465] w-full overflow-hidden rounded-md border-3 border-hud">
      <svg aria-hidden viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="absolute inset-0 size-full">
        <Area x={-30} y={-30} w={80} d={80} c={c.ground} /><Area x={-30} y={3.95} w={80} d={0.45} c={c.walk} /><Area x={-30} y={4.4} w={80} d={1.7} c={c.road} />{Array.from({ length: 40 }, (_, i) => <Area key={i} x={-20 + i * 1.5} y={5.2} w={0.7} d={0.1} c="#ffd23f" />)}<Area x={-30} y={6.1} w={80} d={0.4} c={c.walk} />
        <polygon points={points([-0.1, -0.1], [4.1, -0.1], [4.1, 3.95], [-0.1, 3.95])} fill={c.slab} />
        {[[-2.2, 1.2], [5.6, 0.6], [7.2, 1.6], [14.200, 1], [2.5, 8], [7, 8.4], [-3, 7.6]].map(([x, y], i) => <Tree key={i} x={x} y={y} k={0.9} climate={climate} i={i} />)}
        <BizArt id={biz} level={level} lang={lang} />{depthSort(gate).map((p, i) => <Shape key={i} p={p} />)}<Sign x={DOOR + 0.3} y={0.65} z={2.5} w={3} c="#26333f" ink={gold} word={who.word[lang === "id" ? 0 : 1]} />
      </svg>
      {fans.map((f, i) => <span key={i} aria-hidden className="absolute w-[8%] -translate-x-1/2 -translate-y-[94%]" style={spot(f.x, f.y)}><Avatar look={f.look} className="anim-hop w-full motion-reduce:animate-none" /></span>)}
      <span aria-hidden className={clsx("absolute w-[9.500%] -translate-x-1/2 -translate-y-[94%]", done ? "invisible" : "anim-get-in")} style={spot(3.2, 3.85)}><Avatar look={who.look} className="w-full" /></span>
      {/* The guest and the car trade places in depth: the carpet is behind the road. */}
      {done && <span aria-hidden className="anim-rise absolute w-[10.500%] -translate-x-1/2 -translate-y-[94%]" style={spot(DOOR + 1.8, 2.9)}><Avatar look={who.look} className="anim-hop w-full motion-reduce:animate-none" /></span>}
      <div aria-hidden className={clsx("absolute inset-0", !done && "anim-celeb-car")} style={{ ...(done && { transform: `translate(${end["--dx"]}, ${end["--dy"]})` }), "--px": pick["--dx"], "--py": pick["--dy"], "--ex": end["--dx"], "--ey": end["--dy"] } as CSSProperties}>
        <div className="absolute" style={{ ...spot(-3, ROAD + 0.35), width: `${w}%`, transform: `translate(-50%, -${(SPRITE.ground * 100) / 0.875}%)` }}><CarSprite small model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} view="front" flip /></div></div>
      {/* Cameras of the fans. */}
      {[[4.6, 3.4], [6.2, 3.5], [7.9, 3.3], [11.6, 2.6], [5.5, 3.2]].map(([x, y], i) => <svg key={i} aria-hidden viewBox="-12 -12 24 24" className="anim-flash absolute w-[7%] -translate-1/2 motion-reduce:hidden" style={{ ...spot(x, y, 1), animationDelay: `${1.5 + i * 0.45}s` }}><path d="M0-11 2.400-2.400 11 0 2.400 2.400 0 11-2.400 2.400-11 0-2.400-2.400Z" fill="#fff" /></svg>)}
    </div>
  );
}
