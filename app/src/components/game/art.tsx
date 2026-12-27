// Garage furniture, built from boxes and round parts so it can turn. All of it is ours.
import type * as cat from "@/game/catalog";
import { Festive } from "./festive";
import type { ClimateId } from "@/game/climate";
import type { SeasonId } from "@/game/season";
import { random } from "@/game/race";
import { lookOf } from "./climate-looks";
import { floors, WALL, walls } from "./room-styles";
import { memo, type ReactNode } from "react";
import { item as itemOf } from "@/game/catalog";
import { depthSort, iso, points, TILE, type Solid } from "@/game/iso";

export type Part = Solid & { h: number; c: string; /** Round part. top is the radius at the top, as a share of the bottom. */ round?: true; top?: number };
export const box = (x: number, y: number, z: number, w: number, d: number, h: number, c: string): Part => ({ x, y, z, w, d, h, c });
export const can = (x: number, y: number, z: number, r: number, h: number, c: string, top = 1): Part => ({ x: x - r, y: y - r, z, w: 2 * r, d: 2 * r, h, c, round: true, top });

const steel = "#b4c2ce", dark = "#26333f", rubber = "#3d4852", red = "#e8402c", wood = "#d9974f", cream = "#fff3d6", leaf = "#3f9a35", teal = "#1f6fc4", orange = "#ff8a1f";
/** The Equator Cup: a globe with a ring around it, on a stone foot. */
const cup = (c: string, light: string, deep: string): Part[] => [box(0.16, 0.16, 0, 0.68, 0.68, 0.14, dark), box(0.24, 0.24, 0.14, 0.52, 0.52, 0.22, "#1557a3"), box(0.34, 0.76, 0.18, 0.32, 0.01, 0.13, light),
  can(0.5, 0.5, 0.36, 0.2, 0.07, deep, 0.8), can(0.5, 0.5, 0.43, 0.09, 0.2, c, 0.7), can(0.5, 0.5, 0.63, 0.15, 0.13, c, 1.7), can(0.5, 0.5, 0.76, 0.255, 0.16, c, 1.14), can(0.5, 0.5, 0.92, 0.37, 0.05, deep), can(0.5, 0.5, 0.97, 0.29, 0.17, c, 0.9), can(0.5, 0.5, 1.14, 0.261, 0.13, light, 0.68), can(0.5, 0.5, 1.27, 0.177, 0.06, light, 0.4)];
/** The Archipelago Compass: a round dial on a post, big enough to read from across the garage. */
const compass = (c: string, light: string, deep: string): Part[] => [box(0.16, 0.16, 0, 0.68, 0.68, 0.14, dark), box(0.24, 0.24, 0.14, 0.52, 0.52, 0.2, "#7a4a28"), box(0.34, 0.76, 0.17, 0.32, 0.01, 0.12, light),
  can(0.5, 0.5, 0.34, 0.2, 0.07, deep, 0.7), can(0.5, 0.5, 0.41, 0.08, 0.26, c), can(0.5, 0.5, 0.67, 0.12, 0.17, c, 2.9), can(0.5, 0.5, 0.84, 0.42, 0.12, deep), can(0.5, 0.5, 0.96, 0.44, 0.05, light), can(0.5, 0.5, 1.01, 0.36, 0.01, "#fffaf0"),
  ...[[0.47, 0.19], [0.47, 0.75], [0.19, 0.47], [0.75, 0.47]].map(([x, y]) => box(x, y, 1.02, 0.06, 0.06, 0.01, dark)), box(0.45, 0.5, 1.03, 0.1, 0.22, 0.03, teal), box(0.45, 0.28, 1.03, 0.1, 0.22, 0.03, red), can(0.5, 0.5, 1.06, 0.07, 0.05, c, 0.6)];
