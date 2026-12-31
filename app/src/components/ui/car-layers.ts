import { filmOf, liftOf, molds, neons } from "./car-look";
import plates from "./car-plates.json";
import rimPlaces from "./car-rims.json";
import { SPOT, spots } from "../../../scripts/cars/cells.js";
import places from "./car-sheets.json";

import { isEv } from "@/game/ev";
import { isF1 } from "@/game/f1";
import { isGas } from "@/game/ice";
import { isStock } from "@/game/nascar";

/** Electric, stock and formula cars and the petrol cars of the dealers have no files: their pictures are taken in the browser, see ev-shots.ts. */
export const isShot = (model: string) => isEv(model) || isGas(model) || isStock(model) || isF1(model);

const added = (id?: string): id is string => !!id && id !== "standard";
/** show: low showroom angle for shop and paint. front, rear: isometric, for the garage. side: races. */
export type CarView = "show" | "front" | "rear" | "side";
/** Parts from the shop, one per slot. Missing or "standard" means what the car came with. */
export type CarFit = { body?: string; lights?: string; tires?: string; suspension?: string; glass?: string; /** Covers the paint, see livery-paint.ts. */ livery?: string; /** What the number plate says, see plate-art.ts. */ plate?: string; /** Whose sticker is on the doors and the hood, see sponsor-art.ts. */ sponsor?: string };
/** What covers the paint, in one word: a livery, the sticker of a sponsor, or one on top of the other. Empty for plain paint. */
export const coatOf = (fit?: CarFit) => `${added(fit?.livery) ? fit.livery : ""}${fit?.sponsor ? `+${fit.sponsor}` : ""}`;
export type CarLook = { model: string; paint: string; /** A set from the shop. Leave it out for the rims the car came with. */ rim?: string; fit?: CarFit };

/** Every picture of a car is this big. */
export const W = 640, H = 560;
/** One picture on top of the last, cut from a sheet. In pixels: how big the sheet is, and where the corner of the picture lies on it. */
export type CarLayer = {
  key: string; sheet: string; size: [width: number, height: number]; from: [x: number, y: number];
  /** The part of the picture that belongs to it: left, top, width, height. Around it lie pieces of other pictures. */
  only?: [x: number, y: number, width: number, height: number];
  /** Fills the shape of the picture with a color, and blends the picture into it. "flat" shows only the color. */
  tint?: { color: string; blend: "multiply" | "hard-light" | "flat" };
  /** The dark inside of the wheel arches, which shows when the body goes up. */
  dark?: true;
};
export const carSheet = (name: string) => `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}cars/${name}.webp`;

/** Written by scripts/cars/render.mjs. Sizes and places count in steps of 8 pixels. A place is x, y, width and height on the sheet, then left and top in the picture, or nothing when the part cannot be seen from there. */
type Places = Record<string, Record<string, { size: number[]; at: Record<string, number[][]> }>>;
const views: CarView[] = ["show", "front", "rear", "side"], STEP = 8;
/** A shop part of this car, wherever its sheet is. */
export function carPart(model: string, part: string, n: number): Pick<CarLayer, "sheet" | "size" | "from" | "only"> | null {
  for (const [name, { size, at }] of Object.entries((places as Places)[model] ?? {})) if (at[part]) {
    const p = at[part][n]; if (!p?.length) return null; const [x, y, w, h, left, top] = p.map((v) => v * STEP);
    return { sheet: `${model}-${name}`, size: [size[0] * STEP, size[1] * STEP], from: [x - left, y - top], only: [left, top, w, h] };
  }
  return null;
}
/** The rear and the front rim of the table in scripts/cars/rims.js. They are photographed once, and stretched to the size of the wheels of this car. */
export function moldLayers(model: string, rim: string, view: CarView): CarLayer[] {
  const { ref, cars } = rimPlaces as unknown as { ref: Record<string, number[]>; cars: Record<string, Record<CarView, number[][]>> };
  return (cars[model]?.[view] ?? []).map(([x, y, w, h], i) => {
    const n = spots.findIndex((id) => id === view || id === `${view}-${i ? "front" : "rear"}`), [rw, rh] = ref[spots[n]], sx = w / rw, sy = h / rh, cx = x + w / 2, cy = y + h / 2;
    return { key: i ? "rims-front" : "rims", sheet: `rim-${rim}`, size: [spots.length * SPOT * sx, SPOT * sy], from: [(n + 0.5) * SPOT * sx - cx, SPOT * 0.5 * sy - cy], only: [x - 1, y - 1, w + 2, h + 2] };
  });
}
/** The car itself has two sheets of three rows: paint, the rest of the body, and what stays on the ground. "show" stands alone, so the shop loads little; these three share the other one. */
const turns: CarView[] = ["front", "rear", "side"];
/** Where the plates of a car are, written by scripts/cars/render.mjs. On the car in metres: how far in front, how high, width and height. In a picture: the upper left corner, then the way to the right and the way down. */
export type PlateSpots = Partial<Record<"nose" | "tail" | "show" | "front" | "rear", number[]>>;
export const plateSpots = (model: string) => (plates as Record<string, PlateSpots>)[model];
/** From a drawing of a plate, one by one, to its place in the picture, for SVG and canvas. In a picture that is shown mirrored the letters still read from left to right. */
export function plateMatrix(model: string, view: CarView, flip?: boolean): [number, number, number, number, number, number] | null {
  const p = view !== "side" && !isShot(model) && plateSpots(model)[view]; if (!p) return null; const [x, y, ax, ay, bx, by] = p; return flip ? [-ax, -ay, bx, by, x + ax, y + ay] : [ax, ay, bx, by, x, y];
}
/** One metre up, as a share of the height of the picture, for the angle of each view. */
const metre: Record<CarView, number> = { show: 33.7, front: 30, rear: 30, side: 34.4 };

