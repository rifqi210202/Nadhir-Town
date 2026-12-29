// Draws the paint, the face and the tail of an angkot from the few words in models.js. One drawing for all nineteen.
import { kit } from "../cars/panels.js";

const BLACK = "#15181a", DARK = "#24282b", GAP = "#3a3f42", AMBER = "#ff9a1f", CHROME = "#cfd6da";
/** @param {any} c One line of models.js, finished */
export function artOf(c) {
  const w = c.half / 0.84, flat = !c.nose, draw = (o) => {
    const k = kit(o), { box, shape, line, disc, headDisc, headBox, headShape, brakeBox, brakeDisc, tail, crease, side, plate, bars, chrome, lit, band } = k, T = k.T, D = k.D, X = (v) => v * w, [b, f] = c.ends, front = c.three ? f - 0.3 : c.wheels[1], back = c.load ? b - 0.4 : c.wheels[0];
    // Two colors with a thin line between them, as every town paints its own.
    const waist = c.belt * 0.62; if (!c.wood) { band(0.1, waist, c.second); band(waist, waist + 0.022, "#ffffff"); } band(0.1, c.sill + 0.05, DARK); crease([[f - 0.2, waist + 0.02], [Math.max(b, back) + 0.05, waist + 0.02]]);
    // The arches, the doors and their handles.
    for (const x of c.three ? [] : c.load ? [front] : [back, front]) line(side(Array.from({ length: 25 }, (_, i) => { const a = -0.25 + (i / 24) * 3.64; return [x + (c.wheelR + 0.045) * Math.cos(a), c.wheelR + (c.wheelR + 0.045) * Math.sin(a)]; })), DARK, 0.035);
    const door = c.load ? b + 0.1 : f - c.nose - 1.02, open = f - c.nose - (flat ? 0.12 : 0.2), top = c.belt - 0.03; for (const x of [door, open]) line(side([[x, top], [x, x === open && !c.three ? c.wheelR * 2 + 0.06 : c.sill + 0.08]]), GAP, 0.009); line(side([[door + 0.07, top - 0.12], [door + 0.19, top - 0.12]]), c.bumper === "chrome" ? CHROME : DARK, 0.024);
    if (!c.load && !c.bus) { line(side([[door - 0.03, top], [door - 0.03, c.sill + 0.08]]), GAP, 0.007); line(side([[door - 0.1, top - 0.05], [back - 0.1, top - 0.05]]), GAP, 0.008); }
    if (c.ev) { line(side([[f - 0.2, waist + 0.07], [Math.max(b, back) + 0.05, waist + 0.07]]), "#8df0a8", 0.016); box(k.at(door + 0.4), waist + 0.12, k.at(door + 0.4) + 0.13, waist + 0.24, 0.02, "#e9fff2"); }

    // The bumper, then the mouth, then the lamps.
    const low = c.sill + 0.04, y1 = flat ? c.belt * 0.7 : T - 0.05, y0 = flat ? c.belt * 0.47 : T - 0.27, mid = (y0 + y1) / 2, m = c.mouth;
    if (c.bumper === "chrome") box(-0.2, low - 0.02, X(0.9), low + 0.1, 0.04, chrome(low - 0.02, low + 0.1)); if (c.bumper === "black") box(-0.2, low - 0.03, X(0.96), low + 0.15, 0.035, DARK); if (c.bumper === "body") { box(-0.2, low - 0.02, X(0.94), low + 0.03, 0.02, DARK); }
    if (c.bumper === "bull") { box(-0.2, low - 0.04, X(0.95), low + 0.18, 0.04, "#8b949a"); box(-0.2, low + 0.02, X(0.5), low + 0.09, 0.02, BLACK); disc(X(0.68), low + 0.07, 0.055, BLACK); disc(X(0.68), low + 0.07, 0.04, "#ffe9a8"); }
    if (m === "oval") { const p = Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * Math.PI - Math.PI / 2; return [Math.cos(a) * X(0.27), T - 0.2 + Math.sin(a) * 0.17]; }); shape(p, chrome(T - 0.37, T - 0.03)); shape(p.map(([x, y]) => [x * 0.88, T - 0.2 + (y - T + 0.2) * 0.86]), "#2b3034"); for (let y = T - 0.31; y < T - 0.07; y += 0.042) line([[0, y], [X(0.21) * Math.sqrt(Math.max(0, 1 - ((y - T + 0.2) / 0.16) ** 2)), y]], CHROME, 0.013); }
    if (m === "slats") for (const y of [mid - 0.05, mid, mid + 0.05]) line([[0, y], [X(0.26), y]], DARK, 0.016);
    if (m === "panel") { box(-0.2, y0 - 0.02, X(0.74), y1 + 0.03, 0.05, "#fbfaf4"); for (const y of [mid - 0.03, mid + 0.03]) line([[0, y], [X(0.32), y]], "#8b949a", 0.018); }
    if (m === "twin") { box(-0.2, y0, X(0.78), y1, 0.02, BLACK); for (const y of [mid - 0.045, mid + 0.045]) line([[0, y], [X(0.44), y]], CHROME, 0.03); }
    if (m === "black") { box(-0.2, y0, X(0.8), y1, 0.02, BLACK); bars(X(0.44), y0, y1, 4, "#59636a", 0.01); line([[0, y1], [X(0.79), y1]], "#aab4ba", 0.012); }
    if (m === "chrome") { box(-0.2, y0 + 0.02, X(0.74), y1 - 0.01, 0.06, chrome(y0, y1)); box(-0.2, y0 + 0.045, X(0.72), y1 - 0.035, 0.045, "#2b3034"); bars(X(0.36), y0 + 0.05, y1 - 0.04, 3, CHROME, 0.011); }
    if (m === "slots") { box(-0.2, y0 - 0.03, X(0.42), y1, 0.03, chrome(y0, y1)); for (let x = 0.02; x < X(0.38); x += 0.075) box(x, y0 + 0.005, x + 0.045, y1 - 0.03, 0.012, BLACK); }
    if (m === "wide") { box(-0.2, y1 - 0.09, X(0.42), y1 - 0.03, 0.02, chrome(y1 - 0.09, y1 - 0.03)); shape([[0, y0 - 0.02], [X(0.5), y0 - 0.02], [X(0.62), low + 0.06], [0, low + 0.06]], BLACK); bars(X(0.5), low + 0.06, y0 - 0.02, 3, "#4a5358", 0.01); }
    if (m === "chromebar") { shape([[0, y1 - 0.01], [X(0.36), y1 - 0.01], [X(0.42), y1 - 0.1], [X(0.32), y1 - 0.16], [0, y1 - 0.16]], BLACK); line([[0, y1 - 0.06], [X(0.37), y1 - 0.06]], chrome(y1 - 0.09, y1 - 0.03), 0.035); shape([[0, y0 - 0.03], [X(0.46), y0 - 0.03], [X(0.56), low + 0.06], [0, low + 0.06]], BLACK); bars(X(0.46), low + 0.05, y0 - 0.03, 2, "#4a5358", 0.01); }
    if (m === "smooth") line([[0, mid - 0.04], [X(0.3), mid - 0.04]], DARK, 0.022);
    if (m === "ev") { shape([[0, y0 - 0.02], [X(0.44), y0 - 0.02], [X(0.54), low + 0.07], [0, low + 0.07]], BLACK); line([[0, low + 0.1], [X(0.46), low + 0.1]], "#8df0a8", 0.014); disc(0, mid + 0.02, 0.035, "#19a974"); }

    const a = c.lamp; if (a === "round") headDisc(X(0.54), mid + (flat ? 0.01 : -0.06), 0.1, "#59656d");
    if (a === "twin") { headDisc(X(0.44), mid, 0.064, "#59656d"); headDisc(X(0.62), mid, 0.064, "#59656d"); }
    if (a === "square") { headBox(X(0.5), y0 + 0.02, X(0.74), y1 - 0.02, 0.02, "#30363a"); box(X(0.77), y0 + 0.02, X(0.86), y1 - 0.02, 0.015, AMBER); }
    if (a === "wide") { headBox(X(0.44), mid - 0.05, X(0.74), mid + 0.07, 0.025, "#30363a"); box(X(0.76), mid - 0.05, X(0.88), mid + 0.07, 0.02, AMBER); }
    const pod = (p, x, y, r) => { const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length; shape(p.map(([u, v]) => [cx + (u - cx) * 1.08, cy + (v - cy) * 1.16]), BLACK); headShape(p, [[x, y, r]]); disc(x, y, r + 0.012, "#6d7981"); disc(x, y, r, "#ffffff"); };
    if (a === "slim") pod([[X(0.42), y1 - 0.17], [X(0.44), y1 - 0.07], [X(0.7), y1 - 0.01], [X(0.86), y1], [X(0.84), y1 - 0.1], [X(0.66), y1 - 0.17]], X(0.58), y1 - 0.1, 0.045);
    if (a === "swept") pod([[X(0.42), y1 - 0.16], [X(0.46), y1 - 0.03], [X(0.68), y1 + 0.06], [X(0.88), y1 + 0.1], [X(0.86), y1 - 0.03], [X(0.68), y1 - 0.15]], X(0.57), y1 - 0.07, 0.048);
    if (a === "upright") pod([[X(0.52), y1 - 0.25], [X(0.52), y1 - 0.02], [X(0.68), y1 + 0.03], [X(0.85), y1 + 0.03], [X(0.84), y1 - 0.25]], X(0.64), y1 - 0.1, 0.05);
    if (a === "bar") { pod([[X(0.5), y1 - 0.17], [X(0.5), y1 - 0.04], [X(0.86), y1 + 0.0], [X(0.85), y1 - 0.13]], X(0.62), y1 - 0.1, 0.042); box(-0.2, y1 - 0.05, X(0.5), y1 - 0.025, 0.01, "#fbfeff"); lit((g) => box(-0.2, y1 - 0.05, X(0.5), y1 - 0.025, 0.01, "#ff0000", g)); }
    plate(c.bumper === "none" ? low + 0.1 : low + 0.03);
    if (!c.load) tail(() => { box(-0.2, c.sill, X(0.95), c.sill + 0.13, 0.03, c.bumper === "chrome" ? chrome(c.sill, c.sill + 0.13) : DARK); if (c.lamp === "round") { brakeDisc(X(0.62), 0.56, 0.07); disc(X(0.62), 0.72, 0.045, AMBER); } else { brakeBox(X(0.68), 0.46, X(0.84), Math.min(D - 0.1, 0.9), 0.02); box(X(0.68), 0.6, X(0.84), 0.69, 0, AMBER); } line([[X(0.62), D], [X(0.6), 0.42], [0, 0.42]], GAP, 0.008); plate(0.48); });
  };
  /** The windows: the door of the driver, and one for every row behind it. */
  const drawCabin = (g, s, { belt, roof }) => {
    const [b, f] = c.ends, foot = c.cabin.roof.at(-1)[0], peak = c.cabin.roof.at(-2)[0], y0 = belt + 0.07, y1 = roof - 0.15, pane = (pts, grow = 0.022) => { for (const [d, fill] of [[grow, "#101214"], [0, "#33404a"]]) { const cx = pts.reduce((n, p) => n + p[0], 0) / pts.length, cy = (y0 + y1) / 2; g.beginPath(); pts.forEach(([x, y], i) => { const u = x + Math.sign(x - cx) * d, v = y + Math.sign(y - cy) * d; if (i) g.lineTo(u, v); else g.moveTo(u, v); }); g.closePath(); g.lineJoin = "round"; g.fillStyle = fill; g.fill(); } g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.clip(); const l = Math.min(...pts.map((p) => p[0])), n = Math.max(...pts.map((p) => p[0])) - l; g.fillStyle = "rgba(205,222,232,.2)"; g.beginPath(); g.moveTo(l + n * 0.55, y0); g.lineTo(l + n * 0.75, y0); g.lineTo(l + n * 0.45, y1); g.lineTo(l + n * 0.25, y1); g.fill(); g.restore(); };
    const back = c.load ? b + 0.14 : f - c.nose - 0.98, tip = peak - 0.05, low = foot - 0.13, lean = (foot - peak) * 0.8;
    pane([[back, y0], [back, y1], [Math.min(tip, low - 0.1), y1], [Math.max(low, tip), y0 + 0.02], [low, y0]].filter((p, i, l) => i !== 3 || lean > 0.2));
    if (!c.load) { const from = b + 0.16, to = back - 0.1, n = c.rows ?? 3, wide = (to - from) / n; for (let i = 0; i < n; i++) pane([[from + i * wide + 0.03, y0], [from + i * wide + 0.03, y1], [from + (i + 1) * wide - 0.03, y1], [from + (i + 1) * wide - 0.03, y0]]); }
  };
  return { draw, drawCabin };
}
