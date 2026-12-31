// The buildings of the business town, made of boxes and round parts like the furniture. A plot is 4 by 4 tiles and its back corner is at 0, 0. All of it is ours.
import { memo } from "react";
import type { BizId } from "@/game/biz";
import type { Text } from "@/game/i18n";
import { depthSort, iso, points, RISE, TILE } from "@/game/iso";
import { box, can, Shape, type Part } from "./art";

const dark = "#26333f", rubber = "#3d4852", white = "#ffffff", cream = "#fff3d6", glass = "#bfe6f7", red = "#e8402c", gold = "#ffc823", blue = "#1f6fc4", steel = "#b4c2ce", wood = "#d9974f", leaf = "#3f9a35";
const each = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
/** Walls with a flat roof. */
const house = (x: number, y: number, w: number, d: number, h: number, c: string, roof: string, z = 0): Part[] => [box(x, y, z, w, d, h, c), box(x - 0.08, y - 0.08, z + h, w + 0.16, d + 0.16, 0.14, roof)];
/** Windows in the wall that faces left, and in the one that faces right. */
const left = (x: number, y: number, z: number, n: number, w = 0.45, h = 0.55, c = "#dff3fd", gap = 0.72): Part[] => each(n, (i) => box(x + i * gap, y, z, w, 0.03, h, c));
const right = (x: number, y: number, z: number, n: number, d = 0.45, h = 0.55, c = "#a8d2e8", gap = 0.72): Part[] => each(n, (i) => box(x, y + i * gap, z, 0.03, d, h, c));
const awning = (x: number, y: number, w: number, z: number, a: string, b: string): Part[] => { const n = Math.round(w / 0.35); return each(n, (i) => box(x + (i * w) / n, y, z, w / n, 0.42, 0.12, i % 2 ? b : a)); };
/** A little car, across or along the plot. */
const mini = (x: number, y: number, c: string, along = false, z = 0.03): Part[] => (along ? [box(x + 0.02, y + 0.1, z, 0.42, 0.16, 0.12, dark), box(x + 0.02, y + 0.58, z, 0.42, 0.16, 0.12, dark), box(x, y, z + 0.1, 0.46, 0.86, 0.2, c), box(x + 0.05, y + 0.2, z + 0.3, 0.36, 0.42, 0.17, glass)] : [box(x + 0.1, y + 0.02, z, 0.16, 0.42, 0.12, dark), box(x + 0.58, y + 0.02, z, 0.16, 0.42, 0.12, dark), box(x, y, z + 0.1, 0.86, 0.46, 0.2, c), box(x + 0.2, y + 0.05, z + 0.3, 0.42, 0.36, 0.17, glass)]);
const planter = (x: number, y: number): Part[] => [box(x, y, 0, 0.4, 0.4, 0.2, "#c9693f"), can(x + 0.2, y + 0.2, 0.2, 0.17, 0.26, leaf, 0.7)];
const lamp = (x: number, y: number): Part[] => [can(x, y, 0, 0.05, 1.3, dark), can(x, y, 1.3, 0.13, 0.17, "#fff2b0", 0.7)];
/** What every business gets as it grows: plants, lamps, and at last a golden star. */
const trim = (lv: number): Part[] => [...(lv > 1 ? [...planter(0.12, 3.45), ...planter(3.45, 0.12)] : []), ...(lv > 2 ? [...lamp(0.12, 3.25), ...lamp(3.88, 0.75)] : [])];