const row = (n: number, f: (i: number) => Part) => Array.from({ length: n }, (_, i) => f(i));
const parts: Record<string, Part[]> = {
  bay: [box(0.05, 0.05, 0, 0.22, 0.22, 1.7, teal), box(0.02, 0.02, 1.7, 0.7, 0.28, 0.16, cream)],
  cone: [box(0.2, 0.2, 0, 0.6, 0.6, 0.07, dark), can(0.5, 0.5, 0.07, 0.22, 0.3, orange, 0.68), can(0.5, 0.5, 0.37, 0.15, 0.16, cream, 0.72), can(0.5, 0.5, 0.53, 0.108, 0.24, orange, 0.4)],
  tires: [0, 1, 2].flatMap((i) => [can(0.5, 0.5, i * 0.27, 0.4, 0.23, rubber), can(0.5, 0.5, i * 0.27 + 0.23, 0.35, 0.04, "#23282b")]).concat(can(0.5, 0.5, 0.81, 0.2, 0.01, "#6d767b")),
  toolbox: [box(0.12, 0.18, 0, 0.76, 0.6, 0.12, dark), ...[0, 1, 2, 3].flatMap((i) => [box(0.1, 0.15, 0.12 + i * 0.25, 0.8, 0.66, 0.21, red), box(0.13, 0.18, 0.33 + i * 0.25, 0.74, 0.6, 0.04, "#9c1f12")]), box(0.1, 0.15, 1.12, 0.8, 0.66, 0.05, steel)],
  plant: [can(0.5, 0.5, 0, 0.2, 0.36, "#c4694a", 1.35), can(0.5, 0.5, 0.36, 0.24, 0.04, "#57402f"), can(0.5, 0.5, 0.4, 0.2, 0.3, leaf, 1.8), can(0.5, 0.5, 0.7, 0.36, 0.3, "#57b545", 0.6), can(0.5, 0.5, 1, 0.21, 0.25, "#86d562", 0.2)],
  bench: [box(0.12, 0.2, 0, 0.12, 0.6, 0.7, steel), box(1.76, 0.2, 0, 0.12, 0.6, 0.7, steel), box(0.3, 0.25, 0.1, 1.4, 0.5, 0.3, red), box(0.05, 0.12, 0.7, 1.9, 0.76, 0.1, wood), box(0.2, 0.3, 0.8, 0.4, 0.3, 0.22, teal), can(1.1, 0.45, 0.8, 0.12, 0.26, cream), can(1.5, 0.5, 0.8, 0.1, 0.16, orange)],
  sofa: [box(0.1, 0.1, 0.08, 1.8, 0.8, 0.28, teal), box(0.1, 0.1, 0.36, 1.8, 0.24, 0.5, "#4a97e8"), box(0.1, 0.34, 0.36, 0.2, 0.56, 0.24, "#4a97e8"), box(1.7, 0.34, 0.36, 0.2, 0.56, 0.24, "#4a97e8"), box(0.32, 0.36, 0.36, 0.67, 0.5, 0.1, cream), box(1.01, 0.36, 0.36, 0.67, 0.5, 0.1, cream)],
  coffee: [box(0.1, 0.16, 0, 0.8, 0.66, 0.6, wood), ...[0.2, 0.4, 0.6].map((x) => box(x, 0.82, 0.08, 0.14, 0.01, 0.44, "#b8773a")), box(0.05, 0.1, 0.6, 0.9, 0.78, 0.06, cream), box(0.2, 0.2, 0.66, 0.6, 0.36, 0.1, dark), box(0.2, 0.2, 0.76, 0.6, 0.24, 0.3, red), box(0.2, 0.2, 1.06, 0.6, 0.36, 0.16, red), box(0.26, 0.56, 1.09, 0.48, 0.01, 0.09, "#ffd23f"), can(0.36, 0.5, 0.98, 0.04, 0.08, steel), can(0.64, 0.5, 0.98, 0.04, 0.08, steel), can(0.36, 0.5, 0.76, 0.055, 0.1, "#ffffff", 1.25), can(0.64, 0.5, 0.76, 0.055, 0.1, "#ffffff", 1.25),
    can(0.34, 0.38, 1.22, 0.075, 0.1, cream, 1.3), can(0.62, 0.38, 1.22, 0.075, 0.1, "#ffffff", 1.3), can(0.2, 0.74, 0.66, 0.07, 0.17, "#7a4a28", 1.15), can(0.82, 0.74, 0.66, 0.06, 0.11, teal, 1.25), can(0.82, 0.74, 0.77, 0.065, 0.01, "#5a3420")],
  snack: [box(0.1, 0.14, 0, 0.8, 0.64, 0.1, dark), box(0.1, 0.14, 0.1, 0.8, 0.64, 1.45, "#2f9e5b"), box(0.06, 0.1, 1.55, 0.88, 0.72, 0.26, "#ffd23f"), box(0.16, 0.82, 1.61, 0.68, 0.01, 0.14, red), box(0.16, 0.78, 0.5, 0.5, 0.01, 0.98, "#dff3fd"),
    ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((k) => box(0.19 + k * 0.155, 0.79, 0.55 + r * 0.24, 0.12, 0.01, 0.15, [red, "#ffc823", teal, orange, "#c58bff", "#5ec94c"][(r * 2 + k) % 6]))), ...[0, 1, 2, 3].map((r) => box(0.17, 0.79, 0.52 + r * 0.24, 0.48, 0.015, 0.025, steel)), box(0.18, 0.78, 0.2, 0.46, 0.01, 0.18, dark), box(0.71, 0.78, 1.05, 0.13, 0.01, 0.2, "#0c1b2b"), box(0.73, 0.79, 1.14, 0.09, 0.005, 0.06, "#5ee24c"), box(0.75, 0.78, 0.8, 0.05, 0.015, 0.14, steel)],
  shelf: [box(0.06, 0.2, 0, 1.88, 0.62, 0.1, dark), box(0.1, 0.22, 0.1, 1.8, 0.05, 1.5, "#ffd9a0"), box(0.06, 0.2, 0.1, 0.06, 0.58, 1.5, teal), box(1.88, 0.2, 0.1, 0.06, 0.58, 1.5, teal), box(0.12, 0.27, 0.56, 1.76, 0.5, 0.05, cream), box(0.12, 0.27, 1.04, 1.76, 0.5, 0.05, cream), box(0.04, 0.18, 1.6, 1.92, 0.62, 0.2, teal), box(0.4, 0.8, 1.64, 1.2, 0.01, 0.12, "#ffd23f"),
    can(0.4, 0.52, 0.1, 0.17, 0.13, rubber), can(0.4, 0.52, 0.23, 0.17, 0.13, "#4d5a65"), can(0.4, 0.52, 0.36, 0.1, 0.01, steel), box(0.78, 0.36, 0.1, 0.4, 0.36, 0.3, orange), box(0.9, 0.72, 0.16, 0.16, 0.01, 0.16, cream), box(1.32, 0.36, 0.1, 0.42, 0.36, 0.26, "#6d3fdc"),
    ...[0.24, 0.42, 0.6].flatMap((x, i) => [can(x, 0.55, 0.61, 0.065, 0.2, [red, "#ffc823", "#5ec94c"][i]), can(x, 0.55, 0.81, 0.03, 0.06, dark)]), box(0.86, 0.4, 0.61, 0.34, 0.3, 0.2, teal), box(0.86, 0.4, 0.81, 0.34, 0.3, 0.12, "#4fb4ff"), can(1.48, 0.54, 0.61, 0.16, 0.12, "#dfe7ee"), can(1.48, 0.54, 0.73, 0.1, 0.04, steel),
    box(0.24, 0.42, 1.09, 0.4, 0.28, 0.2, red), box(0.24, 0.7, 1.14, 0.4, 0.01, 0.06, "#ffffff"), ...[0.86, 1.04, 1.22].flatMap((x, i) => [can(x, 0.55, 1.09, 0.06, 0.22, ["#4fb4ff", "#ff7ab8", cream][i]), can(x, 0.55, 1.31, 0.03, 0.05, dark)]), box(1.44, 0.42, 1.09, 0.32, 0.28, 0.28, "#ffc823")],
  carwash: [box(0.03, 0.03, 0, 1.94, 1.94, 0.06, "#8f9aa5"), box(0.5, 0.06, 0.06, 1, 1.88, 0.015, "#7ccfff"), ...[[0.14, 0.9], [1.64, 0.9]].flatMap(([x, y]) => [box(x, y - 0.4, 0.08, 0.24, 0.8, 1.52, teal), box(x, y + 0.4, 0.3, 0.24, 0.01, 0.16, "#ffd23f"), box(x, y + 0.4, 0.75, 0.24, 0.01, 0.16, "#ffd23f")]),
    can(0.56, 0.9, 0.08, 0.15, 1.48, red), can(1.44, 0.9, 0.08, 0.15, 1.48, "#4fb4ff"), box(0.08, 0.42, 1.61, 1.84, 0.96, 0.1, cream), box(0.08, 0.42, 1.71, 1.84, 0.96, 0.3, teal), box(0.06, 0.4, 2.01, 1.88, 1, 0.06, cream), box(0.34, 1.38, 1.76, 1.32, 0.01, 0.2, "#ffd23f"), ...[0.46, 0.76, 1.06, 1.36].map((x) => box(x, 1.39, 1.81, 0.18, 0.005, 0.1, x === 0.46 || x === 1.06 ? "#ffffff" : red)),
    box(0.16, 1.5, 0.08, 0.24, 0.24, 0.6, orange), box(0.2, 1.74, 0.38, 0.16, 0.01, 0.16, "#0c1b2b"), box(0.24, 1.75, 0.44, 0.06, 0.005, 0.05, "#5ee24c")],
  drag: [box(0.22, 0.22, 0, 0.56, 0.56, 0.1, dark), box(0.42, 0.4, 0.1, 0.16, 0.16, 0.5, steel), box(0.24, 0.36, 0.6, 0.52, 0.22, 1.42, "#1c222a"), box(0.2, 0.32, 2.02, 0.6, 0.3, 0.12, "#ffd23f"), ...[["#fff6c8", 1.82], ["#fff6c8", 1.62], ["#ffb020", 1.4], ["#ffb020", 1.18], ["#5ee24c", 0.94], [red, 0.7]].flatMap(([c, z]) => [0.3, 0.54].map((x) => box(x, 0.58, z as number, 0.16, 0.02, 0.15, c as string)))],
  charger: [box(0.16, 0.2, 0, 0.68, 0.6, 0.1, dark), box(0.26, 0.3, 0.1, 0.48, 0.36, 1.4, "#f4f7fa"), box(0.24, 0.28, 1.5, 0.52, 0.4, 0.16, "#2fb85a"), box(0.32, 0.66, 1.08, 0.36, 0.01, 0.3, "#0c1b2b"), box(0.36, 0.67, 1.14, 0.2, 0.005, 0.06, "#5ee24c"), box(0.36, 0.67, 1.25, 0.28, 0.005, 0.06, "#7ccfff"), box(0.26, 0.66, 0.2, 0.48, 0.01, 0.12, "#2fb85a"),
    box(0.5, 0.66, 0.74, 0.1, 0.01, 0.2, "#ffc823"), box(0.42, 0.66, 0.68, 0.18, 0.01, 0.07, "#ffc823"), box(0.42, 0.66, 0.5, 0.1, 0.01, 0.18, "#ffc823"), box(0.74, 0.4, 0.8, 0.08, 0.14, 0.3, dark), box(0.82, 0.44, 0.3, 0.04, 0.05, 0.62, "#26333f"), box(0.74, 0.44, 0.26, 0.12, 0.05, 0.05, "#26333f")],
  v8: [box(0.1, 0.1, 0, 1.8, 0.8, 0.1, dark), box(0.3, 0.34, 0.1, 0.14, 0.32, 0.3, "#ffd23f"), box(1.56, 0.34, 0.1, 0.14, 0.32, 0.3, "#ffd23f"), box(0.3, 0.26, 0.4, 1.4, 0.48, 0.34, "#7f8d9a"), box(0.34, 0.12, 0.62, 1.32, 0.2, 0.26, red), box(0.34, 0.68, 0.62, 1.32, 0.2, 0.26, red), box(0.42, 0.72, 0.88, 1.16, 0.12, 0.04, "#eef3f7"), box(0.42, 0.16, 0.88, 1.16, 0.12, 0.04, "#eef3f7"), box(0.5, 0.36, 0.74, 1, 0.28, 0.2, "#dfe7ee"),
    ...row(4, (i) => box(0.44 + i * 0.3, 0.88, 0.5, 0.13, 0.05, 0.26, orange)), can(1, 0.5, 0.94, 0.25, 0.14, dark), can(1, 0.5, 1.08, 0.27, 0.05, "#ffc823"), can(1, 0.5, 1.13, 0.05, 0.05, "#fff3d6"), box(1.7, 0.36, 0.44, 0.06, 0.28, 0.28, "#26333f"), box(1.76, 0.43, 0.5, 0.02, 0.14, 0.14, "#dfe7ee")],
  billiard: [...[0.14, 1.68].flatMap((x) => [0.14, 0.68].map((y) => box(x, y, 0, 0.18, 0.18, 0.4, "#5a2f16"))), box(0.04, 0.06, 0.4, 1.92, 0.88, 0.2, "#8a4a1f"), box(0.14, 0.16, 0.6, 1.72, 0.68, 0.02, "#1f9a55"), box(0.04, 0.06, 0.6, 1.92, 0.1, 0.08, "#b8692e"), box(0.04, 0.84, 0.6, 1.92, 0.1, 0.08, "#b8692e"), box(0.04, 0.16, 0.6, 0.1, 0.68, 0.08, "#b8692e"), box(1.86, 0.16, 0.6, 0.1, 0.68, 0.08, "#b8692e"),
    ...([[1.2, 0.5, red], [1.33, 0.42, "#ffd23f"], [1.33, 0.58, "#4fb4ff"], [1.46, 0.34, "#c58bff"], [1.46, 0.5, "#23282b"], [1.46, 0.66, orange], [0.5, 0.52, "#ffffff"]] as const).map(([x, y, c]) => can(x, y, 0.62, 0.045, 0.07, c, 0.7)), box(0.2, 0.3, 0.62, 0.62, 0.03, 0.03, "#ffe2a8")],
  cabinet: [box(0.06, 0.2, 0, 1.88, 0.64, 0.3, "#7a4a28"), box(0.2, 0.84, 0.08, 0.7, 0.01, 0.16, "#a8693a"), box(1.1, 0.84, 0.08, 0.7, 0.01, 0.16, "#a8693a"), box(0.1, 0.22, 0.3, 1.8, 0.05, 1.45, "#1557a3"), box(0.06, 0.2, 0.3, 0.06, 0.6, 1.45, "#a8693a"), box(1.88, 0.2, 0.3, 0.06, 0.6, 1.45, "#a8693a"), box(0.12, 0.27, 0.98, 1.76, 0.5, 0.05, "#d9974f"), box(0.02, 0.16, 1.75, 1.96, 0.7, 0.14, "#7a4a28"), box(0.5, 0.86, 1.78, 1, 0.01, 0.08, "#ffc823"),
    ...[[0.4, 0.3], [1, 0.3], [1.6, 0.3], [0.4, 1.03], [1, 1.03], [1.6, 1.03]].flatMap(([x, z], i) => { const c = ["#ffc823", "#dfe7ee", "#e0905a"][(i * 2 + (i > 2 ? 1 : 0)) % 3]; return [box(x - 0.13, 0.4, z, 0.26, 0.26, 0.1, dark), can(x, 0.53, z + 0.1, 0.045, 0.12, c), can(x, 0.53, z + 0.22, 0.09, 0.22, c, 1.9)]; })],
  simulator: [box(0.05, 0.06, 0, 1.9, 0.88, 0.1, dark), box(0.1, 0.1, 0.1, 0.12, 0.8, 0.45, "#3d4852"), box(0.1, 0.06, 0.55, 0.12, 0.88, 0.85, "#1c222a"), box(0.22, 0.11, 0.6, 0.01, 0.78, 0.4, "#5a6571"), box(0.22, 0.11, 1, 0.01, 0.78, 0.35, "#7ccfff"), box(0.25, 0.46, 0.62, 0.01, 0.06, 0.32, "#ffffff"), box(0.25, 0.11, 0.6, 0.01, 0.12, 0.4, "#57b545"), box(0.25, 0.77, 0.6, 0.01, 0.12, 0.4, "#57b545"), box(0.25, 0.56, 0.72, 0.01, 0.17, 0.16, red),
    box(0.55, 0.3, 0.1, 0.14, 0.4, 0.5, teal), box(0.69, 0.34, 0.56, 0.05, 0.32, 0.26, "#26333f"), box(0.74, 0.44, 0.63, 0.01, 0.12, 0.12, "#ffd23f"), box(1.05, 0.22, 0.1, 0.62, 0.56, 0.12, "#3d4852"), box(1.02, 0.22, 0.22, 0.62, 0.56, 0.16, red), box(1.62, 0.2, 0.22, 0.16, 0.6, 0.92, red), box(1.62, 0.32, 1.14, 0.16, 0.36, 0.2, "#23282b"), box(1.78, 0.42, 0.3, 0.01, 0.16, 0.78, cream)],
  videotron: [box(0.3, 0.3, 0, 0.18, 0.2, 0.8, steel), box(1.52, 0.3, 0, 0.18, 0.2, 0.8, steel), box(0.2, 0.2, 0, 0.38, 0.4, 0.08, dark), box(1.42, 0.2, 0, 0.38, 0.4, 0.08, dark), box(0.02, 0.24, 0.8, 1.96, 0.3, 1.36, "#1c222a"), box(0.02, 0.22, 2.16, 1.96, 0.34, 0.08, "#ffc823"),
    box(0.1, 0.54, 0.88, 1.8, 0.01, 0.34, "#5a6571"), box(0.1, 0.54, 1.22, 1.8, 0.01, 0.2, "#6d3fdc"), box(0.1, 0.54, 1.42, 1.8, 0.01, 0.66, "#ff8ac4"), box(1.36, 0.57, 1.62, 0.34, 0.01, 0.34, "#ffe27a"), ...[0.2, 0.7, 1.2, 1.64].map((x) => box(x, 0.57, 0.91, 0.2, 0.01, 0.04, "#fff")),
    box(0.36, 0.6, 1.1, 1.2, 0.01, 0.28, red), box(0.62, 0.6, 1.38, 0.66, 0.01, 0.26, red), box(0.68, 0.63, 1.4, 0.25, 0.01, 0.18, "#d6f0fb"), box(0.98, 0.63, 1.4, 0.24, 0.01, 0.18, "#d6f0fb"), box(1.46, 0.63, 1.24, 0.1, 0.01, 0.08, "#fff6c8"), box(0.48, 0.63, 1, 0.25, 0.01, 0.22, "#23282b"), box(1.16, 0.63, 1, 0.25, 0.01, 0.22, "#23282b"), box(0.555, 0.66, 1.06, 0.1, 0.01, 0.1, "#dfe7ee"), box(1.235, 0.66, 1.06, 0.1, 0.01, 0.1, "#dfe7ee")],
  rocket: [can(0.5, 0.5, 0, 0.42, 0.08, dark), can(0.5, 0.5, 0.08, 0.2, 0.14, "#ffc823", 0.7), box(0.1, 0.46, 0.14, 0.2, 0.08, 0.55, red), box(0.7, 0.46, 0.14, 0.2, 0.08, 0.55, red), box(0.46, 0.7, 0.14, 0.08, 0.2, 0.55, red), box(0.46, 0.1, 0.14, 0.08, 0.2, 0.55, red), can(0.5, 0.5, 0.22, 0.17, 0.3, "#f4f7fa", 1.25), can(0.5, 0.5, 0.52, 0.213, 0.14, teal), can(0.5, 0.5, 0.66, 0.213, 0.5, "#f4f7fa"), can(0.5, 0.5, 1.16, 0.213, 0.12, "#ffc823"), can(0.5, 0.5, 1.28, 0.213, 0.26, "#f4f7fa", 0.82), can(0.5, 0.5, 1.54, 0.175, 0.34, red, 0.3), can(0.5, 0.5, 1.88, 0.05, 0.12, red, 0.2)],
  crown: [box(0.12, 0.12, 0, 0.76, 0.76, 0.14, dark), box(0.2, 0.2, 0.14, 0.6, 0.6, 0.42, "#1557a3"), box(0.3, 0.8, 0.24, 0.4, 0.01, 0.2, "#ffd23f"), box(0.16, 0.16, 0.56, 0.68, 0.68, 0.07, "#dfe7ee"), can(0.5, 0.5, 0.63, 0.3, 0.1, "#c0392b", 0.96), can(0.5, 0.5, 0.73, 0.25, 0.16, "#e0a100"), can(0.5, 0.5, 0.89, 0.235, 0.12, "#c0392b", 0.7),
    ...row(8, (i) => { const a = (i * Math.PI) / 4, x = 0.5 + 0.245 * Math.cos(a), y = 0.5 + 0.245 * Math.sin(a); return can(x, y, 0.89, 0.065, 0.26, "#ffc823", 0.35); }), ...row(8, (i) => { const a = (i * Math.PI) / 4, x = 0.5 + 0.245 * Math.cos(a), y = 0.5 + 0.245 * Math.sin(a); return can(x, y, 1.15, 0.045, 0.08, i % 2 ? "#4fb4ff" : red, 0.7); })],
  drinks: [box(0.12, 0.15, 0, 0.76, 0.62, 1.7, red), box(0.2, 0.77, 0.3, 0.6, 0.04, 1.05, "#cfe6ea"), box(0.18, 0.77, 1.42, 0.64, 0.04, 0.2, cream), ...[0.45, 0.8, 1.12].map((z) => box(0.22, 0.81, z, 0.56, 0.01, 0.1, orange))],
  pump: [box(0.15, 0.2, 0, 0.7, 0.6, 0.12, dark), box(0.22, 0.26, 0.12, 0.56, 0.48, 1.2, orange), box(0.27, 0.74, 0.75, 0.46, 0.03, 0.42, cream), can(0.5, 0.5, 1.32, 0.12, 0.12, steel), can(0.5, 0.5, 1.44, 0.24, 0.32, cream)],
  gumball: [can(0.5, 0.5, 0, 0.24, 0.1, dark), can(0.5, 0.5, 0.1, 0.09, 0.5, steel), can(0.5, 0.5, 0.6, 0.22, 0.3, red, 1.1), can(0.5, 0.5, 0.9, 0.24, 0.12, "#ff7ab8", 1.18), can(0.5, 0.5, 1.02, 0.283, 0.14, "#ffd23f"), can(0.5, 0.5, 1.16, 0.283, 0.14, "#7ccfff", 0.95), can(0.5, 0.5, 1.3, 0.27, 0.14, "#dff3fd", 0.75), can(0.5, 0.5, 1.44, 0.2, 0.08, red, 0.9), can(0.5, 0.5, 1.52, 0.07, 0.07, steel)],
  arcade: [box(0.14, 0.12, 0, 0.72, 0.72, 0.72, "#6d3fdc"), box(0.2, 0.84, 0.12, 0.6, 0.02, 0.45, "#ffd23f"), box(0.12, 0.12, 0.72, 0.76, 0.78, 0.1, dark), can(0.34, 0.72, 0.82, 0.035, 0.12, steel), can(0.34, 0.72, 0.94, 0.06, 0.07, red), can(0.56, 0.74, 0.82, 0.05, 0.03, "#5ee24c"), can(0.7, 0.74, 0.82, 0.05, 0.03, "#ffd23f"), box(0.14, 0.12, 0.82, 0.72, 0.4, 0.72, "#6d3fdc"), box(0.2, 0.52, 0.9, 0.6, 0.02, 0.5, "#0c1b2b"), box(0.27, 0.54, 1.0, 0.18, 0.01, 0.12, "#5ee24c"), box(0.52, 0.54, 1.18, 0.2, 0.01, 0.12, "#ff7ab8"), box(0.12, 0.1, 1.54, 0.76, 0.56, 0.24, "#ff8a1f"), box(0.2, 0.66, 1.6, 0.6, 0.01, 0.12, cream)],
  trophy: [box(0.18, 0.18, 0, 0.64, 0.64, 0.16, dark), box(0.26, 0.26, 0.16, 0.48, 0.48, 0.3, "#7a4a28"), box(0.34, 0.74, 0.22, 0.32, 0.01, 0.16, "#ffd23f"), can(0.5, 0.5, 0.46, 0.17, 0.07, "#e0a100"), can(0.5, 0.5, 0.53, 0.06, 0.2, "#ffc823"), box(0.14, 0.46, 0.86, 0.72, 0.08, 0.07, "#e0a100"), box(0.14, 0.46, 0.93, 0.07, 0.08, 0.18, "#e0a100"), box(0.79, 0.46, 0.93, 0.07, 0.08, 0.18, "#e0a100"), can(0.5, 0.5, 0.73, 0.12, 0.42, "#ffc823", 2), can(0.5, 0.5, 1.15, 0.25, 0.04, "#ffe27a")],
  surf: [box(0.08, 0.3, 0, 0.84, 0.4, 0.12, wood), box(0.12, 0.38, 0.12, 0.05, 0.1, 0.9, wood), box(0.83, 0.38, 0.12, 0.05, 0.1, 0.9, wood), box(0.1, 0.36, 0.92, 0.8, 0.06, 0.08, wood), ...[[0.22, "#ff5a3c", cream], [0.44, "#1fa89c", "#ffd23f"], [0.66, "#ffd23f", teal]].flatMap(([x, c, l]) => [box(x as number, 0.46, 0.12, 0.17, 0.07, 1.35, c as string), box((x as number) + 0.035, 0.46, 1.47, 0.1, 0.07, 0.13, c as string), box((x as number) + 0.065, 0.53, 0.12, 0.04, 0.005, 1.35, l as string)])],
  jukebox: [box(0.12, 0.2, 0, 0.76, 0.5, 0.1, dark), box(0.14, 0.22, 0.1, 0.72, 0.46, 0.85, "#c0392b"), ...Array.from({ length: 10 }, (_, i) => box(0.14 + i * i * 0.0033, 0.22, 0.95 + i * 0.045, 0.72 - i * i * 0.0066, 0.46, 0.045, "#c0392b")), box(0.18, 0.68, 0.16, 0.06, 0.015, 0.85, "#ffd23f"), box(0.76, 0.68, 0.16, 0.06, 0.015, 0.85, "#ffd23f"), box(0.28, 0.68, 0.16, 0.44, 0.01, 0.34, "#7a4a28"), ...[0, 1, 2, 3].map((i) => box(0.31, 0.69, 0.2 + i * 0.075, 0.38, 0.005, 0.03, "#ffd23f")), box(0.28, 0.68, 0.58, 0.44, 0.01, 0.12, cream), box(0.28, 0.68, 0.76, 0.44, 0.01, 0.42, "#7ccfff"), box(0.36, 0.69, 0.84, 0.28, 0.005, 0.24, "#ff7ab8")],
  robot: [box(0.24, 0.3, 0, 0.2, 0.36, 0.14, dark), box(0.56, 0.3, 0, 0.2, 0.36, 0.14, dark), box(0.29, 0.38, 0.14, 0.1, 0.18, 0.26, steel), box(0.61, 0.38, 0.14, 0.1, 0.18, 0.26, steel), box(0.22, 0.3, 0.4, 0.56, 0.36, 0.52, orange), box(0.32, 0.66, 0.5, 0.36, 0.01, 0.28, cream), box(0.37, 0.67, 0.62, 0.08, 0.005, 0.08, "#5ee24c"), box(0.52, 0.67, 0.62, 0.08, 0.005, 0.08, red), box(0.08, 0.38, 0.48, 0.12, 0.18, 0.4, steel), box(0.8, 0.38, 0.62, 0.12, 0.3, 0.14, steel), box(0.83, 0.62, 0.62, 0.06, 0.06, 0.5, "#dfe7ee"), box(0.79, 0.62, 1.12, 0.14, 0.06, 0.1, "#dfe7ee"), can(0.5, 0.48, 0.92, 0.09, 0.08, dark), box(0.27, 0.32, 1, 0.46, 0.34, 0.34, steel), box(0.32, 0.66, 1.1, 0.36, 0.01, 0.14, "#0c1b2b"), box(0.37, 0.67, 1.13, 0.08, 0.005, 0.08, "#7ccfff"), box(0.55, 0.67, 1.13, 0.08, 0.005, 0.08, "#7ccfff"), can(0.5, 0.48, 1.34, 0.03, 0.14, dark), can(0.5, 0.48, 1.48, 0.06, 0.08, red)],
  fountain: [can(1, 1, 0, 0.64, 0.12, "#8f9aa5"), can(1, 1, 0.12, 0.62, 0.22, "#dfe7ee", 1.03), can(1, 1, 0.34, 0.57, 0.02, "#4fb4ff"), can(1, 1, 0.36, 0.13, 0.4, "#c3ccd4"), can(1, 1, 0.76, 0.16, 0.14, "#dfe7ee", 2.1), can(1, 1, 0.9, 0.3, 0.02, "#7ccfff"), can(1, 1, 0.92, 0.07, 0.24, "#c3ccd4"), can(1, 1, 1.16, 0.08, 0.08, "#dfe7ee", 1.9), can(1, 1, 1.24, 0.1, 0.3, "#c9ecfb", 0.35), can(1, 1, 1.54, 0.035, 0.18, "#eaf8ff", 2.4)],
  "cup-bronze": cup("#c9753a", "#e8a56a", "#8f4a20"), "cup-silver": cup("#b8c4cf", "#eef3f7", "#7f8d9a"), "cup-gold": cup("#ffc823", "#ffe88a", "#d99a00"),
  "compass-bronze": compass("#c9753a", "#e8a56a", "#8f4a20"), "compass-silver": compass("#b8c4cf", "#eef3f7", "#7f8d9a"), "compass-gold": compass("#ffc823", "#ffe88a", "#d99a00"),
  goldcar: [box(0.15, 0.15, 0, 2.7, 1.7, 0.14, "#8f9aa5"), box(0.25, 0.25, 0.14, 2.5, 1.5, 0.22, "#f4f7fa"), box(0.95, 1.75, 0.18, 1.1, 0.01, 0.14, "#0c3c74"),
    box(0.55, 0.5, 0.36, 1.9, 0.86, 0.2, "#3a2a08"), ...[0.62, 1.78].flatMap((x) => [box(x, 1.4, 0.36, 0.48, 0.1, 0.42, "#26333f"), box(x + 0.13, 1.5, 0.48, 0.22, 0.01, 0.2, "#fff0a8")]),
    box(0.4, 0.46, 0.56, 2.2, 0.94, 0.3, "#ffc823"), box(2.6, 0.5, 0.58, 0.05, 0.86, 0.09, "#dfe7ee"), box(2.6, 0.54, 0.7, 0.03, 0.18, 0.11, "#fffbe0"), box(2.6, 1.14, 0.7, 0.03, 0.18, 0.11, "#fffbe0"),
    box(0.62, 0.54, 0.86, 1.25, 0.78, 0.36, "#ffc823"), box(0.7, 1.32, 0.9, 0.48, 0.01, 0.26, "#26333f"), box(1.26, 1.32, 0.9, 0.48, 0.01, 0.26, "#26333f"), box(1.87, 0.6, 0.9, 0.01, 0.66, 0.26, "#26333f"), box(0.68, 0.58, 1.22, 1.13, 0.7, 0.06, "#ffe27a")],
  tent: [box(0.1, 0.1, 0, 1.8, 1.8, 0.05, "#7a5a34"), ...Array.from({ length: 30 }, (_, i) => box(0.2 + i * 0.0265, 0.2, 0.05 + i * 0.04, 1.6 - i * 0.053, 1.6, 0.04, i > 21 && i < 26 ? "#ffd23f" : orange)), ...Array.from({ length: 16 }, (_, i) => box(0.72 + i * 0.0175, 1.8, 0.05 + i * 0.04, 0.56 - i * 0.035, 0.01, 0.04, "#7a3b10")), can(1.72, 1.88, 0.05, 0.09, 0.2, teal), can(1.72, 1.88, 0.25, 0.07, 0.08, "#ffe98f")],
  cart: [can(0.42, 0.82, 0, 0.13, 0.3, dark), can(1.58, 0.82, 0, 0.13, 0.3, dark), box(0.15, 0.2, 0.22, 1.7, 0.62, 0.55, teal), box(0.25, 0.82, 0.32, 1.5, 0.01, 0.34, cream), box(0.45, 0.83, 0.42, 1.1, 0.005, 0.12, red), box(0.1, 0.15, 0.77, 1.8, 0.72, 0.07, wood), can(0.55, 0.5, 0.84, 0.22, 0.24, steel), can(0.55, 0.5, 1.08, 0.23, 0.03, "#dfe7ee"), box(1, 0.3, 0.84, 0.75, 0.4, 0.4, "#cfe6ea"), box(0.12, 0.18, 0.84, 0.06, 0.06, 0.85, wood), box(1.82, 0.18, 0.84, 0.06, 0.06, 0.85, wood), box(0.12, 0.78, 0.84, 0.06, 0.06, 0.85, wood), box(1.82, 0.78, 0.84, 0.06, 0.06, 0.85, wood), ...[0, 1, 2, 3, 4, 5].map((i) => box(0.04 + i * 0.32, 0.06, 1.69, 0.32, 0.9, 0.1, i % 2 ? cream : red))],
};

