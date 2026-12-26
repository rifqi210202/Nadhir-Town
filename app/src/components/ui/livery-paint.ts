import { readOwn, type Own } from "@/game/livery";
import { pictures } from "@/game/pictures";
import { carSheet, H, W, type CarView } from "./car-layers";
import spans from "./car-skins.json";
import { art, panels, type Panel, type Size } from "./livery-art";

/**
 * Puts a livery on a car, in the browser. First the five panels are drawn on one sheet. Then the map of the body from scripts/cars says for every
 * pixel of the picture of the car which point of the sheet lies there. The car in 3D uses the same sheet, see panelAt in scripts/cars/build.js.
 */
/** The sheet, which is also the template a player can draw on: left, top, width, height. */
export const SHEET = [1040, 1000] as const;
export const places: Record<Panel, readonly [number, number, number, number]> = { right: [0, 0, 640, 300], left: [0, 300, 640, 300], top: [0, 600, 640, 400], nose: [640, 0, 400, 300], tail: [640, 300, 400, 300] };
export type Meters = Size & { /** The height of a panel on the side. */ high: number; roof: number };
export function sizeOf(model: string): Meters { const [a, b, sill, roof, w, belt, from, to, low] = (spans as Record<string, number[]>)[model]; return { a, b, w, belt: roof - belt, sill: roof - low, from, to, high: roof - sill, roof }; }

const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return { c, g: c.getContext("2d", { willReadFrequently: true })! }; };

/** Calls `f` with every panel, measured in metres with the upper left corner at 0, 0. */
function each(g: CanvasRenderingContext2D, k: number, s: Meters, f: (p: Panel, wide: number, high: number) => void) {
  for (const p of panels) {
    const [x, y, w, h] = places[p], wide = p === "nose" || p === "tail" ? s.w * 2 : s.b - s.a, high = p === "top" ? s.w * 2 : s.high;
    g.save(); g.setTransform(k, 0, 0, k, 0, 0); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(w / wide, h / high); f(p, wide, high); g.restore();
  }
}
/** The picture fills the box and may stick out of it, or fits inside as a sticker. */
function lay(g: CanvasRenderingContext2D, img: HTMLImageElement, o: Own, [x, y, w, h]: number[], inside = false, turn = 0) {
  const k = (inside ? Math.min : Math.max)(w / img.width, h / img.height) * (o.size / 100); g.save(); g.translate(x + w / 2 + (o.right / 100) * w, y + h / 2 + (o.down / 100) * h); g.rotate(turn); g.drawImage(img, (-img.width * k) / 2, (-img.height * k) / 2, img.width * k, img.height * k); g.restore();
}
function drawOwn(g: CanvasRenderingContext2D, k: number, s: Meters, o: Own, img: HTMLImageElement) {
  if (o.way === "template") { g.drawImage(img, 0, 0, SHEET[0] * k, SHEET[1] * k); return; }
  each(g, k, s, (p, wide, high) => {
    const flank = p === "left" || p === "right"; if (!flank && o.way === "sides") return;
    if (p === "left" && o.mirrored) { g.translate(wide, 0); g.scale(-1, 1); }
    // Above the belt line there is mostly glass, so the picture is centred on the metal below it.
    const metal = [0, s.belt, wide, s.sill - s.belt];
    if (o.way !== "sticker") return lay(g, img, o, p === "top" ? [0, 0, wide, high] : metal);
    if (flank) { const w = wide * 0.34; lay(g, img, o, [(wide - w) / 2, s.belt + 0.05, w, s.sill - s.belt - 0.12], true); }
    // On the hood it stands upright for somebody in front of the car.
    if (p === "top") { const long = s.b - s.to; lay(g, img, { ...o, right: 0, down: 0 }, [s.to - s.a + long * 0.1, high / 2 - long * 0.4, long * 0.8, long * 0.8], true, -Math.PI / 2); }
  });
}
function drawArt(g: CanvasRenderingContext2D, k: number, s: Meters, id: string) {
  const a = art[id]; if (!a) throw new Error(`no drawing for ${id}`);
  each(g, k, s, (p, wide, high) => {
    const flank = p === "left" || p === "right", end = p === "nose" || p === "tail"; g.save();
    if ("draw" in a) { if (p === "left") { g.translate(wide, 0); g.scale(-1, 1); } if (end) g.translate(s.w, 0); else g.translate(-s.a, p === "top" ? s.w : 0); a.draw(g, s, p); }
    else if ("fold" in a) {
      if (p === "top") { for (const m of [1, -1]) { g.save(); g.beginPath(); g.rect(0, m > 0 ? s.w : 0, wide, s.w); g.clip(); g.translate(-s.a, s.w); g.scale(1, m); a.fold(g, s); g.restore(); } }
      else if (flank) { if (p === "left") { g.translate(wide, 0); g.scale(-1, 1); } g.translate(-s.a, s.belt - s.w); a.fold(g, s); }
      // The ends go on where the sides stop, and meet in the middle.
      else for (const m of [1, -1]) { g.save(); g.beginPath(); g.rect(m > 0 ? 0 : s.w, 0, s.w, high); g.clip(); g.translate(m > 0 ? 0 : s.w * 2, s.belt - s.w); g.scale(m, 1); if (p === "nose") g.translate(-s.b, 0); else { g.translate(s.a, 0); g.scale(-1, 1); } a.fold(g, s); g.restore(); }
    } else {
      // Everything lies in one plane seen from above; sides, nose and tail are folded down from it.
      if (p === "top") g.translate(-s.a, s.w); else if (p === "right") g.translate(-s.a, s.belt - s.w); else if (p === "left") { g.translate(s.b, s.belt - s.w); g.rotate(Math.PI); }
      else if (p === "nose") g.transform(0, 1, -1, 0, s.w, s.belt - s.b); else g.transform(0, -1, 1, 0, s.w, s.belt + s.a);
      a.plane(g, s);
    }
    g.restore();
  });
}

