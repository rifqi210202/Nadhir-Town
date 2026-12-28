// The drive-in cinema. Pick a film, park the cars of the audience so everybody can see the screen, and bring snacks while the film runs.
// Who comes, what they wish for and what they order all follow from the seed of a show, so the window only draws. The money is decided in engine.ts.
import { at, levelOf } from "./biz.ts";
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { neighbors } from "./hood.ts";
import { dayNumber, members } from "./kopdar.ts";
import type { Seen } from "./people.ts";
import { random } from "./race.ts";

type Text = readonly [string, string];
/** `perDay` shows a day. `tip` is a share of the ticket: for a wish that came true, and for a film the guest loves. A guest who sees nothing pays `blind`. Times are in ms. */
export const CINEMA = { level: 7, perDay: 4, rows: 3, cols: 3, perLevel: 0.04, tip: 0.3, blind: 0.4, least: 5, first: 1800, every: 2100, wait: 8500, gems: 1, screen: 0.12, stand: 0.1, biz: 0.04, stars: [0.75, 0.95] } as const;

export type Genre = "comedy" | "horror" | "race" | "adventure" | "love" | "cartoon" | "space" | "west";
export const genres: { id: Genre; name: Text }[] = [
  { id: "comedy", name: ["Lucu", "Comedy"] }, { id: "horror", name: ["Horor", "Horror"] }, { id: "race", name: ["Balapan", "Racing"] }, { id: "adventure", name: ["Petualangan", "Adventure"] },
  { id: "love", name: ["Cinta", "Romance"] }, { id: "cartoon", name: ["Kartun", "Cartoon"] }, { id: "space", name: ["Luar angkasa", "Space"] }, { id: "west", name: ["Koboi", "Western"] },
];
export const genre = (id: Genre) => genres.find((g) => g.id === id)!;
export type Film = { id: string; name: Text; line: Text; genre: Genre; level: number; /** What it costs to borrow the film for one show. */ rent: number; ticket: number };
/** All of them are made up. Saves keep the ids. */
export const films: Film[] = [
  { id: "flat", name: ["Ban Kempes di Malam Minggu", "Flat Tire on Saturday Night"], line: ["Dongkraknya hilang, pacarnya datang.", "The jack is gone and the date is here."], genre: "comedy", level: 7, rent: 0, ticket: 18 },
  { id: "trunk", name: ["Hantu Bagasi Nomor 13", "The Ghost in Trunk 13"], line: ["Jangan dibuka kalau ada yang mengetuk.", "If something knocks, do not open it."], genre: "horror", level: 7, rent: 40, ticket: 22 },
  { id: "bend", name: ["Kilat di Tikungan Terakhir", "Lightning in the Last Bend"], line: ["Satu lap, dua saudara, nol rem.", "One lap, two brothers, no brakes."], genre: "race", level: 9, rent: 60, ticket: 25 },
  { id: "dragon", name: ["Naga Penjaga Gunung", "The Dragon on the Mountain"], line: ["Peta itu tidak menyebut soal naga.", "The map said nothing about a dragon."], genre: "adventure", level: 13, rent: 100, ticket: 29 },
  { id: "light", name: ["Cinta di Lampu Merah", "Love at the Red Light"], line: ["Semoga lampunya tidak pernah hijau.", "May it never turn green."], genre: "love", level: 18, rent: 150, ticket: 33 },
  { id: "robot", name: ["Robi si Robot Montir", "Robi the Robot Mechanic"], line: ["Bautnya longgar, hatinya tidak.", "A loose screw and a big heart."], genre: "cartoon", level: 25, rent: 220, ticket: 38 },
  { id: "moon", name: ["Numpang Parkir di Bulan", "Parking on the Moon"], line: ["Ongkos parkirnya satu bintang per jam.", "It costs one star an hour."], genre: "space", level: 35, rent: 320, ticket: 43 },
  { id: "sheriff", name: ["Sheriff Kuda Besi", "The Iron Horse Sheriff"], line: ["Kota ini terlalu kecil untuk dua klakson.", "This town is too small for two horns."], genre: "west", level: 48, rent: 450, ticket: 49 },
];
export const film = (id: string) => { const f = films.find((x) => x.id === id); if (!f) throw new Error(`Unknown film: ${id}`); return f; };

