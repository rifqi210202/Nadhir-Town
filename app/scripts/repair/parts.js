// The car workshop in 3D, without a camera: ten bays in two rows of five, each with a lift in the floor, seen from the corner where the noses point. The noses point to +x, and metres are metres.
// The picture (render.mjs) and the live view in the game (live.js) both build it from here.
import * as THREE from "three";
import { hose } from "../ac/tools.js";
import { letters } from "../carwash/parts.js";
import { ball, box, bush, dice, group, mat, place, put, tree, tube } from "../towns/toys.js";
import { tool } from "./tools.js";

export const WIDE = 3.7, PITCH = 7.7, ROWS = 2, SIDE = 5;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), TINTS = ["#e8402c", "#1f8be0"], RED = "#c92f22", CREAM = "#fff3dc", lit = (c, k = 0.9) => mat(c, { emissive: c, emissiveIntensity: k });
/** The middle of each bay on the ground: 1 to 5 in the row nearest to you, 6 to 10 behind it, from left to right. */
export const BAYS = many(ROWS * SIDE, (i) => [(0.5 - Math.floor(i / SIDE)) * PITCH, (2 - (i % SIDE)) * WIDE]);
export const SHIRTS = ["#e8402c", "#1f6fc4", "#ffb31f", "#2fa85a", "#7a5cd6"];

/** The giant tyre on the roof, with a face: everybody finds the workshop by it. */
const tyre = () => group(put(new THREE.TorusGeometry(0.98, 0.42, 20, 56), "#262d34", [0, 0, 0], { ry: Math.PI / 2, s: [1, 1, 1.15] }), many(26, (i) => { const a = (i / 26) * Math.PI * 2; return put(new THREE.BoxGeometry(0.62, 0.14, 0.13), "#39434d", [0, Math.cos(a) * 1.4, Math.sin(a) * 1.4], { rx: a }); }), put(new THREE.CylinderGeometry(0.72, 0.72, 0.5, 40), "#dfe5ea", [0, 0, 0], { rz: Math.PI / 2 }), put(new THREE.TorusGeometry(0.66, 0.06, 10, 44), "#9aa7b3", [0.27, 0, 0], { ry: Math.PI / 2 }),
  [-1, 1].map((k) => [ball(0.17, "#ffffff", [0.28, 0.16, k * 0.25], { s: [0.5, 1.15, 1] }), ball(0.09, "#20262d", [0.36, 0.14, k * 0.23], { s: [0.5, 1.15, 1] }), ball(0.1, "#ff9a8a", [0.27, -0.16, k * 0.42], { s: [0.4, 0.7, 1] })]), put(new THREE.TorusGeometry(0.22, 0.045, 8, 22, Math.PI), "#20262d", [0.28, -0.14, 0], { ry: Math.PI / 2, rx: Math.PI }));
const wrench = (k, c) => group(box(0.12, 2 * k, 0.24 * k, c, [0, -k, 0], { r: 0.05 }), [-1, 1].map((s) => [put(new THREE.TorusGeometry(0.28 * k, 0.11 * k, 10, 26, s > 0 ? 4.4 : Math.PI * 2), c, [0, s * 1.15 * k, 0], { ry: Math.PI / 2, rx: s > 0 ? -2.2 : 0 })]));
const drum = (x, z, c, y = 0) => [tube(0.3, 0.3, 0.8, c, [x, y, z]), [0.24, 0.52].map((h) => tube(0.315, 0.315, 0.05, "#ffffff", [x, y + h, z])), tube(0.08, 0.08, 0.05, "#26303a", [x + 0.12, y + 0.8, z])];
const pile = (x, z, n) => many(n, (i) => [put(new THREE.TorusGeometry(0.33, 0.15, 10, 26), "#262d34", [x + (i % 2) * 0.04, 0.14 + i * 0.28, z], { rx: Math.PI / 2 }), tube(0.21, 0.21, 0.16, i % 2 ? "#9aa7b3" : "#39434d", [x + (i % 2) * 0.04, 0.05 + i * 0.28, z])]);
/** The red cabinet with drawers that stands at the tail of a bay. */
const drawers = (x, z, c) => [box(0.46, 1.02, 0.78, c, [x, 0.06, z], { r: 0.06 }), many(4, (i) => [box(0.03, 0.19, 0.68, "#ffffff", [x + 0.235, 0.14 + i * 0.225, z], { r: 0.015 }), box(0.03, 0.04, 0.3, "#59636e", [x + 0.255, 0.23 + i * 0.225, z], { r: 0.01 })]), box(0.5, 0.06, 0.82, "#39434d", [x, 1.07, z], { r: 0.02 })];

