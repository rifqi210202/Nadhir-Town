import clsx from "clsx";

/** show: low showroom angle for shop and paint. front, rear: isometric, for the garage. side: races. */
export type CarView = "show" | "front" | "rear" | "side";
type Props = { model: string; paint: string; view?: CarView; /** Mirrors the car, so two angles cover all four directions. */ flip?: boolean; label?: string; className?: string };

/** A rendered car from public/cars: a grey paint layer tinted here, then glass, trim, wheels and shine on top. */
export function CarSprite({ model, paint, view = "show", flip, label, className }: Props) {
  const layer = (id: "paint" | "top") => `url("${process.env.NEXT_PUBLIC_ASSETS ?? "/"}cars/${model}-${view}-${id}.webp")`;
  return (
    <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={clsx("relative aspect-[640/560] w-full", flip && "-scale-x-100", className)}>
      <div className="absolute inset-0" style={{ backgroundColor: paint, backgroundImage: layer("paint"), backgroundSize: "100% 100%", backgroundBlendMode: "multiply", maskImage: layer("paint"), maskSize: "100% 100%" }} />
      <div className="absolute inset-0" style={{ backgroundImage: layer("top"), backgroundSize: "100% 100%" }} />
    </div>
  );
}
