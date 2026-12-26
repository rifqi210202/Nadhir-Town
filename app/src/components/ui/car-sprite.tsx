import clsx from "clsx";

/** show: low showroom angle for shop and paint. front, rear: isometric, for the garage. side: races. */
export type CarView = "show" | "front" | "rear" | "side";
type Props = { model: string; paint: string; /** A set from the shop. Leave it out for the rims the car came with. */ rim?: string; view?: CarView; /** Mirrors the car, so two angles cover all four directions. */ flip?: boolean; label?: string; className?: string };

const image = (name: string) => `url("${process.env.NEXT_PUBLIC_ASSETS ?? "/"}cars/${name}.webp")`;
/** Where each view sits on a rim sheet of two by two. */
const corner: Record<CarView, string> = { show: "0% 0%", front: "100% 0%", rear: "0% 100%", side: "100% 100%" };

/** A rendered car from public/cars: a grey paint layer tinted here, then glass, trim, wheels and shine on top. */
export function CarSprite({ model, paint, rim, view = "show", flip, label, className }: Props) {
  const layer = (id: "paint" | "top") => image(`${model}-${view}-${id}`);
  return (
    <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={clsx("relative aspect-[640/560] w-full", flip && "-scale-x-100", className)}>
      <div className="absolute inset-0" style={{ backgroundColor: paint, backgroundImage: layer("paint"), backgroundSize: "100% 100%", backgroundBlendMode: "multiply", maskImage: layer("paint"), maskSize: "100% 100%" }} />
      <div className="absolute inset-0" style={{ backgroundImage: layer("top"), backgroundSize: "100% 100%" }} />
      {rim && rim !== "standard" && <div className="absolute inset-0" style={{ backgroundImage: image(`${model}-rim-${rim}`), backgroundSize: "200% 200%", backgroundPosition: corner[view] }} />}
    </div>
  );
}

/** One wheel, seen straight on. The standard set differs per car. */
export const RimPicture = ({ rim, model, className }: { rim: string; model: string; className?: string }) => <div aria-hidden className={clsx("bg-contain bg-center bg-no-repeat", className)} style={{ backgroundImage: image(rim === "standard" ? `${model}-rim-standard` : `rim-${rim}`) }} />;
