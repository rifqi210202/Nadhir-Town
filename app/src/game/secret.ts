// The rare guests: four well-known names from the world of cars who drop by at a kopdar, a Sunmori or the motor show, when luck has it. And the contacts: everybody whose number you kept.
// Who shows up follows from the save and the day, so opening the game again does not roll the dice again. What stands in their garages and what they say is made up for this game.
import type { OwnedCar, OwnedItem, Place, State } from "./engine.ts";
import { hash } from "./ev.ts";
import { fairAt, hasTicket } from "./fair.ts";
import { entryAt, meetNow, members } from "./kopdar.ts";
import { contactOf, isSecret, secret, secrets, type Secret } from "./secret-friends.ts";
export * from "./secret-friends.ts";
type Text = readonly [string, string];

export type Where = "kopdar" | "sunmori" | "fair" | "cafe";
export const places: Record<Where, Text> = { kopdar: ["Kopdar Kopi Gembul", "Kopdar at Kopi Gembul"], sunmori: ["Sunmori", "Sunmori"], fair: ["Pameran Mobil Gembul", "Gembul Motor Show"], cafe: ["Kedai Kopi Gembul", "Kopi Gembul coffee shop"] };
/* ---------- the contacts ---------- */
export type Contact = { id: string; /** Made up, and with letters in front, so nobody can call it. */ no: string; where: Where; at: number };
/** `met` is the last rare guest you talked to, and on which visit. `visits` counts the days you were in their garage, `stamps` are the souvenirs. */
export type Phone = { seed: number; list: Contact[]; met: { key: string; who: string } | null; visits: Record<string, { n: number; day: string }>; stamps: string[] };
export const newPhone = (seed: number): Phone => ({ seed, list: [], met: null, visits: {}, stamps: [] });
/** The gift that comes with the first stamp of each garage. */
export const STAMP = { coins: 750, credits: 1 } as const;
export const numberOf = (id: string) => { const h = hash(`number:${id}`), four = (n: number) => String(n % 10_000).padStart(4, "0"); return `GG-${four(h)}-${four(Math.floor(h / 10_000))}`; };
/** Whoever you may keep the number of now: somebody you know from the meets, or the rare guest you just talked to. */
export const canSave = (s: Pick<State, "phone" | "kopdar">, id: string) => !contactOf(s, id) && (isSecret(id) ? s.phone.met?.who === id : (s.kopdar.friends[id] ?? 0) > 0);

/* ---------- who shows up ---------- */
export type Spot = "cafe" | "fair";
/** The visit you are on: today's meet once your car is there, or today at the motor show with a ticket. */
export function visitKey(s: Pick<State, "kopdar" | "fair">, spot: Spot, now: number): string | null {
  if (spot === "fair") return fairAt(now).open && hasTicket(s, now) ? `fair:${new Date(now).toISOString().slice(0, 10)}` : null;
  const x = meetNow(now); return x && entryAt(s, x) ? `${x.kind}:${x.n}` : null;
}
export const whereOf = (key: string) => key.split(":")[0] as Where;
/** Does this one come on this visit? Every one has their own dice. */
export const comes = (seed: number, key: string, x: Pick<Secret, "id" | "chance">) => hash(`${seed}:${key}:${x.id}`) % 1000 < x.chance * 10;
/** The rare guest who is here now, if any. One you know already does not come by luck again, and there is never more than one. */
export function secretHere(s: Pick<State, "phone" | "kopdar" | "fair">, spot: Spot, now: number): { who: Secret; key: string; talked: boolean } | null {
  const key = visitKey(s, spot, now); if (!key) return null; if (s.phone.met?.key === key) return { who: secret(s.phone.met.who), key, talked: true };
  const who = [...secrets].sort((a, b) => hash(`${key}:${a.id}`) - hash(`${key}:${b.id}`)).find((x) => !contactOf(s, x.id) && comes(s.phone.seed, key, x)); return who ? { who, key, talked: false } : null;
}

/* ---------- their garages ---------- */
/** In the same shape as the player's, so the same scene draws it. */
export function secretGarage(id: string): Pick<State, "name" | "lot" | "room" | "avatar"> & { cars: OwnedCar[]; items: OwnedItem[] } {
  const x = secret(id), put = (a: number, b: number): Place => ({ x: a, y: b, turn: 0 });
  return { name: x.name, lot: x.lot, room: x.room, avatar: x.look, items: x.items.map(([item, a, b], i) => ({ id: `${id}-i${i}`, item, place: put(a, b) })), cars: x.cars.map(({ at, ...c }, i) => ({ id: `${id}-c${i}`, ...structuredClone(c), dirt: 0, place: put(...at) })) };
}

const day = /^\d{4}-\d{2}-\d{2}$/, unique = (l: string[]) => new Set(l).size === l.length;
export function isPhone(v: unknown): v is Phone {
  const p = v as Phone; if (!p || typeof p !== "object" || !Number.isSafeInteger(p.seed) || !Array.isArray(p.list) || !Array.isArray(p.stamps) || !p.visits || typeof p.visits !== "object" || Array.isArray(p.visits)) return false;
  const saved = (id: string) => p.list.some((c) => c.id === id);
  return p.list.every((c) => !!c && (isSecret(c.id) || members.some((m) => m.id === c.id)) && c.no === numberOf(c.id) && Object.hasOwn(places, c.where) && Number.isFinite(c.at) && c.at > 0) && unique(p.list.map((c) => c.id))
    && (p.met === null || (!!p.met && typeof p.met.key === "string" && isSecret(p.met.who))) && p.stamps.every((id) => isSecret(id) && saved(id)) && unique(p.stamps)
    && Object.entries(p.visits).every(([id, x]) => isSecret(id) && saved(id) && !!x && Number.isSafeInteger(x.n) && x.n > 0 && day.test(x.day));
}