// The items of the seasonal events
/** A ball or a lying drum out of slices: how wide it is at slice i of n. */
const bulge = (i: number, n: number) => Math.sqrt(1 - ((2 * (i + 0.5)) / n - 1) ** 2);
Object.assign(parts, {
  launcher: [box(0.14, 0.14, 0, 0.72, 0.72, 0.42, "#6d3fdc"), box(0.12, 0.12, 0.42, 0.76, 0.76, 0.07, "#ffd23f"), box(0.24, 0.86, 0.1, 0.52, 0.01, 0.2, "#ffd23f"),
    ...[[0.32, 0.32, "#ff5a7a", 0.62], [0.68, 0.32, "#4fb4ff", 0.5], [0.32, 0.68, "#7be05a", 0.46], [0.68, 0.68, "#ffd23f", 0.66]].flatMap(([x, y, c, h]) => [can(x as number, y as number, 0.49, 0.1, h as number, c as string), can(x as number, y as number, 0.49 + (h as number) * 0.45, 0.104, 0.09, cream), can(x as number, y as number, 0.49 + (h as number), 0.13, 0.22, red, 0.1)])],
  horn: [box(0.2, 0.2, 0, 0.6, 0.6, 0.14, dark), can(0.5, 0.5, 0.14, 0.05, 0.3, steel), can(0.5, 0.5, 0.44, 0.09, 0.08, cream), ...row(9, (i) => can(0.5, 0.5, 0.52 + i * 0.13, 0.055 + i * 0.012, 0.13, ["#ff5a7a", "#ffd23f", "#4fb4ff"][i % 3], (0.055 + (i + 1) * 0.012) / (0.055 + i * 0.012))), can(0.5, 0.5, 1.69, 0.165, 0.2, "#ffc823", 1.9), can(0.5, 0.5, 1.89, 0.3, 0.02, "#7a4a00")],
  disco: [can(0.5, 0.5, 0, 0.32, 0.08, dark), can(0.5, 0.5, 0.08, 0.26, 0.05, "#6d3fdc"), can(0.5, 0.5, 0.13, 0.05, 0.72, steel), ...row(14, (i) => can(0.5, 0.5, 0.85 + i * 0.056, 0.4 * bulge(i, 14), 0.056, i % 2 ? "#eef7ff" : "#a9c6dc", i < 13 ? bulge(i + 1, 14) / bulge(i, 14) : 0.4)), can(0.5, 0.5, 1.634, 0.06, 0.1, "#ffc823"),
    ...[[0.62, 0.86, 1.05, "#ff7ab8"], [0.74, 0.76, 1.32, "#ffd23f"], [0.86, 0.62, 1.12, "#4fb4ff"], [0.5, 0.88, 1.4, "#7be05a"], [0.88, 0.5, 1.45, "#c58bff"], [0.42, 0.88, 1.18, "#4fb4ff"]].map(([x, y, z, c]) => box((x as number) - 0.045, (y as number) - 0.045, z as number, 0.09, 0.09, 0.09, c as string))],
  hampers: [can(0.5, 0.5, 0, 0.26, 0.3, "#b8773a", 1.25), can(0.5, 0.5, 0.3, 0.34, 0.05, "#d9974f"), can(0.32, 0.4, 0.35, 0.12, 0.34, "#ffe9a8"), can(0.32, 0.4, 0.69, 0.13, 0.06, "#e0a100"), can(0.66, 0.36, 0.35, 0.12, 0.44, red), can(0.66, 0.36, 0.79, 0.125, 0.05, "#ffd23f"), box(0.36, 0.56, 0.35, 0.32, 0.22, 0.26, "#2f9e5b"), box(0.48, 0.56, 0.35, 0.07, 0.23, 0.27, "#ffd23f"), box(0.4, 0.62, 0.62, 0.1, 0.08, 0.1, "#ffd23f"), box(0.54, 0.62, 0.62, 0.1, 0.08, 0.1, "#ffd23f")],
  ketupat: [box(0.2, 0.35, 0, 0.6, 0.3, 0.1, "#7a4a28"), box(0.46, 0.46, 0.1, 0.08, 0.08, 1.75, wood), box(0.06, 0.46, 1.78, 0.88, 0.08, 0.08, wood), ...[[0.16, 0.95, 0], [0.5, 0.55, 1], [0.84, 0.95, 2]].flatMap(([x, z, k]) => [box(x - 0.012, 0.56, z + 0.5, 0.024, 0.02, 1.8 - z - 0.5, "#8fc94a"), ...row(9, (i) => { const w = 0.05 + 0.07 * (4 - Math.abs(4 - i)); return box(x - w / 2, 0.55, z + i * 0.058, w, 0.09, 0.058, (i + k) % 2 ? "#a9dc6a" : "#4c9a34"); }), box(x - 0.05, 0.58, z - 0.2, 0.025, 0.02, 0.2, "#8fc94a"), box(x + 0.03, 0.58, z - 0.16, 0.025, 0.02, 0.16, "#8fc94a")])],
  bedug: [...[0.35, 1.5].flatMap((x) => [box(x, 0.12, 0, 0.14, 0.76, 0.12, "#7a4a28"), box(x, 0.16, 0.12, 0.14, 0.12, 0.42, "#7a4a28"), box(x, 0.72, 0.12, 0.14, 0.12, 0.42, "#7a4a28")]), ...row(12, (i) => { const d = 0.8 * bulge(i, 12); return box(0.2, 0.5 - d / 2, 0.36 + i * 0.075, 1.6, d, 0.075, i > 4 && i < 7 ? "#ffd23f" : "#2f9e5b"); }), ...row(10, (i) => { const d = 0.68 * bulge(i, 10); return box(1.8, 0.5 - d / 2, 0.44 + i * 0.075, 0.03, d, 0.075, "#fff0d0"); }), box(1.84, 0.3, 0.7, 0.02, 0.4, 0.06, "#d9b27a")],
  flagpole: [box(0.22, 0.22, 0, 0.56, 0.56, 0.16, "#dfe7ee"), box(0.32, 0.32, 0.16, 0.36, 0.36, 0.14, "#c3ccd4"), can(0.5, 0.5, 0.3, 0.035, 2.5, "#f4f7fa"), can(0.5, 0.5, 2.8, 0.06, 0.1, "#ffc823"), box(0.54, 0.49, 2.42, 0.86, 0.02, 0.3, "#e02d2d"), box(0.54, 0.49, 2.12, 0.86, 0.02, 0.3, "#ffffff")],
  crackers: [box(0.08, 0.3, 0, 0.14, 0.4, 0.1, dark), box(1.78, 0.3, 0, 0.14, 0.4, 0.1, dark), box(0.11, 0.46, 0.1, 0.08, 0.08, 1.7, "#e02d2d"), box(1.81, 0.46, 0.1, 0.08, 0.08, 1.7, "#e02d2d"), box(0.05, 0.45, 1.8, 1.9, 0.1, 0.09, "#ffffff"), ...[0.5, 1, 1.5].flatMap((x, k) => [box(x - 0.01, 0.49, 1.3 - k * 0.12, 0.02, 0.02, 0.5 + k * 0.12, "#8a5a33"), ...row(7, (i) => { const w = 0.38 * bulge(i, 7); return box(x - w / 2, 0.48, 0.92 - k * 0.12 + i * 0.055, w, 0.05, 0.055, i % 2 ? "#ffe3a3" : "#fff3d6"); })])],
  pinang: [can(0.5, 0.5, 0, 0.34, 0.1, "#7a5a34"), can(0.5, 0.5, 0.1, 0.09, 2.3, "#b8773a", 0.8), can(0.5, 0.5, 2.25, 0.36, 0.06, "#e02d2d"), ...[[0.12, 0.42, red], [0.42, 0.78, teal], [0.76, 0.5, "#ffd23f"], [0.72, 0.16, "#2f9e5b"]].flatMap(([x, y, c], i) => [box((x as number) + 0.08, (y as number) + 0.08, 2.1, 0.02, 0.02, 0.15, "#fff"), box(x as number, y as number, 1.86 - (i % 2) * 0.06, 0.2, 0.18, 0.24, c as string)]), can(0.5, 0.5, 2.31, 0.025, 0.42, steel), box(0.53, 0.49, 2.6, 0.34, 0.02, 0.12, "#e02d2d"), box(0.53, 0.49, 2.48, 0.34, 0.02, 0.12, "#ffffff")],
} satisfies Record<string, Part[]>);

