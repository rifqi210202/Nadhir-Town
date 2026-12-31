// The AC specialist's shop in 3D, without a camera: twenty bays in four rows of five, seen from the corner where the noses point. The noses point to +x, and metres are metres.
// The picture (render.mjs) and the live view in the game (live.js) both build it from here. The bays are long enough for a coach.
import * as THREE from "three";
import { ball, box, bush, dice, group, mat, place, put, tree, tube } from "../towns/toys.js";
import { letters } from "../carwash/parts.js";
import { cylinder, tool } from "./tools.js";

export const WIDE = 3.15, PITCH = 6.7, ROWS = 4, SIDE = 5;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), TINTS = ["#1f8be0", "#12a3a8", "#ff8a1c", "#e8407a"];
/** The middle of each bay on the ground: 1 to 5 in the row nearest to you, 16 to 20 at the back, from left to right. */
export const BAYS = many(ROWS * SIDE, (i) => [(1.5 - Math.floor(i / SIDE)) * PITCH, (2 - (i % SIDE)) * WIDE]);
export const SHIRTS = ["#1f8be0", "#12a3a8", "#ff8a1c", "#8a3fd6", "#2fa85a"];

/** The penguin on the roof: everybody finds the shop by it. */
const penguin = () => group(ball(1, "#24324a", [0, 1, 0], { s: [0.95, 1.2, 0.95] }), ball(0.86, "#ffffff", [0.24, 0.9, 0], { s: [0.86, 1.1, 0.84] }), ball(0.66, "#24324a", [0, 2.3, 0]), [-1, 1].map((k) => [ball(0.32, "#ffffff", [0.36, 2.3, k * 0.25], { s: [0.8, 1.15, 0.9] }), ball(0.1, "#141a22", [0.6, 2.38, k * 0.2]), ball(0.34, "#24324a", [-0.02, 1.1, k * 0.98], { s: [0.6, 1.6, 0.3] }), ball(0.3, "#ff8a1c", [0.42, 0.04, k * 0.4], { s: [1.4, 0.4, 1] })]), ball(0.17, "#ff8a1c", [0.68, 2.16, 0], { s: [1.3, 0.7, 1.1] }), put(new THREE.TorusGeometry(0.62, 0.17, 12, 32), "#e8402c", [0, 1.86, 0], { rx: Math.PI / 2 }), box(0.2, 0.74, 0.3, "#e8402c", [0.72, 1.12, 0.36], { r: 0.08 }));
/** A big cooling unit with a fan. */
const unit = (x, y, z, s = 1) => place(group(box(0.7, 1.1, 1.5, "#f4f7fa", [0, 0, 0], { r: 0.08 }), put(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 30), "#2a333f", [0.34, 0.56, 0.12], { rz: Math.PI / 2 }), many(5, (i) => put(new THREE.BoxGeometry(0.03, 0.78, 0.12), "#8fa0b2", [0.39, 0.56, 0.12], { rx: (i * Math.PI) / 5 })), put(new THREE.TorusGeometry(0.45, 0.035, 8, 30), "#c3ccd6", [0.39, 0.56, 0.12], { ry: Math.PI / 2 }), many(5, (i) => box(0.03, 0.05, 0.3, "#c3ccd6", [0.36, 0.25 + i * 0.15, -0.55], { r: 0.01 }))), x, y, z, { s });
const flake = (r, c, at, ry) => { const g = group(many(3, (i) => put(new THREE.BoxGeometry(r * 0.13, r * 2, 0.06), c, [0, 0, 0], { rz: (i * Math.PI) / 3 })), many(6, (i) => { const a = (i * Math.PI) / 3; return [-1, 1].map((k) => put(new THREE.BoxGeometry(r * 0.1, r * 0.5, 0.06), c, [Math.sin(a) * r * 0.68 + Math.cos(a) * k * r * 0.16, Math.cos(a) * r * 0.68 - Math.sin(a) * k * r * 0.16, 0], { rz: -a - k * 0.8 })); })); g.position.set(...at); g.rotation.y = ry; return g; };

