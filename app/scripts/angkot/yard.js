// The yard of the Angkot Garage: a small terminal with four places under a long roof. Drawn by the camera of scripts/trucks/yard.js.
import { ball, box, bush, cloud, lamp, land, mat, place, shop, tower, tree, tube } from "../towns/toys.js";
import { crate, FRONT, letters, PLACES } from "../trucks/yard.js";

const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const person = (x, z, shirt, y = 0.1) => [tube(0.13, 0.15, 0.5, "#34506e", [x, y, z]), tube(0.15, 0.19, 0.55, shirt, [x, y + 0.45, z]), ball(0.19, "#e8b48c", [x, y + 1.18, z]), ball(0.195, "#2b2320", [x, y + 1.25, z - 0.04])];
export function terminal(r) {
  return [land(110, 70, "#8fd266", () => 0, { at: [0, 0, -20], n: 60 }),
    box(90, 0.05, 3, "#59636e", [0, 0, 9.4], { r: 0.01, shade: false }), many(40, (i) => box(0.9, 0.02, 0.12, "#ffd23f", [-30 + i * 1.6, 0.045, 9.3], { r: 0.005, shade: false })), box(24, 0.08, 9.8, "#dfe7ee", [0, 0, 2.6], { r: 0.03 }), box(23.4, 0.1, 9.4, "#97a2ad", [0, 0, 2.8], { r: 0.03 }),
    PLACES.map((x, i) => [[-2.35, 2.35].map((k) => box(0.12, 0.02, 4.3, "#ffffff", [x + k, 0.095, FRONT], { r: 0.005, shade: false })), box(4.7, 0.02, 0.12, "#ffffff", [x, 0.095, FRONT - 2.1], { r: 0.005, shade: false }), many(i + 1, (k) => box(0.16, 0.02, 0.9, "#ffd23f", [x + (k - i / 2) * 0.34, 0.1, FRONT + 0.6], { r: 0.005, shade: false }))]),
    // The workshop at the back: cream walls, a green band, and doors that stand open.
    box(18.6, 4.4, 4.6, "#fbf3df", [0, 0, -6], { r: 0.1 }), box(18.7, 1.1, 4.7, "#1f8f5f", [0, 0, -6], { r: 0.06 }), [-6.9, -2.3, 2.3, 6.9].map((x, i) => [box(3.5, 3.2, 0.1, "#0f5f40", [x, 0.1, -3.7], { r: 0.05 }), box(3.2, 3, 0.12, "#22303c", [x, 0.1, -3.68], { r: 0.03 }), many(i % 2 ? 3 : 8, (k) => box(3.16, 0.32, 0.12, k % 2 ? "#dfe7ee" : "#cbd6df", [x, 2.72 - k * 0.36, -3.62], { r: 0.03 })), i % 2 ? [box(1.1, 0.9, 0.5, "#e8402c", [x - 0.7, 0.1, -3.4], { r: 0.04 }), tube(0.34, 0.34, 0.24, "#26303a", [x + 0.6, 0.1, -3.4]), tube(0.34, 0.34, 0.24, "#26303a", [x + 0.6, 0.36, -3.4])] : []]),
    // The long roof where people wait, with benches and two passengers.
    box(20, 0.24, 2.7, "#ff9a1f", [0, 4.1, -2.4], { r: 0.08 }), many(20, (i) => box(0.5, 0.05, 2.72, "#ffffff", [-9.5 + i, 4.34, -2.4], { r: 0.02 })), [-9.6, -4.8, 0, 4.8, 9.6].map((x) => tube(0.09, 0.09, 4.1, "#0f5f40", [x, 0, -1.3])), [-4.6, 4.6].map((x) => [box(2.2, 0.12, 0.6, "#c98a4a", [x, 0.6, -2.3], { r: 0.03 }), box(2.2, 0.5, 0.1, "#c98a4a", [x, 0.8, -2.6], { r: 0.03 }), [-0.9, 0.9].map((k) => box(0.1, 0.55, 0.5, "#4a5358", [x + k, 0.08, -2.3], { r: 0.02 }))]),
    person(-0.9, -1.7, "#ff5f8a"), person(0.1, -1.9, "#ffd23f"), person(8.4, -1.6, "#3fa7e8"), person(-8.6, -1.6, "#ff8a1c"),
    box(11.2, 1.9, 0.3, "#ffffff", [0, 4.8, -3.2], { r: 0.14 }), letters("GARASI ANGKOT", 10.4, 1.5, "#ffffff", "#0f5f40", [0, 5.75, -3.03]), [-5, 5].map((x) => tube(0.09, 0.09, 0.5, "#59636e", [x, 4.4, -3.3])),
    // The little kitchen where drivers have coffee, chargers for the electric ones, and the usual tires.
    place(shop(r, 3, 2.4, "#ffe7b8", "#e8402c"), -11.9, 0, -4.6), [11.2, 12.4].map((x) => [box(0.62, 1.7, 0.5, "#f4fbf8", [x, 0.08, -2.4], { r: 0.08 }), box(0.44, 0.4, 0.06, mat("#37d68b", { roughness: 0.3 }), [x, 1.15, -2.13], { r: 0.03 }), tube(0.05, 0.05, 0.7, "#26303a", [x + 0.36, 0.3, -2.3]), box(0.66, 0.16, 0.54, "#19a974", [x, 1.72, -2.4], { r: 0.05 })]), crate(10.6, 0, -4.6), many(3, (i) => tube(0.42, 0.42, 0.26, "#26303a", [12.8, i * 0.28, -4.6])),
    [[-14.4, 1.4, 1.1], [14.6, 1, 1.2], [-15.6, -4.6, 1.3], [15.8, -5, 1.3]].map(([x, z, k]) => place(tree(r, k), x, 0, z)), [[-12.6, 6.6], [12.6, 6.6], [-10, -1.4]].map(([x, z]) => place(bush(r, 0.8), x, 0, z)), [-12.2, 12.2].map((x) => lamp(x, 2.4, 0, 3)),
    [[-18, -13, 3, 8, "#8fd6c8"], [-12.4, -16, 3, 9, "#ffd98f"], [-6, -18, 3.2, 11, "#ffb38f"], [6.4, -18, 3, 10.4, "#7fb0ea"], [12.6, -15, 3, 11, "#ff9fb4"], [18, -12, 3, 8, "#b79ae8"]].map(([x, z, w, h, c]) => place(tower(r, w, h, w, c), x, 0, z)), [[-9.6, 13, -24, 1.3], [10, 14, -26, 1.5]].map(([x, y, z, k]) => place(cloud(r, k), x, y, z))];
}
