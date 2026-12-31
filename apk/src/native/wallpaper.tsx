// Wallpaper bergerak halaman Loading dan Login: mobil sungguhan dari game melaju malam-malam di kota Garasi Gembul. Semuanya digambar Skia di thread layar.
import { BlurMask, Canvas, Circle, Fill, FractalNoise, Group, Image, LinearGradient, Oval, Path, RadialGradient, Rect, Skia, vec, type SkImage } from "@shopify/react-native-skia";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { scheduleOnRN } from "react-native-worklets";
import { PixelRatio, StyleSheet, useWindowDimensions } from "react-native";
import { useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from "react-native-reanimated";
import wheels from "@ui/car-wheels.json";
import { wheelArt } from "@ui/wheel-art";
import { random } from "@game/race";
import { imageOf } from "../web/canvas";
import { carSkia } from "./car-image";
import { farStrip, HIGH, hillStrip, SPAN, townStrip } from "./town";

type Star = { model: string; paint: string; rim?: string; fit?: Record<string, string> };
const cast: Star[] = [{ model: "nissan-skyline-r34", paint: "#1f6fc4" }, { model: "toyota-ae86", paint: "#f4f6f8" }, { model: "ferrari-f40-1987", paint: "#e02616" }, { model: "vw-kombi-1965", paint: "#36a7a0" }, { model: "toyota-supra-1994", paint: "#ff8a1f" }, { model: "mini-cooper-1965", paint: "#d62f2f" }, { model: "toyota-kijang-1992", paint: "#2f7d4f" }, { model: "lamborghini-countach-1985", paint: "#ffd21f" }];
type Actor = { base: SkImage; body: SkImage; wheel: SkImage | null; at: number[] };
export type Set = { far: SkImage; hills: SkImage; town: SkImage };
let set: Set | null = null; const actors: Actor[] = []; const ears = new globalThis.Set<() => void>();
async function actor(s: Star): Promise<Actor> { const look = s as never, [base, body, art] = [await carSkia({ look, view: "side" }), await carSkia({ look, view: "side", body: true }), await wheelArt(s.model)]; return { base, body, wheel: art && imageOf(art.sharp), at: (wheels as any)[s.model].side }; }
/** Menyiapkan latar dan mobil pertama. */
export async function prepareScene(step: (n: number) => void) {
  const k = Math.min(1.6, PixelRatio.get() * 0.7), rest = () => new Promise((ok) => setTimeout(ok, 16)); if (!set) { const far = farStrip(k); step(1); await rest(); const hills = hillStrip(k); step(2); await rest(); set = { far, hills, town: townStrip(k) }; } step(3); await rest(); if (!actors.length) actors.push(await actor(cast[0])); step(4); ears.forEach((f) => f());
}
let more = false;
/** Mobil lainnya, disiapkan pelan-pelan setelah halaman Login terbuka. */
export function moreCars() {
  if (more) return; more = true; void (async () => { for (const s of cast.slice(actors.length)) { await new Promise((ok) => setTimeout(ok, 1500)); try { actors.push(await actor(s)); ears.forEach((f) => f()); } catch (e) { console.warn(e); } } })();
}

const TURN = 9, CAR = 210;
/** Letak pita dengan sambungan yang tidak terlihat. */
function Strip({ image, t, speed, bottom, k, wide }: { image: SkImage; t: SharedValue<number>; speed: number; bottom: number; k: number; wide: number }) {
  const w = SPAN * k, h = HIGH * k, move = useDerivedValue(() => [{ translateX: -((t.value * speed) % w) }]), n = Math.ceil(wide / w) + 1; return <Group transform={move}>{Array.from({ length: n }, (_, i) => <Image key={i} image={image} x={i * w} y={bottom - h} width={w + 0.6} height={h} fit="fill" />)}</Group>;
}
function Wheel({ image, x, y, m, wide, t }: { image: SkImage; x: number; y: number; m: number[]; wide: number; t: SharedValue<number> }) {
  const turn = useDerivedValue(() => [{ rotate: (t.value * 13) % (2 * Math.PI) }]); return <Group matrix={Skia.Matrix([m[0], m[2], x, m[1], m[3], y, 0, 0, 1])}><Group transform={turn}><Image image={image} x={-wide / 2} y={-wide / 2} width={wide} height={wide} /></Group></Group>;
}
function Car({ a, t, wide, x, y, flip, lights = true }: { a: Actor; t: SharedValue<number>; wide: number; x: SharedValue<number>; y: number; flip?: boolean; lights?: boolean }) {
  const k = wide / 640, [rx, ry, fx, fy, ax, ay, bx, by] = a.at, R = Math.hypot(ax, ay), m = [ax, ay, bx, by].map((v) => v / R), W = 0.82 * (640 / 3.3), place = useDerivedValue(() => [{ translateX: x.value }, { translateY: y }, { scaleX: flip ? -k : k }, { scaleY: k }]), bob = useDerivedValue(() => [{ translateY: Math.sin(t.value * 9) * 1.6 + Math.sin(t.value * 23) * 0.8 }]);
  const beam = useMemo(() => Skia.Path.MakeFromSVGString("M560 300L1240 250L1240 470L560 340Z")!, []);
  return <Group transform={place}><Group transform={[{ translateX: -320 }, { translateY: -430 }]}>
    <Oval x={70} y={398} width={500} height={56} color="rgba(6,8,34,.55)"><BlurMask blur={14} style="normal" /></Oval><Image image={a.base} x={0} y={0} width={640} height={560} />{a.wheel && <><Wheel image={a.wheel} x={rx} y={ry} m={m} wide={W} t={t} /><Wheel image={a.wheel} x={fx} y={fy} m={m} wide={W} t={t} /></>}<Group transform={bob}><Image image={a.body} x={0} y={0} width={640} height={560} /></Group>
    {lights && <><Path path={beam} blendMode="plus"><LinearGradient start={vec(560, 0)} end={vec(1240, 0)} colors={["rgba(255,236,170,.55)", "rgba(255,236,170,0)"]} /><BlurMask blur={12} style="normal" /></Path><Circle cx={560} cy={318} r={22} color="rgba(255,244,200,.85)"><BlurMask blur={14} style="normal" /></Circle><Circle cx={66} cy={312} r={20} color="rgba(255,60,50,.8)"><BlurMask blur={16} style="normal" /></Circle></>}
  </Group></Group>;
}
const sky = random(77), starList = Array.from({ length: 70 }, () => ({ x: sky(), y: sky() ** 1.4, r: 0.5 + sky() * 1.2, s: sky() * 6, v: 0.6 + sky() * 1.8 })), dust = Array.from({ length: 16 }, () => ({ x: sky(), y: sky(), s: 8 + sky() * 18, r: 1.2 + sky() * 2.2, p: sky() * 6 }));
/** Bintang berkelip per kelompok, supaya ringan. */
function Twinkle({ g, t, w, h }: { g: number; t: SharedValue<number>; w: number; h: number }) { const o = useDerivedValue(() => 0.4 + 0.6 * Math.abs(Math.sin(t.value * (0.5 + g * 0.17) + g * 1.3))), path = useMemo(() => { const b = Skia.PathBuilder.Make(); starList.forEach((d, i) => { if (i % 6 === g) b.addCircle(d.x * w, d.y * h, d.r); }); return b.build(); }, [w, h]); return <Path path={path} color="#fff" opacity={o} />; }
function Firefly({ d, t, w, h }: { d: (typeof dust)[number]; t: SharedValue<number>; w: number; h: number }) { const at = useDerivedValue(() => [{ translateX: w - ((t.value * d.s * 2.2 + d.x * (w + 60)) % (w + 60)) + 30 }, { translateY: d.y * h + Math.sin(t.value * 1.3 + d.p) * 14 }]); return <Group transform={at}><Circle cx={0} cy={0} r={d.r} color="rgba(255,226,138,.62)"><BlurMask blur={2.4} style="solid" /></Circle></Group>; }
function Shooting({ t, w, h }: { t: SharedValue<number>; w: number; h: number }) { const at = useDerivedValue(() => { const q = (t.value % 7.3) / 0.9, x = w * (0.9 - q * 0.6), y = h * (0.06 + q * 0.32); return [{ translateX: q < 1 ? x : -999 }, { translateY: y }, { rotate: -0.62 }]; }), o = useDerivedValue(() => { const q = (t.value % 7.3) / 0.9; return q < 1 ? Math.sin(q * Math.PI) : 0; }); return <Group transform={at} opacity={o}><Rect x={0} y={-0.9} width={90} height={1.8}><LinearGradient start={vec(0, 0)} end={vec(90, 0)} colors={["#fff", "rgba(255,255,255,0)"]} /></Rect></Group>; }
function Lamp({ i, n, t, w, y, s }: { i: number; n: number; t: SharedValue<number>; w: number; y: number; s: number }) { const span = w + 260, at = useDerivedValue(() => [{ translateX: span - ((t.value * 235 * s + (i * span) / n) % span) - 130 }, { translateY: y }, { scale: s }]); return <Group transform={at}><Rect x={-3} y={-172} width={6} height={172} color="#1c2550" /><Rect x={-3} y={-174} width={44} height={5} color="#1c2550" /><Circle cx={38} cy={-164} r={30} color="rgba(255,214,120,.55)"><BlurMask blur={18} style="normal" /></Circle><Path path="M38 -164L-30 0L112 0Z"><LinearGradient start={vec(0, -164)} end={vec(0, 0)} colors={["rgba(255,222,140,.34)", "rgba(255,222,140,0)"]} /></Path><Rect x={26} y={-169} width={24} height={7} color="#fff3c4" /></Group>; }
function Dash({ i, n, t, w, y, s }: { i: number; n: number; t: SharedValue<number>; w: number; y: number; s: number }) { const span = w + 120, x = useDerivedValue(() => span - ((t.value * 330 * s + (i * span) / n) % span) - 90); return <Rect x={x} y={y} width={52 * s} height={5 * s} color="rgba(255,236,190,.85)" />; }

/** `ground`: letak jalan dari atas, 0 sampai 1. `lane`: tempat mobil utama dari kiri. */
export const Wallpaper = memo(function Wallpaper({ ground, lane = 0.5, size = 1 }: { ground: number; lane?: number; size?: number }) {
  const [turn, setTurn] = useState(0), next = useCallback(() => setTurn((n) => n + 1), []), { width: w, height: h } = useWindowDimensions(), [, again] = useState(0), still = useReducedMotion(), t = useSharedValue(still ? 3 : 0), now = useSharedValue(0), y = h * ground, s = Math.min(1.25, Math.max(0.8, h / 760)) * size, k = Math.max(0.78, Math.min(1.1, h / 640)) * size * 0.92;
  const rest = useSharedValue(0), slow = useSharedValue(0), held = useSharedValue(0);
  // Kalau HP-nya kewalahan, animasinya mengalah supaya pemuatan dan ketikan tetap lancar.
  useFrameCallback((f) => { "worklet"; const ms = f.timeSincePreviousFrame ?? 16; held.value += ms; if (rest.value > 0) { rest.value -= ms; return; } slow.value = slow.value * 0.8 + ms * 0.2; if (slow.value > 60) rest.value = Math.min(900, slow.value * 3); t.value += Math.min(0.25, held.value / 1000); held.value = 0; if (t.value - now.value >= TURN) { now.value = t.value; scheduleOnRN(next); } }, !still);
  useEffect(() => { const f = () => again((n) => n + 1); ears.add(f); return () => { ears.delete(f); }; }, []);
  
  const hero = actors.length ? actors[turn % actors.length] : null, other = actors.length > 1 ? actors[(turn + 1) % actors.length] : null, wide = CAR * 1.32 * s, home = w * lane;
  // Masuk dari kiri, berjalan bersama kamera, lalu tancap gas ke kanan.
  const x = useDerivedValue(() => { const q = t.value - now.value, len = 9, into = Math.min(1, q / 1.5), out = Math.max(0, (q - len + 1.1) / 1.1); return -wide * 0.7 + (home + wide * 0.7) * (1 - (1 - into) ** 3) + (w + wide) * out ** 2.4 + Math.sin(q * 1.1) * 7; }), ox = useDerivedValue(() => { const q = ((t.value - now.value) % 9) - 3; return w + wide - q * (w + wide * 2) * 0.42; });
  const pulse = useDerivedValue(() => 0.75 + 0.25 * Math.sin(t.value * 2.2)), sunY = y - 96 * s, roadH = h - y;
  return <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
    <Fill><LinearGradient start={vec(0, 0)} end={vec(0, y)} positions={[0, 0.38, 0.68, 0.88, 1]} colors={["#0a1c4e", "#2a2a80", "#8a3d8f", "#f0705a", "#ffb765"]} /></Fill>
    {[0, 1, 2, 3, 4, 5].map((g) => <Twinkle key={g} g={g} t={t} w={w} h={y * 0.55} />)}<Shooting t={t} w={w} h={y} />
    <Group opacity={pulse}><Circle cx={w * 0.68} cy={sunY} r={150 * s}><RadialGradient c={vec(w * 0.68, sunY)} r={150 * s} colors={["rgba(255,214,120,.75)", "rgba(255,150,90,0)"]} /></Circle></Group><Circle cx={w * 0.68} cy={sunY} r={56 * s}><LinearGradient start={vec(0, sunY - 56 * s)} end={vec(0, sunY + 56 * s)} colors={["#fff0a8", "#ff8f5a"]} /></Circle>
    <Group opacity={0.2} blendMode="screen"><Rect x={0} y={0} width={w} height={y}><FractalNoise freqX={0.006} freqY={0.022} octaves={3} seed={4} /></Rect></Group>
    {set && <><Strip image={set.far} t={t} speed={9} bottom={y - 14} k={k * 0.95} wide={w} /><Strip image={set.hills} t={t} speed={22} bottom={y + 2} k={k * 0.8} wide={w} /><Strip image={set.town} t={t} speed={64} bottom={y + 2} k={k} wide={w} /></>}
    <Rect x={0} y={y} width={w} height={roadH}><LinearGradient start={vec(0, y)} end={vec(0, h)} colors={["#3a3f6e", "#1b2150", "#0b1236"]} /></Rect><Rect x={0} y={y} width={w} height={3} color="#e8c98a" />
    <Rect x={0} y={y + 3} width={w} height={60 * s}><LinearGradient start={vec(0, y)} end={vec(0, y + 60 * s)} colors={["rgba(255,170,90,.32)", "rgba(255,170,90,0)"]} /></Rect>
    {[0, 1].map((i) => <Lamp key={i} i={i} n={2} t={t} w={w} y={y + 4} s={s} />)}
    {other && <Car a={other} t={t} wide={wide * 0.74} x={ox} y={y + 26 * s} flip />}
    {Array.from({ length: 7 }, (_, i) => <Dash key={i} i={i} n={7} t={t} w={w} y={y + 46 * s} s={s} />)}
    {hero && <Car key={turn} a={hero} t={t} wide={wide} x={x} y={y + 74 * s} />}
    {dust.map((d, i) => <Firefly key={i} d={d} t={t} w={w} h={h} />)}
    <Fill><LinearGradient start={vec(0, h * 0.72)} end={vec(0, h)} colors={["rgba(5,10,38,0)", "rgba(5,10,38,.62)"]} /></Fill>
  </Canvas>;
});
