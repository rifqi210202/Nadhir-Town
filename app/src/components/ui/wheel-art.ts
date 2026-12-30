import { ARC } from "../../../scripts/cars/roll.js";
import { carPart, carSheet } from "./car-layers";
import { rimSheets, tireSheets } from "./car-look";

export { blur, seen } from "../../../scripts/cars/roll.js";
/** What the wheels of a car do right now, in m/s. `slip` is for the driven wheels at the back, when they turn faster than the car goes. The race writes it, the wheels read it on every picture. */
export type Roll = { v: number; slip: number };
/** On the line with the gas down: 0 rolls, 1 lets the tires turn, 2 lets them smoke. In m/s at the edge of the tire. */
export const slipOf = (smoke: 0 | 1 | 2) => [0, 7, 17][smoke];
/** A wheel seen straight on, nose of the car to the right: sharp, and with its spokes smeared by speed. */
export type WheelArt = { sharp: HTMLCanvasElement; smear: HTMLCanvasElement };
const S = 192, added = (id?: string): id is string => !!id && id !== "standard";
const square = () => { const c = document.createElement("canvas"); c.width = c.height = S; return c; };

/** The average of the wheel at many angles, which is what a camera sees while it turns. */
export function smeared(sharp: HTMLCanvasElement) {
  const c = square(), g = c.getContext("2d")!, n = 20; g.translate(S / 2, S / 2);
  for (let i = 0; i < n; i++) { g.save(); g.rotate((i / (n - 1) - 0.5) * ARC); g.globalAlpha = 1 / (i + 1); g.drawImage(sharp, -S / 2, -S / 2, S, S); g.restore(); }
  return c;
}
const sheets = new Map<string, Promise<HTMLImageElement>>(), ready = new Map<string, Promise<WheelArt | null>>();
const sheet = (name: string) => { let p = sheets.get(name); if (!p) { p = (async () => { const img = new Image(); img.src = carSheet(name); await img.decode(); return img; })(); p.catch(() => sheets.delete(name)); sheets.set(name, p); } return p; };
/** The close-ups of the shop, laid on top of each other. Null when a picture is not on this device: then the wheels of the car picture stay. */
export function wheelArt(model: string, rim?: string, tires?: string): Promise<WheelArt | null> {
  const r = added(rim) && rimSheets.includes(rim) ? rim : "", t = added(tires) && tireSheets.includes(tires) ? tires : "", key = `${r ? "" : model}/${r}/${t}`; let p = ready.get(key); if (p) return p;
  p = (async () => {
    const sharp = square(), g = sharp.getContext("2d")!, own = carPart(model, "standard", 0);
    if (r) g.drawImage(await sheet("rims"), rimSheets.indexOf(r) * S, 0, S, S, 0, 0, S, S); else if (own) { const [left, top, w, h] = own.only!, img = await sheet(own.sheet), k = img.naturalWidth / own.size[0]; g.drawImage(img, (own.from[0] + left) * k, (own.from[1] + top) * k, w * k, h * k, left, top, w, h); } else return null;
    if (t) g.drawImage(await sheet("tires"), tireSheets.indexOf(t) * S, 0, S, S, 0, 0, S, S);
    return { sharp, smear: smeared(sharp) };
  })().catch((e) => { console.warn(e); ready.delete(key); return null; });
  if (ready.size > 40) ready.delete(ready.keys().next().value!); ready.set(key, p); return p;
}
