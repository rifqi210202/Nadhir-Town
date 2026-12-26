import { films, lifts, neons, rimSheets, tireSheets } from "./car-look";

/** show: low showroom angle for shop and paint. front, rear: isometric, for the garage. side: races. */
export type CarView = "show" | "front" | "rear" | "side";
/** Parts from the shop, one per slot. Missing or "standard" means what the car came with. */
export type CarFit = { body?: string; lights?: string; tires?: string; suspension?: string; glass?: string };
export type CarLook = { model: string; paint: string; /** A set from the shop. Leave it out for the rims the car came with. */ rim?: string; fit?: CarFit };

/** One picture on top of the last. The sheet is a grid and cell is the part of it to show. */
export type CarLayer = {
  key: string; sheet: string; grid: [cols: number, rows: number]; cell: [col: number, row: number];
  /** Fills the shape of the picture with a color, and blends the picture into it. "flat" shows only the color. */
  tint?: { color: string; blend: "multiply" | "hard-light" | "flat" };
  /** Only the part of the height where wheels are: 250 to 530 of 560 rows. */
  band?: true;
  /** The dark inside of the wheel arches, which shows when the body goes up. */
  dark?: true;
};
export const BAND = { top: 250 / 560, height: 0.5 };
export const carSheet = (name: string) => `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}cars/${name}.webp`;

const added = (id?: string): id is string => !!id && id !== "standard";
/** Where each view sits on a sheet of two by two. */
const corner: Record<CarView, [number, number]> = { show: [0, 0], front: [1, 0], rear: [0, 1], side: [1, 1] };
/** The car itself has two sheets of three rows: paint, the rest of the body, and what stays on the ground. "show" stands alone, so the shop loads little; these three share the other one. */
const turns: CarView[] = ["front", "rear", "side"];
/** One metre up, as a share of the height of the picture, for the angle of each view. */
const metre: Record<CarView, number> = { show: 33.7, front: 30, rear: 30, side: 34.4 };

/**
 * A car from public/cars, from the ground up: glow, wheels with shop tires and rims, then the body, which the suspension moves up by `lift` percent:
 * grey paint tinted here, glass and trim, window film, lights and the body kit. The body has holes where the wheels show.
 * A kit sheet is four wide: its paint on the left, the rest on the right. The page and the garage photo both draw from this list.
 */
export function carLayers({ model, paint, rim, fit = {} }: CarLook, view: CarView) {
  const turned = view !== "show", [col, row] = corner[view], neon = neons[fit.lights ?? ""], film = films[fit.glass ?? ""], lift = (lifts[fit.suspension ?? ""] ?? 0) * metre[view];
  const base = (n: number) => ({ sheet: `${model}-${turned ? "turn" : "show"}`, grid: [turned ? 3 : 1, 3] as [number, number], cell: [turned ? turns.indexOf(view) : 0, n] as [number, number] });
  const four = (name: string) => ({ sheet: `${model}-${name}`, grid: [2, 2] as [number, number], cell: [col, row] as [number, number] });
  const wheels = (kind: "rims" | "tires", id?: string): CarLayer[] => { const i = (kind === "rims" ? rimSheets : tireSheets).indexOf(id ?? ""); return i < 0 ? [] : [{ key: kind, sheet: `${model}-${kind}-${Math.floor(i / 2) + 1}`, grid: [2, 4], cell: [col, (i % 2) * 2 + row], band: true }]; };
  const kit = { sheet: `${model}-body-${fit.body}`, grid: [4, 2] as [number, number] };
  const arches: CarLayer | null = lift > 0 ? { key: "arches", ...base(2), dark: true } : null;
  const ground: CarLayer[] = [
    ...(neon ? [{ key: "glow", ...four("glow"), tint: { color: neon, blend: "flat" as const } }] : []),
    { key: "ground", ...base(2) }, ...wheels("tires", fit.tires), ...wheels("rims", rim),
  ];
  const body: CarLayer[] = [
    { key: "paint", ...base(0), tint: { color: paint, blend: "multiply" } }, { key: "trim", ...base(1) },
    ...(film ? [{ key: "film", ...four("glass"), tint: { color: film, blend: "hard-light" as const } }] : []),
    ...(added(fit.lights) ? [{ key: "lights", ...four(`lights-${neon ? "led" : fit.lights}`) }] : []),
    ...(added(fit.body) ? [{ key: "kit-paint", ...kit, cell: [col, row] as [number, number], tint: { color: paint, blend: "multiply" as const } }, { key: "kit", ...kit, cell: [col + 2, row] as [number, number] }] : []),
  ];
  return { lift, arches, ground, body };
}