function turned(p: Part, turn: number, W: number, D: number): Part {
  if (turn === 90) return { ...p, x: D - p.y - p.d, y: p.x, w: p.d, d: p.w };
  if (turn === 180) return { ...p, x: W - p.x - p.w, y: D - p.y - p.d };
  if (turn === 270) return { ...p, x: p.y, y: W - p.x - p.w, w: p.d, d: p.w };
  return p;
}
const shade = (c: string, k: number) => `color-mix(in srgb, ${c}, black ${k}%)`;

export function Shape({ p }: { p: Part }) {
  const { x, y, w, d, h, c } = p, z = p.z ?? 0, t = z + h;
  if (p.round) {
    const r = (w / 2) * Math.SQRT2 * TILE, r2 = r * (p.top ?? 1), a = iso(x + w / 2, y + d / 2, z), b = iso(x + w / 2, y + d / 2, t);
    return <>
      <path d={`M${a.x - r} ${a.y}A${r} ${r / 2} 0 0 0 ${a.x + r} ${a.y}L${b.x + r2} ${b.y}A${r2} ${r2 / 2} 0 0 1 ${b.x - r2} ${b.y}Z`} style={{ fill: shade(c, 16) }} />
      <path d={`M${a.x} ${a.y + r / 2}A${r} ${r / 2} 0 0 0 ${a.x + r} ${a.y}L${b.x + r2} ${b.y}A${r2} ${r2 / 2} 0 0 1 ${b.x} ${b.y + r2 / 2}Z`} style={{ fill: shade(c, 32) }} />
      <ellipse cx={b.x} cy={b.y} rx={r2} ry={r2 / 2} style={{ fill: c }} />
    </>;
  }
  return <>
    <polygon points={points([x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t])} style={{ fill: shade(c, 14) }} />
    <polygon points={points([x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t])} style={{ fill: shade(c, 32) }} />
    <polygon points={points([x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t])} style={{ fill: c }} />
  </>;
}

