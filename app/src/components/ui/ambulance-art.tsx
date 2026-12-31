import clsx from "clsx";
import type { AidKind } from "@/game/ambulance";
import sheet from "./ambulance-sheet.json";
import { PhotoSign } from "./shop-sign";

/** Made by scripts/ambulance/render.mjs: the six ambulances on one sheet, and the yard of the hospital with three places. */
const { cars: { frame: [W, H], views, ids }, yard: { size, places, metre } } = sheet;
const picture = (name: string) => `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}ambulance/${name}.webp`, part = (v: number) => `${v * 100}%`;

/** One ambulance: `show` for the cards, `front` for the yard. */
export function AmbulancePicture({ kind, view = "show", className }: { kind: AidKind; view?: "show" | "front"; className?: string }) {
  return <div aria-hidden data-ambulance={kind} className={clsx("bg-no-repeat", className)} style={{ aspectRatio: `${W} / ${H}`, backgroundImage: `url(${picture("cars")})`, backgroundSize: `${views.length * 100}% ${ids.length * 100}%`, backgroundPosition: `${(views.indexOf(view) / (views.length - 1)) * 100}% ${(ids.indexOf(kind) / (ids.length - 1)) * 100}%` }} />;
}

/** The hospital. Every place shows the car that stands on it; a car that is out leaves its place empty. */
export function YardPicture({ sign, cars, className, children }: { /** The name you gave it. */ sign?: string; cars: (AidKind | null)[]; className?: string; children?: React.ReactNode }) {
  const wide = metre * 3.5 * 1.32, high = (wide * H * size[0]) / (W * size[1]);
  return (
    <div className={clsx("relative mx-auto w-full max-w-[calc(46dvh*var(--shape))] overflow-hidden rounded-lg short:max-w-[calc(62dvh*var(--shape))] border-3 border-hud bg-[#86cf5c] bg-cover", className)} style={{ ["--shape" as string]: size[0] / size[1], aspectRatio: `${size[0]} / ${size[1]}`, backgroundImage: `url(${picture("yard")})` }}><PhotoSign id="hospital" name={sign} />
      {places.map(([x, y], i) => cars[i] && <div key={i} data-place={i + 1} className="anim-pop absolute" style={{ width: part(wide), left: part(x - wide / 2), top: part(y - high * 0.7) }}><AmbulancePicture kind={cars[i]} view="front" className="w-full" /></div>)}
      {children}
    </div>
  );
}
