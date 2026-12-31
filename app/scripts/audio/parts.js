// The inside of the car audio shop in 3D, without a camera: four bays next to each other, seen from the corner where the noses point (+x). Metres are metres.
// The picture (render.mjs) and the live view in the game (live.js) both build it from here.
import * as THREE from "three";
import { letters, lights, melt } from "../carwash/parts.js";
import { ball, box, bush, dice, group, mat, place, put, tree, tube } from "../towns/toys.js";
import { gear, speaker } from "./gear.js";

export { melt };
/** The sun of the car wash, with less sky: here the metal mirrors a room as well. */
export function light(scene, size) { const sun = lights(scene, size); sun.intensity = 2; for (const l of scene.children) if (l.isHemisphereLight) l.intensity = 1.15; return sun; }
const WIDE = 3.4, many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), TURN = Math.PI / 2;
/** The middle of each bay on the ground, from left to right as you look at the noses. */
export const BAYS = many(4, (i) => [1.7, (1.5 - i) * WIDE]);
export const TINTS = ["#ff5f8a", "#ffb31f", "#25bcd4", "#7a5bd0"], SHIRTS = ["#7a5bd0", "#25a8c4", "#e8402c", "#2fa85a", "#ff8a1c"];
/** Where the cart with the gear stands, next to the nose. */
export const cartAt = (b) => [BAYS[b][0] + 1.15, BAYS[b][1] + 1.32];

/** Somebody of the team: headphones, an apron, and a drill in the hand. */
export function installer(shirt, skin = "#e8b48c") {
  return group(tube(0.12, 0.13, 0.46, "#33406b"), box(0.34, 0.12, 0.3, "#20262d", [0, 0, 0.03], { r: 0.05 }), tube(0.15, 0.19, 0.5, shirt, [0, 0.42, 0]), box(0.24, 0.4, 0.06, "#2b2440", [0, 0.44, 0.155], { r: 0.03 }), ball(0.2, skin, [0, 1.1, 0]), put(new THREE.SphereGeometry(0.212, 20, 12, 0, 7, 0, 1.35), "#3a2618", [0, 1.12, -0.012]),
    put(new THREE.TorusGeometry(0.22, 0.03, 10, 24, Math.PI), "#20262d", [0, 1.13, 0]), [-1, 1].map((k) => [put(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 20), "#ffb31f", [k * 0.225, 1.1, 0], { rz: TURN }), put(new THREE.CapsuleGeometry(0.055, 0.26, 4, 10), skin, [k * 0.19, 0.76, 0.14], { rx: 1.15 }), ball(0.035, "#20262d", [k * 0.075, 1.09, 0.185])]),
    box(0.08, 0.16, 0.07, "#20262d", [0.17, 0.6, 0.36], { r: 0.02 }), box(0.09, 0.09, 0.2, "#ffb31f", [0.17, 0.72, 0.4], { r: 0.03 }), put(new THREE.CylinderGeometry(0.012, 0.018, 0.12, 8), "#aab4bd", [0.17, 0.765, 0.55], { rx: TURN }));
}
/** A little table on wheels. */
export const cart = (c) => group([[-0.36, -0.24], [0.36, -0.24], [-0.36, 0.24], [0.36, 0.24]].map(([x, z]) => [tube(0.028, 0.028, 0.62, "#8a97a4", [x, 0.08, z]), ball(0.06, "#26303a", [x, 0.06, z])]), box(0.86, 0.07, 0.62, c, [0, 0.68, 0], { r: 0.03 }), box(0.8, 0.05, 0.56, "#d9dfe8", [0, 0.26, 0], { r: 0.02 }), box(0.3, 0.14, 0.2, "#e8402c", [-0.18, 0.31, 0], { r: 0.03 }), box(0.18, 0.1, 0.18, "#ffcf52", [0.18, 0.31, 0.04], { r: 0.03 }));
/** A note that rises from a car that is being tested. */
export const note = (c) => group(ball(0.075, c, [-0.06, 0.06, 0], { s: [1.15, 0.85, 0.7] }), ball(0.075, c, [0.16, 0.02, 0], { s: [1.15, 0.85, 0.7] }), tube(0.015, 0.015, 0.34, c, [0.01, 0.07, 0]), tube(0.015, 0.015, 0.34, c, [0.23, 0.03, 0]), box(0.25, 0.06, 0.03, c, [0.12, 0.36, 0], { r: 0.012, rz: -0.17 }));