/** Drawn with its back corner at 0, 0. */
export const ItemArt = memo(function ItemArt({ item, turn }: { item: string; turn: number }) {
  const { w, d } = itemOf(item);
  return <g>{depthSort((parts[item] ?? []).map((p) => turned(p, turn, w, d))).map((p, i) => <Shape key={i} p={p} />)}</g>;
});

/** The same art, framed for a shop card. */
export function ItemPicture({ item }: { item: string }) {
  const { w, d, kind } = itemOf(item), tall = Math.max(...(parts[item] ?? []).map((p) => (p.z ?? 0) + p.h)), high = kind === "bay" ? 169 : Math.max(81, tall * 39 + (w + d) * 16 + 10), wide = (high * 8) / 5, at = iso(w / 2, d / 2, kind === "bay" ? 0.3 : Math.max(0.65, tall / 2));
  return (
    <svg aria-hidden viewBox={`${at.x - wide / 2} ${at.y - high / 2} ${wide} ${high}`} className="stage block w-full">
      {kind === "bay" ? <BayPad w={w} d={d} /> : <polygon points={points([0, 0], [w, 0], [w, d], [0, d])} className="fill-line" />}<ItemArt item={item} turn={0} />
    </svg>
  );
}

export const BayPad = memo(function BayPad({ w, d }: { w: number; d: number }) {
  const rect = (i: number) => points([i, i], [w - i, i], [w - i, d - i], [i, d - i]);
  return <g><polygon points={rect(0.06)} style={{ fill: "#3b4855" }} /><polygon points={rect(0.2)} fill="none" style={{ stroke: "#ffd23f", strokeWidth: 5, strokeDasharray: "16 8" }} /><polygon points={rect(0.42)} style={{ fill: "#5d6c7a" }} /></g>;
});

export const WALL_PX = 132;
const quad = (x: number, y: number, w: number, d: number) => points([x, y], [x + w, y], [x + w, y + d], [x, y + d]);
export const Area = ({ x, y, w, d, c }: { x: number; y: number; w: number; d: number; c: string }) => <polygon points={quad(x, y, w, d)} style={{ fill: c }} />;
const cell = (x: number, y: number, k = 1) => { const a = iso(x, y), b = iso(x + k, y), c = iso(x + k, y + k), d = iso(x, y + k); return `M${a.x} ${a.y}L${b.x} ${b.y}L${c.x} ${c.y}L${d.x} ${d.y}Z`; };
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;

