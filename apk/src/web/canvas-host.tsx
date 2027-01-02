// <canvas> di layar. Gambar 2D ditampilkan oleh Skia, 3D oleh OpenGL ES.
import { Canvas, Image as SkiaImage, type SkImage } from "@shopify/react-native-skia";
import { GLView } from "expo-gl";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PixelRatio, View } from "react-native";
import { Canvas2D } from "./canvas";
import { watchers } from "./dom";
import { inlineStyle } from "./engine";
import { hosts, raws } from "./gl";
import { twin } from "./pohon";

type Any = Record<string, any>;
declare module "./canvas" { interface Canvas2D { onceDrawn?: boolean } }
export function CanvasHost({ p, v, outer }: { p: Any; v: Any; outer: any }) {
  const view = useRef<any>(null), [c] = useState(() => { const x = new Canvas2D(); if (p.width) x.width = +p.width; if (p.height) x.height = +p.height; return x; }), [kind, setKind] = useState<"" | "2d" | "gl">(""), [img, setImg] = useState<SkImage | null>(null), [size, setSize] = useState({ w: 0, h: 0 }), wait = useRef<(() => void)[]>([]), /** Permukaan 3D-nya tidak pernah jadi. */ hold = useRef(false);
  const info = useRef(p), away = useRef(false); info.current = p; away.current = v.display === "none";
  const seat = useCallback((x: any) => { view.current = x; if (!x) return; twin(x, c, info.current); const now: Any = {}; c.style = new Proxy(now, { set: (o, k: string, val) => { if (o[k] !== val) { o[k] = val; try { x.setNativeProps?.({ style: inlineStyle({ [k]: val }, {}, "").view }); } catch {} } return true; }, get: (o, k: string) => (k === "setProperty" ? (a: string, b: string) => { o[a] = b; } : k === "removeProperty" ? () => {} : o[k] ?? "") }); }, [c]);
  useLayoutEffect(() => { if (typeof outer === "function") outer(c); else if (outer) outer.current = c; return () => { if (typeof outer === "function") outer(null); else if (outer && outer.current === c) outer.current = null; }; }, [c]);
  useEffect(() => {
    c.onDraw = () => { c.onceDrawn = true; setKind("2d"); setImg(c.image()); }; c.box = () => { const r = (view.current as any)?.getBoundingClientRect?.(); return r ? { x: r.x, y: r.y, width: r.width, height: r.height } : { x: 0, y: 0, width: c.clientWidth, height: c.clientHeight }; };
    const host = { canvas: c, laid: () => away.current || c.clientWidth > 0 || !!c.onceDrawn || raws.has(c), free: () => !hold.current && !raws.has(c) && !c.onceDrawn && c.clientWidth > 0, ask: () => new Promise<void>((ok) => { wait.current.push(ok); setKind("gl"); setTimeout(() => { if (!raws.has(c)) hold.current = true; ok(); }, 30000); }) }; hosts.add(host); return () => { hosts.delete(host); c.onDraw = undefined; };
  }, [c]);
  // expo-gl mencatat ukuran permukaannya hanya sekali. Kalau kotaknya berubah (foto berganti 3D, HP diputar), gambarnya gepeng dan melorot, jadi ukurannya ditulis ulang di sini.
  const real = useRef({ w: 0, h: 0 }), fit = () => { const gl = raws.get(c), { w, h } = real.current, d = PixelRatio.get(); if (gl && w > 0 && h > 0) { gl.drawingBufferWidth = Math.round(w * d); gl.drawingBufferHeight = Math.round(h * d); } };
  const lay = (e: Any) => { const { width: w, height: h } = e.nativeEvent.layout; real.current = { w, h }; fit(); c.clientWidth = Math.round(w); c.clientHeight = Math.round(h); setSize({ w, h }); watchers.get(c)?.forEach((f) => f()); }, touches: Any = {}, many = useRef(new Set<number>());
  const send = (name: string, type: string) => (e: Any) => { const list = e.nativeEvent.changedTouches ?? [e.nativeEvent]; for (const t of list) p[name]?.({ type, clientX: t.pageX, clientY: t.pageY, pointerId: +t.identifier || 0, pointerType: "touch", button: 0, buttons: type === "pointerup" ? 0 : 1, isPrimary: true, timeStamp: performance.now(), currentTarget: c, target: c, nativeEvent: { offsetX: t.locationX, offsetY: t.locationY }, preventDefault() {}, stopPropagation() {} }); }; void many;
  if (p.onPointerDown || p.onPointerMove || p.onPointerUp || p.onClick) { touches.onStartShouldSetResponder = () => true; touches.onMoveShouldSetResponder = () => true; touches.onResponderTerminationRequest = () => false; touches.onTouchStart = send("onPointerDown", "pointerdown"); touches.onTouchMove = send("onPointerMove", "pointermove"); touches.onTouchEnd = (e: Any) => { send("onPointerUp", "pointerup")(e); if (p.onClick) send("onClick", "click")(e); }; touches.onTouchCancel = send(p.onPointerCancel ? "onPointerCancel" : "onPointerUp", "pointercancel"); }
  if (v.width === undefined && !(v.left !== undefined && v.right !== undefined) && p.width) v.width = +p.width; if (v.height === undefined && !(v.top !== undefined && v.bottom !== undefined)) { if (p.width && p.height) v.aspectRatio ??= +p.width / +p.height; }
  // Android tidak menyiapkan kanvas 3D yang tembus pandang sepenuhnya, jadi yang disembunyikan dibuat hampir tidak terlihat.
  if (v.opacity === 0) v = { ...v, opacity: 0.01 };
  return <View ref={seat} style={v} onLayout={lay} collapsable={false} accessibilityLabel={p["aria-label"]} {...touches}>
    {kind === "gl" ? <GLView style={{ flex: 1 }} pointerEvents="none" onContextCreate={(gl) => { raws.set(c, gl); fit(); wait.current.splice(0).forEach((f) => f()); }} /> : kind === "2d" && img && size.w > 0 ? <Canvas pointerEvents="none" style={{ width: size.w, height: size.h }}><SkiaImage image={img} x={0} y={0} width={size.w} height={size.h} fit={v.objectFit ?? "fill"} /></Canvas> : null}</View>;
}
