// The adventure passport: one stamp for every place you have been to, and a reward for every full page.
// Towns of the story and race places follow from what was won there, so old saves have them at once. Everything else is written down when it happens.
import { AUCTION, HALL } from "./auction.ts";
import { EV, spots, tours, trails, TRAIL } from "./catalog.ts";
import { DEALER } from "./dealer.ts";
import type { State } from "./engine.ts";
import { EXPO } from "./expo.ts";
import { neighbors } from "./hood.ts";
import { JUNK, YARD } from "./junkyard.ts";
import { CAFE, CAFE_NAME, KOPDAR } from "./kopdar.ts";
import { chapters, journeys, journeyOf, modes, roadOf } from "./story.ts";
import { seasonOf } from "./trail.ts";

type Text = readonly [string, string];
/** `been` lists places the save cannot know any other way. `stamps` has the time of every stamp, `done` the pages that were paid. */
export type Passport = { been: string[]; stamps: Record<string, number>; done: string[] };
export const NO_PASSPORT: Passport = { been: [], stamps: {}, done: [] };

export type PageId = "city" | "street" | "trips" | "one" | "two" | "map";
/** Where the button under an empty place leads. */
export type Way = "visit" | "race" | "tour" | "story" | "trail" | "expo";
export type Place = { id: string; page: PageId; /** The drawing on the stamp. */ art: string; name: Text; how: Text; way: Way; /** Not reachable below this level. */ level: number };
export type StampPage = { id: PageId; name: Text; note: Text; /** For one stamp. */ each: { coins: number; xp: number }; coins: number; credits: number; xp: number; places: Place[] };

const visit = (id: string, art: string, name: Text, level: number, how: Text = [`Kunjungi ${name[0]} lewat peta kunjungan.`, `Go to ${name[1]} on the map of places to visit.`]): Place => ({ id: `city:${id}`, page: "city", art, name, how, way: "visit", level });
const towns = (part: number): Place[] => chapters.flatMap((c, i) => (journeyOf(i) === part ? [{ id: `town:${c.place}`, page: part ? "two" : "one", art: c.place, name: c.town, how: [`Menangkan satu balapan cerita di ${c.town[0]}. Kalahkan juaranya untuk mendapat bintang, satu di setiap tingkat kesulitan.`, `Win a story race in ${c.town[1]}. Beat the champion for a star, one on every difficulty.`], way: "story", level: 1 } satisfies Place] : []));
const tripArt: Record<string, string> = { bandung: "bridge", jogja: "temple", bali: "gate" };

/** From the easiest to the one that takes the longest. */
export const stampPages: StampPage[] = [
  { id: "city", name: ["Keliling kota", "Around town"], note: ["Tetangga, dealer, dan gedung-gedung di kotamu.", "Neighbors, the dealer and the halls of your own town."], each: { coins: 50, xp: 5 }, coins: 1500, credits: 3, xp: 40, places: [
    ...neighbors.map((n) => visit(n.id, "house", [n.name, n.name], n.level, [`Kunjungi garasi ${n.name} lewat peta kunjungan.`, `Visit ${n.name}'s garage on the map of places to visit.`])),
    visit(DEALER, "dealer", ["Dealer Ferrari", "Ferrari Dealer"], 1), visit(YARD, "junk", ["Rongsokan", "Junkyard"], JUNK.level), visit(HALL, "gavel", ["Balai Lelang", "Auction Hall"], AUCTION.level), visit(CAFE, "cup", [CAFE_NAME, CAFE_NAME], KOPDAR.level),
    { ...visit("expo", "expo", ["Aula Pameran", "Expo Hall"], EXPO.level, ["Ikutkan mobilmu ke pameran mobil. Aulanya buka sekitar seminggu sekali.", "Enter a car in the exhibition. The hall opens about once a week."]), way: "expo" }] },
  { id: "street", name: ["Jalanan balap", "Race streets"], note: ["Menangkan satu balapan di setiap tempat.", "Win one race at every place."], each: { coins: 100, xp: 10 }, coins: 1200, credits: 2, xp: 40, places: spots.map((s) => ({ id: `street:${s.id}`, page: "street", art: `street-${s.id}`, name: s.name, how: [`Menangkan satu balapan di ${s.name[0]}.`, `Win one race at the ${s.name[1]}.`], way: "race", level: s.level })) },
  { id: "trips", name: ["Jalan-jalan jauh", "Long trips"], note: ["Antar penumpang sampai ke luar kota.", "Take passengers far out of town."], each: { coins: 200, xp: 20 }, coins: 1000, credits: 2, xp: 40, places: tours.map((x) => { const to: Text = [x.name[0].replace(/^Jalan-jalan ke /, ""), x.name[1].replace(/^Trip to /, "")]; return { id: `trip:${x.id}`, page: "trips", art: tripArt[x.id], name: [`Wisata ${to[0]}`, `${to[1]} Trip`], how: [`Ajak penumpang ke ${to[0]}, lalu ambil bayarannya setelah pulang.`, `Take passengers to ${to[1]} and collect the pay when the car is back.`], way: "tour", level: x.level }; }) },
  { id: "one", name: journeys[0].name, note: ["Sepuluh kota pertama di mode cerita.", "The first ten towns of the story."], each: { coins: 100, xp: 10 }, coins: 2500, credits: 4, xp: 80, places: towns(0) },
  { id: "two", name: journeys[1].name, note: ["Sepuluh kota berikutnya, sampai Kilometer Nol.", "Ten more towns, all the way to Kilometer Zero."], each: { coins: 150, xp: 10 }, coins: 4000, credits: 6, xp: 100, places: towns(1) },
  { id: "map", name: ["Peta petualangan", "Adventure maps"], note: ["Tiga peta datang bergantian, masing-masing 14 hari.", "Three maps take turns, 14 days each."], each: { coins: 150, xp: 10 }, coins: 5000, credits: 8, xp: 120, places: trails.flatMap((m) => m.parts.map((p, i): Place => ({ id: `map:${m.id}-${i}`, page: "map", art: `${m.id}-${i}`, name: p, how: [`Kalahkan ${m.bosses[i].name} di ujung ${p[0]}, di peta ${m.name[0]}.`, `Beat ${m.bosses[i].name} at the end of ${p[1]}, on the ${m.name[1]} map.`], way: "trail", level: TRAIL.level }))) },
];
export const places: Place[] = stampPages.flatMap((p) => p.places);
const byId = new Map(places.map((p) => [p.id, p]));
export const stampSpot = (id: string) => { const x = byId.get(id); if (!x) throw new Error(`Unknown place: ${id}`); return x; };
export const stampPage = (id: string) => { const x = stampPages.find((p) => p.id === id); if (!x) throw new Error(`Unknown page of the passport: ${id}`); return x; };
/** The stamp for a place on the map of the town, if there is one. */
export const cityStamp = (id: string) => (byId.has(`city:${id}`) ? `city:${id}` : null);

