// Jalan drag race. Di versi web gambarnya diam dan mobilnya yang bergeser. Di sini kameranya ikut melaju: jalan, penonton, dan kota lewat sesuai kecepatan mobil,
// makin kabur saat makin kencang, dan garis finis datang dari depan. Semuanya dihitung di thread layar, jadi tetap halus walau kode gamenya sibuk.
import { BlendMode, Canvas, FilterMode, Group, Image, ImageShader, MipmapMode, Rect, Skia, TileMode, type SkImage } from "@shopify/react-native-skia";
import { useEffect, useMemo, useState, type RefObject } from "react";
import { StyleSheet, View } from "react-native";
import { useDerivedValue, useFrameCallback, useSharedValue } from "react-native-reanimated";
import { RaceStreet as Still, tone, type RaceTown, type Ride } from "asli:@/components/game/race-street";
import type { ClimateId } from "@/game/climate";
import { arena, jauh, laju } from "../../../native/laju";
import { pictureOf } from "../../../web/dom";

export * from "asli:@/components/game/race-street";
type Props = { town: RaceTown; shift: number; climate: ClimateId; ride?: RefObject<Ride> };
type Set = { back: SkImage; road: SkImage; soft?: SkImage; fast?: SkImage; finish: SkImage; lines: SkImage };

/** Petak jalan yang kabur ke samping, seperti di foto mobil yang melaju. Ujungnya tetap menyambung. */
function smear(i: SkImage, far: number): SkImage {
  const k = 0.5, w = Math.round(i.width() * k), h = Math.round(i.height() * k), s = Skia.Surface.Make(w, h); if (!s) return i; const c = s.getCanvas(), layer = Skia.Paint(); layer.setImageFilter(Skia.ImageFilter.MakeBlur(far * k, 0, TileMode.Clamp, null)); const all = Skia.XYWHRect(0, 0, i.width(), i.height());
  // Setiap salinan dikaburkan lalu dijumlahkan, jadi tepi kiri dan kanannya berisi sambungannya.
  const wide = Skia.Surface.Make(w * 3, h); if (!wide) return i; for (const x of [0, 1, 2]) wide.getCanvas().drawImageRectOptions(i, all, Skia.XYWHRect(x * w, 0, w, h), FilterMode.Linear, MipmapMode.None, Skia.Paint());
  c.drawImage(wide.makeImageSnapshot(), -w, 0, layer); return s.makeImageSnapshot();
}
/** Garis angin tipis di atas aspal. */
function breeze(): SkImage { const s = Skia.Surface.Make(900, 200)!, c = s.getCanvas(), p = Skia.Paint(); p.setBlendMode(BlendMode.SrcOver); for (const [x, y, w, o] of [[40, 18, 190, 0.5], [420, 46, 260, 0.4], [700, 82, 150, 0.55], [180, 104, 230, 0.35], [560, 136, 210, 0.5], [60, 168, 160, 0.45], [380, 188, 240, 0.4]]) { p.setShader(Skia.Shader.MakeLinearGradient({ x, y: 0 }, { x: x + w, y: 0 }, [Skia.Color(`rgba(255,255,255,${o})`), Skia.Color("rgba(255,255,255,0)")], null, TileMode.Clamp)); c.drawRect(Skia.XYWHRect(x, y, w, 2), p); } return s.makeImageSnapshot(); }

const kept = new Map<string, { now?: Set; ears: globalThis.Set<(s: Set) => void> }>(), pause = () => new Promise<void>((ok) => setTimeout(ok, 30));
/** Jalannya langsung tampil. Versi kaburnya menyusul, karena baru dipakai saat mobilnya sudah kencang. */
function load(town: RaceTown, tell: (s: Set) => void): () => void {
  const key = town; let x = kept.get(key); if (!x) {
    const me: { now?: Set; ears: globalThis.Set<(s: Set) => void> } = { ears: new globalThis.Set() }, say = (s: Set) => { me.now = s; me.ears.forEach((f) => f(s)); }; kept.set(key, (x = me)); if (kept.size > 2) kept.delete(kept.keys().next().value!);
    void (async () => { const [a, b, finish] = await Promise.all([`${town}-back`, `${town}-road`, "finish"].map((n) => pictureOf(`/story/${n}.webp`))), base: Set = { back: a, road: b, finish, lines: breeze() }; say(base); await pause(); const soft = smear(base.road, 12); await pause(); const fast = smear(base.road, 46); say({ ...base, soft, fast }); })().catch((e) => { kept.delete(key); console.warn("jalan", String(e)); });
  }
  if (x.now) tell(x.now); x.ears.add(tell); return () => { x!.ears.delete(tell); };
}