async function picture(url: string) { const img = new Image(); img.src = url; await img.decode(); return img; }
const files = new Map<string, Promise<HTMLImageElement>>();
/** Fetched first, so the pixels may be read, whatever address the file comes from. */
function file(name: string) {
  let p = files.get(name); if (!p) { p = fetch(carSheet(name)).then(async (r) => { if (!r.ok) throw new Error(`${name}: ${r.status}`); const url = URL.createObjectURL(await r.blob()); try { return await picture(url); } finally { URL.revokeObjectURL(url); } }); p.catch(() => files.delete(name)); files.set(name, p); if (files.size > 24) files.delete(files.keys().next().value!); }
  return p;
}
const sheets = new Map<string, Promise<HTMLCanvasElement | null>>();
/** The five panels of a livery for this model. Null when the picture is not on this device. `k` 1 is enough for pictures, the car in 3D takes 2. */
export function liverySheet(model: string, word: string, k = 1): Promise<HTMLCanvasElement | null> {
  const key = `${model} ${word} ${k}`; let p = sheets.get(key);
  if (!p) {
    p = (async () => {
      const own = readOwn(word), { c, g } = canvas(SHEET[0] * k, SHEET[1] * k), s = sizeOf(model); g.imageSmoothingQuality = "high";
      if (own) { const data = pictures.get(own.picture); if (!data) { sheets.delete(key); return null; } drawOwn(g, k, s, own, await picture(data)); } else { await document.fonts.load('40px "Lilita One"').catch(() => {}); drawArt(g, k, s, word); }
      return c;
    })(); p.catch(() => sheets.delete(key)); sheets.set(key, p); if (sheets.size > 10) sheets.delete(sheets.keys().next().value!);
  }
  return p;
}

const views: CarView[] = ["show", "front", "rear", "side"], turns = ["front", "rear", "side"];
/** For a picture that is shown mirrored: the other side of the car, and what is left on the top, nose and tail is right. */
export type Coat = { model: string; paint: string; livery: string; view: CarView; flip?: boolean; /** Half the size, for a small picture. */ small?: boolean };
async function mix({ model, paint, livery, view, flip, small }: Coat): Promise<HTMLCanvasElement | null> {
  const [sheet, map, car] = await Promise.all([liverySheet(model, livery), file(`${model}-skin`), file(`${model}-${view === "show" ? "show" : "turn"}`)]); if (!sheet) return null;
  const step = small ? 2 : 1, n = views.indexOf(view), at = canvas(W, H), grey = canvas(W / step, H / step), out = canvas(W / step, H / step), [cw, ch] = [sheet.width, sheet.height];
  at.g.drawImage(map, (n % 2) * W, n >> 1 ? H : 0, W, H, 0, 0, W, H); grey.g.imageSmoothingQuality = "high"; grey.g.drawImage(car, view === "show" ? 0 : turns.indexOf(view) * W, 0, W, H, 0, 0, W / step, H / step);
  const m = at.g.getImageData(0, 0, W, H).data, shade = grey.g.getImageData(0, 0, W / step, H / step), d = shade.data, src = sheet.getContext("2d")!.getImageData(0, 0, cw, ch).data, base = [1, 3, 5].map((i) => parseInt(paint.slice(i, i + 2), 16)), box = panels.map((p) => places[p]);
  for (let y = 0, i = 0; y < H; y += step) for (let x = 0; x < W; x += step, i += 4) {
    if (!d[i + 3]) continue; const q = (y * W + x) * 4; let r = base[0], g = base[1], b = base[2];
    if (m[q + 3]) {
      const code = m[q + 2]; let p = code >> 4, s = (m[q] + ((code >> 2) & 3) * 256 + 0.5) / 1024, t = (m[q + 1] + (code & 3) * 256 + 0.5) / 1024;
      if (flip) { if (p < 2) { p = 1 - p; s = 1 - s; } else if (p === 2) t = 1 - t; else s = 1 - s; }
      // Four neighbours on the sheet, inside the panel.
      const [px, py, pw, ph] = box[p], u = px + Math.min(pw - 1.001, Math.max(0, s * pw - 0.5)), v = py + Math.min(ph - 1.001, Math.max(0, t * ph - 0.5)), u0 = u | 0, v0 = v | 0, fu = u - u0, fv = v - v0, at0 = (v0 * cw + u0) * 4;
      let R = 0, G = 0, B = 0, A = 0; for (let k = 0; k < 4; k++) { const e = at0 + (k & 1 ? 4 : 0) + (k & 2 ? cw * 4 : 0), w = (k & 1 ? fu : 1 - fu) * (k & 2 ? fv : 1 - fv) * src[e + 3]; R += src[e] * w; G += src[e + 1] * w; B += src[e + 2] * w; A += w; }
      const rest = 1 - A / 255; r = r * rest + R / 255; g = g * rest + G / 255; b = b * rest + B / 255;
    }
    d[i] = (d[i] * r) / 255; d[i + 1] = (d[i + 1] * g) / 255; d[i + 2] = (d[i + 2] * b) / 255;
  }
  out.g.putImageData(shade, 0, 0); return out.c;
}
const coats = new Map<string, Promise<HTMLCanvasElement | null>>(); let line: Promise<unknown> = Promise.resolve();
export const coatKey = (c: Coat) => `${c.model} ${c.paint} ${c.livery} ${c.view} ${c.flip ? 1 : 0} ${c.small ? 1 : 0}`;
/** The paint of the car with its livery, shaded, as big as a picture of a car. One at a time, with a breath in between, so a page full of cars stays quick. */
export function coat(c: Coat): Promise<HTMLCanvasElement | null> {
  const key = coatKey(c); let p = coats.get(key);
  if (p) { coats.delete(key); coats.set(key, p); return p; }
  p = line.then(() => new Promise((next) => setTimeout(next))).then(() => mix(c)); line = p.catch(() => {}); p.then((x) => !x && coats.delete(key), () => coats.delete(key)); coats.set(key, p);
  if (coats.size > 28) coats.delete(coats.keys().next().value!); return p;
}

