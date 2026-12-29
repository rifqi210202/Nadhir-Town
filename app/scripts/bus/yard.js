// The platforms of the bus terminal, with four places. Drawn by the camera of scripts/trucks/yard.js.
import { ball, box, bush, cloud, lamp, land, mat, place, shop, tower, tree, tube } from "../towns/toys.js";
import { FRONT, letters, PLACES } from "../trucks/yard.js";

const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const person = (x, z, shirt, y = 0.1) => [tube(0.13, 0.15, 0.5, "#34506e", [x, y, z]), tube(0.15, 0.19, 0.55, shirt, [x, y + 0.45, z]), ball(0.19, "#e8b48c", [x, y + 1.18, z]), ball(0.195, "#2b2320", [x, y + 1.25, z - 0.04])], bag = (x, z, c) => box(0.4, 0.5, 0.26, c, [x, 0.1, z], { r: 0.06 });
export function terminal(r) {
  return [land(110, 70, "#8fd266", () => 0, { at: [0, 0, -20], n: 60 }),
    box(90, 0.05, 3, "#59636e", [0, 0, 9.4], { r: 0.01, shade: false }), many(40, (i) => box(0.9, 0.02, 0.12, "#ffd23f", [-30 + i * 1.6, 0.045, 9.3], { r: 0.005, shade: false })), box(24, 0.08, 9.8, "#dfe7ee", [0, 0, 2.6], { r: 0.03 }), box(23.4, 0.1, 9.4, "#808c98", [0, 0, 2.8], { r: 0.03 }),
    PLACES.map((x, i) => [[-2.35, 2.35].map((k) => box(0.12, 0.02, 4.6, "#ffd23f", [x + k, 0.095, FRONT], { r: 0.005, shade: false })), many(i + 1, (k) => box(0.16, 0.02, 0.9, "#ffffff", [x + (k - i / 2) * 0.34, 0.1, FRONT + 0.9], { r: 0.005, shade: false }))]),
    // The hall: white walls, glass doors, a red roof with a round back, and the name on top.
    box(20, 4.3, 4.6, "#f7f9fb", [0, 0, -6.2], { r: 0.1 }), box(20.1, 0.9, 4.7, "#1c4fa0", [0, 0, -6.2], { r: 0.05 }), many(8, (i) => [box(2.1, 2.5, 0.1, "#1c4fa0", [-8.4 + i * 2.4, 0.8, -3.88], { r: 0.04 }), box(0.94, 2.3, 0.12, mat("#a9def5", { roughness: 0.15, metalness: 0.1 }), [-8.9 + i * 2.4, 0.9, -3.86], { r: 0.03 }), box(0.94, 2.3, 0.12, mat("#a9def5", { roughness: 0.15, metalness: 0.1 }), [-7.9 + i * 2.4, 0.9, -3.86], { r: 0.03 })]), many(9, (i) => { const u = (i - 4) / 4.6; return box(20.8, 0.2 + 1.1 * Math.sqrt(1 - u * u), 0.62, i % 2 ? "#e8402c" : "#d5342a", [0, 4.3, -6.2 + (i - 4) * 0.6], { r: 0.06 }); }),
    // The platform roof, the signs with where the coaches go, benches, and people with their bags.
    box(21, 0.2, 2.5, "#ffc21f", [0, 3.7, -2.4], { r: 0.07 }), [-10, -5, 0, 5, 10].map((x) => tube(0.09, 0.09, 3.7, "#1c4fa0", [x, 0, -1.4])), [["BANDUNG", -7.35], ["CIREBON", -2.45], ["SEMARANG", 2.45], ["SURABAYA", 7.35]].map(([t, x]) => [box(2.7, 0.62, 0.12, "#0d1116", [x, 2.95, -1.24], { r: 0.05 }), letters(t, 2.5, 0.46, "#0d1116", "#ffa726", [x, 3.26, -1.17])]),
    [-7.4, 7.4].map((x) => [box(2.4, 0.12, 0.6, "#1c7fd6", [x, 0.6, -2.4], { r: 0.03 }), box(2.4, 0.5, 0.1, "#1c7fd6", [x, 0.8, -2.7], { r: 0.03 }), [-1, 1].map((k) => box(0.1, 0.55, 0.5, "#4a5358", [x + k, 0.08, -2.4], { r: 0.02 }))]),
    person(-3.2, -1.7, "#ff5f8a"), bag(-2.7, -1.6, "#e8402c"), person(-1.7, -2, "#ffd23f"), person(1.6, -1.6, "#3fa7e8"), bag(2.1, -1.5, "#58b947"), person(3.4, -1.9, "#ff8a1c"), person(9.3, -1.6, "#58b947"), bag(9.8, -1.5, "#1c7fd6"),
    box(11.4, 1.9, 0.3, "#ffffff", [0, 5.2, -3.4], { r: 0.14 }), letters("TERMINAL BUS", 10.6, 1.5, "#ffffff", "#1c4fa0", [0, 6.15, -3.23]), [-5, 5].map((x) => tube(0.09, 0.09, 0.7, "#59636e", [x, 4.7, -3.5])),
    place(shop(r, 3, 2.4, "#ffe7b8", "#e8402c"), -12.6, 0, -4.6), place(shop(r, 2.6, 2.4, "#c6efcf", "#1c7fd6"), 12.6, 0, -4.6),
    [[-14.6, 1.4, 1.1], [14.8, 1, 1.2], [-16.2, -5, 1.3], [16.4, -5, 1.3]].map(([x, z, k]) => place(tree(r, k), x, 0, z)), [[-12.6, 6.6], [12.6, 6.6]].map(([x, z]) => place(bush(r, 0.8), x, 0, z)), [-12.2, 12.2].map((x) => lamp(x, 2.4, 0, 3)),
    [[-18, -13, 3, 8, "#7fb0ea"], [-12.4, -16, 3, 9, "#ffd98f"], [-6, -18, 3.2, 11, "#8fd6c8"], [6.4, -18, 3, 11, "#ff9fb4"], [12.6, -15, 3, 10, "#b79ae8"], [18, -12, 3, 8, "#ffb38f"]].map(([x, z, w, h, c]) => place(tower(r, w, h, w, c), x, 0, z)), [[-9.6, 13, -24, 1.3], [10, 14, -26, 1.5]].map(([x, y, z, k]) => place(cloud(r, k), x, y, z))];
}
