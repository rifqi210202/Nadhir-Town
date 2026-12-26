import clsx from "clsx";
import { films, lifts, neons } from "./car-look";

/** show: low showroom angle for shop and paint. front, rear: isometric, for the garage. side: races. */
export type CarView = "show" | "front" | "rear" | "side";
/** Parts from the shop, one per slot. Missing or "standard" means what the car came with. */
export type CarFit = { body?: string; lights?: string; tires?: string; suspension?: string; glass?: string };
type Props = { model: string; paint: string; /** A set from the shop. Leave it out for the rims the car came with. */ rim?: string; fit?: CarFit; view?: CarView; /** Mirrors the car, so two angles cover all four directions. */ flip?: boolean; label?: string; className?: string };

const image = (name: string) => `url("${process.env.NEXT_PUBLIC_ASSETS ?? "/"}cars/${name}.webp")`;
const added = (id?: string) => id && id !== "standard";
/** Where each view sits on a sheet of two by two: column, row. */
const corner: Record<CarView, [number, number]> = { show: [0, 0], front: [1, 0], rear: [0, 1], side: [1, 1] };
/** The car itself has two sheets of three rows: paint, the rest of the body, and what stays on the ground. "show" stands alone, so the shop loads little; these three share the other one. */
const turns: CarView[] = ["front", "rear", "side"];
/** One metre up, as a share of the height of the picture, for the angle of each view. */
const metre: Record<CarView, number> = { show: 33.7, front: 30, rear: 30, side: 34.4 };

/**
 * A rendered car from public/cars. From the ground up: glow, wheels with shop tires and rims, then the body, which the suspension moves:
 * a grey paint layer tinted here, glass and trim, window film, lights and the body kit. The body has holes where the wheels show.
 * A kit sheet is four wide: its paint on the left, the rest on the right.
 */
export function CarSprite({ model, paint, rim, fit = {}, view = "show", flip, label, className }: Props) {
  const turned = view !== "show", base = image(`${model}-${turned ? "turn" : "show"}`), size = turned ? "300% 300%" : "100% 300%", x = turned ? turns.indexOf(view) * 50 : 0, [col, row] = corner[view];
  const part = (n: 0 | 1 | 2) => ({ backgroundImage: base, backgroundSize: size, backgroundPosition: `${x}% ${n * 50}%` });
  const place = `${col * 100}% ${row * 100}%`, sheet = (name: string) => <div className="absolute inset-0" style={{ backgroundImage: image(`${model}-${name}`), backgroundSize: "200% 200%", backgroundPosition: place }} />;
  /** A sheet that takes its shape from the picture and its color from here. */
  const colored = (name: string, color: string, shaded: boolean) => { const picture = image(`${model}-${name}`), at = { size: "200% 200%", place }; return <div className="absolute inset-0" style={{ backgroundColor: color, maskImage: picture, maskSize: at.size, maskPosition: at.place, ...(shaded && { backgroundImage: picture, backgroundSize: at.size, backgroundPosition: at.place, backgroundBlendMode: "hard-light" }) }} />; };
  const kit = image(`${model}-body-${fit.body}`), at = (x: number) => `${(x / 3) * 100}% ${row * 100}%`;
  const lift = (lifts[fit.suspension ?? ""] ?? 0) * metre[view], moved = lift ? { transform: `translateY(${-lift}%)` } : undefined, neon = neons[fit.lights ?? ""], film = films[fit.glass ?? ""];
  return (
    <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={clsx("relative aspect-[640/560] w-full", flip && "-scale-x-100", className)}>
      {neon && colored("glow", neon, false)}
      {lift > 0 && <div className="absolute inset-0 brightness-15" style={{ ...part(2), ...moved }} /> /* the dark inside of the wheel arches */}
      <div className="absolute inset-0" style={part(2)} />
      {added(fit.tires) && sheet(`tires-${fit.tires}`)}
      {added(rim) && sheet(`rim-${rim}`)}
      <div className="absolute inset-0 transition-transform duration-300 motion-reduce:transition-none" style={moved}>
        <div className="absolute inset-0" style={{ ...part(0), backgroundColor: paint, backgroundBlendMode: "multiply", maskImage: base, maskSize: size, maskPosition: `${x}% 0%` }} />
        <div className="absolute inset-0" style={part(1)} />
        {film && colored("glass", film, true)}
        {added(fit.lights) && sheet(`lights-${neon ? "led" : fit.lights}`)}
        {added(fit.body) && <>
          <div className="absolute inset-0" style={{ backgroundColor: paint, backgroundImage: kit, backgroundSize: "400% 200%", backgroundPosition: at(col), backgroundBlendMode: "multiply", maskImage: kit, maskSize: "400% 200%", maskPosition: at(col) }} />
          <div className="absolute inset-0" style={{ backgroundImage: kit, backgroundSize: "400% 200%", backgroundPosition: at(col + 2) }} />
        </>}
      </div>
    </div>
  );
}

/** One wheel, seen straight on. The standard set differs per car. */
export const RimPicture = ({ rim, tires, model, className }: { rim: string; tires?: string; model: string; className?: string }) => <div aria-hidden className={clsx("bg-contain bg-center bg-no-repeat", className)} style={{ backgroundImage: [added(tires) && image(`tires-${tires}`), image(added(rim) ? `rim-${rim}` : `${model}-rim-standard`)].filter(Boolean).join(", ") }} />;