/** The whole shop. The camera looks from +x +z, so nothing high stands there. */
export function station(seed = 47) {
  const r = dice(seed), long = WIDE * SIDE, L = long / 2, deep = PITCH * ROWS, D = deep / 2, X = -D - 1.3, tile = (x, z, w, d, c, y = 0) => box(w, 0.02, d, c, [x, y - 0.02, z], { r: 0.004, shade: false });
  return group(
    box(84, 0.1, 74, "#8ed65f", [0, -0.24, 0], { r: 0.01, shade: false }), box(deep + 5.6, 0.2, long + 5.6, "#e3eaf0", [-0.6, -0.23, -0.4], { r: 0.06, shade: false }), box(deep + 5, 0.12, long + 5, "#b3bac1", [-0.6, -0.13, -0.4], { r: 0.03, shade: false }),
    box(4.6, 0.05, 74, "#5f6a76", [D + 5, -0.17, 0], { r: 0.01, shade: false }), many(23, (i) => box(0.14, 0.02, 1.1, "#ffd23f", [D + 5, -0.12, -22 + i * 2], { r: 0.005, shade: false })),
    // Bays: a checked floor with lines in the color of the row, the lift in the middle, a cabinet with tools at the tail, and the number on a post at the nose.
    BAYS.map(([x, z], i) => { const c = TINTS[Math.floor(i / SIDE)], back = x - 3.35, e = z - WIDE / 2 + 0.52; return [box(6.4, 0.03, WIDE - 0.12, "#cfd6dc", [x, -0.03, z], { r: 0.01, shade: false }), many(8, (a) => many(4, (k) => (a + k) % 2 === 0 && tile(x - 2.76 + a * 0.79, z - 1.28 + k * 0.855, 0.79, 0.855, "#e9edf0", 0.012))), [-1, 1].map((k) => tile(x, z + k * (WIDE / 2 - 0.06), 6.4, 0.1, c, 0.02)), tile(x - 3.15, z, 0.1, WIDE - 0.14, c, 0.02),
      tile(x - 0.3, z, 3.9, 1.72, "#59636e", 0.022), [-1, 1].map((k) => box(3.6, 0.05, 0.42, "#ffc21f", [x - 0.3, 0.01, z + k * 0.55], { r: 0.02, shade: false })), drawers(back + 0.35, e, c), box(0.12, 1.5, 0.12, "#8a97a4", [back + 0.2, 0, z + WIDE / 2 - 0.42], { r: 0.03 }), box(0.2, 0.36, 0.44, c, [back + 0.24, 1.3, z + WIDE / 2 - 0.42], { r: 0.06 }), hose([[back + 0.36, 1.34, z + WIDE / 2 - 0.42], [back + 0.6, 0.5, z + WIDE / 2 - 0.36], [back + 0.9, 0.05, z + WIDE / 2 - 0.3], [back + 1.5, 0.05, z + WIDE / 2 - 0.34]], "#ffb31f", 0.035), sign(i + 1, c, x + 3.25, z)]; }),
    // The letter of both rows on a board at the left end.
    many(ROWS, (i) => { const x = (0.5 - i) * PITCH, c = TINTS[i], z = -L - 0.8; return [tube(0.07, 0.07, 2.1, "#8a97a4", [x, -0.03, z]), box(0.16, 1.1, 1.1, c, [x, 1.9, z], { r: 0.12 }), letters("AB"[i], 0.86, 0.86, c, "#ffffff", [x + 0.09, 2.45, z], Math.PI / 2), pile(x - 1.4, z, 3), pile(x - 2.3, z - 0.1, 2)]; }),
    // The house at the back: cream with a red base, the name between two wrenches, a striped awning, shelves, and the tyre on the roof.
    box(2.6, 3.9, long + 1.6, CREAM, [X - 1, -0.03, 0], { r: 0.12 }), box(2.72, 0.8, long + 1.7, RED, [X - 1, -0.03, 0], { r: 0.06 }), box(3, 0.36, long + 2.1, RED, [X - 1, 3.82, 0], { r: 0.1 }), many(34, (i) => put(new THREE.BoxGeometry(1.05, 0.05, 0.6), i % 2 ? "#ffffff" : "#e8402c", [X + 0.72, 3.22, -L - 0.55 + i * 0.6], { rz: -0.42 })).slice(0, Math.floor((long + 1.4) / 0.6)),
    box(0.26, 1.9, 12.4, RED, [X + 0.55, 4.3, 0.9], { r: 0.14 }), box(0.06, 1.62, 12, "#ffffff", [X + 0.68, 4.44, 0.9], { r: 0.05 }), letters("BENGKEL SUMBER WARAS", 9.2, 1.5, "#ffffff", RED, [X + 0.72, 5.25, 0.9], Math.PI / 2), [-3.8, 5.6].map((z) => tube(0.08, 0.08, 0.4, "#59636e", [X + 0.45, 4.05, z])), [-4.45, 6.25].map((z) => place(wrench(0.5, "#5d6975"), X + 0.78, 5.25, z)), place(tyre(), X - 0.8, 5.62, -L + 1.5, { s: 1.02 }), box(1, 0.3, 1.9, "#8a97a4", [X - 0.8, 4.12, -L + 1.5], { r: 0.06 }),
    // Cans of oil on the roof, and shelves with parts under the awning.
    [6, 7.4].map((z, i) => place(group(box(0.9, 1.15, 0.62, i ? "#1f6fc4" : "#ffc21f", [0, 0, 0], { r: 0.12 }), tube(0.13, 0.13, 0.16, RED, [0.2, 1.14, 0]), box(0.04, 0.6, 0.44, "#ffffff", [0.45, 0.26, 0], { r: 0.02 }), ball(0.13, "#26303a", [0.47, 0.5, 0], { s: [0.4, 1.2, 1] })), X - 1.1, 4.16, z + 1.1)),
    [-6, -2, 2, 6].map((z, k) => [box(0.12, 2, 3.3, "#ffffff", [X + 0.34, 0.85, z], { r: 0.05 }), box(0.06, 1.8, 3.1, "#3a4654", [X + 0.39, 0.95, z], { r: 0.02 }), [1.02, 1.9].map((y, j) => [box(0.36, 0.05, 3, "#ffffff", [X + 0.52, y, z], { r: 0.01 }), many(3, (i) => place(tool(["oil", "disc", "shock", "belt", "gearbox", "exhaust", "radiator", "injector", "wheel", "engine", "jack", "toolbox"][(k * 5 + j * 3 + i) % 12]), X + 0.58, y + 0.05, z - 1 + i, { s: 0.6, ry: Math.PI / 2 }))])]),
    // The left end: the workbench, drums of oil, an engine on its stand, and the meter for the prepaid electricity.
    box(5.2, 0.9, 1, "#8a5a34", [-D + 3.2, -0.03, -L - 2.9], { r: 0.05 }), box(5.4, 0.12, 1.15, "#e0a25e", [-D + 3.2, 0.86, -L - 2.9], { r: 0.03 }), ["toolbox", "gearbox", "welder", "aligner", "paint"].map((k, i) => place(tool(k), -D + 1.1 + i * 1.05, 0.98, -L - 2.85, { s: 0.72 })), box(5.2, 1.5, 0.12, RED, [-D + 3.2, 1, -L - 3.5], { r: 0.04 }), many(9, (i) => box(0.1, 0.5 + (i % 3) * 0.12, 0.05, ["#dfe6ee", "#ffc21f", "#2fb8e8"][i % 3], [-D + 1 + i * 0.55, 1.75, -L - 3.42], { r: 0.03 })),
    place(tool("engine"), 2.2, 0, -L - 2.6, { s: 1.15 }), drum(3.9, -L - 2.9, "#1f6fc4"), drum(4.6, -L - 2.75, RED), drum(4.2, -L - 2.25, "#2fa85a"), box(0.9, 1.7, 0.4, "#f4f7fa", [5.9, -0.03, -L - 2.6], { r: 0.06 }), box(0.56, 0.34, 0.05, "#20262d", [5.9, 1.14, -L - 2.4], { r: 0.02 }), box(0.48, 0.24, 0.05, lit("#b9f2c8", 0.5), [5.9, 1.19, -L - 2.38], { r: 0.02 }), many(9, (i) => box(0.1, 0.08, 0.04, "#59636e", [5.76 + (i % 3) * 0.14, 0.66 + Math.floor(i / 3) * 0.13, -L - 2.4], { r: 0.015 })),
    [[D + 1.9, L + 1.4, 1], [D + 1.8, -L - 1.8, 1.1], [X - 1.6, L + 2.8, 1.7], [X - 1.4, -L - 3.4, 1.7], [-5.4, -L - 5.4, 1.5], [1.4, -L - 5, 1.5], [7, -L - 4.6, 1.4], [X - 4.4, 3, 1.9], [X - 4.6, -5, 1.8]].map(([x, z, k]) => place(tree(r, k), x, -0.15, z)), [[D + 1.9, 2.4], [D + 1.9, 6], [-4, L + 1.6], [2.4, L + 1.7]].map(([x, z]) => place(bush(r, 0.9), x, -0.1, z)));
}
/** The lift under a vehicle, one metre high: two pairs of scissors and two yellow rails on top. Everything between is stretched by live.js. */
export const scissors = () => group([-1, 1].map((k) => [-0.75, 0.75].map((x) => [1, -1].map((s) => put(new THREE.BoxGeometry(1.68, 0.1, 0.07), "#1f6fc4", [x, 0.5, k * 0.55 + s * 0.05], { rz: s * 0.62 })))));
export const rails = () => group([-1, 1].map((k) => [box(3.6, 0.09, 0.44, "#ffc21f", [0, 0, k * 0.55], { r: 0.02 }), many(6, (i) => box(0.12, 0.02, 0.44, "#39434d", [-1.5 + i * 0.6, 0.085, k * 0.55], { r: 0.005 }))]));
/** The number of a bay on a little post at its nose. */
const sign = (n, c, x, z) => { const at = z - WIDE / 2 + 0.36; return [tube(0.035, 0.035, 0.5, "#8a97a4", [x, 0, at]), box(0.1, 0.46, 0.6, c, [x, 0.42, at], { r: 0.05 }), letters(String(n), 0.5, 0.36, c, "#ffffff", [x + 0.054, 0.65, at], Math.PI / 2)]; };