export function Tree({ x, y, k = 1, climate, i = 0 }: { x: number; y: number; k?: number; climate?: ClimateId; /** Which of the colors of the season it wears. */ i?: number }) {
  const p = iso(x, y), sets = lookOf(climate).leaves, [c1, c2, c3, c4, c5] = sets[i % sets.length], snow = climate === "snow";
  return <g transform={`translate(${p.x} ${p.y}) scale(${k})`}><ellipse cx={6} cy={2} rx={34} ry={14} fill="#12283c" opacity={0.2} /><path d="M-6 0V-34h12V0Q0 5-6 0Z" fill="#8a5a33" /><path d="M1-34h5V0Q4 3 1 3Z" fill="#6d4526" />
    <circle cx={-15} cy={-46} r={20} fill={c2} /><circle cx={15} cy={-44} r={21} fill={c1} /><circle cx={0} cy={-66} r={24} fill={c3} />
    {snow ? <path d="M-24-66A24 24 0 0 1 24-66Q17-61 11-67 4-59-3-66-11-58-15-65-20-60-24-66ZM-35-48A20 20 0 0 1-20-65Q-16-58-21-52-28-44-35-48ZM35-49A21 21 0 0 0 22-63Q15-57 22-51 29-43 35-49Z" fill={c5} />
      : <><circle cx={-7} cy={-74} r={12} fill={c5} /><circle cx={-20} cy={-52} r={8} fill={c4} /></>}
    {climate === "spring" && i % 3 !== 1 && [[-22, -40], [8, -52], [20, -48], [-4, -58], [10, -74], [-12, -34]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={3.2} fill="#fff" opacity={0.85} />)}</g>;
}
export function Shop({ x, y, w, d, h, c, roof, snow }: { x: number; y: number; w: number; d: number; h: number; c: string; roof: string; /** Snow lies on the roof. */ snow?: boolean }) {
  const s = 0.55, cols = (k: number) => Array.from({ length: Math.floor((k - 0.4) / 1.2) }, (_, i) => 0.4 + i * 1.2), rows = Array.from({ length: Math.floor((h - 0.9) / 1.2) }, (_, i) => 1.1 + i * 1.2);
  return <g>
    <Shape p={box(x, y, 0, w, d, h, c)} /><Shape p={box(x - 0.12, y - 0.12, h, w + 0.24, d + 0.24, 0.28, roof)} />{snow && <Shape p={box(x - 0.16, y - 0.16, h + 0.16, w + 0.32, d + 0.32, 0.3, "#f6fbff")} />}
    {rows.flatMap((z) => [...cols(w).map((u) => <polygon key={`a${u}${z}`} points={points([x + u, y + d, z], [x + u + s, y + d, z], [x + u + s, y + d, z + 0.7], [x + u, y + d, z + 0.7])} fill="#dff3fd" />), ...cols(d).map((u) => <polygon key={`b${u}${z}`} points={points([x + w, y + u, z], [x + w, y + u + s, z], [x + w, y + u + s, z + 0.7], [x + w, y + u, z + 0.7])} fill="#a8d2e8" />)])}
    <polygon points={points([x + 0.2, y + d, 0.72], [x + w - 0.2, y + d, 0.72], [x + w - 0.2, y + d + 0.5, 0.5], [x + 0.2, y + d + 0.5, 0.5])} style={{ fill: snow ? "#eaf3fb" : roof }} />
  </g>;
}
function Lamp({ x, y }: { x: number; y: number }) { const p = iso(x, y); return <g transform={`translate(${p.x} ${p.y})`}><ellipse rx={9} ry={4} fill="#12283c" opacity={0.25} /><path d="M0 0V-96q0-10 12-10h8" fill="none" stroke="#35506b" strokeWidth={4} /><path d="M15-109h16l-3 8H18Z" fill="#35506b" /><ellipse cx={23} cy={-100} rx={7} ry={3} fill="#fff2b0" /></g>; }

/** What a season leaves on the ground: puddles, dry patches, leaves, snow or petals. The spots are always the same, so nothing jumps around. */
function OnGround({ climate, n, a, b }: { climate: ClimateId; n: number; a: number; b: number }) {
  const r = random(climate.length * 97 + 5), far = b + 13, list = (count: number, ok: (x: number, y: number) => boolean) => { const out: { x: number; y: number; i: number; k: number }[] = []; for (let t = 0; out.length < count && t < count * 12; t++) { const x = -13 + r() * (far + 13), y = -13 + r() * (far + 13), k = r(); if (ok(x, y)) { const p = iso(x, y); out.push({ ...p, i: out.length, k }); } } return out; };
  const many = Math.round(n * 1.1), onRoad = (x: number, y: number) => (x > a + 0.6 && x < b - 0.6) !== (y > a + 0.6 && y < b - 0.6), onWalk = (x: number, y: number) => Math.max(x, y) > n + 0.6 && Math.max(x, y) < a - 0.3 && Math.min(x, y) > -1 && Math.abs(Math.min(x, y) - n / 2) > 2.6, inside = (x: number, y: number) => x > -1.8 && y > -1.8 && x < a && y < a, onGrass = (x: number, y: number) => !inside(x, y) && !(x > a - 1.6 && x < b + 1.4) && !(y > a - 1.6 && y < b + 1.4);
  if (climate === "rain") return <g>{[...list(many, onRoad), ...list(4, onWalk)].map((p) => <g key={p.i + p.x} transform={`translate(${p.x} ${p.y}) scale(${0.65 + p.k * 0.7})`}><path d="M-34 1C-33-9-14-15 1-13 18-16 37-8 34 1 33 11 15 12 3 14-14 16-35 11-34 1Z" fill="#7fb4d6" /><path d="M-26 0C-24-7-10-10 2-9 14-11 28-6 26 0 20-4 10-5 0-4-10-5-20-4-26 0Z" fill="#d3ecfa" opacity={0.9} /><ellipse cx={8} cy={5} rx={11} ry={4.500} fill="none" stroke="#fff" strokeWidth={1.6} opacity={0.8} /></g>)}</g>;
  if (climate === "dry") return <g>{list(many * 2, onGrass).map((p) => <g key={p.i} transform={`translate(${p.x} ${p.y}) scale(${0.7 + p.k * 0.8})`}>{p.i % 3 ? <path d="M-8 2q0-9-5-13m9 13v-17m6 17q0-9 5-13" fill="none" stroke={p.i % 2 ? "#b98f2c" : "#a7a233"} strokeWidth={3} strokeLinecap="round" /> : <><path d="M-38 0-14-15 20-13 40 2 12 15-20 13Z" fill="#cfa257" /><path d="M-30 0-8-3 4-12M-8-3 0 9M4 4 26 1 14-9M4 4-8-3" fill="none" stroke="#97682a" strokeWidth={2.2} strokeLinejoin="round" /></>}</g>)}</g>;
  if (climate === "autumn") { const colors = ["#e8742a", "#f0b429", "#c8431a", "#d99a1c"]; return <g>{[...list(many * 5, onGrass), ...list(9, onWalk), ...list(many, onRoad)].map((p) => <path key={`${p.x}${p.y}`} transform={`translate(${p.x} ${p.y}) scale(1 .7) rotate(${p.k * 360}) scale(${0.75 + (p.i % 4) * 0.12})`} d="M-10 0C-5-8 5-8 11 0 5 8-5 8-10 0Z" fill={colors[p.i % 4]} stroke="#7a3a0c" strokeWidth={1} />)}</g>; }
  if (climate === "snow") return <g>
    {[a - 1.3, b + 0.1].flatMap((e) => list(0, onRoad).concat(Array.from({ length: Math.ceil((far + 13) / 1.9) }, (_, i) => { const u = -13 + i * 1.9 + r() * 0.8, side = i % 2 === 0; return { u, side, e, i, k: r() }; }).filter((q) => q.u < a - 2.2 || q.u > b + 1.4).map((q) => ({ ...(q.side ? iso(q.u, q.e + 0.35) : iso(q.e + 0.35, q.u)), i: q.i, k: q.k }))).map((p) => <g key={`${e}${p.x}${p.y}`} transform={`translate(${p.x} ${p.y}) scale(${0.75 + p.k * 0.7})`}><ellipse cy={3} rx={30} ry={11} fill="#a9bfd4" opacity={0.7} /><path d="M-30 2C-28-9-14-8-9-13 0-20 9-12 14-9 24-9 30-3 30 2 20 9-18 9-30 2Z" fill="#fff" /><path d="M-22 3C-10 7 14 7 26 2 20 9-14 9-22 3Z" fill="#cfe0ef" /></g>))}
    {list(many, onRoad).map((p) => <ellipse key={p.i} cx={p.x} cy={p.y} rx={16 + p.k * 24} ry={6 + p.k * 8} fill="#eef5fb" opacity={0.55} />)}</g>;
  return <g>{list(many * 4, onGrass).map((p) => { const c = ["#ff8fc0", "#ffffff", "#ffd84d", "#b48bff"][p.i % 4]; return <g key={p.i} transform={`translate(${p.x} ${p.y}) scale(${0.8 + p.k * 0.5})`}><path d="M0 0v9" stroke="#3d8f2c" strokeWidth={2} />{[[-4, -1], [4, -1], [0, -4], [0, 3]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={3.400} fill={c} />)}<circle r={2.400} fill={p.i % 4 === 2 ? "#e07b00" : "#ffb300"} /></g>; })}
    {[...list(10, onWalk), ...list(many, onRoad)].map((p) => <ellipse key={`${p.x}${p.y}`} cx={p.x} cy={p.y} rx={5} ry={2.800} transform={`rotate(${p.k * 180} ${p.x} ${p.y})`} fill={p.i % 2 ? "#ffc4de" : "#ff9fc8"} />)}</g>;
}
/** Somebody built him on the corner. */
function Snowman({ x, y }: { x: number; y: number }) {
  const p = iso(x, y);
  return <g transform={`translate(${p.x} ${p.y})`} strokeLinecap="round"><ellipse cx={4} cy={0} rx={27} ry={10} fill="#5f7a94" opacity={0.35} /><path d="M-15-34-33-46m6 4-7 1M15-34 32-48m-6 5 7 0" fill="none" stroke="#6d4526" strokeWidth={3} />
    <circle cy={-15} r={19} fill="#fff" /><path d="M17-23A19 19 0 0 1-8 2 22 22 0 0 0 17-23Z" fill="#cfe0ef" /><circle cy={-40} r={14.500} fill="#fff" /><circle cy={-61} r={11.500} fill="#fff" /><path d="M10-66A11.500 11.500 0 0 1-4-50.500 14 14 0 0 0 10-66Z" fill="#cfe0ef" />
    <path d="M-12-51Q0-45 12-51l1 5Q0-39-13-46Z" fill="#e8402c" /><path d="M7-46l7 13-7 1-4-12Z" fill="#c92f1d" /><circle cx={-4} cy={-63} r={1.900} fill="#26333f" /><circle cx={5} cy={-63} r={1.900} fill="#26333f" /><path d="M0-60 12-57 0-56.500Z" fill="#ff8a1f" />{[-40, -33, -16].map((k) => <circle key={k} cy={k} r={2} fill="#26333f" />)}
    <path d="M-13-70h26v4h-26ZM-8-84H8v15H-8Z" fill="#1557a3" /><path d="M-8-73H8v4H-8Z" fill="#ffd23f" /></g>;
}

