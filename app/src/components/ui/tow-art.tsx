import clsx from "clsx";
import { trucks } from "@/game/tow";
import { CarSprite } from "./car-sprite";
import type { CarLook } from "./car-layers";
import skins from "./car-skins.json";
import sheet from "./tow-sheet.json";

/** Made by scripts/tow/render.mjs, with the camera of the "front" pictures of the cars. `box` is the truck in the picture of the street, `mid` its middle on the ground. */
const { frame: [W, H], box: [left, top, w, h], metre, mid, hook } = sheet, part = (v: number, of: number) => `${(v / of) * 100}%`;
const picture = (name: string) => `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}tow/${name}.webp`;
/** A picture of a car is 3.3 metres wide, and its middle stands at 70.4% of the height. A metre along the car goes this far to the right, and half as far down. */
const WIDE = 3.3 * metre, GROUND = 0.704, ALONG = Math.SQRT1_2 * metre;

/** One of the three trucks, from the front corner. `towing` pulls the chains up. */
export function TowTruck({ level, towing, className }: { level: number; towing?: boolean; className?: string }) {
  const n = Math.max(1, level) - 1;
  return <div aria-hidden data-tow={n + 1} className={className} style={{ aspectRatio: `${w} / ${h}`, backgroundImage: `url(${picture("trucks")})`, backgroundSize: `${trucks.length * 100}% 200%`, backgroundPosition: `${(n / (trucks.length - 1)) * 100}% ${towing ? 100 : 0}%` }} />;
}

/** The truck with the car behind it. The first chain brings the nose of the car to the hook, the second lifts it. Without `street` there is nothing around them. */
export function TowScene({ car, truck, on, street, className }: { car?: CarLook; truck: number; /** Chains that hold. */ on: number; street?: boolean; className?: string }) {
  const [tail, nose] = car ? (skins as Record<string, number[]>)[car.model] : [0, 0], x = mid[0] + (hook - nose) * ALONG, y = mid[1] + ((hook - nose) * ALONG) / 2, away = on ? 0 : -0.45 * ALONG;
  return (
    <div aria-hidden data-chains={on} className={clsx("relative w-full", street && "overflow-hidden rounded-md border-3 border-hud bg-[#66717d] bg-cover", className)} style={{ aspectRatio: `${W} / ${H}`, backgroundImage: street ? `url(${picture("street")})` : undefined }}>
      {car && <div className="absolute transition-transform duration-500 motion-reduce:transition-none" style={{ left: part(x - WIDE / 2, W), top: part(y - WIDE * 0.875 * GROUND, H), width: part(WIDE, W), transform: `translate(${part(away, WIDE)}, ${part(away / 2, WIDE * 0.875)})` }}>
        {/* Everything on the line from tail to nose goes up as far as it is from the rear wheels, which is a skew in this picture. */}
        <div className="transition-transform duration-500 motion-reduce:transition-none" style={{ transformOrigin: `${50 + (((tail * 0.62) * ALONG) / WIDE) * 100}% 70%`, transform: on > 1 ? "skewY(-9deg)" : "skewY(0deg)" }}><CarSprite small model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} view="front" /></div></div>}
      <div className="absolute" style={{ left: part(left, W), top: part(top, H), width: part(w, W) }}><TowTruck level={truck} towing={on > 1} /></div>
    </div>
  );
}
