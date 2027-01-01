// Pengganti CarSprite: susunan lapisannya sama, tetapi menjadi satu gambar Android.
import clsx from "clsx";
import { useCallback, useEffect, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Image, PixelRatio, View } from "react-native";
import Animated, { useAnimatedStyle, useFrameCallback, useSharedValue } from "react-native-reanimated";
import { carLayers, carPart, H, isShot, W, type CarLayer, type CarLook, type CarView } from "@/components/ui/car-layers";
import { EV_STOCK, rimSheets, tireSheets } from "@/components/ui/car-look";
import type { Roll } from "@/components/ui/wheel-art";
import { join, Wheels } from "./wheels";
import { EvPicture } from "./ev-picture";
import { isEv } from "@/game/ev";
import { carPicture, readyCar, sizes, want, type Shot } from "../../../native/car-image";
import { arena } from "../../../native/laju";
import { asset } from "../../../web/assets";

export type { CarFit, CarView } from "@/components/ui/car-layers";
type Props = CarLook & { view?: CarView; flip?: boolean; label?: string; className?: string; style?: CSSProperties; small?: boolean; dirt?: number; roll?: RefObject<Roll> };
const full = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" } as const;
const added = (id?: string) => id && id !== "standard", px = Math.min(3, PixelRatio.get());

