// <svg> dari kode web. Yang diam digambar sekali dengan Skia lalu dipakai sebagai satu gambar. Yang bergerak dibuat dari react-native-svg.
import { Canvas, FilterMode, Image as Picture, ImageFormat, MipmapMode, Picture as Recorded, Skia, type SkCanvas, type SkImage } from "@shopify/react-native-skia";
import { createContext, memo as memoized, use, useCallback, useMemo, useRef, useState } from "react";
import { Image, PixelRatio, Pressable, View } from "react-native";
import Animated, { useAnimatedProps, useFrameCallback, useSharedValue } from "react-native-reanimated";
import * as S from "react-native-svg";
import { boundsOf, drawTree, expand, faces, HOOK, inlineCss, matrix, resolve, type Node } from "./draw";
import { ears, patch } from "./dom";
import { register } from "./pohon";
import { animation, getEnv, inlineStyle, type Env } from "./engine";
import { Ctx, EnvCtx, useStyle } from "./host";
import { derive, live } from "./sama";
import { PlaceCtx, Tiles } from "./petak";

type Any = Record<string, any>;
const names: Any = { svg: S.Svg, g: S.G, path: S.Path, rect: S.Rect, circle: S.Circle, ellipse: S.Ellipse, line: S.Line, polygon: S.Polygon, polyline: S.Polyline, text: S.Text, tspan: S.TSpan, defs: S.Defs, linearGradient: S.LinearGradient, radialGradient: S.RadialGradient, stop: S.Stop, clipPath: S.ClipPath, mask: S.Mask, pattern: S.Pattern, use: S.Use, image: S.Image, symbol: S.Symbol, title: null, desc: null };
export const svgTags: Any = names;
const kept = new Map<string, string>(), MOST = 700, memo = new WeakMap<object, { tree: Node[]; key: string } | null>();
/** Satu gambar PNG dari pohon SVG. */
function shot(tree: Node[], key: string, box: number[], w: number, h: number, color: string, root: Any, fit: string): string | null {
  const id = `${key}|${box}|${w}x${h}|${color}|${JSON.stringify(root)}|${fit}`, had = kept.get(id); if (had) { kept.delete(id); kept.set(id, had); return had; }
  const s = drawn(tree, box, w, h, color, root, fit); if (!s) return null; const out = `data:image/png;base64,${s.encodeToBase64(ImageFormat.PNG, 100)}`; s.dispose?.(); kept.set(id, out); if (kept.size > MOST) kept.delete(kept.keys().next().value!); return out;
}
function drawn(tree: Node[], box: number[], w: number, h: number, color: string, root: Any, fit: string) {
  const s = Skia.Surface.Make(w, h); if (!s) return null; put(s.getCanvas(), tree, box, w, h, color, root, fit); return s.makeImageSnapshot();
}
function put(c: SkCanvas, tree: Node[], box: number[], w: number, h: number, color: string, root: Any, fit: string) {
  const kx = w / box[2], ky = h / box[3], k = /slice/.test(fit) ? Math.max(kx, ky) : Math.min(kx, ky); if (fit === "none") c.scale(kx, ky); else { const mx = /xMin/.test(fit) ? 0 : /xMax/.test(fit) ? 1 : 0.5, my = /YMin/.test(fit) ? 0 : /YMax/.test(fit) ? 1 : 0.5; c.translate((w - box[2] * k) * mx, (h - box[3] * k) * my); c.scale(k, k); } c.translate(-box[0], -box[1]);
  drawTree(c, tree, { color, vb: [box[2], box[3]], root });
}
// Foto garasi menyalin <svg> di layar menjadi gambar. Di web salinannya ditulis sebagai teks, di sini langsung digambar Skia.
const wanted = new Map<string, () => SkImage | null>(); let copied = 0;
const copies = (x: any, info: Any) => { try { Object.defineProperty(x, "cloneNode", { configurable: true, value: () => { const at: Any = {}; return { setAttribute: (k: string, v: string) => { at[k] = v; }, querySelectorAll: () => [], tulis: () => { const id = `gembul-svg:${++copied}`; wanted.set(id, () => info.__gambar?.(Math.round(+at.width), Math.round(+at.height)) ?? null); return id; } }; } }); } catch {} };
export const copyOf = (id: string) => { const f = wanted.get(id); wanted.delete(id); return f?.() ?? null; };
const Live = createContext(false);
const rootOf = (p: Any, css: Any) => { const r: Any = {}; const f = css.fill ?? p.fill, s = css.stroke ?? p.stroke; if (f !== undefined) r.fill = f; if (s !== undefined) r.stroke = s; const sw = css["stroke-width"] ?? p.strokeWidth; if (sw !== undefined) r.sw = parseFloat(sw); if (p.strokeLinecap) r.cap = p.strokeLinecap; if (p.strokeLinejoin) r.join = p.strokeLinejoin; if (p.fontSize) r.size = parseFloat(p.fontSize); if (p.textAnchor) r.anchor = p.textAnchor; return r; };

