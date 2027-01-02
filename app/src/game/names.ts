// Names for everything you own. A new one costs gems, going back to the first name is free, and it shows wherever the business is named, also on its sign.
import * as biz from "./biz.ts";
import { CINEMA } from "./cinema.ts";
import type { State } from "./engine.ts";
import { lands, standing, type LandId } from "./land.ts";

type Text = readonly [string, string];
export type ShopId = LandId | "cinema" | `biz:${biz.BizId}`;
export type NameId = "garage" | ShopId;
export const NAMES = { gems: 3, min: 3, max: 20 } as const;
export type Names = Partial<Record<NameId, string>>;
/** What a business is called before you give it a name of its own. */
const first: Partial<Record<NameId, Text>> = {
  garage: ["Bengkel Gembul", "Gembul Garage"], taxi: ["Taxi online", "Online taxi"], travel: ["Gembul Travel", "Gembul Travel"], tow: ["Mobil derek", "Tow truck"], hospital: ["Rumah Sakit Gembul", "Gembul Hospital"], truck: ["Nadh Truck", "Nadh Truck"], angkot: ["Garasi Angkot", "Angkot Garage"], bus: ["Terminal Bus", "Bus Terminal"],
  wash: ["Cuci Mobil Kinclong", "Kinclong Car Wash"], audio: ["Spesialis Audio Mobil", "Car Audio Specialist"], interior: ["Spesialis Interior Mobil", "Car Interior Specialist"], ac: ["Spesialis AC Adem Ayem", "Adem Ayem AC Specialist"], volt: ["Setrum Jaya Kelistrikan", "Setrum Jaya Electrics"], repair: ["Bengkel Sumber Waras", "Sumber Waras Workshop"], cinema: ["Bioskop Drive-in", "Drive-in Cinema"],
};
export const shopIds: ShopId[] = [...lands.map((l) => l.id), "cinema", ...biz.kinds.map((k) => `biz:${k.id}` as const)];
export const nameIds: NameId[] = ["garage", ...shopIds];
export const bizOf = (id: NameId) => (id.startsWith("biz:") ? (id.slice(4) as biz.BizId) : null);
export const firstName = (id: NameId): Text => first[id] ?? biz.kindOf(bizOf(id)!).name;
type Named = Pick<State, "names">;
/** The name you gave it, or nothing. */
export const ownName = (s: Named, id: NameId): string | undefined => s.names?.[id];
export const nameOf = (s: Named, id: NameId): Text => { const x = ownName(s, id); return x ? [x, x] : firstName(id); };
/** One space between words and none around them. */
export const tidy = (text: string) => text.replace(/\s+/g, " ").trim();
export const goodName = (x: unknown): x is string => typeof x === "string" && x === tidy(x) && [...x].length >= NAMES.min && [...x].length <= NAMES.max && /^[\p{L}\p{M}\p{N}&'.!\- ]+$/u.test(x) && /[\p{L}\p{N}]/u.test(x);
/** Is it yours, and does it stand? */
export function ownsShop(s: Pick<State, "land" | "business" | "level">, id: NameId, now: number) {
  const b = bizOf(id); if (b) { const p = biz.at(s, b); return !!p && biz.levelOf(s.business.plots[p], now) > 0; }
  return id === "garage" || (id === "cinema" ? s.level >= CINEMA.level : standing(s, id as LandId, now));
}
export const isNames = (x: unknown): x is Names => !!x && typeof x === "object" && !Array.isArray(x) && Object.entries(x).every(([id, n]) => nameIds.includes(id as NameId) && goodName(n));