type Look = { word: Text; /** Where the sign hangs: on the wall that faces left. */ sign: (lv: number) => { x: number; y: number; z: number; w: number; c: string; ink: string }; parts: (lv: number) => Part[] };
const tall = (lv: number) => (lv > 3 ? 1 : 0);
const looks: Record<BizId, Look> = {
  // A tunnel with brushes, and a second one from level 3.
  wash: { word: ["CUCI", "WASH"], sign: () => ({ x: 0.45, y: 2.75, z: 1.5, w: 1.5, c: "#1f6fc4", ink: white }), parts: (lv) => {
    const lane = (x: number, a: string): Part[] => [box(x, 0.5, 0, 0.16, 2.2, 1.45, a), box(x + 1.34, 0.5, 0, 0.16, 2.2, 1.45, a), box(x + 0.16, 0.5, 0, 1.18, 0.1, 1.45, "#14406f"), box(x - 0.05, 0.45, 1.45, 1.6, 2.3, 0.42, a), can(x + 0.36, 2.3, 0, 0.17, 1.2, red), can(x + 1.14, 2.3, 0, 0.17, 1.2, gold), ...each(4, (i) => can(x + 0.3 + (i % 2) * 0.75, 0.9 + i * 0.45, 1.87, 0.2 + (i % 3) * 0.05, 0.2, i % 2 ? "#dff3fd" : white, 0.7))];
    return [...lane(0.45, "#35a5e0"), ...(lv > 2 ? lane(2.15, "#5bc27a") : [box(2.3, 0.6, 0, 1.2, 1.2, 0.9, "#eaf4fb"), box(2.24, 0.54, 0.9, 1.32, 1.32, 0.12, blue), box(2.6, 1.8, 0, 0.45, 0.03, 0.7, dark)]), ...mini(0.95, 2.9, red, true), ...(lv > 1 ? mini(2.4, 2.75, gold, true) : [])]; } },
  // A stall with a giant bowl on the roof.
  bakso: { word: ["BAKSO", "BAKSO"], sign: (lv) => ({ x: 0.75, y: 2.36, z: 1.3 + tall(lv), w: 2.3, c: red, ink: white }), parts: (lv) => {
    const h = 1.75 + tall(lv), r = 0.72 + lv * 0.06;
    return [...house(0.5, 0.5, 2.8, 1.8, h, "#ffd98a", "#c8431a"), box(0.75, 2.3, 0.45, 1.5, 0.03, 0.6, glass), box(2.5, 2.3, 0, 0.55, 0.03, 1, "#7a4320"), ...awning(0.5, 2.36, 2.8, 1.12, red, white), ...right(3.3, 0.75, 0.6, 2), ...(lv > 3 ? [...right(3.3, 0.75, 1.75, 2)] : []),
      can(1.9, 1.4, h + 0.14, r * 0.55, 0.62, white, 1.8), can(1.9, 1.4, h + 0.76, r * 0.9, 0.06, "#c9762e"), ...([[1.55, 1.3], [2.1, 1.15], [1.95, 1.65]] as const).map(([x, y]) => can(x, y, h + 0.82, 0.23, 0.2, "#a86a45", 0.6)), can(2.4, 1.5, h + 0.82, 0.04, 0.6, wood),
      ...each(lv > 2 ? 3 : lv > 1 ? 2 : 1, (i) => [can(0.9 + i * 1.1, 3.25, 0, 0.05, 0.38, dark), can(0.9 + i * 1.1, 3.25, 0.38, 0.32, 0.06, wood), can(0.9 + i * 1.1, 3.25, 0.44, 0.03, 0.7, dark), can(0.9 + i * 1.1, 3.25, 1.05, 0.5, 0.26, i % 2 ? gold : red, 0.1)]).flat()]; } },
  // Pumps under a big roof, with a little shop behind.
  fuel: { word: ["BENSIN", "FUEL"], sign: () => ({ x: 0.8, y: 3.42, z: 1.62, w: 2, c: red, ink: white }), parts: (lv) => [
    ...house(0.4, 0.3, 3.1, 1.05, 1.3 + tall(lv) * 0.8, "#f4f7fa", red), ...left(0.6, 1.35, 0.35, 3, 0.62, 0.7, glass, 0.85), ...right(3.5, 0.5, 0.5, 1), ...[[0.45, 1.85], [3.3, 1.85], [0.45, 3.2], [3.3, 3.2]].map(([x, y]) => box(x, y, 0, 0.14, 0.14, 1.6, white)),
    box(0.3, 1.7, 1.6, 3.3, 1.7, 0.16, white), box(0.25, 1.65, 1.76, 3.4, 1.8, 0.2, lv > 4 ? gold : red), box(0.9, 2.35, 0, 2, 0.4, 0.08, "#c3ccd4"), ...each(lv > 2 ? 3 : 2, (i) => [box(1 + i * 0.7, 2.42, 0.08, 0.3, 0.24, 0.72, i % 2 ? blue : red), box(1.03 + i * 0.7, 2.66, 0.5, 0.24, 0.02, 0.2, "#dff3fd")]).flat(), ...mini(1.1, 2.9, "#5bc27a"), ...(lv > 1 ? mini(2.4, 1.75, gold) : [])] },
  // Glass front, a blue and yellow band, and boxes of fruit outside.
  mart: { word: ["MART", "MART"], sign: (lv) => ({ x: 0.7, y: 2.64, z: 1.28 + tall(lv), w: 1.8, c: blue, ink: white }), parts: (lv) => { const h = 1.75 + tall(lv); return [
    ...house(0.4, 0.4, 3.1, 2.2, h, white, blue), box(0.55, 2.6, 0.08, 1.15, 0.03, 1, glass), box(2.3, 2.6, 0.08, 1.05, 0.03, 1, glass), box(1.78, 2.6, 0, 0.44, 0.03, 1.05, "#7cc8ee"), box(0.4, 2.6, 1.14, 3.1, 0.05, 0.1, gold), box(3.5, 0.4, 1.14, 0.05, 2.2, 0.1, gold), ...right(3.5, 0.6, 0.35, 2, 0.75, 0.65, "#a8d2e8", 0.95), ...(lv > 3 ? right(3.5, 0.6, 1.6, 2, 0.75, 0.6, "#a8d2e8", 0.95) : []),
    box(0.9, 0.8, h + 0.14, 0.7, 0.7, 0.35, steel), ...(lv > 2 ? [box(2.1, 0.8, h + 0.14, 0.9, 0.9, 0.35, steel), can(2.55, 1.25, h + 0.49, 0.3, 0.06, dark)] : []), ...each(lv > 1 ? 3 : 2, (i) => [box(0.6 + i * 0.5, 2.85, 0, 0.42, 0.36, 0.26, wood), box(0.63 + i * 0.5, 2.88, 0.26, 0.36, 0.3, 0.1, ["#ff8a1f", "#5bc27a", red][i])]).flat(), ...mini(2.5, 3.1, "#8a5bd6")]; } },
  // A tire as big as a car on the roof, and stacks of them outside.
  tire: { word: ["BAN", "TIRES"], sign: (lv) => ({ x: 0.6, y: 2.36, z: 1.36 + tall(lv) * 0.7, w: 1.5, c: "#ff8a1f", ink: white }), parts: (lv) => { const h = 1.85 + tall(lv) * 0.7; return [
    ...house(0.4, 0.4, 3.1, 1.9, h, "#d5dde4", "#ff8a1f"), box(0.65, 2.3, 0, 1.3, 0.03, 1.2, "#7b8894"), ...each(3, (i) => box(0.65, 2.33, 0.25 + i * 0.32, 1.3, 0.02, 0.05, white)), box(2.3, 2.3, 0.4, 0.9, 0.03, 0.75, glass), ...right(3.5, 0.65, 0.5, 2),
    can(1.95, 1.35, h + 0.14, 0.86, 0.34, rubber), can(1.95, 1.35, h + 0.48, 0.5, 0.05, steel), can(1.95, 1.35, h + 0.53, 0.18, 0.06, dark), ...(lv > 2 ? [can(1.95, 1.35, h + 0.53, 0.8, 0.32, rubber), can(1.95, 1.35, h + 0.85, 0.46, 0.05, lv > 4 ? gold : steel), can(1.95, 1.35, h + 0.9, 0.16, 0.05, dark)].slice(0) : []),
    ...each(lv > 1 ? 3 : 2, (i) => each(3 - (i % 2), (k) => [can(0.8 + i * 0.75, 3.05, k * 0.2, 0.3, 0.18, rubber), can(0.8 + i * 0.75, 3.05, k * 0.2 + 0.18, 0.15, 0.02, steel)]).flat()).flat(), ...mini(2.75, 2.8, "#35a5e0", true)]; } },
  // A pink house with a cake for a roof.
  bakery: { word: ["ROTI", "BAKERY"], sign: (lv) => ({ x: 0.6, y: 2.46, z: 1.34 + tall(lv) * 0.9, w: 2, c: "#8a4a2a", ink: cream }), parts: (lv) => { const h = 1.8 + tall(lv) * 0.9, z = h + 0.14; return [
    ...house(0.5, 0.5, 2.9, 1.9, h, "#ffb3c8", "#8a4a2a"), box(0.7, 2.4, 0.4, 1.4, 0.03, 0.62, "#ffe9b0"), box(2.4, 2.4, 0, 0.6, 0.03, 1.02, "#8a4a2a"), ...awning(0.5, 2.46, 2.9, 1.12, "#ff7fa6", white), ...right(3.4, 0.7, 0.55, 2), ...(lv > 3 ? right(3.4, 0.7, 1.7, 2) : []),
    can(1.95, 1.45, z, 0.86, 0.42, "#e8b26a"), can(1.95, 1.45, z + 0.42, 0.9, 0.12, white), ...(lv > 1 ? [can(1.95, 1.45, z + 0.54, 0.6, 0.36, "#ff9fbe"), can(1.95, 1.45, z + 0.9, 0.63, 0.1, white)] : []), can(1.95, 1.45, z + (lv > 1 ? 1 : 0.54), 0.16, 0.24, red, 0.7),
    ...each(lv > 2 ? 2 : 1, (i) => [can(1 + i * 1.5, 3.2, 0, 0.05, 0.4, dark), can(1 + i * 1.5, 3.2, 0.4, 0.33, 0.06, white), can(1 + i * 1.5, 3.2, 0.46, 0.14, 0.12, "#e8b26a", 0.6)]).flat()]; } },
  // A screen at the back and cars in rows in front.
  drive: { word: ["BIOSKOP", "CINEMA"], sign: () => ({ x: 0.55, y: 0.66, z: 2.5, w: 2.9, c: "#5b3fb8", ink: gold }), parts: (lv) => [
    box(0.55, 0.4, 0, 0.18, 0.2, 0.7, dark), box(3.2, 0.4, 0, 0.18, 0.2, 0.7, dark), box(0.3, 0.38, 0.7, 3.4, 0.24, 1.75, dark), box(0.42, 0.62, 0.8, 3.16, 0.03, 1.55, "#fff8e0"), box(0.42, 0.65, 0.8, 3.16, 0.01, 0.4, "#7fc86a"), box(1.2, 0.67, 1.05, 1.5, 0.01, 0.32, red), box(1.55, 0.67, 1.37, 0.75, 0.01, 0.22, glass), can(3.1, 0.68, 1.85, 0.02, 0.02, gold), box(2.85, 0.66, 1.85, 0.36, 0.01, 0.34, gold),
    ...each(lv > 3 ? 3 : 2, (i) => mini(0.45 + i * 1.05, 1.5, [red, "#35a5e0", gold][i], true)).flat(), ...(lv > 1 ? each(lv > 2 ? 3 : 1, (i) => mini(0.45 + i * 1.05, 2.65, ["#5bc27a", white, "#ff7fa6"][i], true)).flat() : []), ...(lv > 4 ? [can(3.75, 0.3, 0, 0.06, 3.4, gold)] : []), box(3.45, 2.5, 0, 0.4, 0.6, 0.8, "#5b3fb8"), box(3.42, 2.45, 0.8, 0.46, 0.7, 0.1, gold)] },
  // A round of asphalt with red and white edges, and a stand that grows.
  kart: { word: ["GOKART", "KARTS"], sign: (lv) => ({ x: 0.5, y: 1.06, z: 1 + (lv > 2 ? 0.5 : 0), w: 2.2, c: dark, ink: gold }), parts: (lv) => [
    box(0.15, 1.2, 0, 3.7, 2.65, 0.05, "#59636e"), box(0.95, 1.95, 0.05, 2.1, 1.15, 0.06, "#7fc86a"), ...each(6, (i) => box(0.95 + i * 0.35, 3.1, 0.05, 0.35, 0.1, 0.08, i % 2 ? white : red)), ...each(4, (i) => box(3.05, 1.95 + i * 0.29, 0.05, 0.1, 0.29, 0.08, i % 2 ? red : white)),
    ...each(lv > 2 ? 3 : 2, (i) => box(0.4, 0.2 + i * 0.28, 0, 2.6, 0.28, (lv > 2 ? 1.25 : 0.9) - i * 0.32, i % 2 ? blue : "#35a5e0")), ...each(lv > 2 ? 9 : 5, (i) => can(0.65 + (i % 5) * 0.5, 0.33 + Math.floor(i / 5) * 0.28, (lv > 2 ? 1.25 : 0.9) - Math.floor(i / 5) * 0.32, 0.09, 0.2, [red, gold, white, "#5bc27a", "#ff7fa6"][i % 5])),
    box(1.75, 3.05, 0.13, 0.08, 0.08, 1.05, white), box(1.75, 3.78, 0.05, 0.08, 0.08, 1.13, white), box(1.72, 3, 1.18, 0.14, 0.9, 0.24, dark), ...each(4, (i) => box(1.86, 3.02 + i * 0.22, 1.2 + (i % 2) * 0.1, 0.01, 0.2, 0.1, white)),
    ...each(Math.min(4, lv + 1), (i) => { const [x, y] = [[2.4, 3.35], [0.5, 3.35], [3.35, 2.3], [0.4, 2]][i]; return [box(x, y, 0.05, 0.42, 0.28, 0.12, [red, gold, "#5bc27a", white][i]), can(x + 0.18, y + 0.14, 0.17, 0.08, 0.14, dark)]; }).flat()] },
  // A tower with a floor more on every level.
  hotel: { word: ["HOTEL", "HOTEL"], sign: (lv) => ({ x: 0.75, y: 2.65, z: 0.92 + (lv + 1) * 0.5, w: 2.2, c: "#a81f1a", ink: gold }), parts: (lv) => { const f = lv + 1, h = 1.1 + f * 0.5; return [
    box(0.55, 0.5, 0, 2.7, 2.1, h, "#fff3d6"), box(0.45, 0.4, h, 2.9, 2.3, 0.16, "#c42838"), ...each(f, (k) => [...left(0.75, 2.6, 1.08 + k * 0.5, 4, 0.36, 0.32, "#dff3fd", 0.63), ...right(3.25, 0.7, 1.08 + k * 0.5, 3, 0.36, 0.32, "#a8d2e8", 0.63), box(0.55, 2.6, 0.99 + k * 0.5, 2.7, 0.04, 0.05, gold)]).flat(),
    box(1.4, 2.6, 0, 1, 0.04, 0.85, "#8a4a2a"), box(1.2, 2.65, 0.88, 1.4, 0.6, 0.12, "#c42838"), box(1.25, 3.12, 0, 0.08, 0.08, 0.88, gold), box(2.47, 3.12, 0, 0.08, 0.08, 0.88, gold), box(1.45, 3.25, 0, 0.9, 0.65, 0.03, "#c42838"),
    ...(lv > 2 ? [box(0.8, 0.75, h + 0.16, 1.5, 1.1, 0.12, white), box(0.9, 0.85, h + 0.28, 1.3, 0.9, 0.02, "#35c3e8"), can(2.75, 1.3, h + 0.16, 0.04, 0.5, dark), can(2.75, 1.3, h + 0.6, 0.38, 0.22, gold, 0.1)] : [box(1.2, 0.9, h + 0.16, 0.9, 0.9, 0.4, steel)]), ...mini(2.75, 3.2, dark)]; } },
  // Steps, white columns, and a glass dome with a car under it.
  museum: { word: ["MUSEUM", "MUSEUM"], sign: () => ({ x: 0.85, y: 2.82, z: 1.94, w: 2.2, c: "#fff3d6", ink: "#8a4a00" }), parts: (lv) => [
    box(0.25, 0.25, 0, 3.4, 3.2, 0.14, "#d8c79c"), box(0.4, 0.4, 0.14, 3.1, 2.8, 0.14, "#efe3c2"), box(0.55, 0.55, 0.28, 2.8, 1.8, 1.6, "#eef3f7"), box(1.6, 2.35, 0.28, 0.7, 0.03, 1.15, "#8a4a2a"), ...right(3.35, 0.75, 0.75, 3, 0.35, 0.8, "#8fc3de", 0.55), ...[0.62, 1.22, 2.5, 3.1].map((x) => can(x, 2.68, 0.28, 0.12, 1.6, white)),
    box(0.45, 0.45, 1.88, 3, 2.4, 0.24, lv > 4 ? gold : "#fff3d6"), box(0.55, 0.55, 2.12, 2.8, 2.2, 0.16, "#1b55a8"), can(1.95, 1.55, 2.28, 0.86, 0.12, white), ...(lv > 1 ? mini(1.52, 1.32, red, false, 2.4) : []), can(1.95, 1.55, lv > 1 ? 2.88 : 2.4, 0.62, 0.3, lv > 2 ? gold : "#7cc8ee", 0.8), can(1.95, 1.55, lv > 1 ? 3.18 : 2.7, 0.5, 0.24, lv > 2 ? gold : "#7cc8ee", 0.55), can(1.95, 1.55, lv > 1 ? 3.42 : 2.94, 0.05, 0.45, dark),
    ...(lv > 3 ? [...mini(0.4, 3.5, gold), ...mini(2.5, 3.5, "#5bc27a")] : [])] },
};

