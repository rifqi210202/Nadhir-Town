// The map adventure. The map, its roads and its prizes all follow from the season number, and the season follows
// from the clock, so everybody has the same map at the same time without a server.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

export type Stop = { kind: "coins" | "chest" | "fuel" | "boss" | "block" | "shop"; fuel: number; coins?: number; credits?: number; tank?: number; boss?: string; /** What lies on the road. */ block?: BlockId };
export type Trail = { season: number; endsAt: number; map: cat.TrailMap; /** Thirty steps, ten for each part. Two stops in one step is a fork. */ steps: Stop[][] };

export const seasonOf = (now: number) => Math.max(0, Math.floor((now - cat.TRAIL.start) / cat.TRAIL.ms));

/** What can lie on the road. `fits` are the parts that take a car straight over it, and `climbs` lets a real off-roader through as well. */
export type BlockId = "flood" | "sand" | "tree" | "rocks" | "mud" | "fog";
export type Block = { id: BlockId; name: Text; note: Text; /** What you do at the needle. */ verb: Text; /** Which cars drive straight on, in words. */ wants: Text; slot: "suspension" | "tires" | "body" | "lights"; fits: string[]; climbs?: true };
export const blocks: Block[] = [
  { id: "flood", name: ["Jalan tergenang", "Flooded road"], note: ["Air naik sampai setengah roda.", "The water reaches halfway up the wheels."], verb: ["Pompa!", "Pump!"], wants: ["Suspensi tinggi atau mobil 4x4", "A raised suspension or a 4x4"], slot: "suspension", fits: ["high", "offroad", "monster"], climbs: true },
  { id: "sand", name: ["Jalan tertutup pasir", "Sand on the road"], note: ["Angin laut memindahkan pantainya ke sini.", "The sea wind moved the beach over here."], verb: ["Sekop!", "Dig!"], wants: ["Ban Lumpur, ban Segala Medan EV, atau mobil 4x4", "Mud Tires, EV All-Terrain tires or a 4x4"], slot: "tires", fits: ["mud", "evterrain"], climbs: true },
  { id: "tree", name: ["Pohon tumbang", "Fallen tree"], note: ["Batangnya melintang dari tepi ke tepi.", "The trunk lies from one side to the other."], verb: ["Gergaji!", "Saw!"], wants: ["Rak Petualang, karena gergajinya sudah di atap", "An Adventure Rack, with a saw on the roof"], slot: "body", fits: ["rack"] },
  { id: "rocks", name: ["Batu longsor", "Rockslide"], note: ["Batunya sebesar kulkas.", "The rocks are as big as a fridge."], verb: ["Dorong!", "Push!"], wants: ["Suspensi Off-road atau Monster, atau mobil 4x4", "An Off-road or Monster suspension, or a 4x4"], slot: "suspension", fits: ["offroad", "monster"], climbs: true },
  { id: "mud", name: ["Jalan berlumpur", "Muddy road"], note: ["Kerbau senang, mobil tidak.", "A buffalo loves it, a car does not."], verb: ["Pasang papan!", "Lay a plank!"], wants: ["Ban Lumpur, ban Segala Medan EV, atau mobil 4x4", "Mud Tires, EV All-Terrain tires or a 4x4"], slot: "tires", fits: ["mud", "evterrain"], climbs: true },
  { id: "fog", name: ["Kabut tebal", "Thick fog"], note: ["Ujung kap mobilmu pun tidak kelihatan.", "You cannot even see the end of your hood."], verb: ["Senter!", "Shine!"], wants: ["Lampu Kuning Retro atau Lampu Reli", "Retro Yellow or Rally Lamps"], slot: "lights", fits: ["retro", "rally"] },
];
export const block = (id: string) => { const b = blocks.find((x) => x.id === id); if (!b) throw new Error(`Unknown block: ${id}`); return b; };
const onMap: Record<cat.TrailMap["id"], BlockId[]> = { coast: ["flood", "sand", "tree"], peak: ["rocks", "fog", "tree"], fields: ["mud", "flood", "fog"] };
const offRoaders = ["suzuki-jimny", "toyota-hilux", "toyota-fortuner"];
/** This car drives straight on. An off-roader that was lowered is no off-roader any more. */
export function crosses(c: { model: string; fit?: cat.Fit }, id: BlockId) {
  const b = block(id), low = c.fit?.suspension === "low" || c.fit?.suspension === "slam";
  return b.fits.includes(c.fit?.[b.slot] ?? "") || (!!b.climbs && !low && offRoaders.some((m) => c.model.startsWith(m)));
}
/** Clearing the road by hand: three times the needle swings to and fro, and a press in the green part takes a third away. `period` is one swing there and back in ms, `wide` the share of the bar that is green. */
export const CLEAR = { rounds: [{ period: 2400, wide: 0.28 }, { period: 2000, wide: 0.24 }, { period: 1700, wide: 0.2 }], /** Share of the coins for 0, 1, 2 and 3 good presses. The road is always free in the end. */ pays: [0.2, 0.4, 0.7, 1], /** Extra fuel for the long way around, which pays nothing. */ around: 2 };
/** Where the needle is after so many ms, from 0 to 1. */
export const needleAt = (ms: number, period: number) => { const x = (ms % period) / period; return x < 0.5 ? x * 2 : 2 - x * 2; };
/** The middle of the green part in every round. It follows from the place on the map, so trying again changes nothing. */
export function greens(season: number, step: number, pick: number) { const r = random((season + 1) * 6151 + step * 97 + pick * 13); r(); return CLEAR.rounds.map(() => 0.25 + r() * 0.6); }
export const isHit = (ms: number, round: number, green: number) => { const x = CLEAR.rounds[round]; return Math.abs(needleAt(ms, x.period) - green) <= x.wide / 2; };

