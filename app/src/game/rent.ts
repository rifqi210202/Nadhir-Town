// Renting out your cars. People from the coffee meets ask for a car for some hours. Any car will do, and the one they dream of pays more.
// Who asks follows from the calendar, so only the cars that are out, the stars and the people already served are saved.
import * as cat from "./catalog.ts";
import { carWorth, tripOf, type OwnedCar, type State, type Trip } from "./engine.ts";
import { member, members } from "./kopdar.ts";
import { random } from "./race.ts";
import { dirtLevel } from "./wash.ts";

type Text = readonly [string, string];
const HOUR = 3_600_000;
/** `slots`: the level at which one more car can be out. `tick`: how long the same people wait. The shares go on top of the plain price. */
export const RENT = { level: 4, slots: [4, 8, 13, 20, 28], tick: 4 * HOUR, people: 4, fits: 0.4, clean: 0.1 } as const;
/** `times` is how many hours of the plain price it pays: a long one pays less per hour, but asks for less attention. */
export const terms = [{ hours: 2, times: 2, fuel: 1, xp: 25 }, { hours: 6, times: 4.5, fuel: 2, xp: 55 }, { hours: 12, times: 7, fuel: 3, xp: 90 }, { hours: 24, times: 11, fuel: 4, xp: 150 }] as const;

const car = cat.carModel;
export type Wish = { id: string; name: Text; note: Text; fits: (model: string) => boolean };
export const wishes: Wish[] = [
  { id: "family", name: ["Muat keluarga", "Room for a family"], note: ["Mertua, anak, dan rice cooker harus ikut semua.", "My parents, the kids and the rice cooker all have to fit."], fits: (m) => cat.seatsIn(m) >= 4 },
  { id: "classic", name: ["Mobil klasik", "A classic car"], note: ["Mau foto pernikahan bergaya tempo dulu.", "We want wedding pictures in the old style."], fits: (m) => car(m).class === "classic" },
  { id: "muscle", name: ["Mobil muscle", "A muscle car"], note: ["Reuni sekolah. Suaranya harus terdengar sebelum aku sampai.", "A school reunion. They must hear me before they see me."], fits: (m) => car(m).class === "muscle" },
  { id: "sport", name: ["Mobil sport", "A sports car"], note: ["Sekali ini saja aku mau merasa seperti pembalap.", "Just this once I want to feel like a racing driver."], fits: (m) => car(m).class === "sport" },
  { id: "street", name: ["Mobil jalanan", "A street car"], note: ["Mobilku di bengkel dan besok tetap harus kerja.", "My own car is in the workshop, and there is work tomorrow."], fits: (m) => car(m).class === "street" },
  { id: "old", name: ["Tahun 1979 ke bawah", "From 1979 or older"], note: ["Untuk syuting film. Ceritanya tahun tujuh puluhan.", "It is for a film that plays in the seventies."], fits: (m) => car(m).year < 1980 },
  { id: "new", name: ["Tahun 2015 ke atas", "From 2015 or newer"], note: ["Ada tamu penting dari luar kota. Harus yang baru.", "Important guests are coming to town. It has to be a new one."], fits: (m) => car(m).year >= 2015 },
  { id: "strong", name: ["Tenaga 300 HP ke atas", "300 HP or more"], note: ["Jalan ke vila menanjak terus. Aku tidak mau mendorong.", "The road to the villa only goes up. I do not want to push."], fits: (m) => car(m).power >= 300 },
];
export const wish = (id: string) => { const w = wishes.find((x) => x.id === id); if (!w) throw new Error(`Unknown wish: ${id}`); return w; };