/** Words on a wall that faces left. */
export function Sign({ x, y, z, w, c, ink, word }: ReturnType<Look["sign"]> & { word: string }) {
  const p = iso(x, y, z), h = 14.5, long = w * TILE;
  return <><polygon points={points([x, y, z], [x + w, y, z], [x + w, y, z + h / 39 + 0.1], [x, y, z + h / 39 + 0.1])} fill={c} stroke="#0003" strokeWidth={1} />
    <text transform={`matrix(1 .5 0 1 ${p.x + long / 2} ${p.y - 3.5 + long * 0.25})`} textAnchor="middle" className="wide" fontSize={Math.min(14.5, (long * 1.45) / word.length)} fill={ink}>{word}</text></>;
}
/** The name you gave it, on a board as wide as the house, on two lines when it is long. */
function OwnSign({ x, y, z, w, c, ink, name }: ReturnType<Look["sign"]> & { name: string }) {
  const words = name.toUpperCase().split(" "), cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]), lines = name.length > 9 && cuts.length ? cuts.sort((a, b) => Math.max(a[0].length, a[1].length) - Math.max(b[0].length, b[1].length))[0] : [words.join(" ")];
  const wide = 3.3, from = Math.max(0.3, Math.min(3.75 - wide, x + w / 2 - wide / 2)), long = wide * TILE, size = Math.min(21, (long * 1.5) / Math.max(4, ...lines.map((l) => l.length))), high = (lines.length * size * 1.02 + 7) / RISE, p = iso(from, y + 0.04, z + high);
  return <><polygon points={points([from, y + 0.04, z], [from + wide, y + 0.04, z], [from + wide, y + 0.04, z + high], [from, y + 0.04, z + high])} fill={c} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
    {lines.map((l, i) => <text key={i} transform={`matrix(1 .5 0 1 ${p.x + long / 2} ${p.y + long / 4 + 3 + size * (0.86 + i * 1.02)})`} textAnchor="middle" className="wide" fontSize={size} fill={ink}>{l}</text>)}</>;
}
/** Poles and planks around a house the builders are busy with. */
const scaffold = (h: number): Part[] => [...[0.15, 1.4, 2.65, 3.75].map((x) => box(x, 3.5, 0, 0.07, 0.07, h, wood)), ...[0.15, 1.6, 2.6].map((y) => box(3.75, y, 0, 0.07, 0.07, h, wood)), ...each(Math.floor(h / 0.9), (i) => [box(0.1, 3.42, 0.8 + i * 0.9, 3.75, 0.24, 0.07, "#e8b26a"), box(3.67, 0.1, 0.8 + i * 0.9, 0.24, 3.3, 0.07, "#e8b26a")]).flat()];
const site: Part[] = [box(0.4, 0.4, 0, 3.1, 2.4, 0.16, "#c3ccd4"), box(0.4, 0.4, 0.16, 3.1, 0.16, 0.8, "#d98a5b"), box(0.4, 0.56, 0.16, 0.16, 2.24, 0.5, "#d98a5b"), box(1.2, 1.5, 0.16, 0.7, 0.5, 0.3, "#d98a5b"), box(2.3, 1.2, 0.16, 0.18, 0.18, 1.9, gold), box(1.1, 1.22, 2.06, 2.4, 0.14, 0.14, gold), box(1.25, 1.26, 1.4, 0.04, 0.04, 0.66, dark), box(1.05, 1.1, 1.14, 0.45, 0.36, 0.26, red), can(3, 3.3, 0, 0.17, 0.34, "#ff8a1f", 0.25), can(0.7, 3.3, 0, 0.17, 0.34, "#ff8a1f", 0.25)];

