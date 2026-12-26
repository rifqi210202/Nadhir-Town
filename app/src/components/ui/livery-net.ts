import { carSheet } from "./car-layers";
import book from "./car-nets.json";
import type { Panel } from "./livery-art";

/**
 * The pattern to draw a livery on: the body cut open and laid flat. scripts/cars/nets.js makes one for every car and one for all of them. They share one
 * page, and wheels, windows, windscreen and hood have the same place on each, so a drawing made on any of them fits every car.
 */
/** A sheet holds the five panels upright: left, top, width, height. */
export const SHEET = [1040, 1000] as const;
export const places: Record<Panel, readonly [number, number, number, number]> = { right: [0, 0, 640, 300], left: [0, 300, 640, 300], top: [0, 600, 640, 400], nose: [640, 0, 400, 300], tail: [640, 300, 400, 300] };
/** For each side of the car where its marks lie, across and down, from 0 to 1. */
type Marks = Record<"side" | "top" | "nose" | "tail", number[][]>;
export const nets = { page: book.page as [number, number], any: book.any as Marks, pieces: book.pieces as unknown as Record<Panel, [x: number, y: number, w: number, h: number, quarters: number, cut: number]> };
export const marksOf = (model: string) => (book.cars as Record<string, Marks>)[model];

const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const g = c.getContext("2d", { willReadFrequently: true })!; g.imageSmoothingQuality = "high"; return { c, g }; };

/** Draws a sheet so that the marks of one car come to lie on the marks of another. `k` is the size of the sheet that is drawn on. */
export function bend(g: CanvasRenderingContext2D, k: number, img: HTMLImageElement | HTMLCanvasElement, from: Marks, to: Marks) {
  const u = img.width / SHEET[0], v = img.height / SHEET[1];
  for (const [p, [x, y, w, h]] of Object.entries(places)) {
    const side = p === "left" || p === "right" ? "side" : (p as "top" | "nose" | "tail");
    // The left side runs from nose to tail.
    const line = (m: Marks, i: number) => { const all = [0, ...m[side][i], 1]; return p === "left" && !i ? all.map((q) => 1 - q).reverse() : all; }, [fx, fy, tx, ty] = [line(from, 0), line(from, 1), line(to, 0), line(to, 1)];
    for (let i = 1; i < fx.length; i++) for (let j = 1; j < fy.length; j++) {
      const l = Math.round((x + tx[i - 1] * w) * k), t = Math.round((y + ty[j - 1] * h) * k), r = Math.round((x + tx[i] * w) * k), b = Math.round((y + ty[j] * h) * k); if (r <= l || b <= t) continue;
      g.drawImage(img, (x + fx[i - 1] * w) * u, (y + fy[j - 1] * h) * v, (fx[i] - fx[i - 1]) * w * u, (fy[j] - fy[j - 1]) * h * v, l, t, r - l, b - t);
    }
  }
}

/** Whether a picture of this size was drawn on one of our patterns, or on the boxes of the first version. */
export function madeOn(w: number, h: number): "net" | "boxes" | null {
  const like = ([a, b]: readonly number[]) => Math.abs(w / h - a / b) < 0.003; return w >= 800 && like(nets.page) ? "net" : w >= SHEET[0] && like(SHEET) ? "boxes" : null;
}
/** A drawing on the boxes of the first version belongs to one car. This makes it fit all of them. */
export function fromBoxes(img: HTMLImageElement, model: string) { const { c, g } = canvas(SHEET[0] * 2, SHEET[1] * 2); bend(g, 2, img, marksOf(model), nets.any); return c; }

/** How large the page is while it is read, against its real size. */
const READ = 0.75;
/**
 * Cuts the pieces out of a drawing on a pattern and lays them upright on a sheet. Whatever hangs together with the rim of the page and has its color, or is
 * see-through, is air. The outline of the piece goes too, and then the paint runs on over the edge, because every car needs a little more in another place.
 */
