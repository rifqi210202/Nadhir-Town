import { random } from "@/game/race";

/**
 * The drawings of the ready-made liveries, on canvas. A livery has five panels, each seen upright: the right side, the left side, the top, the nose and the tail.
 * All sizes are in metres on the car, so a circle stays a circle on every model. y goes down from the roof.
 */
export type Panel = "right" | "left" | "top" | "nose" | "tail";
export const panels: Panel[] = ["right", "left", "top", "nose", "tail"];
type G = CanvasRenderingContext2D;
/** a and b are tail and nose, w half the width, belt the line under the windows, sill how far down the paint goes, from and to the cabin. */
export type Size = { a: number; b: number; w: number; belt: number; sill: number; from: number; to: number };
type Draw = (g: G, s: Size, panel: Panel) => void;
/** On the sides and the top x runs from tail to nose, and the left side is a mirror of the right. On nose and tail x runs across. */
type Art = { draw: Draw } | { /** One big drawing seen from above, which the sides, nose and tail continue. */ plane: (g: G, s: Size) => void } | { /** The same on both halves, so everything on the sides stands upright. y is the distance to the middle. */ fold: (g: G, s: Size) => void };

const fill = (g: G, color: string | CanvasGradient) => { g.fillStyle = color; g.fillRect(-9, -9, 18, 18); };
const disc = (g: G, x: number, y: number, r: number, color: string | CanvasGradient) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const shape = (g: G, color: string | CanvasGradient, f: () => void) => { g.fillStyle = color; g.beginPath(); f(); g.closePath(); g.fill(); };
const side = (p: Panel) => p === "right" || p === "left";
const poly = (g: G, color: string, ...pts: [number, number][]) => shape(g, color, () => pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))));

/** A soft closed blob. */
function blob(g: G, r: () => number, x: number, y: number, size: number, color: string, long = 1.5) {
  const n = 9, turn = r() * 6, pts = Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2, d = size * (0.55 + 0.6 * r()), px = Math.cos(t) * d * long, py = Math.sin(t) * d; return [x + px * Math.cos(turn) - py * Math.sin(turn), y + px * Math.sin(turn) + py * Math.cos(turn)]; });
  shape(g, color, () => { const mid = (i: number) => { const p = pts[i % n], q = pts[(i + 1) % n]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as const; }; g.moveTo(...mid(0)); for (let i = 1; i <= n; i++) { const p = pts[i % n]; g.quadraticCurveTo(p[0], p[1], ...mid(i)); } });
}
/** Tongues of fire that start at x0 and reach back, one under the other between y0 and y1. */
function fire(g: G, x0: number, y0: number, y1: number, reach: number[], grow: number) {
  const n = reach.length, high = (y1 - y0) / n; g.beginPath(); g.moveTo(x0 + 0.6, y0 - grow); g.lineTo(x0, y0 - grow);
  reach.forEach((len, i) => {
    const top = y0 + high * i, end = top + high, tip = x0 - len - grow * 2.4, at = top + high * (0.2 + 0.18 * (i % 2)), gap = x0 - len * 0.3 + grow;
    g.bezierCurveTo(x0 - len * 0.35, top - high * 0.12 - grow, x0 - len * 0.6, top + high * 0.3 - grow, tip, at); g.bezierCurveTo(x0 - len * 0.6, end + high * 0.05 + grow, x0 - len * 0.42, end - high * 0.2 + grow, gap, end - high * 0.14 + grow);
    if (i < n - 1) g.bezierCurveTo(gap + 0.07, end - high * 0.12 + grow, gap + 0.07, end + high * 0.12 - grow, gap, end + high * 0.12 - grow);
  });
  g.lineTo(x0 + 0.6, y1 + grow); g.closePath(); g.fill();
}
/** A round plate with a race number. */
function plate(g: G, x: number, y: number, r: number, turn = 0) {
  disc(g, x, y, r, "#15181c"); disc(g, x, y, r * 0.93, "#fbf9f1"); g.save(); g.translate(x, y); g.rotate(turn); g.scale(r / 100, r / 100); g.fillStyle = "#15181c"; g.font = '118px "Lilita One", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("45", 0, 6, 160); g.restore();
}
function flower(g: G, x: number, y: number, r: number, turn: number, petal: string, heart: string) {
  g.save(); g.translate(x, y); g.rotate(turn);
  for (let i = 0; i < 5; i++) { g.rotate((Math.PI * 2) / 5); shape(g, petal, () => { g.moveTo(0, 0); g.bezierCurveTo(-r * 0.75, -r * 0.45, -r * 0.5, -r * 1.1, -r * 0.12, -r); g.lineTo(0, -r * 0.84); g.lineTo(r * 0.12, -r); g.bezierCurveTo(r * 0.5, -r * 1.1, r * 0.75, -r * 0.45, 0, 0); }); g.fillStyle = heart; g.fillRect(-r * 0.03, -r * 0.5, r * 0.06, r * 0.5); disc(g, 0, -r * 0.5, r * 0.07, heart); }
  disc(g, 0, 0, r * 0.16, heart); g.restore();
}
/** One cloud of the Cirebon pattern, as a line that is drawn wide in a dark shade and ever narrower in lighter ones. */
function cloud(g: G, x: number, y: number, k: number, shades: string[]) {
  g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = g.lineCap = "round"; g.beginPath(); g.moveTo(-1.05, 0.12); g.bezierCurveTo(-0.95, -0.15, -0.72, -0.12, -0.62, -0.02); g.bezierCurveTo(-0.7, -0.42, -0.28, -0.52, -0.16, -0.24); g.bezierCurveTo(-0.12, -0.72, 0.42, -0.66, 0.38, -0.2); g.bezierCurveTo(0.6, -0.42, 0.9, -0.2, 0.72, 0.04); g.bezierCurveTo(0.86, -0.04, 1.05, 0.02, 1.12, 0.14); g.closePath();
  shades.forEach((c, i) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = 0.5 * (1 - i / (shades.length - 0.6)); g.stroke(); if (i === shades.length - 1) g.fill(); }); g.restore();
}