/** One business, finished or with builders around it. Level 0 is a building site. */
export const BizArt = memo(function BizArt({ id, level, busy, lang, name }: { /** The name you gave it. */ name?: string; id: BizId; level: number; /** The builders are here. */ busy?: boolean; lang: "id" | "en" }) {
  if (!level) return <g>{depthSort(site).map((p, i) => <Shape key={i} p={p} />)}</g>;
  const k = looks[id], sign = k.sign(level), star = iso(3.7, 0.25, 3.1);
  return <g>{depthSort([...k.parts(level), ...trim(level)]).map((p, i) => <Shape key={i} p={p} />)}{name ? <OwnSign {...sign} name={name} /> : <Sign {...sign} word={k.word[lang === "id" ? 0 : 1]} />}
    {level > 4 && <g><path d={`M${star.x} ${star.y}V${star.y + 119}`} stroke={dark} strokeWidth={3} /><path transform={`translate(${star.x} ${star.y - 6})`} d="m0-17 5 10.500 11.500 1.600-8.300 8.100 2 11.500L0 9.200l-10.200 5.500 2-11.500-8.300-8.100L-5-6.500Z" fill={gold} stroke="#9a5b00" strokeWidth={2} strokeLinejoin="round" /></g>}
    {busy && depthSort(scaffold(2)).map((p, i) => <Shape key={`s${i}`} p={p} />)}</g>;
});
/** Framed, for a card. */
export function BizPicture({ id, level = 1, lang, name, className }: { name?: string; id: BizId; level?: number; lang: "id" | "en"; className?: string }) {
  const high = Math.max(...[...looks[id].parts(level)].map((p) => (p.z ?? 0) + p.h)), top = -Math.max(level > 4 ? 84 : 60, high * 39 - 4), h = 140 - top;
  return <svg aria-hidden viewBox={`${-140} ${top} 280 ${h}`} className={className} preserveAspectRatio="xMidYMax meet"><polygon points={points([0, 0], [4, 0], [4, 4], [0, 4])} fill="#c3ccd4" /><polygon points={points([0.12, 0.12], [3.88, 0.12], [3.88, 3.88], [0.12, 3.88])} fill="#dfe6ec" /><BizArt id={id} level={level} lang={lang} name={name} /></svg>;
}
