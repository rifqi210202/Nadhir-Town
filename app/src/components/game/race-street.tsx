import type { PlaceId } from "@/game/story";

/** Pictures by scripts/towns: the long view of a town, and its street with the crowd, which repeats. */
export type RaceTown = PlaceId | "home" | "home-dusk" | "home-night";
export const streetTown = (time: "day" | "dusk" | "night" = "day"): RaceTown => time === "day" ? "home" : `home-${time}`;
const picture = (name: string) => `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}story/${name}.webp)`;
/** The road is the lower 60 percent. The street picture has 480 lines of road and above that 132 of crowd, the finish 240 of its board. */
const ROAD = 60, tall = (above: number) => `${(ROAD * (480 + above)) / 480}%`;

/** Two layers. The town behind slides a little as the car drives, the street with the crowd stays, and that gives the depth. */
export const RaceStreet = ({ town, shift }: { town: RaceTown; shift: number }) => (
  <div aria-hidden className="absolute inset-0 overflow-hidden bg-sky">
    <div className="absolute top-0 -right-[12%] left-0 bg-cover bg-[50%_30%] will-change-transform" style={{ bottom: `${ROAD}%`, backgroundImage: picture(`${town}-back`), transform: `translateX(${-shift * 10}%)` }} />
    <div className="absolute inset-x-0 bottom-0 bg-road" style={{ height: `${ROAD}%` }} />
    <div className="absolute inset-x-0 bottom-0 bg-size-[auto_100%] bg-center bg-repeat-x" style={{ height: tall(132), backgroundImage: picture(`${town}-road`) }} />
    <div className="absolute right-0 bottom-0 aspect-[210/720] bg-size-[100%_100%]" style={{ height: tall(240), backgroundImage: picture("finish") }} />
  </div>
);