/** Rust and old dirt of a wreck, see junkyard.ts. The same spots every time, and they shrink while the car is repaired. `k` goes from 0 to 1. */
const rust = (k: number): Art => ({ plane: (g) => {
  const r = random(41); g.save();
  g.globalAlpha = 0.5 * k; for (let i = 0; i < 26; i++) blob(g, r, r() * 5.6 - 2.8, r() * 4.8 - 2.4, 0.34 * k, i % 2 ? "#7d6848" : "#9a8a6a", 1.7);
  g.globalAlpha = 1;
  for (let i = 0; i < 34; i++) { const x = r() * 5.6 - 2.8, y = r() * 4.8 - 2.4, size = (0.09 + r() * 0.17) * k, long = 1 + r(); for (const [c, s] of [["#c27a3a", 1.25], ["#9a4f1f", 1], ["#6a3212", 0.6]] as const) blob(g, random(i * 7 + 3), x, y, size * s, c, long); }
  // Small holes and chips.
  for (let i = 0; i < 60 * k; i++) disc(g, r() * 5.6 - 2.8, r() * 4.8 - 2.4, 0.012 + r() * 0.022, i % 3 ? "#8a4519" : "#4a240e");
  g.restore();
} });
export const art: Record<string, Art> = {
  "rust-3": rust(1), "rust-2": rust(0.72), "rust-1": rust(0.42),
  /** All parts are on, and it waits for paint: grey filler where the rust was. */
  "rust-0": { plane: (g) => { const r = random(41); fill(g, "#c9ccd0"); for (let i = 0; i < 22; i++) blob(g, r, r() * 5.6 - 2.8, r() * 4.8 - 2.4, 0.1 + r() * 0.14, i % 2 ? "#b1b6bb" : "#dde0e3", 1.6); } },
  stripes: { draw: (g, s, p) => { if (side(p)) return; for (const m of [-1, 1]) for (const [at, wide] of [[0.17, 0.17], [0.3, 0.028]]) { g.fillStyle = "#fbf9f1"; if (p === "top") g.fillRect(-9, m * at - wide / 2, 18, wide); else g.fillRect(m * at - wide / 2, -9, wide, 18); } } },
  retro: { draw: (g, s, p) => {
    const colors = ["#7a2f1c", "#d9481f", "#f08a1c", "#f7c23c"], t = 0.062;
    colors.forEach((c, i) => {
      g.strokeStyle = c; g.lineWidth = t + 0.004; g.beginPath();
      if (side(p)) { const y = s.belt + 0.13 + i * t, x = s.a + 0.5 + i * t * 0.9; g.moveTo(9, y); g.lineTo(x + 0.42, y); g.bezierCurveTo(x + 0.12, y, x + 0.1, y - 0.1, x, y - 0.35 - i * t); g.lineTo(x - 0.12, -1); }
      else if (p === "top") { for (const m of [-1, 1]) { g.moveTo(-9, m * (0.1 + i * t)); g.lineTo(9, m * (0.1 + i * t)); } } else { for (const m of [-1, 1]) { g.moveTo(m * (0.1 + i * t), -9); g.lineTo(m * (0.1 + i * t), 9); } }
      g.stroke();
    });
  } },
  flag: { draw: (g, s, p) => {
    const red = "#d8141f", white = "#fdfcf8"; fill(g, red); if (p === "top") return;
    const y = s.belt + 0.2, x0 = side(p) ? s.a - 0.1 : -s.w - 0.1, x1 = side(p) ? s.b + 0.1 : s.w + 0.1, wave = (x: number) => (side(p) ? Math.sin((x - s.b) * 3.4) * 0.075 : 0);
    const cut = (d: number, c: string) => shape(g, c, () => { g.moveTo(x0, 9); for (let x = x0; x <= x1; x += 0.02) g.lineTo(x, y + d + wave(x)); g.lineTo(x1, 9); }); cut(-0.03, "#9c0d16"); cut(0, white);
  } },
  checker: { draw: (g, s, p) => {
    const q = 0.105, black = "#16181b", white = "#fbf9f1"; if (p === "nose" || p === "tail") { g.fillStyle = white; g.fillRect(-9, s.belt + 0.34, 18, q * 2); for (let i = -12; i < 12; i++) for (const j of [0, 1]) if ((i + j) % 2) { g.fillStyle = black; g.fillRect(i * q, s.belt + 0.34 + j * q, q, q); } return; }
    if (p === "top") { const n = Math.ceil(s.w / q); g.save(); g.beginPath(); g.rect(s.from - 0.1, -9, s.to - s.from - 0.05, 18); g.clip(); for (let x = Math.floor(s.from / q) - 1; x * q < s.to; x++) for (let z = -n; z < n; z++) { g.fillStyle = (x + z) % 2 ? black : white; g.fillRect(x * q, z * q, q + 0.002, q + 0.002); } g.restore(); return; }
    // The squares shrink towards the nose, as if the wind took them.
    for (let i = 0; s.a + i * q < s.b; i++) for (let j = -1; j < 10; j++) { const x = s.a + i * q, y = s.belt + 0.02 + j * q, k = Math.max(0, Math.min(1, 1.25 - ((x - s.a) / (s.b - s.a)) * 1.35)); if (!k) continue; g.fillStyle = (i + j) % 2 ? black : white; g.fillRect(x + (q * (1 - k)) / 2, y + (q * (1 - k)) / 2, q * k + (k === 1 ? 0.002 : 0), q * k + (k === 1 ? 0.002 : 0)); }
  } },
  number: { draw: (g, s, p) => {
    const mid = (s.belt + s.sill) / 2 + 0.01, door = (s.a + s.b) / 2;
    if (side(p)) { g.fillStyle = "#e2231a"; g.fillRect(-9, mid - 0.1, 18, 0.2); g.fillStyle = "#fbf9f1"; g.fillRect(-9, mid - 0.13, 18, 0.03); g.fillRect(-9, mid + 0.1, 18, 0.03); if (p === "left") { g.save(); g.translate(door, 0); g.scale(-1, 1); g.translate(-door, 0); plate(g, door, mid, 0.25); g.restore(); } else plate(g, door, mid, 0.25); return; }
    const along = p === "top"; g.fillStyle = "#e2231a"; if (along) g.fillRect(-9, -0.13, 18, 0.26); else g.fillRect(-0.13, -9, 0.26, 18); g.fillStyle = "#fbf9f1"; for (const m of [-1, 1]) if (along) g.fillRect(-9, m * 0.15 - 0.015, 18, 0.03); else g.fillRect(m * 0.15 - 0.015, -9, 0.03, 18);
    if (along) plate(g, (s.to + s.b) / 2 - 0.02, 0, Math.min(0.27, (s.b - s.to) * 0.42), -Math.PI / 2);
  } },
  dots: { plane: (g) => { const q = 0.24; for (let i = -12; i < 12; i++) for (let j = -12; j < 12; j++) disc(g, (i + (j % 2 ? 0.5 : 0)) * q, j * q * 0.87, 0.066, "#fffaf0"); } },
  camo: { plane: (g) => { const r = random(77); fill(g, "#7d8a52"); for (const [c, n] of [["#4f6238", 60], ["#a89a68", 46], ["#2d3a26", 44]] as const) for (let i = 0; i < n; i++) blob(g, r, r() * 5.6 - 2.8, r() * 4.6 - 2.3, 0.12 + r() * 0.12, c, 1.9); } },
  zebra: { plane: (g) => {
    const r = random(12); fill(g, "#fbf9f1");
    for (let i = -13; i < 14; i++) { const x = i * 0.23; for (const m of [-1, 1]) { const wide = 0.05 + r() * 0.035, bend = (r() - 0.5) * 0.24, far = 1.15 + r() * 0.6, lean = 0.22; shape(g, "#17181b", () => { const at = 0.02 + r() * 0.12; g.moveTo(x, m * at); g.bezierCurveTo(x + wide + bend, m * 0.45, x + wide * 1.4 + lean, m * 0.8, x + lean + bend, m * far); g.bezierCurveTo(x + lean - wide * 1.5, m * 0.8, x - wide + bend * 0.6, m * 0.45, x, m * at); }); } }
  } },
  drip: { draw: (g, s, p) => {
    const main = "#ff3d8b", light = "#ff8fbd"; if (p === "top") return fill(g, main); const r = random(p === "tail" ? 31 : p === "nose" ? 19 : 8), y = s.belt + 0.05, x0 = side(p) ? s.a : -s.w, x1 = side(p) ? s.b : s.w;
    g.fillStyle = main; g.fillRect(-9, -9, 18, 9 + y); let x = x0 - 0.05;
    while (x < x1 + 0.1) { const wide = 0.07 + r() * 0.07, long = 0.06 + r() ** 1.6 * (s.sill - s.belt) * 0.72, gap = 0.035 + r() * 0.03; g.fillStyle = main; g.beginPath(); g.moveTo(x - gap, y - 0.01); g.quadraticCurveTo(x, y, x, y + gap); g.lineTo(x, y + long); g.arc(x + wide / 2, y + long, wide / 2, Math.PI, 0, true); g.lineTo(x + wide, y + gap); g.quadraticCurveTo(x + wide, y, x + wide + gap, y - 0.01); g.fill(); g.strokeStyle = light; g.lineWidth = 0.016; g.lineCap = "round"; g.beginPath(); g.moveTo(x + wide * 0.28, y + long * 0.45); g.lineTo(x + wide * 0.28, y + long); g.stroke(); x += wide + gap * 2; }
  } },
  flames: { draw: (g, s, p) => {
    if (p === "tail") return; const layers: [number, string][] = [[0.026, "#fff3c4"], [0.012, "#d3190f"], [-0.004, "#ff7a12"], [-0.034, "#ffcf33"]];
    if (p === "nose") { const f = g.createLinearGradient(0, s.belt, 0, s.sill); f.addColorStop(0, "#ffb01f"); f.addColorStop(1, "#ffd84a"); g.fillStyle = f; return g.fillRect(-9, s.belt + 0.02, 18, 9); }
    const paint = (k: string) => { if (k !== "#ff7a12" && k !== "#ffcf33") return k; const f = g.createLinearGradient(s.b, 0, s.b - 1.5, 0); f.addColorStop(0, k === "#ffcf33" ? "#ffe469" : "#ffb01f"); f.addColorStop(1, k === "#ffcf33" ? "#ffb01f" : "#e8340e"); return f; };
    for (const [grow, c] of layers) { g.fillStyle = paint(c); if (side(p)) fire(g, s.b + 0.02, s.belt - 0.02, s.sill + 0.02, [1.15, 1.85, 1.45], grow); else fire(g, s.b + 0.02, -s.w, s.w, [0.8, 0.95, 0.75, 1, 0.75, 0.95, 0.8].map((k) => k * (s.b - s.to) * 0.86), grow); }
  } },
  rally: { draw: (g, s, p) => {
    const navy = "#10357a", sky = "#19a7e0", red = "#e9261f", white = "#fbfbf7", door = (s.a + s.b) / 2 + 0.05; fill(g, white);
    if (side(p)) { const y0 = -1, y1 = s.sill + 0.1, lean = 0.55, band = (x: number, wide: number, c: string) => poly(g, c, [x + lean, y0], [x + lean + wide, y0], [x + wide - lean, y1], [x - lean, y1]); band(s.a - 3, 3.45, navy); band(s.a + 0.52, 0.13, sky); band(s.a + 0.72, 0.09, red); poly(g, navy, [s.b + 0.1, s.sill - 0.16], [s.b + 0.1, s.sill + 0.2], [s.a, s.sill + 0.2]); poly(g, red, [s.b + 0.1, s.sill - 0.24], [s.b + 0.1, s.sill - 0.17], [s.a, s.sill + 0.17]); const put = () => plate(g, door, (s.belt + s.sill) / 2 - 0.03, 0.2); if (p === "left") { g.save(); g.translate(door * 2, 0); g.scale(-1, 1); put(); g.restore(); } else put(); return; }
    if (p === "top") { g.fillStyle = navy; g.fillRect(-9, -9, 9 + s.a + 0.62, 18); g.fillStyle = sky; g.fillRect(s.a + 0.67, -9, 0.1, 18); for (const m of [1, -1]) { poly(g, navy, [s.b + 0.1, m * 0.16], [s.b + 0.1, m * 0.44], [s.to + 0.06, m * 0.7], [s.to + 0.06, m * 0.58]); poly(g, red, [s.b + 0.1, m * 0.5], [s.b + 0.1, m * 0.58], [s.to + 0.06, m * 0.78], [s.to + 0.06, m * 0.73]); } return; }
    if (p === "tail") return fill(g, navy); g.fillStyle = navy; for (const m of [-1, 1]) g.fillRect(m < 0 ? -0.44 : 0.16, -9, 0.28, 18); g.fillRect(-9, s.sill - 0.17, 18, 9); g.fillStyle = red; g.fillRect(-9, s.sill - 0.24, 18, 0.07);
  } },
  kawung: { fold: (g) => {
    fill(g, "#4a2614"); const q = 0.3; for (let i = -10; i < 11; i++) for (let j = -2; j < 11; j++) { g.save(); g.translate(i * q, j * q); for (let k = 0; k < 4; k++) { g.save(); g.rotate(Math.PI / 4 + (k * Math.PI) / 2); g.translate(q * 0.355, 0); g.fillStyle = "#e9c98a"; g.beginPath(); g.ellipse(0, 0, q * 0.29, q * 0.165, 0, 0, 7); g.fill(); g.strokeStyle = "#9a5a26"; g.lineWidth = 0.012; g.beginPath(); g.ellipse(0, 0, q * 0.21, q * 0.095, 0, 0, 7); g.stroke(); g.fillStyle = "#4a2614"; g.beginPath(); g.ellipse(-q * 0.03, 0, q * 0.1, q * 0.022, 0, 0, 7); g.fill(); g.restore(); } disc(g, 0, 0, 0.02, "#e9c98a"); disc(g, q / 2, 0, 0.012, "#c98a45"); disc(g, 0, q / 2, 0.012, "#c98a45"); g.restore(); }
  } },
  mendung: { fold: (g) => { fill(g, "#b3202a"); const blue = ["#ffffff", "#0c2f73", "#1d58ab", "#4a90d6", "#8fc4ee", "#d9eefc"]; for (let j = 0; j < 8; j++) for (let i = -6; i < 7; i++) cloud(g, i * 0.72 + (j % 2) * 0.36, j * 0.29 + 0.08, 0.235, blue); } },
  shark: { draw: (g, s, p) => {
    const skin = "#5e6f80", belly = "#eef2f4", y = s.belt + (s.sill - s.belt) * 0.5, x = s.b; fill(g, skin); if (p === "top") return; if (p === "tail") { g.fillStyle = belly; return g.fillRect(-9, y + 0.13, 18, 9); }
    const tooth = (px: number, py: number, w: number, h: number) => poly(g, "#ffffff", [px - w / 2, py], [px + w / 2, py], [px, py + h]);
    if (p === "nose") { g.fillStyle = "#14171a"; g.fillRect(-9, y - 0.05, 18, 0.38); g.fillStyle = "#c4161c"; g.fillRect(-9, y + 0.02, 18, 0.24); for (let i = -9; i < 10; i++) { tooth(i * 0.115, y - 0.02, 0.115, 0.12); tooth(i * 0.115 + 0.057, y + 0.31, 0.115, -0.12); } g.fillStyle = belly; return g.fillRect(-9, y + 0.33, 18, 9); }
    shape(g, belly, () => { g.moveTo(9, y + 0.3); g.lineTo(x - 0.4, y + 0.3); g.bezierCurveTo(x - 0.9, y + 0.05, s.a + 0.6, y + 0.2, s.a - 0.1, y + 0.12); g.lineTo(s.a - 0.1, 9); g.lineTo(9, 9); });
    // The mouth ends in a grin behind the front wheel.
    const tip = x - 1, up = s.belt + 0.13, jaw = (c: string, d: number) => shape(g, c, () => { g.moveTo(9, y - 0.05 + d); g.lineTo(x, y - 0.05 + d); g.bezierCurveTo(x - 0.3, y - 0.06 + d, tip + 0.4, up + 0.12 + d, tip + d * 2.4, up); g.bezierCurveTo(tip + 0.2, y + 0.12 - d, x - 0.35, y + 0.33 - d, x, y + 0.33 - d); g.lineTo(9, y + 0.33 - d); });
    jaw("#14171a", 0); jaw("#c4161c", 0.045); g.save(); g.beginPath(); g.moveTo(9, y - 0.05); g.lineTo(x, y - 0.05); g.bezierCurveTo(x - 0.3, y - 0.06, tip + 0.4, up + 0.12, tip, up); g.bezierCurveTo(tip + 0.2, y + 0.12, x - 0.35, y + 0.33, x, y + 0.33); g.lineTo(9, y + 0.33); g.clip();
    // The teeth stand on the two lips.
    const on = (q: number[], t: number) => { const u = 1 - t; return u * u * u * q[0] + 3 * u * u * t * q[1] + 3 * u * t * t * q[2] + t * t * t * q[3]; };
    for (let i = 0; i < 9; i++) { const t = 0.04 + i * 0.105, w = 0.125 - 0.06 * t, h = 0.13 - 0.08 * t; tooth(on([x, x - 0.3, tip + 0.4, tip], t), on([y - 0.05, y - 0.06, up + 0.12, up], t) - 0.012, w, h); tooth(on([x, x - 0.35, tip + 0.2, tip], t), on([y + 0.33, y + 0.33, y + 0.12, up], t) + 0.012, w, -h); } g.restore();
    const ex = x - 0.56, ey = s.belt + 0.075; g.save(); g.translate(ex, ey); g.scale(1.25, 1); disc(g, 0, 0, 0.078, "#14171a"); disc(g, 0, 0, 0.064, "#ffffff"); g.restore(); disc(g, ex + 0.02, ey + 0.004, 0.038, "#c4161c"); disc(g, ex + 0.024, ey + 0.004, 0.018, "#14171a"); poly(g, "#14171a", [ex - 0.12, ey - 0.1], [ex + 0.13, ey - 0.045], [ex + 0.12, ey - 0.015], [ex - 0.12, ey - 0.06]);
    g.strokeStyle = "#3d4a57"; g.lineWidth = 0.022; g.lineCap = "round"; for (let i = 0; i < 4; i++) { const px = tip - 0.1 - i * 0.075; g.beginPath(); g.moveTo(px, y - 0.16); g.quadraticCurveTo(px - 0.05, y - 0.04, px, y + 0.08); g.stroke(); }
  } },
  sakura: { draw: (g, s, p) => {
    const across = p === "nose" || p === "tail", top = p === "top", f = g.createLinearGradient(0, top ? -s.w : s.belt, 0, top ? s.w : s.sill); if (top) { f.addColorStop(0, "#fff4f6"); f.addColorStop(1, "#fff4f6"); } else { f.addColorStop(0, "#fff4f6"); f.addColorStop(1, "#f7a8bf"); } fill(g, f);
    const r = random(across ? 5 : top ? 9 : 21), x0 = across ? -s.w : s.a, x1 = across ? s.w : s.b, y0 = top ? -s.w : s.belt, y1 = top ? s.w : s.sill, at = (t: number): [number, number] => (top ? [x0 + t * (x1 - x0) * 0.98, -0.55 + 1.05 * t + 0.12 * Math.sin(t * 9)] : [x0 + t * (x1 - x0) * 0.8, y1 - 0.02 - (y1 - y0) * (0.25 + 0.68 * t) + 0.07 * Math.sin(t * 8)]);
    if (!across) { g.strokeStyle = "#6b3a2c"; g.lineCap = "round"; for (let i = 0; i < 40; i++) { g.lineWidth = 0.05 * (1 - i / 46); g.beginPath(); g.moveTo(...at(i / 40)); g.lineTo(...at((i + 1) / 40)); g.stroke(); } for (let i = 1; i < 9; i++) { const [px, py] = at(i / 9), up = i % 2 ? -1 : 1; g.lineWidth = 0.018; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + 0.08, py + up * 0.03, px + 0.16, py + up * 0.13); g.stroke(); } }
    for (let i = 0; i < (across ? 9 : 26); i++) { const [px, py] = across ? [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)] : at(r()); flower(g, px + (r() - 0.5) * 0.18, py + (r() - 0.5) * 0.26, 0.055 + r() * 0.05, r() * 6, r() < 0.4 ? "#f26a93" : r() < 0.6 ? "#fbb4c8" : "#ffffff", "#c22f5e"); }
    for (let i = 0; i < 34; i++) { g.save(); g.translate(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)); g.rotate(r() * 6); g.fillStyle = "#f58aac"; g.beginPath(); g.ellipse(0, 0, 0.022, 0.012, 0, 0, 7); g.fill(); g.restore(); }
  } },
  scales: { fold: (g, s) => {
    fill(g, "#4a0a08"); const q = 0.155, mix = (t: number) => { const a = [255, 206, 74], b = [196, 24, 18], c = [84, 8, 14], [u, v, k] = t < 0.5 ? [a, b, t * 2] : [b, c, t * 2 - 1]; return `rgb(${u.map((x, i) => Math.round(x + (v[i] - x) * k)).join(" ")})`; };
    for (let j = 26; j > -3; j--) for (let i = -20; i < 20; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * q, y = j * q * 0.52, t = Math.min(1, Math.max(0, y / (s.w + s.sill - s.belt))); disc(g, x, y, q * 0.56, "#3a0607"); disc(g, x, y - 0.006, q * 0.52, mix(t)); g.strokeStyle = "rgb(255 236 170 / .55)"; g.lineWidth = 0.009; g.beginPath(); g.arc(x, y - 0.012, q * 0.44, 0.35, Math.PI - 0.35); g.stroke(); }
  } },
  galaxy: { plane: (g) => {
    const r = random(404); fill(g, "#0b0b2a"); const glow = (x: number, y: number, d: number, c: string) => { const f = g.createRadialGradient(x, y, 0, x, y, d); f.addColorStop(0, c); f.addColorStop(1, `${c.slice(0, 7)}00`); g.fillStyle = f; g.fillRect(x - d, y - d, d * 2, d * 2); };
    for (let i = 0; i < 46; i++) { const t = r() * 6 - 3; glow(t + (r() - 0.5) * 0.7, Math.sin(t * 1.7) * 0.75 + (r() - 0.5) * 1.5, 0.3 + r() * 0.5, ["#7a2bd6aa", "#c22fb4aa", "#2458e0aa", "#17a7d8aa", "#ff6fa899"][Math.floor(r() * 5)]); }
    for (let i = 0; i < 700; i++) disc(g, r() * 6 - 3, r() * 5 - 2.5, 0.003 + r() ** 4 * 0.009, r() < 0.8 ? "#ffffff" : "#ffe9a8");
    for (let i = 0; i < 26; i++) { const x = r() * 5 - 2.5, y = r() * 4 - 2, k = 0.04 + r() * 0.05; glow(x, y, k, "#ffffffcc"); shape(g, "#ffffff", () => { for (let q = 0; q < 8; q++) { const t = (q * Math.PI) / 4, d = q % 2 ? k * 0.13 : k; if (q) g.lineTo(x + Math.cos(t) * d, y + Math.sin(t) * d); else g.moveTo(x + d, y); } }); }
  } },
  holo: { plane: (g) => {
    const r = random(88), f = g.createLinearGradient(-1.8, -1.2, 1.8, 1.2), c = ["#8ff2ff", "#b7a6ff", "#ff9be4", "#ffd59a", "#c8ffb0", "#8ff2ff"]; for (let i = 0; i <= 15; i++) f.addColorStop(i / 15, c[i % 5]); fill(g, f);
    const q = 0.34, at = (i: number, j: number): [number, number] => { const k = random((i + 40) * 97 + j + 40); return [(i + k() * 0.7) * q, (j + k() * 0.7) * q]; };
    for (let i = -11; i < 11; i++) for (let j = -9; j < 9; j++) for (const t of [[at(i, j), at(i + 1, j), at(i, j + 1)], [at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]]) { const v = r(); poly(g, v < 0.5 ? `rgb(255 255 255 / ${(0.5 - v) * 0.95})` : `rgb(60 30 160 / ${(v - 0.5) * 0.42})`, ...t); }
  } },
  lightning: { fold: (g, s) => {
    const f = g.createLinearGradient(s.a, 0, s.b, 0); f.addColorStop(0, "#0a1440"); f.addColorStop(0.6, "#1b3fa8"); f.addColorStop(1, "#4b2bb8"); fill(g, f); const r = random(61);
    const bolt = (y: number, w: number) => { const up: [number, number][] = [[s.b + 0.3, y]], down: [number, number][] = []; for (let x = s.b, k = 0; x > s.a - 0.2; x -= 0.22 + r() * 0.16, k++) { const at = y + (k % 2 ? 0.09 : -0.09) + (r() - 0.5) * 0.07, wide = w * (1 - (s.b - x) / (s.b - s.a + 0.5)); up.push([x, at - wide]); down.unshift([x + 0.05, at + wide]); } return [...up, ...down]; };
    for (const [y, w] of [[0.3, 0.035], [s.w + 0.14, 0.05], [s.w + 0.4, 0.03], [s.w - 0.18, 0.022]] as const) { const b = bolt(y, w); g.save(); g.shadowColor = "#6fe3ff"; g.shadowBlur = 26; poly(g, "#5fd4ff", ...b); g.restore(); g.save(); g.lineJoin = "round"; g.strokeStyle = "#5fd4ff"; g.lineWidth = 0.022; g.beginPath(); b.forEach(([x, q], i) => (i ? g.lineTo(x, q) : g.moveTo(x, q))); g.closePath(); g.stroke(); g.restore(); poly(g, "#ffffff", ...b); }
  } },
  songket: { fold: (g) => {
    fill(g, "#7a0f2b"); const q = 0.3, gold = "#f2c14e", pale = "#ffe9a8", rhomb = (x: number, y: number, w: number, h: number, c: string) => poly(g, c, [x - w, y], [x, y - h], [x + w, y], [x, y + h]);
    for (let j = -1; j < 10; j++) for (let i = -10; i < 11; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * q, y = j * q * 0.62; rhomb(x, y, q * 0.46, q * 0.56, gold); rhomb(x, y, q * 0.39, q * 0.47, "#7a0f2b"); rhomb(x, y, q * 0.27, q * 0.32, gold); rhomb(x, y, q * 0.17, q * 0.2, "#a3173a"); disc(g, x, y, q * 0.07, pale); for (const m of [-1, 1]) disc(g, x + m * q * 0.33, y, q * 0.03, pale); }
  } },
  lava: { plane: (g) => {
    const r = random(303), q = 0.36, f = g.createRadialGradient(0, 0, 0.2, 0, 0, 2.6); f.addColorStop(0, "#ffe04a"); f.addColorStop(0.5, "#ff7a1a"); f.addColorStop(1, "#e0260f"); fill(g, f);
    const at = (i: number, j: number): [number, number] => { const k = random((i + 40) * 89 + j * 3 + 50); return [(i + (j % 2 ? 0.5 : 0) + (k() - 0.5) * 0.55) * q, (j + (k() - 0.5) * 0.55) * q * 0.86]; };
    for (let j = -9; j < 9; j++) for (let i = -10; i < 10; i++) { const c = at(i, j), odd = j % 2 ? 1 : 0, near = [at(i + 1, j), at(i + odd, j + 1), at(i - 1 + odd, j + 1), at(i - 1, j), at(i - 1 + odd, j - 1), at(i + odd, j - 1)]; const pts = near.map((p, k) => { const n = near[(k + 1) % 6], m: [number, number] = [(c[0] + p[0] + n[0]) / 3, (c[1] + p[1] + n[1]) / 3]; return [c[0] + (m[0] - c[0]) * 0.84, c[1] + (m[1] - c[1]) * 0.84] as [number, number]; }); poly(g, r() < 0.5 ? "#231a1c" : "#33262a", ...pts); }
  } },
  gold: { plane: (g) => {
    const f = g.createLinearGradient(-2.4, -0.8, 2.4, 0.8), c = ["#a86f08", "#ffd75a", "#fff6cf", "#f0b429", "#c98a10", "#ffe27a"]; for (let i = 0; i <= 18; i++) f.addColorStop(i / 18, c[i % 6]); fill(g, f);
    const r = random(19); g.lineCap = "round"; for (let i = 0; i < 90; i++) { const x = r() * 5 - 2.5, y = r() * 4 - 2, l = 0.2 + r() * 0.5; g.strokeStyle = r() < 0.5 ? "rgb(255 255 255 / .3)" : "rgb(120 72 0 / .16)"; g.lineWidth = 0.004 + r() * 0.01; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + l * 0.33); g.stroke(); }
  } },
};
