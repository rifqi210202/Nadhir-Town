// Gambar besar yang bisa digeser dan dibesarkan, misalnya kota di sekitar garasi. Gambarnya disimpan sebagai garis (SkPicture), lalu ditampilkan sebagai petak-petak setajam layar. Hanya petak yang terlihat yang dibuat, jadi hemat memori dan tidak pernah buram.
import { Canvas, createPicture, Group, Picture, Skia, type SkPicture } from "@shopify/react-native-skia";
import { createContext, memo, use, useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { drawTree, type Node } from "./draw";
import { getEnv } from "./engine";

export type Place = { x: number; y: number; s: number };
/** Letak lembar gambar terhadap bingkainya: digeser x,y lalu dibesarkan s kali. */
export const PlaceCtx = createContext<Place | null>(null);
export const placeOf = (t: unknown): Place | null => { const m = typeof t === "string" && /^translate\(([-\d.e]+)px, ([-\d.e]+)px\) scale\(([\d.e-]+)\)$/.exec(t); return m ? { x: +m[1], y: +m[2], s: +m[3] } : null; };

const SIDE = 384, STEPS = [0.25, 0.35, 0.5, 0.7, 1, 1.4, 2, 2.8, 4], pictures = new Map<string, SkPicture>();
function pictureOf(made: { tree: Node[]; key: string }, box: number[], color: string, root: any) {
  const id = `${made.key}|${color}`; let p = pictures.get(id); if (p) return p;
  p = createPicture((c) => drawTree(c, made.tree, { color, vb: [box[2], box[3]], root }), Skia.XYWHRect(box[0], box[1], box[2], box[3])); pictures.set(id, p); if (pictures.size > 6) pictures.delete(pictures.keys().next().value!); return p;
}
const Tile = memo(function Tile({ picture, x, y, q }: { picture: SkPicture; x: number; y: number; q: number }) {
  return <View style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: [{ scale: 1 / q }] }}><Canvas style={{ position: "absolute", left: 0, top: 0, width: SIDE, height: SIDE }} pointerEvents="none"><Group transform={[{ scale: q }, { translateX: -x }, { translateY: -y }]}><Picture picture={picture} /></Group></Canvas></View>;
});
/** `box` dalam satuan gambar, `at` letak titik 0,0 gambar di dalam lembarnya. */
export function Tiles({ made, box, at, color, root, place }: { made: { tree: Node[]; key: string }; box: number[]; at: number[]; color: string; root: any; place: Place }) {
  const picture = useMemo(() => pictureOf(made, box, color, root), [made.key, color]), q = STEPS.find((k) => k >= place.s * 0.98) ?? 4, env = getEnv(), [old, setOld] = useState(q);
  useEffect(() => { if (old !== q) { const t = setTimeout(() => setOld(q), 500); return () => clearTimeout(t); } }, [q, old]);
  const list = (k: number) => { const step = SIDE / k, more = 70 / place.s, x0 = Math.max(box[0], (-place.x) / place.s - at[0] - more), y0 = Math.max(box[1], (-place.y) / place.s - at[1] - more), x1 = Math.min(box[0] + box[2], (env.w - place.x) / place.s - at[0] + more), y1 = Math.min(box[1] + box[3], (env.h - place.y) / place.s - at[1] + more), out: { x: number; y: number; k: number }[] = [];
    for (let j = Math.floor(y0 / step); j * step < y1; j++) for (let i = Math.floor(x0 / step); i * step < x1; i++) out.push({ x: i * step, y: j * step, k }); return out; };
  return <View pointerEvents="none" style={{ position: "absolute", left: at[0], top: at[1], width: 0, height: 0 }}>{[...(old !== q ? list(old) : []), ...list(q)].map((t) => <Tile key={`${t.k}|${t.x}|${t.y}`} picture={picture} x={t.x} y={t.y} q={t.k} />)}</View>;
}
