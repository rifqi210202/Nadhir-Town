import { carLayers, coatOf, H, plateMatrix, W, type CarLayer, type CarLook, type CarView } from "@/components/ui/car-layers";
import { sheetBitmap } from "@/components/ui/sheet-bitmap";
import { coat } from "@/components/ui/livery-paint";
import { plateSheet } from "@/components/ui/plate-art";

/** Draws the garage photo on a canvas, in the browser. Drawings come from SVG elements on the page, cars from their sheets. */
export type Mood = "day" | "dusk" | "night";
export const shapes = { square: [1440, 1440], story: [1080, 1920], wide: [1920, 1080] } as const;
/** The colors of the sky, for the buttons. */
export const skies: Record<Mood, string> = { day: "linear-gradient(#79c7e8, #9ad761)", dusk: "linear-gradient(#ff9a5e, #e9b6c4)", night: "linear-gradient(#1a2352, #46509a)" };
export type PhotoShape = keyof typeof shapes;
/** What part of the scene is in the picture, in scene pixels. */
export type Frame = { x: number; y: number; w: number; h: number };
export type PhotoLayer = { svg: SVGSVGElement; town?: true } | { car: CarLook; view: CarView; flip: boolean; at: Frame };

async function picture(url: string) { const img = new Image(); img.src = url; await img.decode(); return img; }
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; return { c, g }; };

/** One car from its sheets. */
export async function drawCar(g: CanvasRenderingContext2D, l: Extract<PhotoLayer, { car: CarLook }>) {
  const { lift, arches, ground, body, over } = carLayers(l.car, l.view), w = Math.round(l.at.w), h = Math.round(l.at.h), up = (-lift / 100) * h, spare = canvas(w, h);
  const list: [CarLayer, number][] = [...(arches ? [[arches, up] as [CarLayer, number]] : []), ...ground.map((x): [CarLayer, number] => [x, 0]), ...[...body, ...over].map((x): [CarLayer, number] => [x, up])], last = list.length - over.length - 1;
  const spot = plateMatrix(l.car.model, l.view, l.flip), plate = spot && l.car.fit?.plate ? await plateSheet(l.car.fit.plate).catch(() => null) : null;
  // No larger than this car needs, in steps of an eighth, so every picture on the sheet still starts on a whole pixel.
  const k = Math.min(1, Math.ceil((w / W) * 8) / 8), sizes = new Map(list.map(([x]) => [x.sheet, x.size])), names = [...sizes.keys()], sheets = await Promise.all(names.map((n) => sheetBitmap(n, sizes.get(n)!, k)));
  const images = list.map(([x]) => sheets[names.indexOf(x.sheet)]), livery = coatOf(l.car.fit), dressed = livery ? await coat({ model: l.car.model, paint: l.car.paint, livery, view: l.view, flip: l.flip }).catch(() => null) : null;
  g.save(); g.translate(l.at.x + l.at.w / 2, l.at.y); if (l.flip) g.scale(-1, 1); g.translate(-l.at.w / 2, 0);
  list.forEach(([x, dy], i) => {
    const img = images[i], s = spare.g, [left, top, wide, high] = x.only ?? [0, 0, W, H], q = img.width / x.size[0], qy = img.height / x.size[1], put = () => s.drawImage(img, (x.from[0] + left) * q, (x.from[1] + top) * qy, wide * q, high * qy, (left / W) * w, (top / H) * h, (wide / W) * w, (high / H) * h);
    s.globalCompositeOperation = "source-over"; s.clearRect(0, 0, w, h);
    if (dressed && x.key === "paint") s.drawImage(dressed, 0, 0, w, h);
    else if (x.tint) { s.fillStyle = x.tint.color; s.fillRect(0, 0, w, h); if (x.tint.blend !== "flat") { s.globalCompositeOperation = x.tint.blend; put(); } s.globalCompositeOperation = "destination-in"; put(); } else put();
    if (x.dark) { s.globalCompositeOperation = "source-atop"; s.fillStyle = "rgb(0 0 0 / .85)"; s.fillRect(0, 0, w, h); }
    g.drawImage(spare.c, 0, dy);
    if (plate && i === last) { g.save(); g.translate(0, up); g.scale(w / W, h / H); g.transform(...spot!); g.drawImage(plate, 0, 0, 1, 1); g.restore(); }
  });
  g.restore(); sheets.forEach((b) => b.close());
}

