// Pengganti <div>, <span>, <button>, dan kawan-kawannya: setiap tag menjadi View, Text, Pressable, ScrollView, atau TextInput milik Android.
import { Children, createContext, Fragment, isValidElement, memo, use, useCallback, useLayoutEffect, useMemo, useRef, useEffect, useState, type ComponentType, type ReactElement, type ReactNode } from "react";
import { Image, Linking, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import Animated from "react-native-reanimated";
import { animation, glide, classStyle, commas, getEnv, inlineStyle, moves, setBox, size, spaces, textStyle, type Native, type Vars } from "./engine";
import { asset, sheets } from "./assets";
import { FileInput, Range, Select } from "./inputs";
import { ears, patch, slotOf, watchers } from "./dom";
import { CanvasHost } from "./canvas-host";
import { svgTags, SvgHost } from "./svg";
import { Kabut } from "./kabut";
import { Panah } from "./panah";
import { PlaceCtx, placeOf } from "./petak";
import { across, near, register } from "./pohon";
import { derive, hold, live, sameTag } from "./sama";

type Parent = "row" | "col" | "block" | "text";
export type Areas = { key: string; at: Record<string, { left: number; top: number; width: number; height?: number }>; tell: (name: string, h: number) => void };
export type Scope = { text: Record<string, any>; vars: Vars; varKey: string; parent: Parent; /** Elemen pertama di dalam petak grid ikut setinggi petaknya. */ cell?: { grow: boolean; justify?: string }; box: { w: number; h: number }; kids?: string; /** Kelas induk untuk semua anak kecuali yang terakhir. */ tail?: string; last?: boolean; first?: boolean; /** Saudaranya ada yang boleh menyusut, jadi yang ini tidak. */ firm?: boolean; /** Tempat bernama dari "grid-template", misalnya halaman profil. */ areas?: Areas; deep?: string; off?: boolean; /** Induknya tidak bisa disentuh dan sudah dilepas dari susunan. */ mute?: boolean; group?: Radio };
type Radio = { checked: boolean; press: () => void };
export const base: Scope = { text: { color: "#12283c", fontSize: 17, lineRatio: 24 / 17, weight: 500 }, vars: {}, varKey: "", parent: "block", box: { w: 0, h: 0 } };
export const Ctx = createContext<Scope>(base);
/** Berubah saat HP diputar, supaya semua gaya dihitung lagi. */
export const EnvCtx = createContext(0);

const inlineTags = new Set(["span", "b", "strong", "i", "em", "a", "small", "s", "u", "sub", "sup", "code", "time", "abbr", "br", "mark", "q"]), boxTags = new Set(["button", "label", "input", "img", "svg", "canvas", "select"]);
type Any = Record<string, any>;
const tagOf = (e: ReactNode): string | undefined => (isValidElement(e) ? (e.type as Any).tag : undefined);
export const flat = (c: ReactNode): ReactNode[] => Children.toArray(c).flatMap((x) => (isValidElement(x) && x.type === Fragment ? flat((x.props as Any).children).map((y, i) => (isValidElement(y) ? <Fragment key={`${x.key}${y.key ?? i}`}>{y}</Fragment> : y)) : [x]));
const inner = (e: ReactNode): ReactNode => (isValidElement(e) && e.type === Fragment && tagOf((e.props as Any).children) ? (e.props as Any).children : e);
/** Mencari tombol pilihan di dalam label, untuk gaya "has-checked". */
function field(c: ReactNode, deep = 0): Any | null { for (const x of Children.toArray(c)) if (isValidElement(x)) { const p = x.props as Any; if (tagOf(x) === "input" && p.type !== "text") return p; if (deep < 3) { const f = field(p.children, deep + 1); if (f) return f; } } return null; }
const has = (c: ReactNode, test: (p: Any) => boolean, deep = 0): boolean => Children.toArray(c).some((x) => isValidElement(x) && ((tagOf(x) === "input" && test(x.props as Any)) || (deep < 4 && has((x.props as Any).children, test, deep + 1))));

const isPos = (cls: string) => /(^|\s)(absolute|fixed)(\s|$)/.test(cls);
function merge(a: Native, b: Native | null): Native { if (!b) return a; const css = { ...a.css, ...b.css }, view = { ...a.view, ...b.view }; if ((b.css.tx || b.css.sx || b.css.rot || b.css.transform) && (a.css.tx || a.css.sx || a.css.rot || a.css.transform)) view.transform = moves(css); return { view, text: { ...a.text, ...b.text }, css, vars: { ...a.vars, ...b.vars } }; }
/** Peristiwa sentuh dengan bentuk yang dikenal kode layar game. */
const event = (e: Any, node: Any, extra: Any = {}) => { const n = e?.nativeEvent ?? {}, x = n.pageX ?? 0, y = n.pageY ?? 0; return { type: "click", clientX: x, clientY: y, pageX: x, pageY: y, pointerId: n.identifier ?? 0, pointerType: "touch", button: 0, detail: 1, isPrimary: true, timeStamp: n.timestamp ?? performance.now(), nativeEvent: { offsetX: n.locationX ?? 0, offsetY: n.locationY ?? 0 }, currentTarget: node, target: near(e?.target) ?? node, stopPropagation() {}, preventDefault() {}, ...extra }; };
const a11y = (p: Any, role?: string) => { const o: Any = {}; if (p["aria-label"]) o.accessibilityLabel = p["aria-label"]; if (p["aria-hidden"] === true || p["aria-hidden"] === "true") { o.importantForAccessibility = "no-hide-descendants"; } if (role) o.accessibilityRole = role; const st: Any = {}; if (p.disabled) st.disabled = true; if (p["aria-pressed"] !== undefined || p["aria-selected"] !== undefined) st.selected = !!(p["aria-pressed"] ?? p["aria-selected"]); if (Object.keys(st).length) o.accessibilityState = st; if (p["aria-live"] || p.role === "status") o.accessibilityLiveRegion = "polite"; return o; };

export function useStyle(tag: string, p: Any, scope: Scope): Native {
  use(EnvCtx); setBox(scope.box); const cls: string = p.className ?? "";
  const test = (s: string): boolean => {
    if (s === ":disabled") return !!p.disabled; if (s === ":enabled") return !p.disabled; if (s === ":has(:checked)") return has(p.children, (q) => !!(q.checked ?? q.defaultChecked)); if (s === ":has(:disabled)") return has(p.children, (q) => !!q.disabled); if (s === ":last-child") return !!scope.last; if (s === ":first-child") return !!scope.first; if (s === ":empty") return !flat(p.children).length;
    const a = /^\[([\w-]+)(?:=([^\]]*))?\]$/.exec(s); if (a) return a[2] === undefined ? p[a[1]] !== undefined && p[a[1]] !== false : String(p[a[1]]) === a[2]; const c = /^\.([\w-]+)$/.exec(s); return !!c && cls.split(/\s+/).includes(c[1]);
  };
  const vars = { ...scope.vars }; let n = classStyle(cls, vars, scope.varKey, test);
  if (scope.tail) n = merge(n, classStyle(scope.tail, vars, scope.varKey, test, " > :not(:last-child)"));
  if (scope.kids) { n = merge(n, classStyle(scope.kids, vars, scope.varKey, test, " > *")); n = merge(n, classStyle(scope.kids, vars, scope.varKey, test, ` > ${tag}`)); } if (scope.deep) n = merge(n, classStyle(scope.deep, vars, scope.varKey, test, ` ${tag}`));
  return p.style ? merge(n, inlineStyle(p.style, { ...vars, ...n.vars }, scope.varKey + Object.values(n.vars).join())) : n;
}
const tags: Any = { b: { weight: 700 }, strong: { weight: 700 }, th: { weight: 700 }, button: { textAlign: "center", nowrap: false }, em: { fontStyle: "italic" }, small: { fontSize: 13 }, s: { textDecorationLine: "line-through" }, u: { textDecorationLine: "underline" }, code: {} };
const fillers = new Set(["flexGrow", "flexShrink", "flexBasis", "alignSelf", "width", "height", "minWidth", "maxWidth", "minHeight", "maxHeight", "marginTop", "marginLeft", "marginRight", "marginBottom", "position", "top", "left", "right", "bottom", "zIndex", "aspectRatio", "transform", "opacity", "display"]);

