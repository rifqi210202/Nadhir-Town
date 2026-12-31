// The inside of the interior shop in 3D, without a camera: the four bays of the car audio shop in another house. A cream studio with rolls of leather, a wall of hides, a sewing machine and seats on show.
// The picture (scene.js) and the live view in the game (live.js) both build it from here.
import * as THREE from "three";
import { BAYS } from "../audio/parts.js";
import { letters } from "../carwash/parts.js";
import { ball, box, bush, dice, group, mat, place, put, tree, tube } from "../towns/toys.js";
import { cloth, laid } from "./cloth.js";
import { beam, piece, seat, wheel } from "./parts.js";

export { BAYS };
export { melt } from "../carwash/parts.js";
const WIDE = 3.4, many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), TURN = Math.PI / 2;
export const TINTS = ["#d3262f", "#e08a2e", "#2c8c86", "#7d1d30"], SHIRTS = ["#7d1d30", "#2c8c86", "#e08a2e", "#2a5fd0", "#7a42c4"];
export { cartAt } from "../audio/parts.js";
const HIDES = [["leather", "#b8703a"], ["suede", "#7d1d30"], ["nappa", "#ead9b4"], ["leather", "#2b2d35"], ["alcantara", "#2a5fd0"], ["fabric", "#8d95a0"], ["vinyl", "#d3262f"], ["velvet", "#2c8050"], ["nappa", "#f3f1ec"], ["suede", "#7a42c4"], ["leather", "#f0761e"], ["fabric", "#ead9b4"]];
/** A roll of material that lies along z. */
const bolt = ([id, hex], r, long, at) => group(laid(put(new THREE.CylinderGeometry(r, r, long, 30), cloth(id, hex), at, { rx: TURN })), put(new THREE.CylinderGeometry(r * 0.36, r * 0.36, long + 0.03, 20), "#c9a273", at, { rx: TURN }));
const sign = (n, c) => group(tube(0.035, 0.035, 0.5, "#8a97a4", [0, 0, 0]), box(0.1, 0.44, 0.5, c, [0, 0.42, 0], { r: 0.05 }), letters(String(n), 0.4, 0.34, c, "#ffffff", [0.054, 0.64, 0], TURN));
/** A sewing machine on its table, with a seat cover under the needle. */
const sewing = () => group(box(1.5, 0.1, 0.9, "#d9a66b", [0, 0.72, 0], { r: 0.03 }), [[-0.62, -0.34], [0.62, -0.34], [-0.62, 0.34], [0.62, 0.34]].map(([x, z]) => tube(0.035, 0.035, 0.72, "#59636e", [x, 0, z])), box(0.9, 0.12, 0.34, "#ffffff", [0.1, 0.82, -0.1], { r: 0.05 }), box(0.2, 0.5, 0.26, "#ffffff", [0.45, 0.88, -0.1], { r: 0.08 }), box(0.9, 0.2, 0.26, "#ffffff", [0.1, 1.24, -0.1], { r: 0.09 }), box(0.2, 0.26, 0.24, "#d3262f", [-0.27, 1.05, -0.1], { r: 0.06 }), tube(0.014, 0.014, 0.16, "#8a97a4", [-0.27, 0.93, -0.1]), put(new THREE.TorusGeometry(0.12, 0.035, 12, 28), "#ffcf52", [0.6, 1.33, -0.1], { ry: TURN }), many(3, (i) => tube(0.05, 0.06, 0.14, ["#d3262f", "#2a5fd0", "#ffcf52"][i], [-0.05 + i * 0.17, 1.43, -0.1])), laid(box(0.8, 0.05, 0.6, cloth("leather", "#b8703a"), [-0.3, 0.82, 0.18], { r: 0.024 })));
/** The whole shop. The camera looks from +x +z, so nothing high stands there. */
export function shop(seed = 8) {
  const r = dice(seed), long = WIDE * 4, L = long / 2, X = -3.1, floor = (x, z, w, d, c, y = 0) => box(w, 0.02, d, c, [x, y - 0.02, z], { r: 0.004, shade: false }), planks = ["#c98f5c", "#c0854f", "#d19a68", "#c68b57"];
  return group(box(60, 0.1, 60, "#86d45a", [0, -0.26, 0], { r: 0.01, shade: false }), box(13.4, 0.2, long + 6.6, "#f0e3d0", [0.4, -0.23, -0.6], { r: 0.06, shade: false }), box(4.2, 0.05, 60, "#5f6a76", [9.4, -0.17, 0], { r: 0.01, shade: false }), many(18, (i) => box(0.14, 0.02, 1.1, "#ffd23f", [9.4, -0.12, -17 + i * 2], { r: 0.005, shade: false })),
    // A wooden floor, with a cream mat and a lit edge for every bay.
    box(9.6, 0.1, long + 4.3, "#b67a47", [1.1, -0.11, -1.4], { r: 0.03, shade: false }), many(19, (i) => { const z = L + 0.3 - i * 0.93; return many(4, (k) => floor(-2.5 + k * 2.4 + (i % 2) * 0.4, z, 2.36, 0.9, planks[(i * 3 + k) % 4])); }),
    BAYS.map(([x, z], i) => { const c = TINTS[i], glow = mat(c, { emissive: c, emissiveIntensity: 0.45 }); return [floor(x + 0.1, z, 5, WIDE - 0.5, "#fff6e6", 0.012), floor(x + 0.1, z, 4.7, WIDE - 0.8, "#f0dfc4", 0.022), [-1, 1].map((k) => floor(x + 0.1, z + k * (WIDE / 2 - 0.25), 5.1, 0.1, glow, 0.03)), floor(x + 2.62, z, 0.1, WIDE - 0.4, glow, 0.03), place(sign(i + 1, c), x + 2.75, 0, z - WIDE / 2 + 0.42)]; }),
    // The back wall with the name, and under it a rack with rolls and parts for every bay.
    box(0.5, 4, long + 4.4, "#fff0d8", [X - 0.6, -0.03, -1.4], { r: 0.1 }), box(0.56, 0.5, long + 4.5, "#7d1d30", [X - 0.6, -0.03, -1.4], { r: 0.05 }), box(0.8, 0.26, long + 4.8, "#a62b40", [X - 0.6, 3.9, -1.4], { r: 0.09 }), box(0.26, 1.35, 10.6, "#ffffff", [X - 0.5, 4.3, 1.1], { r: 0.12 }), letters("SPESIALIS INTERIOR", 10, 1.1, "#ffffff", "#7d1d30", [X - 0.35, 4.98, 1.1], TURN), [-3.4, 5.6].map((z) => tube(0.08, 0.08, 0.3, "#59636e", [X - 0.55, 4.1, z])),
    many(4, (i) => { const z = (1.5 - i) * WIDE, c = TINTS[i], x = { hex: HIDES[i * 2][1], mat: HIDES[i * 2][0] }; return [box(0.7, 0.14, 3, "#d9a66b", [X, 0, z], { r: 0.03 }), box(0.7, 0.1, 3, "#d9a66b", [X, 1.12, z], { r: 0.03 }), box(0.7, 0.1, 3, "#d9a66b", [X, 2.2, z], { r: 0.03 }), box(0.72, 0.14, 3.1, c, [X, 3.16, z], { r: 0.04 }), [-1.5, 1.5].map((k) => box(0.7, 3.2, 0.1, "#e9bd86", [X, 0, z + k], { r: 0.03 })), box(0.06, 3.1, 2.95, "#5a3426", [X - 0.3, 0.05, z], { r: 0.02 }),
      many(3, (k) => place(k === 1 ? wheel(x) : seat({ hex: HIDES[(i * 3 + k) % 12][1], mat: HIDES[(i * 3 + k) % 12][0] }), X + 0.04, k === 1 ? 0.62 : 0.14, z - 0.95 + k * 0.95, { s: k === 1 ? 0.9 : 0.6, ry: TURN })), many(6, (k) => bolt(HIDES[(i * 5 + k) % 12], 0.19, 1.34, [X + 0.02 + (k % 2) * 0.02, [1.42, 1.42, 1.76][k % 3] + 0, z + (k < 3 ? -0.72 : 0.72)]).translateX([-0.16, 0.2, 0.02][k % 3])), place(piece("dash", x), X + 0.02, 2.31, z - 0.7, { s: 0.92, ry: TURN }), place(piece("door", { hex: HIDES[i * 2 + 1][1], mat: HIDES[i * 2 + 1][0] === "alcantara" ? "alcantara" : "leather" }), X + 0.05, 2.31, z + 0.75, { s: 0.95, ry: TURN })]; }),
    // The far end: the sewing corner, a counter with samples, a seat on a stage, and seats for who waits.
    place(sewing(), X + 1.7, 0, -L - 1.8, { ry: 0.5 }), box(1, 1.05, 2.4, "#ffffff", [2.6, 0, -L - 1.75], { r: 0.08 }), box(1.16, 0.12, 2.6, "#a62b40", [2.6, 1.02, -L - 1.75], { r: 0.05 }), many(4, (i) => laid(box(0.05, 0.66, 0.46, cloth(...HIDES[i * 2 + 1]), [3.12, 0.2, -L - 2.55 + i * 0.54], { r: 0.02 }))), box(0.08, 0.42, 0.6, "#20262d", [2.5, 1.22, -L - 2.2], { r: 0.03 }), box(0.3, 0.06, 0.3, "#8a97a4", [2.5, 1.14, -L - 2.2], { r: 0.02 }), many(5, (i) => laid(box(0.3, 0.04, 0.4, cloth(...HIDES[i + 3]), [2.65, 1.14 + i * 0.04, -L - 1.15], { r: 0.015, ry: i * 0.2 }))),
    tube(0.8, 0.86, 0.16, "#ffffff", [5.1, 0, -L - 1.7]), put(new THREE.TorusGeometry(0.82, 0.03, 10, 50), beam("#ffb02e"), [5.1, 0.15, -L - 1.7], { rx: TURN }), place(seat({ mat: "nappa", hex: "#d3262f" }), 5.1, 0.16, -L - 1.7, { s: 1.05, ry: 0.9 }), many(3, (i) => ball(0.05, beam("#ffe7ad"), [X - 0.12, 3.75, -5.2 + i * 5.2])),
    [[6.7, L + 1.4, 1], [6.9, -L - 3.2, 1.1], [-5.4, L + 1.6, 1.5], [-5.6, -L - 3.6, 1.6], [1, -L - 4.8, 1.3], [-7.4, 1, 1.7], [-7.6, -5, 1.5]].map(([x, z, k]) => place(tree(r, k), x, -0.15, z)), [[6.8, 3.3], [6.8, -3.2], [0, L + 1.4], [3.6, L + 1.5], [-2.6, L + 1.4]].map(([x, z]) => place(bush(r, 0.8), x, -0.1, z)));
}
