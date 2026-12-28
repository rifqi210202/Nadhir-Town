// Special work bays: each one is made for its own kind of jobs and gets them done sooner. Everything else can be done there too, at the usual pace.
// A run keeps the bay it is on, and a busy bay can be neither sold nor changed, so nothing about this has to be saved.
import * as cat from "./catalog.ts";

/** A quarter off the time, on top of what a fast employee saves. The pay stays the same. */
export const BAY_FASTER = 0.25;
/** Which jobs belong to which bay. Every job is in exactly one of them. */
export const specials: { id: string; jobs: string[] }[] = [
  { id: "bay_tire", jobs: ["oil", "tires", "brakes"] },
  { id: "bay_paint", jobs: ["rinse", "polish", "panel", "respray"] },
  { id: "bay_engine", jobs: ["aircon", "tune", "overhaul"] },
  { id: "bay_seat", jobs: ["seats", "camper"] },
];
export const specialOf = (item: string) => specials.find((x) => x.id === item);
/** Whether this bay is made for this job. */
export const suits = (item: string, job: string) => !!specialOf(item)?.jobs.includes(job);
export const bayTime = (ms: number, item: string, job: string) => (suits(item, job) ? Math.round((ms * (1 - BAY_FASTER)) / 1000) * 1000 : ms);
/** Changing a bay on the spot: the price of the new one, less what the old one would sell for. */
export const refitPrice = (from: string, to: string) => Math.max(0, cat.item(to).price - Math.floor(cat.item(from).price / 2));
