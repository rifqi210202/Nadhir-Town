// What the test of the workshop needs from the rules, and two complaints with a known truth.
import { gripeOf, newRepair } from "../src/game/repair.ts";
export { newRepair, queueOf, quote, services, whAt } from "../src/game/repair.ts";
/** One that is true and not acceptable, and one that is made up, about two different people. */
export function complainsFor(seed, team) {
  const shop = { seed: newRepair(seed).seed }, find = (ok) => { for (let id = 29_000_000; ; id++) if (ok(gripeOf(shop, { id }))) return id; }, one = (id, who) => ({ id, v: "honda-brio-2019", work: "oil", who, price: 200, at: 0 });
  return [one(find((g) => g.real && g.level === 2), team[1].who), one(find((g) => !g.real), team[2].who)];
}
