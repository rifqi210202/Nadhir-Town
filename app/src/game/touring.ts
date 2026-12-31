// Road trips to another town with friends. On a long holiday, three days off in a row or more, somebody you know asks you along to a town of the story, once for every holiday.
import type { State } from "./engine.ts";
import { hash } from "./ev.ts";
import { contacts, member, members } from "./kopdar.ts";
import { chapters, type PlaceId } from "./story.ts";
import { random } from "./race.ts";
import { holidayOn, startOf, wib } from "./travel.ts";

type Text = readonly [string, string];
const DAY = 86_400_000, HOUR = 3_600_000;
export const TOURING = { level: 3, days: 3, friends: 3, perLevel: 0.03 } as const;
export type StyleId = "easy" | "food" | "wild";
/** How you travel. The coins are what the club gives back for pictures and stories, at level 1. */
export const styles: { id: StyleId; name: Text; says: Text; hours: number; fuel: number; cost: number; coins: number; xp: number; credits: number }[] = [
  { id: "easy", name: ["Jalan santai", "Easy going"], says: ["Berangkat pagi, foto-foto, pulang sore.", "Out in the morning, some pictures, home by evening."], hours: 2, fuel: 1, cost: 120, coins: 420, xp: 40, credits: 0 },
  { id: "food", name: ["Wisata kuliner", "Food tour"], says: ["Setiap warung enak wajib berhenti.", "A stop at every good food stall."], hours: 4, fuel: 2, cost: 260, coins: 820, xp: 70, credits: 1 },
  { id: "wild", name: ["Petualangan penuh", "Full adventure"], says: ["Lewat jalan pegunungan dan menginap semalam.", "Over the mountain roads, with a night away."], hours: 8, fuel: 3, cost: 450, coins: 1450, xp: 120, credits: 2 },
];
export const styleOf = (id: string) => { const x = styles.find((s) => s.id === id); if (!x) throw new Error(`Unknown way to travel: ${id}`); return x; };
/** `said` is the holiday you answered last, `trip` the drive that is under way, `book` the towns you have been to. */
export type Touring = { seed: number; said: string; n: number; book: PlaceId[] };
export const newTouring = (seed: number): Touring => ({ seed, said: "", n: 0, book: [] });

const move = (day: string, n: number) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
const off = (day: string) => !!holidayOn(day) || [0, 6].includes(new Date(day).getUTCDay());
export type Break = { from: string; to: string; days: number; name: Text };
/** The long holiday this day belongs to, or null. */
export function breakOn(day: string): Break | null {
  if (!off(day)) return null; let from = day, to = day; while (off(move(from, -1))) from = move(from, -1); while (off(move(to, 1))) to = move(to, 1);
  const days = Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1; if (days < TOURING.days) return null;
  for (let d = from; d <= to; d = move(d, 1)) { const name = holidayOn(d); if (name) return { from, to, days, name }; } return null;
}
export const breakNow = (now: number) => breakOn(wib(now));
/** The next one, for those who want to plan. */
export function nextBreak(now: number): Break { let day = breakNow(now)?.to ?? wib(now); for (let i = 0; i < 800; i++) { day = move(day, 1); const b = breakOn(day); if (b) return b; } throw new Error("no holiday"); }
export type Invite = { key: string; holiday: Break; host: string; friends: string[]; town: (typeof chapters)[number]; until: number };
/** Who asks you where, for one holiday. A town you have not been to yet comes first. */
export function inviteFor(s: Pick<State, "touring" | "kopdar">, b: Break): Invite {
  const r = random((s.touring.seed % 1e6) + (hash(b.from) % 1e6)); r(); const known = contacts(s), host = known.length ? known[Math.floor(r() * known.length)].m.id : members[Math.floor(r() * members.length)].id, rest = members.map((m) => m.id).filter((id) => id !== host), friends = [host];
  while (friends.length < TOURING.friends) friends.push(rest.splice(Math.floor(r() * rest.length), 1)[0]);
  const all = chapters.filter((c) => c.place !== "city"), fresh = all.filter((c) => !s.touring.book.includes(c.place)), list = fresh.length ? fresh : all;
  return { key: b.from, holiday: b, host, friends, town: list[Math.floor(r() * list.length)], until: startOf(move(b.to, 1)) };
}
/** The invitation that waits for an answer. */
export function touringCall(s: Pick<State, "touring" | "kopdar" | "level">, now: number): Invite | null { if (s.level < TOURING.level) return null; const b = breakNow(now); return b && s.touring.said !== b.from ? inviteFor(s, b) : null; }
export const payFor = (id: StyleId, level: number) => { const x = styleOf(id), k = 1 + (level - 1) * TOURING.perLevel; return { coins: Math.round((x.coins * k) / 10) * 10, xp: x.xp, credits: x.credits, cost: Math.round((x.cost * k) / 10) * 10 }; };
/** What a car on such a trip carries with it. */
export type Convoy = { town: PlaceId; style: StyleId; friends: string[]; credits: number };
export const isConvoy = (x: unknown): x is Convoy => { const c = x as Convoy; try { styleOf(c.style); c.friends.forEach(member); return chapters.some((y) => y.place === c.town) && Number.isInteger(c.credits) && c.credits >= 0 && c.credits <= 5; } catch { return false; } };
export function isTouring(x: unknown): x is Touring { const t = x as Touring; return !!t && typeof t === "object" && Number.isSafeInteger(t.seed) && t.seed >= 0 && Number.isSafeInteger(t.n) && t.n >= 0 && typeof t.said === "string" && Array.isArray(t.book) && t.book.every((p) => chapters.some((c) => c.place === p)) && new Set(t.book).size === t.book.length; }
