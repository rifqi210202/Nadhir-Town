// The Ferrari dealer: a showroom in town with five cars, and other ones every week.
// The line-up follows from the calendar, so it needs no server and everybody sees the same one.
import * as cat from "./catalog.ts";
import type { OwnedCar, Place, State } from "./engine.ts";
import { weekEnd, weekOf } from "./league.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

export const DEALER = "dealer-ferrari", SLOTS = 5;
/** Every car the dealer may show, two for each place: from the cheapest to the most wanted. So every week has something for every purse. */
export const pairs: [string, string][] = [["ferrari-308-1975", "ferrari-f355-1994"], ["ferrari-daytona-1968", "ferrari-testarossa-1984"], ["ferrari-f40-1987", "ferrari-purosangue-2022"], ["ferrari-458-2009", "ferrari-250-gto-1962"], ["ferrari-enzo-2002", "ferrari-laferrari-2013"]];
export const isDealers = (model: string) => pairs.some((p) => p.includes(model));
/** The paints of the week. Our own names. */
export const coats: { name: Text; paint: string }[] = [
  { name: ["Merah balap", "Racing red"], paint: "#d3121d" }, { name: ["Merah tua", "Deep red"], paint: "#8f1220" }, { name: ["Kuning cerah", "Bright yellow"], paint: "#f7c81a" }, { name: ["Hitam", "Black"], paint: "#1b1d21" }, { name: ["Putih", "White"], paint: "#f2f1ec" },
  { name: ["Perak", "Silver"], paint: "#b9c0c6" }, { name: ["Biru tua", "Deep blue"], paint: "#1f3f8f" }, { name: ["Biru langit", "Sky blue"], paint: "#69b4dc" }, { name: ["Hijau zaitun", "Olive green"], paint: "#4d6b3a" }, { name: ["Jingga", "Orange"], paint: "#ea6a1c" },
];
/** One car on show. `rim` is a set from the shop that comes with it for nothing. */
export type Offer = { model: string; paint: string; coat: Text; rim?: string };

/** The first week of the dealer. Weeks count from there. */
const FIRST = weekOf(Date.UTC(2026, 11, 21));
/** Every week all places change their car except at most one, so at least four of the five are new. Odd and even weeks have their own half of the paints, so a car that stays gets another one. */
export function lineup(week: number): Offer[] {
  const turns = pairs.map((_, i) => i % 2), to = Math.max(0, week - FIRST);
  for (let w = 1; w <= to; w++) { const stays = Math.floor(random(w * 613 + 29)() * (SLOTS + 1)); for (let i = 0; i < SLOTS; i++) if (i !== stays) turns[i] ^= 1; }
  const r = random(to * 977 + 11), deck = coats.filter((_, i) => i % 2 === to % 2).map((c) => ({ c, at: r() })).sort((a, b) => a.at - b.at).map((x) => x.c), one = Math.floor(r() * SLOTS), two = (one + 1 + Math.floor(r() * (SLOTS - 1))) % SLOTS;
  return pairs.map((p, i) => ({ model: p[turns[i]], paint: deck[i].paint, coat: deck[i].name, ...((i === one || i === two) && { rim: cat.rims[Math.floor(r() * cat.rims.length)].id }) }));
}
export const dealerNow = (now: number) => { const week = weekOf(now); return { week, ends: weekEnd(week), offers: lineup(week) }; };

/** Where the five stand, the dearest one in the middle, and what stands between them. */
export const SPOTS: [x: number, y: number][] = [[1, 1], [7, 1], [1, 8], [7, 8], [4, 5]];
const things: [string, number, number][] = [["plant", 5, 0], ["plant", 11, 0], ["plant", 0, 6], ["sofa", 9, 5], ["plant", 11, 11], ["trophy", 0, 11], ["drinks", 11, 4]];
export const host: cat.Look = { ...cat.DEFAULT_LOOK, skin: "#eebb8a", hair: "short", hairColor: "#2b2320", face: "smile", glasses: "square", top: "leather", bottom: "black", shoes: "boots" };
/** The showroom in the shape of a garage, so the same scene draws it. It is never saved: its wall is not one a player can have. */
export function showroom(offers: Offer[]): Pick<State, "name" | "lot" | "room" | "avatar"> & { cars: OwnedCar[]; items: State["items"] } {
  const put = (x: number, y: number): Place => ({ x, y, turn: 0 });
  return { name: "Ferrari", lot: 1, avatar: host, room: { floor: "showroom", wall: "dealer" as cat.RoomStyleId<"wall"> }, items: things.map(([item, x, y], i) => ({ id: `dealer-i${i}`, item, place: put(x, y) })),
    cars: offers.map((o, i) => ({ id: o.model, model: o.model, paint: o.paint, rim: o.rim, place: put(...SPOTS[i]) })) };
}
