// The four stock cars, as numbers for chubby() in scripts/cars/models.js: low, wide, a blade of a spoiler, thick slicks. Metres of the real cars, front is +x.
// There are only numbers and drawings here, nothing of three.js. What a car wears is in livery.js.
// It reads no TypeScript, because some of the scripts that take pictures give these files to a browser as they are.
/** Which car every driver has. A test compares this with game/nascar.ts. */
export const driven = { bayu: "camaro", mira: "camaro", hank: "camaro", lupe: "camaro", colt: "mustang", putri: "mustang", nils: "mustang", tejo: "mustang", aiko: "camry", omar: "camry", greta: "camry", reza: "camry", dutch: "ram", sari: "ram" };

const real = {
  // A long hood, a short tail, and a roof like a cap.
  camaro: { length: 4.95, squash: 0.62, wheels: [-1.4, 1.5], half: 0.92, corner: 0.12, round: 0.46, flare: 0.05, sill: 0.1,
    top: [[-2.475, 0.93], [-2.0, 0.99], [-1.1, 0.97], [0.4, 0.92], [1.5, 0.87], [2.1, 0.77], [2.475, 0.66]],
    cabin: { belt: 0.92, tumble: 0.76, roof: [[-1.85, 0.98], [-1.1, 1.22], [-0.6, 1.31], [0.02, 1.31], [0.28, 1.23], [1.0, 0.91]], glass: [-0.9, 0.16], pillars: [] } },
  // A fastback: the roof runs down to the tail in one line, and the nose is square.
  mustang: { length: 4.95, squash: 0.62, wheels: [-1.42, 1.48], half: 0.92, corner: 0.1, round: 0.42, flare: 0.055, sill: 0.1,
    top: [[-2.475, 0.96], [-2.05, 1.0], [-1.1, 0.97], [0.4, 0.93], [1.5, 0.89], [2.15, 0.82], [2.475, 0.72]],
    cabin: { belt: 0.93, tumble: 0.76, roof: [[-2.05, 1.0], [-1.25, 1.2], [-0.6, 1.32], [-0.08, 1.33], [0.2, 1.25], [0.92, 0.92]], glass: [-1.02, 0.1], pillars: [] } },
  // A sedan: a longer cabin that sits further forward, and a sharp low nose.
  camry: { length: 4.95, squash: 0.62, wheels: [-1.4, 1.5], half: 0.92, corner: 0.14, round: 0.54, flare: 0.045, sill: 0.1,
    top: [[-2.475, 0.97], [-2.0, 1.02], [-1.1, 1.0], [0.5, 0.93], [1.5, 0.84], [2.1, 0.72], [2.475, 0.58]],
    cabin: { belt: 0.93, tumble: 0.78, roof: [[-1.75, 1.01], [-1.15, 1.28], [-0.7, 1.36], [0.14, 1.36], [0.44, 1.27], [1.2, 0.9]], glass: [-0.94, 0.3], pillars: [-0.36] } },
  // A truck: an upright face, a short cab, and a lid over the bed.
  ram: { length: 5.2, squash: 0.62, wheels: [-1.55, 1.6], half: 0.94, corner: 0.09, round: 0.36, flare: 0.05, sill: 0.13,
    top: [[-2.6, 1.08], [-2.2, 1.1], [-0.5, 1.09], [0.5, 1.06], [1.6, 1.03], [2.25, 0.98], [2.6, 0.88]],
    cabin: { belt: 1.05, tumble: 0.8, roof: [[-0.86, 1.1], [-0.68, 1.42], [-0.44, 1.52], [0.24, 1.53], [0.46, 1.45], [1.12, 1.05]], glass: [-0.5, 0.36], pillars: [] } },
};
const plain = { rim: 2, spoiler: 0, lip: null, tall: 0.97, room: 4.62 };
/** The shape of a model of game/nascar.ts, and the word for its drawing. @param {string} id */
export function stockNumbers(id) { const kind = kindIn(id); return { ...plain, ...real[kind], stock: kind }; }
/** All cars of one kind have the same shape. */
export const kindIn = (id) => driven[id.replace("nc-d-", "")] ?? id.slice(3).replace("-gold", "");