/** The picture of an electric car has no file. Its name says what is on it, and ev-shots.ts takes it. */
export const evSheet = ({ model, paint, rim, fit = {} }: CarLook, view: CarView, flip?: boolean) => ["shot", model, paint, rim ?? "", fit.body ?? "", fit.lights ?? "", fit.tires ?? "", fit.suspension ?? "", fit.glass ?? "", fit.plate ?? "", view, flip ? "flip" : ""].join("|");
/**
 * A car from public/cars, from the ground up: glow, wheels with shop tires and rims, then the body, which the suspension moves up by `lift` percent:
 * grey paint tinted here, glass and trim, window film, lights and the body kit. The body has holes where the wheels show.
 * A kit has two layers, its paint and the rest. Between `body` and `over` comes the number plate. The page and the garage photo both draw from this list.
 */
export function carLayers({ model, paint, rim, fit = {} }: CarLook, view: CarView) {
  // One picture with everything on it.
  if (isShot(model)) return { lift: 0, arches: null, ground: [] as CarLayer[], body: [{ key: "trim", sheet: evSheet({ model, paint, rim, fit }, view), size: [W, H], from: [0, 0] }] as CarLayer[], over: [] as CarLayer[] };
  const turned = view !== "show", neon = neons[fit.lights ?? ""], film = filmOf(fit.glass), lift = liftOf(fit.suspension) * metre[view];
  const base = (n: number) => ({ sheet: `${model}-${turned ? "turn" : "show"}`, size: [turned ? W * 3 : W, H * 3] as [number, number], from: [turned ? turns.indexOf(view) * W : 0, n * H] as [number, number] });
  /** Nothing when the car does not wear it, or when it is hidden from this side. */
  const part = (key: string, id?: string, more: Partial<CarLayer> = {}): CarLayer[] => { const p = added(id) && carPart(model, id, views.indexOf(view)); return p ? [{ key, ...p, ...more }] : []; };
  const arches: CarLayer | null = lift > 0 ? { key: "arches", ...base(2), dark: true } : null;
  const ground: CarLayer[] = [
    ...part("glow", neon && "glow", { tint: { color: neon, blend: "flat" } }),
    { key: "ground", ...base(2) }, ...part("tires", fit.tires), ...(added(rim) && rim in molds ? moldLayers(model, rim, view) : part("rims", rim)),
  ];
  const body: CarLayer[] = [
    { key: "paint", ...base(0), tint: { color: paint, blend: "multiply" } }, { key: "trim", ...base(1) },
    ...part("film", film && "glass", { tint: { color: film!, blend: "hard-light" } }),
  ];
  const over: CarLayer[] = [
    ...part("lights", neon ? "led" : fit.lights),
    ...part("kit-paint", added(fit.body) ? `${fit.body}-paint` : undefined, { tint: { color: paint, blend: "multiply" } }), ...part("kit", fit.body),
  ];
  return { lift, arches, ground, body, over };
}
