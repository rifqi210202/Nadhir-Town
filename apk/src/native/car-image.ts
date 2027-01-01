// Gambar mobil: lapisan yang sama dengan versi web (car-layers.ts), disusun oleh Skia menjadi satu gambar, lalu disimpan supaya kali berikutnya langsung tampil.
import { AlphaType, BlendMode, ClipOp, ColorType, FilterMode, ImageFormat, MipmapMode, Skia, type SkCanvas, type SkImage } from "@shopify/react-native-skia";
import { Directory, File, Paths } from "expo-file-system";
import { sha256 } from "@noble/hashes/sha2.js";
import { carLayers, carSheet, coatOf, evSheet, H, isShot, plateMatrix, W, type CarLayer, type CarLook, type CarView } from "@ui/car-layers";
import { coat } from "@ui/livery-paint";
import { plateSheet } from "@ui/plate-art";
import { random } from "@game/race";
import { pictureOf, bytesOf } from "../web/dom";
import { imageOf } from "../web/canvas";

export type Shot = { look: CarLook; view: CarView; flip?: boolean; dirt?: number; small?: boolean; /** Hanya badan, tanpa roda dan bayangan. */ body?: boolean; /** Hanya roda, bayangan, dan bagian dalam spatbor. */ ground?: boolean };
const smooth = (c: SkCanvas, i: SkImage, from: any, to: any, p?: any) => c.drawImageRectOptions(i, from, to, FilterMode.Linear, MipmapMode.Linear, p ?? Skia.Paint()), full = Skia.XYWHRect(0, 0, W, H);
const breath = () => new Promise<void>((ok) => setTimeout(ok));
/** Lembar gambar yang baru dipakai tetap terbuka sebentar, karena mobil yang sama sering muncul beberapa kali. */
const open = new Map<string, Promise<SkImage>>();
function sheet(name: string): Promise<SkImage> {
  let p = open.get(name); if (p) { open.delete(name); open.set(name, p); return p; }
  p = (name.startsWith("shot|") ? require("@ui/ev-shots").shotBlob(name).then((b: any) => { const i = Skia.Image.MakeImageFromEncoded(Skia.Data.fromBytes(b.bytes)); if (!i) throw new Error(name); return i; }) : pictureOf(carSheet(name))) as Promise<SkImage>;
  p.catch(() => open.delete(name)); open.set(name, p); if (open.size > 5) { const [k, old] = open.entries().next().value!; open.delete(k); old.then((i) => setTimeout(() => i.dispose?.(), 4000), () => {}); } return p;
}
/** Warna hanya jatuh di bentuk gambarnya, seperti mask-image dan background-blend-mode di web. */
const tint = (x: CarLayer) => { const p = Skia.Paint(); p.setAntiAlias(true); if (x.tint) p.setColorFilter(Skia.ColorFilter.MakeBlend(Skia.Color(x.tint.color), x.tint.blend === "flat" ? BlendMode.SrcIn : x.tint.blend === "multiply" ? BlendMode.Modulate : BlendMode.Overlay)); else if (x.dark) p.setColorFilter(Skia.ColorFilter.MakeBlend(Skia.Color("#262626"), BlendMode.Modulate)); return p; };
async function layer(c: SkCanvas, x: CarLayer) {
  const i = await sheet(x.sheet); await breath(); const [l, t, w, h] = x.only ?? [0, 0, W, H], kx = i.width() / x.size[0], ky = i.height() / x.size[1], from = Skia.XYWHRect((x.from[0] + l) * kx, (x.from[1] + t) * ky, w * kx, h * ky), to = Skia.XYWHRect(l, t, w, h), film = x.tint?.blend === "hard-light";
  // Kaca film: campurannya ikut mewarnai bagian yang kosong, jadi dipotong lagi dengan bentuk gambarnya.
  if (film) c.saveLayer(undefined, to); smooth(c, i, from, to, tint(x)); if (film) { const cut = Skia.Paint(); cut.setBlendMode(BlendMode.DstIn); smooth(c, i, from, to, cut); c.restore(); }
}

