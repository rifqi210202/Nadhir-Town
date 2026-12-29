import clsx from "clsx";
import type { VanKind } from "@/game/travel";
import sheet from "./travel-sheet.json";

/** Made by scripts/travel/render.mjs: the vans on one sheet, and the long road from Jakarta (left) to Bandung (right). */
const { vans: { frame: [W, H], views, ids, metre, ground }, road: { size, lanes } } = sheet;
const picture = (name: string) => `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}travel/${name}.webp`, part = (v: number) => `${v * 100}%`;
export type VanView = "show" | "right" | "left";

/** One van. `show` is seen from the front corner; the other two drive along the road. */
export function VanPicture({ kind, view = "show", className }: { kind: VanKind; view?: VanView; className?: string }) {
  return <div aria-hidden data-van={kind} className={clsx("bg-no-repeat", className)} style={{ aspectRatio: `${W} / ${H}`, backgroundImage: `url(${picture("vans")})`, backgroundSize: `${views.length * 100}% ${ids.length * 100}%`, backgroundPosition: `${(views.indexOf(view) / (views.length - 1)) * 100}% ${(ids.indexOf(kind) / (ids.length - 1)) * 100}%` }} />;
}

/** A van in the picture of the road. `done` goes from 0 at the start of its way to 1 at the end; `back` moves it that many vans back in the row at the stop. */
export type RoadVan = { id: number; kind: VanKind; /** Where it is heading. */ to: "right" | "left"; done: number; back: number; moving: boolean };
/** The vans are drawn larger than the houses, so they can be told apart on a phone. */
const LARGE = 1.45;
export function RoadPicture({ vans, className, children }: { vans: RoadVan[]; className?: string; children?: React.ReactNode }) {
  return (
    <div className={clsx("relative mx-auto w-full max-w-[calc(46dvh*var(--shape))] overflow-hidden rounded-lg short:max-w-[calc(62dvh*var(--shape))] border-3 border-hud bg-[#86cf5c] bg-cover", className)} style={{ ["--shape" as string]: size[0] / size[1], aspectRatio: `${size[0]} / ${size[1]}`, backgroundImage: `url(${picture("route")})` }}>
      {[...vans].sort((a, b) => a.to.localeCompare(b.to) * -1).map((v) => {
        const lane = lanes[v.to], [a, b] = v.to === "right" ? lane.stops : [...lane.stops].reverse(), way = v.to === "right" ? 1 : -1, wide = ((lane.metre * W) / metre) * LARGE, high = (wide * H * size[0]) / (W * size[1]), x = a + (b - a) * v.done - way * v.back * 0.045;
        return <div key={v.id} data-road={v.id} data-done={Math.round(v.done * 100)} className={clsx("absolute", v.moving && "transition-[left] duration-1000 ease-linear motion-reduce:transition-none")} style={{ width: part(wide), left: part(x - wide / 2), top: part(lane.y - (high * ground) / H) }}><VanPicture kind={v.kind} view={v.to} className={clsx("w-full", v.moving && "anim-road")} /></div>;
      })}
      {children}
    </div>
  );
}
