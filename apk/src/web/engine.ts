// Menerjemahkan kelas gaya game (gaya.json) ke gaya React Native. Tidak ada browser di sini: hasilnya objek gaya biasa untuk View dan Text.
import { Platform } from "react-native";
import data from "./gaya.json";

type Decl = [prop: string, value: string, important?: number];
type Rule = [cls: string, suffix: string, media: string[], decls: Decl[]];
export type Env = { w: number; h: number; st: number; sr: number; sb: number; sl: number };
export type Vars = Record<string, string>;
export type Native = { view: Record<string, any>; text: Record<string, any>; css: Record<string, string>; vars: Vars };
const all = data as unknown as { vars: Vars; rules: Rule[]; frames: Record<string, [string, [string, string][]][]> };
export const theme = all.vars, frames = all.frames;

const byClass = new Map<string, [number, Rule][]>();
all.rules.forEach((r, i) => { const l = byClass.get(r[0]); if (l) l.push([i, r]); else byClass.set(r[0], [[i, r]]); });

// ---- Ukuran layar
let envNow: Env = { w: 360, h: 786, st: 0, sr: 0, sb: 0, sl: 0 }, envKey = "";
const medias = new Map<string, boolean>(), classCache = new Map<string, Native>(), inlineCache = new Map<string, Native>();
export function setEnv(e: Env) { const k = `${e.w},${e.h},${e.st},${e.sr},${e.sb},${e.sl}`; if (k === envKey) return; envKey = k; envNow = e; medias.clear(); classCache.clear(); inlineCache.clear(); }
export const getEnv = () => envNow;
/** Pemain mematikan animasi di pengaturan HP. */
export const calm = { on: false };
export function media(q: string): boolean {
  const had = medias.get(q); if (had !== undefined) return had;
  const { w, h } = envNow, len = (s: string) => parseFloat(s) * (s.includes("rem") ? 16 : 1);
  const one = (c: string) => {
    if (/display-mode/.test(c)) return /standalone|fullscreen/.test(c); if (/prefers-reduced-motion/.test(c)) return /reduce\)/.test(c) === calm.on; if (/hover|print|pointer: fine/.test(c)) return false; if (/no-preference|pointer: coarse/.test(c)) return true;
    if (/landscape/.test(c)) return w > h; if (/portrait/.test(c)) return h >= w; const v = c.includes("height") ? h : w, m = c.match(/(min|max)-(?:width|height)\s*:\s*([\d.]+\w+)/); if (m) return m[1] === "min" ? v >= len(m[2]) : v <= len(m[2]);
    const r = c.match(/(<=|>=|<|>)\s*([\d.]+\w+)/); if (!r) return false; const n = len(r[2]); return r[1] === "<" ? v < n : r[1] === ">" ? v > n : r[1] === "<=" ? v <= n : v >= n;
  };
  const ok = q.split(",").some((p) => p.split(/\band\b/).every((c) => one(c.trim()))); medias.set(q, ok); return ok;
}

