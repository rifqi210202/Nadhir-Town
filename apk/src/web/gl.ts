// WebGL2 untuk three.js, langsung di atas OpenGL ES milik HP (expo-gl). Digambar dua kali lebih besar lalu diperkecil, supaya tepinya halus.
import { AlphaType, ColorType, FilterMode, MipmapMode, Skia } from "@shopify/react-native-skia";
import "expo-gl";
import { requireNativeModule } from "expo";
import { Canvas2D, imageOf } from "./canvas";

type Host = { canvas: Canvas2D; ask: () => Promise<void>; free: () => boolean; laid: () => boolean };
/** Kanvas yang sedang ada di layar. */
export const hosts = new Set<Host>(), raws = new WeakMap<Canvas2D, any>(), spare: any[] = [];
let broken = false;
export async function ready3d() {
  // Kanvas yang baru dipasang belum punya ukuran: tunggu sampai susunan layarnya selesai.
  for (let i = 0; i < 40 && [...hosts].some((h) => !h.laid()); i++) await new Promise((ok) => setTimeout(ok, 50));
  await Promise.all([...hosts].filter((h) => h.free()).map((h) => h.ask()));
  if (!spare.length && !broken) try { const { exglCtxId } = await requireNativeModule("ExpoGL").createContextAsync(); spare.push((globalThis as any).__EXGLContexts[exglCtxId]); } catch (e) { broken = true; console.warn(e); }
}
export function contextFor(canvas: Canvas2D) {
  const shown = raws.get(canvas); const gl = shown ?? spare.pop(); if (!gl) return null; if (!shown) void ready3d();
  const SS = shown ? 2 : 1.5, raw: any = {}; for (const k of ["bindFramebuffer", "viewport", "scissor", "pixelStorei", "texImage2D", "texSubImage2D", "enable", "disable", "drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "clear", "getParameter", "renderbufferStorage", "getContextAttributes"]) raw[k] = gl[k].bind(gl);
  let W = 0, H = 0, now: any = null, dirty = false, cut = false, due = false, premul = false; const fbo = gl.createFramebuffer(), tint = gl.createRenderbuffer(), deep = gl.createRenderbuffer(), main = () => now === null;
  const resized = (w: number, h: number) => { const a = Math.max(1, Math.round(w * SS)), b = Math.max(1, Math.round(h * SS)); if (a === W && b === H) return; W = a; H = b; gl.bindRenderbuffer(gl.RENDERBUFFER, tint); raw.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, W, H); gl.bindRenderbuffer(gl.RENDERBUFFER, deep); raw.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, W, H); gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    raw.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, tint); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, deep); raw.bindFramebuffer(gl.FRAMEBUFFER, now ?? fbo); };
  const show = () => { due = false; if (!dirty || !shown) return; dirty = false; if (cut) raw.disable(gl.SCISSOR_TEST); raw.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo); raw.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null); gl.blitFramebuffer(0, 0, W, H, 0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.endFrameEXP(); raw.bindFramebuffer(gl.FRAMEBUFFER, now ?? fbo); if (cut) raw.enable(gl.SCISSOR_TEST); };
  const mark = () => { if (!main()) return; dirty = true; if (shown && !due) { due = true; queueMicrotask(show); } };
  gl.bindFramebuffer = (t: number, f: any) => { if (t !== gl.READ_FRAMEBUFFER) now = f ?? null; raw.bindFramebuffer(t, f ?? fbo); };
  gl.viewport = (x: number, y: number, w: number, h: number) => (main() ? raw.viewport(Math.round(x * SS), Math.round(y * SS), Math.round(w * SS), Math.round(h * SS)) : raw.viewport(x, y, w, h)); gl.scissor = (x: number, y: number, w: number, h: number) => (main() ? raw.scissor(Math.round(x * SS), Math.round(y * SS), Math.round(w * SS), Math.round(h * SS)) : raw.scissor(x, y, w, h));
  gl.enable = (c: number) => { if (c === gl.SCISSOR_TEST) cut = true; raw.enable(c); }; gl.disable = (c: number) => { if (c === gl.SCISSOR_TEST) cut = false; raw.disable(c); };
  for (const k of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "clear"]) gl[k] = (...a: any[]) => { raw[k](...a); mark(); };
  gl.pixelStorei = (k: number, v: any) => { if (k === gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL || k === 0x9241) premul = !!v; else if (k === gl.UNPACK_FLIP_Y_WEBGL || k === 0x9240) raw.pixelStorei(k, !!v); else if (k === gl.UNPACK_ALIGNMENT) raw.pixelStorei(k, v); };
  const pixels = (src: any) => { const i = imageOf(src); if (!i) return null; const w = src.width || i.width(), h = src.height || i.height(); let img = i; if (i.width() !== w || i.height() !== h) { const s = Skia.Surface.Make(w, h)!, c = s.getCanvas(); c.drawImageRectOptions(i, Skia.XYWHRect(0, 0, i.width(), i.height()), Skia.XYWHRect(0, 0, w, h), FilterMode.Linear, MipmapMode.Linear); img = s.makeImageSnapshot(); } return { w, h, data: (img.readPixels(0, 0, { width: w, height: h, colorType: ColorType.RGBA_8888, alphaType: premul ? AlphaType.Premul : AlphaType.Unpremul }) ?? img.makeNonTextureImage()?.readPixels(0, 0, { width: w, height: h, colorType: ColorType.RGBA_8888, alphaType: premul ? AlphaType.Premul : AlphaType.Unpremul })) as Uint8Array }; };
  gl.texImage2D = (...a: any[]) => { if (a.length > 6) return raw.texImage2D(...a); const p = pixels(a[5]); if (p) raw.texImage2D(a[0], a[1], a[2], p.w, p.h, 0, a[3], a[4], p.data); }; gl.texSubImage2D = (...a: any[]) => { if (a.length > 7) return raw.texSubImage2D(...a); const p = pixels(a[6]); if (p) raw.texSubImage2D(a[0], a[1], a[2], a[3], p.w, p.h, a[4], a[5], p.data); };
  gl.renderbufferStorageMultisample = (t: number, _n: number, f: number, w: number, h: number) => raw.renderbufferStorage(t, f, w, h); gl.getContextAttributes = () => ({ alpha: true, depth: true, stencil: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: false, powerPreference: "default" });
  Object.defineProperty(gl, "canvas", { value: canvas, configurable: true, writable: true }); gl.resized = resized;
  /** Isi kanvas sebagai gambar, dengan atas di atas. */
  gl.read = (w: number, h: number) => { const data = new Uint8Array(W * H * 4); raw.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, data); raw.bindFramebuffer(gl.FRAMEBUFFER, now ?? fbo); const i = Skia.Image.MakeImage({ width: W, height: H, colorType: ColorType.RGBA_8888, alphaType: AlphaType.Premul }, Skia.Data.fromBytes(data), W * 4)!, s = Skia.Surface.Make(w, h)!, c = s.getCanvas(); c.translate(0, h); c.scale(1, -1); c.drawImageRectOptions(i, Skia.XYWHRect(0, 0, W, H), Skia.XYWHRect(0, 0, w, h), FilterMode.Linear, MipmapMode.None); return s.makeImageSnapshot(); };
  if (process.env.EXPO_PUBLIC_UJI) gl.selidik = () => { const px = new Uint8Array(4), out: any[] = [gl.drawingBufferWidth, gl.drawingBufferHeight, W, H, "err", gl.getError()]; raw.bindFramebuffer(gl.FRAMEBUFFER, fbo); out.push("fbo", gl.checkFramebufferStatus(gl.FRAMEBUFFER)); for (const [x, y] of [[0.5, 0.5], [0.5, 0.35], [0.4, 0.4], [0.1, 0.9]]) { gl.readPixels(Math.round(W * x), Math.round(H * y), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); out.push([...px].join()); } raw.bindFramebuffer(gl.FRAMEBUFFER, null); for (const [x, y] of [[0.5, 0.5], [0.5, 0.35]]) { gl.readPixels(Math.round(gl.drawingBufferWidth * x), Math.round(gl.drawingBufferHeight * y), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); out.push([...px].join()); } raw.bindFramebuffer(gl.FRAMEBUFFER, now ?? fbo); dirty = true; show(); out.push("err", gl.getError()); return out; };
  resized(canvas.width, canvas.height); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return gl;
}
