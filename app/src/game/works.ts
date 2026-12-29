// The vehicles of your businesses. They are yours too, also while somebody rents them, so they stand in the business garage, in your collection and in the gallery, each with its own type.
// Nothing is saved here: everything follows from what the businesses own. The online taxi has no car of its own, because you drive it with one of your own cars.
import { angkotKinds, type Fuel } from "./angkot.ts";
import { aidKinds, bays, stepOf, type AidKind } from "./ambulance.ts";
import type { State } from "./engine.ts";
import { landOf, standing, type LandId } from "./land.ts";
import { trucks } from "./tow.ts";
import { kinds, TRAVEL, type VanKind } from "./travel.ts";
import { truckKinds, truckStep, type TruckBody, type TruckKind } from "./trucks.ts";

type Text = readonly [string, string];
export type WorkType = "travel" | "ambulance" | "truck" | "angkot" | "tow";
/** The types, in the order of the garage. `window` is the business on the map. */
export const workTypes: { id: WorkType; name: Text; land: LandId; business: Text }[] = [
  { id: "travel", name: ["Mobil travel", "Travel vans"], land: "travel", business: ["Travel", "Travel business"] },
  { id: "ambulance", name: ["Ambulans", "Ambulances"], land: "hospital", business: ["Rumah sakit", "Hospital"] },
  { id: "truck", name: ["Truk sewa", "Rental trucks"], land: "truck", business: ["Nadh Truck", "Nadh Truck"] },
  { id: "angkot", name: ["Angkot", "Angkots"], land: "angkot", business: ["Garasi Angkot", "Angkot Garage"] },
  { id: "tow", name: ["Mobil derek", "Tow trucks"], land: "tow", business: ["Derek", "Tow service"] },
];
export const workType = (id: WorkType) => workTypes.find((t) => t.id === id)!;

/** One model. `price` is what it costs when you buy it or trade up to it; 0 comes with the business. `pay` is how much more it earns than the first one. */
export type Work = { id: string; type: WorkType; kind: string; name: Text; says: Text; price: number; pay: number; seats?: number; rentals?: number; /** Only for angkots: some burn fuel, some run on electricity. */ fuel?: Fuel; level: number };
const level = (t: WorkType) => landOf(workType(t).land).level, same = (name: string): Text => [name, name];
export const works: Work[] = [
  ...(Object.keys(kinds) as VanKind[]).map((k): Work => ({ id: `travel-${k}`, type: "travel", kind: k, name: same(kinds[k].name), says: kinds[k].says, price: k === "elf" ? 0 : TRAVEL.upgrade.price, pay: kinds[k].fare, seats: kinds[k].seats, level: level("travel") })),
  ...aidKinds.map((k): Work => ({ id: `ambulance-${k.id}`, type: "ambulance", kind: k.id, name: same(k.name), says: k.says, price: k.price || bays[0].price, pay: k.pay, rentals: k.rentals, level: level("ambulance") })),
  ...truckKinds.map((k): Work => ({ id: `truck-${k.id}`, type: "truck", kind: k.id, name: same(k.name), says: k.says, price: k.price, pay: k.pay, level: level("truck") })),
  ...angkotKinds.map((k): Work => ({ id: `angkot-${k.id}`, type: "angkot", kind: k.id, name: same(k.name), says: k.says, price: k.id === "oplet" ? 0 : k.price, pay: k.pay, seats: k.seats, fuel: k.fuel, level: level("angkot") })),
  ...trucks.map((k, i): Work => ({ id: `tow-${i + 1}`, type: "tow", kind: `${i + 1}`, name: k.name, says: [["Tua dan berisik, tapi rantainya tidak pernah putus.", "Old and loud, but its chains never broke."], ["Badannya lebar, jadi mobil mogok lebih gampang ditangkap.", "Wider, so a broken-down car is easier to hook."], ["Lampunya terlihat dari ujung kota.", "Its lights can be seen from the far end of town."]][i] as unknown as Text, price: k.price, pay: k.pay, level: k.level })),
];
export const workOf = (id: string) => works.find((w) => w.id === id)!;

/** One vehicle that you own. `n` is its number in the business. `out` runs from the start to the end of a rental or a trip; afterwards it is back and its money waits. */
export type Owned = { key: string; work: Work; n: number; body?: TruckBody; out?: { start: number; end: number } };
/** Everything you own, by type. A business that was never bought, or is still being built, has nothing yet. */
export function fleetOf(s: Pick<State, "land" | "travel" | "aid" | "fleet" | "angkot" | "tow">, now: number): Owned[] {
  const has = (t: WorkType) => standing(s, workType(t).land, now), one = (type: WorkType, kind: string, n: number, job?: { start: number; end: number }, body?: TruckBody): Owned => ({ key: `${type}${n}`, work: workOf(`${type}-${kind}`), n, ...(body && { body }), ...(job && { out: { start: job.start, end: job.end } }) });
  return [...(has("travel") ? s.travel.vans.map((v) => one("travel", v.kind, v.id, v.trip)) : []), ...(has("ambulance") ? s.aid.cars.map((c) => one("ambulance", c.kind, c.id, c.job)) : []), ...(has("truck") ? s.fleet.cars.map((c) => one("truck", c.kind, c.id, c.job, c.body)) : []), ...(has("angkot") ? s.angkot.cars.map((c) => one("angkot", c.kind, c.id, c.job)) : []), ...(has("tow") && s.tow.truck ? [one("tow", `${s.tow.truck}`, 1)] : [])];
}
export type Where = "home" | "out" | "back";
export const whereIs = (o: Owned, now: number): Where => (!o.out ? "home" : now < o.out.end ? "out" : "back");
/** The models that were ever yours. You trade up one step at a time, so whoever has a truck had all that come before it. Any angkot can be bought right away, so those are written down. */
export function knownWorks(s: Parameters<typeof fleetOf>[0], now: number) {
  const mine = fleetOf(s, now), step = (o: Owned) => (o.work.type === "ambulance" ? stepOf(o.work.kind as AidKind) : o.work.type === "truck" ? truckStep(o.work.kind as TruckKind) : works.filter((w) => w.type === o.work.type).indexOf(o.work));
  return new Set(workTypes.flatMap((t) => { if (t.id === "angkot") return standing(s, "angkot", now) ? s.angkot.had.map((k) => `angkot-${k}`) : []; const top = Math.max(-1, ...mine.filter((o) => o.work.type === t.id).map(step)); return works.filter((w) => w.type === t.id).slice(0, top + 1).map((w) => w.id); }));
}