/** The whole shop. The camera looks from +x +z, so nothing high stands there. */
export function station(seed = 23) {
  const r = dice(seed), long = WIDE * SIDE, L = long / 2, deep = PITCH * ROWS, D = deep / 2, X = -D - 1.7, tile = (x, z, w, d, c, y = 0) => box(w, 0.02, d, c, [x, y - 0.02, z], { r: 0.004, shade: false });
  return group(
    box(90, 0.1, 80, "#8ed65f", [0, -0.24, 0], { r: 0.01, shade: false }), box(deep + 5.6, 0.2, long + 5.6, "#e3eaf0", [-0.6, -0.23, -0.4], { r: 0.06, shade: false }), box(deep + 5, 0.12, long + 5, "#b4bfca", [-0.6, -0.13, -0.4], { r: 0.03, shade: false }),
    box(4.6, 0.05, 80, "#5f6a76", [D + 5, -0.17, 0], { r: 0.01, shade: false }), many(24, (i) => box(0.14, 0.02, 1.1, "#ffd23f", [D + 5, -0.12, -23 + i * 2], { r: 0.005, shade: false })),
    // Bays: a cool blue floor, lines in the color of the row, an outlet for power, and the number on a post at the nose.
    BAYS.map(([x, z], i) => { const c = TINTS[Math.floor(i / SIDE)]; return [box(5.7, 0.03, WIDE - 0.12, "#dcecf7", [x, -0.03, z], { r: 0.01, shade: false }), many(4, (a) => tile(x - 2.1 + a * 1.4, z, 1.3, WIDE - 0.5, a % 2 ? "#cde4f3" : "#e9f4fb", 0.012)), [-1, 1].map((k) => tile(x, z + k * (WIDE / 2 - 0.06), 5.7, 0.1, c, 0.02)), tile(x - 2.8, z, 0.1, WIDE - 0.14, c, 0.02), sign(i + 1, c, x + 2.95, z)]; }),
    // The letter of every row on a board at its left end, with a pipe of cold air along the row.
    many(ROWS, (i) => { const x = (1.5 - i) * PITCH, c = TINTS[i], z = -L - 0.75; return [tube(0.07, 0.07, 2.1, "#8a97a4", [x, -0.03, z]), box(0.16, 1.1, 1.1, c, [x, 1.9, z], { r: 0.12 }), letters("ABCD"[i], 0.86, 0.86, c, "#ffffff", [x + 0.09, 2.45, z], Math.PI / 2), box(0.7, 0.36, 0.5, "#f4f7fa", [x - 1.4, -0.03, z], { r: 0.06 }), place(cylinder(i % 2 ? "#e8402c" : "#35b558"), x - 1.25, 0.31, z), place(cylinder("#2fb8e8", 0.6), x - 2, 0, z)]; }),
    // The house at the back: a cold room with the name, big fans, and the penguin.
    box(2.6, 3.8, long + 1.6, "#e9f5fd", [X - 1, -0.03, 0], { r: 0.12 }), box(2.72, 0.8, long + 1.7, "#1f7fe0", [X - 1, -0.03, 0], { r: 0.06 }), box(3, 0.36, long + 2.1, "#12a3a8", [X - 1, 3.72, 0], { r: 0.1 }), many(24, (i) => box(0.05, 2.7, 0.1, "#cfe4f4", [X + 0.32, 0.85, -L - 0.4 + i * 0.72], { r: 0.02 })),
    box(0.26, 1.9, 10.6, "#1467c8", [X + 0.55, 4.25, 0.9], { r: 0.14 }), letters("ADEM AYEM AC", 9.9, 1.5, "#1467c8", "#ffffff", [X + 0.7, 5.2, 0.9], Math.PI / 2), [-3.6, 5.2].map((z) => tube(0.08, 0.08, 0.4, "#59636e", [X + 0.45, 4, z])), flake(0.72, "#dff6ff", [X + 0.62, 5.2, -5.4], Math.PI / 2), flake(0.5, "#ffffff", [X + 0.62, 5.7, 7.1], Math.PI / 2), place(penguin(), X - 0.9, 4.05, -L + 0.3, { s: 1.02, ry: -0.5 }),
    [-5.2, -1.7, 1.8].map((z) => [box(0.12, 2, 2.5, "#ffffff", [X + 0.34, 0.6, z], { r: 0.05 }), box(0.12, 1.7, 2.22, mat("#8fdcf7", { roughness: 0.12, metalness: 0.1 }), [X + 0.4, 0.75, z], { r: 0.03 }), box(0.14, 1.7, 0.07, "#ffffff", [X + 0.41, 0.75, z], { r: 0.02 })]), [4.6, 6.7].map((z) => [unit(X + 0.5, 0, z), unit(X + 0.5, 1.2, z)]),
    // The left end: shelves with tools and spare parts, bottles of freon and the electricity cabinet.
    box(5.4, 2.5, 1.9, "#12a3a8", [-D + 3.4, -0.03, -L - 2.9], { r: 0.12 }), box(5.6, 0.28, 2.1, "#ffffff", [-D + 3.4, 2.45, -L - 2.9], { r: 0.08 }), many(3, (i) => unit(-D + 1.8 + i * 1.6, 2.72, -L - 2.9, 0.9)), box(4.4, 1.6, 0.08, "#0c7d81", [-D + 3.4, 0.3, -L - 1.94], { r: 0.03 }), [0.45, 1.15].map((y) => box(4.2, 0.06, 0.46, "#ffffff", [-D + 3.4, y, -L - 1.75], { r: 0.02 })), ["compressor", "blower", "vacuum", "foam"].map((k, i) => place(tool(k), -D + 1.85 + i * 1.04, 0.52, -L - 1.74, { s: 0.5 })), ["filter", "condenser", "gauge", "roof"].map((k, i) => place(tool(k), -D + 1.85 + i * 1.04, 1.21, -L - 1.74, { s: 0.5 })),
    box(1, 1.7, 0.5, "#f4f7fa", [3.2, -0.03, -L - 2.4], { r: 0.06 }), box(0.7, 0.5, 0.06, "#ffc21f", [3.2, 0.95, -L - 2.14], { r: 0.03 }), many(3, (i) => ball(0.05, ["#e8402c", "#ffc21f", "#39d353"][i], [2.95 + i * 0.25, 0.7, -L - 2.14])), many(7, (i) => place(cylinder(["#35b558", "#e8402c", "#2fb8e8"][i % 3]), 4.6 + (i % 4) * 0.52 + (i > 3 ? 0.26 : 0), 0, -L - 2.1 - (i > 3 ? 0.5 : 0))),
    box(0.6, 0.12, 2.4, "#c98a4a", [D + 1.7, 0.35, -L + 1.6], { r: 0.03 }), [-0.9, 0.9].map((k) => box(0.5, 0.4, 0.12, "#4a5358", [D + 1.7, -0.03, -L + 1.6 + k], { r: 0.02 })), [[D + 1.9, L + 1.4, 1], [D + 1.8, -L - 1.8, 1.1], [X - 1.6, L + 2.8, 1.7], [X - 1.4, -L - 3.4, 1.7], [-6.4, -L - 5, 1.5], [1.4, -L - 4.6, 1.5], [8, -L - 4.2, 1.4], [X - 4.4, 3, 1.9], [X - 4.6, -5, 1.8]].map(([x, z, k]) => place(tree(r, k), x, -0.15, z)), [[D + 1.9, 2.4], [D + 1.9, 6], [-4, L + 1.6], [3.4, L + 1.7], [9, L + 1.6], [-10, L + 1.7]].map(([x, z]) => place(bush(r, 0.9), x, -0.1, z)));
}
/** The number of a bay on a little post at its nose. */
const sign = (n, c, x, z) => { const at = z - WIDE / 2 + 0.36; return [tube(0.035, 0.035, 0.5, "#8a97a4", [x, 0, at]), box(0.1, 0.46, 0.6, c, [x, 0.42, at], { r: 0.05 }), letters(String(n), 0.5, 0.36, c, "#ffffff", [x + 0.054, 0.65, at], Math.PI / 2)]; };
/** The sun and the sky, the same for the picture and the live view. */
export function lights(scene, size = 2048) {
  const sun = new THREE.DirectionalLight("#fff1d6", 2.5), c = sun.shadow.camera; sun.position.set(14, 22, 11); sun.castShadow = true; sun.shadow.mapSize.set(size, size); Object.assign(c, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 70 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4; scene.add(sun, new THREE.HemisphereLight("#eaf6ff", "#a8c890", 1.75)); return sun;
}
