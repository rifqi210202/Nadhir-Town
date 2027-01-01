// Pengganti Wheels: letak dan kecepatan rodanya sama, tetapi putarannya dihitung oleh Android pada setiap gambar di layar.
import { useEffect, useState, type RefObject } from "react";
import { Image, View } from "react-native";
import Animated, { useAnimatedStyle, useFrameCallback, useSharedValue, type SharedValue } from "react-native-reanimated";
import { H, W, type CarLook, type CarView } from "@/components/ui/car-layers";
import places from "@/components/ui/car-wheels.json";
import { wheelArt, type Roll, type WheelArt } from "@/components/ui/wheel-art";

const PER_METER = W / 3.3, CLOSE = 0.82, full = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" } as const;
/** Satu putaran membaca kecepatan semua mobil di layar. */
const all = new Set<() => void>(); let frame = 0; const tick = () => { all.forEach((f) => f()); frame = all.size ? requestAnimationFrame(tick) : 0; };
export const join = (f: () => void) => { all.add(f); if (!frame) frame = requestAnimationFrame(tick); return () => { all.delete(f); }; };
const made = new WeakMap<WheelArt, [string, string]>(), uris = (a: WheelArt) => { let u = made.get(a); if (!u) made.set(a, (u = [a.sharp.toDataURL(), a.smear.toDataURL()])); return u; };

export function Wheels({ look, view, roll }: { look: CarLook; view: CarView; roll: RefObject<Roll> }) {
  const [art, setArt] = useState<[string, string] | null>(null), { model, rim, fit } = look, at = (places as Record<string, Partial<Record<CarView, number[]>>>)[model]?.[view], R = at ? Math.hypot(at[4], at[5]) / PER_METER : 1;
  const rear = useSharedValue(0), front = useSharedValue(0), turnRear = useSharedValue(0), turnFront = useSharedValue(0.4);
  useEffect(() => { let off = false; void wheelArt(model, rim, fit?.tires).then((x) => { if (!off) setArt(x && uris(x)); }); return () => { off = true; }; }, [model, rim, fit?.tires]);
  useEffect(() => { let a = -1, b = -1; return join(() => { const { v, slip } = roll.current, r = Math.max(v, slip) / R, f = v / R; if (Math.abs(r - a) > 0.05 || (!r && a)) rear.value = a = r; if (Math.abs(f - b) > 0.05 || (!f && b)) front.value = b = f; }); }, [R, roll]);
  // Kecepatan yang terlihat dibatasi seperti `seen` di roll.js, supaya roda yang cepat tidak tampak diam atau mundur.
  useFrameCallback((f) => { "worklet"; const dt = Math.min(0.1, (f.timeSincePreviousFrame ?? 8) / 1000), full = 2 * Math.PI; if (rear.value) turnRear.value = (turnRear.value + 17 * Math.tanh(rear.value / 17) * dt) % full; if (front.value) turnFront.value = (turnFront.value + 17 * Math.tanh(front.value / 17) * dt) % full; });
  if (!art || !at) return null;
  const [ax, ay, bx, by] = at.slice(4), long = Math.hypot(ax, ay), wide = CLOSE * PER_METER, m = [ax, ay, bx, by].map((v) => v / long);
  return <View pointerEvents="none" style={full}>{[0, 2].map((k) => (
    <View key={k} style={{ position: "absolute", left: `${((at[k] - wide / 2) / W) * 100}%`, top: `${((at[k + 1] - wide / 2) / H) * 100}%`, width: `${(wide / W) * 100}%`, height: `${(wide / H) * 100}%`, transform: [{ matrix: [m[0], m[1], 0, 0, m[2], m[3], 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }] }}>
      <Wheel art={art} speed={k ? front : rear} turn={k ? turnFront : turnRear} /></View>))}</View>;
}
function Wheel({ art, speed, turn }: { art: [string, string]; speed: SharedValue<number>; turn: SharedValue<number> }) {
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}rad` }] })), smear = useAnimatedStyle(() => ({ opacity: Math.min(0.86, Math.max(0, (Math.abs(speed.value) - 8) / 42)) }));
  return <Animated.View style={[full, spin]}><Image source={{ uri: art[0] }} fadeDuration={0} resizeMode="stretch" style={full} /><Animated.View style={[full, smear]}><Image source={{ uri: art[1] }} fadeDuration={0} resizeMode="stretch" style={full} /></Animated.View></Animated.View>;
}