/** Satu tag. */
export function Box({ tag, own: raw }: { tag: string; own: Any }) {
  const { ref, ...p } = live(raw), kept = useRef<any>(null), spot = useRef<any>(null), test = useRef<any>(null);
  const scope = use(Ctx), n = useStyle(tag, p, scope), { css } = n, node = useRef<any>(null), [measured, setMeasured] = useState<{ w: number; h: number } | null>(null), cls: string = p.className ?? "", [slot, setSlot] = useState<ReactNode>(null), [cut, setCut] = useState<{ key: string; w: number } | null>(null), [tall, setTall] = useState<Record<string, number>>({}), places = useRef<Areas | null>(null), tellTall = useCallback((n: string, h: number) => setTall((t) => (Math.abs((t[n] ?? 0) - h) < 1 ? t : { ...t, [n]: h })), []);
  const props = useRef(p); props.current = p; if (node.current) register(node.current, tag, p);
  const keep = useCallback((x: Any) => { if (x) { patch(x); register(x, tag, props.current); if (process.env.EXPO_PUBLIC_UJI) x.__tekan = () => test.current?.(); } node.current = x; if (x) slotOf(x, setSlot); if (typeof ref === "function") return ref(x); if (ref) ref.current = x; }, [ref]);
  const text = { ...scope.text, ...tags[tag], ...n.text }, own = Object.keys(n.vars).length ? { ...scope.vars, ...n.vars } : scope.vars, contain = css["container-type"] !== undefined, varKey = own === scope.vars ? scope.varKey : scope.varKey + JSON.stringify(n.vars);
  if (text.times) { text.fontSize = (scope.text.fontSize ?? 17) * text.times; delete text.times; }
  if (css["text-stroke"]) { const q = spaces(css["text-stroke"]), n0 = parseFloat(q[0]); (text as Any).stroke = { w: /em$/.test(q[0]) ? n0 * (text.fontSize ?? 17) : n0, color: inlineStyle({ color: q.slice(1).join(" ") }, own, varKey).text.color ?? "#0c3c74" }; }
  if (text.forced) text.color = text.forced;
  const press = p.onClick ?? undefined, inText = scope.parent === "text";
  if (tag === "input" && p.type === "file") return <FileInput p={p} v={{}} outer={ref} />;
  if (p.hidden || n.view.display === "none" || /(^|\s)sr-only(\s|$)/.test(cls)) return null;
  if (tag === "br") return <Text>{"\n"}</Text>;
  let display = css.display ?? (inlineTags.has(tag) ? "inline" : boxTags.has(tag) ? "inline-block" : tag === "tr" ? "flex" : "block"); const pos = css.position === "absolute" || css.position === "fixed"; if (pos && display === "inline") display = "block"; if (tag === "table" || tag === "tbody" || tag === "thead" || tag === "td" || tag === "th") display = "block";
  // Tulisan di dalam tulisan
  const boxed = Object.keys(n.view).some((k) => !/^(margin|flex|padding(Left|Right)$|opacity)/.test(k) && n.view[k] !== undefined && k !== "minWidth");
  const gap = (a: any) => (typeof a === "number" && a > 0 ? <Text style={{ fontSize: a, letterSpacing: 0 }}>{"\u2003"}</Text> : null);
  if (inText && display === "inline" && !boxed) return <Ctx value={hold(kept, { ...scope, text, vars: own, varKey })}>{gap(n.view.marginLeft)}<Text style={textStyle(text)} {...(press && { onPress: (e: Any) => { ears.tap(); press(event(e, node.current)); } })} {...a11y(p)}>{gap(n.view.paddingLeft)}{p.children}{gap(n.view.paddingRight)}</Text>{gap(n.view.marginRight)}</Ctx>;

  const isFlex = display === "flex" || display === "inline-flex", isGrid = display === "grid" || display === "inline-grid"; let v: Any = { ...n.view }; delete v.display; if (n.view.display === "contents") v.display = "contents";
  if (css["background-url"]) v.overflow = "hidden"; if (!v.position) v.position = "static"; if ((css["overflow-x"] ?? css["overflow-y"]) && v.overflow === "hidden" && v.position === "static") v.position = "relative"; if (v.transform && v.position === "static") v.position = "relative"; if (pos && css.position === "fixed" && v.zIndex === undefined) v.zIndex = 50;
  if (typeof v.maxWidth === "number" && v.maxWidth > (scope.box.w || getEnv().w) - 32) delete v.maxWidth;   // Yoga memakai batas ini sebagai lebar, walau layarnya lebih sempit
  if (isFlex && v.flexWrap === "wrap" && v.alignItems === "baseline") v.alignItems = "flex-end";
  // Sifat yang di web hanya berlaku untuk flex dan grid.
  if (!isFlex && !isGrid) { delete v.flexWrap; delete v.flexDirection; delete v.alignItems; delete v.justifyContent; delete v.rowGap; delete v.columnGap; if (tag === "button") v.justifyContent = "center"; }
  if (css["stack-y"]) v.rowGap ??= +css["stack-y"]; if (css["stack-x"] && isFlex) v.columnGap ??= +css["stack-x"];
  // Android baru menggambar garis putus-putus kalau tebal dan warnanya satu nilai.
  // Garis putus di satu sisi saja: Android tidak bisa, jadi digambar sebagai tampilan kecil di atas garis yang dibuat tembus.
  let stitch: ReactNode = null; if (v.borderStyle && v.borderStyle !== "solid") { const on = ["Top", "Right", "Bottom", "Left"].filter((e) => v[`border${e}Width`] > 0); if (on.length === 1 && (on[0] === "Top" || on[0] === "Bottom")) { const e = on[0], t = v[`border${e}Width`], ink = v[`border${e}Color`]; v[`border${e}Color`] = "transparent"; const kind = v.borderStyle; delete v.borderStyle; stitch = <View key="putus" pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, [e.toLowerCase()]: -t, height: t, overflow: "hidden" }}><View style={{ height: 30, marginHorizontal: -t, borderWidth: t, borderStyle: kind, borderColor: ink }} /></View>; } }
  if (v.borderStyle && v.borderStyle !== "solid") for (const k of ["Width", "Color"]) { const all = ["Top", "Right", "Bottom", "Left"].map((e) => v[`border${e}${k}`]); if (all[0] !== undefined && all.every((x) => x === all[0])) { for (const e of ["Top", "Right", "Bottom", "Left"]) delete v[`border${e}${k}`]; v[`border${k}`] = all[0]; } }
  if (css.position === "sticky") { delete v.top; delete v.bottom; }
  // "calc((100% - 1rem) / 3)" di dalam baris: lebarnya diukur dulu, lalu dipotong.
  const part = css["width-off"] && !pos && scope.parent === "row" && typeof v.width === "string" ? `${v.width}${css["width-off"]}${getEnv().w}` : ""; if (part) { if (cut?.key === part) v.width = cut.w; else delete v.maxWidth; }
  if (isFlex) v.flexDirection ??= "row"; if (css["bg-current"]) v.backgroundColor = text.color; if (css["border-current"]) for (const s of ["Top", "Right", "Bottom", "Left"]) v[`border${s}Color`] ??= text.color; if (css["pointer-events"]) v.pointerEvents = css["pointer-events"] === "none" ? "none" : "auto"; else if (scope.off) v.pointerEvents = undefined;
  if (v.borderTopWidth || v.borderBottomWidth || v.borderLeftWidth || v.borderRightWidth) for (const s of ["Top", "Right", "Bottom", "Left"]) if (v[`border${s}Width`] && !v[`border${s}Color`]) v[`border${s}Color`] = text.color;
  // "calc(100% - 16px)": Android tidak bisa mencampur persen dan piksel, jadi sisanya menjadi jarak tepi.
  for (const [k, e1, e2] of [["width", "Left", "Right"], ["height", "Top", "Bottom"]] as const) if (css[`${k}-off`] && v[k] === "100%" && !pos && (k === "width" ? scope.parent !== "row" : true)) { const cut = -Number(css[`${k}-off`]) - (+v[`margin${e1}`] || 0) - (+v[`margin${e2}`] || 0); delete v[k]; if (k === "width") v.alignSelf = "stretch"; else v.flexGrow ??= 1; if (cut > 0) v[`margin${e2}`] = (+v[`margin${e2}`] || 0) + cut; }
  // "h-full" di dalam kotak yang tingginya mengikuti isi: Android mengukurnya dari layar, jadi cukup mengisi sisa ruang.
  if (v.height === "100%" && !pos && scope.parent !== "row" && v.aspectRatio === undefined && !css["overflow-y"] && /^(button|label|a|div)$/.test(tag)) { delete v.height; v.flexGrow ??= 1; }
  // align-self tidak berlaku di dalam kotak biasa.
  if (!pos && !inText && scope.parent === "block" && !scope.cell && v.alignSelf !== undefined && n.view.alignSelf === v.alignSelf && !css.width && !css["width-off"]) delete v.alignSelf;
  // Batas lebar yang melebihi layar membuat Android melupakan lebar induknya.
  if (typeof v.maxWidth === "number" && v.maxWidth >= getEnv().w) delete v.maxWidth;
  const wide = v.width !== undefined || (v.left !== undefined && v.right !== undefined);
  if (pos && scope.cell?.justify && scope.cell.justify !== "stretch" && v.left === undefined && v.right === undefined) v.alignSelf ??= scope.cell.justify;
  if (!pos && !inText) {
    if (scope.parent === "row") { v.flexShrink ??= (n.text.nowrap || (scope.firm && !/(^|\s)(min-w-0|truncate|grow|flex-1|w-full|basis-\S+)(\s|$)/.test(cls))) && v.overflow !== "hidden" && v.width === undefined && v.minWidth === undefined && !css["overflow-x"] ? 0 : 1; } else if (scope.parent === "block" || scope.parent === "col") { v.flexShrink ??= scope.parent === "col" && (v.minHeight === 0 || css["overflow-y"] || v.overflow === "hidden") && v.aspectRatio === undefined && v.height === undefined ? 1 : 0; }
    if (scope.parent === "block") { if (/^inline/.test(display) && !wide && v.alignSelf === undefined && !scope.cell) v.alignSelf = scope.text.textAlign === "center" ? "center" : scope.text.textAlign === "right" ? "flex-end" : "flex-start"; }
    if (v.marginLeft === "auto" && v.marginRight === "auto" && scope.parent !== "row") { delete v.marginLeft; delete v.marginRight; v.alignSelf = "center"; if (!wide && !/^inline/.test(display) && !css.width) v.width = "100%"; }
    if (/fit|max|min/.test(css.width ?? "") && scope.parent !== "row") v.alignSelf ??= "flex-start";
    if (scope.cell && v.position !== "absolute") { if (scope.cell.grow && v.height === undefined && !v.alignSelf && v.aspectRatio === undefined) v.flexGrow ??= 1; if (scope.cell.justify && scope.cell.justify !== "stretch") v.alignSelf ??= scope.cell.justify; }
  }
  if (pos && css.width === "max-content") v.width = undefined;
  const label0 = tag === "label", auto = (k: string) => /auto|scroll/.test(css[`overflow-${k}`] ?? ""), scrollX = auto("x"), scrollY = auto("y") && !scrollX, anim = animation(css, own) ?? (tag === "button" || label0 ? null : glide(css));
  const label = tag === "label" ? field(p.children) : null, off = p.disabled || label?.disabled;
  const named = isGrid && /"/.test(css["grid-template"] ?? "") ? areasOf(css["grid-template"], measured ?? { w: getEnv().w, h: getEnv().h }, tall, tellTall) : null; if (named && places.current?.key !== named.key) places.current = named;
  const spotted = css["grid-area"] && scope.areas?.at[css["grid-area"]]; if (spotted) { v.position = "absolute"; v.left = spotted.left; v.top = spotted.top; v.width = spotted.width; if (spotted.height !== undefined) v.height = spotted.height; delete v.alignSelf; delete v.flexGrow; }
  const child: Scope = hold<Scope>(kept, { text, vars: own, varKey, areas: named ? places.current! : css.display === "contents" ? scope.areas : undefined, parent: isFlex ? (/^column/.test(v.flexDirection) ? "col" : "row") : "block", box: contain && measured ? measured : scope.box, kids: cls.includes("&") || cls.includes("*:") ? cls : undefined, firm: isFlex && !/^column/.test(v.flexDirection) && v.flexWrap !== "wrap" && flat(p.children).some((c) => /(^|\s)(truncate|min-w-0)(\s|$)/.test(String(((inner(c) as Any)?.props?.className) ?? ""))), deep: cls.includes("[&_") ? `${scope.deep ?? ""} ${cls}` : scope.deep });
  const onLayout = contain || ref || named || part || spotted ? (e: Any) => { watchers.get(node.current)?.forEach((f) => f()); const { width: w, height: h } = e.nativeEvent.layout; if (part && cut?.key !== part) setCut({ key: part, w: w + Number(css["width-off"]) }); if (spotted && spotted.height === undefined) scope.areas!.tell(css["grid-area"], h); if (!contain && !named) return; if (!measured || Math.abs(measured.w - w) > 1 || Math.abs(measured.h - h) > 1) setMeasured({ w, h }); } : undefined;

  // Pembungkus tanpa posisi yang isinya semua melayang: Android menggambarnya di bawah gambar lain, jadi pembungkusnya dilepas.
  if (v.position === "static" && css["pointer-events"] === "none" && !p.onClick && !ref && !named) { const ks = flat(p.children).filter((k) => k != null && typeof k !== "boolean"); if (ks.length && ks.every((k) => { const e = inner(k as ReactNode) as Any; return tagOf(e as ReactNode) && isPos(String(e.props.className ?? "")); })) return <Ctx value={derive(child, "mute", () => ({ ...child, mute: true }))}>{ks as ReactNode[]}</Ctx>; }
  if (scope.mute) v.pointerEvents = "none";

  const melt = p.style?.maskImage && css["background-url"] && /^linear-gradient\(transparent, #000 ([\d.]+)%\)$/.exec(p.style.maskImage), fog = melt ? <Kabut url={css["background-url"]} tall={parseFloat(spaces(css["background-size"] ?? "auto 100%")[1]) / 100} fade={+melt[1] / 100} /> : null;
  // Panah terang di tab halaman profil ("::before" di globals.css).
  if (p["data-state"] === "active" && /(^|\s)profile-tab(\s|$)/.test(cls)) stitch = <Panah key="panah" />;

  if (tag === "input") return <Input p={p} v={v} text={text} keep={keep} />;
  if (tag === "select") return <Select p={p} v={v} text={text} />; if (tag === "textarea") return <TextInput multiline ref={keep as never} style={[v, textStyle(text)] as never} value={p.value} maxLength={p.maxLength} onChangeText={(x) => p.onChange?.({ target: { value: x }, currentTarget: { value: x } })} />;
  if (tag === "img" && v.width === undefined && v.height === undefined && !p.width && !(pos && v.left !== undefined)) return <Natural src={p.src} v={v} keep={keep} alt={p.alt} />;
  if (tag === "img") return <Image ref={keep as never} source={asset(p.src)} resizeMode={css["object-fit"] === "cover" ? "cover" : css["object-fit"] === "contain" ? "contain" : "stretch"} style={{ aspectRatio: v.height === undefined && p.width && p.height ? +p.width / +p.height : undefined, ...v } as never} {...(p.alt && { accessibilityLabel: p.alt })} />;
  if (tag === "canvas") return <CanvasHost p={p} v={v} outer={ref} />;

  // Isi
  let body: ReactNode; const kids = flat(p.children), lines = css.lines ? parseInt(css.lines) : undefined;
  const say = (c: ReactNode[], key: string, extra?: Any) => { const lone = text.fontSize <= 14.5 && c.length === 1 && typeof c[0] === "string" && /^\S{7,}$/.test(c[0]), low = tuck(text), one = (more?: Any, k?: number) => <Text key={k} numberOfLines={lines ?? (text.nowrap || lone ? 1 : undefined)} adjustsFontSizeToFit={lone && !lines ? true : undefined} minimumFontScale={lone ? 0.75 : undefined} ellipsizeMode={lines ? "tail" : "clip"} {...(k !== undefined && { importantForAccessibility: "no" })} style={[textStyle(text), low, more, k === undefined && !text.stroke && extra] as never}>{c}</Text>; const st = text.stroke; return <Ctx key={key} value={derive(child, "text", () => ({ ...child, parent: "text" }))}>{st ? <View style={extra}><Ctx value={derive(child, "edge", () => ({ ...child, parent: "text", text: { ...text, stroke: undefined, forced: st.color, color: st.color } }))}>{around(st.w / 2).map(([x, y], i) => one({ position: "absolute", left: x, top: y, right: -x, color: st.color }, i))}</Ctx>{one()}</View> : one()}</Ctx>; };
  // Grid satu kolom: "align-items" mengatur atas-bawah, padahal di Android kebalikannya.
  const gridOf = v; if (isGrid) { v = { ...v }; const one = spaces((css["grid-template-columns"] ?? "none").replace(/\[[^\]]*\]/g, "")).length < 2 && !/^repeat/.test(css["grid-template-columns"] ?? "") && !/column/.test(css["grid-auto-flow"] ?? ""), y = v.alignContent ?? v.alignItems, x = v.justifyContent; delete v.alignItems; delete v.alignContent; if (one) { if (y && y !== "stretch") v.justifyContent = y; else delete v.justifyContent; if (x && x !== "stretch" && !/space/.test(x)) v.alignItems = x; } }
  if (named) body = runs(kids, child, say, text);
  else if (isGrid) body = <Grid css={css} v={gridOf} scope={child} kids={kids} text={text} />;
  else if (isFlex) body = ordered(joined(kids), child).map((c, i) => (typeof c === "string" || typeof c === "number" ? (String(c).trim() ? say([typeof c === "string" ? c.trim() : c], `t${i}`, { flexShrink: 1 }) : null) : c));
  else body = runs(kids, child, say, text);
  if (/-space-x-|divide-/.test(cls) && Array.isArray(body)) { const last = body.length - 1, tail = derive(child, "tail", () => ({ ...child, tail: cls })); body = body.map((c, i) => (i === last ? c : <Ctx key={`s${i}`} value={tail}>{c}</Ctx>)); }
  // Anak pertama dan terakhir, untuk gaya "first:" dan "last:".
  if (Array.isArray(body) && /^(ul|ol|dl|tbody|div|p)$/.test(tag) && !isGrid) body = body.map((c, i, all) => { const a = i === 0, z = i === all.length - 1; if (!(a || z) || !isValidElement(c)) return c; const in_ = (c.type as unknown) === Ctx, q = c.props as Any, base: Scope = in_ ? q.value : child; return <Ctx key={`e${c.key ?? i}`} value={derive<Scope>(base, `end${a}${z}`, () => ({ ...base, first: a, last: z }))}>{in_ ? q.children : c}</Ctx>; });
  if (tag === "details") body = <Details open={p.open}>{kids}</Details>;
  const place = placeOf(p.style?.transform), content0 = <Ctx value={child}>{css["background-url"] && !fog && sheets(css).map((s, i) => <Image key={i} {...s} fadeDuration={0} />)}{fog}{stitch}{body}{slot}</Ctx>, content = place ? <PlaceCtx value={hold(spot, place)}>{content0}</PlaceCtx> : content0;

  if (scrollX || scrollY) {
    if (scrollX && !scrollY && node.current) across(node.current);
    const outer: Any = {}, into: Any = {}; for (const k in v) (/^(padding|rowGap|columnGap|flexDirection|flexWrap|alignItems|justifyContent|alignContent)/.test(k) ? into : outer)[k] = v[k]; if (scrollX) { into.flexDirection ??= isFlex ? "row" : "column"; if (!isFlex && !isGrid) into.minWidth = "100%"; } if (!pos && outer.flexGrow === undefined) outer.flexGrow = 0; if (scope.parent === "col" || scope.parent === "block") outer.flexShrink = n.view.flexShrink ?? (scrollX ? 0 : 1); if (into.justifyContent || isGrid) into.flexGrow ??= 1;
    // HorizontalScrollView tidak menggambar latar bergradasi, jadi latarnya dipasang di tampilan luar.
    const back = scrollX && outer.experimental_backgroundImage ? { experimental_backgroundImage: outer.experimental_backgroundImage, backgroundColor: outer.backgroundColor } : null; if (back) { delete outer.experimental_backgroundImage; delete outer.backgroundColor; }
    const roll = <ScrollView ref={keep as never} onLayout={onLayout} horizontal={scrollX} nestedScrollEnabled keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={scrollY} showsHorizontalScrollIndicator={false} overScrollMode="never" style={back ? { flexGrow: 1, alignSelf: "stretch" } : outer} contentContainerStyle={into} {...(p.onScroll && { onScroll: (e: Any) => { const o = e.nativeEvent; p.onScroll({ currentTarget: { scrollTop: o.contentOffset.y, scrollLeft: o.contentOffset.x, clientWidth: o.layoutMeasurement.width, clientHeight: o.layoutMeasurement.height, scrollWidth: o.contentSize.width, scrollHeight: o.contentSize.height } }); }, scrollEventThrottle: 32 })} {...a11y(p)}>{content}</ScrollView>;
    return back ? <View style={{ ...outer, ...back }}>{roll}</View> : roll;
  }
  const touch: Any = {}; if (!off) { const on = (k: string, name: string) => { if (p[name]) touch[k] = (e: Any) => p[name](event(e, node.current, { type: name.slice(2).toLowerCase() })); }; on("onTouchStart", "onPointerDown"); on("onTouchMove", "onPointerMove"); on("onTouchEnd", "onPointerUp"); on("onTouchCancel", "onPointerCancel"); }
  const link = tag === "a" && p.href, form = use(FormCtx), act = off ? undefined : tag === "button" && p.type === "submit" && !press && form ? form : press ? (e: Any) => press(event(e, node.current)) : label ? () => toggle(label) : link ? () => Linking.openURL(p.href) : undefined;
  if (process.env.EXPO_PUBLIC_UJI) test.current = () => { ears.tap(); act?.({ nativeEvent: {} }); };
  if (act || tag === "button") {
    const Press = anim ? AnimatedPress : Pressable, small = typeof v.height === "number" && v.height < 40;
    return <Press ref={keep as never} onLayout={onLayout} disabled={!!off || (!act && !p.onPointerDown)} hitSlop={small ? 6 : undefined} onPress={(e: Any) => { ears.tap(); act?.(e); }} {...touch} {...a11y(p, label ? (label.type === "checkbox" ? "checkbox" : "radio") : p.role === "tab" ? "tab" : "button")} {...(label && { accessibilityState: { checked: !!label.checked } })}
      style={anim ? [v, anim] : ({ pressed }: { pressed: boolean }) => (pressed ? { ...v, opacity: (v.opacity ?? 1) * 0.82 } : v) as never}>{content}</Press>;
  }
  const Shell: ComponentType<any> = anim ? Animated.View : View, middle = pos && v.top === 0 && v.bottom === 0 && /fit/.test(css.height ?? "");
  if (middle) { const { top, bottom, left, right, marginTop, marginBottom, marginLeft, marginRight, zIndex, ...rest } = v; void top; void bottom; void marginTop; void marginBottom; void marginLeft; void marginRight; return <View pointerEvents="box-none" style={{ position: "absolute", top: 0, bottom: 0, left, right, zIndex, alignItems: "center", justifyContent: "center" }}><Shell ref={keep} style={[{ ...rest, position: "relative", width: "100%" }, anim]} {...touch} {...a11y(p)}>{content}</Shell></View>; }
  // Menempel di kiri dan kanan tetapi selebar isinya: di tengah.
  if (pos && v.left !== undefined && v.right !== undefined && (/fit|max-content/.test(css.width ?? "") || (v.width !== undefined && !String(v.height ?? "").includes("%"))) && n.view.marginLeft === "auto") { const free = /fit|max-content/.test(css.width ?? ""), { left, right, top, bottom, zIndex, marginLeft, marginRight, alignSelf, width, ...rest } = v; void marginLeft; void marginRight; void alignSelf; return <View pointerEvents="box-none" style={{ position: "absolute", left, right, top, bottom, zIndex, alignItems: "center" }}><Shell ref={keep} onLayout={onLayout} style={[{ ...rest, position: "relative", ...(!free && { width }) }, anim]} {...touch} {...a11y(p)}>{content}</Shell></View>; }
  const out = pos && (["bottom", "top", "right", "left"] as const).find((k) => v[k] === "100%");
  if (out) { const { zIndex, ...rest } = v, far = 1200, at: Any = out === "bottom" ? { top: -far, height: far, left: 0, right: 0 } : out === "top" ? { bottom: -far, height: far, left: 0, right: 0 } : out === "right" ? { left: -far, width: far, top: 0, bottom: 0 } : { right: -far, width: far, top: 0, bottom: 0 }; return <View pointerEvents="box-none" style={{ position: "absolute", zIndex, ...at }}><Shell ref={keep} onLayout={onLayout} style={[{ ...rest, [out]: 0 }, anim]} {...touch} {...a11y(p)}>{content}</Shell></View>; }
  return <Shell ref={keep} onLayout={onLayout} style={anim ? [v, anim] : v} {...touch} {...a11y(p)}>{content}</Shell>;
}
const AnimatedPress = Animated.createAnimatedComponent(Pressable) as unknown as typeof Pressable;
function toggle(q: Any) { const box = q.type === "checkbox"; if (!box && q.checked) { q.onClick?.({ target: q }); return; } const target = { checked: box ? !q.checked : true, value: q.value ?? "on", name: q.name }; q.onChange?.({ target, currentTarget: target, stopPropagation() {}, preventDefault() {} }); if (q.type === "file") q.onClick?.({ target }); }