export type SnackId = "popcorn" | "tea" | "corn" | "satay" | "ice";
/** `stand`: the level the snack stand needs. */
export const snacks: { id: SnackId; name: Text; price: number; stand: number }[] = [
  { id: "popcorn", name: ["Popcorn", "Popcorn"], price: 10, stand: 0 }, { id: "tea", name: ["Es teh", "Iced tea"], price: 8, stand: 0 }, { id: "corn", name: ["Jagung bakar", "Grilled corn"], price: 12, stand: 0 },
  { id: "satay", name: ["Sate ayam", "Chicken satay"], price: 17, stand: 1 }, { id: "ice", name: ["Es krim", "Ice cream"], price: 15, stand: 2 },
];
export const snack = (id: SnackId) => snacks.find((x) => x.id === id)!;

export type UpId = "lot" | "screen" | "stand";
export const ups: { id: UpId; name: Text; note: Text; steps: { level: number; price: number }[] }[] = [
  { id: "lot", name: ["Tempat parkir", "Parking lot"], note: ["Satu lajur lagi, jadi 12 mobil muat.", "One more lane, room for 12 cars."], steps: [{ level: 11, price: 8000 }] },
  { id: "screen", name: ["Layar", "Screen"], note: ["Layar makin besar, tiketnya naik 12%.", "A bigger screen, tickets go up by 12%."], steps: [{ level: 8, price: 3000 }, { level: 15, price: 9000 }, { level: 26, price: 22000 }, { level: 40, price: 50000 }] },
  { id: "stand", name: ["Warung jajan", "Snack stand"], note: ["Jajanan 10% lebih mahal, dan penonton lebih sabar.", "Snacks cost 10% more, and guests wait longer."], steps: [{ level: 9, price: 2500 }, { level: 16, price: 8000 }, { level: 28, price: 20000 }, { level: 42, price: 45000 }] },
];
export const up = (id: UpId) => { const u = ups.find((x) => x.id === id); if (!u) throw new Error(`Unknown upgrade: ${id}`); return u; };

/** 0 low, 1 in between, 2 tall. A taller car in front hides the screen. */
const low = ["mazda-rx7", "toyota-supra", "porsche", "lamborghini", "ferrari", "nissan", "honda-nsx", "ford-mustang", "ford-gran", "dodge", "plymouth", "chevrolet"], high = ["vw-kombi", "toyota-kijang", "toyota-hilux", "toyota-veloz", "toyota-fortuner", "toyota-alphard", "suzuki-jimny", "honda-cr-v"];
export const heightOf = (model: string): 0 | 1 | 2 => (model === "ferrari-purosangue-2022" ? 1 : high.some((x) => model.startsWith(x)) ? 2 : low.some((x) => model.startsWith(x)) ? 0 : 1);
export const heights: Text[] = [["Rendah", "Low"], ["Sedang", "Medium"], ["Tinggi", "Tall"]];

/** Everybody who may come: the neighbors and the people from the coffee shop. */
export type Person = { id: string; name: string; look: cat.Look; car: Seen };
export const people: Person[] = [...neighbors.map((n) => { const own = cat.racer(n.id), c = n.cars[0]; return { id: n.id, name: n.name, look: n.look, car: { model: c.model ?? own.car, paint: c.paint ?? own.paint, rim: c.rim, fit: c.fit } }; }), ...members.map((m) => ({ id: m.id, name: m.name, look: m.look, car: m.car }))];
/** What somebody loves never changes, so you can get to know them. */
export const loves = (id: string): Genre => genres[people.findIndex((p) => p.id === id) * 3 % genres.length].id;

/** Lanes go from left to right with the snack stand on the right, rows from the screen to the back. Spot 0 is the front left. */
export const spotAt = (cols: number, spot: number) => ({ col: spot % cols, row: Math.floor(spot / cols) });
export type Wish = { kind: "front" | "back" | "stand" } | { kind: "friend"; who: number };
export type Guest = { p: Person; height: 0 | 1 | 2; wish?: Wish };
export type Order = { guest: number; item: SnackId; /** When it comes, from the start of the film. */ at: number };
export type Show = { id: string; film: string; seed: number; cols: number; guests: number; stand: number };
export type Cinema = { day: string; used: number; /** All shows ever. */ n: number; /** The films of today. */ ran: string[]; open: Show | null; up: Record<UpId, number>; /** The most stars every film got. */ best: Record<string, number> };
export const NO_CINEMA: Cinema = { day: "", used: 0, n: 0, ran: [], open: null, up: { lot: 0, screen: 0, stand: 0 }, best: {} };
type Has = Pick<State, "cinema">;

