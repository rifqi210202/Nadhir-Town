import type { ClimateId } from "@/game/climate";
import type { PlaceId } from "@/game/story";
import type { RefObject } from "react";

/** Pictures by scripts/towns: the long view of a town, and its street with the crowd, which repeats. */
export type RaceTown = PlaceId | "home" | "home-dusk" | "home-night";
export const streetTown = (time: "day" | "dusk" | "night" = "day"): RaceTown => time === "day" ? "home" : `home-${time}`;
export const picture = (name: string) => `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}story/${name}.webp)`;
/** The road is the lower 60 percent. The street picture has 480 lines of road and above that 132 of crowd, the finish 240 of its board. */
const ROAD = 60, tall = (above: number) => `${(ROAD * (480 + above)) / 480}%`;

/** How fast both cars drive past the street in m/s, and in how many ms they reach the finish, or -1 when that is not known yet. The race writes it on every picture. The Android app lets the street roll by with it, here the street stays. */
export type Ride = { v: number; left: number };

/** Two layers. The town behind slides a little as the car drives, the street with the crowd stays, and that gives the depth. */
/** The town and the road take on the colors of the season. The pictures themselves stay the same. */
export const tone: Record<ClimateId, { back: string; road?: string; wash: string }> = {
  rain: { back: "saturate(.8) brightness(.86)", road: "brightness(.84) contrast(1.06)", wash: "linear-gradient(rgb(40 80 130 / .22), transparent 40%, rgb(150 200 235 / .2) 70%, rgb(150 200 235 / .3))" },
  dry: { back: "sepia(.4) saturate(1.45) brightness(1.06)", road: "sepia(.18) brightness(1.06)", wash: "radial-gradient(circle at 14% 0, rgb(255 244 180 / .75), rgb(255 220 110 / .24) 24%, transparent 58%)" },
  autumn: { back: "sepia(.5) saturate(1.8) hue-rotate(-14deg)", wash: "linear-gradient(rgb(255 150 50 / .16), transparent 60%)" },
  snow: { back: "saturate(.5) brightness(1.2)", road: "saturate(.7) brightness(1.12)", wash: "linear-gradient(rgb(226 240 252 / .28), rgb(240 248 255 / .2) 37%, rgb(255 255 255 / .9) 39%, rgb(250 253 255 / .85) 43%, rgb(240 248 255 / .24) 50%, rgb(240 248 255 / .14) 66%, rgb(240 248 255 / .3) 84%, rgb(255 255 255 / .92) 93%)" },
  spring: { back: "saturate(1.12) brightness(1.04)", wash: "linear-gradient(rgb(255 190 218 / .24), transparent 50%)" },
};
export const RaceStreet = ({ town, shift, climate }: { town: RaceTown; shift: number; climate: ClimateId; ride?: RefObject<Ride> }) => (
  <div aria-hidden className="absolute inset-0 overflow-hidden bg-sky">
    <div className="absolute top-0 -right-[12%] left-0 bg-cover bg-[50%_30%] will-change-transform" style={{ bottom: `${ROAD}%`, backgroundImage: picture(`${town}-back`), filter: tone[climate].back, transform: `translateX(${-shift * 10}%)` }} />
    <div className="absolute inset-x-0 bottom-0 bg-road" style={{ height: `${ROAD}%` }} />
    <div className="absolute inset-x-0 bottom-0 bg-size-[auto_100%] bg-center bg-repeat-x" style={{ height: tall(132), backgroundImage: picture(`${town}-road`), filter: tone[climate].road }} />
    <div className="absolute inset-0" style={{ background: climate === "dry" && town.endsWith("-night") ? undefined : tone[climate].wash }} />
    <div className="absolute right-0 bottom-0 aspect-[210/720] bg-size-[100%_100%]" style={{ height: tall(240), backgroundImage: picture("finish") }} />
  </div>
);