type Who = Pick<State, "passport" | "story" | "street">;
/** On how many difficulties the race at the start of a town (0) or its champion (1) was won. */
function wins(s: Who, id: string, champion: boolean) {
  if (!s.story.seed) return 0; const chapter = chapters.findIndex((c) => `town:${c.place}` === id);
  return modes.filter((m) => s.story.done[m.id] > 0 && s.story.done[m.id] > roadOf(s.story.seed, m.id).chapters[chapter].at(champion ? -1 : 0)!.index).length;
}
export const wasAt = (s: Who, p: Place) => s.passport.been.includes(p.id) || (p.page === "street" ? ((s.street[p.id.slice(7)] ?? 0) > 0 || (s.street[EV + p.id.slice(7)] ?? 0) > 0) : p.way === "story" && wins(s, p.id, false) > 0);
/** Champions beaten in a town, one star for every difficulty. */
export const starsOf = (s: Who, p: Place) => (p.way === "story" ? wins(s, p.id, true) : 0);
export const stampOf = (s: Pick<State, "passport">, p: Place): number | undefined => s.passport.stamps[p.id];
/** Been there, and the stamp is not in the book yet. */
export const freshIn = (s: Who, p: StampPage) => p.places.filter((x) => !stampOf(s, x) && wasAt(s, x));
export const stamped = (s: Pick<State, "passport">, p?: StampPage) => (p?.places ?? places).filter((x) => stampOf(s, x)).length;
export const bookPage = (s: Pick<State, "passport">, p: StampPage): "open" | "ready" | "claimed" => (s.passport.done.includes(p.id) ? "claimed" : stamped(s, p) === p.places.length ? "ready" : "open");
/** Stamps to press and rewards to take. */
export const passportCalls = (s: Who) => stampPages.reduce((n, p) => n + freshIn(s, p).length + (bookPage(s, p) === "ready" ? 1 : 0), 0);

export type Cover = { at: number; id: string; name: Text };
/** The book gets another cover with more stamps. */
export const covers: Cover[] = [
  { at: 0, id: "green", name: ["Paspor Hijau", "Green Passport"] }, { at: 10, id: "blue", name: ["Paspor Biru", "Blue Passport"] }, { at: 20, id: "red", name: ["Paspor Merah", "Red Passport"] },
  { at: 35, id: "purple", name: ["Paspor Ungu", "Purple Passport"] }, { at: places.length, id: "gold", name: ["Paspor Emas", "Golden Passport"] }];
export const coverOf = (n: number) => covers.findLast((c) => n >= c.at)!;

/** Writes down a visit. A second one changes nothing. */
export function arrive(s: Pick<State, "passport">, id: string) { if (!s.passport.been.includes(id)) s.passport.been.push(stampSpot(id).id); }
/** The first passport of a save from before there was one: what can still be told from it. */
export function firstPassport(s: State): Passport {
  const been = neighbors.filter((n) => s.hood.friends[n.id] > 0).map((n) => `city:${n.id}`); if (s.expo.entry) been.push("city:expo");
  const map = trails[Math.max(0, s.trail.season) % trails.length]; if (s.trail.season >= 0) map.parts.forEach((_, i) => { if (s.trail.picks.length >= (i + 1) * 10) been.push(`map:${map.id}-${i}`); });
  return { ...structuredClone(NO_PASSPORT), been };
}
/** The place on the adventure map whose last step was just taken. */
export const trailPlace = (now: number, step: number) => (step % 10 === 9 ? `map:${trails[seasonOf(now) % trails.length].id}-${Math.floor(step / 10)}` : null);
