import { coatOf, H, plateSpots, W, type CarLook } from "@/components/ui/car-layers";
import { filmOf, liftOf, neons } from "@/components/ui/car-look";
import { liverySheet } from "@/components/ui/livery-paint";
import { plateSheet } from "@/components/ui/plate-art";
import { drawCar } from "./photo";

/** A car from above in every direction. `shots[0]` points to the right on the screen, and the next ones turn clockwise. `wide` is how many meters of the car model a picture shows, `ground` how far down its middle stands. */
export type Turntable = { shots: HTMLCanvasElement[]; wide: number; ground: number; solid: boolean };
const FRAMES = 48;

/** Your own car with everything that is on it, photographed around with the 3D model. It pauses now and then, so the page stays awake. */
async function round(look: CarLook, size: number, off: () => boolean): Promise<Turntable> {
  // The one-page version loads the 3D part later and gives a promise, so this waits for it.
  const { createViewer } = await import("../../../scripts/cars/live.js"), v = await createViewer(document.createElement("canvas")), fit = look.fit ?? {}, word = coatOf(fit);
  try {
    v.show({ model: look.model, paint: look.paint, rim: look.rim, body: fit.body, lights: fit.lights, tires: fit.tires, lift: liftOf(fit.suspension), film: filmOf(fit.glass), neon: neons[fit.lights ?? ""] });
    const [skin, board] = await Promise.all([word ? liverySheet(look.model, word, 1).catch(() => null) : null, fit.plate && fit.plate !== "standard" ? plateSheet(fit.plate).catch(() => null) : null]); v.dress(skin); if (board) v.plate(board, plateSpots(look.model));
    const shots: HTMLCanvasElement[] = []; for (let i = 0; i < FRAMES; i++) { if (off()) throw new Error("closed"); shots.push(v.above((i * 360) / FRAMES, size)); if (i % 6 === 5) await new Promise((r) => setTimeout(r)); } return { shots, wide: 6.4, ground: 0.62, solid: true };
  } finally { v.dispose(); }
}
/** Without 3D there are four pictures, one for each corner. */
async function corners(look: CarLook, size: number): Promise<Turntable> {
  const one = async (view: "front" | "rear", flip: boolean) => { const c = document.createElement("canvas"); c.width = size; c.height = Math.round((size * H) / W); await drawCar(c.getContext("2d")!, { car: look, view, flip, at: { x: 0, y: 0, w: c.width, h: c.height } }); return c; };
  return { shots: await Promise.all([one("front", false), one("front", true), one("rear", true), one("rear", false)]), wide: 3.3, ground: 0.616, solid: false };
}
export const turntable = (look: CarLook, size: number, off: () => boolean): Promise<Turntable> => round(look, size, off).catch((e) => { if (!off()) console.warn(e); return corners(look, size); });
/** The picture for a car whose nose points this way, in radians. */
export function shotAt(x: Turntable, yaw: number) { const n = x.shots.length, k = (yaw / (2 * Math.PI)) * n - (x.solid ? 0 : 0.5); return x.shots[((Math.round(k) % n) + n) % n]; }
