// The bag: things you take along and look at again at home. A new kind of thing is one more line in `BagItem`, a check in `fits` and a section in bag-window.tsx.
import { isDealer } from "./dealership.ts";
import { fairAt, isBooth } from "./fair.ts";
import type { State } from "./engine.ts";

/** A price list as it was on the day you took it. The prices follow from the brand and the day, see `priceList` in fair.ts, so only those are saved. */
export type BrochureItem = { kind: "brochure"; brand: string; place: "fair" | "room"; at: number };
export type BagItem = BrochureItem;
export type Bag = { items: BagItem[] };
export const EMPTY_BAG: Bag = { items: [] };
const dayOf = (at: number) => Math.floor(at / 86_400_000);
export const brochures = (s: Pick<State, "bag">) => s.bag.items.filter((x) => x.kind === "brochure");
/** The one of this brand and place that is in the bag. There is never more than one: a new one takes the place of the old one. */
export const brochureOf = (s: Pick<State, "bag">, brand: string, place: BrochureItem["place"]) => brochures(s).find((x) => x.brand === brand && x.place === place);
/** Whether today's price list is in the bag already. */
export const hasToday = (s: Pick<State, "bag">, brand: string, place: BrochureItem["place"], now: number) => { const x = brochureOf(s, brand, place); return !!x && dayOf(x.at) === dayOf(now); };
/** Whether there is such a price list at all: in the showrooms always, at the show while it is open. */
export const given = (brand: string, place: string, at: number) => (place === "room" ? isDealer(brand) : place === "fair" && isBooth(brand) && fairAt(at).open);
const fits = (x: BagItem) => !!x && x.kind === "brochure" && Number.isFinite(x.at) && x.at > 0 && given(x.brand, x.place, x.at);
export const isBag = (b: unknown): b is Bag => { const x = b as Bag; return !!x && Array.isArray(x.items) && x.items.every(fits) && new Set(x.items.map((i) => `${i.kind}:${i.brand}:${i.place}`)).size === x.items.length; };
