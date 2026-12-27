// The photo album: which photos fill its pages, and what a full page pays. The pictures themselves lie in the browser, see album-shelf.ts.
// The save only remembers which photo filled a place, so a page stays full after its photo was thrown away.
import { rarities, carModel, type Rarity } from "./catalog.ts";
import { climateNow, climates, type ClimateId } from "./climate.ts";
import type { State } from "./engine.ts";
import { seasonOn, seasons, type SeasonId } from "./season.ts";
import { chapters, type PlaceId } from "./story.ts";

type Text = readonly [string, string];
/** How many photos fit, and how long the words under one may be. */
export const ALBUM = { room: 60, words: 60 };
export const photoShapes = ["square", "story", "wide"] as const, photoMoods = ["day", "dusk", "night"] as const;
/** What the player chose at the camera. A car is always photographed in one of the towns of the story. */
export type Shot = { shape: (typeof photoShapes)[number]; me: boolean } & ({ kind: "garage"; mood: (typeof photoMoods)[number] } | { kind: "car"; car: string; place: PlaceId });
/** What can be seen in it. */
type Seen = { shot: Shot; cars: number; rarity?: Rarity; climate: ClimateId; season?: SeasonId };

export const placeName = (id: PlaceId) => chapters.find((c) => c.place === id)!.town;
export const photoPlaces: PlaceId[] = chapters.map((c) => c.place);

export type Slot = { id: string; name: Text; fits: (x: Seen) => boolean };
export type Page = { id: string; name: Text; note: Text; slots: Slot[]; coins: number; xp: number; credits: number };
const garage = (x: Seen) => x.shot.kind === "garage", at = (id: PlaceId): Slot => ({ id, name: placeName(id), fits: ({ shot }) => shot.kind === "car" && shot.place === id });
const mood = (id: (typeof photoMoods)[number], name: Text): Slot => ({ id, name, fits: ({ shot }) => shot.kind === "garage" && shot.mood === id });
/** From the easiest to the one that takes a year. */
export const pages: Page[] = [
  { id: "first", name: ["Album pertama", "The first album"], note: ["Empat foto untuk memulai.", "Four photos to get going."], coins: 300, xp: 10, credits: 1, slots: [
    { id: "garage", name: ["Garasimu", "Your garage"], fits: garage }, { id: "car", name: ["Satu mobil", "One car"], fits: (x) => !garage(x) },
    { id: "me", name: ["Avatarmu ikut", "With your avatar"], fits: (x) => x.shot.me }, { id: "wide", name: ["Foto lebar", "A wide photo"], fits: (x) => x.shot.shape === "wide" }] },
  { id: "light", name: ["Siang sampai malam", "From day to night"], note: ["Garasi yang sama, tiga suasana.", "The same garage in three moods."], coins: 300, xp: 10, credits: 1, slots: [mood("day", ["Siang", "Day"]), mood("dusk", ["Senja", "Dusk"]), mood("night", ["Malam", "Night"])] },
  { id: "west", name: ["Keliling barat", "Around the west"], note: ["Foto mobilmu di enam kota ini.", "Photograph your cars in these six towns."], coins: 600, xp: 20, credits: 1, slots: (["zero", "clock", "city", "tea", "temple", "lantern"] as const).map(at) },
  { id: "east", name: ["Keliling timur", "Around the east"], note: ["Lanjutkan perjalanannya sampai Papua.", "Travel on, all the way to Papua."], coins: 600, xp: 20, credits: 1, slots: (["gate", "toraja", "komodo", "fort", "isles", "snow"] as const).map(at) },
  { id: "crowd", name: ["Garasi ramai", "A full garage"], note: ["Tata mobilmu di garasi, lalu foto semuanya.", "Put your cars in the garage and get them all in."], coins: 1500, xp: 40, credits: 3, slots: [3, 6, 10].map((n): Slot => ({ id: `cars-${n}`, name: [`${n} mobil`, `${n} cars`], fits: (x) => garage(x) && x.cars >= n })) },
  { id: "climate", name: ["Lima musim", "Five seasons"], note: ["Foto garasimu di setiap musim. Musim berganti tiap 3 hari.", "Photograph your garage in every season. They change every 3 days."], coins: 1500, xp: 40, credits: 4, slots: climates.map((c): Slot => ({ id: c.id, name: c.name, fits: (x) => garage(x) && x.climate === c.id })) },
  { id: "rare", name: ["Dari biasa sampai legenda", "From common to legendary"], note: ["Foto satu mobil dari setiap kelangkaan.", "Photograph one car of every rarity."], coins: 3000, xp: 80, credits: 5, slots: rarities.map((r): Slot => ({ id: r.id, name: r.name, fits: (x) => x.rarity === r.id })) },
  { id: "feast", name: ["Hari raya", "Holidays"], note: ["Garasimu dihias saat acara. Foto sebelum acaranya lewat.", "Your garage is decorated for these. Take the photo before they are over."], coins: 2500, xp: 60, credits: 6, slots: Object.values(seasons).map((e): Slot => ({ id: e.id, name: e.name, fits: (x) => garage(x) && x.season === e.id })) },
];
export const page = (id: string) => { const x = pages.find((p) => p.id === id); if (!x) throw new Error(`Unknown page: ${id}`); return x; };
const key = (p: Page, s: Slot) => `${p.id}.${s.id}`;
export const slotKeys: string[] = pages.flatMap((p) => p.slots.map((s) => key(p, s)));

/** `slots` holds the photo in every place that was filled, `done` the pages that were paid. */
export type Album = { last: string; slots: Record<string, string>; done: string[] };
export const NO_ALBUM: Album = { last: "", slots: {}, done: [] };
type Who = Pick<State, "album">;
export const photoIn = (s: Who, p: Page, x: Slot): string | undefined => s.album.slots[key(p, x)];
export const filled = (s: Who, p: Page) => p.slots.filter((x) => photoIn(s, p, x)).length;
export const pageState = (s: Who, p: Page): "open" | "ready" | "claimed" => (s.album.done.includes(p.id) ? "claimed" : filled(s, p) === p.slots.length ? "ready" : "open");
/** Full pages whose reward waits. */
export const pagesReady = (s: Who) => pages.filter((p) => pageState(s, p) === "ready").length;

/** Whether the camera of this player can take it. */
export const canShoot = (s: Pick<State, "cars">, x: Shot) => photoShapes.includes(x.shape) && typeof x.me === "boolean" && (x.kind === "garage" ? photoMoods.includes(x.mood) : x.kind === "car" && photoPlaces.includes(x.place) && s.cars.some((c) => c.id === x.car));
/** Puts a new photo into every empty place it fits. Gives back the pages it helped, and changes `s.album` only. */
export function paste(s: Pick<State, "album" | "cars">, id: string, shot: Shot, now: number): string[] {
  const car = shot.kind === "car" ? s.cars.find((c) => c.id === shot.car) : undefined, seen: Seen = { shot, cars: s.cars.filter((c) => c.place).length, rarity: car && carModel(car.model).rarity, climate: climateNow(now).climate.id, season: seasonOn(now)?.season.id };
  return pages.filter((p) => { const fresh = p.slots.filter((x) => !photoIn(s, p, x) && x.fits(seen)); for (const x of fresh) s.album.slots[key(p, x)] = id; return fresh.length > 0; }).map((p) => p.id);
}
