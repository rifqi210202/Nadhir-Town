// Races against the cars in the garage file of a friend. The friend is not there: their car drives with the strength and the driving style that were in the file.
// Nothing goes back to the friend. Everything about a race follows from its id and the friends in this save, so the engine can work it out again.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import type { Pal } from "./share.ts";
type Text = readonly [string, string];

/** The car as it is, or a car of theirs with exactly your power, so only the driving counts. */
export type Way = "real" | "even";
export const ways: { id: Way; name: Text; note: Text }[] = [
  { id: "real", name: ["Apa adanya", "As it is"], note: ["Mobil temanmu memakai tenaga aslinya.", "Your friend's car has its real power."] },
  { id: "even", name: ["Setara", "Even"], note: ["Tenaganya disamakan dengan mobilmu, jadi yang diadu cara menyetirnya.", "It gets the same power as your car, so only the driving counts."] },
];
/** Every friend pays once a day, up to `perDay` friends. A stronger car pays more, up to `most` times as much. */
export const DUEL = { coins: 400, xp: 50, perDay: 5, perLevel: 0.08, least: 0.5, most: 1.5, /** For files without a driving style, from before 1.76. */ skill: 67, low: 30, high: 95, /** How much one race changes your style. */ fresh: 0.25 };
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

export const duelId = (pal: string, car: number, way: Way, power: number) => `pal:${pal}:${car}:${way}:${power}`;
export type DuelRace = { pal: Pal; car: number; way: Way; /** Of your car. */ power: number; rival: Omit<cat.Rival, "level"> };
/** Null when it is no race against a friend, or the friend or the car is gone. */
export function duelRace(s: Pick<State, "pals">, id: string): DuelRace | null {
  if (!id.startsWith("pal:")) return null;
  const [, who, n, way, p] = id.split(":"), pal = s.pals.find((x) => x.id === who), car = Number(n), power = Number(p), ride = pal?.cars[car]; if (!pal || !ride || !ways.some((w) => w.id === way) || !(power > 0)) return null;
  const { model, paint, rim, fit, engine } = ride;
  return { pal, car, way: way as Way, power, rival: { id, name: pal.name, car: model, paint, skill: (pal.skill ?? DUEL.skill) / 100, ...(rim && { rim }), ...(fit && { fit }), ...(engine && { engine }), ...(way === "even" && { power }) } };
}
const key = (pal: string) => `pal:${pal}`;
/** Did this friend pay today, and how many friends did? Your own file is only for practice. */
export function duelPays(s: Pick<State, "wins" | "card">, pal: string, day: string): "yes" | "own" | "paid" | "full" {
  const by = s.wins.day === day ? s.wins.by : {}; return pal === s.card ? "own" : by[key(pal)] ? "paid" : Object.keys(by).filter((k) => k.startsWith("pal:")).length >= DUEL.perDay ? "full" : "yes";
}
export const duelPaid = (s: Pick<State, "wins">, pal: string) => { s.wins.by[key(pal)] = 1; };
export const duelPrize = (x: Pick<DuelRace, "power" | "rival">, level: number) => Math.round((DUEL.coins * Math.min(DUEL.most, Math.max(DUEL.least, cat.rivalPower(x.rival) / x.power)) * (1 + DUEL.perLevel * (level - 1))) / 10) * 10;
