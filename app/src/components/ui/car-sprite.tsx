import clsx from "clsx";

/** show: low showroom angle for shop and paint. front, rear: isometric, for the garage. side: races. */
export type CarView = "show" | "front" | "rear" | "side";
/** Parts from the shop, one per slot. Missing or "standard" means what the car came with. */
export type CarFit = { body?: string; lights?: string; tires?: string };
type Props = { model: string; paint: string; /** A set from the shop. Leave it out for the rims the car came with. */ rim?: string; fit?: CarFit; view?: CarView; /** Mirrors the car, so two angles cover all four directions. */ flip?: boolean; label?: string; className?: string };

const image = (name: string) => `url("${process.env.NEXT_PUBLIC_ASSETS ?? "/"}cars/${name}.webp")`;
const added = (id?: string) => id && id !== "standard";
/** Where each view sits on a sheet of two by two: column, row. */
const corner: Record<CarView, [number, number]> = { show: [0, 0], front: [1, 0], rear: [0, 1], side: [1, 1] };
/** The car itself has two sheets with paint above and the rest below: "show" alone, so the shop loads little, and these three side by side. */
const turns: CarView[] = ["front", "rear", "side"];

/**
 * A rendered car from public/cars: a grey paint layer tinted here, then glass, trim, wheels and shine on top.
 * Shop parts are overlays in the order lights, tires, rims, body kit. A kit sheet is four wide: its paint on the left, the rest on the right.
 */
export function CarSprite({ model, paint, rim, fit = {}, view = "show", flip, label, className }: Props) {
  const turned = view !== "show", base = image(`${model}-${turned ? "turn" : "show"}`), size = turned ? "300% 200%" : "100% 200%", x = turned ? turns.indexOf(view) * 50 : 0, [col, row] = corner[view];
  const sheet = (name: string) => <div className="absolute inset-0" style={{ backgroundImage: image(`${model}-${name}`), backgroundSize: "200% 200%", backgroundPosition: `${col * 100}% ${row * 100}%` }} />;
  const kit = image(`${model}-body-${fit.body}`), at = (x: number) => `${(x / 3) * 100}% ${row * 100}%`;
  return (
    <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={clsx("relative aspect-[640/560] w-full", flip && "-scale-x-100", className)}>
      <div className="absolute inset-0" style={{ backgroundColor: paint, backgroundImage: base, backgroundSize: size, backgroundPosition: `${x}% 0%`, backgroundBlendMode: "multiply", maskImage: base, maskSize: size, maskPosition: `${x}% 0%` }} />
      <div className="absolute inset-0" style={{ backgroundImage: base, backgroundSize: size, backgroundPosition: `${x}% 100%` }} />
      {added(fit.lights) && sheet(`lights-${fit.lights}`)}
      {added(fit.tires) && sheet(`tires-${fit.tires}`)}
      {added(rim) && sheet(`rim-${rim}`)}
      {added(fit.body) && <>
        <div className="absolute inset-0" style={{ backgroundColor: paint, backgroundImage: kit, backgroundSize: "400% 200%", backgroundPosition: at(col), backgroundBlendMode: "multiply", maskImage: kit, maskSize: "400% 200%", maskPosition: at(col) }} />
        <div className="absolute inset-0" style={{ backgroundImage: kit, backgroundSize: "400% 200%", backgroundPosition: at(col + 2) }} />
      </>}
    </div>
  );
}

/** One wheel, seen straight on. The standard set differs per car. */
export const RimPicture = ({ rim, tires, model, className }: { rim: string; tires?: string; model: string; className?: string }) => <div aria-hidden className={clsx("bg-contain bg-center bg-no-repeat", className)} style={{ backgroundImage: [added(tires) && image(`tires-${tires}`), image(added(rim) ? `rim-${rim}` : `${model}-rim-standard`)].filter(Boolean).join(", ") }} />;