const BLACK = "#0f1214", GAP = "#2a2f33";
/** The face, the sides and the tail. On a stock car the lamps are stickers, so they are flat and sharp. @param {any} k The pens of panels.js @param {string} kind */
export function stockFace(k, kind) {
  const { box, shape, line, disc, headShape, brakeBox, tail, crease, flanks, side, lit, front, back, fade } = k, T = k.T, D = k.D, truck = kind === "ram", breath = (x0, y0, x1, y1) => { box(x0, y0, x1, y1, 0.02, BLACK); for (let y = y0 + 0.035; y < y1 - 0.015; y += 0.04) line([[Math.max(-0.1, x0), y], [x1 - 0.02, y]], "#454d53", 0.006); };
  crease([[front, T * 0.9], [0, T * 1.0], [back, D * 0.9]], 2); crease([[front - 0.4, 0.33], [back + 0.4, 0.38]], 2);
  flanks({ doors: [], top: T, handles: [], handleY: T - 0.1, low: 0.15, lip: "#0b0d0f" });
  // The skirts along the bottom, with their thin bright edge.
  box(-0.2, 0.08, k.L + 0.2 || 9, 0.15, 0, "#15181a"); line(side([[front - 0.42, 0.2], [back + 0.42, 0.2]]), "#aeb7bd", 0.01);
  // Pins that hold the hood, and the little flap of the filler.
  line(side([[back + 0.52, D - 0.06], [back + 0.62, D - 0.06], [back + 0.62, D - 0.16], [back + 0.52, D - 0.16], [back + 0.52, D - 0.06]]), GAP, 0.006); disc(side([[back + 0.57, 0]])[0][0], D - 0.11, 0.022, "#c9ced1");

  const rim = (pts) => shape(pts, "#0d1012"), lamp = (pts, hot) => { const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length; rim(pts.map(([x, y]) => [x + (x - mx) * 0.14, y + (y - my) * 0.3])); headShape(pts, hot); };
  if (kind === "camaro") {
    breath(-0.2, T - 0.2, 0.44, T - 0.13); shape([[0, 0.36], [0.62, 0.38], [0.74, 0.2], [0, 0.17]], BLACK); for (const y of [0.225, 0.28, 0.33]) line([[0, y], [0.62, y + 0.01]], "#4b545a", 0.008); line([[0, 0.4], [0.64, 0.42], [0.78, 0.2]], "#dfe5e8", 0.012);
    lamp([[0.5, T - 0.2], [0.5, T - 0.12], [0.86, T - 0.04], [0.88, T - 0.12]], [[0.62, T - 0.14, 0.032], [0.75, T - 0.11, 0.032]]);
  }
  if (kind === "mustang") {
    shape([[0, T - 0.08], [0.46, T - 0.09], [0.52, T - 0.26], [0, T - 0.28]], BLACK); for (let x = 0.03; x < 0.44; x += 0.07) for (const y of [T - 0.14, T - 0.21]) { shape([[x, y], [x + 0.03, y + 0.022], [x + 0.06, y], [x + 0.03, y - 0.022]], "#4d565c"); } shape([[0, 0.35], [0.6, 0.35], [0.72, 0.18], [0, 0.17]], BLACK); line([[0, 0.26], [0.64, 0.26]], "#4b545a", 0.01);
    lamp([[0.56, T - 0.2], [0.55, T - 0.09], [0.9, T - 0.05], [0.89, T - 0.17]], []); for (const x of [0.62, 0.71, 0.8]) { line([[x, T - 0.175], [x + 0.012, T - 0.09]], "#0d1012", 0.022); lit((c) => line([[x + 0.045, T - 0.165], [x + 0.055, T - 0.095]], "#0000ff", 0.03, 0, c)); }
  }
  if (kind === "camry") {
    shape([[0, 0.38], [0.52, 0.4], [0.7, 0.18], [0, 0.17]], BLACK); for (let y = 0.205; y < 0.37; y += 0.036) line([[0, y], [0.55, y]], "#525c62", 0.007); shape([[0.72, 0.42], [0.86, 0.46], [0.86, 0.25], [0.76, 0.24]], BLACK); breath(-0.2, T - 0.1, 0.32, T - 0.065);
    lamp([[0.34, T - 0.12], [0.6, T - 0.06], [0.93, T + 0.03], [0.93, T - 0.03], [0.62, T - 0.14]], [[0.66, T - 0.075, 0.03], [0.78, T - 0.035, 0.028]]);
  }
  if (truck) {
    shape([[0, T - 0.09], [0.5, T - 0.09], [0.56, T - 0.38], [0, T - 0.4]], fade(T - 0.4, T - 0.08, "#5f686e", "#f1f4f5", "#aab2b8")); shape([[0, T - 0.12], [0.47, T - 0.12], [0.52, T - 0.355], [0, T - 0.37]], BLACK); line([[0, T - 0.245], [0.49, T - 0.245]], "#cfd6da", 0.022); line([[0, T - 0.12], [0, T - 0.37]], "#cfd6da", 0.036); shape([[0, 0.36], [0.62, 0.36], [0.74, 0.18], [0, 0.17]], BLACK); line([[0, 0.265], [0.66, 0.265]], "#4b545a", 0.01);
    lamp([[0.6, T - 0.3], [0.58, T - 0.12], [0.9, T - 0.08], [0.9, T - 0.24]], [[0.68, T - 0.18, 0.042], [0.81, T - 0.16, 0.042]]);
  }
  // The splitter: a dark blade close to the ground.
  box(-0.2, 0.09, 1.2, 0.155, 0.01, "#0c0e10"); line([[0, 0.16], [0.95, 0.16]], "#d8342b", 0.012);

  tail(() => {
    if (kind === "camaro") for (const x of [0.5, 0.7]) { box(x - 0.015, D - 0.225, x + 0.165, D - 0.095, 0.035, "#170b0c"); brakeBox(x, D - 0.21, x + 0.15, D - 0.11, 0.028); }
    if (kind === "mustang") { box(0.4, D - 0.27, 0.92, D - 0.08, 0.02, "#170b0c"); for (const x of [0.44, 0.59, 0.74]) brakeBox(x, D - 0.25, x + 0.1, D - 0.1, 0.012); }
    if (kind === "camry") { const p = [[0.3, D - 0.16], [0.6, D - 0.12], [0.92, D - 0.04], [0.92, D - 0.16], [0.66, D - 0.22], [0.52, D - 0.2]]; shape(p.map(([x, y]) => [x * 1.02 - 0.012, y + (y > D - 0.13 ? 0.016 : -0.016)]), "#170b0c"); shape(p, fade(D - 0.22, D - 0.04, "#a31714", "#e02a22", "#ff5a48")); lit((c) => shape(p, "#00ff00", c)); }
    if (truck) { box(0.72, D - 0.36, 0.94, D - 0.06, 0.03, "#170b0c"); brakeBox(0.74, D - 0.34, 0.92, D - 0.08, 0.03); box(0.76, D - 0.235, 0.9, D - 0.19, 0.01, "#f3e9e4"); line([[0, D - 0.1], [0.6, D - 0.1], [0.62, 0.42], [0, 0.42]], GAP, 0.009); }
    // The diffuser with its fins.
    shape([[0, 0.09], [0, 0.31], [0.6, 0.31], [0.76, 0.2], [0.9, 0.2], [0.9, 0.09]], "#101315"); for (const x of [0.12, 0.27, 0.42, 0.57]) line([[x, 0.1], [x * 0.96, 0.28]], "#4b545a", 0.014); line([[0, 0.325], [0.62, 0.325]], "#aeb7bd", 0.008);
  });
}

