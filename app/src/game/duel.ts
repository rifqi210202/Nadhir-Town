// Races against the friends inside the game: the neighbors, and the people you got to know at the coffee meets. They race the cars that stand in their garage or at the meet.
// Everything about a race follows from its id and this save, so the engine can work it out again. Nobody has to send a file.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { garageOf, neighbors } from "./hood.ts";
import { members } from "./kopdar.ts";
import { contactOf, isSecret, secrets } from "./secret-friends.ts";
type Text = readonly [string, string];

/** The car as it is, or a car of theirs with exactly your power, so only the driving counts. */
export type Way = "real" | "even";
export const ways: { id: Way; name: Text; note: Text }[] = [
  { id: "real", name: ["Apa adanya", "As it is"], note: ["Mobil temanmu memakai tenaga aslinya.", "Your friend's car has its real power."] },
  { id: "even", name: ["Setara", "Even"], note: ["Tenaganya disamakan dengan mobilmu, jadi yang diadu cara menyetirnya.", "It gets the same power as your car, so only the driving counts."] },
];
/** Every friend pays once a day, up to `perDay` friends. A stronger car pays more, up to `most` times as much. */
export const DUEL = { coins: 400, xp: 50, perDay: 5, perLevel: 0.08, least: 0.5, most: 1.5, /** A friend gets this much better with every loss, up to `learn` points. */ learn: 12, low: 30, high: 95, /** How much one race changes your style. */ fresh: 0.25 };
/** `form` is how well you drive, 30 to 95, or 0 before your first race. `book` counts the races against each friend. */
export type Duels = { form: number; book: Record<string, { won: number; lost: number }> };
export const NO_DUELS: Duels = { form: 0, book: {} };
export const isDuels = (x: Duels) => !!x && typeof x === "object" && Number.isFinite(x.form) && (x.form === 0 || (x.form >= DUEL.low && x.form <= DUEL.high)) && !!x.book && typeof x.book === "object" && !Array.isArray(x.book)
  && Object.values(x.book).every((b) => !!b && [b.won, b.lost].every((n) => Number.isInteger(n) && n >= 0) && b.won + b.lost > 0);

/** What a race says about the driver: the points without the part that comes from the car. */
export function formAfter(form: number, score: number, own: number, theirs: number): number {
  const drove = Math.min(DUEL.high, Math.max(DUEL.low, ((score - (300 * own) / (own + theirs)) / 850) * 100)); return Math.round((form ? form + (drove - form) * DUEL.fresh : drove) * 10) / 10;
}
export const styles: { from: number; name: Text }[] = [{ from: 85, name: ["Juara", "Champion"] }, { from: 70, name: ["Jago", "Sharp"] }, { from: 50, name: ["Lumayan", "Decent"] }, { from: 0, name: ["Masih belajar", "Still learning"] }];
export const styleOf = (skill: number) => styles.find((x) => skill >= x.from)!;