export const colsOf = (s: Has) => CINEMA.cols + s.cinema.up.lot;
export const showsLeft = (s: Has, day: string) => CINEMA.perDay - (s.cinema.day === day ? s.cinema.used : 0);
/** Everybody talks about one kind of film today, among those you can show. */
export function hotToday(level: number, now: number): Genre { const list = films.filter((f) => f.level <= Math.max(level, CINEMA.level)); return list[Math.floor(random(dayNumber(now) * 37 + 11)() * list.length)].genre; }
/** The lot is full for a new film and for the talk of the day. Showing the same film twice on a day brings fewer cars. */
export function crowdOf(s: Has, f: Film, hot: Genre, day: string) { const full = colsOf(s) * CINEMA.rows, again = s.cinema.day === day && s.cinema.ran.includes(f.id); return Math.max(CINEMA.least, full - (f.genre === hot || !(f.id in s.cinema.best) ? 0 : 2) - (again ? 2 : 0)); }

/** The audience. The cars are first parked the right way, the wishes are read off from that, and then everybody mixes in the queue. So there is always a way. */
export function guestsOf(x: Pick<Show, "seed" | "cols" | "guests">): Guest[] {
  const r = random(x.seed * 7 + 3), mix = <T,>(l: T[]) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const come = mix(people).slice(0, x.guests).map((p): Guest => ({ p, height: heightOf(p.car.model) })), full = Math.floor(x.guests / x.cols), over = mix(Array.from({ length: x.cols }, (_, i) => i)).slice(0, x.guests % x.cols), place: number[] = [];
  let next = 0; for (let col = 0; col < x.cols; col++) { const n = full + (over.includes(col) ? 1 : 0); come.slice(next, next + n).map((g, i) => ({ g, i: next + i })).sort((a, b) => a.g.height - b.g.height).forEach(({ i }, row) => { place[i] = row * x.cols + col; }); next += n; }
  const queue = mix(come.map((_, i) => i)), where = queue.map((i) => place[i]), guests = queue.map((i) => ({ ...come[i] }));
  for (const i of mix(guests.map((_, i) => i))) {
    if (guests.filter((g) => g.wish).length >= Math.ceil(x.guests / 2)) break;
    const { col, row } = spotAt(x.cols, where[i]), beside = where.findIndex((w, j) => j !== i && Math.floor(w / x.cols) === row && Math.abs((w % x.cols) - col) === 1 && !guests[j].wish), can: Wish[] = [];
    if (row === 0) can.push({ kind: "front" }); if (row === CINEMA.rows - 1) can.push({ kind: "back" }); if (col === x.cols - 1) can.push({ kind: "stand" }); if (beside >= 0) can.push({ kind: "friend", who: beside });
    if (can.length) guests[i].wish = can[Math.floor(r() * can.length)];
  }
  return guests;
}
/** For every guest whether they see the screen and got their wish. `spots` says where everybody stands, null is still in the queue. */
export function seatsOf(guests: Guest[], cols: number, spots: (number | null)[]) {
  return guests.map((g, i) => {
    const spot = spots[i]; if (spot === null) return { see: false, wish: false }; const { col, row } = spotAt(cols, spot), beside = (o: number | null) => { const f = o === null ? null : spotAt(cols, o); return !!f && f.row === row && Math.abs(f.col - col) === 1; };
    const see = !guests.some((o, j) => { const s = spots[j]; return j !== i && s !== null && s % cols === col && Math.floor(s / cols) < row && o.height > g.height; }), w = g.wish;
    const wish = !!w && (w.kind === "friend" ? beside(spots[w.who]) : w.kind === "front" ? row === 0 : w.kind === "back" ? row === CINEMA.rows - 1 : col === cols - 1);
    return { see, wish };
  });
}
/** The parking man fills what is left. He only looks at heights, so wishes are up to luck. */
export function parkRest(guests: Guest[], cols: number, spots: (number | null)[]): number[] {
  const out = [...spots], sees = () => seatsOf(guests, cols, out).filter((x) => x.see).length, free = Array.from({ length: cols * CINEMA.rows }, (_, i) => i).filter((s) => !out.includes(s));
  for (const i of guests.map((_, i) => i).filter((i) => out[i] === null).sort((a, b) => guests[a].height - guests[b].height)) {
    let best = free[0], most = -1; for (const s of free) { out[i] = s; const n = sees(); if (n > most) { most = n; best = s; } }
    out[i] = best; free.splice(free.indexOf(best), 1);
  }
  return out as number[];
}
/** Everybody gets hungry once. */
export function ordersOf(x: Show): Order[] {
  const r = random(x.seed * 13 + 5), list = snacks.filter((k) => k.stand <= x.stand), who = Array.from({ length: x.guests }, (_, i) => i); for (let i = who.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [who[i], who[j]] = [who[j], who[i]]; }
  return who.map((guest, i) => ({ guest, item: list[Math.floor(r() * list.length)].id, at: CINEMA.first + i * CINEMA.every }));
}
export const patience = (x: Pick<Show, "stand">) => CINEMA.wait + x.stand * 750;
export const lengthOf = (x: Show) => CINEMA.first + (x.guests - 1) * CINEMA.every + patience(x);

