import clsx from "clsx";
import type { TruckBody, TruckKind } from "@/game/trucks";
import sheet from "./trucks-sheet.json";
import { PhotoSign } from "./shop-sign";

/** Made by scripts/trucks/render.mjs: seven trucks on two sheets, `loads` and `renters`, each with a column for every body and livery, and the yard of Nadh Truck with four places. */
const { trucks: { frame: [W, H], sheets, ids, wide, foot }, yard: { size, places, metre } } = sheet;
const picture = (name: string) => `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}trucks/${name}.webp`, part = (v: number) => `${v * 100}%`;

export function TruckPicture({ kind, body = "bed", className }: { kind: TruckKind; body?: TruckBody; className?: string }) {
  const n = sheets.findIndex((l) => l.includes(body)), list = sheets[n];
  return <div aria-hidden data-truck={kind} data-body={body} className={clsx("bg-no-repeat", className)} style={{ aspectRatio: `${W} / ${H}`, backgroundImage: `url(${picture(["loads", "renters"][n])})`, backgroundSize: `${list.length * 100}% ${ids.length * 100}%`, backgroundPosition: `${(list.indexOf(body) / (list.length - 1)) * 100}% ${(ids.indexOf(kind) / (ids.length - 1)) * 100}%` }} />;
}

/** The depot. Every place shows the truck that stands on it, with what it carried last; a truck that is out leaves its place empty. */
export function DepotPicture({ sign, cars, first = 1, className }: { /** The name you gave it. */ sign?: string; cars: ({ kind: TruckKind; body: TruckBody } | null)[]; /** The number of the truck on the first place. */ first?: number; className?: string }) {
  const w = metre * wide * 1.02, h = (w * H * size[0]) / (W * size[1]);
  return (
    <div className={clsx("relative mx-auto w-full max-w-[calc(46dvh*var(--shape))] overflow-hidden rounded-lg border-3 border-hud bg-[#86cf5c] bg-cover short:max-w-[calc(62dvh*var(--shape))]", className)} style={{ ["--shape" as string]: size[0] / size[1], aspectRatio: `${size[0]} / ${size[1]}`, backgroundImage: `url(${picture("yard")})` }}><PhotoSign id="truck" name={sign} />
      {places.map(([x, y], i) => { const c = cars[i]; return c && <div key={first + i} data-place={first + i} className="anim-pop absolute" style={{ width: part(w), left: part(x - w / 2), top: part(y - h * foot) }}><TruckPicture {...c} className="w-full" /></div>; })}
    </div>
  );
}
