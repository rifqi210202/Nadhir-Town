// What is painted on a coach: the livery, the windows, the face and the tail, each on a canvas that lies flat on that side.
import { liveries } from "./models.js";

const PX = 250, NAME = "NADH TRANS";
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = Math.round(w * PX); c.height = Math.round(h * PX); const g = c.getContext("2d"); g.scale(PX, PX); return [c, g]; };
const text = (g, s, x, y, size, color, { align = "center", font = "Baloo, sans-serif", weight = 900, wide = 9, slant = 0, edge = "" } = {}) => { g.save(); g.translate(x, y); g.transform(1, 0, slant, 1, 0, 0); g.scale(size / 100, size / 100); g.font = `${weight} 100px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle"; if (edge) { g.strokeStyle = edge; g.lineWidth = 16; g.lineJoin = "round"; g.strokeText(s, 0, 0, (wide / size) * 100); } g.fillText(s, 0, 0, (wide / size) * 100); g.restore(); };
const pill = (g, x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
const poly = (g, pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); };
const glassy = (g, y, h) => { const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, "#1c2834"); s.addColorStop(0.55, "#2f4254"); s.addColorStop(1, "#131b23"); return s; };

const GLOW = "#1fd6b4", bolt = (g, r) => poly(g, [[r * 0.25, -r], [-r * 0.65, r * 0.2], [-r * 0.05, r * 0.2], [-r * 0.25, r], [r * 0.65, -r * 0.2], [r * 0.05, -r * 0.2]], "#0a9c80");
/** The patterns. x runs from the tail (0) to the nose (L), y from the roof (0) to the road (H). */
const patterns = {
  parahyangan(g, L, H) {
    // Stripes that rush forward from the tail and come to a point.
    const sweep = (a, b, x, y, fill) => { g.beginPath(); g.moveTo(0, a); g.bezierCurveTo(L * 0.3, a, L * 0.42, y - 0.1, x, y); g.bezierCurveTo(L * 0.4, y + 0.12, L * 0.24, b, 0, b); g.closePath(); g.fillStyle = fill; g.fill(); };
    sweep(0, H, L * 0.74, H * 0.86, "#12468f"); sweep(H * 0.3, H * 1.3, L * 0.62, H * 0.9, "#1c7fd6"); sweep(H * 0.52, H * 1.4, L * 0.8, H * 0.93, "#ff7a1f"); sweep(H * 0.68, H * 1.6, L * 0.7, H * 1.02, "#ffc233");
    for (let i = 0; i < 4; i++) poly(g, [[L * 0.66 + i * 0.16, H * 0.68], [L * 0.7 + i * 0.16, H * 0.68], [L * 0.655 + i * 0.16, H * 0.83], [L * 0.615 + i * 0.16, H * 0.83]], ["#12468f", "#1c7fd6", "#ff7a1f", "#ffc233"][i]);
  },
  senja(g, L, H) {
    const s = g.createLinearGradient(0, H * 0.7, L, H * 0.3); [[0, "#6d2a94"], [0.32, "#c42f7c"], [0.62, "#f0593e"], [1, "#ffb02e"]].forEach(([k, c]) => s.addColorStop(k, c)); g.fillStyle = s; g.fillRect(0, 0, L, H);
    // The sun over the hills, and thin lines of light.
    g.globalAlpha = 0.9; g.fillStyle = "#ffe08a"; g.beginPath(); g.arc(L * 0.4, H * 0.86, 0.34, 0, 7); g.fill(); g.globalAlpha = 1; poly(g, [[0, H], [0, H * 0.84], [L * 0.13, H * 0.72], [L * 0.24, H * 0.86], [L * 0.33, H * 0.78], [L * 0.5, H * 0.93], [L * 0.62, H]], "#4a1a6b");
    g.strokeStyle = "#ffffff"; g.lineCap = "round"; [[0.62, 0.024], [0.66, 0.014], [0.7, 0.008]].forEach(([k, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(0, H * k); g.bezierCurveTo(L * 0.4, H * (k - 0.1), L * 0.6, H * (k + 0.3), L, H * (k + 0.16)); g.stroke(); });
  },
  mega(g, L, H) {
    // The layered clouds of the coast of Cirebon, from the tail to the middle.
    const cloud = (x, y, k) => ["#f2c14e", "#1f4f94", "#2f7cc4", "#6cc3ee", "#c9ecff"].forEach((c, i) => { const r = k * (1 - i * 0.19); g.fillStyle = c; g.beginPath(); for (const [u, v, q] of [[-0.78, 0.12, 0.42], [-0.28, -0.2, 0.52], [0.34, -0.1, 0.48], [0.84, 0.16, 0.36]]) { g.moveTo(x + u * r + q * r, y + v * r); g.arc(x + u * r, y + v * r, q * r, 0, 7); } g.rect(x - r * 0.9, y + 0.05 * r, r * 1.8, r * 0.42); g.fill(); });
    [[0.05, 0.94, 0.62], [0.2, 0.72, 0.5], [0.33, 0.97, 0.52], [0.03, 0.55, 0.42], [0.47, 0.88, 0.36], [0.58, 1.0, 0.34], [0.16, 0.36, 0.3], [0.7, 0.93, 0.22]].forEach(([x, y, k]) => cloud(x * L, y * H, k));
    g.strokeStyle = "#f2c14e"; g.lineWidth = 0.022; g.beginPath(); g.moveTo(L * 0.72, H * 0.985); g.bezierCurveTo(L * 0.8, H * 0.8, L * 0.9, H * 0.82, L, H * 0.8); g.stroke();
  },
  elang(g, L, H) {
    // One golden wing, feather by feather.
    for (let i = 0; i < 9; i++) { const k = i / 8, y = H * (0.98 - k * 0.72), tip = L * (0.6 - k * 0.32); g.beginPath(); g.moveTo(-0.1, y + 0.04); g.bezierCurveTo(L * 0.15, y - 0.16, tip * 0.8, y - 0.02, tip, H * (0.92 - k * 0.12)); g.bezierCurveTo(tip * 0.7, y + 0.1, L * 0.14, y + 0.06, -0.1, y + 0.14); g.closePath(); const s = g.createLinearGradient(0, 0, tip, 0); s.addColorStop(0, "#8f6416"); s.addColorStop(0.6, "#e9b949"); s.addColorStop(1, "#fff0bf"); g.fillStyle = s; g.fill(); }
    g.fillStyle = "#e9b949"; g.fillRect(L * 0.6, H * 0.935, L * 0.4, 0.02); g.fillRect(L * 0.64, H * 0.955, L * 0.36, 0.008);
  },
  kawung(g, L, H) {
    const s = g.createLinearGradient(0, 0, L, 0); s.addColorStop(0, "#6b1220"); s.addColorStop(1, "#8c1d2c"); g.fillStyle = s; g.fillRect(0, 0, L, H);
    // A band of kawung, the old batik of palm fruit, under a golden line that rises to the tail.
    g.save(); g.beginPath(); g.moveTo(0, H * 0.2); g.bezierCurveTo(L * 0.25, H * 0.3, L * 0.3, H * 0.78, L * 0.78, H * 0.83); g.lineTo(L * 0.72, H); g.lineTo(0, H); g.closePath(); g.fillStyle = "#f6e3b0"; g.fill(); g.clip(); const d = 0.2; for (let i = 0; i * d < L; i++) for (let j = 0; j * d < H; j++) for (let q = 0; q < 4; q++) { g.save(); g.translate(i * d, j * d); g.rotate((q * Math.PI) / 2 + Math.PI / 4); g.fillStyle = "#8c1d2c"; g.beginPath(); g.ellipse(0.068, 0, 0.056, 0.032, 0, 0, 7); g.fill(); g.fillStyle = "#f1cf7a"; g.beginPath(); g.arc(0.068, 0, 0.011, 0, 7); g.fill(); g.restore(); } g.restore();
    g.strokeStyle = "#f1cf7a"; g.lineWidth = 0.04; g.beginPath(); g.moveTo(0, H * 0.2); g.bezierCurveTo(L * 0.25, H * 0.3, L * 0.3, H * 0.78, L * 0.78, H * 0.83); g.lineTo(L, H * 0.83); g.stroke();
  },
  pantura(g, L, H) {
    // Waves of the north coast.
    [["#0c6b46", 0.12, 0.62], ["#159a63", 0.36, 0.72], ["#4cc78a", 0.56, 0.8], ["#b8ecc9", 0.72, 0.88], ["#ffc233", 0.82, 0.95]].forEach(([c, a, reach], i) => { g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * a); for (let k = 0; k <= 40; k++) { const u = k / 40; g.lineTo(u * L * reach * 1.1, H * (a + (1 - a) * u ** (1.5 + i * 0.3)) + Math.sin(u * 9 + i * 1.3) * 0.075 * (1 - u)); } g.lineTo(L * reach * 1.1, H); g.closePath(); g.fillStyle = c; g.fill(); });
  },
};

/** One side. `s` is 1 for the right side of the coach and -1 for the left, where the doors are. */
export function sideOf(c, id, axles, R, s, no, ev) {
  const L = c.long, H = c.high, look = liveries[id], [o, g] = sheet(L, H); if (s < 0) { g.translate(L, 0); g.scale(-1, 1); }
  // Until here everything was drawn with the nose on the right; words are turned back one by one.
  const word = (t, x, y, size, color, more) => { g.save(); g.translate(x, y); if (s < 0) g.scale(-1, 1); text(g, t, 0, 0, size, color, more); g.restore(); };
  g.fillStyle = look.front; g.fillRect(0, 0, L, H); patterns[id](g, L, H);
  const top = 0.2, deck = c.rows === "deck", front = L + 0.05, low = c.high * c.belt;
  /** A band of glass from the tail to the nose, cut in panes. */
  const band = (y, h, from, to, n, r = 0.07) => { g.save(); g.beginPath(); g.roundRect(from, y, to - from, h, r); g.clip(); g.fillStyle = glassy(g, y, h); g.fillRect(from, y, to - from, h); g.globalAlpha = 0.13; for (let i = 0; i < 5; i++) { const x = from + ((to - from) * (i + 0.35)) / 5; poly(g, [[x, y], [x + 0.18, y], [x - 0.06, y + h], [x - 0.24, y + h]], "#d9f0ff"); } g.globalAlpha = 1; g.fillStyle = "#0b1015"; for (let i = 1; i < n; i++) g.fillRect(from + ((to - from) * i) / n - 0.012, y, 0.024, h); g.restore(); };
  const pods = (y, h, from, to, n) => { for (let i = 0; i < n; i++) { const w = (to - from) / n; band(y, h, from + i * w + 0.03, from + (i + 1) * w - 0.03, 1, 0.055); g.fillStyle = "#f3d9a4"; g.globalAlpha = 0.6; g.fillRect(from + i * w + 0.07, y + h * 0.72, w - 0.14, h * 0.12); g.globalAlpha = 1; } };
  const h1 = low - top;
  if (deck) { band(top, H * 0.23, 0.12, front, 7); band(H * 0.45, H * 0.17, L * 0.4, front, 4, 0.05); }
  else if (c.rows === "high") band(top, h1 * 0.72, 0.12, front, 7);
  else if (c.rows === "wide") band(top - 0.05, h1 + 0.1, 0.1, front, 4, 0.12);
  else if (c.rows === "pods") { pods(top, h1 * 0.44, 0.14, L * 0.8, 7); pods(top + h1 * 0.54, h1 * 0.44, 0.14, L * 0.8, 7); band(top, h1, L * 0.83, front, 1); }
  else if (c.rows === "combi") { pods(top, h1 * 0.44, 0.14, L * 0.46, 4); pods(top + h1 * 0.54, h1 * 0.44, 0.14, L * 0.46, 4); band(top, h1, L * 0.49, front, 3); }
  else band(top, h1, 0.12, front, 6);
  // The band behind the first window, by which people know the maker.
  const sx = L * 0.79, sash = (pts) => { g.beginPath(); g.moveTo(pts[0], pts[1]); g.bezierCurveTo(...pts.slice(2, 8)); g.lineTo(pts[8], pts[9]); g.bezierCurveTo(...pts.slice(10, 16)); g.closePath(); g.fillStyle = look.front; g.fill(); g.strokeStyle = "#dfe6ec"; g.lineWidth = 0.014; g.stroke(); }, y1 = deck ? H * 0.23 + top : low;
  if (c.sash === "curve") sash([sx - 0.16, top - 0.02, sx + 0.12, top + 0.06, sx - 0.02, y1 - 0.12, sx + 0.24, y1 + 0.02, sx + 0.11, y1 + 0.02, sx - 0.14, y1 - 0.12, sx - 0.02, top + 0.1, sx - 0.3, top - 0.02]);
  if (c.sash === "slant") poly(g, [[sx - 0.02, top - 0.02], [sx + 0.12, top - 0.02], [sx - 0.02, y1 + 0.02], [sx - 0.16, y1 + 0.02]], look.front);
  if (c.sash === "arch") { g.strokeStyle = look.front; g.lineWidth = 0.09; g.beginPath(); g.arc(sx - 0.42, y1 + 0.02, y1 - top + 0.02, -Math.PI / 2, 0); g.stroke(); }
  // Hatches, doors, the line along the bottom, and dark wheel houses with a lip.
  g.strokeStyle = "rgba(8,14,22,.38)"; g.lineWidth = 0.011; const hy = H * 0.7; for (let i = 0; i < 4; i++) g.strokeRect(L * 0.36 + i * 0.36, hy, 0.36, H - hy - 0.16); g.beginPath(); g.moveTo(0.05, hy); g.lineTo(L * 0.36, hy); g.stroke();
  if (s < 0) { const dx = L - 0.52; g.lineWidth = 0.022; g.strokeStyle = "rgba(8,14,22,.6)"; g.strokeRect(dx, H * 0.36, 0.37, H * 0.56); band(H * 0.42, H * 0.34, dx + 0.05, dx + 0.32, 1, 0.03); if (!deck) { g.strokeRect(0.98 + (c.axles > 2 ? 0.42 : 0), H * 0.4, 0.32, H * 0.5); } }
  for (const x of axles) { const u = x + L / 2; g.fillStyle = "#0d1116"; g.beginPath(); g.arc(u, H - R + 0.02, R + 0.075, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 0.02; g.beginPath(); g.arc(u, H - R + 0.02, R + 0.085, Math.PI, 0); g.stroke(); }
  g.fillStyle = "rgba(8,12,18,.75)"; for (let i = 0; i < 5; i++) g.fillRect(0.16, H * 0.74 + i * 0.045, 0.34, 0.02);
  // An electric one has a glowing line along the bottom and a flap for the plug.
  if (ev) { const fx = c.axles > 2 ? L * 0.36 + 0.06 : L * 0.36 + 0.05; g.fillStyle = GLOW; g.fillRect(0.1, H - 0.235, L - 0.24, 0.035); pill(g, fx, H * 0.725, 0.27, 0.27, 0.05, "#f3fffb"); g.strokeStyle = GLOW; g.lineWidth = 0.022; g.strokeRect(fx + 0.02, H * 0.725 + 0.02, 0.23, 0.23); g.save(); g.translate(fx + 0.135, H * 0.725 + 0.135); g.scale(s, 1); bolt(g, 0.09); g.restore(); }
  // The name, the number of the coach, the route, and a red light at the tail.
  const mid = L * 0.52, ny = deck ? H * 0.68 : c.rows === "high" ? low * 0.98 : (low + hy) / 2 + 0.015, big = Math.min(0.26, deck ? 0.17 : c.rows === "high" ? 0.24 : (hy - low) * 1.05); word(NAME, deck ? L * 0.2 : mid, deck ? H * 0.54 : ny, deck ? 0.23 : big, look.text, { slant: -0.2, wide: deck ? 1.35 : 2.4, edge: look.edge });
  pill(g, L - 1.72, H * 0.735, 0.34, 0.15, 0.04, "#0d1116"); word(no, L - 1.55, H * 0.735 + 0.08, 0.12, "#ffd23f", { wide: 0.3 });
  pill(g, L * 0.79 - 0.72, top + 0.03, 0.44, 0.12, 0.03, "#0a0d10"); word("JKT–BDG", L * 0.79 - 0.5, top + 0.095, 0.085, "#ff9a1f", { wide: 0.4 });
  g.fillStyle = "#ff3b30"; g.fillRect(0, H * 0.72, 0.05, 0.12); g.fillStyle = "#ffa424"; for (let i = 0; i < 5; i++) g.fillRect(0.6 + i * ((L - 1.1) / 4), H - 0.2, 0.06, 0.028);
  return o;
}
/** The shapes of the lamps, for the left one; the right one is its mirror. x runs from the middle outward. */
const faces = {
  swept: (g, y, w) => { poly(g, [[w * 0.42, y + 0.1], [w * 0.98, y - 0.1], [w * 1.02, y + 0.06], [w * 0.6, y + 0.17]], "#eaf7ff"); poly(g, [[w * 0.5, y + 0.1], [w * 0.98, y - 0.06], [w * 0.98, y - 0.03], [w * 0.56, y + 0.13]], "#ffffff"); g.fillStyle = "#7fd0ff"; for (const x of [0.66, 0.82]) { g.beginPath(); g.arc(w * x, y + 0.07 - (x - 0.66) * 0.2, 0.042, 0, 7); g.fill(); } },
  slim: (g, y, w) => { poly(g, [[w * 0.5, y + 0.02], [w * 0.96, y - 0.1], [w * 1.0, y + 0.22], [w * 0.9, y + 0.2], [w * 0.86, y + 0.02], [w * 0.52, y + 0.08]], "#f4fbff"); g.fillStyle = "#8fd8ff"; for (const k of [0, 1, 2]) { g.beginPath(); g.arc(w * 0.74, y + 0.1 + k * 0.001, 0.045, 0, 7); g.fill(); } g.beginPath(); g.arc(w * 0.62, y + 0.12, 0.035, 0, 7); g.fill(); },
  triple: (g, y, w) => { pill(g, w * 0.42, y - 0.06, w * 0.58, 0.19, 0.09, "#1a222b"); for (const x of [0.54, 0.72, 0.9]) { g.fillStyle = "#e4f4ff"; g.beginPath(); g.arc(w * x, y + 0.035, 0.066, 0, 7); g.fill(); g.fillStyle = "#9bdcff"; g.beginPath(); g.arc(w * x, y + 0.035, 0.034, 0, 7); g.fill(); } },
  bars: (g, y, w) => { pill(g, w * 0.4, y - 0.08, w * 0.6, 0.25, 0.05, "#1a222b"); for (let i = 0; i < 3; i++) pill(g, w * (0.46 + i * 0.05), y - 0.045 + i * 0.075, w * (0.5 - i * 0.05), 0.04, 0.02, "#f0faff"); },
  wide: (g, y, w) => { pill(g, w * 0.44, y - 0.07, w * 0.54, 0.2, 0.07, "#e6f5ff"); g.fillStyle = "#8fcdf5"; for (const x of [0.58, 0.8]) { g.beginPath(); g.arc(w * x, y + 0.03, 0.058, 0, 7); g.fill(); } },
  hexa: (g, y, w) => { for (const x of [0.58, 0.84]) { poly(g, Array.from({ length: 6 }, (_, i) => [w * x + Math.cos((i * Math.PI) / 3) * 0.1, y + 0.03 + Math.sin((i * Math.PI) / 3) * 0.1]), "#eaf7ff"); g.fillStyle = "#86cdf7"; g.beginPath(); g.arc(w * x, y + 0.03, 0.045, 0, 7); g.fill(); } },
  round: (g, y, w) => { for (const x of [0.6, 0.84]) { g.fillStyle = "#c7d2da"; g.beginPath(); g.arc(w * x, y + 0.03, 0.105, 0, 7); g.fill(); g.fillStyle = "#f4fbff"; g.beginPath(); g.arc(w * x, y + 0.03, 0.084, 0, 7); g.fill(); } },
};
export function frontOf(c, id, half, no, ev) {
  const W = half * 2, H = c.high, look = liveries[id], [o, g] = sheet(W, H), top = 0.17, deck = c.glass === "deck", low = deck ? H * 0.62 : Math.max(H * 0.6, 1.28); g.fillStyle = look.front; g.fillRect(0, 0, W, H);
  const pane = (y, h) => { g.save(); g.beginPath(); g.roundRect(0.0, y, W, h, 0.05); g.clip(); g.fillStyle = glassy(g, y, h); g.fillRect(0, y, W, h); g.globalAlpha = 0.16; poly(g, [[W * 0.2, y], [W * 0.42, y], [W * 0.22, y + h], [0, y + h]], "#d9f0ff"); poly(g, [[W * 0.5, y], [W * 0.56, y], [W * 0.36, y + h], [W * 0.3, y + h]], "#d9f0ff"); g.restore(); };
  if (deck) { pane(top, H * 0.24); pane(H * 0.44, low - H * 0.44); } else if (c.glass === "double") { const cut = top + (low - top) * 0.38; pane(top, cut - top); pane(cut + 0.09, low - cut - 0.09); } else pane(top, low - top);
  // Between the two floors, or between the two windshields: the name. The route is lit above the driver.
  if (deck) text(g, NAME, half, H * 0.385, 0.19, look.ink, { wide: W * 0.78 }); const ly = deck ? H * 0.465 : c.glass === "double" ? top + (low - top) * 0.38 + 0.115 : top + 0.05; pill(g, half - 0.58, ly, 1.16, 0.155, 0.03, "#07090b"); text(g, "JAKARTA – BANDUNG", half, ly + 0.085, 0.115, "#ffa726", { wide: 1.08 });
  g.strokeStyle = "#0b0f13"; g.lineWidth = 0.022; for (const [a, b] of [[0.3, 0.75], [1.05, 1.5]]) { g.beginPath(); g.moveTo(a * half + 0.05, low - 0.02); g.lineTo(b * half, low - 0.2); g.stroke(); }
  // The mask with the lamps, the grille and the bumper.
  const y = low + (H - low) * 0.32, dark = id === "elang" || id === "mega" ? "#2b323a" : "#12171c"; g.beginPath(); g.moveTo(half * 0.3, low + 0.04); g.lineTo(W - half * 0.3, low + 0.04); g.lineTo(W - half * 0.5, y + 0.26); g.lineTo(half * 0.5, y + 0.26); g.closePath(); g.fillStyle = dark; g.fill(); g.strokeStyle = "#cfd8df"; g.lineWidth = 0.02; if (ev) { pill(g, half * 0.44, y + 0.03, W - half * 0.88, 0.055, 0.027, GLOW); g.save(); g.translate(half, y + 0.165); pill(g, -0.09, -0.09, 0.18, 0.18, 0.09, "#f3fffb"); bolt(g, 0.075); g.restore(); } else for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(half * (0.42 + i * 0.05), y + 0.02 + i * 0.075); g.lineTo(W - half * (0.42 + i * 0.05), y + 0.02 + i * 0.075); g.stroke(); }
  if (!deck) text(g, NAME, half, low + 0.115, 0.125, "#ffffff", { wide: half * 1.15 });
  for (const s of [-1, 1]) { g.save(); g.translate(half, 0); g.scale(s, 1); if (c.face !== "triple" && c.face !== "bars") { g.beginPath(); g.moveTo(half * 0.36, y + 0.06); g.quadraticCurveTo(half * 0.6, y - 0.2, half * 1.1, y - 0.18); g.lineTo(half * 1.1, y + 0.24); g.quadraticCurveTo(half * 0.6, y + 0.3, half * 0.36, y + 0.06); g.fillStyle = "#141a20"; g.fill(); } faces[c.face](g, y, half); g.fillStyle = "#ffa424"; g.fillRect(half * 0.86, H - 0.36, half * 0.12, 0.04); g.fillStyle = "#fff3c4"; g.beginPath(); g.arc(half * 0.7, H - 0.3, 0.05, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = "rgba(8,12,18,.82)"; g.fillRect(0, H - 0.21, W, 0.21); pill(g, half - 0.24, H - 0.4, 0.48, 0.15, 0.02, "#f8f9f5"); text(g, `B 7${no}2 NT`, half, H - 0.32, 0.115, "#11161a", { wide: 0.42 });
  return o;
}
export function backOf(c, id, half, no, ev) {
  const W = half * 2, H = c.high, look = liveries[id], [o, g] = sheet(W, H), deck = c.glass === "deck"; g.fillStyle = look.back; g.fillRect(0, 0, W, H); g.fillStyle = look.ink === look.back ? look.front : look.ink; g.globalAlpha = 0.9; g.fillRect(0, H * 0.6, W, 0.03); g.globalAlpha = 1;
  const pane = (y, h) => { pill(g, 0.16, y, W - 0.32, h, 0.1, glassy(g, y, h)); }; pane(0.22, H * (deck ? 0.2 : 0.24)); text(g, NAME, half, H * 0.54, 0.2, look.text, { wide: W * 0.76, edge: look.edge }); text(g, no, half, H * 0.44, 0.13, look.text, { wide: 0.6 });
  if (ev) { pill(g, half - 0.45, H * 0.68, 0.9, 0.05, 0.025, GLOW); g.save(); g.translate(half, H * 0.76); pill(g, -0.1, -0.1, 0.2, 0.2, 0.1, "#f3fffb"); bolt(g, 0.08); g.restore(); } else { g.fillStyle = "rgba(6,10,14,.8)"; for (let i = 0; i < 5; i++) g.fillRect(half - 0.4, H * 0.66 + i * 0.05, 0.8, 0.025); } for (const s of [0, 1]) for (const [k, col] of ["#ff2d2d", "#ff2d2d", "#ffa424", "#f5fbff"].entries()) pill(g, s ? W - 0.24 : 0.1, H * 0.6 + k * 0.135, 0.14, 0.115, 0.04, col);
  pill(g, half - 0.24, H - 0.36, 0.48, 0.14, 0.02, "#f8f9f5"); text(g, `B 7${no}2 NT`, half, H - 0.285, 0.11, "#11161a", { wide: 0.42 }); g.fillStyle = "rgba(8,12,18,.82)"; g.fillRect(0, H - 0.17, W, 0.17); return o;
}
