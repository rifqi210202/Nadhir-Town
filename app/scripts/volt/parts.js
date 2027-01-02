// The car electrics shop in 3D, without a camera: ten bays in two rows of five, seen from the corner where the noses point. The noses point to +x, and metres are metres.
// The picture (render.mjs) and the live view in the game (live.js) both build it from here.
import * as THREE from "three";
import { hose } from "../ac/tools.js";
import { letters } from "../carwash/parts.js";
import { ball, box, bush, dice, group, mat, place, put, tree, tube } from "../towns/toys.js";
import { bigBolt, lampModel, LAMPS, tool } from "./tools.js";

export const WIDE = 3.5, PITCH = 7.4, ROWS = 2, SIDE = 5;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), TINTS = ["#ffb800", "#1f8be0"], NAVY = "#1d2b4f", GOLD = "#ffcf33", lit = (c, k = 0.9) => mat(c, { emissive: c, emissiveIntensity: k });
/** The middle of each bay on the ground: 1 to 5 in the row nearest to you, 6 to 10 behind it, from left to right. */
export const BAYS = many(ROWS * SIDE, (i) => [(0.5 - Math.floor(i / SIDE)) * PITCH, (2 - (i % SIDE)) * WIDE]);
export const SHIRTS = ["#ffb31f", "#1f8be0", "#e8407a", "#2fa85a", "#7a5cd6"];

/** The giant light bulb on the roof: everybody finds the shop by it. */
const bulb = () => group(tube(0.5, 0.58, 0.3, "#59636e", [0, 0, 0]), many(4, (i) => put(new THREE.TorusGeometry(0.47, 0.085, 10, 34), i % 2 ? "#b9c3cd" : "#e1e8ee", [0, 0.36 + i * 0.15, 0], { rx: Math.PI / 2 })), tube(0.45, 0.45, 0.66, "#cbd4dc", [0, 0.24, 0]), put(new THREE.SphereGeometry(1.05, 40, 28), mat("#ffe56b", { emissive: "#ffd21f", emissiveIntensity: 0.55, roughness: 0.12 }), [0, 1.88, 0]), tube(0.78, 0.48, 0.5, mat("#ffe56b", { emissive: "#ffd21f", emissiveIntensity: 0.55, roughness: 0.12 }), [0, 0.82, 0]), [-1, 1].map((k) => [ball(0.15, "#20262d", [0.86, 2.02, k * 0.36], { s: [0.6, 1.3, 1] }), ball(0.05, "#ffffff", [0.96, 2.1, k * 0.34]), ball(0.13, "#ff9a5c", [0.84, 1.68, k * 0.56], { s: [0.5, 0.6, 1] })]), put(new THREE.TorusGeometry(0.2, 0.04, 8, 20, Math.PI), "#20262d", [0.96, 1.74, 0], { ry: Math.PI / 2, rz: 0, rx: Math.PI }));
const sun = (x, y, z) => place(group(box(1.7, 0.08, 1.2, "#dfe6ee", [0, 0, 0], { r: 0.02 }), many(6, (i) => box(0.5, 0.03, 0.52, mat("#16307c", { roughness: 0.15, metalness: 0.35 }), [-0.54 + (i % 3) * 0.54, 0.08, -0.28 + Math.floor(i / 3) * 0.56], { r: 0.01 }))), x, y, z);