/** Where the towns of the story are, for a photo of one car. */
const files = new Map<string, Promise<Blob>>();
async function town(name: string) {
  let p = files.get(name); if (!p) { p = fetch(`${process.env.NEXT_PUBLIC_ASSETS ?? "/"}story/${name}.webp`).then((r) => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.blob(); }); p.catch(() => files.delete(name)); files.set(name, p); }
  return createImageBitmap(await p);
}
/** The street starts here, from the top of the picture. The car stands on it. */
const STREET = 0.64, /** Where the edge of the street begins in its picture, below the crowd. */ CURB = 0.206;
/** The town, the street, and the player beside the car. Everything that is behind the car. */
export async function drawTown(c: HTMLCanvasElement, o: { place: string; shape: PhotoShape; me: SVGSVGElement | null }) {
  const [W, H] = shapes[o.shape], [back, road] = await Promise.all([town(`${o.place}-wide`), town(`${o.place}-road`)]), spare = canvas(W, H), g = spare.g, top = Math.round(H * STREET);
  const k = Math.max(W / back.width, (top + 4) / back.height); g.drawImage(back, (W - back.width * k) / 2, top + 4 - back.height * k, back.width * k, back.height * k);
  // The street without its crowd and without its near edge.
  const from = Math.round(road.height * CURB), high = Math.round(road.height * 0.9) - from; g.drawImage(road, 0, from, Math.min(road.width, (high * W) / (H - top)), high, 0, top, W, H - top);
  const f = g.createLinearGradient(0, top, 0, H); f.addColorStop(0, "rgb(8 38 74 / 0)"); f.addColorStop(1, "rgb(8 38 74 / .38)"); g.fillStyle = f; g.fillRect(0, top, W, H - top);
  if (o.me) { const tall = Math.min(W * 0.4, H * 0.42), x = W * 0.05, y = H * 0.75 - tall; g.save(); g.fillStyle = "rgb(8 20 40 / .3)"; g.beginPath(); g.ellipse(x + tall / 3, y + tall * 0.95, tall * 0.24, tall * 0.045, 0, 0, 7); g.fill(); g.restore(); await drawSvg(g, o.me, tall * (2 / 3), tall, 1, x, y); }
  back.close(); road.close(); c.width = W; c.height = H; c.getContext("2d")!.drawImage(spare.c, 0, 0);
}
/** Only the name plate, on a clear picture. */
export async function drawPlate(c: HTMLCanvasElement, shape: PhotoShape, name: string, line: string) { const [W, H] = shapes[shape], f = await fonts(), spare = canvas(W, H); plate(spare.g, W, H, name, line, f); c.width = W; c.height = H; c.getContext("2d")!.drawImage(spare.c, 0, 0); }
/** Puts the three layers together. Without 3D the car is drawn from its pictures, where the page shows it too. */
export async function takeCarPhoto(o: { shape: PhotoShape; town: HTMLCanvasElement; plate: HTMLCanvasElement; car: HTMLCanvasElement | CarLook }): Promise<Blob> {
  const [W, H] = shapes[o.shape], { c, g } = canvas(W, H); g.drawImage(o.town, 0, 0);
  if (o.car instanceof HTMLCanvasElement) g.drawImage(o.car, 0, 0, W, H); else { const w = Math.min(W * 0.8, H * 0.6), h = w * 0.875; await drawCar(g, { car: o.car, view: "show", flip: false, at: { x: (W - w) / 2, y: H * 0.8 - h, w, h } }); }
  g.drawImage(o.plate, 0, 0); return toFile(c);
}
const toFile = (c: HTMLCanvasElement) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("empty photo"))), "image/jpeg", 0.92));

type Words = { text: string; at: DOMMatrix; size: number; fill: string; font: string };
/** A picture of an SVG has no access to the fonts of the page, so writing is taken out and drawn afterwards. */
async function drawSvg(g: CanvasRenderingContext2D, svg: SVGSVGElement, W: number, H: number, scale: number, x = 0, y = 0) {
  const words: Words[] = [...svg.querySelectorAll("text")].map((x) => ({ text: x.textContent ?? "", at: DOMMatrix.fromMatrix(x.getCTM()!), size: Number(x.getAttribute("font-size")), fill: x.getAttribute("fill") ?? "#000", font: getComputedStyle(x).fontFamily }));
  const copy = svg.cloneNode(true) as SVGSVGElement; copy.querySelectorAll("text").forEach((x) => x.remove()); copy.setAttribute("xmlns", "http://www.w3.org/2000/svg"); copy.setAttribute("width", `${W}`); copy.setAttribute("height", `${H}`);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" }));
  try { g.drawImage(await picture(url), x, y, W, H); } finally { URL.revokeObjectURL(url); }
  for (const w of words) { g.save(); g.scale(scale, scale); g.transform(w.at.a, w.at.b, w.at.c, w.at.d, w.at.e, w.at.f); g.font = `${w.size}px ${w.font}`; g.fillStyle = w.fill; g.textAlign = "center"; g.fillText(w.text, 0, 0); g.restore(); }
}

