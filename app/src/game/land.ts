// Land in the town. A business of your own needs a plot first: until you buy it, only a sign stands there, and the building is not on the map.
// The owner of the game named three: the online taxi, the travel business and the tow truck. Everything else on the map is always there.
import type { State } from "./engine.ts";
import { TAXI } from "./taxi.ts";
import { TOW } from "./tow.ts";
import { TRAVEL } from "./travel.ts";

type Text = readonly [string, string];
export type LandId = "taxi" | "travel" | "tow";
export type Land = { id: LandId; name: Text; /** What you can do there. */ says: Text; level: number; price: number };
export const lands: Land[] = [
  { id: "taxi", name: ["Kantor taxi online", "Online taxi office"], says: ["Tarik penumpang kapan saja, tanpa batas dan tanpa bensin.", "Drive passengers whenever you like, without a limit and without fuel."], level: TAXI.level, price: 1000 },
  { id: "travel", name: ["Kantor travel", "Travel office"], says: ["Antar orang dari Jakarta ke Bandung dan sebaliknya. Satu Isuzu Elf sudah termasuk.", "Take people from Jakarta to Bandung and back. One Isuzu Elf comes with it."], level: TRAVEL.level, price: 2500 },
  { id: "tow", name: ["Garasi derek", "Tow truck yard"], says: ["Tolong mobil yang mogok di kota. Truk dereknya dibeli terpisah.", "Help cars that broke down in town. You buy the truck separately."], level: TOW.level, price: 1200 },
];
export const landOf = (id: LandId) => lands.find((l) => l.id === id)!;
export const hasLand = (s: Pick<State, "land">, id: LandId) => s.land.includes(id);
/** The land of a save from before land was sold: whoever already ran a business there keeps it for free. */
export const landInUse = (s: Pick<State, "taxi" | "travel" | "tow">): LandId[] => {
  const used: Record<LandId, boolean> = { taxi: s.taxi.rides > 0, travel: s.travel.trips > 0 || s.travel.vans.length > 1, tow: s.tow.truck > 0 };
  return lands.filter((l) => used[l.id]).map((l) => l.id);
};
export const isLand = (x: unknown): x is LandId[] => Array.isArray(x) && new Set(x).size === x.length && x.every((id) => lands.some((l) => l.id === id));
