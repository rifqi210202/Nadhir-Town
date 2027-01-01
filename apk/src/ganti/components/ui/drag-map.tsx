// Pengganti DragMap: peta yang digeser ke segala arah, dengan lontaran jari dan cubitan, berjalan di utas tampilan Android.
import clsx from "clsx";
import { Home, Minus, Plus } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { cancelAnimation, runOnJS, useAnimatedStyle, useSharedValue, withDecay, withTiming } from "react-native-reanimated";
import { useLang } from "@/game/i18n";

const STEPS = [[0, 0, 28], [78, 112, 78], [112, 160, 112]] as const;
type Spot = { x: number; y: number };
export function DragMap({ ratio, home, start, className, children }: { ratio: number; home: Spot; start?: Spot; className?: string; children: ReactNode }) {
  const { t } = useLang(), [step, setStep] = useState(1), [box, setBox] = useState({ w: 0, h: 0 }), aim = useRef(start ?? home), x = useSharedValue(0), y = useSharedValue(0), sx = useSharedValue(0), sy = useSharedValue(0);
  const kind = matchMedia("(orientation: landscape) and (max-height: 30rem)").matches ? 2 : matchMedia("(min-width: 48rem)").matches ? 1 : 0, { w, h } = box;
  const wide = Math.max(Math.min(w, ratio * (h - 40)), STEPS[step][kind] * 16), high = wide / ratio, W = Math.max(w, wide), H = Math.max(h, high + 40), left = (W - wide) / 2, top = 40 + (H - 40 - high) / 2;
  const at = (to: Spot) => ({ x: Math.min(0, Math.max(w - W, w / 2 - left - to.x * wide)), y: Math.min(0, Math.max(h - H, h / 2 - top - to.y * high)) });
  const show = (to: Spot, smooth = false) => { const p = at(to); if (smooth) { x.value = withTiming(p.x, { duration: 350 }); y.value = withTiming(p.y, { duration: 350 }); } else { cancelAnimation(x); cancelAnimation(y); x.value = p.x; y.value = p.y; } };
  const zoom = (to: number) => { const n = Math.max(0, Math.min(STEPS.length - 1, to)); if (n === step) return; if (step) aim.current = { x: (w / 2 - left - x.value) / wide, y: (h / 2 - top - y.value) / high }; setStep(n); }, pinched = (k: number) => zoom(step + (k > 1.15 ? 1 : k < 0.87 ? -1 : 0));
  useLayoutEffect(() => { if (w) show(aim.current); }, [step, w, h]);
  const minX = w - W, minY = h - H;
  const pan = Gesture.Pan().minDistance(5).maxPointers(1).onBegin(() => { cancelAnimation(x); cancelAnimation(y); }).onStart(() => { sx.value = x.value; sy.value = y.value; })
    .onUpdate((e) => { x.value = Math.min(0, Math.max(minX, sx.value + e.translationX)); y.value = Math.min(0, Math.max(minY, sy.value + e.translationY)); })
    .onEnd((e) => { x.value = withDecay({ velocity: e.velocityX, clamp: [minX, 0] }); y.value = withDecay({ velocity: e.velocityY, clamp: [minY, 0] }); });
  const pinch = Gesture.Pinch().onEnd((e) => { runOnJS(pinched)(e.scale); }), moving = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }] }));
  const tool = "grid size-11 place-items-center rounded-pill border-3 border-surface bg-accent text-on-accent shadow-pop transition hover:brightness-110 disabled:opacity-45 short:size-10";
  return (
    <div className="relative">
      <div data-testid="map-view" data-step={step} role="group" aria-label={t("Peta kota, bisa digeser", "Map of the town, drag to move it")} className={clsx("relative overflow-hidden rounded-md border-3 border-hud bg-[#d3e9f3]", className)}>
        <View style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }} onLayout={(e) => { const l = e.nativeEvent.layout; setBox((b) => (Math.abs(b.w - l.width) < 1 && Math.abs(b.h - l.height) < 1 ? b : { w: l.width, h: l.height })); }}>
          <GestureHandlerRootView style={{ flex: 1 }}><GestureDetector gesture={Gesture.Simultaneous(pan, pinch)}><View style={{ flex: 1 }} collapsable={false}>
            {w > 0 && <Animated.View style={[{ position: "absolute", left: 0, top: 0, width: W, height: H }, moving]}><div data-testid="town" className="absolute" style={{ left, top, width: wide, height: high }}>{children}</div></Animated.View>}
          </View></GestureDetector></GestureHandlerRootView>
        </View>
      </div>
      <div className="absolute right-2 bottom-2 z-30 flex gap-1.5">
        <button type="button" className={tool} onClick={() => { if (step) show(home, true); else { aim.current = home; setStep(1); } }} aria-label={t("Ke garasimu di peta", "To your garage on the map")}><Home aria-hidden className="size-5" strokeWidth={2.75} /></button>
        <button type="button" className={tool} disabled={!step} onClick={() => zoom(step - 1)} aria-label={t("Perkecil peta", "Zoom out")}><Minus aria-hidden className="size-6" strokeWidth={3} /></button>
        <button type="button" className={tool} disabled={step === STEPS.length - 1} onClick={() => zoom(step + 1)} aria-label={t("Perbesar peta", "Zoom in")}><Plus aria-hidden className="size-6" strokeWidth={3} /></button>
      </div>
    </div>
  );
}