const muds = new Map<number, SkImage>();
/** Debu dan lumpur, bercaknya sama dengan dirt-art.ts. */
function mud(level: number) {
  let m = muds.get(level); if (m) return m; const s = Skia.Surface.Make(W, H)!, c = s.getCanvas(), r = random(77), n = [0, 26, 70, 150][level], col = (a: number, b: number, d: number, o: number) => Float32Array.of(a / 255, b / 255, d / 255, o), p = Skia.Paint(); p.setAntiAlias(true);
  p.setShader(Skia.Shader.MakeLinearGradient({ x: 0, y: 60 }, { x: 0, y: H - 70 }, [col(150, 118, 74, [0, 0.16, 0.24, 0.34][level]), col(134, 100, 58, [0, 0.24, 0.42, 0.56][level]), col(98, 68, 34, [0, 0.42, 0.68, 0.86][level])], [0, 0.55, 1], 0)); c.drawPaint(p); p.setShader(null);
  for (let i = 0; i < n; i++) {
    const px = 20 + r() * (W - 40), py = 90 + (1 - r() ** (level === 3 ? 1.5 : 2.4)) * (H - 150), size = (5 + r() * 15) * (0.55 + (py / H) * 0.8), turn = r() * 6.3; p.setColor((r() < 0.5 ? col(92, 62, 30, 0.8) : col(116, 82, 42, 0.75)) as never);
    const b = Skia.PathBuilder.Make(); for (let a = 0; a < 30; a++) { const q = (a / 30) * 6.283, far = size * (0.74 + 0.16 * Math.sin(q * 3 + turn) + 0.1 * Math.sin(q * 5 + turn * 2)), x = px + Math.cos(q) * far * 1.25, y = py + Math.sin(q) * far; if (a) b.lineTo(x, y); else b.moveTo(x, y); } b.close(); c.drawPath(b.build(), p);
    for (let j = 0; j < 4; j++) { const q = r() * 6.3, far = size * (1.2 + r()); c.drawCircle(px + Math.cos(q) * far, py + Math.sin(q) * far, 1 + r() * size * 0.16, p); }
  }
  m = s.makeImageSnapshot(); muds.set(level, m); return m;
}

async function compose({ look, view, flip, dirt, small, body: only, ground: low }: Shot, wide: number, wheels: boolean): Promise<SkImage> {
  const k = wide / W, s = Skia.Surface.Make(wide, Math.round(H * k))!, c = s.getCanvas(); c.scale(k, k); const { lift, arches, ground, body, over } = carLayers(look, view), up = (-lift / 100) * H, fit = look.fit, word = fit?.plate && fit.plate !== "standard" ? fit.plate : "", at = word ? plateMatrix(look.model, view, flip) : null;
  const raised = async (f: () => Promise<unknown>) => { c.save(); c.translate(0, up); await f(); c.restore(); };
  if (!only) { if (arches) await raised(() => layer(c, arches)); for (const x of ground) await layer(c, x); } if (!wheels) await breath();
  if (!low) await raised(async () => {
    for (const x of body) { const word = coatOf(fit), dressed = x.key === "paint" && word ? await coat({ model: look.model, paint: look.paint, livery: word, view, flip, small }).catch(() => { flawed = true; return null; }) : null, i = dressed && imageOf(dressed); if (i) smooth(c, i, Skia.XYWHRect(0, 0, i.width(), i.height()), full); else await layer(c, x); }
    if (at) { const i = imageOf(await plateSheet(word)); if (i) { c.save(); c.concat(Skia.Matrix([at[0], at[2], at[4], at[1], at[3], at[5], 0, 0, 1])); smooth(c, i, Skia.XYWHRect(0, 0, i.width(), i.height()), Skia.XYWHRect(0, 0, 1, 1)); c.restore(); } }
    for (const x of over) await layer(c, x);
  });
  if (!dirt) return s.makeImageSnapshot();
  // Lumpur hanya di badan mobil, bukan di bayangannya yang tembus pandang.
  const clean = s.makeImageSnapshot(), d = Skia.Surface.Make(clean.width(), clean.height())!, g = d.getCanvas(), p = Skia.Paint(); p.setColorFilter(Skia.ColorFilter.MakeMatrix([0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 3, -2])); g.drawImage(clean, 0, 0, p); const q = Skia.Paint(); q.setBlendMode(BlendMode.SrcIn); smooth(g, mud(dirt), full, Skia.XYWHRect(0, 0, clean.width(), clean.height()), q);
  const out = Skia.Surface.Make(clean.width(), clean.height())!, o = out.getCanvas(); o.drawImage(clean, 0, 0); o.drawImage(d.makeImageSnapshot(), 0, 0); return out.makeImageSnapshot();
}

