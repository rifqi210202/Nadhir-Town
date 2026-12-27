import { random } from "@/game/race";
import { carLayers, carSheet, H, W, type CarLook, type CarView } from "./car-layers";

/** Dust and mud on a car, in the browser. It is drawn over the finished picture, so it fits every car with every kit. */
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return { c, g: c.getContext("2d", { willReadFrequently: true })! }; };

/** A sheet as a bitmap, `k` times its size. The browser unpacks it beside the page, which an image element does on the page itself: 50 ms per car in which nothing moves. */
async function bitmap(name: string, [w, h]: readonly number[], k: number) {
  const r = await fetch(carSheet(name)); if (!r.ok) throw new Error(`${name}: ${r.status}`); const file = await r.blob();
  return createImageBitmap(file, { resizeWidth: w * k, resizeHeight: h * k, resizeQuality: "medium" }).catch(() => createImageBitmap(file));
}
/** The outline of the car as it stands there, filled with white: body, kit and wheels, but not the shadow under it. */
export async function shapeOf(look: CarLook, view: CarView, k = 1): Promise<HTMLCanvasElement> {
  const { lift, ground, body, over } = carLayers(look, view), up = (-lift / 100) * H, { c, g } = canvas(W * k, H * k);
  const list = [...ground.filter((x) => x.key !== "glow").map((x) => ({ x, dy: 0 })), ...[...body, ...over].filter((x) => x.key !== "film").map((x) => ({ x, dy: up }))], sizes = new Map(list.map(({ x }) => [x.sheet, x.size])), names = [...sizes.keys()], sheets = await Promise.all(names.map((n) => bitmap(n, sizes.get(n)!, k)));
  g.scale(k, k); list.forEach(({ x, dy }) => { const [left, top, wide, high] = x.only ?? [0, 0, W, H], b = sheets[names.indexOf(x.sheet)], q = b.width / x.size[0]; g.drawImage(b, (x.from[0] + left) * q, (x.from[1] + top) * q, wide * q, high * q, left, top + dy, wide, high); }); sheets.forEach((b) => b.close());
  // The shadow is see-through and the car is not.
  const all = g.getImageData(0, 0, c.width, c.height), d = all.data; for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.max(0, d[i + 3] - 170) * 3; } g.putImageData(all, 0, 0); return c;
}

/** The mud itself, as big as a picture of a car. The spots are always the same, and there are more of them on a dirtier car. */
const mud = new Map<number, HTMLCanvasElement>();
function mudOf(level: number) {
  let c = mud.get(level); if (c) return c; const x = canvas(W, H), g = x.g, r = random(77), n = [0, 26, 70, 150][level], fall = g.createLinearGradient(0, 60, 0, H - 70);
  fall.addColorStop(0, `rgb(150 118 74 / ${[0, 0.16, 0.24, 0.34][level]})`); fall.addColorStop(0.55, `rgb(134 100 58 / ${[0, 0.24, 0.42, 0.56][level]})`); fall.addColorStop(1, `rgb(98 68 34 / ${[0, 0.42, 0.68, 0.86][level]})`); g.fillStyle = fall; g.fillRect(0, 0, W, H);
  // Splashes come from below, so most of them are low.
  for (let i = 0; i < n; i++) {
    const px = 20 + r() * (W - 40), py = 90 + (1 - r() ** (level === 3 ? 1.5 : 2.4)) * (H - 150), size = (5 + r() * 15) * (0.55 + (py / H) * 0.8), turn = r() * 6.3; g.fillStyle = r() < 0.5 ? "rgb(92 62 30 / .8)" : "rgb(116 82 42 / .75)";
    g.beginPath(); for (let a = 0; a < 30; a++) { const q = (a / 30) * 6.283, far = size * (0.74 + 0.16 * Math.sin(q * 3 + turn) + 0.1 * Math.sin(q * 5 + turn * 2)); g.lineTo(px + Math.cos(q) * far * 1.25, py + Math.sin(q) * far); } g.fill();
    for (let j = 0; j < 4; j++) { const q = r() * 6.3, far = size * (1.2 + r()); g.beginPath(); g.arc(px + Math.cos(q) * far, py + Math.sin(q) * far, 1 + r() * size * 0.16, 0, 7); g.fill(); }
  }
  c = x.c; mud.set(level, c); return c;
}

const done = new Map<string, Promise<HTMLCanvasElement>>(); let line: Promise<unknown> = Promise.resolve();
export const dirtKey = ({ model, rim, fit = {} }: CarLook, view: CarView, level: number) => [model, view, level, rim, fit.body, fit.lights, fit.tires, fit.suspension].join(" ");
/** The dirt of this car, for on top of its picture. In the garage half the size is enough. One car at a time, so a full garage stays quick. */
export function dirtOn(look: CarLook, view: CarView, level: number): Promise<HTMLCanvasElement> {
  const key = dirtKey(look, view, level); let p = done.get(key); if (p) return p;
  p = line.then(() => shapeOf(look, view, view === "show" ? 1 : 0.5)).then((shape) => { const { c, g } = canvas(shape.width, shape.height); g.drawImage(shape, 0, 0); g.globalCompositeOperation = "source-in"; g.drawImage(mudOf(level), 0, 0, c.width, c.height); return c; });
  line = p.catch(() => done.delete(key)); done.set(key, p); if (done.size > 60) done.delete(done.keys().next().value!); return p;
}