export type Bill = { stars: number; see: number; wishes: number; wished: number; fans: number; served: number; tickets: number; tips: number; snacks: number; coins: number; xp: number };
/** How much more a ticket brings: the screen, and the drive-in of the business town that sends people over. */
export const moreFor = (s: Pick<State, "cinema" | "business">, now: number) => { const p = at(s, "drive"); return 1 + s.cinema.up.screen * CINEMA.screen + (p ? levelOf(s.business.plots[p], now) * CINEMA.biz : 0); };
export const ticketOf = (s: Pick<State, "cinema" | "business" | "level">, f: Film, now: number) => Math.round(f.ticket * (1 + CINEMA.perLevel * (s.level - 1)) * moreFor(s, now));
/** `served` lists the orders that arrived in time. */
export function billOf(s: Pick<State, "cinema" | "business" | "level">, x: Show, spots: number[], served: number[], now: number): Bill {
  const guests = guestsOf(x), f = film(x.film), seats = seatsOf(guests, x.cols, spots), orders = ordersOf(x), ticket = ticketOf(s, f, now), fan = guests.map((g) => loves(g.p.id) === f.genre);
  const see = seats.filter((q) => q.see).length, wishes = seats.filter((q) => q.wish).length, wished = guests.filter((g) => g.wish).length, tickets = see * ticket + Math.round((x.guests - see) * ticket * CINEMA.blind), tips = Math.round((wishes + fan.filter((y, i) => y && seats[i].see).length) * ticket * CINEMA.tip);
  const sold = Math.round(served.reduce((n, i) => n + snack(orders[i].item).price, 0) * (1 + CINEMA.perLevel * (s.level - 1)) * (1 + x.stand * CINEMA.stand)), share = (see + wishes + served.length) / (x.guests + wished + orders.length), stars = share >= CINEMA.stars[1] ? 3 : share >= CINEMA.stars[0] ? 2 : 1;
  return { stars, see, wishes, wished, fans: fan.filter(Boolean).length, served: served.length, tickets, tips, snacks: sold, coins: tickets + tips + sold, xp: x.guests * 2 + stars * 6 };
}
/** A show is waiting, or nothing was shown today. */
export const cinemaCalls = (s: Pick<State, "cinema" | "level">, day: string) => s.level >= CINEMA.level && (!!s.cinema.open || showsLeft(s, day) === CINEMA.perDay);

const whole = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max;
/** Whether a save holds a cinema this game could have made. */
export function isCinema(c: Cinema): boolean {
  const o = c?.open; if (!c || typeof c.day !== "string" || !whole(c.used, CINEMA.perDay) || !whole(c.n, 1e9) || !c.up || !c.best || !Array.isArray(c.ran)) return false;
  if (!ups.every((u) => whole(c.up[u.id], u.steps.length)) || !c.ran.every((id) => films.some((f) => f.id === id)) || !Object.entries(c.best).every(([id, n]) => films.some((f) => f.id === id) && whole(n, 3) && n > 0)) return false;
  return o === null || (!!o && typeof o.id === "string" && films.some((f) => f.id === o.film) && whole(o.seed, 2 ** 31) && [CINEMA.cols, CINEMA.cols + 1].includes(o.cols) && whole(o.guests, o.cols * CINEMA.rows) && o.guests >= CINEMA.least && whole(o.stand, up("stand").steps.length));
}
