"use client";
import clsx from "clsx";
import { Check, Lock, Star } from "lucide-react";
import { memo } from "react";
import * as cat from "@/game/catalog";
import { depthSort, iso } from "@/game/iso";
import { useLang } from "@/game/i18n";
import { FlagIcon } from "@/components/ui/game-icons";
import { Area, box, can, Shape, Shop, Tree, type Part } from "./art";

const VIEW = { x: -500, y: -50, w: 1000, h: 580 };
/** The middle of each place in tiles, and how high its pin floats. */
const at: Record<string, [x: number, y: number, z: number]> = { coffee: [10, 16, 2.6], market: [16, 10, 2.4], cinema: [10, 3.6, 3.3], harbor: [3.6, 15.4, 3], airport: [15.8, 4, 3] };
const Parts = ({ list }: { list: Part[] }) => <>{depthSort(list).map((p, i) => <Shape key={i} p={p} />)}</>;

const Ground = memo(function Ground() {
  const roads = [6, 13], R = 30, w = 1.5, dashes = Array.from({ length: 40 }, (_, i) => i * 1.5 - R / 2);
  const tent = (x: number, y: number, c: string) => [box(x - 0.55, y - 0.55, 0, 1.1, 1.1, 0.55, "#fff3d6"), can(x, y, 0.55, 0.95, 0.75, c, 0.08)];
  const crate = (x: number, y: number, z: number, c: string) => box(x, y, z, 1.9, 0.8, 0.62, c);
  return (
    <svg aria-hidden viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="absolute inset-0 size-full">
      <Area x={-R} y={-R} w={80} d={80} c="#8fce55" />
      {roads.map((r) => <g key={r}><Area x={-R} y={r - 0.35} w={80} d={w + 0.7} c="#c3ccd4" /><Area x={r - 0.35} y={-R} w={w + 0.7} d={80} c="#c3ccd4" /></g>)}
      {roads.map((r) => <g key={r}><Area x={-R} y={r} w={80} d={w} c="#59636e" /><Area x={r} y={-R} w={w} d={80} c="#59636e" /></g>)}
      {roads.flatMap((r) => dashes.filter((d) => !roads.some((q) => d > q - 1.2 && d < q + w + 0.4)).flatMap((d) => [<Area key={`a${r}${d}`} x={d} y={r + w / 2 - 0.05} w={0.7} d={0.1} c="#ffd23f" />, <Area key={`b${r}${d}`} x={r + w / 2 - 0.05} y={d} w={0.1} d={0.7} c="#ffd23f" />]))}
      {/* water by the harbor, runway by the airport */}
      <Area x={-R} y={17.6} w={R + 5.2} d={40} c="#3aa7dd" /><Area x={-R} y={14.9} w={R + 0.8} d={40} c="#3aa7dd" /><Area x={0.8} y={14.9} w={4.6} d={2.9} c="#b7c2cc" />{[[-1, 16.4], [0, 19.2], [2.4, 18.8], [-3, 14.98 + 1.2]].map(([x, y]) => <Area key={`${x}${y}`} x={x} y={y} w={0.9} d={0.08} c="#c9ecfb" />)}
      <Area x={14.9} y={-9} w={5.6} d={14.6} c="#9ba7b2" /><Area x={17.6} y={-9} w={1.9} d={14.6} c="#59636e" />{[-6, -4, -2, 0, 2, 4].map((y) => <Area key={y} x={18.48} y={y} w={0.14} d={1.1} c="#ffffff" />)}
      <Tree x={1} y={1.4} /><Shop x={1.4} y={2} w={3.4} d={3.2} h={2.6} c="#c5b4f5" roof="#4a3796" /><Tree x={4.9} y={0.6} k={0.9} />
      <Shop x={1.2} y={8.4} w={3.8} d={3.8} h={2.2} c="#ff9d8a" roof="#8f2f56" /><Tree x={0.4} y={10} k={0.8} /><Tree x={2} y={5.2} k={0.7} />
      {/* cinema */}
      <Parts list={[box(8.3, 2, 0, 3.4, 2.8, 2.9, "#e0573f"), box(8.1, 1.8, 2.9, 3.8, 3.2, 0.25, "#0c3c74"), box(8.6, 4.8, 1.1, 2.8, 0.4, 0.55, "#ffd23f"), box(9.2, 4.8, 1.85, 1.6, 0.12, 0.8, "#fff"), box(11.7, 2.8, 0.9, 0.3, 0.9, 2.7, "#ffd23f")]} /><Tree x={8} y={5.4} k={0.7} />
      {/* airport */}
      <Parts list={[box(15.2, 1.2, 0, 1.6, 4, 1.1, "#dfeaf3"), box(15.1, 1.1, 1.1, 1.8, 4.2, 0.16, "#1557a3"), can(16, 4.2, 1.26, 0.45, 1.5, "#f4f8fb", 0.8), can(16, 4.2, 2.76, 0.5, 0.55, "#7cc3e6", 1.35), can(16, 4.2, 3.31, 0.7, 0.14, "#e8402c")]} />
      <Parts list={[box(18.3, 1.4, 0.35, 0.5, 3, 0.5, "#ffffff"), box(17.2, 2.5, 0.45, 2.7, 0.7, 0.1, "#cfdbe5"), box(18.42, 1.4, 0.85, 0.26, 0.6, 0.8, "#e8402c")]} />
      {/* home */}
      <Area x={8.2} y={8.2} w={4} d={4} c="#d7e2ec" /><Parts list={[box(8.7, 8.7, 0, 2.9, 2.7, 1.5, "#d2705a"), box(8.5, 8.5, 1.5, 3.3, 3.1, 0.2, "#ffffff"), box(9.3, 11.4, 0, 1.7, 0.06, 1.1, "#e6edf3"), box(9, 11.4, 1.15, 2.3, 0.1, 0.3, "#0c3c74"), box(11.6, 9.3, 0.5, 0.06, 1.2, 0.6, "#a5dcf5")]} /><Tree x={12.4} y={8.1} k={0.7} />
      {/* harbor */}
      <Parts list={[crate(1.2, 15.2, 0, "#e8402c"), crate(1.2, 16.2, 0, "#1f6fc4"), crate(1.2, 15.2, 0.62, "#ffd23f"), crate(3.3, 16.5, 0, "#3f9a35"), box(4.1, 15.1, 0, 0.3, 0.3, 2.9, "#ff8a1f"), box(1.6, 15.12, 2.9, 3.2, 0.26, 0.24, "#ff8a1f"), box(2.1, 15.2, 1.9, 0.06, 0.06, 1, "#26333f")]} />
      <Parts list={[box(0.6, 18.6, 0, 3.6, 1.2, 0.45, "#c33a28"), box(0.9, 18.8, 0.45, 0.9, 0.8, 0.8, "#ffffff"), can(1.35, 19.2, 1.25, 0.2, 0.5, "#0c3c74")]} />
      {/* market */}
      <Area x={14.8} y={8} w={4} d={4.4} c="#e9d8a6" /><Parts list={[...tent(15.8, 9, "#e8402c"), ...tent(17.8, 9.2, "#8a5cf0"), ...tent(15.8, 11.2, "#1fa89c"), ...tent(17.8, 11.4, "#ff8a1f")]} />
      {/* coffee stall with a cup on the roof */}
      <Parts list={[box(8.6, 14.8, 0, 2.8, 2.2, 1.2, "#f6e0a8"), box(8.4, 14.6, 1.2, 3.2, 2.6, 0.18, "#7a4a28"), box(8.8, 17, 0.75, 2.4, 0.45, 0.14, "#e8402c"), can(10, 15.8, 1.38, 0.5, 0.85, "#ffffff", 1.25), can(10, 15.8, 2.23, 0.56, 0.05, "#6b3f1c")]} /><Tree x={12.3} y={16.6} k={0.8} /><Tree x={8} y={17.8} k={0.7} />
      {[[15.4, 15.2], [17.2, 15.6], [15.6, 17.2], [18, 17.6], [19.6, 14.8], [14.9, 19]].map(([x, y]) => <Tree key={`${x}${y}`} x={x} y={y} k={0.8} />)}
    </svg>
  );
});

