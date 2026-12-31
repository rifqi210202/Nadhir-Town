// The arisan: six people put the same money in a jar, once a day at most, and a name is drawn. Whoever is drawn takes the whole jar, and everybody is drawn once.
// Who invites you and who wins follow from the seed and the day, so only the group is saved. A group waits for you when you stay away.
import type { State } from "./engine.ts";
import { hash } from "./ev.ts";
import { contacts, dayNumber, member, members } from "./kopdar.ts";
import { random } from "./race.ts";

export const ARISAN = { level: 3, people: 6, /** How often somebody asks, on a day without a group. */ chance: 0.35, /** The host adds this much to the jar. */ extra: 0.2, /** A small prize for one who was not drawn. */ door: 0.25, xp: { draw: 6, end: 40 } } as const;
export const ME = "me";
/** `n` is the day it began, `won` who was drawn so far, `last` the day of the last draw. */
export type Group = { n: number; host: string; who: string[]; dues: number; won: string[]; last: number };
export type Arisan = { seed: number; /** The last invitation you answered. */ said: number; group: Group | null; /** Groups that ran to the end, and what the jar brought you. */ done: number; got: number };
export const newArisan = (seed: number): Arisan => ({ seed, said: 0, group: null, done: 0, got: 0 });
export const duesAt = (level: number) => 100 + Math.min(level, 60) * 10;
export const potOf = (g: Pick<Group, "dues">) => Math.round(g.dues * ARISAN.people * (1 + ARISAN.extra));
/** The group somebody asks you to join on a day. Someone you know, if you know anybody. */
export function groupOn(s: Pick<State, "arisan" | "kopdar" | "level">, n: number): Group {
  const r = random((s.arisan.seed % 1e6) + n * 193); r(); const known = contacts(s), host = known.length ? known[Math.floor(r() * known.length)].m.id : members[Math.floor(r() * members.length)].id, rest = members.map((m) => m.id).filter((id) => id !== host), who = [host];
  while (who.length < ARISAN.people - 1) who.push(rest.splice(Math.floor(r() * rest.length), 1)[0]);
  return { n, host, who, dues: duesAt(s.level), won: [], last: 0 };
}
/** The invitation of today, or null. The very first one comes right away. */
export function arisanCall(s: Pick<State, "arisan" | "kopdar" | "level">, now: number): Group | null {
  const n = dayNumber(now), a = s.arisan; if (s.level < ARISAN.level || a.group || a.said >= n) return null;
  return a.said === 0 || hash(`arisan:${a.seed}:${n}`) % 100 < ARISAN.chance * 100 ? groupOn(s, n) : null;
}
export const canDraw = (g: Group, now: number) => dayNumber(now) > g.last;
/** Who comes out of the jar next, and what else is handed out. */
export function drawOf(a: Pick<Arisan, "seed">, g: Group) {
  const r = random((a.seed % 1e6) + g.n * 6151 + g.won.length * 97 + 5); r(); const left = [...g.who, ME].filter((id) => !g.won.includes(id)), winner = left[Math.floor(r() * left.length)], x = r(), y = r();
  const gift = winner === ME ? (x < 0.4 ? { credits: 1 } : x < 0.75 ? { fuel: 15 } : { credits: 2 }) : x < ARISAN.door ? (y < 0.5 ? { fuel: 5 } : { coins: Math.round(g.dues / 2) }) : null;
  return { winner, gift: gift as { credits?: number; fuel?: number; coins?: number } | null };
}
export const arisanWaits = (s: Pick<State, "arisan" | "kopdar" | "level">, now: number) => !!arisanCall(s, now) || (!!s.arisan.group && canDraw(s.arisan.group, now));
export function isArisan(x: unknown): x is Arisan {
  const a = x as Arisan, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0; if (!a || typeof a !== "object" || ![a.seed, a.said, a.done, a.got].every(whole)) return false; const g = a.group; if (g === null) return true;
  if (!g || typeof g !== "object" || ![g.n, g.dues, g.last].every(whole) || g.dues > 5000 || !Array.isArray(g.who) || g.who.length !== ARISAN.people - 1 || new Set(g.who).size !== g.who.length || !Array.isArray(g.won) || g.won.length >= ARISAN.people || new Set(g.won).size !== g.won.length || !g.won.every((id) => id === ME || g.who.includes(id)) || g.host !== g.who[0]) return false;
  try { g.who.forEach(member); return true; } catch { return false; }
}
