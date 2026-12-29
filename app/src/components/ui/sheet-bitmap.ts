import { carSheet } from "./car-layers";
import { shotBlob } from "./ev-shots";

// The files stay in memory as they came, packed, so they are small. Fetched first, so the pixels may be read, whatever address they come from.
const files = new Map<string, Promise<Blob>>();
function file(name: string) {
  if (name.startsWith("shot|")) return shotBlob(name);
  let p = files.get(name);
  if (!p) { p = fetch(carSheet(name)).then((r) => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.blob(); }); p.catch(() => files.delete(name)); files.set(name, p); }
  return p;
}
/** A sheet from public/cars as a bitmap, `k` times its size. The browser unpacks it beside the page, which an image element does on the page itself: 50 ms per car, and more on a phone, in which nothing moves. Close it after use, it is large. */
export async function sheetBitmap(name: string, [w, h]: readonly number[], k: number): Promise<ImageBitmap> {
  const x = await file(name); return createImageBitmap(x, { resizeWidth: Math.round(w * k), resizeHeight: Math.round(h * k), resizeQuality: "high" }).catch(() => createImageBitmap(x));
}
