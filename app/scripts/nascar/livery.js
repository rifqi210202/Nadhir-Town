// What a stock car wears, drawn on the sheet that every livery uses (src/components/ui/livery-net.ts): right side, left side and top on the left, nose and tail on the right.
// Numbers are our own strokes and not a font, so they look the same everywhere. Sponsors are invented.
import { stockModel } from "../../src/game/nascar.ts";
import { spanOf } from "../cars/build.js";
import { bodyOf } from "../cars/models.js";

const SHEET = [1040, 1000], at = { right: [0, 0, 640, 300], left: [0, 300, 640, 300], top: [0, 600, 640, 400], nose: [640, 0, 400, 300], tail: [640, 300, 400, 300] };
/** Every digit as one or two lines on a grid of 3 by 5, from the top. */
const digits = { 0: [[[0.6, 0], [2.4, 0], [3, 0.6], [3, 4.4], [2.4, 5], [0.6, 5], [0, 4.4], [0, 0.6], [0.6, 0], [1, 0]]], 1: [[[0.5, 0.7], [1.6, 0], [1.6, 5]], [[0.4, 5], [2.8, 5]]], 2: [[[0, 1], [0, 0.6], [0.6, 0], [2.4, 0], [3, 0.6], [3, 1.9], [0, 4.2], [0, 5], [3, 5]]], 3: [[[0, 0], [2.4, 0], [3, 0.6], [3, 1.9], [2.4, 2.4], [3, 2.9], [3, 4.4], [2.4, 5], [0, 5]], [[0.9, 2.4], [2.4, 2.4]]], 4: [[[2.3, 5], [2.3, 0], [0, 3.4], [3.1, 3.4]]], 5: [[[3, 0], [0, 0], [0, 2.1], [2.4, 2.1], [3, 2.7], [3, 4.4], [2.4, 5], [0, 5]]], 6: [[[2.9, 0], [0.6, 0], [0, 0.6], [0, 4.4], [0.6, 5], [2.4, 5], [3, 4.4], [3, 2.8], [2.4, 2.2], [0, 2.2]]], 7: [[[0, 0], [3, 0], [1.1, 5]]], 8: [[[0.6, 0], [2.4, 0], [3, 0.6], [3, 1.8], [2.4, 2.4], [3, 3], [3, 4.4], [2.4, 5], [0.6, 5], [0, 4.4], [0, 3], [0.6, 2.4], [0, 1.8], [0, 0.6], [0.6, 0], [1, 0]], [[0.6, 2.4], [2.4, 2.4]]], 9: [[[3, 2.8], [0.6, 2.8], [0, 2.2], [0, 0.6], [0.6, 0], [2.4, 0], [3, 0.6], [3, 4.4], [2.4, 5], [0.1, 5]]] };
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
/** A number, `h` high, with its middle at 0, 0. Slanted like speed. */
export function drawNumber(g, no, h, fill, edge, glow, most = 9) {
  const u = h / 7.6, wide = no.length * 4.5 - 1.5; g.save(); g.transform(1, 0, -0.14, 1, 0, 0); g.scale(Math.min(u, most / (wide + 3.4)), u); g.translate(-wide / 2, -2.5); g.lineJoin = "round"; g.lineCap = "square";
  for (const [color, w, dx, dy] of [[edge, 2.6, 0.26, 0.3], [glow, 2.5, 0, 0], [edge, 2.02, 0, 0], [fill, 1.22, 0, 0]]) { g.strokeStyle = color; g.lineWidth = w; [...no].forEach((n, i) => { for (const l of digits[n]) { g.beginPath(); l.forEach(([x, y], j) => (j ? g.lineTo(x + i * 4.5 + dx, y + dy) : g.moveTo(x + i * 4.5 + dx, y + dy))); g.stroke(); } }); } g.restore();
}
/** Our letters: heavy, and squeezed to the room they have. */
export function drawWord(g, text, w, h, fill, edge) {
  g.save(); g.font = `italic 900 100px "Arial Black", Impact, "Roboto", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; const k = Math.min(h / 82, w / g.measureText(text).width); g.scale(k, Math.min(h / 82, k * 1.5)); g.lineJoin = "round"; if (edge) { g.strokeStyle = edge; g.lineWidth = 16; g.strokeText(text, 0, 5); } g.fillStyle = fill; g.fillText(text, 0, 5); g.restore();
}

/** The pattern of a side (u from the tail 0 to the nose 1, v from the sill 0 to the belt 1) or of the top (v is 0 in the middle and 1 at the edge). */
const looks = {
  sweep(p, { a, b }, top) { if (top) { p([[-1, -1], [0.36, -1], [0.26, 0], [0.36, 1], [-1, 1]], b); p([[-1, -1], [0.32, -1], [0.22, 0], [0.32, 1], [-1, 1]], a); p([[0.72, -0.2], [2, -0.34], [2, 0.34], [0.72, 0.2]], a); return; } p([[-1, 2], [0.42, 2], [0.36, 1], [0.5, 0.5], [0.98, 0.16], [2, 0.1], [2, -1], [-1, -1]], b); p([[-1, 2], [0.38, 2], [0.32, 1], [0.46, 0.44], [0.96, 0.08], [2, 0.02], [2, -1], [-1, -1]], a); },
  flames(p, { a, b }, top) {
    for (const [c, d] of [[b, 0.03], [a, 0]]) { if (top) { const one = [[2, -1.2], [0.7 - d, -1.1], [0.84, -0.72], [0.58 - d * 1.6, -0.5], [0.82, -0.26], [0.5 - d * 2, 0]]; p([...one, ...one.slice(0, -1).reverse().map(([x, y]) => [x, -y])], c); } else p([[2, 2], [0.86, 1.2], [0.62 - d, 0.94 + d], [0.78, 0.8], [0.44 - d * 1.6, 0.68 + d * 2], [0.7, 0.55], [0.34 - d * 2, 0.36 + d * 2], [0.66, 0.3], [0.42 - d * 1.4, 0.08], [0.8, 0.02], [2, -1]], c); }
  },
  split(p, { a, b }, top) { if (top) { p([[-1, -1.1], [0.5, -1.1], [0.4, 1.1], [-1, 1.1]], b); p([[-1, -1.1], [0.45, -1.1], [0.35, 1.1], [-1, 1.1]], a); p([[0.8, -0.5], [2, -0.62], [2, 0.62], [0.8, 0.5]], a); return; } p([[-1, 3], [0.62, 3], [0.36, -1], [-1, -1]], b); p([[-1, 3], [0.57, 3], [0.31, -1], [-1, -1]], a); p([[0.9, 3], [2, 3], [2, -1], [0.76, -1]], a); },
  bolt(p, { a, b }, top) { const z = top ? [[-1, -0.3], [0.3, -0.36], [0.24, -0.02], [0.62, -0.16], [0.56, 0.12], [2, -0.06], [2, 0.12], [0.44, 0.42], [0.5, 0.14], [0.12, 0.34], [0.18, 0], [-1, 0.16]] : [[-1, 0.9], [0.3, 0.84], [0.25, 0.56], [0.64, 0.7], [0.58, 0.42], [2, 0.5], [2, 0.36], [0.46, 0.1], [0.52, 0.36], [0.14, 0.2], [0.2, 0.48], [-1, 0.52]]; p(z.map(([x, y]) => [x + 0.015, y - (top ? -0.05 : 0.07)]), b); p(z, a); if (!top) p([[-1, 0.1], [2, 0.1], [2, -1], [-1, -1]], a); },
  blocks(p, { a, b }, top) { const s = top ? 1 : 0.6; for (let i = 0; i < 6; i++) { const x = i * 0.13 - 0.04, w = 0.11 - i * 0.014; for (const [c, y0, y1] of top ? [[i % 2 ? a : b, -1.1, -0.36], [i % 2 ? b : a, 0.36, 1.1]] : [[i % 2 ? a : b, -0.2, 0.42], [i % 2 ? b : a, 0.5, 2.2]]) p([[x, y0], [x + w, y0], [x + w + 0.05 * s, y1], [x + 0.05 * s, y1]], c); } if (top) p([[0.76, -0.4], [2, -0.4], [2, 0.4], [0.76, 0.4]], a); else p([[0.86, -1], [2, -1], [2, 0.34], [0.94, 0.3]], a); },
  waves(p, { a, b }, top) { const wave = (y, h, n) => Array.from({ length: 41 }, (_, i) => [-0.02 + i * 0.026, y + Math.sin((i / 40) * Math.PI * 2 * n) * h]); if (top) { for (const s of [1, -1]) { p([...wave(0.5, 0.12, 2).map(([x, y]) => [x, y * s]), [2, 1.4 * s], [-1, 1.4 * s]], b); p([...wave(0.68, 0.12, 2).map(([x, y]) => [x, y * s]), [2, 1.4 * s], [-1, 1.4 * s]], a); } return; } p([...wave(0.52, 0.13, 1.5), [2, -1], [-1, -1]], b); p([...wave(0.36, 0.13, 1.5), [2, -1], [-1, -1]], a); p([[-1, 3], [0.16, 3], [0.1, 1], [0.02, 0.8], [-1, 0.8]], a); },
  checks(p, { a, b }, top) { const n = top ? 10 : 7, y0 = top ? -1.1 : -0.1; for (let i = 0; i < 7; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) { const s = 0.052, h = top ? 0.22 : 0.17, x = -0.01 + i * s, k = 1 - i * 0.1; p([[x, y0 + j * h], [x + s * k, y0 + j * h], [x + s * k, y0 + (j + k) * h], [x, y0 + (j + k) * h]], a); } if (top) p([[0.7, -0.14], [2, -0.14], [2, 0.14], [0.7, 0.14]], a); else { p([[0.4, 0.2], [2, 0.42], [2, 0.3], [0.4, 0.05]], a); p([[0.4, 0.02], [2, 0.24], [2, -1], [0.4, -1]], b); } },
  stripes(p, { a, b }, top) { if (top) { for (const s of [1, -1]) { p([[-1, 0.1 * s], [2, 0.1 * s], [2, 0.42 * s], [-1, 0.42 * s]], a); p([[-1, 0.47 * s], [2, 0.47 * s], [2, 0.53 * s], [-1, 0.53 * s]], b); } return; } p([[-1, 0.86], [2, 0.78], [2, 0.92], [-1, 1.02]], a); p([[-1, 0.3], [2, 0.36], [2, -1], [-1, -1]], a); p([[-1, 0.38], [2, 0.43], [2, 0.39], [-1, 0.33]], b); },
  champ(p, { a, b }, top) { if (top) { p([[-1, -1.1], [0.2, -1.1], [0.1, 0], [0.2, 1.1], [-1, 1.1]], a); for (const s of [1, -1]) { p([[0.62, 0.62 * s], [2, 0.4 * s], [2, 1.2 * s], [0.62, 1.2 * s]], a); p([[0.6, 0.54 * s], [2, 0.32 * s], [2, 0.38 * s], [0.6, 0.6 * s]], b); } return; } p([[-1, 2.4], [0.26, 2.4], [0.2, 1], [0.34, 0.46], [2, 0.14], [2, -1], [-1, -1]], b); p([[-1, 2.4], [0.23, 2.4], [0.17, 1], [0.31, 0.38], [2, 0.06], [2, -1], [-1, -1]], a); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) p([[i * 0.026, 0.12 + j * 0.13], [(i + 1) * 0.026, 0.12 + j * 0.13], [(i + 1) * 0.026, 0.25 + j * 0.13], [i * 0.026, 0.25 + j * 0.13]], b); },
};
const star = (g, x, y, r, fill) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.44 : r, w = (i * Math.PI) / 5 - Math.PI / 2; g.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } g.closePath(); g.fillStyle = fill; g.fill(); };

const made = new Map();
/** The sheet of this model, `k` times the size of the plan. It is drawn once and shared, so nobody may change it. @param {string} model */
export function stockSheet(model, k = 2) {
  const key = `${model} ${k}`, old = made.get(key); if (old) return old;
  const { livery: l, gold } = stockModel(model), [a, b, sill, roof, wide, belt, from, to] = spanOf(bodyOf(model)), L = b - a, c = document.createElement("canvas"), g = c.getContext("2d"); c.width = SHEET[0] * k; c.height = SHEET[1] * k;
  const light = lum(l.base) > 0.55, ink = light ? "#14171c" : "#ffffff", edge = light ? "#ffffff" : "#14171c", accent = gold ? l.b : lum(l.a) > 0.75 && light ? l.b : l.a, wheels = bodyOf(model).wheels, R = bodyOf(model).wheelR, truck = stockModel(model).kind === "ram";
  const base = (g2, w, h) => { if (!gold) { g2.fillStyle = l.base; g2.fillRect(0, 0, w, h); return; } const f = g2.createLinearGradient(0, 0, w * 0.4, h); for (const [q, color] of [[0, "#ffe79a"], [0.3, "#f6c445"], [0.55, "#d9930f"], [0.75, "#ffdc78"], [1, "#e8a922"]]) f.addColorStop(q, color); g2.fillStyle = f; g2.fillRect(0, 0, w, h); };
  const panel = (id, w, h, draw) => { const [x, y, W, H] = at[id]; g.save(); g.scale(k, k); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.translate(x, y); g.scale(W / w, H / h); base(g, w, h); draw(g); g.restore(); };
  const poly = (put) => (pts, fill) => { g.beginPath(); pts.forEach((q, i) => { const [x, y] = put(...q); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.fillStyle = fill; g.fill(); };
  const high = roof - sill, low = roof - belt, midX = (wheels[0] + wheels[1]) / 2 + 0.02, small = ["MUR+", "OLI TOP", "BAUT 9", "BAN BO", "KLIK"];
  for (const side of ["right", "left"]) panel(side, L, high, () => {
    const X = (x) => (side === "right" ? x - a : b - x), Y = (y) => roof - y, dir = side === "right" ? 1 : -1;
    looks[l.style](poly((u, v) => [X(a + u * L), Y(sill + v * (belt - sill))]), l, false);
    // The number fills the door, and the sponsor stands on the back.
    const h = (belt - sill) * 0.96, gap = wheels[1] - wheels[0] - 2 * R - 0.02; g.save(); g.translate(X(midX), Y((sill + belt) / 2 - 0.0)); drawNumber(g, l.no, h, ink, edge, accent, gap); g.restore();
    const back = wheels[0], y1 = Y(belt - 0.075); g.save(); g.translate(X(back - 0.02), y1); drawWord(g, l.word, 0.7, 0.1, "#ffffff", "#14171c"); g.restore();
    const nose = wheels[1]; g.save(); g.translate(X(nose + 0.02), Y(belt - 0.1)); drawWord(g, gold ? "JUARA DUNIA" : "GEMBUL CUP", 0.5, 0.07, "#ffffff", "#14171c"); g.restore();
    // Little stickers of parts, in a row behind the front wheel.
    small.slice(0, 3).forEach((w, i) => { const x = nose - R + 0.03, y = belt - 0.06 - i * 0.07; g.save(); g.translate(X(x), Y(y)); g.fillStyle = ["#ffffff", "#ffd23f", "#e8343a"][i]; g.fillRect(-0.065, -0.032, 0.13, 0.064); drawWord(g, w, 0.115, 0.042, i === 2 ? "#ffffff" : "#14171c"); g.restore(); });
    if (gold) for (let i = 0; i < 3; i++) star(g, X(midX + dir * 0) + (i - 1) * 0.1, Y(sill + 0.06), 0.035, l.b);
  });
  panel("top", L, wide * 2, () => {
    looks[l.style](poly((u, w) => [u * L, wide + w * wide]), l, true); const top = bodyOf(model).cabin, flat = top.roof.filter((q) => q[1] > roof - 0.16), mid = (Math.min(...flat.map((q) => q[0])) + Math.max(...flat.map((q) => q[0]))) / 2;
    g.save(); g.translate(mid - a, wide); drawNumber(g, l.no, 0.66, ink, edge, accent); g.restore();
    // The word on the hood is read by somebody in front of the car.
    g.save(); g.translate(to - a + (b - to) * 0.46, wide); g.rotate(-Math.PI / 2); drawWord(g, l.word, wide * 1.24, 0.17, "#ffffff", "#14171c"); g.restore();
    if (truck) { g.save(); g.translate((from - a) * 0.52, wide); drawNumber(g, l.no, 0.5, ink, edge, accent); g.restore(); } else { g.save(); g.translate(Math.max(0.12, (from - a) * 0.5), wide); g.rotate(Math.PI / 2); drawWord(g, l.word.split(" ").at(-1), wide * 0.9, 0.1, "#ffffff", "#14171c"); g.restore(); }
    if (gold) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) star(g, to - a + 0.12 + i * 0.13, wide + s * wide * 0.66, 0.05, l.b);
  });
  for (const id of ["nose", "tail"]) panel(id, wide * 2, high, () => { g.fillStyle = gold ? l.a : l.a; g.fillRect(0, roof - sill - 0.24, wide * 2, 0.3); if (id === "tail") { g.save(); g.translate(wide, low + 0.12); drawWord(g, l.word, wide * 0.86, 0.1, "#ffffff", "#14171c"); g.restore(); } });
  made.set(key, c); if (made.size > 40) made.delete(made.keys().next().value); return c;
}