/** Satu gambar jadi. Selama yang baru dibuat, yang lama tetap terlihat. */
function Picture({ shot, wide, onShown }: { shot: Shot; wide: number; onShown?: () => void }) {
  const size = sizes.find((s) => s >= wide * px * 0.92) ?? sizes.at(-1)!, now = readyCar(shot, size), key = JSON.stringify(shot) + size, [got, setGot] = useState<{ key: string; model: string; uri: string } | null>(null);
  useEffect(() => { if (now) { setGot({ key, model: shot.look.model, uri: now }); return; } let off = false; const done = want(shot, size); carPicture(shot, size).then((uri) => { if (!off) setGot({ key, model: shot.look.model, uri }); }, () => {}); return () => { off = true; done(); }; }, [key]);
  const uri = now ?? (got?.model === shot.look.model ? got.uri : undefined); return uri ? <Image source={{ uri }} onLoad={onShown} fadeDuration={0} resizeMode="stretch" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }} /> : null;
}
export function CarSprite({ model, paint, rim, fit, view = "show", flip, label, className, style, small, dirt, roll }: Props) {
  const [wide, setWide] = useState(0), [apart, setApart] = useState(""), split = roll && !isShot(model) && !dirt, look = { model, paint, rim, fit }, shot: Shot = { look, view, flip, dirt, small };
  return <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={clsx("relative aspect-[640/560] w-full", flip && "-scale-x-100", className)} style={style}>
    <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }} onLayout={(e) => setWide(e.nativeEvent.layout.width)}>{wide > 0 && (isShot(model) && !dirt ? (roll ? <Sway roll={roll} wide={wide} soft={0.45}><EvPicture look={look} view={view} flip={flip} wide={wide} /></Sway> : <EvPicture look={look} view={view} flip={flip} wide={wide} />) : !(split && apart === model) && <Picture shot={shot} wide={wide} />)}{wide > 0 && split && <Rolling look={look} view={view} roll={roll} wide={wide} onReady={() => setApart(model)} />}</View></div>;
}
/** Roda yang berputar, dengan badan mobil di atasnya. Badannya digambar terpisah, supaya bisa mengangguk saat digas dan bergetar di jalan sementara rodanya tetap menapak. */
function Rolling({ look, view, roll, wide, onReady }: { look: CarLook; view: CarView; roll: RefObject<Roll>; wide: number; onReady: () => void }) {
  const { body, over, lift } = carLayers(look, view), [low, setLow] = useState(false), [top, setTop] = useState(false), lowShown = useCallback(() => setLow(true), []), topShown = useCallback(() => setTop(true), []), all = low && top; useEffect(() => { if (all) onReady(); }, [all]);
  // Rodanya baru terlihat bersama badannya, supaya tidak pernah ada roda tanpa mobil.
  return <><View style={{ ...full, opacity: all ? 1 : 0 }}><Picture onShown={lowShown} shot={{ look, view, ground: true }} wide={wide} /><Wheels look={look} view={view} roll={roll} /></View><Sway roll={roll} wide={wide}><Picture onShown={topShown} shot={{ look, view, body: true }} wide={wide} key={`${body.length}${over.length}${lift}`} /></Sway></>;
}
/** Gerakan badan mobil di atas suspensinya: naik depannya saat ditarik, turun saat melambat, lalu mengayun sebentar. Hanya di drag race. */
function Sway({ roll, wide, soft = 1, children }: { roll: RefObject<Roll>; wide: number; /** 1 kalau rodanya digambar terpisah. */ soft?: number; children: ReactNode }) {
  const v = useSharedValue(0), slip = useSharedValue(0), on = useSharedValue(false), smooth = useSharedValue(0), pull = useSharedValue(0), lean = useSharedValue(0), turn = useSharedValue(0), far = useSharedValue(Math.random() * 40), clock = useSharedValue(0);
  useEffect(() => join(() => { const r = roll.current; if (arena.on !== on.value) on.value = arena.on; if (r.v !== v.value) v.value = r.v; if (r.slip !== slip.value) slip.value = r.slip; }), [roll]);
  useFrameCallback((f) => {
    "worklet"; if (!on.value) return; const dt = Math.min(0.033, (f.timeSincePreviousFrame ?? 8) / 1000), old = smooth.value; clock.value += dt; far.value += v.value * dt;
    smooth.value = old + (v.value - old) * Math.min(1, dt * 14); pull.value += ((smooth.value - old) / dt - pull.value) * Math.min(1, dt * 12);
    const want = Math.max(-2, Math.min(2.4, pull.value * 0.2)) + (slip.value > v.value + 1 ? 0.9 : 0); turn.value += ((want - lean.value) * 190 - turn.value * 8) * dt; lean.value = Math.max(-3, Math.min(3.4, lean.value + turn.value * dt));
  });
  const move = useAnimatedStyle(() => { const s = far.value, go = Math.min(1, v.value / 14), bump = (Math.sin(s * 1.9) * 0.6 + Math.sin(s * 0.71 + 1) * 0.9) * 0.0042 * go + Math.sin(clock.value * 78) * 0.0011 * (1 - go * 0.6), shake = Math.sin(s * 1.13 + 2) * 0.22 * go; const k = on.value ? soft : 0; return { transform: [{ translateY: bump * wide * k }, { rotate: `${-(lean.value + shake) * k}deg` }] }; });
  return <Animated.View style={[full, { transformOrigin: "42% 78%" }, move]}>{children}</Animated.View>;
}

const RIM = 192;
/** Satu roda dari depan. */
export function RimPicture({ rim, tires, model, className }: { rim: string; tires?: string; model: string; className?: string }) {
  if (isEv(model) && !added(tires)) tires = EV_STOCK; const [wide, setWide] = useState(0), own = carPart(model, "standard", 0), one = (sheet: string, all: string[], id: string): Pick<CarLayer, "sheet" | "size" | "from"> => ({ sheet, size: [RIM * all.length, RIM], from: [RIM * all.indexOf(id), 0] });
  const list = [added(rim) ? one("rims", rimSheets, rim) : own ?? one("rims", rimSheets, "dish"), ...(added(tires) ? [one("tires", tireSheets, tires!)] : [])], k = wide / RIM;
  return <div aria-hidden className={className}><View style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "hidden" }} onLayout={(e) => setWide(e.nativeEvent.layout.width)}>{wide > 0 && list.map((x) => <Image key={x.sheet} source={asset(`/cars/${x.sheet}.webp`)} resizeMode="stretch" resizeMethod="scale" fadeDuration={0} style={{ position: "absolute", left: -x.from[0] * k, top: -x.from[1] * k, width: x.size[0] * k, height: x.size[1] * k }} />)}</View></div>;
}
void H; void W;