export function SvgHost({ tag, own }: { tag: string; own: Any }) { const p = live(own), inside = use(Live); return tag === "svg" && !inside ? <Root {...p} /> : names[tag] ? <Part tag={tag} {...p} /> : null; }
function Root(p: Any) {
  const scope = use(Ctx), n = useStyle("svg", p, scope), [seen, setSeen] = useState<{ w: number; h: number } | null>(null), node = useRef<any>(null), anim = animation(n.css, { ...scope.vars, ...n.vars }); use(EnvCtx);
  const info = useRef<Any>({}), keep = useCallback((x: any) => { if (x) { patch(x); register(x, "svg", info.current); copies(x, info.current); } node.current = x; if (typeof p.ref === "function") p.ref(x); else if (p.ref) p.ref.current = x; }, [p.ref]);
  if (n.view.display === "none" || p.hidden) return null; const v: Any = { ...n.view }; delete v.display; const color = n.text.color ?? scope.text.color, box = p.viewBox ? String(p.viewBox).split(/[\s,]+/).map(Number) : [0, 0, +p.width || 24, +p.height || 24];
  if (v.width === undefined && !(v.left !== undefined && v.right !== undefined)) { if (p.width !== undefined) v.width = isNaN(+p.width) ? p.width : +p.width; else if (v.height === undefined) v.width = "100%"; } if (v.height === undefined && !(v.top !== undefined && v.bottom !== undefined)) { if (p.height !== undefined && !(n.view.width !== undefined && p.viewBox)) v.height = isNaN(+p.height) ? p.height : +p.height; else v.aspectRatio ??= box[2] / box[3]; } else if (v.width === undefined) v.aspectRatio ??= box[2] / box[3];
  if (v.height === "100%" && v.position !== "absolute" && scope.kids?.includes("[&>svg]:h-full") && scope.parent === "block") { delete v.height; delete v.aspectRatio; v.flexGrow = 1; v.flexBasis = 0; v.minHeight = 0; }
  v.position ??= "static"; v.flexShrink ??= scope.parent === "row" ? 1 : 0; if (v.marginLeft === "auto" && v.marginRight === "auto") { delete v.marginLeft; delete v.marginRight; v.alignSelf = "center"; } if (v.transform && v.position === "static") v.position = "relative"; if (scope.cell?.justify && scope.cell.justify !== "stretch" && v.position !== "absolute") v.alignSelf ??= scope.cell.justify;
  const open = n.css.overflow === "visible" || n.view.overflow === "visible" || p.overflow === "visible"; delete v.overflow; const fit = p.preserveAspectRatio ?? "xMidYMid meet", root = rootOf(p, n.css);
  let made: { tree: Node[]; key: string } | null = null; const c = p.children; if (c && typeof c === "object" && memo.has(c)) made = memo.get(c)!; else { try { const tree = expand(c); made = { tree, key: JSON.stringify(tree) }; } catch (e) { if (e !== HOOK) throw e; } if (c && typeof c === "object") memo.set(c, made); }
  Object.assign(info.current, p); info.current.__gambar = made && ((W: number, H: number) => drawn(made!.tree, box, W, H, color, root, fit));
  const label = p["aria-label"] ? { accessible: true, accessibilityLabel: p["aria-label"], accessibilityRole: "image" as const } : {}, touch: Any = {}; for (const [on, name] of [["onPointerDown", "onTouchStart"], ["onPointerMove", "onTouchMove"], ["onPointerUp", "onTouchEnd"]] as const) if (p[on]) touch[name] = (e: Any) => p[on]({ clientX: e.nativeEvent.pageX, clientY: e.nativeEvent.pageY, pointerId: 0, pointerType: "touch", currentTarget: node.current, target: node.current, preventDefault() {}, stopPropagation() {} });
  const inline = scope.parent === "text" ? { transform: [...(v.transform ?? []), { translateY: 3 }] } : null, Shell: any = p.onClick ? Pressable : anim ? Animated.View : View, press = p.onClick && { onPress: (e: Any) => { ears.tap(); p.onClick({ clientX: e.nativeEvent.pageX, clientY: e.nativeEvent.pageY, currentTarget: node.current, stopPropagation() {}, preventDefault() {} }); } };
  if (made && open) return <Shell ref={keep} style={[v, anim, inline]} {...label} {...touch} {...press} pointerEvents={p.onClick || p.onPointerDown ? "auto" : "box-none"} onLayout={typeof v.width === "number" && typeof v.height === "number" ? undefined : (e: Any) => { const l = e.nativeEvent.layout; if (!seen || Math.abs(seen.w - l.width) > 1 || Math.abs(seen.h - l.height) > 1) setSeen({ w: l.width, h: l.height }); }}><Spill made={made} box={p.viewBox ? box : null} w={typeof v.width === "number" ? v.width : seen?.w} h={typeof v.height === "number" ? v.height : seen?.h} color={color} root={root} fit={fit} /></Shell>;
  if (!made) return <Shell ref={keep} style={[v, anim, inline]} {...label} {...touch} {...press} pointerEvents={p.onClick || p.onPointerDown ? "auto" : "box-none"}><Live value><S.Svg width="100%" height="100%" viewBox={p.viewBox} preserveAspectRatio={fit === "none" ? "none" : fit} color={color} fill={root.fill === "currentColor" ? color : root.fill} stroke={root.stroke === "currentColor" ? color : root.stroke} strokeWidth={root.sw} strokeLinecap={p.strokeLinecap} strokeLinejoin={p.strokeLinejoin} style={open ? { overflow: "visible" } : undefined}><Ctx value={derive(scope, `w${color}`, () => ({ ...scope, text: { ...scope.text, color } }))}>{p.children}</Ctx></S.Svg></Live></Shell>;
  const w = typeof v.width === "number" ? v.width : seen?.w, h = typeof v.height === "number" ? v.height : typeof v.width === "number" && v.aspectRatio ? v.width / v.aspectRatio : seen?.h, k = Math.min(3, PixelRatio.get()), up = (x: number) => Math.min(2048, Math.max(1, Math.ceil(x * k)));
  const quick = p["data-speed"] !== undefined, large = !quick && !!(w && h) && up(w) * up(h) > 5e5, src = w && h && !large && !quick ? shot(made.tree, made.key, box, up(w), up(h), color, root, fit) : null;
  return <Shell ref={keep} style={[v, anim, inline]} {...label} {...touch} {...press} onLayout={typeof v.width === "number" && (typeof v.height === "number" || v.aspectRatio) ? undefined : (e: Any) => { const l = e.nativeEvent.layout; if (!seen || Math.abs(seen.w - l.width) > 1 || Math.abs(seen.h - l.height) > 1) setSeen({ w: l.width, h: l.height }); }}>{quick ? !!(w && h) && <Quick made={made} box={box} w={w} h={h} color={color} root={root} fit={fit} /> : large ? <Large made={made} box={box} w={w!} h={h!} W={up(w!)} H={up(h!)} color={color} root={root} fit={fit} /> : src && <Image source={{ uri: src }} fadeDuration={0} resizeMode="stretch" style={{ width: "100%", height: "100%" }} />}</Shell>;
}
/** Gambar yang keluar dari kotaknya, misalnya lantai garasi. Digambar sekali seluas isinya, lalu diletakkan di tempatnya. */
const Spill = memoized(function Spill({ made, box, w, h, color, root, fit }: { made: { tree: Node[]; key: string }; box: number[] | null; w?: number; h?: number; color: string; root: Any; fit: string }) {
  const place = use(PlaceCtx), b = useMemo(() => boundsOf(made.tree, { color, vb: box ? [box[2], box[3]] : [100, 100], root }), [made.key, color, JSON.stringify(root)]); if (!b || (box && !(w && h))) return null;
  let kx = 1, ky = 1, ox = 0, oy = 0; if (box) { kx = w! / box[2]; ky = h! / box[3]; if (fit !== "none") kx = ky = Math.min(kx, ky); ox = (w! - box[2] * kx) / 2 - box[0] * kx; oy = (h! - box[3] * ky) / 2 - box[1] * ky; }
  const x = b[0] - 1, y = b[1] - 1, bw = b[2] - b[0] + 2, bh = b[3] - b[1] + 2, W = bw * kx, H = bh * ky, k = Math.min(3, PixelRatio.get(), 2600 / Math.max(W, H), Math.sqrt(4.5e6 / (W * H))), big = W * H * k * k > 5e5;
  // Gambar besar, misalnya seluruh garasi, langsung ditampilkan Skia. Mengubahnya menjadi PNG dulu terlalu lama.
  if (big && place && kx === 1 && ky === 1) return <Tiles made={made} box={[x, y, bw, bh]} at={[ox, oy]} color={color} root={root} place={place} />;
  if (big) return <Whole made={made} box={[x, y, bw, bh]} w={W} h={H} k={k} at={[ox + x * kx, oy + y * ky]} color={color} root={root} />;
  const src = shot(made.tree, made.key, [x, y, bw, bh], Math.max(1, Math.round(W * k)), Math.max(1, Math.round(H * k)), color, root, "none");
  return src ? <Image source={{ uri: src }} fadeDuration={0} resizeMode="stretch" resizeMethod="scale" style={{ position: "absolute", left: ox + x * kx, top: oy + y * ky, width: W, height: H }} /> : null;
}, (a, b) => a.made.key === b.made.key && a.w === b.w && a.h === b.h && a.color === b.color && a.fit === b.fit && String(a.box) === String(b.box) && JSON.stringify(a.root) === JSON.stringify(b.root));
const wholes = new Map<string, SkImage>();
/** Latar selebar layar, misalnya kota di halaman profil. */
function Large({ made, box, w, h, W, H, color, root, fit }: { made: { tree: Node[]; key: string }; box: number[]; w: number; h: number; W: number; H: number; color: string; root: Any; fit: string }) {
  const id = `${made.key}|${box}|${W}x${H}|${color}|${fit}`, image = useMemo(() => { let i = wholes.get(id); if (!i) { i = drawn(made.tree, box, W, H, color, root, fit) ?? undefined; if (i) wholes.set(id, i); if (wholes.size > 4) wholes.delete(wholes.keys().next().value!); } return i; }, [id]);
  return image ? <Canvas style={{ position: "absolute", left: 0, top: 0, width: w, height: h }} pointerEvents="none"><Picture image={image} x={0} y={0} width={w} height={h} fit="fill" /></Canvas> : null;
}
/** Gambar yang berubah terus, yaitu speedometer. Sebagai PNG ia tidak sempat tampil dan membuat balapan tersendat, jadi langsung digambar Skia. */
function Quick({ made, box, w, h, color, root, fit }: { made: { tree: Node[]; key: string }; box: number[]; w: number; h: number; color: string; root: Any; fit: string }) {
  const picture = useMemo(() => { const r = Skia.PictureRecorder(); put(r.beginRecording(Skia.XYWHRect(0, 0, w, h)), made.tree, box, w, h, color, root, fit); return r.finishRecordingAsPicture(); }, [made.key, w, h, color, fit]);
  return <Canvas style={{ position: "absolute", left: 0, top: 0, width: w, height: h }} pointerEvents="none"><Recorded picture={picture} /></Canvas>;
}
function Whole({ made, box, w, h, k, at, color, root }: { made: { tree: Node[]; key: string }; box: number[]; w: number; h: number; k: number; at: number[]; color: string; root: Any }) {
  const id = `${made.key}|${box}|${k}|${color}`, image = useMemo(() => { let i = wholes.get(id); if (!i) { i = drawn(made.tree, box, Math.round(w * k), Math.round(h * k), color, root, "none") ?? undefined; if (i) wholes.set(id, i); if (wholes.size > 4) wholes.delete(wholes.keys().next().value!); } return i; }, [id]);
  return image ? <Canvas style={{ position: "absolute", left: at[0], top: at[1], width: w, height: h }} pointerEvents="none"><Picture image={image} x={0} y={0} width={w} height={h} fit="fill" sampling={{ filter: FilterMode.Linear, mipmap: MipmapMode.Linear }} /></Canvas> : null;
}
const AnimG = Animated.createAnimatedComponent(S.G);
/** Bagian SVG yang hidup. Animasi kelas CSS di dalamnya dihitung sebagai matriks. */
function Part({ tag, className, style, children, ...p }: Any & { tag: string }) {
  const scope = use(Ctx), css: Any = { ...(className ? resolve(className) : null), ...(style ? inlineCss(style) : null) }, C = names[tag], color = css.color ?? scope.text.color, a: Any = { ...p }; for (const k of Object.keys(a)) if (/^(aria-|data-|role$|on[A-Z])/.test(k)) delete a[k]; if (p.onClick) a.onPress = () => { ears.tap(); p.onClick({ stopPropagation() {}, preventDefault() {}, currentTarget: null }); };
  const cur = (x: any) => (/^current/i.test(String(x)) ? color : x); if (css.hidden) return null; if (css.fill !== undefined) a.fill = css.fill; if (css.stroke !== undefined) a.stroke = css.stroke; if (a.fill) a.fill = cur(a.fill); if (a.stroke) a.stroke = cur(a.stroke); if (css["stroke-width"]) a.strokeWidth = parseFloat(css["stroke-width"]); if (css.opacity !== undefined) a.opacity = css.opacity; if (css["stroke-dasharray"]) a.strokeDasharray = css["stroke-dasharray"]; if (typeof a.strokeDasharray === "string" && a.strokeDasharray.trim().split(/[\s,]+/).length % 2) a.strokeDasharray += ` ${a.strokeDasharray}`;
  if (css.transform && css.transform !== "none") a.transform = `matrix(${matrix(css.transform).join(" ")})`; if (css["stroke-dashoffset"]) a.strokeDashoffset = css["stroke-dashoffset"]; if (tag === "text") { a.fontFamily = "LilitaOne_400Regular"; delete a.dominantBaseline; if (p.dominantBaseline) a.alignmentBaseline = "middle"; } if (tag === "stop" && a.stopColor) a.stopColor = inlineStyle({ color: a.stopColor }, {}, "").text.color ?? a.stopColor;
  const moving = css.animation && css.animation !== "none" ? animation({ animation: css.animation, "animation-delay": css["animation-delay"] }, {}) : null;
  if (moving) return <Moving a={moving} at={pivot(tag, p, css)} still={a.transform}><C {...a} transform={undefined}>{children}</C></Moving>;
  return <C {...a}>{children}</C>;
}
/** Titik putar: tengah gambar itu sendiri, atau yang ditulis di gayanya. */
function pivot(tag: string, p: Any, css: Any): [number, number] {
  const o = String(css["transform-origin"] ?? "").split(/\s+/).map(parseFloat); if (!/%|center/.test(String(css["transform-origin"] ?? "%")) && !isNaN(o[0])) return [o[0], o[1] ?? 0]; if (tag === "circle" || tag === "ellipse") return [+p.cx || 0, +p.cy || 0]; if (tag === "rect") return [(+p.x || 0) + (+p.width || 0) / 2, (+p.y || 0) + (+p.height || 0) / 2];
  if (tag === "path" && p.d) { const b = Skia.Path.MakeFromSVGString(p.d)?.computeTightBounds(); if (b) return [b.x + b.width / 2, b.y + b.height / 2]; }
  if (tag === "g") try { const rec = Skia.PathBuilder.Make(), add = (l: Node[]) => l.forEach((n) => { const s = shape(n); if (s) rec.addPath(s); add(n.k); }); add(expand(p.children)); const b = rec.computeBounds(); return [b.x + b.width / 2, b.y + b.height / 2]; } catch {} return [0, 0];
}
import { shapeOf } from "./draw"; const shape = (n: Node) => shapeOf(n, [100, 100]);
function Moving({ a, at, still, children }: { a: Any; at: [number, number]; still?: string; children: any }) {
  const t = useSharedValue(0), steps = useMemo(() => Object.entries(a.animationName as Any).map(([k, f]) => ({ at: k === "from" ? 0 : k === "to" ? 1 : parseFloat(k) / 100, o: f.opacity ?? 1, m: values(f.transform) })).sort((x, y) => x.at - y.at), [JSON.stringify(a)]), dur = a.animationDuration, wait = a.animationDelay ?? 0, times = a.animationIterationCount === "infinite" ? Infinity : a.animationIterationCount, back = a.animationDirection === "alternate", hold = /both|forwards/.test(a.animationFillMode), base = useMemo(() => (still ? matrix(still) : [1, 0, 0, 1, 0, 0]), [still]), [px, py] = at, soft = a.animationTimingFunction !== "linear";
  const from = useSharedValue(-1); useFrameCallback((f) => { "worklet"; if (from.value < 0) from.value = f.timestamp; t.value = f.timestamp - from.value; });
  const props = useAnimatedProps(() => {
    let x = (t.value - wait) / dur; const done = x >= times; if (x < 0) x = 0; let k = done ? (hold ? 1 : 0) : x % 1; if (back && Math.floor(x) % 2 === 1) k = 1 - k; let i = 0; while (i < steps.length - 2 && k > steps[i + 1].at) i++; const p = steps[i], q = steps[Math.min(i + 1, steps.length - 1)], span = q.at - p.at || 1; let e = Math.max(0, Math.min(1, (k - p.at) / span)); if (soft) e = e * e * (3 - 2 * e);
    const v = (n: number) => p.m[n] + (q.m[n] - p.m[n]) * e, r = (v(2) * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), sx = v(3), sy = v(4), m = [c * sx, s * sx, -s * sy, c * sy, 0, 0]; m[4] = px + v(0) - (m[0] * px + m[2] * py); m[5] = py + v(1) - (m[1] * px + m[3] * py);
    const b = base; return { opacity: p.o + (q.o - p.o) * e, matrix: [b[0] * m[0] + b[2] * m[1], b[1] * m[0] + b[3] * m[1], b[0] * m[2] + b[2] * m[3], b[1] * m[2] + b[3] * m[3], b[0] * m[4] + b[2] * m[5] + b[4], b[1] * m[4] + b[3] * m[5] + b[5]] } as never;
  });
  return <AnimG animatedProps={props}>{children}</AnimG>;
}
const values = (l: Any[] = []) => { const v = [0, 0, 0, 1, 1], n = (x: any) => (typeof x === "number" ? x : parseFloat(x) || 0); for (const m of l) { if (m.translateX !== undefined) v[0] += n(m.translateX); if (m.translateY !== undefined) v[1] += n(m.translateY); if (m.rotate !== undefined) v[2] += n(m.rotate); if (m.scale !== undefined) { v[3] *= m.scale; v[4] *= m.scale; } if (m.scaleX !== undefined) v[3] *= m.scaleX; if (m.scaleY !== undefined) v[4] *= m.scaleY; } return v; };
void faces; void getEnv; export type { Env };
