// Things in the garage that earn coins by themselves. Each one fills up once, then waits until you empty it.
import { items, type Item } from "./catalog.ts";
import type { State } from "./engine.ts";

export type Earner = Item & { earns: NonNullable<Item["earns"]> };
export const earners = items.filter((i): i is Earner => !!i.earns);
export const isEarner = (id: string) => earners.some((e) => e.id === id);
type Seen = Pick<State, "items" | "till">;

/** The one that earns: only the first of a kind that stands in the garage. */
export const earnerIn = (s: Pick<State, "items">, id: string) => s.items.find((i) => i.item === id && i.place);
/** Milliseconds until it is full, 0 when it is. A clock that was turned back must not lock it for days. */
export function tillWait(s: Seen, e: Earner, now: number) { const past = now - (s.till[e.id] ?? now); return past < 0 ? 0 : Math.max(0, e.earns.ms - past); }
/** Everything that is full and stands in the garage. */
export const full = (s: Seen, now: number) => earners.filter((e) => earnerIn(s, e.id) && tillWait(s, e, now) === 0);
export const tillSum = (list: Earner[]) => list.reduce((sum, e) => sum + e.earns.coins, 0);
/** Starts the clock of what was just put down, and forgets what is gone. */
export function settleTill(s: State, now: number) { for (const e of earners) if (earnerIn(s, e.id)) s.till[e.id] ??= now; else delete s.till[e.id]; }