/** The shops along the road. What you buy goes into the pack and stays there, also on the next map. */
export type GoodId = "fuel" | "rope" | "lunch" | "item";
export type Good = { id: GoodId; price: number; /** 30% off today. */ sale: boolean; item?: string };
export const GOODS = { fuel: 5, lunch: 3, more: 0.5, off: 0.7 };
/** `rope` tow ropes, `lunch` stops that still pay more, `bought` what was bought in the shops of this map. */
export type Pack = { rope: number; lunch: number; bought: string[] };
export const boughtKey = (season: number, step: number, good: GoodId) => `${season}-${step}-${good}`;
/** Three things in every shop. From the second part on, one of them is the piece for the garage that only this map sells. */
export function goodsAt(season: number, step: number): Good[] {
  const r = random((season + 1) * 3571 + step * 31), part = Math.min(2, Math.floor(step / 10)), k = [1, 1.5, 2][part], map = cat.trails[season % cat.trails.length]; r();
  const list: Omit<Good, "sale">[] = [{ id: "fuel", price: 60 }, { id: "rope", price: 80 * k }, { id: "lunch", price: 100 * k }];
  if (part) { list.splice(Math.floor(r() * 3), 1); list.push({ id: "item", price: cat.item(map.ware).price, item: map.ware }); }
  const cheap = Math.floor(r() * 3); return list.map((g, i) => ({ ...g, sale: i === cheap, price: i === cheap ? Math.round((g.price * GOODS.off) / 10) * 10 : g.price }));
}
/** Puts the obstacles and the shops on a map. They take the place of plain stops, with chance of their own, so the forks and the chests of a map stay as they were. */
function layOut(season: number, map: cat.TrailMap["id"], steps: Stop[][]) {
  const r = random((season + 1) * 104_729), kinds = [...onMap[map]]; r(); for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  const lay = (at: number, pick: number, id: BlockId, k: number) => { steps[at][pick] = { kind: "block", fuel: 1, block: id, coins: Math.round((k * (190 + r() * 80)) / 10) * 10 }; };
  [1, 1.5, 2].forEach((k, part) => {
    const from = part * 10, plain = [3, 4, 6, 8].filter((i) => steps[from + i][0].kind === "coins"); while (plain.length > 2) plain.splice(Math.floor(r() * plain.length), 1);
    // The shop comes first, so a tow rope from there helps right away.
    steps[from + plain[0]] = [{ kind: "shop", fuel: 1 }]; lay(from + plain[1], 0, kinds[part], k);
    // Later on, the road without the fuel stop has something on it as well.
    if (part) lay(from + 5, steps[from + 5].findIndex((x) => x.kind === "coins"), kinds[(part + 1) % 3], k);
  });
}
const built = new Map<number, Trail>();
export function trailOf(season: number): Trail {
  const old = built.get(season); if (old) return old;
  const r = random((season + 1) * 7919), map = cat.trails[season % cat.trails.length], shuffle = <T,>(list: T[]) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const steps = [1, 1.5, 2].flatMap((k, part) => {
    const money = (low: number, more: number) => Math.round((k * (low + r() * more)) / 10) * 10;
    const coins = (): Stop => ({ kind: "coins", fuel: 1, coins: money(100, 60) }), chest = (): Stop => ({ kind: "chest", fuel: 3, coins: money(320, 120) }), pump = (): Stop => ({ kind: "fuel", fuel: 0, tank: 3 }), rich = (): Stop => ({ ...chest(), fuel: 4, ...(part === 2 ? { credits: 1 } : { coins: money(460, 120) }) });
    const [a, b, c, d, e] = shuffle([coins, coins, pump, chest, coins]), fork = (x: () => Stop, y: () => Stop) => shuffle([x(), y()]);
    const boss: Stop = { kind: "boss", fuel: cat.FUEL.perRace, boss: map.bosses[part].id, coins: map.bosses[part].prize, ...(part === 2 && { credits: cat.TRAIL.gems }) };
    return [[coins()], [a()], fork(coins, chest), [b()], [c()], fork(pump, coins), [d()], fork(coins, rich), [e()], [boss]];
  });
  layOut(season, map.id, steps);
  const trail = { season, endsAt: cat.TRAIL.start + (season + 1) * cat.TRAIL.ms, map, steps }; built.set(season, trail); return trail;
}
/** Where the player is on the map of the moment. A new season starts at the beginning. */
export function trailNow(s: Pick<State, "trail">, now: number) {
  const trail = trailOf(seasonOf(now)), picks = s.trail.season === trail.season ? s.trail.picks : [];
  return { ...trail, picks, at: picks.length, done: picks.length >= trail.steps.length, here: trail.steps[picks.length] as Stop[] | undefined };
}
