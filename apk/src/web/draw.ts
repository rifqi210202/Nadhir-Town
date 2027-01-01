// Menggambar SVG dengan Skia. Masukannya elemen React dari kode web, hasilnya pohon biasa yang bisa digambar kapan saja.
import { ClipOp, PaintStyle, Skia, StrokeCap, StrokeJoin, TileMode, FillType, type SkCanvas, type SkPaint, type SkPath, type SkShader, type SkTypeface } from "@shopify/react-native-skia";
import { Children, createElement, Fragment, isValidElement, type ReactNode } from "react";
import { classStyle, inlineStyle, paint as readable, rgba, theme } from "./engine";
import { HOOK, state } from "./walk";

export type Node = { t: string; a: Record<string, any>; k: Node[]; s?: string };
export { HOOK };
const memo = Symbol.for("react.memo"), forward = Symbol.for("react.forward_ref"), none = () => false;
/** Menjalankan komponen gambar tanpa memasangnya. Melempar HOOK kalau ada yang perlu hidup di layar. */
/** Komponen memo() yang isinya tidak berubah tidak disusun ulang. Kota dan garasi berisi ribuan bentuk, dan layar digambar ulang setiap detik. */
const past = new WeakMap<object, { props: Record<string, any>; node: Node }[]>();
function sum(s: string) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return `${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}${s.length}`; }
const alike = (a: any, b: any) => { if (Object.is(a, b)) return true; if (!a || !b || typeof a !== "object" || typeof b !== "object" || a.$$typeof || b.$$typeof) return false; try { return JSON.stringify(a) === JSON.stringify(b); } catch { return false; } };
function remembered(type: any, props: Record<string, any>): Node {
  let l = past.get(type); if (!l) past.set(type, (l = [])); const names = Object.keys(props), at = l.findIndex((x) => { const o = Object.keys(x.props); return o.length === names.length && names.every((k) => k in x.props && alike(x.props[k], props[k])); });
  if (at >= 0) { const [x] = l.splice(at, 1); l.push(x); return x.node; }
  const k = expand(createElement(type.type, props)), id = sum(JSON.stringify(k)), node: Node = { t: "g", a: {}, k }; Object.defineProperty(node, "toJSON", { value: () => id, enumerable: false }); l.push({ props, node }); if (l.length > 24) l.shift(); return node;
}
export function expand(n: ReactNode): Node[] {
  const out: Node[] = [], go = (x: ReactNode, to: Node[]) => {
    if (typeof x === "string" || typeof x === "number") { if (String(x).trim()) to.push({ t: "#", a: {}, k: [], s: String(x) }); return; }
    if (Array.isArray(x)) { for (const y of x) go(y, to); return; } if (!isValidElement(x)) { if (x && typeof x === "object") Children.forEach(x as never, (y) => go(y, to)); return; }
    let type: any = x.type; const props = x.props as Record<string, any>; if (type === Fragment) return go(props.children, to); if (type?.$$typeof === memo && !type.tag) { to.push(remembered(type, props)); return; }
    if (type?.tag) {
      const { children, className, style, ...a } = props; if (type.tag === "title" || type.tag === "desc") return; const node: Node = { t: type.tag, a, k: [] };
      if (className || style) { const css = { ...(className ? resolve(className) : null), ...(style ? inlineCss(style) : null) }; if (css.hidden) return; if (css.animation && css.animation !== "none") throw HOOK; for (const k of ["fill", "stroke", "opacity", "transform", "font", "text-anchor"]) if (css[k] !== undefined) a[`${k}$`] = css[k]; if (css["stroke-width"]) a.strokeWidth = css["stroke-width"]; if (css["fill-opacity"]) a.fillOpacity = css["fill-opacity"]; if (css["stroke-dasharray"]) a.strokeDasharray = css["stroke-dasharray"]; }
      go(children, node.k); to.push(node); return;
    }
    if (typeof type === "function") return go(type(props), to); if (type?.$$typeof === forward) return go(type.render(props, null), to); throw HOOK;
  }; const before = state.on; state.on = true; state.id = 0; try { go(n, out); } finally { state.on = before; } return out;
}
const seen = new Map<string, Record<string, any>>();
const cssOf = (n: ReturnType<typeof classStyle>) => ({ ...n.css, ...(n.view.opacity !== undefined && { opacity: n.view.opacity }), ...(n.text.color && { color: n.text.color }), ...(n.view.display === "none" && { hidden: 1 }), ...(n.text.sign && { font: "sign" }) });
export const resolve = (c: string): Record<string, any> => { let v: Record<string, any> | undefined = seen.get(c); if (!v) { v = cssOf(classStyle(c, {}, "", none)); if (seen.size > 800) seen.clear(); seen.set(c, v!); } return v!; };
export const inlineCss = (s: Record<string, any>) => cssOf(inlineStyle(s, {}, "svg"));

