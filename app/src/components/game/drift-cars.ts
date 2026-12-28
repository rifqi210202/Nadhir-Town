import { coatOf, H, plateSpots, W, type CarLook } from "@/components/ui/car-layers";
import { filmOf, liftOf, neons } from "@/components/ui/car-look";
import { liverySheet } from "@/components/ui/livery-paint";
import { plateSheet } from "@/components/ui/plate-art";
import { blur, seen, smeared, type WheelArt } from "@/components/ui/wheel-art";
import { drawCar } from "./photo";

/** A car from above in every direction. `shots[0]` points to the right on the screen, and the next ones turn clockwise. `wide` is how many meters of the car model a picture shows, `ground` how far down its middle stands. */
export type Turntable = { shots: HTMLCanvasElement[]; wide: number; ground: number; solid: boolean; /** The wheels, to turn them over the photo. `at` holds the ones that can be seen, for every shot. */ wheels?: { art: WheelArt; meters: number; at: number[][][] } };
const FRAMES = 48;

/** Your own car with everything that is on it, photographed around with the 3D model. It pauses now and then, so the page stays awake. */
async function round(look: CarLook, size: number, off: () => boolean): Promise<Turntable> { const v = await viewer(); try { return await shoot(v, look, size, FRAMES, off); } finally { v.dispose(); } }
// The one-page version loads the 3D part later and gives a promise, so this waits for it.
const viewer = async () => { const { createViewer } = await import("../../../scripts/cars/live.js"); return await createViewer(document.createElement("canvas")); };
async function shoot(v: Awaited<ReturnType<typeof viewer>>, look: CarLook, size: number, frames: number, off: () => boolean): Promise<Turntable> {
  const fit = look.fit ?? {}, word = coatOf(fit);
  v.show({ model: look.model, paint: look.paint, rim: look.rim, body: fit.body, lights: fit.lights, tires: fit.tires, lift: liftOf(fit.suspension), film: filmOf(fit.glass), neon: neons[fit.lights ?? ""] });
  const [skin, board] = await Promise.all([word ? liverySheet(look.model, word, 1).catch(() => null) : null, fit.plate && fit.plate !== "standard" ? plateSheet(fit.plate).catch(() => null) : null]); v.dress(skin); if (board) v.plate(board, plateSpots(look.model));
  const shots: HTMLCanvasElement[] = []; for (let i = 0; i < frames; i++) { if (off()) throw new Error("closed"); shots.push(v.above((i * 360) / frames, size)); if (i % 6 === 5) await new Promise((r) => setTimeout(r)); } const w = v.wheels(); return { shots, wide: 6.4, ground: 0.62, solid: true, wheels: { art: { sharp: w.face, smear: smeared(w.face) }, meters: w.meters, at: shots.map((_, i) => w.at((i * 360) / frames)) } };
}
/** Without 3D there are four pictures, one for each corner. */
async function corners(look: CarLook, size: number): Promise<Turntable> {
  const one = async (view: "front" | "rear", flip: boolean) => { const c = document.createElement("canvas"); c.width = size; c.height = Math.round((size * H) / W); await drawCar(c.getContext("2d")!, { car: look, view, flip, at: { x: 0, y: 0, w: c.width, h: c.height } }); return c; };
  return { shots: await Promise.all([one("front", false), one("front", true), one("rear", true), one("rear", false)]), wide: 3.3, ground: 0.616, solid: false };
}
export const turntable = (look: CarLook, size: number, off: () => boolean): Promise<Turntable> => round(look, size, off).catch((e) => { if (!off()) console.warn(e); return corners(look, size); });
/** Many cars at once with one 3D view: yours in full, the others in fewer pictures. A slow device takes fewer still, so nobody waits long. `onCar` hears of every car that is ready. */
export async function turntables(looks: CarLook[], size: number, off: () => boolean, onCar: (n: number) => void): Promise<Turntable[]> {
  const v = await viewer().catch(() => null), out: Turntable[] = [];
  let few = FRAMES / 2; const from = performance.now();
  try { for (const [i, look] of looks.entries()) { if (i === 1) few = Math.min(few, Math.max(8, 4 * Math.floor(6000 / ((performance.now() - from) / FRAMES) / (looks.length - 1) / 4))); if (off()) throw new Error("closed"); out.push(await (v ? shoot(v, look, i ? Math.round(size * 0.8) : size, i ? few : FRAMES, off) : Promise.reject(new Error("no 3D"))).catch((e) => { if (off()) throw e; return corners(look, size); })); onCar(i + 1); } return out; } finally { v?.dispose(); }
}
const shotNo = (x: Turntable, yaw: number) => { const n = x.shots.length, k = (yaw / (2 * Math.PI)) * n - (x.solid ? 0 : 0.5); return ((Math.round(k) % n) + n) % n; };
/** How far the rear and the front wheels of a car have turned, and how fast they turn. */
export type Turned = { at: [rear: number, front: number]; w: [rear: number, front: number] };
export const newTurned = (): Turned => ({ at: [0, 0.4], w: [0, 0] });
/** `v` is the speed of the car and `slip` that of the driven wheels, in m/s. */
export function rollOn(t: Turned, x: Turntable, v: number, slip: number, dt: number) { const R = x.wheels?.meters ?? 0.34; t.w = [Math.max(v, slip) / R, v / R]; t.w.forEach((w, i) => { t.at[i] = (t.at[i] + seen(w) * dt) % (2 * Math.PI); }); }
/** Draws the car whose nose points to `yaw`, in radians, in a box of w by h, with its wheels turned as far as they are. */
export function drawShot(g: CanvasRenderingContext2D, x: Turntable, yaw: number, left: number, top: number, w: number, t: Turned) {
  const n = shotNo(x, yaw), shot = x.shots[n], h = (w * shot.height) / shot.width; g.drawImage(shot, left, top, w, h); if (!x.wheels) return;
  // Only the rim turns: the tire around it stays as it lies under the arch.
  const { art, at } = x.wheels, S = art.sharp.width, k = 0.74 / 2 / x.wheels.meters;
  at[n].forEach(([a, b, nx, ny, dx, dy], i) => { g.save(); g.translate(left + a * w, top + b * h); g.transform(nx * w, ny * h, dx * w, dy * h, 0, 0); g.rotate(t.at[i]); g.beginPath(); g.arc(0, 0, RIM, 0, 7); g.clip(); g.drawImage(art.sharp, 0, 0, S, S, -k, -k, 2 * k, 2 * k); const soft = blur(t.w[i]); if (soft > 0) { g.globalAlpha = soft; g.drawImage(art.smear, 0, 0, S, S, -k, -k, 2 * k, 2 * k); } g.restore(); });
}
const RIM = 0.84;   // of the wheel, as in scripts/cars/build.js
