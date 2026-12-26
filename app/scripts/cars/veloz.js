// Hand-drawn panels for the Toyota Veloz, following photos of the real car. No badge.
// Body panels are drawn on a strip that wraps the car: u = 0 at the middle of the nose, round the corner,
// along the side, to the middle of the tail. y is the height above the ground. Cabin sides use plain x, y.
const poly = (g, pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); };
const line = (g, pts, color, width, blur = 0) => { g.save(); g.filter = blur ? `blur(${blur}px)` : "none"; g.lineJoin = g.lineCap = "round"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = color; g.lineWidth = width; g.stroke(); g.restore(); };
const arc = (x, y, r, from, to, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
const BLACK = "#121416", TRIM = "#1d2023";

/** ink: everything that is not body paint. shade: grey, 50% is neutral, for creases and facets. at(x) turns a side position into u. */
export function drawBody(ink, shade, { at, length, wheels, wheelR }) {
  // --- nose
  poly(ink, [[0, 0.1], [0, 0.31], [0.63, 0.31], [0.7, 0.285], [at(wheels[1]), 0.285], [at(wheels[1]), 0.1]], TRIM);
  poly(ink, [[0, 0.345], [0.575, 0.345], [0.625, 0.305], [0, 0.305]], "#9aa0a5");
  poly(ink, [[0, 0.505], [0.4, 0.505], [0.46, 0.48], [0.6, 0.345], [0, 0.345]], BLACK);
  for (const y of [0.385, 0.42, 0.455]) line(ink, [[0, y], [0.4, y]], "#34393d", 0.007);
  poly(ink, [[0.6, 0.37], [0.655, 0.325], [0.625, 0.305], [0.572, 0.348]], "#c3c8cc");
  const grille = [[0, 0.915], [0.405, 0.915], [0.53, 0.71], [0.475, 0.572], [0, 0.572]];
  poly(ink, grille, BLACK);
  ink.save(); ink.beginPath(); grille.forEach(([x, y], i) => (i ? ink.lineTo(x, y) : ink.moveTo(x, y))); ink.clip();
  for (let r = 0; r < 9; r++) for (let i = -1; i < 9; i++) {
    const x = i * 0.074 + (r % 2 ? 0.037 : 0), y = 0.598 + r * 0.037, w = 0.021;
    poly(ink, [[x - w, y + 0.006], [x, y - 0.007], [x + w, y + 0.006], [x, y + 0.001]], "#a4abb0");
  }
  ink.restore();
  line(ink, [[0, 0.928], [0.4, 0.928], [0.45, 0.922]], "#d4d9dc", 0.014);
  poly(ink, [[0, 0.47], [0, 0.595], [0.2, 0.595], [0.2, 0.47]], "#0b0c0d"); line(ink, [[0, 0.482], [0.188, 0.482], [0.188, 0.583], [0, 0.583]], "#5b6166", 0.005);
  // lamp: a wedge that starts at the corner of the grille and ends in a tall light blade
  const lamp = [[0.41, 0.918], [0.6, 0.945], [0.86, 0.962], [0.97, 0.93], [0.95, 0.845], [0.86, 0.826], [0.58, 0.828], [0.5, 0.86]];
  poly(ink, lamp, "#22272b"); line(ink, [...lamp, lamp[0]], "#0e1012", 0.008);
  poly(ink, [[0.44, 0.914], [0.6, 0.936], [0.84, 0.951], [0.84, 0.938], [0.6, 0.922], [0.47, 0.905]], "#eef3f6");
  for (const x of [0.555, 0.635, 0.715]) poly(ink, [[x, 0.848], [x + 0.055, 0.848], [x + 0.075, 0.9], [x + 0.02, 0.897]], "#aeb8bf");
  for (const x of [0.572, 0.652, 0.732]) poly(ink, [[x, 0.858], [x + 0.028, 0.858], [x + 0.038, 0.886], [x + 0.012, 0.885]], "#ffffff");
  poly(ink, [[0.84, 0.95], [0.875, 0.948], [0.945, 0.922], [0.93, 0.856], [0.86, 0.842], [0.8, 0.842], [0.8, 0.858], [0.86, 0.862], [0.885, 0.915]], "#f7fbfd");
  // slit and corner vent with the fog lamp
  poly(ink, [[0.555, 0.752], [0.68, 0.778], [0.765, 0.78], [0.772, 0.6], [0.765, 0.36], [0.752, 0.36], [0.655, 0.585], [0.678, 0.742]], BLACK);
  poly(ink, [[0.765, 0.775], [0.787, 0.765], [0.785, 0.36], [0.768, 0.35]], "#8c9297");
  ink.beginPath(); ink.arc(0.712, 0.645, 0.04, 0, 7); ink.fillStyle = "#767e84"; ink.fill(); ink.beginPath(); ink.arc(0.712, 0.645, 0.027, 0, 7); ink.fillStyle = "#f1f4f3"; ink.fill();
  poly(shade, [[0.535, 0.71], [0.56, 0.748], [0.676, 0.74], [0.652, 0.585], [0.48, 0.572]], "#757575");
  poly(shade, [[0.48, 0.572], [0.652, 0.585], [0.75, 0.36], [0.64, 0.33], [0.47, 0.5]], "#8c8c8c");
  poly(shade, [[0.42, 0.9], [0.5, 0.855], [0.58, 0.822], [0.8, 0.82], [0.78, 0.785], [0.68, 0.78], [0.555, 0.755], [0.535, 0.715]], "#939393");
  // --- side
  const [back, front] = wheels, gap = "#3a3f42", side = (pts) => pts.map(([x, y]) => [at(x), y]);
  poly(ink, side([[front, 0.1], [front, 0.27], [back, 0.33], [back, 0.1]]), TRIM);
  line(ink, side([[front - 0.4, 0.255], [back + 0.42, 0.3]]), "#565c61", 0.01);
  const doors = { front: front - 0.4, middle: (front + back) / 2 - 0.06 };
  line(ink, side([[doors.front + 0.06, 1.1], [doors.front, 0.95], [doors.front, 0.3]]), gap, 0.007);
  line(ink, side([[doors.middle, 1.12], [doors.middle, 0.3]]), gap, 0.007);
  line(ink, side([[back - 0.02, 1.14], [back - 0.05, 0.9], ...arc(back, wheelR, wheelR + 0.13, 1.5, 0.35, 12)]), gap, 0.006);
  for (const x of [doors.middle + 0.15, back + 0.2]) { line(shade, side([[x - 0.06, 0.965], [x + 0.06, 0.965]]), "#4a4a4a", 0.05, 6); line(ink, side([[x - 0.06, 0.985], [x + 0.06, 0.98]]), "#c9ced1", 0.022); line(ink, side([[x - 0.06, 0.972], [x + 0.06, 0.967]]), "#7f868b", 0.006); }
  line(shade, side([[1.2, 0.9], [0.4, 0.93], [-1.2, 0.99]]), "#e2e2e2", 0.02, 5); line(shade, side([[1.2, 0.865], [0.4, 0.895], [-1.2, 0.955]]), "#565656", 0.04, 9);
  line(shade, side([[front - 0.5, 0.4], [back + 0.5, 0.5]]), "#dedede", 0.02, 6); line(shade, side([[front - 0.5, 0.365], [back + 0.5, 0.465]]), "#4e4e4e", 0.05, 10);
  for (const x of wheels) { line(shade, side(arc(x, wheelR, wheelR + 0.15, 0.1, 3.04)), "#e0e0e0", 0.018, 4); line(shade, side(arc(x, wheelR, wheelR + 0.175, 0.1, 3.04)), "#5c5c5c", 0.028, 7); line(ink, side(arc(x, wheelR, wheelR + 0.045, -0.2, 3.34)), "#15171a", 0.02); }
  // --- tail
  const L = length, end = (pts) => pts.map(([u, y]) => [L - u, y]);
  poly(ink, end([[0, 0.1], [0, 0.4], [0.5, 0.4], [0.62, 0.34], [0.9, 0.33], [0.9, 0.1]]), TRIM); poly(ink, end([[0, 0.3], [0.38, 0.3], [0.44, 0.24], [0, 0.24]]), "#9aa0a5");
  poly(ink, end([[0, 0.955], [0.42, 0.955], [0.5, 1.02], [0.8, 1.035], [0.88, 0.99], [0.8, 0.9], [0.5, 0.88], [0.4, 0.92], [0, 0.92]]), "#1a0c0d");
  poly(ink, end([[0, 0.944], [0.43, 0.944], [0.52, 1.003], [0.79, 1.018], [0.85, 0.985], [0.83, 0.965], [0.55, 0.955], [0.44, 0.93], [0, 0.93]]), "#e0342c");
  poly(ink, end([[0.53, 0.94], [0.81, 0.95], [0.77, 0.915], [0.52, 0.897]]), "#8d1a18");
  poly(ink, end([[0, 0.56], [0, 0.68], [0.2, 0.68], [0.2, 0.56]]), "#f1f0e8"); line(shade, end([[0, 0.8], [0.6, 0.78]]), "#5a5a5a", 0.05, 10); line(shade, end([[0, 0.835], [0.6, 0.815]]), "#dadada", 0.02, 6);
  line(ink, end([[0.56, 1.1], [0.56, 0.4]]), gap, 0.006);
}

/** Where light comes out: red channel for the front, green for the back, blue for the hottest spots. */
export function drawLamps(g, { length: L }) {
  g.globalCompositeOperation = "lighter"; const red = "#ff0000", hot = "#ff00ff";
  poly(g, [[0.44, 0.914], [0.6, 0.936], [0.84, 0.951], [0.84, 0.938], [0.6, 0.922], [0.47, 0.905]], red);
  for (const x of [0.555, 0.635, 0.715]) poly(g, [[x, 0.848], [x + 0.055, 0.848], [x + 0.075, 0.9], [x + 0.02, 0.897]], hot);
  poly(g, [[0.84, 0.95], [0.875, 0.948], [0.945, 0.922], [0.93, 0.856], [0.86, 0.842], [0.8, 0.842], [0.8, 0.858], [0.86, 0.862], [0.885, 0.915]], red);
  g.beginPath(); g.arc(0.712, 0.645, 0.034, 0, 7); g.fillStyle = hot; g.fill();
  poly(g, [[0, 0.944], [0.43, 0.944], [0.52, 1.003], [0.79, 1.018], [0.85, 0.985], [0.83, 0.965], [0.55, 0.955], [0.44, 0.93], [0, 0.93]].map(([u, y]) => [L - u, y]), "#00ff00");
}

/** Side of the cabin: one black frame around three windows, the last one running to a point. s scales real x. */
export function drawCabin(ink, s) {
  const P = (pts) => pts.map(([x, y]) => [x * s, y]);
  const glass = ink.createLinearGradient(0, 1.1, 0, 1.55); glass.addColorStop(0, "#4a555d"); glass.addColorStop(0.55, "#2b343a"); glass.addColorStop(1, "#191e22");
  const frame = P([[1.0, 1.1], [0.9, 1.19], [0.27, 1.515], [0.05, 1.555], [-1.0, 1.56], [-1.35, 1.53], [-1.62, 1.44], [-2.0, 1.215], [-1.86, 1.165], [-1.3, 1.135], [0.3, 1.1]]);
  poly(ink, frame, "#101214");
  poly(ink, P([[0.66, 1.15], [0.62, 1.24], [0.14, 1.485], [-0.16, 1.5], [-0.16, 1.14]]), glass);
  poly(ink, P([[-0.34, 1.145], [-0.34, 1.5], [-1.06, 1.5], [-1.16, 1.165]]), glass);
  poly(ink, P([[-1.33, 1.175], [-1.24, 1.485], [-1.36, 1.475], [-1.6, 1.39], [-1.87, 1.215], [-1.8, 1.19]]), glass);
  for (const [a, b] of [[0.36, 0.2], [-0.62, -0.8]]) poly(ink, P([[a, 1.16], [a - 0.2, 1.48], [b - 0.2, 1.48], [b, 1.16]]), "rgba(205,222,232,.13)");
  line(ink, P([[0.95, 1.098], [-1.3, 1.122], [-1.86, 1.153]]), "#b4bbc0", 0.007);
}