/** The whole shop. The camera looks from +x +z, so nothing high stands there. */
export function station(seed = 31) {
  const r = dice(seed), long = WIDE * SIDE, L = long / 2, deep = PITCH * ROWS, D = deep / 2, X = -D - 1.3, tile = (x, z, w, d, c, y = 0) => box(w, 0.02, d, c, [x, y - 0.02, z], { r: 0.004, shade: false });
  return group(
    box(80, 0.1, 70, "#8ed65f", [0, -0.24, 0], { r: 0.01, shade: false }), box(deep + 5.6, 0.2, long + 5.6, "#e3eaf0", [-0.6, -0.23, -0.4], { r: 0.06, shade: false }), box(deep + 5, 0.12, long + 5, "#a9b3c0", [-0.6, -0.13, -0.4], { r: 0.03, shade: false }),
    box(4.6, 0.05, 70, "#5f6a76", [D + 5, -0.17, 0], { r: 0.01, shade: false }), many(22, (i) => box(0.14, 0.02, 1.1, "#ffd23f", [D + 5, -0.12, -21 + i * 2], { r: 0.005, shade: false })),
    // Bays: a dark workshop floor with lines in the color of the row, a pillar with power at the tail, and the number on a post at the nose.
    BAYS.map(([x, z], i) => { const c = TINTS[Math.floor(i / SIDE)], back = x - 3.15, e = z - WIDE / 2 + 0.3; return [box(6, 0.03, WIDE - 0.12, "#6b7787", [x, -0.03, z], { r: 0.01, shade: false }), many(4, (a) => tile(x - 2.2 + a * 1.47, z, 1.4, WIDE - 0.5, a % 2 ? "#778496" : "#838fa0", 0.012)), [-1, 1].map((k) => tile(x, z + k * (WIDE / 2 - 0.06), 6, 0.1, c, 0.02)), tile(x - 2.95, z, 0.1, WIDE - 0.14, c, 0.02),
      box(0.34, 1.5, 0.5, NAVY, [back + 0.3, 0, e], { r: 0.08 }), box(0.06, 0.3, 0.34, lit("#39e07a", 0.7), [back + 0.47, 1.04, e], { r: 0.02 }), box(0.06, 0.12, 0.12, "#ffc21f", [back + 0.47, 0.72, e - 0.1], { r: 0.02 }), box(0.06, 0.12, 0.12, "#e8402c", [back + 0.47, 0.72, e + 0.1], { r: 0.02 }), hose([[back + 0.46, 0.5, e], [back + 0.8, 0.1, e + 0.1], [back + 1.3, 0.04, e + 0.02], [back + 1.7, 0.05, e + 0.2]], "#ff8a1c", 0.035), sign(i + 1, c, x + 3.1, z)]; }),
    // The letter of both rows on a board at the left end.
    many(ROWS, (i) => { const x = (0.5 - i) * PITCH, c = TINTS[i], z = -L - 0.8; return [tube(0.07, 0.07, 2.1, "#8a97a4", [x, -0.03, z]), box(0.16, 1.1, 1.1, c, [x, 1.9, z], { r: 0.12 }), letters("AB"[i], 0.86, 0.86, c, i ? "#ffffff" : NAVY, [x + 0.09, 2.45, z], Math.PI / 2), place(tool("battery"), x - 1.2, 0, z, { s: 0.7 }), place(tool("battery"), x - 2.1, 0, z + 0.05, { s: 0.7 })]; }),
    // The house at the back: yellow with a checked band, the name, a wall full of lamps, the bulb and the solar panels.
    box(2.6, 3.9, long + 1.6, GOLD, [X - 1, -0.03, 0], { r: 0.12 }), box(2.72, 0.8, long + 1.7, NAVY, [X - 1, -0.03, 0], { r: 0.06 }), box(3, 0.36, long + 2.1, NAVY, [X - 1, 3.82, 0], { r: 0.1 }), many(40, (i) => box(0.05, 0.24, 0.24, i % 2 ? NAVY : "#ffffff", [X + 0.31, 3.2 + (i % 4 < 2 ? 0 : 0.25), -L - 0.5 + i * 0.47], { r: 0.01 })),
    box(0.26, 1.9, 11, NAVY, [X + 0.55, 4.3, 0.7], { r: 0.14 }), letters("SETRUM JAYA", 8.4, 1.5, NAVY, "#ffffff", [X + 0.7, 5.25, 0], Math.PI / 2), [-3.8, 5.2].map((z) => tube(0.08, 0.08, 0.4, "#59636e", [X + 0.45, 4.05, z])), place(group(bigBolt(0.72, lit("#ffd21f", 0.5), [0, 0, 0], 0.08)), X + 0.72, 5.25, 5.3, { ry: Math.PI / 2 }), place(bulb(), X - 0.9, 4.1, -L + 0.9, { s: 1.06, ry: -0.6 }), [4.9, 6.9].map((z) => sun(X - 1.1, 4.3, z - 9 + 3.6)), 
    // Shelves with lamps of every quality behind glass.
    [-5.4, -0.6, 4.2].map((z, k) => [box(0.12, 2.1, 4, "#ffffff", [X + 0.34, 0.85, z], { r: 0.05 }), box(0.06, 1.9, 3.8, "#26344f", [X + 0.39, 0.95, z], { r: 0.02 }), [1.02, 1.95].map((y, j) => [box(0.34, 0.05, 3.7, "#ffffff", [X + 0.5, y, z], { r: 0.01 }), many(3, (i) => place(lampModel(LAMPS[(k * 6 + j * 3 + i) % LAMPS.length], (k + j + i) % 4), X + 0.56, y + 0.05, z - 1.2 + i * 1.2, { s: 0.72, ry: Math.PI / 2 }))])]),
    // The left end: the workbench with tools, and the cabinet for the electricity.
    box(5.2, 0.9, 1, "#8a5a34", [-D + 3.2, -0.03, -L - 2.9], { r: 0.05 }), box(5.4, 0.12, 1.15, "#e0a25e", [-D + 3.2, 0.86, -L - 2.9], { r: 0.03 }), ["meter", "alternator", "scanner", "harness", "motor"].map((k, i) => place(tool(k), -D + 1.1 + i * 1.05, 0.98, -L - 2.85, { s: 0.72 })), box(5.2, 1.5, 0.12, NAVY, [-D + 3.2, 1, -L - 3.5], { r: 0.04 }), many(9, (i) => box(0.1, 0.5 + (i % 3) * 0.12, 0.05, ["#e8402c", "#ffc21f", "#2fb8e8"][i % 3], [-D + 1 + i * 0.55, 1.75, -L - 3.42], { r: 0.03 })),
    box(1.1, 1.8, 0.55, "#f4f7fa", [3.4, -0.03, -L - 2.5], { r: 0.06 }), place(group(bigBolt(0.28, "#ffb800", [0, 0, 0], 0.03)), 3.4, 1.15, -L - 2.2), many(3, (i) => ball(0.05, ["#e8402c", "#ffc21f", "#39d353"][i], [3.15 + i * 0.25, 0.6, -L - 2.22])), many(5, (i) => place(tool("battery"), 4.8 + (i % 3) * 0.95, i > 2 ? 0.58 : 0, -L - 2.5 + (i > 2 ? 0.05 : 0), { s: 0.78 })),
    [[D + 1.9, L + 1.4, 1], [D + 1.8, -L - 1.8, 1.1], [X - 1.6, L + 2.8, 1.7], [X - 1.4, -L - 3.4, 1.7], [-5.4, -L - 5.4, 1.5], [1.4, -L - 5, 1.5], [7, -L - 4.6, 1.4], [X - 4.4, 3, 1.9], [X - 4.6, -5, 1.8]].map(([x, z, k]) => place(tree(r, k), x, -0.15, z)), [[D + 1.9, 2.4], [D + 1.9, 6], [-4, L + 1.6], [2.4, L + 1.7]].map(([x, z]) => place(bush(r, 0.9), x, -0.1, z)));
}
/** The number of a bay on a little post at its nose. */
const sign = (n, c, x, z) => { const at = z - WIDE / 2 + 0.36; return [tube(0.035, 0.035, 0.5, "#8a97a4", [x, 0, at]), box(0.1, 0.46, 0.6, c, [x, 0.42, at], { r: 0.05 }), letters(String(n), 0.5, 0.36, c, c === "#ffb800" ? NAVY : "#ffffff", [x + 0.054, 0.65, at], Math.PI / 2)]; };