// ---- Menggambar
const num = (v: any, whole = 0): number => { if (typeof v === "number") return v; if (v === undefined || v === null) return 0; const n = parseFloat(v); return String(v).endsWith("%") ? (n / 100) * whole : n || 0; };
const paths = new Map<string, SkPath | null>(), pathOf = (d: string) => { let p = paths.get(d); if (p === undefined) { p = Skia.Path.MakeFromSVGString(d); if (paths.size > 4000) paths.clear(); paths.set(d, p); } return p; };
export const faces: { sign?: SkTypeface; bold?: SkTypeface } = {};
type Inherit = { fill: string; stroke: string; sw: number; cap?: string; join?: string; dash?: string; offset?: any; fo: number; so: number; color: string; size: number; anchor: string; bold: boolean; rule?: string; vb: [number, number] };
const colorOf = (c: string) => { const v = rgba(c.includes("var(") ? c.replace(/var\((--[\w-]+)\)/g, (_, n) => theme[n] ?? "#000") : c); return v ? Float32Array.of(v[0] / 255, v[1] / 255, v[2] / 255, v[3]) : null; };
export function matrix(t: string): number[] {
  let m = [1, 0, 0, 1, 0, 0]; const mul = (b: number[]) => { const a = m; m = [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; };
  for (const [, f, s] of t.matchAll(/([a-zA-Z]+)\(([^)]*)\)/g)) { const v = s.split(/[\s,]+/).filter(Boolean).map(parseFloat); if (f === "matrix") mul(v); else if (f.startsWith("translate")) mul([1, 0, 0, 1, f.endsWith("Y") ? 0 : v[0], f.endsWith("Y") ? v[0] : v[1] ?? 0]); else if (f.startsWith("scale")) mul([f.endsWith("Y") ? 1 : v[0], 0, 0, f.endsWith("X") ? 1 : v[1] ?? v[0], 0, 0]); else if (f === "rotate") { const r = (v[0] * Math.PI) / 180, c = Math.cos(r), n = Math.sin(r); if (v.length > 2) mul([1, 0, 0, 1, v[1], v[2]]); mul([c, n, -n, c, 0, 0]); if (v.length > 2) mul([1, 0, 0, 1, -v[1], -v[2]]); } else if (f === "skewX") mul([1, 0, Math.tan((v[0] * Math.PI) / 180), 1, 0, 0]); else if (f === "skewY") mul([1, Math.tan((v[0] * Math.PI) / 180), 0, 1, 0, 0]); }
  return m;
}
const m9 = (m: number[]) => [m[0], m[2], m[4], m[1], m[3], m[5], 0, 0, 1];
export function shapeOf(n: Node, vb: [number, number]): SkPath | null {
  const a = n.a, [w, h] = vb;
  switch (n.t) {
    case "path": return pathOf(String(a.d ?? "")); case "polygon": case "polyline": { const v = String(a.points ?? "").trim().split(/[\s,]+/).map(Number); if (v.length < 4) return null; return pathOf(`M${v.slice(0, 2).join(" ")}L${v.slice(2).join(" ")}${n.t === "polygon" ? "Z" : ""}`); }
    case "line": return pathOf(`M${num(a.x1, w)} ${num(a.y1, h)}L${num(a.x2, w)} ${num(a.y2, h)}`); case "circle": return Skia.Path.Circle(num(a.cx, w), num(a.cy, h), num(a.r, w)); case "ellipse": { const rx = num(a.rx, w), ry = num(a.ry, h); return Skia.Path.Oval(Skia.XYWHRect(num(a.cx, w) - rx, num(a.cy, h) - ry, rx * 2, ry * 2)); }
    case "rect": { const r = Skia.XYWHRect(num(a.x, w), num(a.y, h), num(a.width, w), num(a.height, h)), rx = num(a.rx ?? a.ry), ry = num(a.ry ?? a.rx); return rx || ry ? Skia.Path.RRect(Skia.RRectXY(r, Math.min(rx, r.width / 2), Math.min(ry, r.height / 2))) : Skia.Path.Rect(r); }
  } return null;
}
/** Menggambar pohon ke kanvas, dalam ukuran asli gambarnya. */
export function drawTree(c: SkCanvas, tree: Node[], o: { color?: string; vb?: [number, number]; image?: (href: string) => any; root?: Partial<Inherit> } = {}) {
  const ids = new Map<string, Node>(), index = (l: Node[]) => { for (const n of l) { if (n.a.id) ids.set(n.a.id, n); index(n.k); } }; index(tree);
  const link = (s: any) => { const m = /url\(["']?#([^"')]+)/.exec(String(s)); return m ? ids.get(m[1]) : undefined; };
  const shader = (n: Node, b: { x: number; y: number; width: number; height: number }, vb: [number, number]): SkShader | null => {
    const user = n.a.gradientUnits === "userSpaceOnUse", stops = n.k.filter((k) => k.t === "stop"), colors: Float32Array[] = [], pos: number[] = []; for (const s of stops) { const v = colorOf(String(s.a["stop-color$"] ?? s.a.stopColor ?? "#000")); if (!v) continue; v[3] *= num(s.a.stopOpacity ?? 1); colors.push(v); pos.push(num(s.a.offset, 1)); } if (!colors.length) return null; if (colors.length < 2) { colors.push(colors[0]); pos.push(1); }
    const X = (v: any, d: number) => (user ? num(v ?? d * vb[0], vb[0]) : num(v ?? d, 1)), Y = (v: any, d: number) => (user ? num(v ?? d * vb[1], vb[1]) : num(v ?? d, 1)), own = n.a.gradientTransform ? matrix(n.a.gradientTransform) : [1, 0, 0, 1, 0, 0]; let m = own; if (!user) m = [b.width * own[0], b.height * own[1], b.width * own[2], b.height * own[3], b.x + b.width * own[4], b.y + b.height * own[5]];
    const local = Skia.Matrix(m9(m)), mode = n.a.spreadMethod === "reflect" ? TileMode.Mirror : n.a.spreadMethod === "repeat" ? TileMode.Repeat : TileMode.Clamp;
    return n.t === "radialGradient" ? Skia.Shader.MakeRadialGradient({ x: X(n.a.cx, 0.5), y: Y(n.a.cy, 0.5) }, Math.max(1e-6, X(n.a.r, 0.5)), colors, pos, mode, local) : Skia.Shader.MakeLinearGradient({ x: X(n.a.x1, 0), y: Y(n.a.y1, 0) }, { x: X(n.a.x2, 1), y: Y(n.a.y2, 0) }, colors, pos, mode, local);
  };
  const ink = (col: string, alpha: number, i: Inherit, b: () => any): SkPaint | null => { if (!col || col === "none" || col === "transparent") return null; const p = Skia.Paint(); p.setAntiAlias(true); if (col.startsWith("url")) { const g = link(col); if (!g) return null; if (g.t === "pattern") { const tile = pattern(g, i.vb); if (!tile) return null; p.setShader(tile); } else { const s = shader(g, b(), i.vb); if (!s) return null; p.setShader(s); } p.setAlphaf(alpha); return p; } const v = colorOf(/current/i.test(col) ? i.color : col); if (!v) return null; v[3] *= alpha; p.setColor(v as never); return p; };
  const pattern = (g: Node, vb: [number, number]) => { const w = num(g.a.width), h = num(g.a.height); if (!w || !h) return null; const rec = Skia.PictureRecorder(), pc = rec.beginRecording(Skia.XYWHRect(0, 0, w, h)); for (const k of g.k) draw(pc, k, { ...start, vb }); const pic = rec.finishRecordingAsPicture(); return pic.makeShader(TileMode.Repeat, TileMode.Repeat, 1, Skia.Matrix(m9(g.a.patternTransform ? matrix(g.a.patternTransform) : [1, 0, 0, 1, num(g.a.x), num(g.a.y)])), Skia.XYWHRect(0, 0, w, h)); };
  const start: Inherit = { fill: "#000", stroke: "none", sw: 1, fo: 1, so: 1, color: o.color ?? "#12283c", size: 16, anchor: "start", bold: false, vb: o.vb ?? [100, 100], ...o.root };
  const draw = (c: SkCanvas, n: Node, up: Inherit) => {
    if (/^(defs|clipPath|linearGradient|radialGradient|pattern|mask|symbol|stop)$/.test(n.t)) return; const a = n.a;
    const i: Inherit = { ...up, fill: a["fill$"] ?? a.fill ?? up.fill, stroke: a["stroke$"] ?? a.stroke ?? up.stroke, sw: a.strokeWidth !== undefined ? num(a.strokeWidth) : up.sw, cap: a.strokeLinecap ?? up.cap, join: a.strokeLinejoin ?? up.join, dash: a.strokeDasharray ?? up.dash, offset: a.strokeDashoffset ?? up.offset, fo: a.fillOpacity !== undefined ? num(a.fillOpacity) : up.fo, so: a.strokeOpacity !== undefined ? num(a.strokeOpacity) : up.so, color: a.color ?? up.color, size: a.fontSize !== undefined ? num(a.fontSize) : up.size, anchor: a.textAnchor ?? up.anchor, bold: up.bold || num(a.fontWeight) > 500, rule: a.fillRule ?? up.rule };
    const move = a["transform$"] && a["transform$"] !== "none" ? a["transform$"] : a.transform, clip = a.clipPath && link(a.clipPath), op = num(a["opacity$"] ?? a.opacity ?? 1), group = n.k.length > 0 && n.t !== "text"; if (op <= 0) return;
    const keep = !!(move || clip || (op < 1 && group)); if (keep) c.save(); if (move) c.concat(Skia.Matrix(m9(matrix(String(move)))));
    if (clip) { const b = Skia.PathBuilder.Make(); let any = false; for (const k of clip.k) { const p = shapeOf(k, i.vb); if (p) { any = true; b.addPath(p, k.a.transform ? Skia.Matrix(m9(matrix(k.a.transform))) : undefined); } } if (any) c.clipPath(b.build(), ClipOp.Intersect, true); }
    if (op < 1 && group) { const p = Skia.Paint(); p.setAlphaf(op); c.saveLayer(p); }
    const one = group ? 1 : op;
    if (n.t === "text" || n.t === "tspan") text(c, n, i, one); else if (n.t === "image") { const img = o.image?.(a.href ?? a.xlinkHref); if (img) { const p = Skia.Paint(); p.setAlphaf(one); c.drawImageRect(img, Skia.XYWHRect(0, 0, img.width(), img.height()), Skia.XYWHRect(num(a.x, i.vb[0]), num(a.y, i.vb[1]), num(a.width, i.vb[0]), num(a.height, i.vb[1])), p); } }
    else if (n.t === "use") { const g = ids.get(String(a.href ?? a.xlinkHref).slice(1)); if (g) { c.save(); c.translate(num(a.x), num(a.y)); draw(c, g, i); c.restore(); } }
    else if (n.t === "svg") { const v = String(a.viewBox ?? "").split(/[\s,]+/).map(Number), W = num(a.width ?? i.vb[0], i.vb[0]), H = num(a.height ?? i.vb[1], i.vb[1]), cut = v.length === 4; c.save(); c.translate(num(a.x), num(a.y)); if (cut) { const s = Math.min(W / v[2], H / v[3]); c.translate((W - v[2] * s) / 2, (H - v[3] * s) / 2); c.scale(s, s); c.translate(-v[0], -v[1]); } const into = { ...i, vb: (cut ? [v[2], v[3]] : [W, H]) as [number, number] }; for (const k of n.k) draw(c, k, into); c.restore(); }
    else { let p = shapeOf(n, i.vb); if (p) { if (i.rule === "evenodd") p = Skia.PathBuilder.MakeFromPath(p).setFillType(FillType.EvenOdd).build(); const b = () => p!.computeTightBounds(), f = n.t === "line" ? null : ink(i.fill, i.fo * one, i, b); if (f) c.drawPath(p, f); const s = i.sw > 0 ? ink(i.stroke, i.so * one, i, b) : null; if (s) { stroke(s, i); c.drawPath(p, s); } } for (const k of n.k) draw(c, k, i); }
    if (op < 1 && group) c.restore(); if (keep) c.restore();
  };
  const stroke = (s: SkPaint, i: Inherit) => { s.setStyle(PaintStyle.Stroke); s.setStrokeWidth(i.sw); s.setStrokeCap(i.cap === "round" ? StrokeCap.Round : i.cap === "square" ? StrokeCap.Square : StrokeCap.Butt); s.setStrokeJoin(i.join === "round" ? StrokeJoin.Round : i.join === "bevel" ? StrokeJoin.Bevel : StrokeJoin.Miter); if (i.dash && i.dash !== "none") { const d = String(i.dash).split(/[\s,]+/).map(parseFloat).filter((x) => x >= 0); if (d.length % 2) d.push(...d); if (d.some(Boolean)) s.setPathEffect(Skia.PathEffect.MakeDash(d, num(i.offset))); } };
  const words = (n: Node): string => n.s ?? n.k.map(words).join("");
  const text = (c: SkCanvas, n: Node, i: Inherit, op: number) => {
    const face = /Lilita/.test(String(n.a.fontFamily ?? n.a["font$"] ?? "Lilita")) || !faces.bold ? faces.sign : faces.bold; if (!face) return; const lean = /italic/.test(String(n.a.fontStyle ?? "")), font = (size: number) => { const f = Skia.Font(face, size); if (lean) f.setSkewX(-0.2); return f; };
    // Potongan dengan ukuran sendiri (tspan) ditulis berurutan di baris yang sama.
    const bits: { s: string; f: ReturnType<typeof font>; w: number; fill?: any }[] = [], cut = (m: Node, size: number, fill?: any) => { if (m.s !== undefined) { const f = font(size); bits.push({ s: m.s, f, w: f.getGlyphWidths(f.getGlyphIDs(m.s)).reduce((a, b) => a + b, 0), fill }); } else for (const k of m.k) cut(k, k.a.fontSize ? num(k.a.fontSize) : size, k.a.fill ?? fill); }; cut(n, i.size); if (bits.some((b) => b.w !== b.w)) return;
    const w = bits.reduce((a, b) => a + b.w, 0), x = num(n.a.x, i.vb[0]) + num(n.a.dx) - (i.anchor === "middle" ? w / 2 : i.anchor === "end" ? w : 0), base = String(n.a.dominantBaseline ?? ""), y = num(n.a.y, i.vb[1]) + num(n.a.dy) + (/middle|central/.test(base) ? i.size * 0.35 : 0);
    const len = num(n.a.textLength); if (len && w) { c.save(); c.translate(num(n.a.x) - (i.anchor === "middle" ? len / 2 : 0), y); c.scale(len / w, 1); } const from: [number, number] = len && w ? [0, 0] : [x, y], b = () => ({ x, y: y - i.size, width: w, height: i.size }), st = i.sw > 0 ? ink(i.stroke, i.so * op, i, b) : null, fl = ink(i.fill, i.fo * op, i, b), under = n.a.paintOrder === "stroke"; if (st) stroke(st, i);
    const write = (p: SkPaint, own: boolean) => { let q = from[0]; for (const t of bits) { c.drawText(t.s, q, from[1], (own && t.fill && ink(t.fill, i.fo * op, i, b)) || p, t.f); q += t.w; } }; if (st && under) write(st, false); if (fl) write(fl, true); if (st && !under) write(st, false); if (len && w) c.restore();
  };
  for (const n of tree) draw(c, n, start);
}
/** Kotak yang benar-benar terisi gambar. Pohonnya "digambar" ke kanvas pura-pura yang hanya mencatat batasnya. */
export function boundsOf(tree: Node[], o: { color?: string; vb?: [number, number]; root?: any } = {}): number[] | null {
  type B = [number, number, number, number]; let m = [1, 0, 0, 1, 0, 0], clip: B | null = null, all: B | null = null; const stack: [number[], B | null][] = [];
  const mul = (b: number[]) => { const a = m; m = [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; };
  const put = (x: number, y: number, w: number, h: number): B => { const X: number[] = [], Y: number[] = []; for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { X.push(m[0] * a + m[2] * b + m[4]); Y.push(m[1] * a + m[3] * b + m[5]); } return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
  const add = (b: B) => { if (clip) b = [Math.max(b[0], clip[0]), Math.max(b[1], clip[1]), Math.min(b[2], clip[2]), Math.min(b[3], clip[3])]; if (!(b[2] >= b[0] && b[3] >= b[1])) return; all = all ? [Math.min(all[0], b[0]), Math.min(all[1], b[1]), Math.max(all[2], b[2]), Math.max(all[3], b[3])] : b; };
  const fake: any = { save: () => stack.push([m, clip]), saveLayer: () => stack.push([m, clip]), restore: () => { const p = stack.pop(); if (p) [m, clip] = p; }, translate: (x: number, y: number) => mul([1, 0, 0, 1, x, y]), scale: (x: number, y: number) => mul([x, 0, 0, y, 0, 0]), concat: (x: any) => { const v = x.get(); mul([v[0], v[3], v[1], v[4], v[2], v[5]]); },
    clipPath: (p: any) => { const r = p.computeTightBounds(), b = put(r.x, r.y, r.width, r.height); clip = clip ? [Math.max(b[0], clip[0]), Math.max(b[1], clip[1]), Math.min(b[2], clip[2]), Math.min(b[3], clip[3])] : b; },
    drawPath: (p: any, k: any) => { const r = p.computeTightBounds(), e = k.getStrokeWidth() ? k.getStrokeWidth() : 0; add(put(r.x - e, r.y - e, r.width + e * 2, r.height + e * 2)); }, drawImageRect: (_: any, __: any, r: any) => add(put(r.x, r.y, r.width, r.height)), drawText: (t: string, x: number, y: number, _: any, f: any) => { const z = f.getSize(); add(put(x - z * 0.2, y - z * 1.1, t.length * z * 0.75 + z * 0.4, z * 1.5)); } };
  drawTree(fake as SkCanvas, tree, o); return all;
}
export { readable };