/** Every star of a happy customer counts. More of them make the business better known, and that pays more. */
export const fame: { at: number; name: Text; more: number }[] = [
  { at: 0, name: ["Baru buka", "Just opened"], more: 0 }, { at: 10, name: ["Mulai dikenal", "Getting known"], more: 0.05 }, { at: 30, name: ["Banyak langganan", "Many regulars"], more: 0.1 }, { at: 75, name: ["Favorit warga", "Talk of the town"], more: 0.15 }, { at: 150, name: ["Rental legendaris", "Legendary rental"], more: 0.2 },
];
export const fameOf = (stars: number) => fame.findLastIndex((f) => stars >= f.at);

/** `done`: the people of this board who already have a car, as "tick:place". */
export type Rentals = { stars: number; n: number; done: string[] };
export const NO_RENTALS: Rentals = { stars: 0, n: 0, done: [] };
/** What a rented car carries with it until it is back. */
export type Lease = { who: string; wish: string; stars: 1 | 2 | 3 };

export type Ask = { key: string; who: string; wish: Wish; term: (typeof terms)[number] };
export const boardAt = (now: number) => Math.floor(now / RENT.tick);
/** Everybody who waits at the counter now. All of them want something else, for a different time. */
export function asksAt(tick: number): Ask[] {
  const r = random(tick * 613 + 41), draw = <T,>(list: readonly T[]) => { const left = [...list]; return Array.from({ length: RENT.people }, () => left.splice(Math.floor(r() * left.length), 1)[0]); }, who = draw(members), want = draw(wishes), long = draw(terms);
  return who.map((m, i) => ({ key: `${tick}:${i}`, who: m.id, wish: want[i], term: long[i] }));
}
export const slotsAt = (level: number) => RENT.slots.filter((l) => level >= l).length;
export const rentals = (s: Pick<State, "trips">) => s.trips.filter((x): x is Trip & { rent: Lease } => !!x.rent);
/** Rented cars that are back and wait for you to collect. */
export const rentBack = (s: Pick<State, "trips">, now: number) => rentals(s).filter((x) => now >= x.endsAt).length;

/** The plain price of one hour. It grows slower than the price of the car, so a cheap one is worth renting out too. */
export const hourly = (c: OwnedCar) => 40 + Math.sqrt(carWorth(c));
export function quote(s: Pick<State, "rent">, ask: Ask, c: OwnedCar) {
  const fits = ask.wish.fits(c.model), clean = dirtLevel(c) === 0, known = fame[fameOf(s.rent.stars)].more;
  return { fits, clean, known, stars: (1 + +fits + +clean) as 1 | 2 | 3, xp: ask.term.xp, coins: Math.round((hourly(c) * ask.term.times * (1 + (fits ? RENT.fits : 0) + (clean ? RENT.clean : 0) + known)) / 5) * 5 };
}
/** What they say when they bring it back, worst first. */
const words: Record<Lease["stars"], Text[]> = {
  1: [["Mobilnya sampai juga. Lain kali tolong dicuci dulu, ya.", "It got us there. Please wash it first next time."], ["Lumayan, meski bukan mobil yang kubayangkan.", "Not bad, though not the car I had in mind."]],
  2: [["Enak dipakai! Aku pasti sewa lagi.", "Nice to drive! I will rent again."], ["Teman-temanku bertanya sewanya di mana.", "My friends asked where I rented it."]],
  3: [["Sempurna! Persis seperti yang kumau, dan kinclong.", "Perfect! Just what I wanted, and so shiny."], ["Hampir tidak kukembalikan. Bercanda! Terima kasih.", "I almost kept it. Just kidding! Thank you."]],
};
export const saysOf = (x: Lease, id: string): Text => words[x.stars][[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % words[x.stars].length];
export const isLease = (x: unknown): x is Lease => { const l = x as Lease; if (!l || ![1, 2, 3].includes(l.stars)) return false; member(l.who); wish(l.wish); return true; };
/** Whether this car can go to a customer: it only has to be here. */
export const canRent = (s: Pick<State, "trips" | "bet">, c: OwnedCar) => !tripOf(s, c.id) && s.bet.open?.car !== c.id;