const ready = new Map<string, string>(), busy = new Map<string, Promise<string>>(); let folder: Directory | null = null;
const home = () => { if (!folder) { folder = new Directory(Paths.cache, "mobil-3"); if (!folder.exists) folder.create({ intermediates: true, idempotent: true }); } return folder; };
const hash = (s: string) => Array.from(sha256(new TextEncoder().encode(s)).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
/** Ukuran gambar yang dibuat, dalam piksel. */
export const sizes = [240, 400, 640];
const keyOf = (x: Shot, wide: number) => [x.look.model, x.look.paint, x.look.rim ?? "", ...["body", "lights", "tires", "suspension", "glass", "livery", "plate", "sponsor"].map((k) => (x.look.fit as any)?.[k] ?? ""), x.view, x.flip && (x.look.fit?.plate || coatOf(x.look.fit)) ? 1 : 0, x.dirt ?? 0, x.body ? 1 : x.ground ? 2 : 0, wide].join("|");
export const readyCar = (x: Shot, wide: number) => ready.get(keyOf(x, wide));
/** Alamat gambar sebuah mobil. Satu per satu dengan jeda, supaya sentuhan tetap lancar. */
export function carPicture(x: Shot, wide: number): Promise<string> {
  const key = keyOf(x, wide), had = ready.get(key); if (had) return Promise.resolve(had); let p = busy.get(key); if (p) return p;
  const save = new File(home(), `${hash(key)}.webp`); if (save.exists && save.size > 200) { ready.set(key, save.uri); return Promise.resolve(save.uri); }
  p = new Promise<string>((ok, no) => { jobs.push({ key, no, run: async () => { await breath(); flawed = false; const i = await compose(x, wide, false), f = flawed ? new File(home(), `${hash(`${key}|sementara`)}.webp`) : save; await breath(); const bytes = i.encodeToBytes(ImageFormat.WEBP, 92); i.dispose?.(); if (!f.exists) f.create(); f.writeSync(bytes); ready.set(key, f.uri); ok(f.uri); } }); });
  busy.set(key, p); p.finally(() => busy.delete(key)).catch(() => {}); void work(); return p;
}
const jobs: { key: string; no: (e: unknown) => void; run: () => Promise<void> }[] = []; let working = false;
/** Livery yang gagal digambar: mobilnya tetap tampil polos, tetapi gambarnya tidak dipakai lagi lain kali. */
let flawed = false;
async function work() { if (working) return; working = true; for (let j = jobs.shift(); j; j = jobs.shift()) await j.run().catch((e) => { console.warn("mobil", j!.key, String(e)); j!.no(e); }); working = false; }
/** Gambar yang masih antre tetapi sudah tidak ditampilkan di mana pun dibatalkan. */
const wanted = new Map<string, number>();
export function want(x: Shot, wide: number) {
  const key = keyOf(x, wide); wanted.set(key, (wanted.get(key) ?? 0) + 1);
  return () => { const n = (wanted.get(key) ?? 1) - 1; if (n > 0) { wanted.set(key, n); return; } wanted.delete(key); setTimeout(() => { if (wanted.has(key)) return; const i = jobs.findIndex((j) => j.key === key); if (i >= 0) jobs.splice(i, 1)[0].no(new Error("batal")); }, 500); };
}
/** Gambar mobil untuk kanvas Skia, misalnya layar pembuka. */
export const carSkia = (x: Shot, wide = 640) => compose(x, wide, true);
void AlphaType; void ColorType; void ClipOp; void evSheet; void isShot; void bytesOf;