export function fromNet(img: HTMLImageElement) {
  const [w, h] = nets.page.map((v) => Math.round(v * READ)), { c, g } = canvas(w, h); g.drawImage(img, 0, 0, w, h); const im = g.getImageData(0, 0, w, h), d = im.data, n = w * h;
  const air = new Uint8Array(n), list = new Int32Array(n), corner = [d[0], d[1], d[2]], open = d[3] < 40; let end = 0;
  const add = (p: number) => { const i = p * 4; if (!air[p] && (open ? d[i + 3] < 40 : d[i + 3] < 40 || Math.abs(d[i] - corner[0]) + Math.abs(d[i + 1] - corner[1]) + Math.abs(d[i + 2] - corner[2]) < 42)) { air[p] = 1; list[end++] = p; } };
  for (let x = 0; x < w; x++) { add(x); add(n - 1 - x); } for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1); }
  for (let k = 0; k < end; k++) { const p = list[k], x = p % w; if (x) add(p - 1); if (x < w - 1) add(p + 1); if (p >= w) add(p - w); if (p < n - w) add(p + w); }
  // A page painted over from rim to rim has no air at all.
  const full = !open && end > n * 0.9, raw = canvas(w, h), thin = canvas(w, h); if (full) { air.fill(0); end = 0; }
  for (let k = 0; k < end; k++) d[list[k] * 4 + 3] = 0; raw.g.putImageData(im, 0, 0);
  for (let step = 0, k = 0; step < 7; step++) for (const stop = end; k < stop; k++) { const p = list[k], x = p % w; for (const q of [x ? p - 1 : p, x < w - 1 ? p + 1 : p, p >= w ? p - w : p, p < n - w ? p + w : p]) if (!air[q]) { air[q] = 1; list[end++] = q; d[q * 4 + 3] = 0; } } thin.g.putImageData(im, 0, 0);
  const out = canvas(SHEET[0] * 2, SHEET[1] * 2);
  for (const [p, [x, y, long, high, quarters, cut]] of Object.entries(nets.pieces)) {
    const lift = (from: HTMLCanvasElement) => { const o = canvas(long * READ, high * READ); o.g.beginPath(); o.g.rect(0, cut * READ, o.c.width, o.c.height); o.g.clip(); o.g.rotate((-quarters * Math.PI) / 2); o.g.translate(-x * READ, -y * READ); o.g.drawImage(from, 0, 0); return o; };
    let o = lift(thin.c); if (!spread(o.g, o.c.width, o.c.height, cut * READ)) o = lift(raw.c);
    const [l, t, wide, tall] = places[p as Panel]; out.g.drawImage(o.c, l * 2, t * 2, wide * 2, tall * 2);
  }
  return out.c;
}
/** Every empty pixel takes the color of the nearest painted one. Not when most of the piece is empty: then it only holds a few stickers, and the paint of the car shows between them. */
function spread(g: CanvasRenderingContext2D, w: number, h: number, cut: number) {
  const im = g.getImageData(0, 0, w, h), px = new Uint32Array(im.data.buffer), n = w * h, list = new Int32Array(n); let end = 0;
  for (let p = 0; p < n; p++) if (im.data[p * 4 + 3] > 250) list[end++] = p; if (end < w * (h - cut) * 0.3) return false;
  for (let p = 0; p < n; p++) if (im.data[p * 4 + 3] <= 250) px[p] = 0;
  for (let k = 0; k < end; k++) { const p = list[k], x = p % w; for (const q of [x ? p - 1 : p, x < w - 1 ? p + 1 : p, p >= w ? p - w : p, p < n - w ? p + w : p]) if (!px[q]) { px[q] = px[p]; list[end++] = q; } }
  g.putImageData(im, 0, 0); return true;
}

/** The pattern as a picture to draw on. Without a model the one for all cars, where the green parts show on nearly every car. */
export async function pattern(model: string | null, words: Record<Panel, string> & { safe: string }): Promise<Blob> {
  const got = await fetch(carSheet(model ? `${model}-net` : "net")); if (!got.ok) throw new Error(`pattern: ${got.status}`); const url = URL.createObjectURL(await got.blob()), img = new Image(), [w, h] = nets.page, { c, g } = canvas(w, h);
  try { img.src = url; await img.decode(); await document.fonts.load('40px "Lilita One"').catch(() => {}); g.fillStyle = "#cfdcf2"; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0); } finally { URL.revokeObjectURL(url); }
  // The words stand where no piece will ever be.
  const say = (text: string, x: number, y: number, size = 44) => { g.font = `${size}px "Lilita One", sans-serif`; g.fillText(text, x, y, 540); }; g.fillStyle = "#14408a"; g.textAlign = "center"; g.textBaseline = "middle";
  say(words.right, 350, 610); say(words.left, w - 350, 610); say(words.tail, 350, 330); say(words.nose, 350, 1940); say(words.top, w - 350, 1940); if (!model) { g.fillStyle = "#2f7d43"; say(words.safe, w - 350, 330, 36); }
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("empty pattern"))), "image/png"));
}
