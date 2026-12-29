import { filmOf, liftOf, neons } from "./car-look";
import { plateSheet } from "./plate-art";

// Pictures of electric cars, taken in the browser from their 3D model. There are over a hundred cars, and each may wear any paint and parts, so they have no files.
const blobs = new Map<string, Promise<Blob>>(), links = new Map<string, string>();
let line: Promise<unknown> = Promise.resolve();
/** One at a time, with room for the page in between. The name comes from `evSheet`. */
export function shotBlob(name: string): Promise<Blob> {
  let p = blobs.get(name); if (p) return p;
  p = line.then(async () => {
    const [, model, paint, rim, body, lights, tires, suspension, glass, plate, view, flip] = name.split("|"), added = (x: string) => (x && x !== "standard" ? x : undefined), { shootCar } = await import("../../../scripts/cars/live.js");
    let word = added(plate) ? await plateSheet(plate).catch(() => null) : null;
    // The page shows this picture mirrored, so its letters are mirrored here.
    if (word && flip) { const c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = word.width; c.height = word.height; g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(word, 0, 0); word = c; }
    const c = await shootCar({ model, paint, rim: added(rim), body: added(body), lights: added(lights), tires: added(tires), lift: liftOf(added(suspension)), film: filmOf(added(glass)), neon: neons[lights] }, view as "show", word);
    const b = await new Promise<Blob | null>((done) => c.toBlob(done, "image/webp", 0.9)); await new Promise((r) => setTimeout(r)); if (!b) throw new Error("no picture"); return b;
  });
  line = p.catch(() => blobs.delete(name)); blobs.set(name, p); return p;
}
export const readyShot = (name: string) => links.get(name);
export async function shotLink(name: string) { const b = await shotBlob(name); let l = links.get(name); if (l) return l; l = URL.createObjectURL(b); const img = new Image(); img.src = l; await img.decode().catch(() => {}); links.set(name, l); return l; }