/** Garis tepi huruf: tulisan yang sama ditaruh mengelilingi aslinya. */
const around = (r: number) => { const n = r > 3 ? 16 : 10; return Array.from({ length: n }, (_, i) => [Math.round(Math.cos((i / n) * 2 * Math.PI) * r * 100) / 100, Math.round(Math.sin((i / n) * 2 * Math.PI) * r * 100) / 100]); };
/** Tulisan yang bersebelahan adalah satu tulisan. */
/** "order-2" dan kawan-kawannya di dalam baris atau tiang. */
function ordered(kids: ReactNode[], scope: Scope) { const at = kids.map((c) => { const cls = String(((inner(c) as Any)?.props?.className) ?? ""); return /(^|[\s:])-?order-/.test(cls) ? +(classStyle(cls, scope.vars, scope.varKey, () => false).css.order ?? 0) : 0; }); return at.some(Boolean) ? kids.map((c, i) => [c, at[i], i] as const).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((x) => x[0]) : kids; }
function joined(kids: ReactNode[]) { const out: ReactNode[] = [], plain = (c: ReactNode) => typeof c === "string" || typeof c === "number"; for (const c of kids) if (plain(c) && plain(out.at(-1))) out[out.length - 1] = `${out.at(-1)}${c}`; else out.push(c); return out; }
/** Isi sebuah blok: tulisan yang berurutan menjadi satu <Text>, sisanya di bawahnya. */
function runs(kids: ReactNode[], child: Scope, say: (c: ReactNode[], key: string) => ReactNode, text: Any): ReactNode[] {
  const out: ReactNode[] = []; let run: ReactNode[] = [];
  const kind = (c: ReactNode): "text" | "inline" | "block" | "unknown" => { c = inner(c); if (typeof c === "string" || typeof c === "number") return "text"; const t = tagOf(c); const cls: string = (c as ReactElement<Any>)?.props?.className ?? ""; if (!t) return /(^|\s)w-full(\s|$)/.test(cls) ? "block" : "unknown"; const d0 = classStyle(cls, child.vars, child.varKey, () => false), view = d0.view, d = d0.css; if (isPos(cls) || (view.position === "absolute" && !/(^|\s)sr-only(\s|$)/.test(cls))) return "block"; if (d.display) return d.display.startsWith("inline") ? "inline" : "block"; const ks = inlineTags.has(t) ? flat((c as ReactElement<Any>).props.children).filter((k) => k != null && typeof k !== "boolean") : []; if (ks.length && ks.every((k) => { const e = inner(k as ReactNode) as Any; return tagOf(e as ReactNode) && isPos(String(e.props.className ?? "")); })) return "block"; return inlineTags.has(t) ? "text" : t === "svg" || t === "img" ? (cls.includes("w-full") ? "block" : "inline") : t === "button" || t === "label" ? "inline" : "block"; };
  const flush = () => { if (!run.length) return; const ks = run.map(kind), i = out.length; if (ks.some((k) => k === "text") && run.some((c) => typeof c !== "string" || c.trim())) out.push(say(run, `r${i}`)); else if (ks.filter((k) => k === "inline").length > 1) out.push(<View key={`r${i}`} style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: text.textAlign === "center" ? "center" : text.textAlign === "right" ? "flex-end" : "flex-start", alignSelf: "stretch" }}><Ctx value={derive(child, "row", () => ({ ...child, parent: "row" }))}>{run}</Ctx></View>); else out.push(...run.filter((c) => typeof c !== "string")); run = []; };
  for (const c of kids) { if (kind(c) === "block") { flush(); out.push(c); } else run.push(c); } flush(); return out;
}