/** The street corner the garage stands on. */
export const Town = memo(function Town({ n, gate = n, climate }: { climate?: ClimateId; n: number; /** How big the garage itself is, when there is still land to buy around it. */ gate?: number }) {
  const R = Math.max(40, n + 26), a = n + 2.6, b = a + 4.2, mid = (a + b) / 2, look = lookOf(climate), snow = climate === "snow";
  const mown = []; for (let x = -R; x < R + n; x += 4) for (let y = -R; y < R + n; y += 4) if (((x + y) / 4) % 2 === 0) mown.push(cell(x, y, 4));
  const dashes = []; for (let u = -R; u < R + n; u += 2) if (u < a - 1 || u > b) dashes.push(quad(u, mid - 0.07, 1.1, 0.14), quad(mid - 0.07, u, 0.14, 1.1));
  const zebra = [0, 1, 2, 3, 4, 5].flatMap((i) => [quad(a - 1.5, a + 0.35 + i * 0.62, 1.1, 0.34), quad(a + 0.35 + i * 0.62, a - 1.5, 0.34, 1.1)]);
  const trees: [number, number, number?][] = [[-3, 2], [-3.4, 6, 0.85], [-3, 11, 1.1], [2, -3, 0.9], [6.5, -3.3, 1.1], [11, -3], [-3.4, 16, 0.9], [15.5, -3.2], [b + 2.4, 1], [b + 2.6, 6, 0.85], [1, b + 2.4, 0.95], [6, b + 2.6], [b + 2.6, b + 2.6, 1.1], [-7, b + 2.4, 1.1], [b + 2.4, -6, 1.1], [b + 6, 3], [3.5, b + 6], [b + 7, b + 1], [b + 1, b + 7], [11, b + 5.5, 0.9], [b + 5.5, 11, 0.9], [-9, 14], [15, -9], [-14, 18, 1.1], [19, -14, 1.1]];
  // A long garage gets a longer street: more shops behind the walls and more trees along the road.
  const far = Array.from({ length: Math.max(0, Math.ceil((n - 17) / 6.5)) }, (_, i) => 18.5 + i * 6.5); far.forEach((u, i) => trees.push([-3.2, u + 1.5, 0.95], [u + 2, -3.2, 0.9], [b + 2.4, u - 4, 1], [u - 3, b + 2.5, 0.9], ...(i % 2 ? [[b + 6, u, 1.1], [u, b + 6, 1.1]] as [number, number, number][] : [])));
  return (
    <g>
      <path d={mown.join("")} fill={look.mown} />
      <Area x={-1.5} y={-1.5} w={n + 4.1} d={n + 4.1} c={look.walk} /><Area x={-R} y={a - 1.3} w={R * 2 + n} d={1.3} c={look.walk} /><Area x={a - 1.3} y={-R} w={1.3} d={R * 2 + n} c={look.walk} /><Area x={-R} y={b} w={R * 2 + n} d={1.2} c={look.walk} /><Area x={b} y={-R} w={1.2} d={R * 2 + n} c={look.walk} />
      <path d={Array.from({ length: Math.ceil((n + 4) / 2) }, (_, i) => cell(-1.5 + i * 2, a - 1.3, 1.3) + cell(a - 1.3, -1.5 + i * 2, 1.3)).join("")} fill={look.slab} />
      <Area x={-R} y={a} w={R * 2 + n} d={b - a} c={look.road} /><Area x={a} y={-R} w={b - a} d={R * 2 + n} c={look.road} />
      <Area x={-R} y={a} w={R + a} d={0.12} c="#8f9aa5" /><Area x={a} y={-R} w={0.12} d={R + a} c="#8f9aa5" />
      {dashes.map((p) => <polygon key={p} points={p} fill="#ffd23f" />)}{zebra.map((p) => <polygon key={p} points={p} fill="#f4f7fa" />)}
      <Area x={gate / 2 - 2} y={n} w={4} d={a - n} c="#aab5bf" /><Area x={n} y={gate / 2 - 2} w={a - n} d={4} c="#aab5bf" />
      {climate && <OnGround climate={climate} n={n} a={a} b={b} />}
      <Shop x={-9} y={-9} w={5} d={5} h={4.2} c="#ffb45e" roof="#c9482f" snow={snow} /><Shop x={-10} y={-1.5} w={4.5} d={5} h={3} c="#79c7e8" roof="#1557a3" snow={snow} /><Shop x={-1.5} y={-10} w={5} d={4.5} h={3.4} c="#ff9d8a" roof="#8f2f56" snow={snow} />
      <Shop x={-10} y={5.5} w={4.5} d={4.5} h={4.2} c="#f6e0a8" roof="#3c8a34" snow={snow} /><Shop x={5.5} y={-10} w={4.5} d={4.5} h={4.6} c="#b9a3f0" roof="#4a3796" snow={snow} /><Shop x={12} y={-10} w={5} d={4.5} h={2.8} c="#ffe08a" roof="#c9482f" snow={snow} /><Shop x={-10} y={12} w={4.5} d={5} h={2.8} c="#9fe0c0" roof="#1557a3" snow={snow} />
      {far.map((u, i) => <g key={u}><Shop x={-10} y={u} w={4.5} d={5} h={3 + (i % 3) * 0.8} c={["#ffb45e", "#b9a3f0", "#79c7e8"][i % 3]} roof={["#8f2f56", "#c9482f", "#3c8a34"][i % 3]} snow={snow} /><Shop x={u} y={-10} w={5} d={4.5} h={4.2 - (i % 3) * 0.6} c={["#9fe0c0", "#ff9d8a", "#f6e0a8"][i % 3]} roof={["#1557a3", "#4a3796", "#c9482f"][i % 3]} snow={snow} /></g>)}
      {trees.sort((p, q) => p[0] + p[1] - q[0] - q[1]).map(([x, y, k], i) => <Tree key={`${x},${y}`} x={x} y={y} k={k} climate={climate} i={i} />)}
      {snow && <Snowman x={b + 2.3} y={b + 0.5} />}
      <Lamp x={-2} y={a - 0.4} /><Lamp x={a - 0.4} y={-2} />
    </g>
  );
});

/** The empty plot around the garage, from `n` to `next`: bare ground, a rope around it, and the way in. */
const Land = memo(function Land({ n, next, climate }: { n: number; next: number; climate?: ClimateId }) {
  const look = lookOf(climate);
  const d = next - n, e = next - 0.25, spots = Array.from({ length: next * 2 }, (_, i) => { const along = (i * 1.7 + 0.6) % (next - 1), deep = n + 0.35 + ((i * 0.83) % 1) * (d - 0.9); return i % 2 ? [along, deep] : [deep, along]; }).filter(([x, y]) => Math.abs((x > y ? y : x) - n / 2) > 2.4);
  const post = (x: number, y: number) => <Shape key={`${x}${y}`} p={box(x - 0.07, y - 0.07, 0, 0.14, 0.14, 0.62, "#c98b4e")} />, rope = (z: number) => { const q = [[e, 0.25], [e, n / 2 - 2.1], [e, n / 2 + 2.1], [e, e], [n / 2 + 2.1, e], [n / 2 - 2.1, e], [0.25, e]].map(([x, y]) => iso(x, y, z)); return `M${q[0].x} ${q[0].y}L${q[1].x} ${q[1].y}M${q[2].x} ${q[2].y}L${q[3].x} ${q[3].y}L${q[4].x} ${q[4].y}M${q[5].x} ${q[5].y}L${q[6].x} ${q[6].y}`; };
  return (
    <g>
      <Area x={n} y={0} w={d} d={next} c={look.dirt} /><Area x={0} y={n} w={n} d={d} c={look.dirt} /><path d={Array.from({ length: next }, (_, i) => (i % 2 ? "" : cell(n, i, 1) + cell(i, n, 1))).join("")} fill={look.dirtLight} />
      <Area x={n / 2 - 2} y={n} w={4} d={d} c="#aab5bf" /><Area x={n} y={n / 2 - 2} w={d} d={4} c="#aab5bf" />
      {spots.map(([x, y], i) => { const p = iso(x, y); return i % 5 === 4 ? <ellipse key={i} cx={p.x} cy={p.y} rx={7} ry={4} fill="#a98450" /> : <path key={i} d={`M${p.x - 6} ${p.y}q1-8-2-12m8 12v-15m6 15q-1-8 2-12`} stroke={i % 3 ? "#5fae3b" : "#7cc653"} strokeWidth={3} strokeLinecap="round" fill="none" />; })}
      <path d={rope(0.52)} stroke="#fff" strokeWidth={3} fill="none" /><path d={rope(0.52)} stroke="#e8402c" strokeWidth={3} strokeDasharray="9 9" fill="none" />
      {[[e, 0.25], [e, n / 2 - 2.1], [0.25, e], [n / 2 - 2.1, e], [e, n / 2 + 2.1], [n / 2 + 2.1, e], [e, e]].map(([x, y]) => post(x, y))}
    </g>
  );
});
/** The garage and the plot for sale around it, for the window that sells it. */
export function LandPicture({ n, next, floor, wall, className }: { n: number; next: number; floor: cat.RoomStyleId<"floor">; wall: cat.RoomStyleId<"wall">; className?: string }) {
  const w = (next + 0.6) * 2 * TILE, up = WALL * 39 + 14;
  return <svg aria-hidden viewBox={`${-w / 2} ${-up} ${w} ${up + next * TILE + 14}`} className={className}><Land n={n} next={next} /><Shell n={n} floor={floor} wall={wall} /></svg>;
}