function wash(g: CanvasRenderingContext2D, W: number, H: number, mode: GlobalCompositeOperation, ...stops: string[]) {
  const f = g.createLinearGradient(0, 0, W * 0.25, H); stops.forEach((s, i) => f.addColorStop(stops.length > 1 ? i / (stops.length - 1) : 0, s));
  g.save(); g.globalCompositeOperation = mode; g.fillStyle = f; g.fillRect(0, 0, W, H); g.restore();
}
function shine(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, color); f.addColorStop(1, "transparent");
  g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}

/** The name plate at the bottom. */
function plate(g: CanvasRenderingContext2D, W: number, H: number, name: string, line: string, fonts: { sign: string; sans: string }) {
  const k = Math.min(W, H) / 1080, h = 150 * k, most = W - 80 * k; let size = 66 * k;
  g.save(); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round";
  const wide = () => { g.font = `${size}px ${fonts.sign}`; return g.measureText(name).width; };
  while (wide() > most - 110 * k && size > 20 * k) size -= 2 * k;
  g.font = `700 ${34 * k}px ${fonts.sans}`; const under = g.measureText(line).width; const w = Math.min(most, Math.max(wide(), under) + 110 * k), x = (W - w) / 2, y = H - h - 40 * k;
  const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, "#2f7fd4"); f.addColorStop(0.5, "#1557a3"); f.addColorStop(1, "#0c3c74");
  g.shadowColor = "rgb(8 38 74 / .45)"; g.shadowOffsetY = 8 * k; g.shadowBlur = 18 * k; g.beginPath(); g.roundRect(x, y, w, h, 44 * k); g.fillStyle = "#ffffff"; g.fill(); g.shadowColor = "transparent";
  g.beginPath(); g.roundRect(x + 7 * k, y + 7 * k, w - 14 * k, h - 14 * k, 37 * k); g.fillStyle = f; g.fill();
  g.font = `${size}px ${fonts.sign}`; g.strokeStyle = "#08264a"; g.lineWidth = 9 * k; g.strokeText(name, W / 2, y + 78 * k); g.fillStyle = "#ffd23f"; g.fillText(name, W / 2, y + 78 * k);
  g.font = `700 ${34 * k}px ${fonts.sans}`; g.fillStyle = "#ffffff"; g.fillText(line, W / 2, y + 122 * k); g.restore();
}

async function fonts() {
  const css = getComputedStyle(document.documentElement), f = { sign: css.getPropertyValue("--font-sign") || "sans-serif", sans: css.getPropertyValue("--font-sans") || "sans-serif" };
  await Promise.all([document.fonts.load(`40px ${f.sign}`), document.fonts.load(`700 40px ${f.sans}`)]).catch(() => {}); return f;   // without them the photo still works
}
export async function takePhoto(o: { /** The color of the grass. */ ground: string; shape: PhotoShape; frame: Frame; layers: PhotoLayer[]; mood: Mood; lamps: { x: number; y: number }[]; name: string; line: string }): Promise<Blob> {
  const [W, H] = shapes[o.shape], k = W / o.frame.w, { c, g } = canvas(W, H), f = await fonts();
  g.fillStyle = o.ground; g.fillRect(0, 0, W, H);
  for (const l of o.layers) {
    if ("svg" in l) await drawSvg(g, l.svg, W, H, k);
    else await drawCar(g, { ...l, at: { x: (l.at.x - o.frame.x) * k, y: (l.at.y - o.frame.y) * k, w: l.at.w * k, h: l.at.h * k } });
    if ("svg" in l && l.town && o.mood === "night") {      // the street goes dark, the garage keeps its lights on
      wash(g, W, H, "multiply", "#3a4a92", "#5560a8"); shine(g, W / 2, H * 0.44, Math.min(W, H) * 0.95, "rgb(255 178 74 / .8)");
      for (const p of o.lamps) shine(g, (p.x - o.frame.x) * k, (p.y - o.frame.y) * k, 150 * k, "rgb(255 236 160 / .75)");
    }
  }
  if (o.mood === "night") { wash(g, W, H, "multiply", "#e6e4f8"); shine(g, W / 2, H * 0.44, Math.min(W, H) * 0.6, "rgb(255 200 120 / .22)"); }
  if (o.mood === "dusk") { wash(g, W, H, "multiply", "#ffb27a", "#ffd9b0", "#e9b6c4"); shine(g, W * 0.1, 0, Math.max(W, H) * 0.8, "rgb(255 170 80 / .5)"); }
  plate(g, W, H, o.name, o.line, f); return toFile(c);
}