// ---- Grid: Android tidak punya CSS grid, jadi disusun dari baris.
type Track = { fr: number; px?: number; pct?: number; auto?: boolean; min?: number; /** Selebar kolom terlebar. */ even?: boolean };
function tracks(s: string | undefined, width: number, gap: number): Track[] {
  if (!s || s === "none") return []; const one = (t: string): Track => { if (/fr$/.test(t)) return { fr: parseFloat(t) }; if (/^(auto|min-content|max-content|fit-content)/.test(t)) return { fr: 0, auto: true }; const m = /^minmax\((.*)\)$/.exec(t); if (m) { const [a, b] = commas(m[1]), max = one(b), min = size(a); return { ...max, min: typeof min === "number" ? min : 0 }; } const x = size(t); return typeof x === "string" ? { fr: 0, pct: parseFloat(x) } : x === undefined ? { fr: 1 } : { fr: 0, px: x as number }; };
  return spaces(s.replace(/\[[^\]]*\]/g, "")).flatMap((t) => { const m = /^repeat\((.*)\)$/.exec(t); if (!m) return [one(t)]; const [n, ...rest] = commas(m[1]), list = spaces(rest.join(", ")).map(one); if (/auto-/.test(n)) { const need = list.reduce((a, l) => a + (l.min || l.px || 100), 0); const k = Math.max(1, Math.floor((width + gap + 0.5) / (need + gap * list.length))); return Array.from({ length: k }, () => list).flat(); } return Array.from({ length: +n }, () => list).flat(); });
}
const cellOf = (scope: Scope, grow: boolean, justify?: string): Scope => derive<Scope>(scope, `sel${grow}|${justify}`, () => ({ ...scope, parent: "block", cell: { grow, justify } }));
/** "grid-template" dengan nama: setiap nama mendapat tempatnya dalam piksel. */
function areasOf(t: string, box: { w: number; h: number }, tall: Record<string, number>, tell: Areas["tell"]): Areas {
  const [left, right = "minmax(0, 1fr)"] = [t.slice(0, t.lastIndexOf('"') + 1) + t.slice(t.lastIndexOf('"') + 1).split(" / ")[0], t.slice(t.lastIndexOf('"') + 1).split(" / ")[1]], rows = [...left.matchAll(/"([^"]*)"\s*([^"]*)/g)].map((m) => ({ names: m[1].split(/\s+/), t: tracks(m[2].trim() || "auto", box.h, 0)[0] })), cols = tracks(right, box.w, 0);
  const share = (ts: Track[], all: number, auto: (i: number) => number) => { const px = ts.map((x, i) => (x.px ?? (x.pct ? (x.pct * all) / 100 : x.auto ? auto(i) : 0))), rest = Math.max(0, all - px.reduce((a, b) => a + b, 0)), fr = ts.reduce((a, x) => a + x.fr, 0) || 1; return ts.map((x, i) => (x.fr ? (rest * x.fr) / fr : px[i])); };
  const ws = share(cols, box.w, () => 0), hs = share(rows.map((r) => r.t), box.h, (i) => Math.max(0, ...rows[i].names.map((n) => tall[n] ?? 0))), at: Areas["at"] = {}; let top = 0;
  rows.forEach((r, j) => { let x = 0; r.names.forEach((n, i) => { if (!at[n]) at[n] = { left: x, top, width: 0, ...(!r.t.auto && { height: hs[j] }) }; at[n].width += ws[i] ?? 0; x += ws[i] ?? 0; }); top += hs[j]; });
  return { key: JSON.stringify(at), at, tell };
}
/** Android memotong kaki huruf ("j", "g") kalau jarak barisnya rapat. Ruang tambahan di bawah menampungnya tanpa menggeser apa pun. */
const tuck = (t: Any) => { const fs = t.fontSize ?? 16, lh = t.lineHeight ?? fs * (t.lineRatio ?? 1.5), gap = Math.ceil(fs * 1.35 - lh); return gap > 0 ? { paddingBottom: gap, marginBottom: -gap } : null; };
/** Daftar yang sangat panjang (misalnya galeri) muncul baris demi baris, supaya jendelanya langsung terbuka. */
const waiting: (() => void)[] = []; let burst = 0, drip: ReturnType<typeof setTimeout> | null = null;
const pour = () => { drip = null; const from = Date.now(); while (waiting.length && Date.now() - from < 8) waiting.shift()!(); if (waiting.length) drip = setTimeout(pour, 40); };
function Later({ at, of, children }: { at: number; of: number; children: ReactNode }) {
  const [on, setOn] = useState(() => { if (!burst) setTimeout(() => { burst = 0; }, 60); burst++; return burst < (of < 5 && !at ? 30 : 14); });
  useEffect(() => { if (on) return; const go = () => setOn(true); waiting.push(go); drip ??= setTimeout(pour, 120); return () => { const i = waiting.indexOf(go); if (i >= 0) waiting.splice(i, 1); }; }, [on]);
  return on ? children : <View style={{ height: 150 }} />;
}
function Grid({ css, v, scope: outer, kids, text }: { css: Record<string, string>; v: Any; scope: Scope; kids: ReactNode[]; text: Any }) {
  // Aturan "semua anak langsung tanpa pembungkus" habis dipakai di sini, tidak berlaku lagi untuk isinya.
  const melt = !!outer.kids && classStyle(outer.kids, outer.vars, outer.varKey, () => false, " > *").view.display === "contents", scope = melt ? derive<Scope>(outer, "melt", () => ({ ...outer, kids: undefined })) : outer;
  const { w } = getEnv(), pad = (typeof v.paddingLeft === "number" ? v.paddingLeft : 0) + (typeof v.paddingRight === "number" ? v.paddingRight : 0), [width, setWidth] = useState(typeof v.width === "number" ? v.width - pad : 0), [autos, setAutos] = useState<Record<number, number>>({}), gap = v.columnGap ?? 0, gapY = v.rowGap ?? 0;
  const align = v.alignItems ?? "stretch", justify = css["justify-items"]?.replace(/^start$/, "flex-start").replace(/^end$/, "flex-end"), flow = /column/.test(css["grid-auto-flow"] ?? "");
  // "display: contents": pembungkusnya dianggap tidak ada, isinya langsung masuk petak.
  const open = (c: ReactNode, top = true): ReactNode[] => { const e = inner(c); if (!tagOf(e)) return [c]; const q = (e as ReactElement<Any>).props, no = () => false, own = classStyle(q.className ?? "", scope.vars, scope.varKey, no).view.display; return own === "contents" || (melt && top) ? flat(q.children).flatMap((k) => open(k, false)).map((x, i) => (isValidElement(x) ? <Fragment key={`${(c as ReactElement).key}${x.key ?? i}`}>{x}</Fragment> : x)) : [c]; };
  const shrunk = (v.position === "absolute" && v.width === undefined && !(v.left !== undefined && v.right !== undefined)) || css.display === "inline-grid" || /fit-content|max-content/.test(css.width ?? "");
  const list = kids.flatMap((k) => open(k)).filter((c) => c !== null && c !== undefined && c !== false && !(typeof c === "string" && !c.trim())).map((raw, i, all) => {
    const c = inner(raw), cls: string = isValidElement(c) ? ((c.props as Any).className ?? "") : "", n = typeof cls === "string" ? classStyle(cls, scope.vars, scope.varKey, () => false) : null, q = isValidElement(c) ? inlineStyle((c.props as Any).style ?? {}, scope.vars, scope.varKey) : null, g = { ...n?.css, ...q?.css, ...(scope.kids && { ...classStyle(scope.kids, scope.vars, scope.varKey, () => false, " > *").css, ...(i === all.length - 1 && classStyle(scope.kids, scope.vars, scope.varKey, () => false, " > *:last-child").css) }) };
    const span = /span (\d+)/.exec(`${g["grid-column"] ?? ""} ${g["grid-column-end"] ?? ""}`), full = /1 \/ -1/.test(g["grid-column"] ?? ""), start = parseInt(g["grid-column-start"] ?? g["grid-column"] ?? ""), rows = /span (\d+)/.exec(g["grid-row"] ?? "");
    return { el: raw, key: i, out: n?.view.position === "absolute", none: n?.view.display === "none" || /(^|\s)sr-only(\s|$)/.test(cls), span: span ? +span[1] : 1, full, start: start > 0 && !/^span/.test(g["grid-column"] ?? "") ? start - 1 : undefined, rows: rows ? +rows[1] : 1, down: parseInt(g["grid-row-start"] ?? "") > 0 ? parseInt(g["grid-row-start"]) - 1 : undefined, order: +(g.order ?? 0), self: n?.css["justify-self"], alignSelf: n?.view.alignSelf };
  }).sort((a, b) => a.order - b.order);
  const cols = tracks(css["grid-template-columns"], width || w - 40, gap).map((t) => (shrunk && t.fr ? { fr: 0, auto: true, even: true } : t)), widest = (at: number) => (cols[at].even ? Math.max(0, ...cols.map((c, i) => (c.even ? autos[i] ?? 0 : 0))) : autos[at] ?? 0), free = list.filter((x) => x.out || x.none), items = list.filter((x) => !x.out && !x.none), wrapText = (c: ReactNode, side?: string) => (typeof c === "string" || typeof c === "number" ? (text.stroke ? <View style={{ alignSelf: (side === "stretch" ? undefined : side) as "center" }}><Ctx value={scope}><Box tag="span" own={{ className: "inline-block", children: c }} /></Ctx></View> : <Text style={[textStyle(text), side && side !== "stretch" && { alignSelf: side as "center" }]}>{c}</Text>) : c);
  const measure = <View key="m" pointerEvents="none" style={{ position: "absolute", left: v.paddingLeft ?? 0, right: v.paddingRight ?? 0, top: 0, height: 0 }} onLayout={(e) => { const x = e.nativeEvent.layout.width; if (Math.abs(x - width) > 0.5) setWidth(x); }} />;
  const context = (justify_?: string, grow = align === "stretch"): Scope => cellOf(scope, grow, justify_);
  const first = items[0]?.key ?? 1e9, looseOf = (after: boolean) => free.filter((x) => (x.key > first) === after).map((x) => <Ctx key={`f${x.key}`} value={justify ? cellOf(scope, false, justify) : scope}>{x.el}</Ctx>), loose = looseOf(false), lastly = looseOf(true);
  if (flow) { const each = size(css["grid-auto-columns"] ?? ""), rows = tracks(css["grid-template-rows"], 0, 0).length || 1; const groups: (typeof items)[] = []; items.forEach((x, i) => { const g = Math.floor(i / rows); (groups[g] ??= []).push(x); }); return <>{loose}<View style={{ flexDirection: "row", columnGap: gap, flexGrow: 1 }}>{groups.map((g, i) => <View key={i} style={{ rowGap: gapY, ...(cols[i]?.px ? { width: cols[i].px } : typeof each === "number" && each ? { width: each } : /fr/.test(css["grid-auto-columns"] ?? "") || !css["grid-auto-columns"] ? { flexGrow: 1, flexShrink: 1, flexBasis: 0 } : {}) }}>{g.map((x) => <Ctx key={x.key} value={context(x.self ?? justify)}>{wrapText(x.el, x.self ?? justify)}</Ctx>)}</View>)}</View>{lastly}</>; }
  // Satu kolom, atau grid yang hanya dipakai untuk menaruh isinya di tengah.
  if (cols.length < 2) return <>{loose}{items.map((x) => <Ctx key={x.key} value={cellOf(scope, items.length === 1 && align === "stretch", x.self ?? justify)}>{wrapText(x.el, x.self ?? justify)}</Ctx>)}{lastly}</>;
  // Petak yang barisnya ditulis sendiri, misalnya tombol di kiri dan kanan layar balapan. Ditaruh seperti di CSS, lalu dibagi menjadi pita dan tiang.
  if (items.some((x) => x.down !== undefined)) {
    type Put = { x: (typeof items)[number]; r: number; c: number; rs: number; cs: number }; const put: Put[] = [], full = new Set<string>(), free2 = (r: number, c: number, rs: number, cs: number) => { for (let i = r; i < r + rs; i++) for (let j = c; j < c + cs; j++) if (full.has(`${i},${j}`)) return false; return true; };
    const set = (x: Put["x"], r: number, c: number) => { const cs = x.full ? cols.length : Math.min(x.span, cols.length - c); put.push({ x, r, c, rs: x.rows, cs }); for (let i = r; i < r + x.rows; i++) for (let j = c; j < c + cs; j++) full.add(`${i},${j}`); };
    for (const x of items) if (x.down !== undefined) { let c = x.start ?? 0; if (x.start === undefined) while (c + x.span < cols.length && !free2(x.down, c, x.rows, x.span)) c++; set(x, x.down, c); }
    let r = 0, c = 0; for (const x of items) if (x.down === undefined) { const cs = x.full ? cols.length : Math.min(x.span, cols.length); if (x.start !== undefined) { if (x.start < c) r++; c = x.start; while (!free2(r, c, x.rows, cs)) r++; } else while (c + cs > cols.length || !free2(r, c, x.rows, cs)) { if (++c + cs > cols.length) { c = 0; r++; } } set(x, r, c); c += cs; }
    const order = new Map(items.map((x, i) => [x, i])); put.sort((a, b) => a.r - b.r || order.get(a.x)! - order.get(b.x)!); const bands: { to: number; list: Put[] }[] = []; for (const q of put) { const b = bands.at(-1); if (b && q.r < b.to) { b.list.push(q); b.to = Math.max(b.to, q.r + q.rs); } else bands.push({ to: q.r + q.rs, list: [q] }); }
    const tall = tracks(css["grid-template-rows"], 0, 0), fills = v.height !== undefined || v.flexGrow || (v.top !== undefined && v.bottom !== undefined);
    return <>{measure}{loose}{bands.map((b, i) => { const piles: { from: number; to: number; list: Put[] }[] = []; for (const q of [...b.list].sort((m, n) => m.c - n.c)) { const last = piles.at(-1); if (last && q.c < last.to) { last.to = Math.max(last.to, q.c + q.cs); last.list.push(q); } else { if ((last?.to ?? 0) < q.c) piles.push({ from: last?.to ?? 0, to: q.c, list: [] }); piles.push({ from: q.c, to: q.c + q.cs, list: [q] }); } } if (piles.at(-1)!.to < cols.length) piles.push({ from: piles.at(-1)!.to, to: cols.length, list: [] });
      return <View key={i} style={{ flexDirection: "row", columnGap: gap, alignItems: align, ...(tall[b.list[0].r]?.fr || (fills && bands.length === 1) ? { flexGrow: 1, flexShrink: 1, minHeight: 0 } : {}) }}>{piles.map((k) => { const ts = cols.slice(k.from, k.to), fr = ts.reduce((m, t) => m + t.fr, 0), fixed = ts.reduce((m, t) => m + (t.px ?? 0), 0) + (ts.length - 1) * gap, list = k.list.sort((m, n) => m.r - n.r || order.get(m.x)! - order.get(n.x)!), under = list.filter((q, j) => !list.slice(0, j).some((o) => o.r === q.r)), over = list.filter((q) => !under.includes(q)), lone = under.length === 1;
        return <View key={k.from} style={[{ rowGap: gapY }, (fr ? { flexGrow: fr, flexShrink: 1, flexBasis: fixed, minWidth: 0 } : fixed ? { width: fixed, flexShrink: 0 } : { flexShrink: 1 }) as never]}>{under.map((q) => <View key={q.x.key} style={{ ...(lone && align === "stretch" && !q.x.alignSelf && { flexGrow: 1 }), ...(lone && q.x.alignSelf === "flex-end" && { marginTop: "auto" as const }), ...(lone && q.x.alignSelf === "center" && { marginVertical: "auto" as const }) }}><Ctx value={context(q.x.self ?? justify, lone && align === "stretch")}>{wrapText(q.x.el, q.x.self ?? justify)}</Ctx></View>)}
          {over.map((q) => <View key={q.x.key} pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, zIndex: 1, justifyContent: q.x.alignSelf === "flex-end" ? "flex-end" : q.x.alignSelf === "center" ? "center" : "flex-start" }}><Ctx value={context(q.x.self ?? justify, false)}>{wrapText(q.x.el, q.x.self ?? justify)}</Ctx></View>)}</View>; })}</View>; })}{lastly}</>;
  }
  // Gambar tinggi di kiri dengan beberapa baris di kanannya.
  if (items[0]?.rows > 1 && items[0].span < cols.length && !items[0].full) { const first = items[0], rest = items.slice(1), left = cols.slice(0, first.span), right = cols.slice(first.span), flex = (ts: Track[]) => (ts.some((t) => t.fr) ? { flexGrow: ts.reduce((a, t) => a + t.fr, 0), flexShrink: 1, flexBasis: 0, minWidth: 0 } : ts.every((t) => t.px !== undefined) ? { width: ts.reduce((a, t) => a + t.px!, 0) } : { flexShrink: 0 });
    return <>{measure}{loose}<View style={{ flexDirection: "row", columnGap: gap, alignItems: align, flexGrow: v.height !== undefined || scope.parent !== "block" ? 1 : 0 }}><View style={flex(left) as never}><Ctx value={context(first.self ?? justify)}>{first.el}</Ctx></View><View style={[flex(right) as never, { rowGap: gapY }]}><Grid css={{ ...css, "grid-template-columns": right.map((t) => (t.fr ? `minmax(0, ${t.fr}fr)` : t.px !== undefined ? `${t.px}px` : "auto")).join(" ") }} v={{ rowGap: gapY, columnGap: gap, alignItems: v.alignItems }} scope={scope} kids={rest.map((x) => x.el)} text={text} /></View></View>{lastly}</>; }
  const rows: { x: (typeof items)[number] | null; at: number; span: number }[][] = [[]]; let at = 0;
  for (const x of items) { const span = x.full ? cols.length : Math.min(x.span, cols.length); if ((x.start !== undefined && x.start < at) || at + span > cols.length) { rows.push([]); at = 0; } if (x.start !== undefined && x.start > at) { rows.at(-1)!.push({ x: null, at, span: x.start - at }); at = x.start; } rows.at(-1)!.push({ x, at, span }); at += span; if (at >= cols.length) { rows.push([]); at = 0; } }
  if (!rows.at(-1)!.length) rows.pop(); const last = rows.at(-1); if (last) { const used = last.reduce((a, c) => a + c.span, 0); if (used < cols.length) last.push({ x: null, at: used, span: cols.length - used }); }
  const stretch = scope.parent !== "block" || v.height !== undefined || v.flexGrow, tall = tracks(css["grid-template-rows"], 0, 0);
  return <>{measure}{loose}{rows.map((r, i) => <Later key={i} at={i} of={rows.length}><View style={{ flexDirection: "row", columnGap: gap, alignItems: align, ...(tall[i]?.px !== undefined ? { height: tall[i].px } : tall[i]?.fr || (stretch && rows.length === 1 && v.height !== undefined) ? { flexGrow: 1, flexShrink: 1, minHeight: 0 } : tall.length || css["align-content"] || css["place-content"] || css["place-items"] || align !== "stretch" ? {} : { flexGrow: 1 }) }}>{r.map(({ x, at, span }) => {
    const ts = cols.slice(at, at + span), fr = ts.reduce((a, t) => a + t.fr, 0), fixed = ts.reduce((a, t) => a + (t.px ?? 0), 0), auto = ts.length === 1 && ts[0].auto, st: Any = fr ? { flexGrow: fr, flexShrink: 1, flexBasis: fixed + (span - 1) * gap, minWidth: 0 } : ts[0].pct ? { width: `${ts[0].pct}%` } : fixed ? { width: fixed + (span - 1) * gap, flexShrink: 0 } : { flexShrink: 1, minWidth: widest(at) };
    return <View key={x?.key ?? `e${at}`} style={{ ...st, ...(x?.alignSelf && { alignSelf: x.alignSelf }) }} onLayout={auto && x && (rows.length > 1 || ts[0].even) ? (e) => { const q = e.nativeEvent.layout.width; if (q > (autos[at] ?? 0) + 0.5) setAutos((a) => (q > (a[at] ?? 0) + 0.5 ? { ...a, [at]: q } : a)); } : undefined}>{x && <Ctx value={context(x.self ?? justify)}>{wrapText(x.el, x.self ?? justify)}</Ctx>}</View>; })}</View></Later>)}{lastly}</>;
}