/** The sheet as a picture to draw on: the panels with this car faint behind them, and what belongs where. */
export async function template(model: string, words: { side: string; other: string; top: string; nose: string; tail: string; hood: string; roof: string; boot: string; help: string[] }): Promise<Blob> {
  const k = 2, s = sizeOf(model), { c, g } = canvas(SHEET[0] * k, SHEET[1] * k), car = await file(`${model}-turn`); await document.fonts.load('40px "Lilita One"').catch(() => {}); g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high"; const whole = canvas(W, H); for (const row of [2, 0, 1]) whole.g.drawImage(car, 2 * W, row * H, W, H, 0, 0, W, H);
  // Where metres lie in the picture from the side, see camera() in scripts/cars/scene.js: 3.3 metres wide, seen from 7 degrees above.
  const m = W / 3.3, left = W / 2 + s.a * m, up = H / 2 + m * ((0.68 - s.roof) * 0.9925 + s.w * 0.1219), wide = (s.b - s.a) * m, high = s.high * m * 0.9925;
  each(g, k, s, (p, w, h) => {
    if (p === "right" || p === "left") { g.save(); if (p === "left") { g.translate(w, 0); g.scale(-1, 1); } g.globalAlpha = 0.3; g.drawImage(whole.c, left, up, wide, high, 0, 0, w, h); g.restore(); }
    if (p === "top") { g.strokeStyle = "#9fb4c6"; g.lineWidth = 0.008; g.setLineDash([0.04, 0.03]); for (const x of [s.from - s.a, s.to - s.a]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }
  });
  g.setTransform(k, 0, 0, k, 0, 0); g.strokeStyle = "#1557a3"; g.lineWidth = 1.5; for (const [x, y, w, h] of Object.values(places)) g.strokeRect(x, y, w, h);
  g.fillStyle = "#1557a3"; const say = (text: string, x: number, y: number, size = 17, most?: number) => { g.font = `${size}px "Lilita One", sans-serif`; g.fillText(text, x, y, most); };
  for (const p of panels) say(p === "right" ? words.side : p === "left" ? words.other : words[p], places[p][0] + 10, places[p][1] + 24, 17, 380);
  const [x, y, w] = places.top, at = (v: number) => x + ((v - s.a) / (s.b - s.a)) * w; g.textAlign = "center"; g.globalAlpha = 0.55; for (const [text, from, to] of [[words.boot, s.a, s.from], [words.roof, s.from, s.to], [words.hood, s.to, s.b]] as const) if (at(to) - at(from) > 50) say(text, (at(from) + at(to)) / 2, y + 205, 15, at(to) - at(from) - 8); g.globalAlpha = 1; g.textAlign = "left";
  words.help.forEach((text, i) => { g.font = `${i ? 15 : 20}px "Lilita One", sans-serif`; g.fillText(text, 660, 650 + i * 28 + (i ? 8 : 0), 364); });
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("empty template"))), "image/png"));
}
