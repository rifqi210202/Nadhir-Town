// Races for cars: the winner keeps both. Who is in town follows from the week, so everybody meets the same three.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { weekOf } from "./league.ts";
import { random } from "./race.ts";

/** For electric cars it is the same three people, with another car. One owner of a cheap car, one of a good car and one of an expensive car. */
export function bettorsIn(week: number, ev = false): cat.Bettor[] {
  const r = random(week * 53 + 29);
  return ([1, 2, 3] as const).map((tier) => { const list = cat.bettorsFor(ev).filter((b) => b.tier === tier); return list[Math.floor(r() * list.length)]; });
}
/** The bets of this week. One that is still open stays until it is settled, also over the weekend. */
export function betNow(s: Pick<State, "bet">, now: number): State["bet"] {
  const week = weekOf(now); return s.bet.week === week ? s.bet : { week, done: {}, open: s.bet.open };
}
/** The car of somebody else as it would stand in your garage. */
export const carOf = (b: cat.Bettor) => ({ model: b.car, paint: b.paint, ...(b.rim && { rim: b.rim, rims: [b.rim] }), ...(b.fit && { fit: b.fit, parts: Object.values(b.fit) }), ...(b.engine && { engine: b.engine }) });