/** Gambar tanpa ukuran: sebesar aslinya, dibatasi tinggi dan lebar paling besarnya, tanpa menjadi gepeng. */
function Natural({ src, v, keep, alt }: { src: string; v: Any; keep: (x: Any) => void; alt?: string }) {
  const [own, setOwn] = useState<[number, number] | null>(null), source = asset(src);
  useEffect(() => { let off = false; if (typeof source === "number") { const r = Image.resolveAssetSource(source); setOwn([r?.width ?? 1, r?.height ?? 1]); } else if (source) Image.getSize(source.uri, (a, b) => { if (!off && b) setOwn([a, b]); }, () => {}); return () => { off = true; }; }, [src]);
  if (!source || !own) return null; const edge = 2 * (v.borderWidth ?? v.borderTopWidth ?? 0), ratio = own[0] / own[1], tall = Math.min(own[1] + edge, typeof v.maxHeight === "number" ? v.maxHeight : Infinity), wide = (tall - edge) * ratio + edge, { maxHeight: _, ...rest } = v; void _;
  return <View ref={keep as never} style={{ ...rest, overflow: "hidden", width: wide, aspectRatio: wide / tall } as never} {...(alt && { accessible: true, accessibilityRole: "image", accessibilityLabel: alt })}><Image source={source} fadeDuration={0} resizeMode="stretch" style={{ width: "100%", height: "100%" }} /></View>;
}