const BRANDS = ["#3b4652", "#c8322b", "#2fa85a", "#1f6fc4", "#ff6a1a", "#e0b01a", "#2b57d6", "#b0353f"], TIER = [0, 0, 0, 1, 1, 1, 2, 2];
/** The whole shop. The camera looks from +x +z, so nothing high stands there. */
export function shop(seed = 5) {
  const r = dice(seed), long = WIDE * 4, L = long / 2, X = -3.1, floor = (x, z, w, d, c, y = 0) => box(w, 0.02, d, c, [x, y - 0.02, z], { r: 0.004, shade: false });
  return group(box(60, 0.1, 60, "#86d45a", [0, -0.26, 0], { r: 0.01, shade: false }), box(13.4, 0.2, long + 6.6, "#d9d3ea", [0.4, -0.23, -0.6], { r: 0.06, shade: false }), box(4.2, 0.05, 60, "#5f6a76", [9.4, -0.17, 0], { r: 0.01, shade: false }), many(18, (i) => box(0.14, 0.02, 1.1, "#ffd23f", [9.4, -0.12, -17 + i * 2], { r: 0.005, shade: false })),
    // The floor: dark rubber with a lit edge around every bay.
    box(9.6, 0.1, long + 4.3, "#514a6e", [1.1, -0.11, -1.4], { r: 0.03, shade: false }), many(7, (i) => many(11, (k) => (i + k) % 2 ? floor(-2.4 + i * 1.37, L - 0.7 - k * 1.52, 1.34, 1.49, "#5b5380") : null)),
    BAYS.map(([x, z], i) => { const c = TINTS[i], glow = mat(c, { emissive: c, emissiveIntensity: 0.55 }); return [floor(x + 0.1, z, 5, WIDE - 0.5, "#e9e4f5", 0.012), floor(x + 0.1, z, 4.7, WIDE - 0.8, "#cfc7e4", 0.022), [-1, 1].map((k) => floor(x + 0.1, z + k * (WIDE / 2 - 0.25), 5.1, 0.1, glow, 0.03)), floor(x + 2.62, z, 0.1, WIDE - 0.4, glow, 0.03), place(sign(i + 1, c), x + 2.75, 0, z - WIDE / 2 + 0.42)]; }),
    // The back wall with the name, and the shelves full of gear under it.
    box(0.5, 4, long + 4.4, "#5b3fa8", [X - 0.6, -0.03, -1.4], { r: 0.1 }), box(0.56, 0.5, long + 4.5, "#33216b", [X - 0.6, -0.03, -1.4], { r: 0.05 }), box(0.8, 0.26, long + 4.8, "#ffb31f", [X - 0.6, 3.9, -1.4], { r: 0.09 }), box(0.26, 1.35, 10.6, "#ffffff", [X - 0.5, 4.3, 1.1], { r: 0.12 }), letters("SPESIALIS AUDIO", 10, 1.1, "#ffffff", "#5b3fa8", [X - 0.35, 4.98, 1.1], TURN), [-3.4, 5.6].map((z) => tube(0.08, 0.08, 0.3, "#59636e", [X - 0.55, 4.1, z])),
    many(4, (i) => { const z = (1.5 - i) * WIDE, c = TINTS[i]; return [box(0.7, 0.14, 3, "#ffffff", [X, 0, z], { r: 0.03 }), box(0.7, 0.1, 3, "#ffffff", [X, 1.12, z], { r: 0.03 }), box(0.7, 0.1, 3, "#ffffff", [X, 2.2, z], { r: 0.03 }), box(0.72, 0.14, 3.1, c, [X, 3.16, z], { r: 0.04 }), [-1.5, 1.5].map((k) => box(0.7, 3.2, 0.1, "#e9e4f5", [X, 0, z + k], { r: 0.03 })), box(0.06, 3.1, 2.95, "#2f2753", [X - 0.3, 0.05, z], { r: 0.02 }),
      many(6, (k) => { const kind = ["sub", "amp", "head", "coax", "damp", "dsp"][(k + i) % 6], b = (i * 2 + k) % 8; return place(gear(kind, BRANDS[b], TIER[b]), X + 0.05, [0.15, 1.23][Math.floor(k / 3)], z - 0.95 + (k % 3) * 0.95, { s: 0.68, ry: TURN }); }), many(3, (k) => place(speaker(0.32, BRANDS[(i * 3 + k) % 8], TIER[(i * 3 + k) % 8], [0, 0, 0], { back: false }), X + 0.06, 2.68, z - 0.95 + k * 0.95, { ry: TURN }))]; }),
    // The far end: a counter for the cashier, a sofa for who waits, and the speaker that shakes the street.
    box(1, 1.05, 2.4, "#ffffff", [2.6, 0, -L - 1.75], { r: 0.08 }), box(1.16, 0.12, 2.6, "#ffb31f", [2.6, 1.02, -L - 1.75], { r: 0.05 }), many(3, (i) => box(0.05, 0.66, 0.6, TINTS[i], [3.12, 0.2, -L - 2.5 + i * 0.75], { r: 0.02 })), box(0.08, 0.42, 0.6, "#20262d", [2.5, 1.22, -L - 2.2], { r: 0.03 }), box(0.3, 0.06, 0.3, "#8a97a4", [2.5, 1.14, -L - 2.2], { r: 0.02 }), box(0.34, 0.18, 0.36, "#e8402c", [2.65, 1.14, -L - 1.2], { r: 0.04 }),
    place(sofa(), 5, 0, -L - 1.7, { ry: Math.PI / 2 }), tube(0.42, 0.42, 0.06, "#ffffff", [5.05, 0.42, -L - 0.1]), tube(0.06, 0.12, 0.42, "#8a97a4", [5.05, 0, -L - 0.1]), place(boom(), X + 1.2, -0.03, -L - 1.9, { ry: 0.55 }),
    [[6.7, L + 1.4, 1], [6.9, -L - 3.2, 1.1], [-5.4, L + 1.6, 1.5], [-5.6, -L - 3.6, 1.6], [1, -L - 4.8, 1.3], [-7.4, 1, 1.7], [-7.6, -5, 1.5]].map(([x, z, k]) => place(tree(r, k), x, -0.15, z)), [[6.8, 3.3], [6.8, -3.2], [0, L + 1.4], [3.6, L + 1.5], [-2.6, L + 1.4]].map(([x, z]) => place(bush(r, 0.8), x, -0.1, z)));
}
const sign = (n, c) => [tube(0.035, 0.035, 0.5, "#8a97a4", [0, 0, 0]), box(0.1, 0.44, 0.5, c, [0, 0.42, 0], { r: 0.05 }), letters(String(n), 0.4, 0.34, c, "#ffffff", [0.054, 0.64, 0], TURN)].reduce((g, m) => g.add(m), group());
const sofa = () => group(box(2.1, 0.34, 0.8, "#ff5f8a", [0, 0.1, 0], { r: 0.12 }), box(2.1, 0.7, 0.26, "#ff5f8a", [0, 0.3, -0.36], { r: 0.12 }), [-1, 1].map((k) => box(0.26, 0.56, 0.84, "#e8437a", [k * 1.02, 0.1, 0], { r: 0.1 })), [-0.45, 0.45].map((x) => box(0.8, 0.16, 0.6, "#ff86a8", [x, 0.4, 0.04], { r: 0.07 })));
/** The big one. Its cones look down +z. */
const boom = () => group(box(2, 3.3, 1.5, "#2b2440", [0, 0, -0.75], { r: 0.16 }), speaker(0.82, "#7a5bd0", 2, [0, 1.08, 0.28], { back: false }), speaker(0.36, "#ff5f8a", 1, [-0.44, 2.5, 0.12], { back: false }), speaker(0.36, "#25bcd4", 1, [0.44, 2.5, 0.12], { back: false }));