// ---- Nilai
const cut = (s: string, sep: RegExp): string[] => { const out: string[] = []; let deep = 0, now = ""; for (const c of s) { if (c === "(") deep++; else if (c === ")") deep--; if (!deep && sep.test(c)) { if (now.trim()) out.push(now.trim()); now = ""; } else now += c; } if (now.trim()) out.push(now.trim()); return out; };
export const commas = (s: string) => cut(s, /,/), spaces = (s: string) => cut(s, /\s/);
export function fill(value: string, vars: Vars, deep = 0): string {
  if (!value.includes("var(") || deep > 12) return value;
  let out = "", i = 0;
  while (i < value.length) {
    const at = value.indexOf("var(", i); if (at < 0) { out += value.slice(i); break; } out += value.slice(i, at);
    let d = 1, j = at + 4; while (j < value.length && d) { if (value[j] === "(") d++; else if (value[j] === ")") d--; j++; }
    const inner = value.slice(at + 4, j - 1), c = inner.indexOf(","), name = (c < 0 ? inner : inner.slice(0, c)).trim(), v = vars[name] ?? theme[name] ?? (name.length === 4 && name.startsWith("--s") ? `${{ "--st": envNow.st, "--sr": envNow.sr, "--sb": envNow.sb, "--sl": envNow.sl }[name] ?? 0}px` : undefined);
    out += v !== undefined ? fill(v, vars, deep + 1) : c < 0 ? "" : fill(inner.slice(c + 1).trim(), vars, deep + 1); i = j;
  }
  return out;
}
/** px dan persen dihitung terpisah: "calc(100% - 20px)" menjadi [-20, 100]. */
type Len = [px: number, pct: number];
let box = { w: 0, h: 0 };
/** Ukuran huruf unsur yang sedang dihitung, untuk satuan "em". */
let em = 16;
export const setBox = (b: { w: number; h: number }) => { box = b; };
function length(s: string): Len | null {
  const src = s; let i = 0; const ws = () => { while (src[i] === " " || src[i] === "\n") i++; };
  function atom(): Len | null {
    ws(); if (src[i] === "-" && /[a-z(]/.test(src[i + 1] ?? "")) { i++; const v = atom(); return v && [-v[0], -v[1]]; }
    const fn = /^(calc|min|max|clamp|)\(/.exec(src.slice(i));
    if (fn) { i += fn[0].length; const args: Len[] = []; for (;;) { const v = sum(); if (!v) return null; args.push(v); ws(); if (src[i] === ",") { i++; continue; } if (src[i] === ")") { i++; break; } return null; }
      if (args.length === 1) return args[0]; const pure = args.every((a) => !a[1]); if (fn[1] === "clamp") return pure ? [Math.max(args[0][0], Math.min(args[2][0], args[1][0])), 0] : args[1];
      if (!pure) return args.find((a) => (fn[1] === "min" ? !a[1] : a[1])) ?? args[0]; const n = args.map((a) => a[0]); return [fn[1] === "min" ? Math.min(...n) : Math.max(...n), 0]; }
    const m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?)([a-z%]*)/i.exec(src.slice(i)); if (!m) return null; i += m[0].length; const v = parseFloat(m[1]), { w, h } = envNow;
    switch (m[2]) { case "": case "px": return [v, 0]; case "%": return [0, v]; case "rem": return [v * 16, 0]; case "em": return [v * em, 0]; case "vw": case "dvw": case "svw": return [(v * w) / 100, 0]; case "vh": case "dvh": case "svh": case "lvh": return [(v * h) / 100, 0];
      case "cqw": case "cqi": return [(v * (box.w || w)) / 100, 0]; case "cqh": return [(v * (box.h || h)) / 100, 0]; case "cqmin": return [(v * Math.min(box.w || w, box.h || h)) / 100, 0]; case "ch": return [v * 8, 0]; case "deg": return [v, 0]; default: return null; }
  }
  function product(): Len | null { let a = atom(); if (!a) return null; for (;;) { ws(); const op = src[i]; if (op !== "*" && op !== "/") return a; i++; const b = atom(); if (!b) return null; a = op === "/" ? [a[0] / b[0], a[1] / b[0]] : b[1] ? [b[0] * a[0], b[1] * a[0]] : [a[0] * b[0], a[1] * b[0]]; } }
  function sum(): Len | null { let a = product(); if (!a) return null; for (;;) { ws(); const op = src[i]; if ((op !== "+" && op !== "-")) return a; i++; const b = product(); if (!b) return null; a = op === "+" ? [a[0] + b[0], a[1] + b[1]] : [a[0] - b[0], a[1] - b[1]]; } }
  const v = sum(); ws(); return v && i >= src.length ? v : null;
}
const round = (n: number) => Math.round(n * 100) / 100;
/** Angka px, atau "50%". Campuran keduanya memakai persennya saja. */
export function size(s: string): number | `${number}%` | "auto" | undefined { if (s === "auto") return "auto"; const l = length(s); return !l ? undefined : l[1] ? `${round(l[1])}%` : round(l[0]); }
const px = (s: string) => length(s)?.[0] ?? 0;

// ---- Warna
const names: Record<string, string> = { white: "#ffffff", black: "#000000", transparent: "#00000000", red: "#ff0000", yellow: "#ffff00", gold: "#ffd700" };
export type Rgba = [number, number, number, number];
export function rgba(c: string): Rgba | null {
  c = c.trim(); c = names[c] ?? c;
  if (c[0] === "#") { let h = c.slice(1); if (h.length < 5) h = [...h].map((x) => x + x).join(""); const n = (i: number) => parseInt(h.slice(i, i + 2), 16); return [n(0), n(2), n(4), h.length > 6 ? n(6) / 255 : 1]; }
  let m = /^rgba?\((.+)\)$/.exec(c); if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean), v = (x: string, k = 1) => (x.endsWith("%") ? (parseFloat(x) / 100) * k : parseFloat(x)); return [v(p[0], 255), v(p[1], 255), v(p[2], 255), p[3] === undefined ? 1 : v(p[3])]; }
  m = /^hsla?\((.+)\)$/.exec(c); if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat), [h, s, l] = [p[0], p[1] / 100, p[2] / 100], f = (n: number) => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4), p[3] ?? 1]; }
  m = /^color-mix\((.+)\)$/.exec(c); if (m) {
    const [, a, b] = commas(m[1]), part = (s: string): [Rgba | null, number | null] => { const w = spaces(s), p = w.find((x) => /^-?[\d.]+%$/.test(x)); return [rgba(w.filter((x) => x !== p).join(" ")), p ? parseFloat(p) / 100 : null]; };
    let [x, p] = part(a), [y, q] = part(b); if (!x || !y) return null; if (p === null) p = q === null ? 0.5 : 1 - q; if (q === null) q = 1 - p; const sum = p + q || 1, k = p / sum, al = x[3] * k + y[3] * (1 - k), mix = (i: number) => (al ? (x![i] * x![3] * k + y![i] * y![3] * (1 - k)) / al : 0); return [mix(0), mix(1), mix(2), al * Math.min(1, sum)];
  }
  return null;
}
export const paint = (c: string): string | undefined => { const v = rgba(c); return v ? (v[3] >= 0.999 ? `#${v.slice(0, 3).map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("")}` : `rgba(${v.slice(0, 3).map((x) => Math.round(x)).join(",")},${Math.round(v[3] * 1000) / 1000})`) : undefined; };
/** Semua warna di dalam sebuah nilai ditulis dengan cara yang dikenal Android. */
export function recolor(s: string): string {
  let out = "", i = 0;
  while (i < s.length) { const m = /^(color-mix|rgba?|hsla?)\(/.exec(s.slice(i)); if (m && !/[\w-]/.test(s[i - 1] ?? " ")) { let d = 1, j = i + m[0].length; while (j < s.length && d) { if (s[j] === "(") d++; else if (s[j] === ")") d--; j++; } out += paint(s.slice(i, j)) ?? "transparent"; i = j; } else out += s[i++]; }
  return out.replace(/#[0-9a-f]{3,8}\b/gi, (c) => paint(c) ?? c).replace(/(^|[\s,(])transparent\b/g, "$1rgba(0,0,0,0)");
}

// ---- Gradien dan bayangan
/** Gradien yang dikenal Android. Yang berputar (conic) dan berulang dilewati. */
function images(s: string): string | undefined {
  const ok = commas(s).filter((x) => /^(repeating-)?(linear|radial)-gradient\(/.test(x)).map((x0) => { const again = x0.startsWith("repeating-"), x = again ? x0.slice(10) : x0, kind = x.slice(0, x.indexOf("(")), a = commas(x.slice(x.indexOf("(") + 1, -1)).map((p) => p.replace(/\s+in (oklab|srgb|oklch)/, "").replace(/^in (oklab|srgb|oklch)$/, "")).filter(Boolean);
    const stops: string[] = []; for (const p of a) { const w = spaces(recolor(p)); if (kind === "linear-gradient" ? /^(to |-?[\d.]+(deg|turn))/.test(p) : /^(circle|ellipse|closest|farthest|at |[\d.]+(px|%|cq))/.test(p)) { stops.push(w[0]?.endsWith("turn") ? `${parseFloat(w[0]) * 360}deg` : p.replace(/calc\([^)]*\)|[\d.]+cq\w+/g, (q) => `${size(q) ?? "50%"}`)); continue; }
      const c = w[0], at = w.slice(1).map((q) => { const l = length(q); return l ? (l[1] ? `${round(l[1])}%` : l[0] ? `${round(l[0])}px` : "0%") : ""; }).filter(Boolean); if (paint(c) === undefined) return ""; if (at.length === 2) stops.push(`${c} ${at[0]}`, `${c} ${at[1]}`); else stops.push([c, ...at].join(" ")); }
    // "transparent" memakai warna tetangganya, supaya tidak ada bayangan abu-abu di tengahnya.
    const clear = "rgba(0,0,0,0)"; stops.forEach((s, i) => { if (!s.startsWith(clear)) return; const near = [stops[i - 1], stops[i + 1], stops[i - 2]].find((q) => q && !q.startsWith(clear) && /^(#|rgb)/.test(q)), c = near && rgba(spaces(near)[0]); if (c) stops[i] = `rgba(${c.slice(0, 3).map(Math.round).join(",")},0)${s.slice(clear.length)}`; });
    // Android tidak mengenal gradien berulang, jadi polanya ditulis berkali-kali.
    if (again) { const from = /^(-?[\d.]+deg|to )/.test(stops[0]) || kind !== "linear-gradient" ? 1 : 0, own = stops.slice(from), at = (q: string) => parseFloat(/(-?[\d.]+)px$/.exec(q)?.[1] ?? "0"), step = at(own.at(-1)!) - at(own[0]); if (!(step > 1)) return ""; const n = Math.min(60, Math.ceil(900 / step)); for (let i = 1; i < n; i++) for (const q of own) stops.push(/px$/.test(q) ? q.replace(/-?[\d.]+px$/, `${round(at(q) + i * step)}px`) : `${q} ${round(i * step)}px`); for (let i = from; i < from + own.length; i++) if (!/px$/.test(stops[i])) stops[i] += " 0px"; }
    return stops.length > 1 ? `${kind}(${stops.join(", ")})` : ""; }).filter(Boolean);
  return ok.length ? ok.join(", ") : undefined;
}
const shadows = (s: string) => commas(s).map((x) => { const w = spaces(recolor(x)), c = w.find((q) => /^(#|rgb)/.test(q)), n = w.filter((q) => q !== c && q !== "inset").map(px); return { inset: w.includes("inset"), offsetX: n[0] ?? 0, offsetY: n[1] ?? 0, blurRadius: n[2] ?? 0, spreadDistance: n[3] ?? 0, color: c ?? "#00000000" }; }).filter((x) => (x.offsetX || x.offsetY || x.blurRadius || x.spreadDistance) && !/,0\)$|00$/.test(x.color.length === 9 || x.color[0] === "r" ? x.color : ""));

const sides = ["Top", "Right", "Bottom", "Left"] as const, four = (s: string) => { const w = spaces(s); return [w[0], w[1] ?? w[0], w[2] ?? w[0], w[3] ?? w[1] ?? w[0]]; };
const camel = (s: string) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const weight = (w: number) => (w >= 750 ? "Baloo2_800ExtraBold" : w >= 650 ? "Baloo2_700Bold" : w >= 550 ? "Baloo2_600SemiBold" : w >= 450 ? "Baloo2_500Medium" : "Baloo2_400Regular");

/** Satu deklarasi CSS ke gaya React Native. */
function put(o: Native, p: string, v: string) {
  const { view, text } = o; v = v.trim();
  if (v === "" || v === "initial" || v === "inherit" && p !== "border-radius") return;
  const inset = (n: number, s: string) => { const l = length(s), k = sides[n].toLowerCase(); if (s === "auto") { view[k] = "auto"; return; } if (!l) return; view[k] = l[1] ? `${round(l[1])}%` : round(l[0]); if (l[1] && l[0]) view[`margin${sides[n]}`] = round(l[0]); };
  const edge = (kind: "padding" | "margin", n: number, s: string) => { const x = size(s); if (x !== undefined && !(kind === "padding" && x === "auto")) view[`${kind}${sides[n]}`] = x; };
  const border = (which: number[], s: string) => { for (const w of spaces(s)) { const c = paint(w); for (const n of which) { if (/^[\d.]/.test(w)) view[`border${sides[n]}Width`] = px(w); else if (/^(solid|dashed|dotted|double)$/.test(w)) view.borderStyle = w === "double" ? "solid" : w; else if (w === "none") view[`border${sides[n]}Width`] = 0; else if (c) view[`border${sides[n]}Color`] = c; } } };
  switch (p) {
    case "display": o.css.display = v; if (v === "none") view.display = "none"; else if (v === "contents") view.display = "contents"; else delete view.display; return;
    case "position": if (v === "sticky") { o.css.position = v; view.position = "relative"; return; } view.position = v === "fixed" ? "absolute" : v === "sticky" ? "relative" : v; o.css.position = v; return;
    case "width": case "height": case "min-width": case "min-height": case "max-width": case "max-height": { const k = camel(p); if (/^(fit|max|min)-content|^stretch/.test(v)) { o.css[p] = v; delete view[k]; return; } if (v === "none") { delete view[k]; return; } const x = size(v); if (x !== undefined) { view[k] = x; delete o.css[p]; const l = length(v); if (l?.[1] && l[0]) o.css[`${p}-off`] = String(l[0]); } return; }
    case "inset": four(v).forEach((x, n) => inset(n, x)); return; case "inset-inline": { const w = spaces(v); inset(3, w[0]); inset(1, w[1] ?? w[0]); return; } case "inset-block": { const w = spaces(v); inset(0, w[0]); inset(2, w[1] ?? w[0]); return; }
    case "top": inset(0, v); return; case "right": case "inset-inline-end": inset(1, v); return; case "bottom": inset(2, v); return; case "left": case "inset-inline-start": inset(3, v); return;
    case "padding": case "margin": four(v).forEach((x, n) => edge(p, n, x)); return;
    case "padding-inline": case "margin-inline": { const w = spaces(v), k = p.slice(0, -7) as "padding"; edge(k, 3, w[0]); edge(k, 1, w[1] ?? w[0]); return; } case "padding-block": case "margin-block": { const w = spaces(v), k = p.slice(0, -6) as "padding"; edge(k, 0, w[0]); edge(k, 2, w[1] ?? w[0]); return; }
    case "padding-top": case "padding-right": case "padding-bottom": case "padding-left": case "margin-top": case "margin-right": case "margin-bottom": case "margin-left": { const [k, s] = p.split("-"); edge(k as "padding", ["top", "right", "bottom", "left"].indexOf(s), v); return; }
    case "margin-inline-start": edge("margin", 3, v); return; case "margin-inline-end": edge("margin", 1, v); return; case "margin-block-start": edge("margin", 0, v); return; case "margin-block-end": edge("margin", 2, v); return;
    case "stack-y": case "stack-x": o.css[p] = String(px(v)); return;
    case "gap": { const w = spaces(v); view.rowGap = px(w[0]); view.columnGap = px(w[1] ?? w[0]); return; } case "row-gap": case "column-gap": view[camel(p)] = px(v); return;
    case "flex": { const w = spaces(v); if (v === "none") { view.flexGrow = 0; view.flexShrink = 0; view.flexBasis = "auto"; } else { view.flexGrow = parseFloat(w[0]) || 0; view.flexShrink = w[1] ? parseFloat(w[1]) : 1; view.flexBasis = w[2] ? size(w[2]) ?? 0 : 0; } return; }
    case "flex-grow": view.flexGrow = parseFloat(v); return; case "flex-shrink": view.flexShrink = parseFloat(v); return; case "flex-basis": { const x = size(v); if (x !== undefined) view.flexBasis = x; return; }
    case "flex-direction": case "flex-wrap": view[camel(p)] = v; return;
    case "align-items": case "align-self": case "align-content": case "justify-content": case "justify-self": case "justify-items": { const x = v.replace(/^(safe )?(start|left)$/, "flex-start").replace(/^(safe )?(end|right)$/, "flex-end").replace("safe ", "").replace(/^last baseline$/, "baseline"); if (p.startsWith("justify-") && p !== "justify-content") o.css[p] = x; else view[camel(p)] = x === "normal" ? undefined : x; return; }
    case "place-items": view.alignItems = v.replace(/^start$/, "flex-start").replace(/^end$/, "flex-end"); o.css["justify-items"] = v; return; case "place-content": view.alignContent = view.justifyContent = v; return; case "place-self": view.alignSelf = o.css["justify-self"] = v; return;
    case "order": case "z-index": { const n = parseInt(v); if (!isNaN(n)) p === "order" ? (o.css.order = v) : (view.zIndex = n); return; }
    case "overflow": case "overflow-x": case "overflow-y": o.css[p] = v; if (p === "overflow") { o.css["overflow-x"] = o.css["overflow-y"] = v; } if (/hidden|clip/.test(v)) view.overflow = "hidden"; else if (v === "visible") view.overflow = "visible"; return;
    case "background": { if (v === "none") { delete view.backgroundColor; delete view.experimental_backgroundImage; return; } const last = commas(v).at(-1)!, c = paint(spaces(last).at(-1) ?? "") ?? paint(last); view.backgroundColor = c; const img = images(v); if (img) view.experimental_backgroundImage = img; else delete view.experimental_backgroundImage; if (v.includes("url(")) o.css["background-url"] = v; return; }
    case "background-color": { if (/^currentcolor$/i.test(v)) { o.css["bg-current"] = "1"; return; } const c = paint(v); if (c) view.backgroundColor = c; return; } case "background-image": { if (v === "none") { delete view.experimental_backgroundImage; return; } const img = images(v); if (img) view.experimental_backgroundImage = img; if (v.includes("url(")) o.css["background-url"] = v; return; }
    case "border": border([0, 1, 2, 3], v); return; case "border-top": border([0], v); return; case "border-right": border([1], v); return; case "border-bottom": border([2], v); return; case "border-left": border([3], v); return;
    case "border-width": four(v).forEach((x, n) => { view[`border${sides[n]}Width`] = px(x); }); return; case "border-color": { const c = v === "currentcolor" || v === "currentColor" ? undefined : paint(v); if (c) sides.forEach((s) => { view[`border${s}Color`] = c; }); else o.css["border-current"] = "1"; return; }
    case "border-inline-width": view.borderLeftWidth = view.borderRightWidth = px(v); return; case "border-block-width": view.borderTopWidth = view.borderBottomWidth = px(v); return; case "border-inline-color": view.borderLeftColor = view.borderRightColor = paint(v); return; case "border-block-color": view.borderTopColor = view.borderBottomColor = paint(v); return;
    case "border-top-width": case "border-right-width": case "border-bottom-width": case "border-left-width": view[camel(p)] = px(v); return; case "border-top-color": case "border-right-color": case "border-bottom-color": case "border-left-color": view[camel(p)] = paint(v); return;
    case "border-style": if (/solid|dashed|dotted/.test(v)) view.borderStyle = v; return;
    case "border-radius": { const w = four(v.split("/")[0]), k = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"]; w.forEach((x, n) => { const r = size(x); if (r !== undefined) view[`border${k[n]}Radius`] = typeof r === "number" ? Math.min(r, 9999) : r; }); return; }
    case "border-top-left-radius": case "border-top-right-radius": case "border-bottom-left-radius": case "border-bottom-right-radius": view[camel(p)] = size(v); return;
    case "box-shadow": { if (v === "none") { delete view.boxShadow; return; } const l = shadows(v); if (l.length) view.boxShadow = l; else delete view.boxShadow; return; }
    case "outline": case "outline-width": case "outline-style": case "outline-color": case "outline-offset": return;
    case "opacity": view.opacity = v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v); return; case "visibility": if (v === "hidden") view.opacity = 0; return;
    case "aspect-ratio": { const [a, b] = v.replace("auto", "").split("/").map((x) => parseFloat(x)); if (a) view.aspectRatio = b ? a / b : a; return; }
    case "pointer-events": o.css["pointer-events"] = v; return;
    case "transform-origin": { const w = spaces(v).map((x) => ({ left: "0%", center: "50%", right: "100%", top: "0%", bottom: "100%" })[x] ?? x); if (/^(top|bottom)/.test(v)) { if (w.length < 2) w.push("50%"); w.reverse(); } view.transformOrigin = [size(w[0]) ?? "50%", size(w[1] ?? "50%") ?? "50%", 0]; return; }
    case "translate": { const w = spaces(v); o.css.tx = w[0]; o.css.ty = w[1] ?? "0"; return; } case "scale": { const w = spaces(v).map((x) => (x.endsWith("%") ? parseFloat(x) / 100 : length(x)?.[0] ?? 1)); o.css.sx = String(w[0]); o.css.sy = String(w[1] ?? w[0]); return; } case "rotate": o.css.rot = v; return;
    case "transform": o.css.transform = v; return;
    case "filter": { const f: any[] = []; for (const x of spaces(v)) { const m = /^([\w-]+)\((.*)\)$/s.exec(x); if (!m) continue; const n = m[2].trim().endsWith("%") ? parseFloat(m[2]) / 100 : length(m[2])?.[0]; if (m[1] === "drop-shadow" && Platform.OS === "android" && Number(Platform.Version) < 31) continue; if (m[1] === "drop-shadow") { const s = shadows(m[2])[0]; if (s) f.push({ dropShadow: { offsetX: s.offsetX, offsetY: s.offsetY, standardDeviation: s.blurRadius / 2, color: s.color } }); } else if (m[1] === "blur" && n && Platform.OS === "android" && Number(Platform.Version) < 31) view.opacity = 0.5; else if (n !== undefined) f.push({ [camel(m[1])]: n }); } if (f.length) view.filter = f; else delete view.filter; return; }
    case "mix-blend-mode": view.mixBlendMode = v; return;
    case "object-fit": o.css["object-fit"] = v; return;
    // Teks: diwariskan ke bawah
    case "color": { const c = paint(v); if (c) text.color = c; return; } case "font-size": { const e = /^([\d.]+)em$/.exec(v); delete text.times; if (e) { text.times = parseFloat(e[1]); return; } } text.fontSize = round(length(v)?.[1] ? (length(v)![1] / 100) * 16 : px(v)); return;
    case "line-height": { const l = length(v); if (l) { if (/^[\d.]+$/.test(v) || (v.startsWith("calc") && !/[a-z%]/.test(v.replace(/calc|px/g, "")) && !v.includes("px"))) text.lineRatio = l[0]; else { text.lineHeight = round(l[1] ? (l[1] / 100) * 16 : l[0]); delete text.lineRatio; } } return; }
    case "font-weight": { const n = v === "bold" || v === "bolder" ? 700 : v === "normal" ? 400 : parseInt(v); if (n) text.weight = n; return; } case "font-family": text.sign = /Lilita/.test(v.split(",")[0]); return; case "font-style": text.fontStyle = v; return;
    case "text-align": text.textAlign = v === "start" ? "left" : v === "end" ? "right" : v; return; case "text-transform": text.textTransform = v; return; case "letter-spacing": text.spacing = /em$/.test(v) && !v.endsWith("rem") ? parseFloat(v) : px(v) / 16; return;
    case "text-decoration-line": case "text-decoration": text.textDecorationLine = /underline/.test(v) ? "underline" : /through/.test(v) ? "line-through" : "none"; return; case "white-space": text.nowrap = v === "nowrap"; return;
    case "text-shadow": { const s = v === "none" ? undefined : shadows(v)[0]; text.textShadowColor = s?.color; text.textShadowOffset = s && { width: s.offsetX, height: s.offsetY }; text.textShadowRadius = s ? Math.max(s.blurRadius, 0.1) : undefined; return; }
    case "text-overflow": if (v === "ellipsis") o.css.lines = o.css.lines ?? "1"; return; case "-webkit-line-clamp": if (v !== "unset") o.css.lines = v; return; case "font-variant-numeric": text.fontVariant = ["tabular-nums"]; return;
    case "fill": case "stroke": o.css[p] = v === "none" ? "none" : /current/i.test(v) ? "currentColor" : paint(v) ?? v; return; case "stroke-width": case "stroke-dasharray": case "fill-opacity": case "stroke-linecap": case "stroke-linejoin": case "stroke-opacity": case "stroke-dashoffset": o.css[p] = v; return;
    case "-webkit-text-stroke": o.css["text-stroke"] = v; return;
    default: o.css[p] = v;
  }
}
const motion = /([\w-]+)\(([^()]*(?:\((?:[^()]|\([^()]*\))*\)[^()]*)*)\)/g;
/** transform, translate, scale, dan rotate menjadi satu daftar. */
export function moves(css: Record<string, string>): any[] {
  const out: any[] = [], both = (x?: string, y?: string) => { const a = x ? size(x) : 0, b = y ? size(y) : 0; if (a && a !== "0%" && a !== "auto") out.push({ translateX: a }); if (b && b !== "0%" && b !== "auto") out.push({ translateY: b }); const la = x && length(x), lb = y && length(y); if (la && la[1] && la[0]) out.push({ translateX: la[0] }); if (lb && lb[1] && lb[0]) out.push({ translateY: lb[0] }); }, turn = (v: string) => (v.endsWith("turn") ? `${parseFloat(v) * 360}deg` : v.endsWith("rad") ? v : `${parseFloat(v) || 0}deg`);
  if (css.tx) both(css.tx, css.ty); if (css.rot && css.rot !== "none") out.push({ rotate: turn(css.rot) }); if (css.sx && (css.sx !== "1" || css.sy !== "1")) css.sx === css.sy ? out.push({ scale: +css.sx }) : out.push({ scaleX: +css.sx }, { scaleY: +css.sy });
  if (css.transform && css.transform !== "none") for (const [, f, a] of css.transform.matchAll(motion)) { const w = commas(a), num = (x: string) => (x.endsWith("%") ? parseFloat(x) / 100 : length(x)?.[0] ?? 1);
    if (f === "translate" || f === "translate3d") both(w[0], w[1]); else if (f === "translateX") both(w[0]); else if (f === "translateY") both(undefined, w[0]); else if (f === "scale") w[1] === undefined ? out.push({ scale: num(w[0]) }) : out.push({ scaleX: num(w[0]) }, { scaleY: num(w[1]) }); else if (f === "scaleX" || f === "scaleY") out.push({ [f]: num(w[0]) }); else if (/^rotate[XYZ]?$/.test(f)) out.push({ [f === "rotateZ" ? "rotate" : f]: turn(w[0]) }); else if (f === "skewX" || f === "skewY") out.push({ [f]: turn(w[0]) }); else if (f === "perspective") out.push({ perspective: num(w[0]) }); else if (f === "matrix") { const m = w.map(parseFloat); out.push({ matrix: [m[0], m[1], 0, 0, m[2], m[3], 0, 0, 0, 0, 1, 0, m[4], m[5], 0, 1] }); } }
  return out;
}
const finish = (o: Native) => { const t = moves(o.css); if (t.length) o.view.transform = t; return o; };

/** Gaya dari daftar kelas. `test` menjawab apakah keadaan seperti ":disabled" sedang berlaku. */
export function classStyle(cls: string, vars: Vars, varKey: string, test: (suffix: string) => boolean, target = ""): Native {
  const names = cls.split(/\s+/).filter(Boolean), hits: [number, Rule][] = []; let key = `${target}|${varKey}|${box.w},${box.h}|${cls}`;
  for (const n of names) for (const hit of byClass.get(n) ?? []) { const [, [, suffix, medias_]] = hit; if (target ? suffix !== target : suffix) { if (target || !/^[:[.](?!.* )/.test(suffix) || !test(suffix)) continue; key += suffix; } if (medias_.every(media)) hits.push(hit); }
  const had = classCache.get(key); if (had) return had;
  hits.sort((a, b) => a[0] - b[0]);
  const own: Vars = {}; for (const [, r] of hits) for (const [p, v] of r[3]) if (p.startsWith("--")) own[p] = v;
  const scope = { ...vars, ...own }, o: Native = { view: {}, text: {}, css: {}, vars: Object.fromEntries(Object.entries(own).filter(([k]) => !k.startsWith("--tw-")).map(([k, v]) => [k, fill(v, scope)])) };
  const decls = hits.flatMap(([, r]) => r[3]).filter(([p]) => !p.startsWith("--")); em = 16; const sizes = decls.filter(([p, v]) => p === "font-size" && !/[\d.]em$/.test(v)), big = sizes.filter((d) => d[2]).at(-1) ?? sizes.at(-1); if (big) em = px(fill(big[1], scope)) || 16; for (const [p, v, imp] of decls) if (!imp) put(o, p, fill(v, scope)); for (const [p, v, imp] of decls) if (imp) put(o, p, fill(v, scope)); em = 16;
  finish(o); classCache.set(key, o); return o;
}
const unitless = new Set(["opacity", "zIndex", "flexGrow", "flexShrink", "flex", "order", "lineHeight", "fontWeight", "scale", "aspectRatio", "fillOpacity", "strokeOpacity", "strokeWidth", "WebkitLineClamp", "gridColumn", "gridRow", "gridArea"]);
export function inlineStyle(style: Record<string, any>, vars: Vars, varKey: string): Native {
  let key = `${varKey}|${box.w},${box.h}|`; for (const k in style) key += `${k}:${style[k]};`; const had = inlineCache.get(key); if (had) return had;
  const own: Vars = {}, o: Native = { view: {}, text: {}, css: {}, vars: own }; for (const k in style) if (k.startsWith("--") && style[k] != null) own[k] = String(style[k]);
  const scope = { ...vars, ...own }; for (const k in own) own[k] = fill(own[k], scope);
  for (const k in style) { const v = style[k]; if (k.startsWith("--") || v == null || v === false) continue; put(o, k.startsWith("Webkit") ? `-webkit-${k.slice(6).replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`).slice(1)}` : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), fill(typeof v === "number" && !unitless.has(k) && v !== 0 ? `${v}px` : String(v), scope)); }
  finish(o); if (inlineCache.size > 1500) inlineCache.clear(); inlineCache.set(key, o); return o;
}
/** Gaya teks yang siap dipakai <Text>, dari gaya yang diwariskan. */
export function textStyle(t: Record<string, any>): Record<string, any> {
  const { weight: w = 400, sign, lineRatio, spacing, nowrap, stroke: _s, ...rest } = t, fs = rest.fontSize ?? 16; void nowrap; void _s;
  return { ...rest, fontSize: fs, lineHeight: rest.lineHeight ?? round(fs * (lineRatio ?? 1.5)), fontFamily: sign ? "LilitaOne_400Regular" : weight(w), ...(spacing && { letterSpacing: round(spacing * fs) }), includeFontPadding: false };
}
/** Animasi CSS untuk Reanimated: nama, lama, dan gerakannya. */
export function animation(css: Record<string, string>, vars: Vars): Record<string, any> | null {
  const a = css.animation; if (calm.on || !a || a === "none" || css["animation-play-state"] === "paused") return null; const w = spaces(commas(a)[0]), name = w.find((x) => frames[x]); if (!name) return null;
  const times = w.filter((x) => /^-?[\d.]+m?s$/.test(x)), ease = w.find((x) => /^(ease|linear|cubic-bezier|steps|step-end)/.test(x)) ?? "ease", ms = (x: string) => (x.endsWith("ms") ? parseFloat(x) : parseFloat(x) * 1000), out: Record<string, any> = {};
  for (const [sel, decls] of frames[name]) { const o: Native = { view: {}, text: {}, css: {}, vars: {} }; let has = false; for (const [p, v] of decls) if (/^(transform|opacity|translate|scale|rotate)$/.test(p)) { put(o, p, fill(v, vars)); if (p !== "opacity") has = true; } const f: any = {}; if (o.view.opacity !== undefined) f.opacity = o.view.opacity; if (has) f.transform = moves(o.css); for (const s of sel.split(",")) if (Object.keys(f).length) out[s.trim()] = { ...out[s.trim()], ...f }; }
  // Setiap langkah memakai daftar gerakan yang sama panjang, karena Reanimated mencocokkannya satu per satu.
  const steps = Object.values(out), kinds: string[] = []; for (const f of steps) for (const m of f.transform ?? []) { const k = Object.keys(m)[0]; if (!kinds.includes(k)) kinds.push(k); }
  const rest = (k: string) => (k.startsWith("scale") ? 1 : k.startsWith("rotate") ? "0deg" : 0); if (!steps.length) return null;
  if (kinds.length) { const even = (f: any) => ({ ...f, transform: kinds.map((k) => (f.transform ?? []).find((m: any) => Object.keys(m)[0] === k) ?? { [k]: rest(k) }) }); for (const k in out) if (out[k].transform) out[k] = even(out[k]); if (!out.from && !out["0%"]) out.from = even({ ...(steps.some((f) => f.opacity !== undefined) && { opacity: 1 }) }); if (!out.to && !out["100%"]) out.to = even({ ...(steps.some((f) => f.opacity !== undefined) && { opacity: 1 }) }); }
  else { if (!out.from && !out["0%"]) out.from = { opacity: 1 }; if (!out.to && !out["100%"]) out.to = { opacity: 1 }; }
  const count = w.includes("infinite") ? "infinite" : w.map((x) => (/^\d+$/.test(x) ? +x : 0)).find(Boolean) ?? 1;
  return { animationName: out, animationDuration: Math.max(1, ms(times[0] ?? "200ms")), animationDelay: css["animation-delay"] ? ms(css["animation-delay"]) || 0 : times[1] ? ms(times[1]) : 0, animationIterationCount: count, animationTimingFunction: /^(ease|linear|ease-in|ease-out|ease-in-out)$/.test(ease) ? ease : "ease-out", animationFillMode: w.includes("both") ? "both" : w.includes("backwards") ? "backwards" : "none", animationDirection: w.includes("alternate") ? "alternate" : "normal" };
}

/** Perubahan halus (CSS transition) untuk Reanimated. Hanya gerakan, tembus pandang, dan ukuran. */
export function glide(css: Record<string, string>): Record<string, any> | null {
  if (calm.on) return null; const ms = (x?: string) => (!x ? 0 : x.endsWith("ms") ? parseFloat(x) : parseFloat(x) * 1000 || 0), list: [string, number, string, number][] = [];
  if (css.transition && css.transition !== "none") for (const one of commas(css.transition)) { const w = spaces(one), t = w.filter((x) => /^-?[\d.]+m?s$/.test(x)); list.push([w.find((x) => /^[a-z-]+$/.test(x) && !/^(ease|linear)/.test(x)) ?? "all", ms(t[0]), w.find((x) => /^(ease|linear|cubic)/.test(x)) ?? "ease", ms(t[1])]); }
  if (css["transition-property"] && css["transition-property"] !== "none") for (const p of commas(css["transition-property"])) list.push([p.trim(), 150, "ease", 0]);
  const d = css["transition-duration"], e = css["transition-timing-function"], l = css["transition-delay"], out = new Map<string, [number, string, number]>();
  for (const [p, a, b, c] of list) { const names = p === "all" ? ["transform", "opacity"] : /^(transform|translate|scale|rotate)$/.test(p) ? ["transform"] : /^(opacity|width|height|left|top|right|bottom)$/.test(p) ? [p] : []; for (const n of names) out.set(n, [d ? ms(commas(d)[0]) : a, e ?? b, l ? ms(commas(l)[0]) : c]); }
  if (!out.size) return null; const v = [...out.values()], curve = (x: string) => (/^(ease|linear|ease-in|ease-out|ease-in-out)$/.test(x) ? x : /^cubic-bezier\(0?\.[0-3]/.test(x) ? "ease-out" : "ease-in-out");
  return { transitionProperty: [...out.keys()], transitionDuration: v.map((x) => x[0]), transitionTimingFunction: v.map((x) => curve(x[1])), transitionDelay: v.map((x) => x[2]) };
}