export function RaceStreet({ ride, ...p }: Props) { return ride ? <Rolling {...p} ride={ride} /> : <Still {...p} />; }
function Rolling({ town, climate, ride }: Props & { ride: RefObject<Ride> }) {
  const [set, setSet] = useState<Set | null>(null), [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => load(town, setSet), [town]);
  return <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={(e) => { const { width: w, height: h } = e.nativeEvent.layout; setBox({ w, h }); }}>
    {set && box.w > 0 ? <Scene set={set} {...box} ride={ride} /> : <><div className="absolute inset-0 bg-sky" /><div className="absolute inset-x-0 bottom-0 h-[60%] bg-road" /></>}
    {set && <div className="absolute inset-0" style={{ background: climate === "dry" && town.endsWith("-night") ? undefined : tone[climate].wash }} />}</View>;
}

const TALL = (0.6 * 612) / 480, near = { filter: FilterMode.Linear, mipmap: MipmapMode.None } as const;
function Scene({ set, w, h, ride }: { set: Set; w: number; h: number; ride: RefObject<Ride> }) {
  // Satu meter di layar. Mobilnya sekitar empat meter, jadi jalannya lewat secepat yang ditunjukkan speedometer.
  const meter = h * 0.085, want = useSharedValue(0), left = useSharedValue(-1), v = laju, far = jauh;
  useEffect(() => {
    arena.on = true; laju.value = 0; jauh.value = 0; let id = 0, v0 = 0, l0 = -1, at = 0;
    const read = () => { const { v: a, left: b } = ride.current, now = performance.now(); if (a !== v0) want.value = v0 = a; if (b < 0 ? l0 >= 0 : l0 < 0 || Math.abs(l0 - (now - at) - b) > 60) { left.value = l0 = b; at = now; } id = requestAnimationFrame(read); }; read();
    return () => { cancelAnimationFrame(id); arena.on = false; laju.value = 0; jauh.value = 0; };
  }, [ride]);
  useFrameCallback((f) => { "worklet"; const dt = Math.min(0.1, (f.timeSincePreviousFrame ?? 8) / 1000); v.value += (want.value - v.value) * Math.min(1, dt * 12); if (v.value < 0.01 && !want.value) v.value = 0; far.value += v.value * meter * dt; if (left.value > 0) left.value = Math.max(0, left.value - dt * 1000); });
  const top = h * (1 - TALL), k = (h * TALL) / set.road.height(), wide = set.road.width() * k, half = (w - wide) / 2, sky = h * 0.4, kb = Math.max((w * 1.12) / set.back.width(), sky / set.back.height()), by = (sky - set.back.height() * kb) * 0.3, bx = (w * 1.12 - set.back.width() * kb) / 2, twice = set.back.width() * kb * 2;
  const road = useDerivedValue(() => [{ translateX: half - (far.value % wide) }, { translateY: top }, { scale: k }]), blurred = useDerivedValue(() => [{ translateX: half - (far.value % wide) }, { translateY: top }, { scale: k * 2 }]), town = useDerivedValue(() => [{ translateX: bx - ((far.value * 0.07) % twice) }, { translateY: by }, { scale: kb }]);
  const mid = useDerivedValue(() => Math.max(0, Math.min(1, (v.value - 5) / 9))), strong = useDerivedValue(() => Math.max(0, Math.min(0.88, (v.value - 15) / 22))), ready = !!set.soft, sharp = useDerivedValue(() => (ready && v.value >= 14 ? 0 : 1), [ready]);
  const wind = useDerivedValue(() => [{ translateX: -((far.value * 1.5) % 900) }, { translateY: h * 0.44 }, { scaleY: (h * 0.52) / 200 }]), gust = useDerivedValue(() => Math.max(0, Math.min(0.75, (v.value - 14) / 24)));
  // Garis finis datang dari depan dan sampai di tempatnya tepat saat balapannya selesai.
  const fh = h * 0.9, fw = (fh * 210) / 720, gate = useDerivedValue(() => [{ translateX: left.value < 0 ? w * 3 : w - fw + (left.value / 1000) * v.value * meter }]), frame = useMemo(() => Skia.XYWHRect(0, top, w, h - top), [w, h]);
  return <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
    <Rect x={0} y={0} width={w} height={h * 0.45}><ImageShader image={set.back} tx="mirror" ty="clamp" transform={town} sampling={near} /></Rect>
    <Group opacity={sharp}><Rect rect={frame}><ImageShader image={set.road} tx="repeat" ty="clamp" transform={road} sampling={near} /></Rect></Group>
    {set.soft && <Group opacity={mid}><Rect rect={frame}><ImageShader image={set.soft} tx="repeat" ty="clamp" transform={blurred} sampling={near} /></Rect></Group>}
    {set.fast && <Group opacity={strong}><Rect rect={frame}><ImageShader image={set.fast} tx="repeat" ty="clamp" transform={blurred} sampling={near} /></Rect></Group>}
    <Group opacity={gust}><Rect x={0} y={h * 0.44} width={w} height={h * 0.52}><ImageShader image={set.lines} tx="repeat" ty="clamp" transform={wind} sampling={near} /></Rect></Group>
    <Group transform={gate}><Image image={set.finish} x={0} y={h - fh} width={fw} height={fh} fit="fill" /></Group></Canvas>;
}