export const duelId = (pal: string, car: number, way: Way, power: number, ev = false) => cat.raceId(`pal:${pal}:${car}:${way}:${power}`, ev);
export type Buddy = { id: string; name: string; avatar: cat.Look; /** Who they are, for the list. */ about: Text; /** How well they drive before they lost to you, 30 to 95. */ skill: number; cars: Pick<cat.Rival, "car" | "paint" | "rim" | "fit" | "engine">[]; /** The level that opens a neighbor. Somebody from the meets has none. */ level?: number };
let all: Buddy[] | undefined;
/** Everybody who can become a friend. Made on first use, because the lists come from other files. */
export const buddies = () => (all ??= [
  ...neighbors.map((n): Buddy => ({ id: n.id, name: n.name, avatar: n.look, about: ["Tetangga", "Neighbor"], level: n.level, skill: Math.round(cat.racer(n.id).skill * 100), cars: garageOf(n).cars.map((c) => ({ car: c.model, paint: c.paint, rim: c.rim, fit: c.fit, engine: c.engine })) })),
  // 50 to 88, always the same for the same person.
  ...members.map((m, i): Buddy => ({ id: m.id, name: m.name, avatar: m.look, about: m.work, skill: 50 + ((i * 17) % 39), cars: [{ car: m.car.model, paint: m.car.paint, rim: m.car.rim, fit: m.car.fit, engine: m.car.engine }] })),
  // The rare friends, once you have their number.
  ...secrets.map((x): Buddy => ({ id: x.id, name: x.name, avatar: x.look, about: ["Teman Secret", "Secret friend"], skill: x.skill, cars: x.cars.map((c) => ({ car: c.model, paint: c.paint, rim: c.rim, fit: c.fit, engine: c.engine })) })),
]);
/** What this friend can bring: their own cars, or in an electric race an electric one for each of them. */
export const carsOf = (b: Buddy, ev: boolean): Buddy["cars"] => (ev ? b.cars.reduce<Buddy["cars"]>((done, c, i) => { const { engine, ...rest } = c; return [...done, { ...rest, ...(c.fit && { fit: cat.evFit(c.fit) }), ...cat.evRide(`${b.id}${i}`, cat.powerAt(c.car, engine), done.map((x) => x.car)) }]; }, []) : b.cars);
export const isBuddy = (id: string) => buddies().some((b) => b.id === id);
/** The friends you can race now. */
export const friendsNow = (s: Pick<State, "level" | "kopdar" | "phone">) => buddies().filter((b) => (isSecret(b.id) ? !!contactOf(s, b.id) : b.level ? s.level >= b.level : s.kopdar.friends[b.id] > 0));
/** They practice after every race they lose to you. */
export const skillNow = (s: Pick<State, "duel">, b: Buddy) => Math.min(DUEL.high, b.skill + Math.min(DUEL.learn, s.duel.book[b.id]?.won ?? 0));
type Seen = Pick<State, "level" | "kopdar" | "duel" | "phone">;
export type DuelRace = { pal: Buddy; car: number; way: Way; /** Of your car. */ power: number; rival: Omit<cat.Rival, "level"> };
/** Null when it is no race against a friend, or you do not know them yet. */
export function duelRace(s: Seen, id: string): DuelRace | null {
  const ev = cat.isEvRace(id), plain = cat.plainId(id); if (!plain.startsWith("pal:")) return null;
  const [, who, n, way, p] = plain.split(":"), pal = friendsNow(s).find((x) => x.id === who), car = Number(n), power = Number(p), ride = pal && carsOf(pal, ev)[car]; if (!pal || !ride || !ways.some((w) => w.id === way) || !(power > 0)) return null;
  const { car: model, paint, rim, fit, engine } = ride;
  return { pal, car, way: way as Way, power, rival: { id, name: pal.name, car: model, paint, skill: skillNow(s, pal) / 100, ...(rim && { rim }), ...(fit && { fit }), ...(engine && { engine }), ...(way === "even" && { power }) } };
}
const key = (pal: string) => `duel:${pal}`;
/** Did this friend pay today, and how many friends did? */
export function duelPays(s: Pick<State, "wins">, pal: string, day: string): "yes" | "paid" | "full" {
  const by = s.wins.day === day ? s.wins.by : {}; return by[key(pal)] ? "paid" : Object.keys(by).filter((k) => k.startsWith("duel:")).length >= DUEL.perDay ? "full" : "yes";
}
export const duelPaid = (s: Pick<State, "wins">, pal: string) => { s.wins.by[key(pal)] = 1; };
export const duelPrize = (x: Pick<DuelRace, "power" | "rival">, level: number) => Math.round((DUEL.coins * Math.min(DUEL.most, Math.max(DUEL.least, cat.rivalPower(x.rival) / x.power)) * (1 + DUEL.perLevel * (level - 1))) / 10) * 10;
