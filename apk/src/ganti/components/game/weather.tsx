// Hujan, salju, daun, dan bunga yang jatuh. Petak gambarnya sama dengan versi web, tetapi digeser oleh Skia di thread layar.
import clsx from "clsx";
import { Canvas, Fill, Group, ImageShader, Skia, type SkImage } from "@shopify/react-native-skia";
import { memo, useMemo } from "react";
import { PixelRatio, StyleSheet } from "react-native";
import { useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from "react-native-reanimated";
import { StillWeather } from "asli:@/components/game/weather";
import type { ClimateId } from "@/game/climate";
import type { DayPart } from "@/game/daytime";
import { drawTree, expand, type Node } from "../../../web/draw";
import { jauh, laju } from "../../../native/laju";
import { getEnv } from "../../../web/engine";

export { StillWeather };
const TILE = 240, how: Record<ClimateId, { tilt: number; secs: number }> = { rain: { tilt: 14, secs: 0.62 }, dry: { tilt: -76, secs: 26 }, autumn: { tilt: 32, secs: 8.5 }, snow: { tilt: 9, secs: 8 }, spring: { tilt: 38, secs: 9.5 } };
const light: Record<ClimateId, string> = {
  rain: "linear-gradient(rgb(38 74 120 / .24), rgb(60 104 150 / .1))",
  dry: "radial-gradient(circle at 12% -8%, rgb(255 246 190 / .95), rgb(255 226 120 / .5) 16%, rgb(255 214 90 / .16) 46%, transparent 72%)",
  autumn: "linear-gradient(200deg, rgb(255 176 84 / .26), rgb(255 150 60 / .06) 60%)",
  snow: "linear-gradient(rgb(206 226 246 / .38), rgb(226 238 250 / .08))",
  spring: "linear-gradient(200deg, rgb(255 214 232 / .3), transparent 60%)",
};
const tiles = new Map<ClimateId, SkImage | null>(), density = Math.min(3, PixelRatio.get());
const seek = (l: Node[]): Node | null => { for (const n of l) { if (n.t === "pattern") return n; const f = seek(n.k); if (f) return f; } return null; };
function tile(c: ClimateId) {
  let i = tiles.get(c); if (i !== undefined) return i; const p = seek(expand(<StillWeather climate={c} box={{ x: 0, y: 0, w: 1, h: 1 }} />)), s = p && Skia.Surface.Make(TILE * density, TILE * density); if (s) { s.getCanvas().scale(density, density); drawTree(s.getCanvas(), p.k, { vb: [TILE, TILE] }); i = s.makeImageSnapshot(); } else i = null; tiles.set(c, i); return i;
}
function Layer({ image, t, scale, slow, climate, shift, wind }: { wind?: boolean; image: SkImage; t: SharedValue<number>; scale: number; slow: number; climate: ClimateId; shift: number }) {
  const { w, h } = getEnv(), k = how[climate], tilt = k.tilt * (climate === "snow" && scale < 1 ? -1 : 1), step = TILE * scale, a = (tilt * Math.PI) / 180, c = Math.cos(a), d = Math.sin(a), move = useDerivedValue(() => { const gone = wind ? jauh.value * 0.7 : 0; return [{ translateX: (shift - gone * c) % step }, { translateY: (((t.value / (k.secs * slow)) % 1) * step + shift + gone * d) % step }, { scale: scale / density }]; });
  return <Group transform={[{ rotate: (tilt * Math.PI) / 180 }]} origin={{ x: w / 2, y: h / 2 }}><Fill><ImageShader image={image} tx="repeat" ty="repeat" transform={move} /></Fill></Group>;
}
export const Weather = memo(function Weather({ climate, race, sky = "day", className }: { sky?: DayPart; climate: ClimateId; race?: boolean; className?: string }) {
  const image = useMemo(() => tile(climate), [climate]), still = useReducedMotion(), t = useSharedValue(0), since = useSharedValue(0);
  useFrameCallback((f) => { "worklet"; since.value += f.timeSincePreviousFrame ?? 16; if (since.value < 30 && !(race && laju.value > 1)) return; t.value += Math.min(0.1, since.value / 1000); since.value = 0; }, !still);
  return <div aria-hidden className={clsx("pointer-events-none absolute inset-0 overflow-hidden", className)} style={race || sky !== "day" ? undefined : { background: light[climate] }}>
    {image && <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">{!race && <Layer image={image} t={t} scale={0.62} slow={1.5} climate={climate} shift={71} />}<Layer image={image} t={t} scale={1} slow={1} climate={climate} shift={0} wind={race} /></Canvas>}</div>;
});