/** Writing on a wall, in pixels, leaning with it. */
const Lettering = ({ u, z, size, children, fill }: { u: number; z: number; size: number; children: string; fill: string }) => <text transform={`translate(${u} ${z}) scale(${1 / TILE} ${-1 / 39})`} textAnchor="middle" fontSize={size} fill={fill} style={{ fontFamily: '"Lilita One", sans-serif' }}>{children}</text>;
const Window = ({ u, dark }: { u: number; dark?: boolean }) => <g><path d={rect(u, 1.4, 1.7, 1.25)} fill="#fff" /><path d={rect(u + 0.1, 1.5, 0.7, 1.05) + rect(u + 0.9, 1.5, 0.7, 1.05)} fill={dark ? "#7cc3e6" : "#a5dcf5"} /><path d={`M${u + 0.2} 1.6l.25 .8h.2l-.25-.8ZM${u + 1} 1.6l.25 .8h.2l-.25-.8Z`} fill="#fff" opacity={0.7} /></g>;

/** Where the name sign hangs on the right wall. */
export const signSpan = (n: number, name: string): [number, number] => { const wide = Math.min(8, Math.max(5, name.length * 0.42 + 2)), mid = n / 2 + 1.2; return [mid - wide / 2 - 0.12, mid + wide / 2 + 0.12]; };

/** The floor and the two back walls, standing on their own. Small ones have no roller door. */
export const Shell = memo(function Shell({ n, floor, wall, name, children }: { n: number; floor: cat.RoomStyleId<"floor">; wall: cat.RoomStyleId<"wall">; name?: string; children?: ReactNode }) {
  const door = n / 2 - 2, [from, to] = signSpan(n, name ?? ""), sign = to - from - 0.24, mid = (from + to) / 2, dealer = (wall as string) === "dealer", floorAt = `matrix(${TILE} ${TILE / 2} ${-TILE} ${TILE / 2} 0 0)`;
  return (
    <g>
      <polygon points={points([0, n], [n, n], [n, n, -0.2], [0, n, -0.2])} fill="#7d8b98" /><polygon points={points([n, 0], [n, n], [n, n, -0.2], [n, 0, -0.2])} fill="#64727f" />
      <g transform={floorAt}>{floors[floor](n)}</g>
      {children}
      <polygon points={points([0, 0], [0.9, 0], [0.9, 0.9], [0.9, n], [0, n])} fill="#12283c" opacity={0.08} />
      <g transform={`matrix(${TILE} ${-TILE / 2} 0 -39 ${-TILE * n} ${(TILE / 2) * n})`}>
        {walls[wall](n, false)}
        {dealer && <><path d={rect(1, 0.22, n - 2, 2.02)} fill="#1d2126" /><path d={Array.from({ length: 5 }, (_, i) => rect(1.1 + (i * (n - 2.1)) / 5, 0.32, (n - 2.1) / 5 - 0.1, 1.82)).join("")} fill="#bfe6f7" /><path d={Array.from({ length: 5 }, (_, i) => { const u = 1.25 + (i * (n - 2.1)) / 5; return `M${u} 0.32h0.45l0.75 1.82h-0.45Z`; }).join("")} fill="#fff" opacity={0.6} /></>}
        {n >= 10 && !dealer && <><path d={rect(door - 0.15, 0, 4.3, 2.45)} fill="#ffd23f" /><path d={rect(door, 0, 4, 2.3)} fill="#c3d0dc" /><path d={Array.from({ length: 9 }, (_, i) => rect(door, 0.1 + i * 0.25, 4, 0.18)).join("")} fill="#e6edf3" /><path d={rect(door + 1.7, 0.16, 0.6, 0.09)} fill="#12283c" />
          {[0.8, ...(n >= 14 ? [2.9] : []), n - 2.6, ...(n >= 14 ? [n - 4.7] : []), ...(n >= 20 ? [5, n - 6.8] : []), ...(n >= 28 ? [7.1, n - 8.9] : [])].map((u) => <Window key={u} u={u} />)}</>}
      </g>
      <g transform={`matrix(${TILE} ${TILE / 2} 0 -39 0 0)`}>
        {walls[wall](n, true)}
        {name && <><path d={rect(mid - sign / 2 - 0.12, 1.42, sign + 0.24, 1.32)} fill="#ffd23f" /><path d={rect(mid - sign / 2, 1.5, sign, 1.16)} fill="#0c3c74" />
          <Lettering u={mid} z={2.24} size={13} fill="#ffd23f">{dealer ? "DEALER" : "GARASI"}</Lettering><Lettering u={mid} z={1.66} size={Math.min(24, (sign * 32 * 1.7) / Math.max(4, name.length))} fill="#ffffff">{name}</Lettering></>}
        {n >= 12 && !dealer && [n - 2.2, ...(n >= 20 ? [n - 4.3, 0.9] : []), ...(n >= 24 ? [3, n - 6.4] : []), ...(n >= 28 ? [5.1, n - 8.5] : [])].map((u) => <Window key={u} u={u} dark />)}
      </g>
      <polygon points={points([0, 0, WALL], [n, 0, WALL], [n, -0.3, WALL], [-0.3, -0.3, WALL], [-0.3, n, WALL], [0, n, WALL])} fill="#fff" />
      <polygon points={points([0, n, 0], [-0.3, n, 0], [-0.3, n, WALL], [0, n, WALL])} fill="#dbe6ef" /><polygon points={points([n, 0, 0], [n, -0.3, 0], [n, -0.3, WALL], [n, 0, WALL])} fill="#b9c9d6" />
    </g>
  );
});
/** A corner of the garage in one floor and one wall, for the shop. */
export function RoomPicture({ floor, wall, n = 4, className }: { floor: cat.RoomStyleId<"floor">; wall: cat.RoomStyleId<"wall">; n?: number; className?: string }) {
  const w = (n + 0.4) * 2 * TILE, up = WALL * 39 + 14;
  return <svg aria-hidden viewBox={`${-w / 2} ${-up} ${w} ${up + n * TILE + 14}`} className={className}><Shell n={n} floor={floor} wall={wall} /></svg>;
}
/** Something to clean up on one tile. The middle of the tile is the origin. */
export function Mess({ kind }: { kind: "oil" | "leaves" }) {
  if (kind === "oil") return <g><path d="M-30 1C-28-10-10-14 2-12c14 2 30 2 29 11 0 8-14 8-22 12-9 4-20 3-24-2-6-2-16-2-15-8Z" fill="#23242e" opacity=".88" /><path d="M-18-2c4-5 12-7 20-6" fill="none" stroke="#8fa6ff" strokeWidth="3" strokeLinecap="round" opacity=".8" /><path d="M4 5c6 1 12-1 15-4" fill="none" stroke="#f0a0e0" strokeWidth="2.5" strokeLinecap="round" opacity=".7" /><ellipse cx="33" cy="10" rx="4" ry="2" fill="#23242e" opacity=".88" /></g>;
  return <g stroke="#5c3209" strokeWidth="1.5" strokeLinejoin="round">{([[-22, 0, 20, "#e8892a"], [-8, -7, -30, "#d9541e"], [6, -3, 60, "#f0b429"], [20, 1, -10, "#e8892a"], [-12, 7, 80, "#f0b429"], [4, 8, 10, "#c8431a"], [16, -8, 130, "#d9541e"]] as const).map(([x, y, a, c], i) => <path key={i} transform={`translate(${x} ${y}) scale(1 .7) rotate(${a})`} d="M-10 0C-5-8 5-8 11 0 5 8-5 8-10 0ZM-10 0H6" fill={c} />)}</g>;
}
/** The street with the garage on it. */
export const Room = memo(function Room({ n, next, grid, name, floor, wall, season, climate, part }: { climate?: ClimateId; /** Only the street, or only the garage, for when the weather passes between them. */ part?: "street" | "garage"; season?: SeasonId; n: number; /** The size after the next plot, while there is one for sale. */ next?: number; grid: boolean; name: string; floor: cat.RoomStyleId<"floor">; wall: cat.RoomStyleId<"wall"> }) {
  const lines = Array.from({ length: n + 1 }, (_, i) => { const [a, b, c, d] = [iso(i, 0), iso(i, n), iso(0, i), iso(n, i)]; return `M${a.x} ${a.y}L${b.x} ${b.y}M${c.x} ${c.y}L${d.x} ${d.y}`; }).join("");
  return <g>{part !== "garage" && <><Town n={next ?? n} gate={n} climate={climate} />{next && <Land n={n} next={next} climate={climate} />}</>}{part !== "street" && <><Shell n={n} floor={floor} wall={wall} name={name}>{grid && <path d={lines} fill="none" stroke={["showroom", "epoxy", "finish"].includes(floor) ? "#fff" : "#1557a3"} strokeWidth={1.2} opacity={0.45} />}</Shell>{season && <Festive n={n} edge={next} season={season} name={name} />}</>}</g>;
});
