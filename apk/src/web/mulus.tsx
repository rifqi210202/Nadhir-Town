// Gerakan yang dikirim layar web pada setiap gambar, misalnya mobil di drag race. Layar balap dihitung ulang sekitar 30 kali sedetik di HP,
// jadi kalau langsung dipakai mobilnya tersendat. Di sini titik-titiknya disambung oleh Android sendiri, mengikuti kecepatan layar (60 sampai 144 kali sedetik).
import { useLayoutEffect, useRef } from "react";
import Animated, { useAnimatedStyle, useFrameCallback, useSharedValue } from "react-native-reanimated";

/** Waktu gambar yang sedang dihitung. Dipakai bersama, dan hanya berjalan selama ada yang bergerak. */
let at = 0, users = 0, id = 0; const beat = () => { at = performance.now(); id = requestAnimationFrame(beat); };
/** Jarak di belakang titik terbaru, supaya selalu ada dua titik untuk disambung. */
const BEHIND = 45;
export const slides = (t: unknown) => typeof t === "string" && /^translateX\((calc\([-\d.e]+ \* \(100cqw - 100%\)\)|-?[\d.e-]+%)\)$/.test(t);
const split = (t: any): [number, number] => { let px = 0, part = 0; for (const o of Array.isArray(t) ? t : []) { const x = o.translateX; if (typeof x === "number") px += x; else if (x !== undefined) part += parseFloat(x) || 0; } return [px, part]; };

export function Mulus({ style, ref, ...p }: Record<string, any>) {
  const { transform, ...rest } = style, [px, part] = split(transform), when = at || performance.now(), first = useRef([when, px, part]).current;
  const dots = useSharedValue<number[][]>([first]), list = useRef<number[][]>([first]), clock = useSharedValue(when), x = useSharedValue(px), share = useSharedValue(part);
  useLayoutEffect(() => { if (!users++) beat(); return () => { if (!--users) { cancelAnimationFrame(id); at = 0; } }; }, []);
  useLayoutEffect(() => { const l = list.current, end = l[l.length - 1]; if (when <= end[0]) { if (end[1] === px && end[2] === part) return; l[l.length - 1] = [end[0], px, part]; } else l.push([when, px, part]); list.current = l.slice(-6); dots.value = list.current; });
  useFrameCallback((f) => {
    "worklet"; const l = dots.value, end = l[l.length - 1], want = end[0] - BEHIND; let now = clock.value + (f.timeSincePreviousFrame ?? 8);
    now = Math.abs(want - now) > 200 ? want : now + (want - now) * 0.04; if (now > end[0]) now = end[0]; clock.value = now;
    let i = l.length - 1; while (i > 0 && l[i - 1][0] > now) i--; const b = l[i], a = l[Math.max(0, i - 1)], k = b[0] > a[0] ? Math.max(0, Math.min(1, (now - a[0]) / (b[0] - a[0]))) : 1;
    x.value = a[1] + (b[1] - a[1]) * k; share.value = a[2] + (b[2] - a[2]) * k;
  });
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateX: `${share.value}%` }] }));
  return <Animated.View ref={ref} {...p} style={[rest, move]} />;
}
