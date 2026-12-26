import { PICTURE } from "@/game/livery";
import { SHEET } from "@/components/ui/livery-paint";

export type Picked = { data: string; /** Some of it is see-through. */ clear: boolean; /** It has the size of our template. */ template: boolean };
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; return { c, g }; };
/**
 * Reads a PNG or JPG from the device and makes it small enough to keep in the browser. Nothing leaves the device.
 * Throws "kind" when it is no such picture and "big" when it is far too large to open safely.
 */
export async function readPicture(file: File): Promise<Picked> {
  if (file.size > 25_000_000) throw new Error("big"); const head = new Uint8Array(await file.slice(0, 4).arrayBuffer()), png = head[0] === 0x89 && head[1] === 0x50, jpg = head[0] === 0xff && head[1] === 0xd8; if (!png && !jpg) throw new Error("kind");
  const url = URL.createObjectURL(new Blob([file], { type: png ? "image/png" : "image/jpeg" })), img = new Image();
  try { img.src = url; await img.decode().catch(() => { throw new Error("kind"); }); const { naturalWidth: w, naturalHeight: h } = img; if (!w || !h) throw new Error("kind"); if (w * h > 60_000_000) throw new Error("big");
    const tiny = canvas(96, 96); tiny.g.drawImage(img, 0, 0, 96, 96); const px = tiny.g.getImageData(0, 0, 96, 96).data; let clear = false; if (png) for (let i = 3; i < px.length; i += 4) if (px[i] < 250) { clear = true; break; }
    // Smaller and smaller until it fits. A see-through picture needs a kind that keeps that; where webp cannot be written the browser answers with a png.
    for (let k = Math.min(1, 1400 / Math.max(w, h)); ; k *= 0.82) { const { c, g } = canvas(w * k, h * k); g.drawImage(img, 0, 0, c.width, c.height); const data = clear ? c.toDataURL("image/webp", 0.86) : c.toDataURL("image/jpeg", 0.86); if (data.length <= PICTURE) return { data, clear, template: w >= SHEET[0] && Math.abs(w / h - SHEET[0] / SHEET[1]) < 0.002 }; if (Math.max(c.width, c.height) < 48) throw new Error("big"); }
  } finally { URL.revokeObjectURL(url); }
}