function Input({ p, v, text, keep }: { p: Any; v: Any; text: Any; keep: (x: Any) => void }) {
  const send = (value: string) => { const target = { value, name: p.name, checked: false }; p.onChange?.({ target, currentTarget: target, preventDefault() {}, stopPropagation() {} }); p.onInput?.({ target, currentTarget: target }); };
  if (p.type === "range") return <Range p={p} v={v} />; if (p.type === "hidden") return null;
  if (p.type === "radio" || p.type === "checkbox") { if (v.opacity === 0) return <Pressable disabled={p.disabled} onPress={() => { ears.tap(); toggle(p); }} accessibilityRole={p.type === "radio" ? "radio" : "checkbox"} accessibilityState={{ checked: !!(p.checked ?? p.defaultChecked) }} accessibilityLabel={p["aria-label"]} style={v} />; const on = !!(p.checked ?? p.defaultChecked), round = p.type === "radio"; return <Pressable disabled={p.disabled} onPress={() => { ears.tap(); toggle(p); }} hitSlop={8} accessibilityRole={round ? "radio" : "checkbox"} accessibilityState={{ checked: on }} accessibilityLabel={p["aria-label"]} style={{ width: v.width ?? 20, height: v.height ?? 20, borderRadius: round ? 99 : 5, borderWidth: 2, borderColor: on ? "#0b5fae" : "#5b7891", backgroundColor: on && !round ? "#0b5fae" : "#fff", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{on && (round ? <View style={{ width: "55%", height: "55%", borderRadius: 99, backgroundColor: "#0b5fae" }} /> : <Text style={{ color: "#fff", fontSize: 13, lineHeight: 15, fontWeight: "900" }}>✓</Text>)}</Pressable>; }
  const { lineHeight: _, ...style } = textStyle(text); void _;
  return <TextInput ref={keep as never} style={[{ padding: 0, paddingVertical: 0 }, v, style] as never} value={p.value === undefined ? undefined : String(p.value)} defaultValue={p.defaultValue} placeholder={p.placeholder} placeholderTextColor="#6d8296" maxLength={p.maxLength} editable={!p.disabled && !p.readOnly} secureTextEntry={p.type === "password"} keyboardType={p.type === "number" || p.inputMode === "numeric" ? "number-pad" : "default"} autoCapitalize="none" autoCorrect={false} onChangeText={send} onBlur={p.onBlur} onFocus={p.onFocus} onSubmitEditing={() => { p.onKeyDown?.({ key: "Enter", preventDefault() {}, stopPropagation() {} }); ears.submit?.(); }} accessibilityLabel={p["aria-label"]} />;
}
function Details({ open: start, children }: { open?: boolean; children: ReactNode[] }) { const [open, setOpen] = useState(!!start), head = children.find((c) => tagOf(inner(c)) === "summary"); return <><Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => { ears.tap(); setOpen(!open); }}>{head}</Pressable>{open && children.filter((c) => c !== head)}</>; }

const hosts: Record<string, ComponentType<any>> = {};
/** Komponen untuk sebuah tag. */
export function host(tag: string): ComponentType<any> {
  return (hosts[tag] ??= Object.assign(memo(svgTags[tag] ? (p: Any) => <SvgHost tag={tag} own={p} /> : tag === "form" ? Form : (p: Any) => <Box tag={tag} own={p} />, sameTag) as unknown as ComponentType<any>, { tag, displayName: tag }));
}
/** Tombol kirim di dalam formulir. */
export const FormCtx = createContext<(() => void) | null>(null);
function Form(p: Any) { const send = useMemo(() => () => p.onSubmit?.({ preventDefault() {}, stopPropagation() {}, currentTarget: null, target: null }), [p.onSubmit]); useLayoutEffect(() => { ears.submit = send; return () => { ears.submit = undefined; }; }, [send]); return <FormCtx value={send}><Box tag="div" own={{ ...p, onSubmit: undefined }} /></FormCtx>; }
