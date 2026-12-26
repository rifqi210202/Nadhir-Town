import clsx from "clsx";
import { BAND, carLayers, carSheet, type CarLayer, type CarLook, type CarView } from "./car-layers";

export type { CarFit, CarView } from "./car-layers";
type Props = CarLook & { view?: CarView; /** Mirrors the car, so two angles cover all four directions. */ flip?: boolean; label?: string; className?: string };

const url = (name: string) => `url("${carSheet(name)}")`;
const added = (id?: string) => id && id !== "standard";
const share = (i: number, n: number) => `${n > 1 ? (i / (n - 1)) * 100 : 0}%`;

function Layer({ sheet, grid, cell, tint, band, dark, shift }: CarLayer & { shift?: string }) {
  const picture = url(sheet), size = `${grid[0] * 100}% ${grid[1] * 100}%`, at = `${share(cell[0], grid[0])} ${share(cell[1], grid[1])}`;
  return <div className={clsx("absolute inset-x-0", !band && "inset-y-0", dark && "brightness-15")} style={{ transform: shift, ...(band && { top: `${BAND.top * 100}%`, height: `${BAND.height * 100}%` }), ...(tint && { backgroundColor: tint.color, maskImage: picture, maskSize: size, maskPosition: at }),
    ...(tint?.blend !== "flat" && { backgroundImage: picture, backgroundSize: size, backgroundPosition: at, backgroundBlendMode: tint?.blend }) }} />;
}

/** A car on the page. What it is made of is in car-layers.ts. */
export function CarSprite({ model, paint, rim, fit, view = "show", flip, label, className }: Props) {
  const { lift, arches: under, ground, body } = carLayers({ model, paint, rim, fit }, view), shift = lift ? `translateY(${-lift}%)` : undefined;
  return (
    <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={clsx("relative aspect-[640/560] w-full", flip && "-scale-x-100", className)}>
      {(under ? [under] : []).map(({ key, ...x }) => <Layer key={key} {...x} shift={shift} />)}
      {ground.map(({ key, ...x }) => <Layer key={key} {...x} />)}
      <div className="absolute inset-0 transition-transform duration-300 motion-reduce:transition-none" style={{ transform: shift }}>{body.map(({ key, ...x }) => <Layer key={key} {...x} />)}</div>
    </div>
  );
}

/** One wheel, seen straight on. The standard set differs per car. */
export const RimPicture = ({ rim, tires, model, className }: { rim: string; tires?: string; model: string; className?: string }) => <div aria-hidden className={clsx("bg-contain bg-center bg-no-repeat", className)} style={{ backgroundImage: [added(tires) && url(`tires-${tires}`), url(added(rim) ? `rim-${rim}` : `${model}-rim-standard`)].filter(Boolean).join(", ") }} />;