/** The side windows: dark glass with the bars of the roll cage faintly behind it, and the net of the driver. `s` and `tall` turn real metres into those of the game. @param {string} kind */
export const stockCabin = (kind) => (g, s, { tall }) => {
  const r = real[kind].cabin.roof, low = real[kind].cabin.belt + 0.035, n = r.length, top = r[n - 3][1] - 0.075, foot = (a, b, y) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]), pen = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * s, y * tall) : g.moveTo(x * s, y * tall))); g.closePath(); };
  // Follows the pillars of this roof, a hand's width inside.
  const f0 = foot(r[n - 2], r[n - 1], low) - 0.17, f1 = foot(r[n - 2], r[n - 1], top) - 0.12, b1 = Math.max(r[1][0] + 0.2, r[2][0] - 0.12), b0 = kind === "ram" ? r[1][0] + 0.12 : r[0][0] + (kind === "mustang" ? 0.62 : 0.46), pane = [[f0, low], [Math.min(f1, r[n - 3][0] + 0.18), top], [b1, top], [b0, low]];
  const grow = (pts, d) => { const mx = pts.reduce((q, p) => q + p[0], 0) / pts.length, my = pts.reduce((q, p) => q + p[1], 0) / pts.length; return pts.map(([x, y]) => [x + Math.sign(x - mx) * d * 1.4, y + Math.sign(y - my) * d]); };
  pen(grow(pane, 0.03)); g.fillStyle = "#0b0d0f"; g.fill(); pen(pane); const dark = g.createLinearGradient(0, low * tall, 0, top * tall); dark.addColorStop(0, "#3a444b"); dark.addColorStop(0.6, "#222a2f"); dark.addColorStop(1, "#14181b"); g.fillStyle = dark; g.fill(); g.save(); pen(pane); g.clip();
  const bar = (x0, y0, x1, y1, w = 0.036) => { for (const [c, k] of [["rgba(8,10,12,.55)", 1.7], ["rgba(203,214,220,.55)", 1], ["rgba(255,255,255,.4)", 0.3]]) { g.beginPath(); g.moveTo(x0 * s, y0 * tall); g.lineTo(x1 * s, y1 * tall); g.strokeStyle = c; g.lineWidth = w * k; g.lineCap = "round"; g.stroke(); } };
  const m = (b1 + f1) / 2 - 0.06; bar(m, low - 0.05, m + 0.02, top + 0.05); bar(m, top, b0 + 0.1, low - 0.02); bar(m, low + 0.02, b1 - 0.1, top); bar(m, low + 0.07, f0, low + 0.05); bar(m + 0.02, top - 0.02, f0 - 0.06, low);
  // The net in the window of the driver.
  g.strokeStyle = "rgba(18,20,22,.9)"; g.lineWidth = 0.014; for (let x = m + 0.07; x < f0 - 0.1; x += 0.07) { g.beginPath(); g.moveTo(x * s, low * tall); g.lineTo((x - 0.03) * s, top * tall); g.stroke(); } for (let y = low + 0.05; y < top; y += 0.055) { g.beginPath(); g.moveTo((m + 0.05) * s, y * tall); g.lineTo(f0 * s, y * tall); g.stroke(); }
  g.fillStyle = "rgba(214,230,240,.13)"; pen([[m + 0.3, low - 0.1], [m + 0.46, low - 0.1], [m + 0.2, top + 0.1], [m + 0.04, top + 0.1]]); g.fill(); g.restore();
};