/** The town. Each pin is a real button; the drawing under it is only a picture. */
export function TownMap({ spots, level, won, selected, onSelect }: { spots: readonly cat.Spot[]; level: number; won: Record<string, number>; selected: string; onSelect: (id: string) => void }) {
  const { t } = useLang(), put = (x: number, y: number, z: number) => { const p = iso(x, y, z); return { left: `${((p.x - VIEW.x) / VIEW.w) * 100}%`, top: `${((p.y - VIEW.y) / VIEW.h) * 100}%` }; };
  return (
    <div className="relative aspect-[1000/580] w-full overflow-hidden rounded-md border-3 border-hud">
      <Ground />
      <p className="absolute -translate-x-1/2 -translate-y-full rounded-pill border-2 border-surface bg-hud px-2 text-xs font-bold whitespace-nowrap text-on-hud max-sm:hidden" style={put(10, 10, 2.2)}>{t("Garasimu", "Your garage")}</p>
      {spots.map((s) => { const n = won[s.id] ?? 0, locked = level < s.level, name = t(...s.name), on = selected === s.id; return (
        <button key={s.id} type="button" aria-pressed={on} onClick={() => onSelect(s.id)} style={put(...at[cat.plainId(s.id)])}
          aria-label={locked ? t(`${name}, terbuka di level ${s.level}`, `${name}, opens at level ${s.level}`) : t(`${name}, ${n} dari 3 menang`, `${name}, ${n} of 3 won`)}
          className={clsx("absolute flex -translate-x-1/2 -translate-y-full flex-col items-center", on && "z-10")}>
          <span aria-hidden className={clsx("grid size-11 place-items-center rounded-pill border-3 border-surface shadow-pop transition", on && "scale-115", locked ? "bg-muted text-on-hud" : n === 3 ? "bg-success text-on-accent" : on ? "bg-linear-to-b from-cta-top to-cta" : "bg-linear-to-b from-sky to-accent")}>
            {locked ? <Lock className="size-5" strokeWidth={3} /> : n === 3 ? <Check className="size-6" strokeWidth={4} /> : <FlagIcon className="size-7" />}
          </span>
          <span aria-hidden className={clsx("mt-1 flex items-center gap-1 rounded-pill border-2 px-2 text-xs font-bold whitespace-nowrap", on ? "border-accent bg-surface text-ink" : "border-surface bg-hud text-on-hud max-sm:hidden")}>
            {name}{locked ? ` · Lv ${s.level}` : <span className="flex max-sm:hidden">{[0, 1, 2].map((i) => <Star key={i} className={clsx("size-3.5", i < n ? "fill-coins text-cta-edge" : "fill-none opacity-60")} strokeWidth={2.5} />)}</span>}
          </span>
        </button>); })}
    </div>
  );
}
