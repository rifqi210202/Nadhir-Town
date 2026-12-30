// Hand-drawn panels for the newer cars, each following the best known face of the real one. No badges, no lettering.
// Same strip as veloz.js: u = 0 at the middle of the nose, round the corner, along the side, to the middle of the tail.
// Both halves of the car share the strip, so everything drawn at u is mirrored for free.
const DARK = "#1d2023", BLACK = "#101214", GAP = "#3a3f42", AMBER = "#ff9a1f", PLATE = "#f1f0e8";

export function kit({ ink, shade, lamps, high, ends, at, length: L, wheels: [back, front], wheelR: R, noseTop: T, tailTop: D }) {
  let g = ink, h = lamps;
  const shape = (pts, fill, c = g) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };
  const box = (x0, y0, x1, y1, r, fill, c = g) => { c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, r); c.fillStyle = fill; c.fill(); };
  const disc = (x, y, r, fill, c = g) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); };
  const line = (pts, color, width, blur = 0, c = g) => { c.save(); c.filter = blur ? `blur(${blur}px)` : "none"; c.lineJoin = c.lineCap = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = color; c.lineWidth = width; c.stroke(); c.restore(); };
  const fade = (y0, y1, ...stops) => { const f = ink.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => f.addColorStop(i / (stops.length - 1), s)); return f; };
  const chrome = (y0, y1) => fade(y0, y1, "#8d959b", "#f4f7f8", "#aab2b8", "#ffffff");
  const glass = (y0, y1) => fade(y0, y1, "#8d9aa4", "#dfe7ec", "#ffffff");
  /** Cuts a hole in what was drawn, so the paint shows. */
  const clear = (pts) => { g.save(); g.globalCompositeOperation = "destination-out"; shape(pts, "#000"); g.restore(); };
  const lit = (draw) => { h.globalCompositeOperation = "lighter"; draw(h); };
  /** Draws on the hood, seen from above: the first number counts back from the nose, the second one out from the middle. */
  const hood = (draw) => { const a = high("ink"), b = high("lamps"); for (const c of [a, b]) { c.save(); c.translate(ends[1], 0); c.scale(-1, 1); } g = a; h = b; draw(); g = ink; h = lamps; for (const c of [a, b]) c.restore(); };
  const headDisc = (x, y, r, ring = "chrome") => { if (ring) disc(x, y, r + 0.018, ring === "chrome" ? chrome(y - r, y + r) : ring); disc(x, y, r, glass(y - r, y + r)); line([[x - r * 0.45, y + r * 0.35], [x - r * 0.1, y + r * 0.6]], "#ffffff", r * 0.2); lit((c) => { disc(x, y, r, "#ff0000", c); disc(x, y, r * 0.55, "#0000ff", c); }); };
  const headBox = (x0, y0, x1, y1, r = 0.02, ring = "#c3c9cd") => { if (ring) box(x0 - 0.014, y0 - 0.014, x1 + 0.014, y1 + 0.014, r + 0.01, ring); box(x0, y0, x1, y1, r, glass(y0, y1)); for (let x = x0 + 0.03; x < x1 - 0.01; x += 0.03) line([[x, y0 + 0.012], [x, y1 - 0.012]], "rgba(110,125,135,.35)", 0.004); lit((c) => { box(x0, y0, x1, y1, r, "#ff0000", c); box(x0 + 0.03, y0 + 0.025, x1 - 0.03, y1 - 0.025, r, "#0000ff", c); }); };
  const headShape = (pts, hot = []) => { shape(pts, glass(Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1])))); lit((c) => { shape(pts, "#ff0000", c); hot.forEach(([x, y, r]) => disc(x, y, r, "#0000ff", c)); }); };
  const brakeBox = (x0, y0, x1, y1, r = 0.02) => { box(x0, y0, x1, y1, r, fade(y0, y1, "#8f1413", "#d3231d", "#ff5a48")); lit((c) => box(x0, y0, x1, y1, r, "#00ff00", c)); };
  const brakeDisc = (x, y, r) => { disc(x, y, r, fade(y - r, y + r, "#8f1413", "#e02a22", "#ff6a55")); disc(x, y, r * 0.35, "#ff9a86"); lit((c) => disc(x, y, r, "#00ff00", c)); };
  /** Draws as if standing behind the car: u = 0 is the middle of the tail. */
  const tail = (draw) => { for (const c of [ink, shade, lamps]) { c.save(); c.translate(L, 0); c.scale(-1, 1); } draw(); for (const c of [ink, shade, lamps]) c.restore(); };
  const side = (pts) => pts.map(([x, y]) => [at(x), y]);
  const arc = (x, r, from = -0.25, to = 3.39) => Array.from({ length: 33 }, (_, i) => { const a = from + ((to - from) * i) / 32; return [x + r * Math.cos(a), R + r * Math.sin(a)]; });
  const band = (y0, y1, fill) => box(-0.2, y0, L + 0.2, y1, 0, fill);
  const crease = (pts, depth = 1) => { line(side(pts), "#e0e0e0", 0.018, 5, shade); line(side(pts.map(([x, y]) => [x, y - 0.032])), depth > 1 ? "#4a4a4a" : "#5e5e5e", 0.036, 9, shade); };
  /** Doors, handles, wheel arches and the dark edge at the bottom, which every car has. */
  const flanks = ({ doors, top, handles, handleY, low = 0.17, arch = 0.045, lip = BLACK, cladding = 0, handle = "#c9ced1" }) => {
    band(0.1, low, DARK);
    for (const x of [back, front]) { if (cladding) { line(side(arc(x, R + 0.05 + cladding / 2)), "#2b2f33", cladding); } line(side(arc(x, R + arch)), lip, 0.022); line(side(arc(x, R + arch + cladding + 0.02, 0.1, 3.04)), "#dedede", 0.014, 4, shade); }
    for (const x of doors) line(side([[x, top], [x, low + 0.05]]), GAP, 0.007);
    if (doors.length > 1) line(side([[doors[0], low + 0.05], [doors.at(-1), low + 0.05]]), GAP, 0.006);
    for (const x of handles) { line(side([[x - 0.05, handleY], [x + 0.05, handleY]]), handle, 0.022); line(side([[x - 0.05, handleY - 0.014], [x + 0.05, handleY - 0.014]]), "#6f767b", 0.005); }
  };
  const plate = (y) => { box(-0.2, y, 0.165, y + 0.095, 0.012, PLATE); };
  const bars = (x1, y0, y1, n, color, width = 0.008) => { for (let i = 1; i <= n; i++) { const y = y0 + ((y1 - y0) * i) / (n + 1); line([[-0.1, y], [x1, y]], color, width); } };
  return { clear, hood, shape, box, disc, line, fade, chrome, glass, headDisc, headBox, headShape, brakeBox, brakeDisc, tail, side, band, crease, flanks, plate, bars, at, L, T, D, back, front, R, shade, ink, lit };
}

/** The lids of lamps that fold into the hood. */
const popUps = ({ line, hood }, x0, x1) => hood(() => { line([[0.04, x0 + 0.01], [0.27, x0], [0.27, x1], [0.05, x1 - 0.03], [0.04, x0 + 0.01]], GAP, 0.007); line([[0.045, x0 + 0.03], [0.05, x1 - 0.05]], "#15181a", 0.012); });
/** Round brake lamps in a row. */
const rounds = ({ disc, brakeDisc, chrome }, xs, y, r, ring = "#30363a") => { for (const x of xs) { disc(x, y, r, ring === "chrome" ? chrome(y - r, y + r) : ring); brakeDisc(x, y, r * 0.84); } };
const pipes = ({ disc }, xs, y, r) => { for (const x of xs) { disc(x, y, r, "#c3c9cd"); disc(x, y, r * 0.7, BLACK); } };

/** The side of a cab that sits on its front wheel: one door, a step under it, and the arch. */
const cabSide = ({ line, side, crease, front, R, T, band }) => {
  const back = front - 1.0; band(0.1, 0.33, "#33383c"); crease([[front + 0.5, T - 0.34], [back, T - 0.34]]); line(side([[front + 0.38, T - 0.02], [front + 0.38, 0.6]]), GAP, 0.009); line(side([[back + 0.5, T - 0.02], [back + 0.5, 0.42]]), GAP, 0.009); line(side([[back + 0.56, T - 0.2], [back + 0.7, T - 0.2]]), "#24282b", 0.03);
  line(side(Array.from({ length: 25 }, (_, i) => { const a = -0.2 + (i / 24) * 3.54; return [front + (R + 0.05) * Math.cos(a), R + (R + 0.05) * Math.sin(a)]; })), "#24282b", 0.05);
};
const art = {
  /** Round eyes, an oval chrome mouth with thin bars, and seams that stand up along the wings. */
  mini(k) {
    const { box, line, disc, headDisc, brakeBox, tail, crease, flanks, plate, T, D, front, back, side, chrome, shape } = k;
    crease([[front + 0.36, 0.6], [back - 0.3, 0.62]]); flanks({ doors: [front - 0.42, back + 0.46], top: 0.82, handles: [back + 0.56], handleY: 0.7 }); line(side([[front - 0.44, 0.235], [back + 0.44, 0.235]]), "#dfe4e6", 0.014);
    const mouth = [[0, T - 0.32], [0.2, T - 0.32], [0.29, T - 0.28], [0.31, T - 0.21], [0.27, T - 0.14], [0.16, T - 0.11], [0, T - 0.1]]; shape(mouth.map(([x, y]) => [x * 1.09, T - 0.21 + (y - T + 0.21) * 1.22]), chrome(T - 0.35, T - 0.08)); shape(mouth, "#0c0e10"); for (let i = 1; i < 7; i++) { const y = T - 0.32 + i * 0.031; line([[0, y], [0.3 - Math.abs(i - 3.4) * 0.018, y]], "#c9d0d5", 0.007); }
    headDisc(0.49, T - 0.18, 0.1); disc(0.5, T - 0.345, 0.034, chrome(T - 0.38, T - 0.31)); disc(0.5, T - 0.345, 0.025, AMBER); box(-0.2, 0.215, 0.72, 0.29, 0.03, chrome(0.215, 0.29)); box(0.36, 0.2, 0.4, 0.33, 0.016, chrome(0.2, 0.33)); plate(0.3);
    tail(() => { line([[0, D - 0.02], [0.36, D - 0.04], [0.4, D - 0.12], [0.4, 0.34], [0, 0.34]], GAP, 0.007); brakeBox(0.5, D - 0.3, 0.585, D - 0.1, 0.035); box(0.5, D - 0.16, 0.585, D - 0.1, 0.03, AMBER); box(-0.2, 0.215, 0.72, 0.29, 0.03, chrome(0.215, 0.29)); line([[0, 0.5], [0.09, 0.5]], "#e4e8ea", 0.02); plate(0.37); disc(0.3, 0.17, 0.03, "#c3c9cd"); disc(0.3, 0.17, 0.02, BLACK); });
  },
  /** The people's car: eyes on the wings, a domed lid between them, a step along the side, slots over the engine. */
  beetle(k) {
    const { box, line, disc, headDisc, brakeBox, tail, crease, flanks, plate, T, D, front, back, side, chrome } = k;
    crease([[front - 0.4, 0.74], [back + 0.42, 0.76]], 2); flanks({ doors: [front - 0.42, back + 0.48], top: 0.9, handles: [back + 0.58], handleY: 0.74 }); line(side([[front - 0.4, 0.19], [back + 0.4, 0.19]]), "#24282b", 0.05); line(side([[front - 0.4, 0.222], [back + 0.4, 0.222]]), "#dfe4e6", 0.012); line(side([[front - 0.42, 0.82], [back + 0.44, 0.84]]), "#e6eaec", 0.009);
    line([[0, 0.36], [0.2, 0.37], [0.3, 0.44], [0.36, T - 0.06], [0.4, T + 0.05]], GAP, 0.008); headDisc(0.53, T - 0.17, 0.105); line([[0, T - 0.02], [0, T - 0.17]], "#e6eaec", 0.014); disc(0, 0.43, 0.024, chrome(0.4, 0.46)); box(0.42, 0.34, 0.49, 0.375, 0.016, "#22272a"); disc(0.53, 0.38, 0.026, chrome(0.35, 0.41)); disc(0.53, 0.38, 0.019, AMBER);
    box(-0.2, 0.22, 0.76, 0.295, 0.035, chrome(0.22, 0.295)); box(0.27, 0.205, 0.315, 0.37, 0.02, chrome(0.205, 0.37)); plate(0.3);
    tail(() => { line([[0, D + 0.02], [0.3, D - 0.01], [0.37, D - 0.12], [0.33, 0.33], [0, 0.32]], GAP, 0.008); for (let i = 0; i < 5; i++) box(0.05 + i * 0.045, D - 0.1, 0.073 + i * 0.045, D - 0.01, 0.01, "#1b1f22"); brakeBox(0.49, D - 0.29, 0.575, D - 0.1, 0.04); box(0.49, D - 0.155, 0.575, D - 0.1, 0.03, AMBER); box(-0.2, 0.22, 0.76, 0.295, 0.035, chrome(0.22, 0.295)); box(0.27, 0.205, 0.315, 0.37, 0.02, chrome(0.205, 0.37)); plate(0.4); disc(0.2, 0.19, 0.028, "#c3c9cd"); disc(0.2, 0.19, 0.018, BLACK); });
  },
  /** The panda: dark below the waist, square eyes beside a slim grille, a black bumper with orange corners. */
  ae86(k) {
    const { box, line, headBox, brakeBox, tail, crease, flanks, plate, bars, T, D, front, back, side, band, disc } = k;
    crease([[front + 0.36, 0.64], [back - 0.3, 0.67]]); band(0.1, 0.44, "#1f2326"); line(side([[front + 0.4, 0.447], [back - 0.4, 0.447]]), "#c43a2e", 0.012); flanks({ doors: [front - 0.44, back + 0.46], top: 0.84, handles: [back + 0.56], handleY: 0.72, handle: "#24282b" });
    box(-0.2, T - 0.22, 0.7, T - 0.075, 0.015, "#14171a"); bars(0.33, T - 0.215, T - 0.08, 4, "#5b646a", 0.007); headBox(0.37, T - 0.207, 0.64, T - 0.088, 0.012, "#30363a"); box(0.69, T - 0.207, 0.76, T - 0.088, 0.012, AMBER);
    box(-0.2, 0.22, 0.9, T - 0.24, 0.02, "#1a1d20"); line([[0, T - 0.25], [0.86, T - 0.25]], "#454d52", 0.007); box(0.42, 0.36, 0.62, 0.41, 0.012, AMBER); box(-0.2, 0.15, 0.38, 0.25, 0.02, "#07090a"); bars(0.36, 0.15, 0.25, 2, "#30363a"); disc(0.52, 0.2, 0.042, "#c3c9cd"); disc(0.52, 0.2, 0.034, "#ffe9a8"); plate(0.31);
    tail(() => { box(-0.2, 0.2, 0.9, 0.42, 0.02, "#1a1d20"); box(-0.2, D - 0.29, 0.72, D - 0.11, 0.015, "#17191c"); brakeBox(0.3, D - 0.275, 0.7, D - 0.125, 0.012); box(0.56, D - 0.2, 0.7, D - 0.125, 0.008, AMBER); box(0.3, D - 0.275, 0.4, D - 0.21, 0.006, "#f3f3ee"); box(-0.2, D - 0.255, 0.165, D - 0.16, 0.012, PLATE); disc(0.42, 0.17, 0.036, "#c3c9cd"); disc(0.42, 0.17, 0.025, BLACK); });
  },
  /** A deep mouth with a chrome frame and one bar across, an eye at each end, a scoop before the back wheel. */
  mustang(k) {
    const { box, line, disc, headDisc, brakeBox, tail, crease, flanks, plate, bars, shape, T, D, front, back, side, chrome } = k;
    crease([[front + 0.38, 0.7], [back + 0.62, 0.68], [back - 0.32, 0.76]], 2); flanks({ doors: [front - 0.46, back + 0.6], top: 0.86, handles: [back + 0.7], handleY: 0.74 }); shape(side([[back + 0.56, 0.62], [back + 0.45, 0.68], [back + 0.45, 0.5], [back + 0.54, 0.46]]), "#16191b"); line(side([[front - 0.44, 0.2], [back + 0.44, 0.2]]), "#dfe4e6", 0.016);
    const mouth = [[0, T - 0.335], [0.37, T - 0.335], [0.41, T - 0.21], [0.37, T - 0.085], [0, T - 0.085]]; shape(mouth.map(([x, y]) => [x * 1.05, T - 0.21 + (y - T + 0.21) * 1.14]), chrome(T - 0.36, T - 0.07)); shape(mouth, "#0b0d0f"); bars(0.36, T - 0.33, T - 0.09, 7, "#33393e", 0.005); line([[0, T - 0.21], [0.38, T - 0.21]], "#d5dadd", 0.012); box(-0.09, T - 0.25, 0.085, T - 0.17, 0.015, chrome(T - 0.25, T - 0.17)); box(-0.09, T - 0.24, 0.074, T - 0.18, 0.01, "#0b0d0f");
    headDisc(0.56, T - 0.2, 0.093); box(-0.2, 0.3, 0.84, 0.385, 0.03, chrome(0.3, 0.385)); box(0.36, 0.215, 0.5, 0.265, 0.016, "#ffb347"); box(-0.2, 0.16, 0.3, 0.2, 0.012, BLACK); plate(0.255);
    tail(() => { shape([[0, D - 0.31], [0.66, D - 0.31], [0.68, D - 0.1], [0, D - 0.1]], "#1c2023"); for (const x of [0.3, 0.42, 0.54]) { box(x - 0.012, D - 0.3, x + 0.097, D - 0.11, 0.016, chrome(D - 0.3, D - 0.11)); brakeBox(x, D - 0.288, x + 0.085, D - 0.122, 0.01); } disc(0, D - 0.205, 0.06, chrome(D - 0.265, D - 0.145)); disc(0, D - 0.205, 0.045, "#15181a"); box(-0.2, 0.3, 0.84, 0.385, 0.03, chrome(0.3, 0.385)); plate(0.2); for (const x of [0.42]) { disc(x, 0.19, 0.036, "#c3c9cd"); disc(x, 0.19, 0.025, BLACK); } });
  },
  /** Wide square eyes with two lenses, a slot between them, a big mouth, slits in the hood and four round lamps behind. */
  skyline(k) {
    const { box, line, disc, headShape, brakeDisc, tail, crease, flanks, plate, bars, shape, hood, T, D, front, back, side, lit } = k;
    crease([[front + 0.38, 0.66], [back - 0.32, 0.72]], 2); crease([[front - 0.44, 0.34], [back + 0.44, 0.34]]); flanks({ doors: [front - 0.46, back + 0.5], top: 0.88, handles: [back + 0.6], handleY: 0.77, handle: "#5a6368" }); line(side([[front - 0.42, 0.2], [back + 0.42, 0.2]]), "#1a1d20", 0.03);
    const eye = [[0.33, T - 0.2], [0.35, T - 0.075], [0.62, T - 0.05], [0.8, T - 0.03], [0.83, T - 0.1], [0.78, T - 0.205], [0.6, T - 0.225]]; shape(eye.map(([x, y]) => [x + (x - 0.58) * 0.05, y + (y - T + 0.13) * 0.14]), "#101315"); headShape(eye); shape([[0.34, T - 0.19], [0.355, T - 0.088], [0.63, T - 0.064], [0.62, T - 0.212]], "#3b444b"); for (const [x, r] of [[0.42, 0.045], [0.55, 0.058]]) { disc(x, T - 0.137, r, "#aab4bb"); disc(x, T - 0.137, r * 0.72, "#ffffff"); lit((c) => disc(x, T - 0.137, r * 0.8, "#0000ff", c)); } box(0.7, T - 0.18, 0.79, T - 0.07, 0.02, AMBER);
    box(-0.2, T - 0.135, 0.26, T - 0.085, 0.018, BLACK); shape([[0, 0.17], [0.42, 0.17], [0.48, 0.24], [0.44, 0.4], [0, 0.4]], BLACK); bars(0.42, 0.175, 0.395, 3, "#4b545a", 0.007); shape([[0.54, 0.2], [0.72, 0.2], [0.72, 0.34], [0.56, 0.36]], BLACK); box(0.57, 0.29, 0.69, 0.335, 0.012, AMBER); plate(0.4);
    hood(() => { for (const x of [0.2, 0.245, 0.29]) line([[x, 0.12], [x + 0.03, 0.27]], "#121517", 0.014); });
    tail(() => { box(-0.2, D - 0.32, 0.78, D - 0.1, 0.03, "#26080a"); for (const [x, r] of [[0.38, 0.074], [0.59, 0.09]]) { disc(x, D - 0.21, r + 0.012, "#0e0f11"); brakeDisc(x, D - 0.21, r); } box(-0.2, 0.14, 0.44, 0.26, 0.03, DARK); disc(0.46, 0.2, 0.062, "#c3c9cd"); disc(0.46, 0.2, 0.046, BLACK); plate(D - 0.26); });
  },
  /** The old workhorse: square eyes in a chrome-edged grille, a steel bumper, a tailgate with a handle. */
  hilux(k) {
    const { box, line, headBox, brakeBox, tail, crease, flanks, plate, bars, T, D, front, back, side, chrome } = k;
    crease([[front + 0.38, 0.74], [back - 0.34, 0.76]], 2); flanks({ doors: [front - 0.5, front - 1.02], top: 0.94, handles: [front - 0.92], handleY: 0.83, low: 0.27, cladding: 0.03 }); line(side([[front - 1.14, 0.96], [front - 1.14, 0.32]]), "#15181a", 0.016); line(side([[front - 0.52, 0.52], [front - 1.12, 0.52]]), "#24282b", 0.03);
    box(-0.2, T - 0.32, 0.74, T - 0.09, 0.02, chrome(T - 0.32, T - 0.09)); box(-0.2, T - 0.3, 0.725, T - 0.11, 0.012, "#121517"); bars(0.4, T - 0.3, T - 0.11, 4, "#7b858b", 0.009); headBox(0.43, T - 0.285, 0.64, T - 0.125, 0.014, "#30363a"); box(0.67, T - 0.285, 0.72, T - 0.125, 0.01, AMBER);
    box(-0.2, 0.31, 0.88, 0.47, 0.03, chrome(0.31, 0.47)); box(-0.2, 0.345, 0.86, 0.375, 0, "#23272a"); box(0.44, 0.395, 0.6, 0.445, 0.012, AMBER); plate(0.34);
    tail(() => { line([[0, 0.5], [0.56, 0.5], [0.56, D]], GAP, 0.009); box(-0.2, D - 0.2, 0.46, D - 0.08, 0.02, "rgba(0,0,0,.12)"); line([[0, D - 0.1], [0.1, D - 0.1]], "#24282b", 0.03); brakeBox(0.6, D - 0.4, 0.71, D - 0.14, 0.012); box(0.6, D - 0.2, 0.71, D - 0.14, 0.008, AMBER); box(0.6, D - 0.4, 0.71, D - 0.35, 0.008, "#f3f3ee"); box(-0.2, 0.3, 0.86, 0.42, 0.02, chrome(0.3, 0.42)); plate(0.31); });
  },
  /** Square eyes in a black grille, steel bumper, plain flat sides. */
  kijang(k) {
    const { box, line, headBox, brakeBox, tail, crease, flanks, plate, bars, T, D, front, back, chrome, side, shape } = k;
    crease([[1.2, 0.7], [-1.3, 0.73]]);
    flanks({ doors: [front - 0.42, -0.1, -0.62], top: 0.96, handles: [0.02, -0.5], handleY: 0.8, low: 0.2 });
    line(side([[front - 0.44, 0.5], [back + 0.46, 0.5]]), "#2a2e31", 0.05); line(side([[front - 0.44, 0.507], [back + 0.46, 0.507]]), "#8e969b", 0.008);
    box(-0.2, T - 0.3, 0.64, T - 0.09, 0.02, "#1a1d20"); bars(0.33, T - 0.29, T - 0.1, 4, "#9aa2a7", 0.009); line([[0, T - 0.085], [0.62, T - 0.085]], "#d5dadd", 0.012);
    headBox(0.375, T - 0.27, 0.6, T - 0.12, 0.015); box(0.655, T - 0.27, 0.72, T - 0.12, 0.012, AMBER);
    box(-0.2, 0.25, 0.8, 0.43, 0.03, chrome(0.25, 0.43)); box(-0.2, 0.29, 0.79, 0.33, 0, "#23272a"); box(0.44, 0.355, 0.56, 0.4, 0.01, AMBER); plate(0.29);
    tail(() => { box(-0.2, 0.25, 0.8, 0.41, 0.03, chrome(0.25, 0.41)); box(-0.2, 0.285, 0.79, 0.32, 0, "#23272a"); brakeBox(0.52, D - 0.36, 0.64, D - 0.12, 0.015); box(0.52, D - 0.24, 0.64, D - 0.19, 0, AMBER); box(0.52, D - 0.36, 0.64, D - 0.32, 0, "#f3f3ee"); plate(0.5); line([[0, 0.64], [0.13, 0.64]], "#23272a", 0.02); line([[0.47, 1.1], [0.47, 0.43]], GAP, 0.006); });
  },
  /** Upright box, round eyes beside a slotted black grille, thick black wheel arches. */
  jimny(k) {
    const { box, line, disc, headDisc, brakeBox, tail, crease, flanks, plate, T, D, front, back, side } = k;
    k.band(0.1, 0.36, "#24282b"); crease([[1.1, 0.78], [-1.1, 0.8]]);
    flanks({ doors: [front - 0.46, back + 0.44], top: 1.0, handles: [back + 0.54], handleY: 0.82, low: 0.3, cladding: 0.075, handle: "#24282b" });
    box(-0.2, T - 0.33, 0.66, T - 0.1, 0.03, "#1a1d20"); for (const x of [0, 0.092, 0.184, 0.276]) box(x - 0.029, T - 0.3, x + 0.029, T - 0.13, 0.018, "#050607"); for (const x of [0.046, 0.138, 0.23, 0.322]) line([[x, T - 0.3], [x, T - 0.13]], "#5a6368", 0.012);
    headDisc(0.49, T - 0.215, 0.082, "#8b9499"); disc(0.655, T - 0.15, 0.028, AMBER); disc(0.655, T - 0.15, 0.012, "#ffc56b");
    box(-0.2, 0.2, 0.86, 0.47, 0.04, "#24282b"); box(-0.2, 0.27, 0.4, 0.37, 0.02, "#0c0e0f"); box(0.5, 0.29, 0.62, 0.38, 0.02, "#0c0e0f"); disc(0.56, 0.335, 0.034, "#e9eef0"); plate(0.375);
    tail(() => { box(-0.2, 0.2, 0.86, 0.45, 0.04, "#24282b"); brakeBox(0.46, 0.31, 0.62, 0.39, 0.012); box(0.35, 0.31, 0.45, 0.39, 0.012, AMBER);
      disc(0, 0.72, 0.27, "#16191b"); disc(0, 0.72, 0.215, "#33393d"); disc(0, 0.72, 0.2, "#24282b"); disc(0, 0.72, 0.07, "#4a5358"); line([[0.52, 1.1], [0.52, 0.47]], GAP, 0.007); });
  },
  /** Small hatchback: swept eyes joined by a chrome wing over a black mouth, tall curved tail lamps. */
  brio(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, front, back, lit, bars } = k, T = k.T - 0.09, D = k.D - 0.12;   // the hood rounds off above this line
    crease([[1.0, 0.66], [0, 0.71], [-1.1, 0.78]], 2); crease([[front - 0.5, 0.34], [back + 0.5, 0.4]]);
    flanks({ doors: [front - 0.42, -0.1, -0.5], top: 0.95, handles: [0.02, -0.42], handleY: 0.79 });
    shape([[0, T - 0.12], [0.36, T - 0.1], [0.42, T - 0.17], [0.3, T - 0.29], [0, T - 0.31]], BLACK); shape([[0, T - 0.115], [0.4, T - 0.085], [0.43, T - 0.12], [0.36, T - 0.165], [0, T - 0.19]], "#e3e8ea"); line([[0, T - 0.145], [0.37, T - 0.12]], "#9aa3a9", 0.008);
    const eye = [[0.38, T - 0.13], [0.5, T - 0.06], [0.7, T + 0.005], [0.86, T + 0.04], [0.8, T - 0.09], [0.66, T - 0.17], [0.46, T - 0.19]]; shape(eye.map(([x, y]) => [x + (x - 0.6) * 0.06, y + (y - T + 0.08) * 0.14]), "#1a1e21"); headShape(eye, [[0.53, T - 0.125, 0.04], [0.65, T - 0.09, 0.035]]); disc(0.53, T - 0.125, 0.045, "#59656d"); disc(0.53, T - 0.125, 0.032, "#ffffff"); shape([[0.74, T - 0.1], [0.8, T - 0.09], [0.835, T + 0.02], [0.78, T]], AMBER);
    shape([[0, 0.38], [0.4, 0.38], [0.5, 0.22], [0, 0.22]], BLACK); bars(0.4, 0.22, 0.38, 3, "#3b4247"); shape([[0.5, 0.4], [0.68, 0.45], [0.7, 0.3], [0.54, 0.26]], BLACK); disc(0.62, 0.36, 0.036, "#e9eef0"); plate(0.33);
    tail(() => { const red = [[0.46, D - 0.3], [0.5, D - 0.08], [0.62, D + 0.02], [0.76, D + 0.03], [0.74, D - 0.1], [0.64, D - 0.33]]; shape(red, "#c81f1a"); lit((c) => shape(red, "#00ff00", c)); shape([[0.5, D - 0.28], [0.52, D - 0.2], [0.68, D - 0.18], [0.64, D - 0.3]], "#f3e9e4"); shape([[0, 0.14], [0, 0.3], [0.44, 0.3], [0.52, 0.22], [0.52, 0.14]], DARK); box(0.52, 0.32, 0.66, 0.36, 0.01, "#d3231d"); plate(0.52); line([[0.44, D], [0.44, 0.4], [0, 0.4]], GAP, 0.006); });
  },
  /** Four round eyes in a black band, twin kidneys in the middle, box flares and a deep front skirt. */
  e30(k) {
    const { box, line, headDisc, brakeBox, tail, crease, flanks, plate, bars, T, D, chrome, front, back, ink, disc, side } = k;
    crease([[1.2, 0.68], [-1.2, 0.72]], 2); flanks({ doors: [front - 0.44, back + 0.44], top: 0.92, handles: [back + 0.54], handleY: 0.78, handle: "#24282b" });
    line(side([[front - 0.44, 0.42], [back + 0.44, 0.42]]), "#24282b", 0.036);
    box(-0.2, T - 0.27, 0.68, T - 0.09, 0.02, "#15181a"); bars(0.6, T - 0.265, T - 0.095, 5, "#30363a", 0.007);
    for (const s of [0]) { box(0.012 + s, T - 0.285, 0.098, T - 0.075, 0.03, chrome(T - 0.285, T - 0.075)); box(0.026, T - 0.27, 0.084, T - 0.09, 0.02, "#0b0d0e"); for (const x of [0.043, 0.067]) line([[x, T - 0.262], [x, T - 0.098]], "#7e878c", 0.005); }
    headDisc(0.26, T - 0.18, 0.07, "#7e878c"); headDisc(0.5, T - 0.18, 0.078, "#7e878c");
    box(-0.2, 0.3, 0.84, 0.45, 0.03, "rgba(0,0,0,0)"); line([[0, 0.455], [0.82, 0.455]], "#24282b", 0.022); box(0.5, 0.335, 0.7, 0.4, 0.012, AMBER); box(-0.2, 0.16, 0.42, 0.27, 0.03, BLACK); bars(0.4, 0.16, 0.27, 2, "#3b4247"); box(0.5, 0.18, 0.62, 0.26, 0.02, BLACK); plate(0.33);
    tail(() => { box(-0.2, D - 0.27, 0.68, D - 0.1, 0.01, "#1a1d1f"); brakeBox(0.28, D - 0.255, 0.66, D - 0.115, 0.012); box(0.5, D - 0.185, 0.66, D - 0.115, 0.006, AMBER); box(0.28, D - 0.255, 0.38, D - 0.2, 0.004, "#f3f3ee"); line([[0.28, D - 0.187], [0.66, D - 0.187]], "#3a0a0a", 0.006); box(-0.2, D - 0.24, 0.17, D - 0.135, 0.01, PLATE); line([[0, 0.42], [0.82, 0.42]], "#24282b", 0.03); disc(0.4, 0.19, 0.03, "#8e969b"); disc(0.4, 0.19, 0.019, BLACK); });
  },
  /** Smooth as a pebble: hidden eyes, a small oval mouth, orange markers, round lamps behind a dark bar. */
  rx7(k) {
    const { box, shape, line, disc, brakeDisc, tail, crease, flanks, T, front, back, D, lit, glass, side, plate } = k;
    crease([[front - 0.42, 0.62], [back + 0.4, 0.68]]); shape(side([[front - 0.44, 0.58], [front - 0.62, 0.5], [front - 0.46, 0.4]]), "#24282b");
    flanks({ doors: [front - 0.48, back + 0.42], top: 0.9, handles: [], handleY: 0.7 }); line(side([[back + 0.47, 0.79], [back + 0.56, 0.79]]), "#24282b", 0.02);
    box(-0.2, 0.24, 0.3, 0.38, 0.06, BLACK); line([[0, 0.31], [0.27, 0.31]], "#3b4247", 0.008); box(0.4, 0.245, 0.6, 0.35, 0.04, BLACK); disc(0.5, 0.297, 0.036, "#e9eef0");
    // pop-up lamps, closed: a line around each lid, and the slim lens below it that shines
    line([[0.3, T - 0.02], [0.32, T - 0.12], [0.6, T - 0.11], [0.62, T + 0.02]], GAP, 0.007); box(0.36, T - 0.185, 0.62, T - 0.14, 0.018, "#22272b"); box(0.37, T - 0.178, 0.55, T - 0.147, 0.014, glass(T - 0.178, T - 0.147)); box(0.56, T - 0.178, 0.7, T - 0.147, 0.014, AMBER); lit((c) => { box(0.37, T - 0.178, 0.55, T - 0.147, 0.014, "#ff00ff", c); });
    tail(() => { box(-0.2, D - 0.3, 0.7, D - 0.1, 0.09, "#1b1012"); brakeDisc(0.55, D - 0.2, 0.072); brakeDisc(0.38, D - 0.2, 0.072); disc(0.23, D - 0.2, 0.045, "#e9a13a"); box(-0.2, 0.15, 0.46, 0.27, 0.03, DARK); disc(0.38, 0.2, 0.05, "#9aa2a7"); disc(0.38, 0.2, 0.035, BLACK); plate(0.34); });
  },
  /** Big clear eyes with three lamps inside, a wide low mouth, four round lamps on each side at the back. */
  supra(k) {
    const { box, shape, line, disc, headShape, brakeDisc, tail, crease, flanks, plate, bars, D, front, back, side, lit } = k, T = k.T - 0.115;
    crease([[1.1, 0.64], [-1.2, 0.72]]); shape(side([[back + 0.62, 0.55], [back + 0.47, 0.66], [back + 0.46, 0.38]]), "#24282b");
    flanks({ doors: [front - 0.46, back + 0.44], top: 0.92, handles: [back + 0.54], handleY: 0.78, handle: "#5a6368" });
    const eye = [[0.36, T - 0.17], [0.42, T - 0.06], [0.62, T + 0.03], [0.8, T + 0.075], [0.8, T - 0.05], [0.7, T - 0.18], [0.5, T - 0.205]]; shape(eye.map(([x, y]) => [x + (x - 0.6) * 0.05, y + (y - T + 0.06) * 0.12]), "#1a1e21"); headShape(eye);
    for (const [x, y, r] of [[0.46, T - 0.125, 0.045], [0.575, T - 0.095, 0.055], [0.7, T - 0.045, 0.045]]) { disc(x, y, r, "#6d7981"); disc(x, y, r * 0.72, "#ffffff"); lit((c) => disc(x, y, r, "#0000ff", c)); }
    shape([[0, 0.4], [0.33, 0.4], [0.42, 0.2], [0, 0.2]], BLACK); bars(0.36, 0.2, 0.4, 3, "#30363a"); shape([[0.46, 0.38], [0.66, 0.38], [0.66, 0.22], [0.5, 0.2]], BLACK); box(0.5, 0.31, 0.64, 0.36, 0.012, AMBER); plate(0.4);
    tail(() => { box(0.18, D - 0.32, 0.74, D - 0.14, 0.05, "#2a0d0e"); for (const [i, x] of [0.255, 0.385, 0.515, 0.64].entries()) i === 0 ? (disc(x, D - 0.23, 0.052, "#e9e4df"), disc(x, D - 0.23, 0.02, "#b9b3ae")) : brakeDisc(x, D - 0.23, 0.058); box(-0.2, 0.14, 0.44, 0.25, 0.03, DARK); disc(0.36, 0.2, 0.055, "#b4bbc0"); disc(0.36, 0.2, 0.038, BLACK); plate(0.4); line([[0, D - 0.12], [0.62, D - 0.12]], GAP, 0.007); });
  },
  /** Round eyes on proud wings, body-colored bumper with a black strip, one red band across the back. */
  p911(k) {
    const { box, line, disc, headDisc, brakeBox, tail, crease, flanks, T, D, front, back, side, chrome, plate, bars } = k;
    crease([[1.0, 0.64], [-1.1, 0.7]]); flanks({ doors: [front - 0.46, back + 0.5], top: 0.92, handles: [back + 0.6], handleY: 0.76 });
    line(side([[front - 0.42, 0.24], [back + 0.42, 0.24]]), "#24282b", 0.03);
    headDisc(0.53, T - 0.2, 0.1); box(-0.2, 0.36, 0.84, 0.385, 0, "#24282b"); box(0.42, 0.285, 0.68, 0.34, 0.02, chrome(0.285, 0.34)); box(0.43, 0.292, 0.58, 0.333, 0.014, "#ffb347"); box(0.58, 0.292, 0.67, 0.333, 0.014, "#eef2f4");
    box(0.2, 0.29, 0.38, 0.335, 0.012, BLACK); line([[0, T - 0.24], [0.38, T - 0.24], [0.41, T]], GAP, 0.007); box(-0.2, 0.17, 0.3, 0.22, 0.02, BLACK); plate(0.255);
    tail(() => { box(-0.2, D - 0.21, 0.68, D - 0.11, 0.02, "#701312"); brakeBox(0.3, D - 0.21, 0.68, D - 0.11, 0.02); box(0.54, D - 0.21, 0.68, D - 0.16, 0.01, AMBER); box(-0.2, 0.32, 0.8, 0.35, 0, "#24282b"); for (const x of [0.4]) { box(x - 0.045, 0.28, x + 0.045, 0.43, 0.02, "#24282b"); } disc(0.34, 0.17, 0.04, "#b4bbc0"); disc(0.34, 0.17, 0.027, BLACK); plate(0.44); });
  },
  /** The bus: a white V sweeping up from the chin, round eyes low down, windows all the way round. */
  kombi(k) {
    const { box, shape, line, disc, headDisc, brakeDisc, tail, flanks, plate, T, D, front, back, side, chrome, at } = k, white = "#f6f3ea";
    flanks({ doors: [front - 0.02, front - 0.5, 0.0 - 0.32], top: 1.05, handles: [front - 0.42, -0.24], handleY: 0.76, low: 0.18 });
    shape([[0, 0.36], [0.05, 0.4], [0.2, 0.62], [0.42, 0.82], [0.72, T - 0.04], [0.95, T + 0.02], [0.95, 1.3], [0, 1.3]], white); line([[0, 0.36], [0.05, 0.4], [0.2, 0.62], [0.42, 0.82], [0.72, T - 0.04], [0.95, T + 0.005]], "#c9cfd2", 0.014);
    line(side([[1.3, T - 0.1], [-1.3, T - 0.1]]), "#dfe4e6", 0.016); headDisc(0.5, 0.56, 0.098); disc(0.56, 0.745, 0.034, AMBER); disc(0, 0.7, 0.09, chrome(0.61, 0.79)); disc(0, 0.7, 0.072, white);
    box(-0.2, 0.2, 0.92, 0.33, 0.04, chrome(0.2, 0.33)); box(-0.2, 0.255, 0.9, 0.272, 0, "#7e878c"); plate(0.215);
    tail(() => { box(-0.2, 0.2, 0.92, 0.32, 0.04, chrome(0.2, 0.32)); box(-0.2, 0.255, 0.9, 0.27, 0, "#7e878c"); box(-0.2, 0.42, 0.42, 0.78, 0.05, "rgba(0,0,0,0)"); line([[0, 0.8], [0.38, 0.8], [0.42, 0.76], [0.42, 0.42], [0, 0.42]], GAP, 0.007); brakeDisc(0.56, 0.62, 0.062); for (const y of [0.9, 0.94, 0.98]) line(k.side ? [[0.66, y], [0.8, y]] : [], GAP, 0.012); plate(0.6); });
  },
  /** One wide black grille with the lamps hidden inside, and two long red bars at the back. */
  charger(k) {
    const { box, shape, line, disc, brakeBox, tail, crease, flanks, plate, T, D, front, back, side, chrome, headBox, lit, glass } = k;
    crease([[front - 0.4, 0.7], [0, 0.66], [back + 0.4, 0.74]], 2); flanks({ doors: [front - 0.44, back + 0.52], top: 0.95, handles: [back + 0.62], handleY: 0.8 });
    for (const x of [0.06, 0.2]) shape(side([[x + 0.1, 0.62], [x + 0.02, 0.62], [x - 0.06, 0.44], [x + 0.02, 0.44]]), "rgba(20,23,25,.55)");
    box(-0.2, T - 0.3, 0.7, T - 0.08, 0.05, chrome(T - 0.3, T - 0.08)); box(-0.2, T - 0.285, 0.685, T - 0.095, 0.04, "#0d0f10"); for (let y = T - 0.265; y < T - 0.105; y += 0.022) line([[0, y], [0.67, y]], "#2b3034", 0.005); box(-0.2, T - 0.28, 0.022, T - 0.1, 0, "#262b2e");
    line([[0.3, T - 0.28], [0.3, T - 0.1]], "#4a5358", 0.009); for (const x of [0.4, 0.56]) { disc(x, T - 0.19, 0.066, "#3a4247"); disc(x, T - 0.19, 0.056, glass(T - 0.25, T - 0.13)); lit((c) => { disc(x, T - 0.19, 0.056, "#ff0000", c); disc(x, T - 0.19, 0.03, "#0000ff", c); }); }
    box(-0.2, 0.27, 0.84, 0.41, 0.04, chrome(0.27, 0.41)); box(0.36, 0.18, 0.52, 0.24, 0.02, "#f0e3c8"); plate(0.29);
    tail(() => { box(-0.2, D - 0.3, 0.7, D - 0.1, 0.03, "#15181a"); for (const y of [D - 0.275, D - 0.185]) brakeBox(0.22, y, 0.68, y + 0.062, 0.02); box(-0.2, 0.27, 0.84, 0.4, 0.04, chrome(0.27, 0.4)); plate(D - 0.25); });
  },
  /** A wedge: flat nose with wide amber and white lenses, scoops cut into the flanks, twin lamps behind. */
  countach(k) {
    const { box, shape, line, disc, brakeBox, tail, crease, flanks, plate, T, D, front, back, side, lit, glass, bars } = k;
    crease([[1.0, 0.56], [-1.1, 0.74]], 2); flanks({ doors: [front - 0.46, back + 0.62], top: 0.94, handles: [], handleY: 0.7, arch: 0.05 });
    shape(side([[back + 0.98, 0.62], [back + 0.55, 0.76], [back + 0.5, 0.42], [back + 0.62, 0.4]]), "#15181a"); line(side([[back + 0.94, 0.605], [back + 0.62, 0.42]]), "#4a5358", 0.012); line(side([[front - 0.4, 0.2], [back + 0.4, 0.2]]), "#24282b", 0.05);
    box(0.28, T - 0.2, 0.72, T - 0.1, 0.015, "#15181a"); box(0.3, T - 0.187, 0.5, T - 0.113, 0.01, glass(T - 0.19, T - 0.11)); box(0.51, T - 0.187, 0.71, T - 0.113, 0.01, AMBER); lit((c) => { box(0.3, T - 0.187, 0.5, T - 0.113, 0.01, "#ff0000", c); box(0.33, T - 0.17, 0.47, T - 0.13, 0.01, "#0000ff", c); });
    box(-0.2, 0.17, 0.24, 0.27, 0.02, BLACK); box(0.34, 0.17, 0.62, 0.27, 0.02, BLACK); disc(0.5, 0.22, 0.035, "#e9eef0"); plate(0.29);
    tail(() => { shape([[0, D - 0.1], [0.66, D - 0.1], [0.72, D - 0.2], [0.62, D - 0.36], [0, D - 0.36]], "#15181a"); bars(0.24, D - 0.34, D - 0.12, 4, "#3b4247"); brakeBox(0.3, D - 0.285, 0.52, D - 0.175, 0.012); box(0.52, D - 0.285, 0.64, D - 0.175, 0.012, AMBER); box(-0.2, 0.15, 0.5, 0.32, 0.03, DARK); for (const x of [0.13, 0.26]) { disc(x, 0.22, 0.05, "#b4bbc0"); disc(x, 0.22, 0.035, BLACK); } plate(D - 0.285); });
  },
  /** The little one: wide-set round eyes with a small lamp under each, a chrome moustache and no grille at all. */
  fiat(k) {
    const { box, line, disc, headDisc, brakeBox, tail, crease, flanks, plate, T, D, front, back, side, chrome, shape } = k;
    crease([[front + 0.36, 0.68], [back - 0.3, 0.7]], 2); flanks({ doors: [front - 0.4, back + 0.44], top: 0.96, handles: [back + 0.53], handleY: 0.78 });
    line(side([[front - 0.44, 0.27], [back + 0.44, 0.27]]), "#dfe4e6", 0.016);
    disc(0.45, T - 0.17, 0.135, "#59656d"); headDisc(0.45, T - 0.17, 0.11); disc(0.47, T - 0.36, 0.04, chrome(T - 0.4, T - 0.32)); disc(0.47, T - 0.36, 0.031, AMBER);
    shape([[0, T - 0.155], [0.06, T - 0.155], [0.25, T - 0.19], [0.25, T - 0.205], [0.06, T - 0.2], [0, T - 0.21]], chrome(T - 0.21, T - 0.155)); disc(0, T - 0.18, 0.04, chrome(T - 0.22, T - 0.14)); line([[0, T - 0.02], [0.27, T - 0.03], [0.31, T + 0.12]], GAP, 0.006);
    box(-0.2, 0.235, 0.7, 0.315, 0.035, chrome(0.235, 0.315)); box(0.25, 0.22, 0.29, 0.37, 0.018, chrome(0.22, 0.37)); plate(0.33);
    tail(() => { line([[0, D + 0.02], [0.34, D], [0.4, D - 0.1], [0.4, 0.36], [0, 0.36]], GAP, 0.007); for (const y of [D - 0.05, D - 0.085, D - 0.12, D - 0.155]) box(-0.2, y - 0.009, 0.25, y + 0.009, 0.008, "#22272a"); brakeBox(0.5, D - 0.27, 0.575, D - 0.1, 0.03); box(0.5, D - 0.16, 0.575, D - 0.1, 0.025, AMBER); box(-0.2, 0.235, 0.7, 0.31, 0.035, chrome(0.235, 0.31)); box(0.25, 0.22, 0.29, 0.36, 0.018, chrome(0.22, 0.36)); plate(0.41); });
  },
  /** Big and sharp: thin eyes on a chrome line that dives into the bumper, a barred mouth, dark cladding all round. */
  fortuner(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, bars, front, back, side, lit, chrome, fade } = k, T = k.T - 0.07, D = k.D - 0.06;
    k.band(0.1, 0.3, "#24282b"); crease([[1.25, 0.86], [0, 0.88], [-1.3, 0.92]], 2); crease([[front - 0.5, 0.46], [back + 0.5, 0.5]]);
    flanks({ doors: [front - 0.46, -0.1, back + 0.4], top: 1.06, handles: [0.03, back + 0.5], handleY: 0.9, low: 0.26, cladding: 0.04 }); line(side([[front - 0.46, 0.31], [back + 0.46, 0.31]]), "#c3c9cd", 0.014);
    shape([[0, T - 0.03], [0.34, T - 0.02], [0.42, T - 0.12], [0.33, T - 0.3], [0, T - 0.31]], chrome(T - 0.31, T - 0.02)); shape([[0, T - 0.055], [0.32, T - 0.047], [0.385, T - 0.125], [0.31, T - 0.275], [0, T - 0.285]], "#121517"); bars(0.33, T - 0.27, T - 0.06, 3, "#8b9499", 0.017); 
    const eye = [[0.37, T - 0.04], [0.5, T - 0.005], [0.72, T + 0.03], [0.93, T + 0.05], [0.9, T - 0.02], [0.72, T - 0.085], [0.45, T - 0.115]]; shape(eye.map(([x, y]) => [x + (x - 0.65) * 0.05, y + (y - T + 0.03) * 0.16]), "#15181a"); headShape(eye, [[0.52, T - 0.06, 0.034], [0.64, T - 0.03, 0.03]]);
    for (const [x, y, r] of [[0.52, T - 0.06, 0.036], [0.64, T - 0.032, 0.03]]) { disc(x, y, r, "#59656d"); disc(x, y, r * 0.7, "#ffffff"); } shape([[0.76, T - 0.055], [0.9, T - 0.01], [0.92, T + 0.04], [0.8, T + 0.025]], AMBER);
    line([[0.92, T - 0.03], [0.72, T - 0.105], [0.47, T - 0.14], [0.4, T - 0.19], [0.36, T - 0.33]], "#e6ebed", 0.022);
    shape([[0.45, T - 0.28], [0.74, T - 0.22], [0.78, 0.36], [0.5, 0.38]], "#15181a"); disc(0.6, 0.5, 0.045, "#8b9499"); disc(0.6, 0.5, 0.034, "#eef3f5"); shape([[0, 0.46], [0.36, 0.46], [0.43, 0.34], [0, 0.34]], "#121517"); bars(0.38, 0.34, 0.46, 2, "#3b4247"); shape([[0, 0.31], [0.42, 0.31], [0.35, 0.2], [0, 0.2]], fade(0.2, 0.31, "#8d959b", "#e6ebed")); plate(0.52);
    tail(() => { const red = [[0.33, D - 0.2], [0.35, D - 0.12], [0.6, D - 0.09], [0.9, D - 0.02], [0.92, D - 0.1], [0.7, D - 0.2]]; shape(red.map(([x, y]) => [x + (x - 0.6) * 0.04, y + (y - D + 0.12) * 0.16]), "#3a0d0d"); shape(red, fade(D - 0.2, D - 0.02, "#a31714", "#e02a22", "#ff5a48")); lit((c) => shape(red, "#00ff00", c)); shape([[0.4, D - 0.185], [0.42, D - 0.155], [0.68, D - 0.15], [0.66, D - 0.185]], "#f3e9e4");
      box(-0.2, D - 0.175, 0.34, D - 0.115, 0.01, chrome(D - 0.175, D - 0.115)); box(-0.2, 0.2, 0.9, 0.42, 0.05, "#24282b"); shape([[0, 0.31], [0.4, 0.31], [0.34, 0.2], [0, 0.2]], "#b4bbc0"); box(0.56, 0.45, 0.68, 0.5, 0.012, "#d3231d"); plate(D - 0.32); line([[0.45, D - 0.22], [0.47, 0.45], [0, 0.45]], GAP, 0.007); });
  },
  /** The poster car: flat nose with clear lamps low down, one black line round the waist, ducts in the flank, mesh behind. */
  f40(k) {
    const { box, shape, line, disc, brakeDisc, tail, flanks, crease, plate, T, D, front, back, side, lit, glass, bars } = k, waist = 0.52;
    crease([[front - 0.4, 0.68], [back + 0.4, 0.76]], 2); flanks({ doors: [front - 0.45, back + 0.6], top: 0.94, handles: [], handleY: 0.7, arch: 0.05 }); box(-0.3, waist, k.L + 0.3, waist + 0.016, 0, "#15181a");
    const duct = (x, y, l, h) => { shape(side([[x + l, y], [x + l * 0.55, y + h * 0.36], [x, y + h / 2], [x, y - h / 2], [x + l * 0.55, y - h * 0.36]]), "#15181a"); line(side([[x, y + h / 2], [x, y - h / 2]]), "#4a5358", 0.01); }; duct(back + 0.48, 0.67, 0.3, 0.13); duct(back + 0.48, 0.38, 0.26, 0.12);
    line([[0.26, T + 0.05], [0.28, T - 0.03], [0.58, T - 0.02], [0.6, T + 0.07]], GAP, 0.007);
    box(0.31, T - 0.17, 0.73, T - 0.065, 0.02, "#15181a"); box(0.325, T - 0.158, 0.57, T - 0.077, 0.014, glass(T - 0.16, T - 0.075)); box(0.58, T - 0.158, 0.72, T - 0.077, 0.014, AMBER); disc(0.39, T - 0.118, 0.032, "#6d7981"); disc(0.39, T - 0.118, 0.023, "#fff"); disc(0.49, T - 0.118, 0.032, "#6d7981"); disc(0.49, T - 0.118, 0.023, "#fff");
    lit((c) => { box(0.325, T - 0.158, 0.57, T - 0.077, 0.014, "#ff0000", c); for (const x of [0.39, 0.49]) disc(x, T - 0.118, 0.032, "#0000ff", c); });
    box(-0.2, 0.2, 0.3, 0.36, 0.03, BLACK); bars(0.29, 0.2, 0.36, 2, "#30363a"); box(0.35, 0.2, 0.66, 0.36, 0.03, BLACK); box(-0.2, 0.13, 0.8, 0.165, 0.01, "#15181a");
    tail(() => { box(-0.2, D - 0.36, 0.72, D - 0.1, 0.03, "#15181a"); for (let y = D - 0.34; y < D - 0.11; y += 0.028) line([[0, y], [0.7, y]], "#30363a", 0.006); for (const x of [0.4, 0.57]) { disc(x, D - 0.23, 0.078, "#c8302a"); brakeDisc(x, D - 0.23, 0.066); } box(-0.2, 0.15, 0.56, 0.33, 0.03, DARK); disc(0, 0.24, 0.052, "#b4bbc0"); disc(0, 0.24, 0.036, BLACK); disc(0.11, 0.24, 0.045, "#b4bbc0"); disc(0.11, 0.24, 0.031, BLACK); plate(D - 0.275); });
  },
  // --- The cars of the gacha event ---
  /** Sharp corners everywhere: big three-cornered eyes, a small oval mouth, and tall lamps beside the rear window. */
  /** Swept eyes tied together by one thick black wing over a honeycomb mouth, fog lamps in black pockets with a silver hook, side skirts. */
  mobilio(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, bars, front, back, side, lit, fade } = k, T = k.T - 0.07, D = k.D - 0.1;
    crease([[1.3, 0.62], [0.1, 0.67], [-1.35, 0.74]], 2); crease([[front - 0.52, 0.27], [back + 0.52, 0.34]], 2); flanks({ doors: [front - 0.44, -0.12, back + 0.36], top: 0.86, handles: [0.0, back + 0.46], handleY: 0.73, low: 0.1 });
    line(side([[front - 0.4, 0.2], [back + 0.4, 0.2]]), "rgba(40,46,50,.6)", 0.01); line(side([[front - 0.4, 0.182], [back + 0.4, 0.182]]), "rgba(255,255,255,.75)", 0.016);
    shape([[0, T - 0.015], [0.36, T - 0.02], [0.5, T - 0.09], [0.43, T - 0.2], [0.3, T - 0.255], [0, T - 0.265]], "#0f1214"); bars(0.4, T - 0.25, T - 0.13, 4, "#3b4247", 0.006); shape([[0, T - 0.04], [0.37, T - 0.045], [0.47, T - 0.1], [0.4, T - 0.125], [0, T - 0.105]], "#30363a"); line([[0, T - 0.046], [0.36, T - 0.051], [0.44, T - 0.085]], "#8b9499", 0.007);
    const eye = [[0.33, T - 0.105], [0.45, T - 0.035], [0.68, T + 0.035], [0.92, T + 0.085], [0.9, T + 0.0], [0.72, T - 0.105], [0.5, T - 0.15]]; shape(eye.map(([x, y]) => [x + (x - 0.65) * 0.06, y + (y - T + 0.03) * 0.13]), "#15181a"); headShape([[0.72, T - 0.085], [0.88, T + 0.01], [0.9, T + 0.07], [0.7, T + 0.02], [0.6, T - 0.005], [0.6, T - 0.115]], []); headShape([[0.38, T - 0.1], [0.46, T - 0.05], [0.6, T - 0.005], [0.6, T - 0.022], [0.47, T - 0.068], [0.41, T - 0.108]]);
    for (const [x, y, r] of [[0.545, T - 0.082, 0.045], [0.7, T - 0.035, 0.05]]) { disc(x, y, r, "#8b9499"); disc(x, y, r * 0.78, "#2a3238"); disc(x, y, r * 0.55, "#ffffff"); lit((c) => disc(x, y, r * 0.8, "#ff00ff", c)); }
    shape([[0, 0.375], [0.36, 0.375], [0.45, 0.25], [0.42, 0.185], [0, 0.185]], "#0f1214"); bars(0.4, 0.19, 0.34, 4, "#3b4247", 0.006); shape([[0.49, 0.395], [0.58, 0.415], [0.82, 0.435], [0.81, 0.24], [0.64, 0.185], [0.5, 0.2]], "#1b1f22"); disc(0.645, 0.315, 0.047, "#8b9499"); disc(0.645, 0.315, 0.035, "#eef3f5"); line([[0.45, 0.25], [0.49, 0.178], [0.64, 0.165], [0.8, 0.215]], "#c9ced1", 0.018); line([[0, 0.14], [0.76, 0.14]], "rgba(40,46,50,.45)", 0.007); plate(0.36);
    tail(() => { const red = [[0.42, D - 0.21], [0.45, D - 0.1], [0.6, D - 0.02], [0.78, D + 0.09], [0.9, D + 0.07], [0.88, D - 0.08], [0.72, D - 0.2]]; shape(red.map(([x, y]) => [x + (x - 0.66) * 0.05, y + (y - D + 0.07) * 0.1]), "#3a0d0d"); shape(red, fade(D - 0.21, D + 0.09, "#8f1413", "#d3231d", "#ff5a48")); lit((c) => shape(red, "#00ff00", c)); shape([[0.5, D - 0.19], [0.52, D - 0.13], [0.74, D - 0.11], [0.7, D - 0.185]], "#f3e9e4");
      box(-0.2, D - 0.125, 0.43, D - 0.085, 0.01, "#c9ced1"); plate(D - 0.29); shape([[0, 0.08], [0, 0.25], [0.42, 0.25], [0.54, 0.17], [0.6, 0.08]], DARK); bars(0.36, 0.13, 0.23, 2, "#3b4247", 0.006); box(0.6, 0.26, 0.78, 0.29, 0.012, "#d3231d"); line([[0.48, D - 0.22], [0.47, 0.34], [0, 0.34]], GAP, 0.007); });
  },
  /** Narrow dark eyes, a slim black grille with a thick frame, a wide black mouth below, and a black claw on each corner. */
  fortunerGr(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, bars, front, back, side, lit, fade } = k, T = k.T - 0.065, D = k.D - 0.06;
    k.band(0.1, 0.3, "#1b1e21"); crease([[1.25, 0.86], [0, 0.88], [-1.3, 0.92]], 2); crease([[front - 0.5, 0.48], [back + 0.5, 0.5]], 2);
    flanks({ doors: [front - 0.46, -0.1, back + 0.4], top: 1.06, handles: [0.03, back + 0.5], handleY: 0.91, low: 0.29, handle: "#eef1f2" }); line(side([[front - 0.45, 0.31], [back + 0.45, 0.31]]), "#3b4247", 0.03);
    shape([[0, T - 0.01], [0.3, T - 0.015], [0.43, T - 0.09], [0.36, T - 0.2], [0, T - 0.215]], "#24292d"); shape([[0, T - 0.03], [0.28, T - 0.035], [0.385, T - 0.095], [0.33, T - 0.165], [0, T - 0.175]], "#0c0e0f"); for (let y = T - 0.155; y < T - 0.04; y += 0.028) for (let x = 0; x < 0.33; x += 0.044) line([[x, y], [x + 0.02, y]], "#4a5358", 0.008); line([[0, T - 0.198], [0.345, T - 0.184], [0.41, T - 0.093]], "#59636a", 0.007);
    const eye = [[0.36, T - 0.045], [0.5, T - 0.002], [0.74, T + 0.035], [0.95, T + 0.055], [0.94, T - 0.01], [0.74, T - 0.075], [0.46, T - 0.125]]; shape(eye.map(([x, y]) => [x + (x - 0.65) * 0.05, y + (y - T + 0.03) * 0.14]), "#101315"); headShape([[0.45, T - 0.112], [0.74, T - 0.062], [0.93, T + 0.002], [0.94, T + 0.045], [0.88, T + 0.03], [0.86, T + 0.0], [0.72, T - 0.045], [0.47, T - 0.09]]); shape([[0.42, T - 0.048], [0.56, T - 0.004], [0.56, T - 0.016], [0.44, T - 0.06]], "#8b9499");
    for (const [x, y] of [[0.545, T - 0.052], [0.64, T - 0.028], [0.735, T - 0.006]]) { box(x - 0.034, y - 0.023, x + 0.034, y + 0.02, 0.01, "#7e8a92"); box(x - 0.022, y - 0.014, x + 0.022, y + 0.012, 0.007, "#ffffff"); lit((c) => box(x - 0.03, y - 0.02, x + 0.03, y + 0.018, 0.01, "#ff00ff", c)); }
    shape([[0, T - 0.265], [0.33, T - 0.255], [0.47, 0.47], [0.42, 0.36], [0, 0.35]], "#0f1214"); bars(0.4, 0.36, T - 0.3, 5, "#363c41", 0.007); line([[0.33, T - 0.255], [0.47, 0.47], [0.42, 0.36]], "#2b3034", 0.02); plate(0.47);
    shape([[0.54, T - 0.2], [0.7, T - 0.155], [0.86, T - 0.15], [0.84, 0.5], [0.78, 0.37], [0.58, 0.36], [0.64, 0.5]], "#101315"); disc(0.735, 0.545, 0.04, "#8b9499"); disc(0.735, 0.545, 0.028, "#f4f8f9"); line([[0.6, T - 0.2], [0.82, T - 0.172]], "#3b4247", 0.01); shape([[0, 0.35], [0.45, 0.35], [0.62, 0.36], [0.9, 0.4], [0.9, 0.2], [0, 0.2]], "#1b1e21"); line([[0, 0.3], [0.5, 0.3], [0.86, 0.34]], "#4a5358", 0.012); line([[0.3, 0.215], [0.8, 0.24]], "#0b0d0e", 0.02);
    tail(() => { const red = [[0.34, D - 0.19], [0.36, D - 0.115], [0.6, D - 0.08], [0.92, D - 0.0], [0.94, D - 0.09], [0.72, D - 0.195]]; shape(red.map(([x, y]) => [x + (x - 0.6) * 0.04, y + (y - D + 0.12) * 0.16]), "#1a0c0d"); shape(red, "#5e1210"); const glow = [[0.36, D - 0.135], [0.6, D - 0.1], [0.92, D - 0.025], [0.93, D - 0.07], [0.72, D - 0.155], [0.36, D - 0.165]]; shape(glow, fade(D - 0.165, D - 0.02, "#b81a16", "#ec2f26", "#ff6a55")); lit((c) => shape(glow, "#00ff00", c)); shape([[0.42, D - 0.186], [0.42, D - 0.17], [0.7, D - 0.165], [0.7, D - 0.186]], "#f3e9e4");
      box(-0.2, D - 0.175, 0.35, D - 0.115, 0.01, "#15181a"); shape([[0, 0.2], [0, 0.42], [0.5, 0.42], [0.62, 0.36], [0.9, 0.38], [0.9, 0.2]], "#1b1e21"); shape([[0, 0.31], [0.36, 0.31], [0.3, 0.2], [0, 0.2]], "#3b4247"); box(0.6, 0.45, 0.78, 0.482, 0.012, "#d3231d"); plate(D - 0.32); line([[0.45, D - 0.22], [0.47, 0.45], [0, 0.45]], GAP, 0.007); });
  },
  /** A tall black honeycomb between two very thin lamps, a calm straight side, and at the back an L of red on each side of the plate. */
  crv(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, bars, front, back, side, lit, fade } = k, T = k.T - 0.06, D = k.D - 0.05;
    crease([[1.3, 0.8], [0, 0.82], [-1.3, 0.86]], 2); crease([[front - 0.5, 0.36], [back + 0.5, 0.4]], 2); flanks({ doors: [front - 0.46, -0.12, back + 0.38], top: 1.02, handles: [0.0, back + 0.48], handleY: 0.86, low: 0.16 }); line(side([[front - 0.44, 0.24], [back + 0.46, 0.24]]), "#1b1e21", 0.024);
    shape([[0, T - 0.02], [0.44, T - 0.035], [0.52, T - 0.1], [0.43, T - 0.33], [0, T - 0.35]], "#0c0e0f"); for (let r = 0; r < 9; r++) for (let x = r % 2 ? 0.026 : 0; x < 0.45 - r * 0.012; x += 0.052) line([[x, T - 0.06 - r * 0.032], [x + 0.022, T - 0.06 - r * 0.032]], "#424a50", 0.009); line([[0, T - 0.34], [0.425, T - 0.322], [0.51, T - 0.1]], "#30363a", 0.014);
    const eye = [[0.45, T - 0.05], [0.62, T - 0.012], [0.96, T + 0.03], [0.95, T - 0.03], [0.76, T - 0.09], [0.5, T - 0.11]]; shape(eye.map(([x, y]) => [x + (x - 0.7) * 0.05, y + (y - T + 0.04) * 0.14]), "#101315"); headShape([[0.47, T - 0.052], [0.62, T - 0.02], [0.94, T + 0.02], [0.94, T + 0.002], [0.62, T - 0.038], [0.48, T - 0.068]]); for (const x of [0.555, 0.635, 0.715]) { const y = T - 0.076 + (x - 0.555) * 0.12; box(x - 0.03, y - 0.017, x + 0.03, y + 0.017, 0.008, "#7e8a92"); box(x - 0.02, y - 0.01, x + 0.02, y + 0.01, 0.006, "#ffffff"); lit((c) => box(x - 0.026, y - 0.015, x + 0.026, y + 0.015, 0.008, "#ff00ff", c)); }
    shape([[0, 0.41], [0.42, 0.41], [0.5, 0.32], [0.44, 0.25], [0, 0.25]], "#0f1214"); bars(0.42, 0.25, 0.41, 3, "#363c41", 0.007); shape([[0.62, 0.6], [0.86, 0.62], [0.86, 0.36], [0.7, 0.33]], "#101315"); line([[0.66, 0.585], [0.72, 0.36]], "#59636a", 0.01); box(0.735, 0.44, 0.83, 0.475, 0.01, "#eef3f5"); line([[0, 0.225], [0.5, 0.225], [0.78, 0.27]], "#b4bbc0", 0.018); plate(0.43);
    tail(() => { const red = [[0.32, D - 0.185], [0.32, D - 0.11], [0.52, D - 0.085], [0.56, D + 0.12], [0.88, D + 0.12], [0.9, D - 0.02], [0.78, D - 0.15]]; shape(red.map(([x, y]) => [x + (x - 0.62) * 0.04, y + (y - D + 0.05) * 0.06]), "#1a0c0d"); shape(red, fade(D - 0.185, D + 0.1, "#a31714", "#e02a22", "#c8201b")); lit((c) => shape(red, "#00ff00", c)); shape([[0.4, D - 0.165], [0.4, D - 0.135], [0.7, D - 0.105], [0.66, D - 0.145]], "#ff9a86");
      line([[0, D - 0.1], [0.32, D - 0.1]], "rgba(20,24,30,.55)", 0.01); shape([[0, D - 0.15], [0.21, D - 0.15], [0.21, D - 0.27], [0, D - 0.28]], "rgba(15,18,22,.55)"); plate(D - 0.262); line([[0.42, D - 0.2], [0.43, 0.44], [0, 0.44]], GAP, 0.007); box(0.5, 0.42, 0.78, 0.447, 0.012, "#d3231d"); shape([[0, 0.14], [0, 0.34], [0.42, 0.34], [0.5, 0.27], [0.86, 0.29], [0.86, 0.14]], "#15181a"); bars(0.36, 0.2, 0.32, 2, "#3b4247", 0.007);
      shape([[0.46, 0.29], [0.7, 0.3], [0.68, 0.215], [0.48, 0.215]], "#c9d0d4"); shape([[0.485, 0.277], [0.675, 0.285], [0.66, 0.23], [0.5, 0.23]], "#0b0d0e"); });
  },
  /** A van with a grille as wide as its face, laid in rows of chrome bricks, thin lamps on top of it, and chrome blades down both corners. */
  alphard(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, front, back, side, lit, fade, chrome, ink } = k, T = k.T - 0.055, D = k.D - 0.05;
    crease([[1.3, 0.84], [0.2, 0.82], [-0.9, 0.9], [-1.35, 0.86]], 2); crease([[front - 0.5, 0.34], [back + 0.5, 0.4]], 2); flanks({ doors: [front - 0.44, 0.06, back + 0.5], top: 1.04, handles: [0.0, 0.13], handleY: 0.89, low: 0.16, handle: "#eef1f2" });
    line(side([[0.06, 0.965], [back + 0.1, 0.965]]), GAP, 0.007); line(side([[front - 0.44, 0.235], [back + 0.46, 0.235]]), "#dfe5e8", 0.026); line(side([[front - 0.44, 0.226], [back + 0.46, 0.226]]), "#7e878c", 0.006);
    const mouth = [[0, T - 0.02], [0.4, T - 0.02], [0.62, T - 0.13], [0.6, 0.44], [0.5, 0.34], [0, 0.33]]; shape(mouth, "#0b0d0e"); ink.save(); ink.beginPath(); mouth.forEach(([x, y], i) => (i ? ink.lineTo(x, y) : ink.moveTo(x, y))); ink.clip();
    for (let r = 0; r < 6; r++) { const y = T - 0.07 - r * 0.088, bow = (x) => y - 0.05 * x * x; for (let i = 0; i < 5; i++) { const x0 = i * 0.2 - (r % 2 ? 0.09 : 0.01), x1 = x0 + 0.17, m = (x0 + x1) / 2; shape([[x0, bow(x0) + 0.017], [x1, bow(x1) + 0.017], [x1, bow(x1) - 0.015], [x0, bow(x0) - 0.015]], ["#dfe5e8", "#c3ccd1", "#a3adb4", "#7e878c", "#646d73"][Math.min(4, Math.floor(Math.abs(m) / 0.14))]); shape([[x0, bow(x0) - 0.015], [x1, bow(x1) - 0.015], [x1, bow(x1) - 0.022], [x0, bow(x0) - 0.022]], "#4a5358"); } } ink.restore();
    const eye = [[0.38, T - 0.012], [0.6, T + 0.012], [0.96, T + 0.045], [0.95, T - 0.035], [0.78, T - 0.1], [0.6, T - 0.115]]; shape(eye.map(([x, y]) => [x + (x - 0.68) * 0.04, y + (y - T + 0.03) * 0.12]), "#101315"); headShape([[0.42, T - 0.018], [0.6, T + 0.002], [0.94, T + 0.034], [0.94, T + 0.014], [0.6, T - 0.016], [0.45, T - 0.036]]); for (const x of [0.6, 0.685, 0.77]) { const y = T - 0.058 + (x - 0.6) * 0.14; box(x - 0.032, y - 0.021, x + 0.032, y + 0.021, 0.008, "#7e8a92"); box(x - 0.022, y - 0.013, x + 0.022, y + 0.013, 0.006, "#ffffff"); lit((c) => box(x - 0.028, y - 0.019, x + 0.028, y + 0.019, 0.008, "#ff00ff", c)); }
    shape([[0.7, 0.62], [0.83, 0.66], [0.85, 0.34], [0.74, 0.3]], "#101315"); shape([[0.66, 0.665], [0.74, 0.68], [0.8, 0.36], [0.74, 0.29], [0.7, 0.3], [0.745, 0.37]], chrome(0.29, 0.68)); box(0.755, 0.55, 0.83, 0.6, 0.012, "#eef3f5"); shape([[0, 0.27], [0.5, 0.27], [0.72, 0.31], [0.76, 0.25], [0.52, 0.215], [0, 0.215]], chrome(0.215, 0.29)); shape([[0, 0.215], [0.52, 0.215], [0.76, 0.25], [0.84, 0.24], [0.84, 0.13], [0, 0.13]], "#15181a"); box(-0.2, 0.382, 0.19, 0.513, 0.014, "#0b0d0e"); plate(0.4);
    tail(() => { const red = [[0.3, D - 0.2], [0.3, D - 0.135], [0.52, D - 0.1], [0.78, D - 0.0], [0.93, D + 0.0], [0.9, D - 0.13], [0.66, D - 0.205]]; shape(red.map(([x, y]) => [x + (x - 0.62) * 0.04, y + (y - D + 0.1) * 0.1]), "#1a0c0d"); shape(red, "#701512"); const glow = [[0.3, D - 0.175], [0.3, D - 0.145], [0.54, D - 0.115], [0.78, D - 0.02], [0.92, D - 0.02], [0.91, D - 0.065], [0.76, D - 0.08], [0.6, D - 0.155]]; shape(glow, fade(D - 0.175, D - 0.02, "#c21c17", "#ee3027", "#ff6a55")); lit((c) => shape(glow, "#00ff00", c));
      box(-0.2, D - 0.185, 0.3, D - 0.13, 0.008, chrome(D - 0.185, D - 0.13)); plate(D - 0.36); line([[0.5, D - 0.22], [0.52, 0.42], [0, 0.42]], GAP, 0.007); shape([[0, 0.12], [0, 0.29], [0.5, 0.29], [0.66, 0.22], [0.86, 0.22], [0.86, 0.12]], "#15181a"); line([[0, 0.3], [0.5, 0.3], [0.64, 0.235], [0.84, 0.235]], "#dfe5e8", 0.016); box(0.62, 0.36, 0.8, 0.39, 0.012, "#d3231d"); });
  },
  focus(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, bars, front, back, side, lit, chrome, fade } = k, T = k.T - 0.08, D = k.D - 0.15;
    crease([[1.05, 0.68], [0, 0.74], [-1.1, 0.8]], 2); flanks({ doors: [front - 0.44, back + 0.5], top: 0.96, handles: [back + 0.6], handleY: 0.82, handle: "#24282b" }); line(side([[front - 0.44, 0.46], [back + 0.46, 0.48]]), "#24282b", 0.034);
    shape([[0, T - 0.09], [0.2, T - 0.09], [0.29, T - 0.15], [0.2, T - 0.23], [0, T - 0.23]], chrome(T - 0.23, T - 0.09)); shape([[0, T - 0.105], [0.19, T - 0.105], [0.262, T - 0.152], [0.19, T - 0.215], [0, T - 0.215]], BLACK); bars(0.21, T - 0.215, T - 0.105, 2, "#4a5358", 0.008); line([[0.32, T - 0.03], [0.34, T - 0.25]], GAP, 0.005);
    const eye = [[0.37, T - 0.18], [0.41, T - 0.07], [0.62, T + 0.02], [0.9, T + 0.09], [0.84, T - 0.05], [0.68, T - 0.17]]; shape(eye.map(([x, y]) => [x + (x - 0.62) * 0.06, y + (y - T + 0.06) * 0.13]), "#1a1e21"); headShape(eye, [[0.52, T - 0.105, 0.05]]); disc(0.52, T - 0.105, 0.055, "#6d7981"); disc(0.52, T - 0.105, 0.04, "#fff"); shape([[0.68, T - 0.13], [0.8, T - 0.045], [0.87, T + 0.06], [0.72, T + 0.02]], AMBER);
    shape([[0, 0.37], [0.42, 0.37], [0.36, 0.2], [0, 0.2]], BLACK); bars(0.38, 0.2, 0.37, 3, "#3b4247"); shape([[0.47, 0.37], [0.72, 0.4], [0.68, 0.22], [0.43, 0.21]], "#1b1f22"); disc(0.575, 0.3, 0.052, "#8b9499"); disc(0.575, 0.3, 0.04, "#eef3f5"); plate(0.4);
    tail(() => { const red = [[0.54, D - 0.24], [0.56, D + 0.06], [0.72, D + 0.07], [0.8, D - 0.04], [0.7, D - 0.26]]; shape(red, fade(D - 0.26, D + 0.07, "#a31714", "#e02a22", "#ff5a48")); lit((c) => shape(red, "#00ff00", c)); shape([[0.565, D - 0.12], [0.565, D - 0.04], [0.76, D - 0.04], [0.745, D - 0.12]], "#f3e9e4"); box(-0.2, 0.36, 0.9, 0.4, 0.01, "#24282b"); shape([[0, 0.14], [0, 0.26], [0.44, 0.26], [0.5, 0.14]], DARK); disc(0.38, 0.2, 0.05, "#b4bbc0"); disc(0.38, 0.2, 0.034, BLACK); plate(0.5); line([[0.5, D], [0.48, 0.42], [0, 0.42]], GAP, 0.006); });
  },
  /** A long low nose with soft narrow eyes, and wide rounded lamps joined under the lid. */
  s14(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, bars, front, back, side, lit, fade } = k, T = k.T - 0.09, D = k.D - 0.02;
    crease([[1.1, 0.62], [0, 0.66], [-1.2, 0.74]], 2); flanks({ doors: [front - 0.46, back + 0.44], top: 0.91, handles: [back + 0.54], handleY: 0.77, handle: "#24282b" }); line(side([[front - 0.44, 0.44], [back + 0.44, 0.46]]), "#24282b", 0.022);
    const eye = [[0.3, T - 0.1], [0.36, T - 0.045], [0.6, T + 0.01], [0.74, T + 0.03], [0.72, T - 0.09], [0.58, T - 0.14], [0.36, T - 0.145]]; shape(eye.map(([x, y]) => [x + (x - 0.52) * 0.06, y + (y - T + 0.06) * 0.17]), "#1a1e21"); headShape(eye, [[0.42, T - 0.095, 0.034], [0.55, T - 0.075, 0.036]]); for (const [x, y] of [[0.42, T - 0.095], [0.55, T - 0.075]]) { disc(x, y, 0.038, "#6d7981"); disc(x, y, 0.026, "#fff"); } shape([[0.755, T - 0.085], [0.87, T - 0.02], [0.9, T + 0.07], [0.775, T + 0.035]], AMBER);
    box(-0.2, T - 0.115, 0.24, T - 0.075, 0.018, BLACK); shape([[0, 0.38], [0.4, 0.38], [0.46, 0.33], [0.42, 0.22], [0, 0.22]], BLACK); bars(0.42, 0.22, 0.38, 3, "#30363a"); box(0.52, 0.27, 0.67, 0.36, 0.03, BLACK); disc(0.595, 0.315, 0.035, "#eef3f5"); box(-0.2, 0.13, 0.8, 0.165, 0.01, "#15181a"); plate(0.41);
    tail(() => { box(0.2, D - 0.31, 0.78, D - 0.12, 0.05, "#2a0d0e"); const red = [[0.225, D - 0.29], [0.225, D - 0.14], [0.76, D - 0.14], [0.76, D - 0.29]]; shape(red, fade(D - 0.29, D - 0.14, "#8f1413", "#d3231d", "#ff5a48")); lit((c) => shape(red, "#00ff00", c)); box(0.24, D - 0.275, 0.4, D - 0.225, 0.012, "#f3e9e4"); box(0.41, D - 0.275, 0.56, D - 0.225, 0.012, AMBER); plate(0.38); box(-0.2, 0.14, 0.5, 0.24, 0.03, DARK); disc(0.4, 0.2, 0.062, "#c3c9cd"); disc(0.4, 0.2, 0.044, BLACK); });
  },
  /** Four rings of light behind clear glass, two wide kidneys, a long smooth flank with four doors. */
  e39(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, bars, front, back, side, lit, chrome, fade } = k, T = k.T - 0.05, D = k.D - 0.03;
    crease([[1.25, 0.72], [0, 0.76], [-1.35, 0.82]], 2); flanks({ doors: [front - 0.42, -0.1, back + 0.42], top: 0.98, handles: [0.02, back + 0.54], handleY: 0.83 }); line(side([[front - 0.44, 0.47], [back + 0.44, 0.49]]), "#24282b", 0.03);
    line([[0.24, T + 0.05], [0.27, T - 0.1], [0.3, T - 0.21]], GAP, 0.005); const eye = [[0.31, T - 0.19], [0.32, T - 0.05], [0.6, T - 0.03], [0.72, T - 0.01], [0.72, T - 0.18], [0.6, T - 0.2]]; shape(eye.map(([x, y]) => [x + (x - 0.52) * 0.05, y + (y - T + 0.11) * 0.14]), "#1a1e21"); headShape(eye);
    for (const x of [0.41, 0.585]) { const y = T - 0.115; disc(x, y, 0.07, "#4a555d"); disc(x, y, 0.063, "#fdf6dc"); disc(x, y, 0.049, "#5b6870"); disc(x, y, 0.034, "#fff"); lit((c) => { disc(x, y, 0.066, "#0000ff", c); }); } shape([[0.735, T - 0.175], [0.87, T - 0.12], [0.89, T + 0.02], [0.735, T - 0.005]], "#f0a23a");
    box(0.012, T - 0.21, 0.225, T - 0.04, 0.05, chrome(T - 0.21, T - 0.04)); box(0.032, T - 0.192, 0.205, T - 0.058, 0.036, "#0b0d0e"); for (const x of [0.062, 0.092, 0.122, 0.152, 0.18]) line([[x, T - 0.18], [x, T - 0.07]], "#7e878c", 0.006);
    line([[0, 0.46], [0.86, 0.46]], "#24282b", 0.026); shape([[0, 0.34], [0.44, 0.34], [0.5, 0.2], [0, 0.2]], BLACK); bars(0.45, 0.2, 0.34, 2, "#3b4247"); box(0.53, 0.22, 0.7, 0.33, 0.03, BLACK); disc(0.61, 0.275, 0.04, "#eef3f5"); plate(0.36);
    tail(() => { const red = [[0.36, D - 0.27], [0.36, D - 0.1], [0.9, D - 0.06], [0.88, D - 0.33], [0.56, D - 0.33], [0.54, D - 0.27]]; shape(red.map(([x, y]) => [x + (x - 0.6) * 0.03, y + (y - D + 0.2) * 0.09]), "#3a0d0d"); shape(red, fade(D - 0.33, D - 0.06, "#8f1413", "#d3231d", "#ff5a48")); lit((c) => shape(red, "#00ff00", c)); shape([[0.38, D - 0.2], [0.88, D - 0.175], [0.88, D - 0.215], [0.38, D - 0.235]], "#f6ddd4"); shape([[0.58, D - 0.13], [0.88, D - 0.11], [0.88, D - 0.155], [0.58, D - 0.17]], "#f0a23a");
      box(-0.2, D - 0.085, 0.3, D - 0.065, 0.006, chrome(D - 0.085, D - 0.065)); plate(D - 0.26); line([[0, 0.45], [0.86, 0.45]], "#24282b", 0.026); box(-0.2, 0.14, 0.5, 0.22, 0.03, DARK); for (const x of [0.33, 0.43]) { disc(x, 0.2, 0.042, "#c3c9cd"); disc(x, 0.2, 0.028, BLACK); } });
  },
  /** All black and square: four box lamps, an upright grille, thick bumpers and a bulge on the hood. */
  gn(k) {
    const { box, line, headBox, brakeBox, tail, crease, flanks, plate, T, D, front, back, side, disc, chrome } = k, trim = "#5b6469";
    crease([[1.25, 0.7], [-1.3, 0.72]], 2); crease([[front - 0.44, 0.5], [back + 0.44, 0.5]]); flanks({ doors: [front - 0.44, back + 0.5], top: 0.97, handles: [back + 0.6], handleY: 0.83 }); line(side([[front - 0.44, 0.36], [back + 0.44, 0.36]]), trim, 0.012); line(side([[1.4, T - 0.03], [-1.4, T - 0.0]]), "rgba(150,160,166,.45)", 0.006);
    box(-0.2, T - 0.33, 0.255, T - 0.07, 0.015, "#8b9499"); box(-0.2, T - 0.315, 0.24, T - 0.085, 0.01, "#0c0e0f"); for (let x = 0.03; x < 0.23; x += 0.034) line([[x, T - 0.305], [x, T - 0.095]], "#59636a", 0.009); line([[0, T - 0.2], [0.235, T - 0.2]], "#59636a", 0.008);
    box(0.28, T - 0.29, 0.75, T - 0.075, 0.015, "#33393d"); headBox(0.305, T - 0.265, 0.49, T - 0.1, 0.012, "#8b9499"); headBox(0.525, T - 0.265, 0.71, T - 0.1, 0.012, "#8b9499"); box(0.775, T - 0.27, 0.84, T - 0.09, 0.012, AMBER);
    box(-0.2, 0.25, 0.9, 0.45, 0.03, "#262a2e"); line([[0, 0.445], [0.88, 0.445]], "#6a747a", 0.008); box(-0.2, 0.32, 0.88, 0.365, 0.01, "#4a5358"); for (const x of [0.3]) box(x - 0.03, 0.25, x + 0.03, 0.46, 0.015, "#15181a"); box(0.45, 0.17, 0.68, 0.22, 0.02, "#e9a13a"); plate(0.27);
    tail(() => { box(-0.2, 0.25, 0.9, 0.45, 0.03, "#262a2e"); line([[0, 0.445], [0.88, 0.445]], "#6a747a", 0.008); box(-0.2, 0.32, 0.88, 0.365, 0.01, "#4a5358"); box(0.21, D - 0.35, 0.79, D - 0.1, 0.015, "#8b9499"); brakeBox(0.225, D - 0.335, 0.775, D - 0.115, 0.01); for (const x of [0.36, 0.5, 0.64]) line([[x, D - 0.33], [x, D - 0.12]], "#5a0f0e", 0.008); box(0.225, D - 0.335, 0.36, D - 0.26, 0.004, "#f3f3ee"); plate(D - 0.3); disc(0.6, 0.18, 0.035, chrome(0.14, 0.22)); disc(0.6, 0.18, 0.023, BLACK); });
  },
  /** Rally hatchback: swept eyes, a winged grille, deep black pockets in the bumper, vents behind the front wheels. */
  sti(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, bars, front, back, side, lit, fade } = k, T = k.T - 0.09, D = k.D - 0.1;
    crease([[1.1, 0.74], [0, 0.8], [-1.15, 0.86]], 2); flanks({ doors: [front - 0.46, -0.1, back + 0.42], top: 0.99, handles: [0.02, back + 0.52], handleY: 0.86 }); shape(side([[front - 0.42, 0.74], [front - 0.56, 0.72], [front - 0.5, 0.55], [front - 0.43, 0.52]]), "#15181a"); box(-0.3, 0.17, k.L + 0.3, 0.2, 0, "#24282b");
    shape([[0, T - 0.04], [0.26, T - 0.05], [0.33, T - 0.14], [0.25, T - 0.25], [0, T - 0.26]], "#aab2b8"); shape([[0, T - 0.055], [0.25, T - 0.065], [0.308, T - 0.142], [0.24, T - 0.235], [0, T - 0.245]], "#0f1214"); bars(0.26, T - 0.24, T - 0.06, 4, "#30363a", 0.006); shape([[0, T - 0.13], [0.29, T - 0.115], [0.3, T - 0.15], [0, T - 0.17]], "#c3c9cd");
    const eye = [[0.36, T - 0.17], [0.38, T - 0.075], [0.58, T - 0.005], [0.9, T + 0.06], [0.88, T - 0.04], [0.72, T - 0.14], [0.52, T - 0.19]]; shape(eye.map(([x, y]) => [x + (x - 0.62) * 0.05, y + (y - T + 0.07) * 0.14]), "#14171a"); headShape(eye, [[0.47, T - 0.12, 0.045], [0.61, T - 0.085, 0.045]]); for (const [x, y] of [[0.47, T - 0.12], [0.61, T - 0.085]]) { disc(x, y, 0.05, "#39434a"); disc(x, y, 0.034, "#fff"); } shape([[0.74, T - 0.1], [0.86, T - 0.03], [0.885, T + 0.035], [0.76, T + 0.01]], AMBER);
    shape([[0, 0.43], [0.36, 0.43], [0.42, 0.22], [0, 0.22]], BLACK); bars(0.37, 0.22, 0.43, 4, "#30363a", 0.007); shape([[0.47, 0.46], [0.77, 0.52], [0.74, 0.25], [0.5, 0.22]], "#15181a"); disc(0.61, 0.36, 0.056, "#59636a"); disc(0.61, 0.36, 0.044, "#eef3f5"); box(-0.2, 0.13, 0.86, 0.17, 0.01, "#15181a"); plate(0.44);
    tail(() => { const red = [[0.42, D - 0.26], [0.46, D - 0.1], [0.62, D - 0.02], [0.92, D + 0.01], [0.88, D - 0.15], [0.66, D - 0.28]]; shape(red.map(([x, y]) => [x + (x - 0.66) * 0.05, y + (y - D + 0.13) * 0.13]), "#1b1f22"); shape(red, fade(D - 0.28, D + 0.01, "#a31714", "#e02a22", "#ff5a48")); lit((c) => shape(red, "#00ff00", c)); shape([[0.48, D - 0.22], [0.5, D - 0.15], [0.7, D - 0.12], [0.68, D - 0.21]], "#f6efeb"); shape([[0, 0.14], [0, 0.32], [0.38, 0.32], [0.62, 0.26], [0.64, 0.14]], DARK); for (const x of [0.42, 0.54]) { disc(x, 0.2, 0.052, "#c3c9cd"); disc(x, 0.2, 0.036, BLACK); } line([[0, 0.34], [0.4, 0.34], [0.5, D - 0.1]], GAP, 0.006); plate(0.5); });
  },
  /** A wide mouth with rounded ends and four round eyes in it, and a loop of lamps at the back. */
  runner(k) {
    const { box, line, disc, headDisc, brakeBox, tail, crease, flanks, plate, T, D, front, back, side, chrome, bars, shape } = k;
    crease([[1.35, 0.72], [0, 0.68], [-1.35, 0.76]], 2); flanks({ doors: [front - 0.44, back + 0.5], top: 0.95, handles: [back + 0.6], handleY: 0.8 }); shape(side([[back + 0.44, 0.7], [back + 0.58, 0.7], [back + 0.54, 0.6], [back + 0.44, 0.6]]), "rgba(20,23,25,.8)"); line(side([[front + 0.35, 0.845], [0, 0.835], [back - 0.3, 0.87]]), "#1d2023", 0.03);
    box(-0.2, T - 0.32, 0.77, T - 0.06, 0.1, chrome(T - 0.32, T - 0.06)); box(-0.2, T - 0.3, 0.75, T - 0.08, 0.085, "#101315"); bars(0.34, T - 0.29, T - 0.09, 5, "#59636a", 0.008); box(-0.2, T - 0.3, 0.05, T - 0.08, 0.02, "#8b9499"); box(-0.2, T - 0.285, 0.032, T - 0.095, 0.015, "#1d2124");
    headDisc(0.45, T - 0.19, 0.071, "#8b9499"); headDisc(0.625, T - 0.19, 0.071, "#8b9499"); box(-0.2, 0.26, 0.86, 0.4, 0.045, chrome(0.26, 0.4)); box(0.38, 0.17, 0.56, 0.225, 0.02, AMBER); plate(0.28);
    tail(() => { box(-0.2, D - 0.34, 0.77, D - 0.08, 0.08, chrome(D - 0.34, D - 0.08)); box(-0.2, D - 0.32, 0.75, D - 0.1, 0.065, "#15181a"); brakeBox(0.24, D - 0.29, 0.71, D - 0.13, 0.04); for (const x of [0.36, 0.48, 0.6]) line([[x, D - 0.285], [x, D - 0.135]], "#15181a", 0.018); box(-0.2, 0.26, 0.86, 0.39, 0.045, chrome(0.26, 0.39)); plate(D - 0.26); for (const x of [0.5]) { disc(x, 0.18, 0.042, "#b4bbc0"); disc(x, 0.18, 0.028, BLACK); } });
  },
  /** A big fish mouth between four round eyes, and one bright stripe that climbs over the rear wheel. */
  torino(k) {
    const { box, line, disc, headDisc, brakeBox, tail, crease, flanks, plate, T, D, front, back, side, chrome, shape } = k, white = "#f3efe2";
    crease([[1.35, 0.76], [0.1, 0.66], [-1.35, 0.82]], 2); flanks({ doors: [front - 0.44, back + 0.5], top: 0.95, handles: [back + 0.6], handleY: 0.76 });
    shape(side([[front + 0.4, 0.8], [0.1, 0.665], [back + 0.42, 0.72], [back, 0.9], [back - 0.42, 0.88], [back - 0.42, 0.835], [back, 0.848], [back + 0.4, 0.655], [0.1, 0.6], [front + 0.4, 0.755]]), white); line(side([[front + 0.4, 0.735], [0.1, 0.582], [back + 0.4, 0.637], [back, 0.825], [back - 0.42, 0.815]]), white, 0.01);
    const mouth = [[0, T - 0.05], [0.3, T - 0.06], [0.375, T - 0.12], [0.375, T - 0.26], [0.29, T - 0.36], [0, T - 0.38]]; shape(mouth, chrome(T - 0.38, T - 0.05)); shape(mouth.map(([x, y]) => [x * 0.94, y + (T - 0.21 - y) * 0.13]), "#0d0f10"); for (let y = T - 0.33; y < T - 0.08; y += 0.045) line([[0, y], [0.33, y]], "#6a747a", 0.007); for (let x = 0; x < 0.34; x += 0.055) line([[x, T - 0.335], [x, T - 0.075]], "#6a747a", 0.007);
    box(0.4, T - 0.29, 0.77, T - 0.08, 0.05, chrome(T - 0.29, T - 0.08)); box(0.415, T - 0.275, 0.755, T - 0.095, 0.04, "#2b3034"); headDisc(0.5, T - 0.185, 0.068, "#8b9499"); headDisc(0.67, T - 0.185, 0.068, "#8b9499"); box(0.36, 0.28, 0.88, 0.4, 0.04, chrome(0.28, 0.4)); box(0.5, 0.18, 0.68, 0.235, 0.02, AMBER); box(-0.2, 0.17, 0.32, 0.26, 0.03, BLACK); plate(0.3);
    tail(() => { box(-0.2, 0.32, 0.88, 0.5, 0.05, chrome(0.32, 0.5)); box(0.22, 0.355, 0.76, 0.465, 0.03, "#2a0d0e"); brakeBox(0.235, 0.366, 0.745, 0.454, 0.022); box(0.235, 0.366, 0.33, 0.454, 0.01, "#f3f3ee"); line([[0, D - 0.12], [0.66, D - 0.12]], GAP, 0.007); plate(0.36); line([[0, 0.57], [0.8, 0.57]], "#e0e0e0", 0.008); disc(0.5, 0.2, 0.045, "#b4bbc0"); disc(0.5, 0.2, 0.03, BLACK); });
  },
  /** Four round eyes in square frames beside a black grille cut by one bar, and red lamps set in the rear bumper. */
  chevelle(k) {
    const { box, line, headDisc, brakeBox, tail, crease, flanks, plate, T, D, front, back, side, chrome, bars, disc } = k;
    crease([[1.3, 0.74], [0.1, 0.68], [-1.3, 0.78]], 2); flanks({ doors: [front - 0.44, back + 0.48], top: 0.95, handles: [back + 0.58], handleY: 0.8 }); line(side([[front - 0.44, 0.215], [back + 0.44, 0.215]]), "#dfe4e6", 0.014);
    box(-0.2, T - 0.32, 0.42, T - 0.07, 0.03, chrome(T - 0.32, T - 0.07)); box(-0.2, T - 0.305, 0.405, T - 0.085, 0.02, "#0f1113"); bars(0.4, T - 0.3, T - 0.09, 6, "#3b4247", 0.006); box(-0.2, T - 0.215, 0.41, T - 0.18, 0.004, "#d5dadd");
    for (const x of [0.505, 0.675]) { box(x - 0.08, T - 0.28, x + 0.08, T - 0.095, 0.035, chrome(T - 0.28, T - 0.095)); box(x - 0.07, T - 0.27, x + 0.07, T - 0.105, 0.03, "#2b3034"); headDisc(x, T - 0.187, 0.06, "#8b9499"); }
    box(-0.2, 0.26, 0.86, 0.4, 0.045, chrome(0.26, 0.4)); box(0.4, 0.295, 0.62, 0.365, 0.02, "#33393d"); box(0.41, 0.303, 0.61, 0.357, 0.015, "#ffb347"); box(-0.2, 0.17, 0.4, 0.225, 0.02, BLACK); plate(0.28);
    tail(() => { box(-0.2, D - 0.27, 0.7, D - 0.1, 0.02, "#1a1d1f"); line([[0, D - 0.265], [0.68, D - 0.265]], "#c3c9cd", 0.008); line([[0, D - 0.105], [0.68, D - 0.105]], "#c3c9cd", 0.008); box(-0.2, 0.28, 0.86, 0.47, 0.05, chrome(0.28, 0.47)); box(0.36, 0.312, 0.74, 0.438, 0.025, "#33393d"); brakeBox(0.375, 0.325, 0.725, 0.425, 0.016); box(0.375, 0.325, 0.47, 0.425, 0.01, "#f3f3ee"); plate(0.33); for (const x of [0.52]) { disc(x, 0.2, 0.045, "#b4bbc0"); disc(x, 0.2, 0.03, BLACK); } });
  },
  /** Low and clean: slim clear eyes at the corners, a black duct behind each door, one red band across the whole tail. */
  nsx(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, bars, front, back, side, lit, D, fade } = k, T = k.T - 0.095;
    crease([[1.05, 0.58], [0, 0.66], [-1.2, 0.76]], 2); flanks({ doors: [front - 0.46, back + 0.62], top: 0.9, handles: [], handleY: 0.7 }); shape(side([[back + 0.7, 0.73], [back + 0.48, 0.79], [back + 0.45, 0.45], [back + 0.58, 0.38]]), "#15181a"); line(side([[back + 0.655, 0.72], [back + 0.55, 0.42]]), "#4a5358", 0.012); line(side([[front - 0.42, 0.2], [back + 0.42, 0.2]]), "#24282b", 0.05);
    const eye = [[0.36, T - 0.07], [0.44, T - 0.015], [0.66, T + 0.03], [0.88, T + 0.075], [0.86, T + 0.005], [0.74, T - 0.055], [0.52, T - 0.095]]; shape(eye.map(([x, y]) => [x + (x - 0.65) * 0.05, y + (y - T) * 0.17]), "#14171a"); headShape(eye, [[0.52, T - 0.04, 0.036], [0.65, T - 0.0, 0.036]]); for (const [x, y] of [[0.52, T - 0.04], [0.65, T - 0.0]]) { disc(x, y, 0.04, "#4a555d"); disc(x, y, 0.028, "#fff"); } shape([[0.755, T - 0.035], [0.845, T + 0.01], [0.865, T + 0.06], [0.765, T + 0.04]], AMBER);
    shape([[0, 0.34], [0.28, 0.34], [0.35, 0.21], [0, 0.21]], BLACK); bars(0.3, 0.21, 0.34, 2, "#3b4247"); shape([[0.42, 0.36], [0.72, 0.4], [0.7, 0.24], [0.46, 0.21]], BLACK); disc(0.57, 0.3, 0.036, "#eef3f5"); box(-0.2, 0.13, 0.85, 0.165, 0.01, "#15181a"); plate(0.36);
    tail(() => { box(-0.2, D - 0.3, 0.92, D - 0.1, 0.03, "#2a0d0e"); const red = [[0, D - 0.28], [0, D - 0.12], [0.89, D - 0.12], [0.89, D - 0.28]]; shape(red, fade(D - 0.28, D - 0.12, "#8f1413", "#d3231d", "#ff5a48")); lit((c) => shape([[0.36, D - 0.28], [0.36, D - 0.12], [0.89, D - 0.12], [0.89, D - 0.28]], "#00ff00", c)); box(0.36, D - 0.27, 0.5, D - 0.21, 0.01, "#f6efeb"); box(0.7, D - 0.27, 0.88, D - 0.21, 0.01, AMBER); line([[0, D - 0.2], [0.35, D - 0.2]], "#7a1110", 0.05); box(-0.2, 0.14, 0.56, 0.27, 0.03, DARK); for (const x of [0.3, 0.42]) { disc(x, 0.2, 0.048, "#c3c9cd"); disc(x, 0.2, 0.033, BLACK); } plate(0.36); });
  },
  /** One loop of chrome round the whole nose, scoops set in the doors, and an engine that does not fit under its hood. */
  charger70(k) {
    const { box, shape, line, disc, brakeBox, tail, crease, flanks, plate, T, D, front, back, side, chrome, lit, glass } = k;
    crease([[front - 0.4, 0.7], [0, 0.66], [back + 0.4, 0.74]], 2); flanks({ doors: [front - 0.44, back + 0.52], top: 0.95, handles: [back + 0.62], handleY: 0.8 });
    shape(side([[front - 0.46, 0.7], [front - 0.68, 0.66], [front - 0.74, 0.6], [front - 0.68, 0.55], [front - 0.46, 0.52]]), "#33393d"); shape(side([[front - 0.475, 0.685], [front - 0.665, 0.645], [front - 0.715, 0.6], [front - 0.665, 0.565], [front - 0.475, 0.54]]), "#0f1113"); line(side([[1.4, T - 0.03], [-1.4, T + 0.02]]), "rgba(150,160,166,.4)", 0.006);
    box(-0.2, T - 0.4, 0.82, T - 0.05, 0.09, chrome(T - 0.4, T - 0.05)); box(-0.2, T - 0.31, 0.76, T - 0.095, 0.05, "#0d0f10"); for (let y = T - 0.29; y < T - 0.105; y += 0.022) line([[0, y], [0.74, y]], "#2f3438", 0.005); box(-0.2, T - 0.31, 0.012, T - 0.095, 0, "#c3c9cd");
    for (const x of [0.46, 0.63]) { disc(x, T - 0.2, 0.074, "#59636a"); disc(x, T - 0.2, 0.062, glass(T - 0.27, T - 0.13)); lit((c) => { disc(x, T - 0.2, 0.062, "#ff0000", c); disc(x, T - 0.2, 0.034, "#0000ff", c); }); } line([[0.355, T - 0.3], [0.355, T - 0.1]], "#59636a", 0.01);
    box(0.4, 0.24, 0.62, 0.31, 0.025, "#33393d"); box(0.41, 0.25, 0.61, 0.3, 0.018, "#ffb347"); box(-0.2, 0.17, 0.34, 0.24, 0.02, "#0f1113"); plate(0.3);
    tail(() => { box(-0.2, D - 0.32, 0.79, D - 0.08, 0.05, chrome(D - 0.32, D - 0.08)); box(-0.2, D - 0.305, 0.775, D - 0.095, 0.04, "#101214"); for (const y of [D - 0.275, D - 0.185]) brakeBox(0.2, y, 0.74, y + 0.062, 0.02); box(-0.2, 0.27, 0.86, 0.4, 0.045, chrome(0.27, 0.4)); plate(D - 0.25); for (const x of [0.45, 0.56]) { disc(x, 0.18, 0.042, "#b4bbc0"); disc(x, 0.18, 0.028, BLACK); } });
  },
  /** Pop-up lamps in the hood, one wide black grille, and a leaf-shaped hollow behind the door. */
  f308(k) {
    const { box, shape, line, disc, crease, flanks, plate, bars, tail, T, D, front, back, side, chrome } = k;
    crease([[1.1, 0.6], [-1.2, 0.68]], 2); flanks({ doors: [front - 0.45, back + 0.6], top: 0.94, handles: [], handleY: 0.7 }); box(-0.3, 0.5, k.L + 0.3, 0.515, 0, "#15181a"); box(-0.3, 0.13, k.L + 0.3, 0.19, 0, "#1b1e21");
    shape(side([[front - 0.52, 0.71], [back + 0.62, 0.78], [back + 0.47, 0.775], [back + 0.455, 0.6], [back + 0.6, 0.6]]), "#15181a"); line(side([[front - 0.56, 0.7], [back + 0.6, 0.62], [back + 0.47, 0.61]]), "#4a5358", 0.01);
    popUps(k, 0.36, 0.7); box(-0.2, T - 0.29, 0.62, T - 0.13, 0.03, "#0d0f10"); for (let y = T - 0.268; y < T - 0.14; y += 0.026) line([[0, y], [0.6, y]], "#3b4247", 0.006); k.headBox(0.46, T - 0.262, 0.6, T - 0.158, 0.012, null); box(0.64, T - 0.265, 0.8, T - 0.155, 0.015, AMBER); box(-0.2, T - 0.1, 0.3, T - 0.055, 0.01, "#15181a"); box(-0.2, 0.17, 0.5, 0.24, 0.02, BLACK); plate(0.21);
    tail(() => { box(-0.2, D - 0.37, 0.78, D - 0.11, 0.02, "#15181a"); rounds(k, [0.42, 0.62], D - 0.24, 0.092); line([[0, D - 0.13], [0.76, D - 0.13]], "#3b4247", 0.006); box(-0.2, 0.17, 0.84, 0.31, 0.03, "#1b1e21"); line([[0, 0.31], [0.82, 0.31]], "#4a5358", 0.006); pipes(k, [0.4, 0.51], 0.2, 0.04); plate(D - 0.29); });
  },
  /** Smooth and clean: a slim smile, pop-up lamps, a duct that grows out of the door, four round lamps on the paint. */
  f355(k) {
    const { box, shape, line, disc, crease, flanks, plate, bars, tail, T, D, front, back, side } = k;
    crease([[1.0, 0.56], [0, 0.6], [-1.2, 0.78]], 2); flanks({ doors: [front - 0.46, back + 0.6], top: 0.94, handles: [], handleY: 0.7 }); box(-0.3, 0.13, k.L + 0.3, 0.175, 0, "#1b1e21");
    shape(side([[back + 0.8, 0.5], [back + 0.62, 0.64], [back + 0.47, 0.68], [back + 0.455, 0.36], [back + 0.58, 0.36]]), "#15181a"); line(side([[back + 0.78, 0.49], [back + 0.56, 0.4]]), "#4a5358", 0.012); crease([[front - 0.5, 0.34], [back + 0.85, 0.47]], 2);
    popUps(k, 0.36, 0.68); shape([[0, 0.37], [0.5, 0.385], [0.68, 0.34], [0.62, 0.23], [0.45, 0.2], [0, 0.2]], "#0d0f10"); bars(0.44, 0.21, 0.37, 3, "#30363a", 0.007); k.headDisc(0.53, 0.29, 0.045, "#59636a"); box(0.62, T - 0.17, 0.78, T - 0.115, 0.02, AMBER); plate(0.31);
    tail(() => { rounds(k, [0.44, 0.645], D - 0.225, 0.092, "#1b1e21"); line([[0, D - 0.11], [0.74, D - 0.11]], GAP, 0.007); box(-0.2, D - 0.31, 0.27, D - 0.15, 0.02, "#15181a"); shape([[0, 0.14], [0, 0.35], [0.62, 0.35], [0.74, 0.27], [0.74, 0.14]], "#15181a"); bars(0.6, 0.16, 0.34, 4, "#30363a", 0.006); pipes(k, [0.42, 0.53], 0.21, 0.045); plate(D - 0.285); });
  },
  /** A long nose with a clear band across it and the lamps behind, small chrome bumpers at the corners, and a groove around the waist. */
  daytona(k) {
    const { box, shape, line, headDisc, disc, crease, flanks, plate, tail, T, D, front, back, side, chrome } = k;
    flanks({ doors: [front - 0.5, back + 0.46], top: 0.95, handles: [back + 0.55], handleY: 0.72 }); line(side([[2, 0.585], [-2, 0.585]]), "#2a2e31", 0.014); line(side([[2, 0.6], [-2, 0.6]]), "#e6e6e6", 0.012, 3, k.shade); box(-0.3, 0.13, k.L + 0.3, 0.175, 0, "#1b1e21");
    box(-0.2, T - 0.155, 0.84, T - 0.035, 0.03, "#59636a"); box(-0.2, T - 0.147, 0.83, T - 0.043, 0.025, "#23292d"); for (const x of [0.42, 0.585]) headDisc(x, T - 0.096, 0.047, "#8b9499"); box(0.68, T - 0.14, 0.82, T - 0.05, 0.02, AMBER); line([[0, T - 0.06], [0.8, T - 0.06]], "rgba(255,255,255,.45)", 0.008); for (let x = 0.04; x < 0.34; x += 0.055) line([[x, T - 0.142], [x, T - 0.048]], "#59636a", 0.006);
    shape([[0.32, T - 0.19], [0.88, T - 0.19], [0.88, T - 0.26], [0.32, T - 0.245]], chrome(T - 0.26, T - 0.19)); box(-0.2, 0.2, 0.52, T - 0.27, 0.05, "#0d0f10"); for (let y = 0.225; y < T - 0.28; y += 0.026) line([[0, y], [0.5, y]], "#4a5358", 0.005); plate(0.205);
    tail(() => { rounds(k, [0.45, 0.615], D - 0.235, 0.073, "chrome"); line([[0, D - 0.12], [0.66, D - 0.12]], GAP, 0.006); shape([[0.3, D - 0.35], [0.88, D - 0.35], [0.88, D - 0.425], [0.3, D - 0.41]], chrome(D - 0.425, D - 0.35)); box(-0.2, 0.14, 0.7, 0.215, 0.02, "#1b1e21"); pipes(k, [0.4, 0.5], 0.17, 0.038); plate(D - 0.32); });
  },
  /** Five long blades from the door to the rear wheel, a false grille with square lamps, and a tail that is all black slats. */
  testarossa(k) {
    const { box, shape, line, crease, flanks, plate, brakeBox, tail, T, D, front, back, side, lit } = k;
    crease([[1.2, 0.68], [-1.2, 0.78]], 2); flanks({ doors: [front - 0.45, back + 0.5], top: 0.94, handles: [], handleY: 0.7, arch: 0.05 }); box(-0.3, 0.13, k.L + 0.3, 0.2, 0, "#1b1e21");
    shape(side([[front - 0.56, 0.6], [back + 0.47, 0.715], [back + 0.455, 0.33], [front - 0.52, 0.42]]), "#0d0f10");
    for (let i = 0; i < 5; i++) { const q = i / 4, y0 = 0.6 - q * 0.18, y1 = 0.715 - q * 0.385; k.clear(side([[front - 0.5, y0 + 0.016], [back + 0.43, y1 + 0.02], [back + 0.43, y1 - 0.022], [front - 0.5, y0 - 0.016]])); line(side([[front - 0.5, y0 + 0.008], [back + 0.45, y1 + 0.012]]), "#efefef", 0.012, 2, k.shade); }
    popUps(k, 0.36, 0.74); box(-0.2, T - 0.25, 0.42, T - 0.11, 0.015, "#0d0f10"); for (let y = T - 0.232; y < T - 0.115; y += 0.022) line([[0, y], [0.41, y]], "#3b4247", 0.006); box(0.44, T - 0.25, 0.86, T - 0.11, 0.015, "#15181a"); k.headBox(0.46, T - 0.235, 0.62, T - 0.125, 0.012, null); box(0.635, T - 0.235, 0.84, T - 0.125, 0.012, AMBER); box(-0.2, 0.18, 0.6, 0.235, 0.02, BLACK); plate(0.215);
    tail(() => { box(-0.2, D - 0.38, 0.88, D - 0.1, 0.015, "#0d0f10"); brakeBox(0.4, D - 0.365, 0.82, D - 0.115, 0.01); box(0.4, D - 0.365, 0.55, D - 0.115, 0, AMBER); for (let y = D - 0.35; y < D - 0.11; y += 0.042) { box(-0.2, y - 0.011, 0.88, y + 0.011, 0, "#1d2124"); line([[0, y + 0.01], [0.86, y + 0.01]], "#4a5358", 0.004); } box(-0.2, 0.17, 0.7, 0.29, 0.02, "#15181a"); pipes(k, [0.36, 0.46], 0.2, 0.04); plate(0.32); });
  },
  /** Tall, with thin lamps between two air slits, a low dark mouth, black round the wheels, and two short lines of light at the back. */
  puro(k) {
    const { box, shape, line, disc, headShape, brakeBox, crease, flanks, plate, bars, tail, T, D, front, back, side, lit } = k;
    k.band(0.1, 0.25, "#1b1e21"); crease([[1.2, 0.72], [0.1, 0.66], [-1.2, 0.92]], 2); crease([[front - 0.5, 0.42], [back + 0.55, 0.36]], 2); flanks({ doors: [front - 0.46, -0.06, back + 0.44], top: 1.02, handles: [0.04], handleY: 0.83, low: 0.24, cladding: 0.05 });
    shape(side([[front - 0.43, 0.74], [front - 0.5, 0.74], [front - 0.56, 0.4], [front - 0.47, 0.42]]), "#15181a");
    shape([[0.36, T - 0.215], [0.6, T - 0.075], [0.93, T - 0.01], [0.92, T - 0.15], [0.72, T - 0.24]], "#0d0f10"); const eye = [[0.42, T - 0.19], [0.62, T - 0.1], [0.91, T - 0.04], [0.9, T - 0.07], [0.64, T - 0.132]]; headShape(eye, [[0.62, T - 0.115, 0.03]]); for (const [x, y] of [[0.62, T - 0.175], [0.72, T - 0.165]]) { disc(x, y, 0.03, "#4a555d"); disc(x, y, 0.019, "#fff"); }
    shape([[0, T - 0.075], [0.28, T - 0.09], [0.33, T - 0.12], [0, T - 0.115]], "#0d0f10"); shape([[0, 0.46], [0.5, 0.46], [0.72, 0.4], [0.66, 0.27], [0, 0.25]], "#0d0f10"); bars(0.56, 0.26, 0.45, 5, "#3b4247", 0.007); shape([[0.76, 0.5], [0.88, 0.54], [0.87, 0.3], [0.77, 0.29]], "#15181a"); line([[0, 0.235], [0.8, 0.245]], "#8b9499", 0.012); plate(0.33);
    tail(() => { for (const y of [D - 0.215]) { box(0.3, y - 0.02, 0.84, y + 0.085, 0.03, "#15181a"); brakeBox(0.32, y + 0.042, 0.56, y + 0.07, 0.012); brakeBox(0.6, y + 0.042, 0.83, y + 0.07, 0.012); brakeBox(0.32, y - 0.005, 0.56, y + 0.022, 0.012); brakeBox(0.6, y - 0.005, 0.83, y + 0.022, 0.012); } line([[0, D - 0.12], [0.3, D - 0.125]], GAP, 0.007); shape([[0, 0.17], [0, 0.44], [0.55, 0.44], [0.8, 0.36], [0.8, 0.17]], "#15181a"); for (const x of [0.1, 0.24, 0.38]) line([[x, 0.19], [x, 0.31]], "#4a5358", 0.014); pipes(k, [0.52, 0.65], 0.25, 0.05); plate(0.52); });
  },
  /** Tall slanted lamps with a row of lights, one wide mouth with two small wings in it, single round lamps, three pipes in the middle. */
  f458(k) {
    const { box, shape, line, disc, headShape, crease, flanks, plate, bars, tail, D, front, back, side, lit } = k, T = k.T;
    crease([[1.1, 0.72], [0.1, 0.64], [-1.2, 0.86]], 2); crease([[front - 0.48, 0.32], [back + 0.55, 0.42]], 2); flanks({ doors: [front - 0.46, back + 0.56], top: 0.94, handles: [], handleY: 0.7 }); box(-0.3, 0.13, k.L + 0.3, 0.175, 0, "#1b1e21");
    shape(side([[back + 0.6, 0.86], [back + 0.46, 0.85], [back + 0.5, 0.78]]), "#15181a"); shape(side([[back + 0.56, 0.3], [back + 0.46, 0.38], [back + 0.45, 0.2], [back + 0.54, 0.2]]), "#15181a");
    k.hood(() => { const eye = [[0.015, 0.6], [0.02, 0.71], [0.12, 0.79], [0.32, 0.86], [0.5, 0.88], [0.4, 0.78], [0.2, 0.64]]; shape(eye.map(([x, y]) => [x + (x - 0.25) * 0.07, y + (y - 0.74) * 0.13]), "#14171a"); headShape(eye); shape([[0.04, 0.625], [0.045, 0.69], [0.14, 0.76], [0.33, 0.825], [0.2, 0.675]], "#4a555d"); disc(0.105, 0.69, 0.046, "#c3c9cd"); disc(0.105, 0.69, 0.036, "#fff"); for (let i = 0; i < 7; i++) disc(0.13 + i * 0.044, 0.782 + i * 0.0125, 0.013, "#fff"); shape([[0.44, 0.2], [0.5, 0.22], [0.52, 0.42], [0.46, 0.42]], "#15181a"); });
    shape([[0, 0.385], [0.38, 0.375], [0.62, 0.41], [0.72, 0.34], [0.64, 0.23], [0.4, 0.2], [0, 0.2]], "#0d0f10"); bars(0.4, 0.21, 0.37, 4, "#30363a", 0.006); for (const y of [0.33, 0.27]) line([[0.38, y - 0.008], [0.64, y + 0.018]], "#59636a", 0.012); plate(0.25);
    tail(() => { rounds(k, [0.62], D - 0.19, 0.105, "#15181a"); shape([[0, D - 0.12], [0.44, D - 0.125], [0.4, D - 0.155], [0, D - 0.15]], "#15181a"); shape([[0, 0.14], [0, 0.44], [0.4, 0.43], [0.72, 0.46], [0.8, 0.3], [0.72, 0.14]], "#15181a"); bars(0.3, 0.33, 0.43, 3, "#3b4247", 0.006); for (const x of [0.36, 0.5, 0.64]) line([[x, 0.15], [x + 0.015, 0.26]], "#4a5358", 0.012); disc(0, 0.27, 0.056, "#c3c9cd"); disc(0, 0.27, 0.041, BLACK); pipes(k, [0.125], 0.25, 0.05); plate(D - 0.3); });
  },
  /** A small oval mouth with three little half-moon flaps above it, lamps under clear covers, and slanted slits behind both wheels. */
  gto(k) {
    const { box, shape, line, disc, headDisc, crease, flanks, plate, tail, T, D, front, back, side, chrome } = k;
    crease([[1.1, 0.66], [0, 0.6], [-1.1, 0.72]], 2); flanks({ doors: [front - 0.56, back + 0.5], top: 0.95, handles: [back + 0.59], handleY: 0.74, low: 0.15 });
    for (const x of [0.43, 0.475, 0.52]) shape(side([[front - x, 0.66], [front - x - 0.022, 0.66], [front - x - 0.055, 0.46], [front - x - 0.03, 0.46]]), "#0d0f10"); for (const x of [0.445, 0.49]) shape(side([[back + x + 0.035, 0.66], [back + x + 0.013, 0.66], [back + x - 0.02, 0.48], [back + x + 0.005, 0.48]]), "#0d0f10");
    k.hood(() => { const o = (a, b, fill) => shape(Array.from({ length: 40 }, (_, i) => { const t = (i * Math.PI) / 20; return [0.115 + a * Math.cos(t), 0.6 + b * Math.sin(t) + 0.12 * a * Math.cos(t)]; }), fill); o(0.155, 0.118, "#c3c9cd"); o(0.142, 0.106, "#3c464d"); headDisc(0.09, 0.6, 0.078, "chrome"); line([[0.2, 0.57], [0.23, 0.63]], "rgba(255,255,255,.7)", 0.014); });
    const o = (w, h, fill) => { const pts = []; for (let a = -90; a <= 90; a += 6) { const r = (a * Math.PI) / 180; pts.push([w * Math.cos(r), 0.305 + h * Math.sin(r)]); } shape(pts, fill); }; o(0.35, 0.1, chrome(0.2, 0.4)); o(0.332, 0.083, "#0d0f10"); for (let x = 0.03; x < 0.3; x += 0.05) line([[x, 0.305 - 0.078 * Math.sqrt(1 - (x / 0.34) ** 2)], [x, 0.305 + 0.078 * Math.sqrt(1 - (x / 0.34) ** 2)]], "#4a5358", 0.006); disc(0.24, 0.305, 0.045, "#8b9499"); disc(0.24, 0.305, 0.036, "#ffe9a8");
    for (const x of [0, 0.17]) shape([[x - 0.055, T - 0.13], [x - 0.05, T - 0.085], [x, T - 0.06], [x + 0.05, T - 0.085], [x + 0.055, T - 0.13]], "#0d0f10"); disc(0.5, 0.33, 0.034, "#8b9499"); disc(0.5, 0.33, 0.027, AMBER); box(0.4, 0.2, 0.6, 0.235, 0.015, "#0d0f10");
    tail(() => { shape([[0, D - 0.13], [0.55, D - 0.13], [0.66, D - 0.2], [0.62, D - 0.43], [0, D - 0.45]], "rgba(20,24,26,.16)"); rounds(k, [0.5, 0.65], D - 0.25, 0.06, "chrome"); k.disc(0.65, D - 0.25, 0.052, AMBER); line([[0, D - 0.17], [0.42, D - 0.17], [0.44, D - 0.38], [0, D - 0.4]], GAP, 0.006); for (const x of [0.12, 0.24, 0.36]) line([[x, 0.31], [x, 0.24]], "#0d0f10", 0.02); pipes(k, [0.4, 0.5], 0.19, 0.036); plate(D - 0.32); });
  },
  /** The nose of a racing car: a raised point between two deep openings, narrow upright lamps, and four round lamps that stand on the tail. */
  enzo(k) {
    const { box, shape, line, disc, headShape, crease, flanks, plate, bars, tail, T, D, front, back, side } = k;
    crease([[1.2, 0.66], [0, 0.6], [-1.2, 0.84]], 2); flanks({ doors: [front - 0.45, back + 0.62], top: 0.94, handles: [], handleY: 0.7, arch: 0.05 }); box(-0.3, 0.12, k.L + 0.3, 0.18, 0, "#1b1e21");
    shape(side([[back + 0.78, 0.74], [back + 0.47, 0.84], [back + 0.455, 0.42], [back + 0.62, 0.36]]), "#15181a"); line(side([[back + 0.74, 0.71], [back + 0.6, 0.4]]), "#4a5358", 0.012); shape(side([[front - 0.42, 0.56], [front - 0.56, 0.5], [front - 0.5, 0.26], [front - 0.44, 0.28]]), "#15181a");
    shape([[0.2, T - 0.13], [0.36, T - 0.09], [0.74, T - 0.12], [0.82, 0.24], [0.7, 0.18], [0.27, 0.18]], "#0d0f10"); for (let y = 0.215; y < T - 0.14; y += 0.04) line([[0.28, y], [0.76, y]], "#30363a", 0.006); shape([[0, 0.24], [0.17, 0.24], [0.2, 0.17], [0, 0.17]], "#0d0f10"); line([[0.18, T - 0.12], [0.255, 0.18]], "#e6e6e6", 0.02, 3, k.shade);
    k.hood(() => { const eye = [[0.03, 0.62], [0.05, 0.74], [0.3, 0.88], [0.42, 0.88], [0.34, 0.77], [0.16, 0.62]]; shape(eye.map(([x, y]) => [x + (x - 0.2) * 0.1, y + (y - 0.75) * 0.12]), "#14171a"); headShape(eye); for (const [x, y, r] of [[0.115, 0.7, 0.047], [0.225, 0.775, 0.036]]) { disc(x, y, r, "#39434a"); disc(x, y, r * 0.7, "#fff"); } line([[-0.02, 0.17], [0.3, 0.3], [0.7, 0.42]], "rgba(60,20,20,.35)", 0.02, 5); shape([[0.42, 0.4], [0.47, 0.38], [0.6, 0.66], [0.54, 0.68]], "#15181a"); }); plate(0.25);
    tail(() => { shape([[0, D - 0.13], [0.36, D - 0.13], [0.32, D - 0.33], [0, D - 0.33]], "#15181a"); for (let y = D - 0.31; y < D - 0.14; y += 0.03) line([[0, y], [0.32, y]], "#3b4247", 0.006); rounds(k, [0.5, 0.705], D - 0.215, 0.092, "#15181a"); shape([[0, 0.13], [0, 0.38], [0.5, 0.38], [0.84, 0.44], [0.86, 0.13]], "#15181a"); for (const x of [0.12, 0.26, 0.62, 0.76]) line([[x, 0.14], [x, 0.26]], "#4a5358", 0.014); pipes(k, [0.4, 0.51], 0.27, 0.045); plate(D - 0.3); });
  },
  /** A sharp beak over one black mouth, lamps that climb the fenders, a deep hollow from door to wheel, and one dark band with two round lamps. */
  laferrari(k) {
    const { box, shape, line, disc, headShape, crease, flanks, plate, bars, tail, T, D, front, back, side } = k;
    k.band(0.1, 0.22, "#15181a"); crease([[1.2, 0.74], [0.1, 0.56], [-1.2, 0.86]], 2); flanks({ doors: [front - 0.47, back + 0.6], top: 0.94, handles: [], handleY: 0.7, low: 0.2, arch: 0.05 });
    shape(side([[front - 0.62, 0.36], [back + 0.62, 0.68], [back + 0.47, 0.78], [back + 0.455, 0.22], [front - 0.55, 0.22]]), "#0f1214"); line(side([[front - 0.6, 0.33], [back + 0.64, 0.6], [back + 0.5, 0.7]]), "#4a5358", 0.01); shape(side([[front - 0.42, 0.62], [front - 0.55, 0.52], [front - 0.46, 0.4]]), "#15181a");
    shape([[0, T - 0.2], [0.14, T - 0.13], [0.5, T - 0.06], [0.72, T - 0.1], [0.84, 0.26], [0.78, 0.15], [0, 0.15]], "#0d0f10"); shape([[0, T - 0.12], [0.1, T - 0.13], [0.16, 0.17], [0, 0.17]], "#2a2e31"); line([[0.12, T - 0.14], [0.17, 0.17]], "#59636a", 0.01); for (const y of [0.24, 0.32]) line([[0.2, y], [0.76, y + 0.02]], "#3b4247", 0.01); line([[0.02, 0.155], [0.8, 0.16]], "#8b9499", 0.01);
    k.hood(() => { const eye = [[0.02, 0.62], [0.05, 0.72], [0.34, 0.9], [0.52, 0.92], [0.4, 0.82], [0.18, 0.65]]; shape(eye.map(([x, y]) => [x + (x - 0.25) * 0.08, y + (y - 0.77) * 0.12]), "#14171a"); headShape(eye); disc(0.12, 0.695, 0.042, "#39434a"); disc(0.12, 0.695, 0.029, "#fff"); line([[0.2, 0.71], [0.33, 0.81], [0.45, 0.885]], "#ffffff", 0.02); shape([[0.2, 0], [0.32, 0.36], [0.46, 0.46], [0.42, 0.2], [0.42, 0]], "#15181a"); shape([[0.235, 0], [0.31, 0.2], [0.42, 0.18], [0.42, 0]], "#2a2e31"); });
    tail(() => { shape([[0, D - 0.125], [0.8, D - 0.13], [0.86, D - 0.2], [0.76, D - 0.34], [0, D - 0.32]], "#0f1214"); bars(0.5, D - 0.31, D - 0.14, 5, "#30363a", 0.006); rounds(k, [0.655], D - 0.225, 0.088, "#30363a"); shape([[0, 0.13], [0, 0.42], [0.44, 0.42], [0.62, 0.3], [0.86, 0.34], [0.86, 0.13]], "#15181a"); for (const x of [0.1, 0.24, 0.64, 0.76]) line([[x, 0.14], [x, 0.25]], "#4a5358", 0.014); pipes(k, [0.38, 0.5], 0.27, 0.046); plate(0.45); });
  },
  /** The travel van on a truck: a flat face, a black grille with chrome bars between square lamps, and amber lamps at the corners. */
  elf(k) {
    const { box, line, disc, headBox, brakeBox, tail, crease, flanks, plate, bars, front, back, side, chrome, T, D } = k;
    crease([[1.2, 0.5], [-1.2, 0.5]]); flanks({ doors: [front + 0.3, front - 0.4], top: 1.05, handles: [], handleY: 0.86, low: 0.22, handle: "#24282b" });
    line(side([[front - 0.46, 1.0], [front - 0.46, 0.27], [back + 0.46, 0.27]]), GAP, 0.007); line(side([[back + 0.62, 1.0], [back + 0.62, 0.27]]), GAP, 0.007); line(side([[front - 0.52, 0.64], [front - 0.52, 0.75]]), "#24282b", 0.022);
    box(-0.2, 0.62, 0.62, 0.8, 0.02, "#14171a"); bars(0.6, 0.62, 0.8, 3, "#c3ccd1", 0.014); line([[0, 0.81], [0.62, 0.81]], chrome(0.79, 0.83), 0.022);
    headBox(0.5, 0.43, 0.76, 0.58, 0.025, "#24282b"); box(0.785, 0.43, 0.88, 0.58, 0.018, AMBER); box(-0.2, 0.44, 0.46, 0.56, 0.02, "#e3e8ea"); box(-0.2, 0.455, 0.45, 0.545, 0.015, "#1b1f22"); bars(0.44, 0.455, 0.545, 2, "#59636a", 0.007);
    box(-0.2, 0.17, 0.95, 0.39, 0.03, "#2b3034"); box(-0.2, 0.25, 0.24, 0.335, 0.015, "#101214"); disc(0.56, 0.285, 0.045, "#8b9499"); disc(0.56, 0.285, 0.034, "#eef3f5"); plate(0.245); line([[0.3, T - 0.05], [0.76, T - 0.05]], "#24282b", 0.012);
    tail(() => { box(-0.2, 0.17, 0.95, 0.33, 0.03, "#2b3034"); brakeBox(0.68, 0.42, 0.79, 0.66, 0.015); box(0.68, 0.5, 0.79, 0.56, 0, AMBER); box(0.68, 0.42, 0.79, 0.47, 0, "#f3f3ee"); line([[0, D], [0, 0.35]], GAP, 0.01); line([[0.6, D], [0.6, 0.36], [0, 0.36]], GAP, 0.008); line([[0.05, 0.66], [0.05, 0.8]], "#24282b", 0.022); box(0.2, 0.44, 0.46, 0.55, 0.012, PLATE); });
  },
  /** The first ambulance: a flat face with square lamps in one long black grille, black bumpers, and bare metal everywhere else. */
  l300(k) {
    const { box, line, headBox, brakeBox, tail, crease, flanks, plate, bars, front, back, side, T, D } = k;
    crease([[1.2, 0.6], [-1.2, 0.6]]); flanks({ doors: [front + 0.26, front - 0.42], top: 0.98, handles: [front - 0.3], handleY: 0.76, low: 0.21, handle: "#24282b" });
    line(side([[front - 0.5, 0.95], [front - 0.5, 0.28], [back + 0.46, 0.28]]), GAP, 0.007); line(side([[back + 0.56, 0.95], [back + 0.56, 0.28]]), GAP, 0.007); line(side([[front - 0.56, 0.72], [front - 0.56, 0.8]]), "#24282b", 0.022);
    box(-0.2, 0.49, 0.78, 0.7, 0.025, "#15181a"); bars(0.44, 0.5, 0.69, 4, "#59636a", 0.009); line([[-0.1, 0.7], [0.77, 0.7]], "#c3ccd1", 0.012); headBox(0.48, 0.515, 0.74, 0.675, 0.02, "#30363a"); box(0.795, 0.5, 0.87, 0.69, 0.014, AMBER);
    box(-0.2, 0.18, 0.96, 0.4, 0.035, "#24282b"); box(-0.2, 0.2, 0.3, 0.255, 0.012, "#0c0e0f"); box(0.5, 0.3, 0.68, 0.35, 0.012, AMBER); plate(0.285); line([[0.2, T - 0.07], [0.7, T - 0.07]], "#24282b", 0.01);
    tail(() => { box(-0.2, 0.18, 0.96, 0.33, 0.03, "#24282b"); brakeBox(0.66, 0.4, 0.78, 0.74, 0.015); box(0.66, 0.54, 0.78, 0.63, 0, AMBER); box(0.66, 0.4, 0.78, 0.46, 0, "#f3f3ee"); line([[0.6, D], [0.6, 0.38], [0, 0.38]], GAP, 0.008); line([[0, 0.55], [0.12, 0.55]], "#24282b", 0.022); box(-0.2, 0.41, 0.17, 0.5, 0.012, PLATE); });
  },
  /** Big clear lamps that lean back, a small grille with one bright bar, and a wide mouth in a painted bumper. */
  apv(k) {
    const { box, shape, line, disc, headShape, brakeBox, tail, crease, flanks, plate, bars, front, back, side, chrome } = k, T = k.T, D = k.D;
    crease([[1.0, 0.64], [-1.1, 0.7]], 2); flanks({ doors: [front - 0.06, front - 0.5], top: 0.96, handles: [front - 0.4, front - 0.6], handleY: 0.75, low: 0.19, handle: "#eef1f2" }); line(side([[front - 0.5, 0.27], [back + 0.46, 0.27]]), GAP, 0.007); line(side([[front - 0.52, 0.88], [back + 0.12, 0.88]]), GAP, 0.007); line(side([[front - 0.44, 0.42], [back + 0.46, 0.42]]), "#24282b", 0.03);
    shape([[0, T - 0.05], [0.33, T - 0.05], [0.37, T - 0.1], [0.32, T - 0.22], [0, T - 0.22]], "#15181a"); bars(0.33, T - 0.22, T - 0.1, 2, "#59636a", 0.008); line([[-0.1, T - 0.075], [0.34, T - 0.075]], chrome(T - 0.1, T - 0.05), 0.026);
    const eye = [[0.42, T - 0.2], [0.43, T - 0.03], [0.62, T + 0.05], [0.82, T + 0.1], [0.86, T + 0.0], [0.78, T - 0.17]]; shape(eye.map(([x, y]) => [x + (x - 0.63) * 0.05, y + (y - T + 0.05) * 0.1]), "#1a1e21"); headShape(eye, [[0.54, T - 0.1, 0.05]]); disc(0.54, T - 0.09, 0.062, "#6d7981"); disc(0.54, T - 0.09, 0.046, "#fff"); disc(0.67, T - 0.05, 0.045, "#7e8a92"); disc(0.67, T - 0.05, 0.032, "#fff"); shape([[0.76, T - 0.13], [0.8, T + 0.07], [0.83, T + 0.07], [0.85, T - 0.01], [0.8, T - 0.13]], AMBER);
    shape([[0, 0.41], [0.46, 0.41], [0.54, 0.22], [0, 0.22]], "#15181a"); bars(0.46, 0.23, 0.4, 3, "#3b4247", 0.009); disc(0.69, 0.32, 0.056, "#15181a"); disc(0.69, 0.32, 0.04, "#eef3f5"); plate(0.33); line([[0.8, T - 0.2], [0.86, 0.46], [0.9, 0.46]], GAP, 0.006);
    tail(() => { brakeBox(0.7, D - 0.42, 0.84, D - 0.04, 0.03); box(0.71, D - 0.24, 0.83, D - 0.16, 0.01, "#f3e9e4"); line([[0.64, D], [0.62, 0.42], [0, 0.42]], GAP, 0.008); box(-0.2, D - 0.3, 0.28, D - 0.25, 0.01, chrome(D - 0.3, D - 0.25)); plate(D - 0.43); box(-0.2, 0.15, 0.95, 0.24, 0.02, "#2b3034"); box(0.6, 0.3, 0.76, 0.335, 0.01, "#d3231d"); });
  },
  /** A square box: upright lamps out at the corners, a thin grille between them, and a big black mouth down to the ground. */
  granmax(k) {
    const { box, shape, line, disc, headShape, brakeBox, tail, crease, flanks, plate, bars, front, back, side, chrome } = k, T = k.T, D = k.D;
    crease([[1.1, 0.56], [-1.1, 0.56]]); flanks({ doors: [front + 0.1, front - 0.46], top: 0.98, handles: [front - 0.34], handleY: 0.76, low: 0.2, handle: "#24282b" }); line(side([[front - 0.52, 0.27], [back + 0.46, 0.27]]), GAP, 0.007); line(side([[back + 0.56, 0.95], [back + 0.56, 0.27]]), GAP, 0.007); line(side([[front - 0.5, 0.84], [back + 0.1, 0.84]]), GAP, 0.009); line(side([[front - 0.57, 0.68], [front - 0.57, 0.77]]), "#24282b", 0.022);
    box(-0.2, T - 0.25, 0.45, T - 0.12, 0.02, "#15181a"); line([[-0.1, T - 0.15], [0.43, T - 0.15]], chrome(T - 0.17, T - 0.13), 0.022); bars(0.43, T - 0.25, T - 0.16, 2, "#59636a", 0.008);
    const eye = [[0.5, T - 0.3], [0.5, T - 0.1], [0.62, T - 0.04], [0.8, T - 0.0], [0.86, T - 0.06], [0.84, T - 0.3]]; shape(eye.map(([x, y]) => [x + (x - 0.67) * 0.07, y + (y - T + 0.16) * 0.08]), "#1a1e21"); headShape(eye, [[0.62, T - 0.17, 0.05]]); disc(0.62, T - 0.17, 0.066, "#6d7981"); disc(0.62, T - 0.17, 0.05, "#fff"); shape([[0.79, T - 0.29], [0.79, T - 0.02], [0.81, T - 0.015], [0.85, T - 0.07], [0.835, T - 0.29]], AMBER);
    shape([[0, 0.48], [0.5, 0.48], [0.62, 0.42], [0.62, 0.24], [0, 0.24]], "#15181a"); bars(0.58, 0.25, 0.47, 4, "#3b4247", 0.009); disc(0.75, 0.34, 0.05, "#15181a"); disc(0.75, 0.34, 0.036, "#eef3f5"); box(-0.2, 0.15, 0.95, 0.21, 0.01, "#24282b"); plate(0.35);
    tail(() => { brakeBox(0.7, 0.44, 0.83, 0.84, 0.02); box(0.7, 0.58, 0.83, 0.67, 0, AMBER); box(0.7, 0.44, 0.83, 0.51, 0, "#f3f3ee"); line([[0.64, D], [0.63, 0.4], [0, 0.4]], GAP, 0.008); box(-0.2, 0.15, 0.95, 0.24, 0.02, "#24282b"); line([[0, 0.7], [0.14, 0.7]], "#24282b", 0.024); plate(0.5); });
  },
  /** Wide and calm: lamps that sweep up into the fenders, a grille of bright bars that gets narrower below, and round lamps for fog. */
  starex(k) {
    const { box, shape, line, disc, headShape, brakeBox, tail, crease, flanks, plate, bars, front, back, side, chrome } = k, T = k.T, D = k.D;
    crease([[1.3, 0.6], [0.1, 0.62], [-1.3, 0.72]], 2); flanks({ doors: [front - 0.2, front - 0.52], top: 1.0, handles: [front - 0.42, front - 0.62], handleY: 0.78, low: 0.18, handle: "#eef1f2" }); line(side([[front - 0.52, 0.27], [back + 0.46, 0.27]]), GAP, 0.007); line(side([[front - 0.54, 0.9], [back + 0.12, 0.9]]), GAP, 0.007); line(side([[front - 0.44, 0.38], [back + 0.46, 0.38]]), "#dfe5e8", 0.02);
    shape([[0, T - 0.02], [0.38, T - 0.01], [0.42, T - 0.06], [0.3, T - 0.25], [0, T - 0.25]], chrome(T - 0.25, T - 0.01)); shape([[0, T - 0.045], [0.36, T - 0.04], [0.385, T - 0.07], [0.285, T - 0.23], [0, T - 0.23]], "#15181a"); for (const [i, w] of [[0, 0.35], [1, 0.31]]) line([[-0.1, T - 0.1 - i * 0.065], [w, T - 0.1 - i * 0.065]], "#dfe5e8", 0.018);
    const eye = [[0.42, T - 0.2], [0.47, T - 0.04], [0.68, T + 0.08], [0.94, T + 0.18], [0.96, T + 0.1], [0.84, T - 0.08], [0.66, T - 0.2]]; shape(eye.map(([x, y]) => [x + (x - 0.68) * 0.05, y + (y - T + 0.03) * 0.1]), "#1a1e21"); headShape(eye, [[0.56, T - 0.1, 0.055]]); disc(0.56, T - 0.095, 0.07, "#59656d"); disc(0.56, T - 0.095, 0.05, "#fff"); disc(0.71, T - 0.03, 0.05, "#7e8a92"); disc(0.71, T - 0.03, 0.034, "#fff"); shape([[0.8, T - 0.06], [0.86, T + 0.13], [0.93, T + 0.16], [0.94, T + 0.1], [0.84, T - 0.06]], AMBER);
    shape([[0, 0.42], [0.46, 0.42], [0.58, 0.24], [0, 0.24]], "#15181a"); bars(0.5, 0.25, 0.41, 2, "#3b4247", 0.01); disc(0.74, 0.35, 0.056, "#15181a"); disc(0.74, 0.35, 0.042, "#eef3f5"); plate(0.35); line([[0, 0.17], [0.86, 0.17]], "#2b3034", 0.04);
    tail(() => { const red = [[0.74, D - 0.46], [0.72, D - 0.06], [0.8, D + 0.02], [0.92, D + 0.02], [0.94, D - 0.46]]; shape(red, "#c21c17"); shape([[0.76, D - 0.44], [0.745, D - 0.32], [0.93, D - 0.32], [0.93, D - 0.44]], "#ff5a48"); shape([[0.745, D - 0.28], [0.74, D - 0.19], [0.93, D - 0.19], [0.93, D - 0.28]], "#f3e9e4"); k.lit((c) => shape(red, "#00ff00", c)); line([[0.68, D], [0.66, 0.42], [0, 0.42]], GAP, 0.008); box(-0.2, D - 0.34, 0.34, D - 0.28, 0.012, chrome(D - 0.34, D - 0.28)); plate(D - 0.48); box(-0.2, 0.14, 0.98, 0.23, 0.02, "#2b3034"); box(0.6, 0.3, 0.78, 0.335, 0.01, "#d3231d"); });
  },
  // The trucks. Their cabs are short, so the lines on the side run to the end of the strip.
  /** A square hood over a black face: thin lamps joined by bright bars, and a grey bumper up to the wheels. */
  rangga(k) {
    const { box, shape, line, disc, headShape, crease, plate, bars, front, side, T, chrome } = k, back = front - 0.99;
    crease([[front + 0.4, 0.72], [back, 0.72]]); k.band(0.1, 0.32, "#33383c"); line(side([[front - 0.44, T - 0.06], [front - 0.44, 0.34]]), GAP, 0.008); line(side([[back + 0.06, T - 0.04], [back + 0.06, 0.34]]), GAP, 0.008); line(side([[back + 0.12, 0.84], [back + 0.24, 0.84]]), "#24282b", 0.026);
    for (let i = 0; i < 24; i++) { const a = -0.1 + (i / 23) * 3.35, b = -0.1 + ((i + 1) / 23) * 3.35, R = k.R + 0.07; line(side([[front + R * Math.cos(a), k.R + R * Math.sin(a)], [front + R * Math.cos(b), k.R + R * Math.sin(b)]]), "#33383c", 0.07); }
    box(-0.2, T - 0.4, 0.5, T - 0.1, 0.03, "#15181a"); for (const y of [0.16, 0.25, 0.34]) line([[-0.1, T - y], [0.49, T - y]], y === 0.25 ? "#dfe5e8" : "#7e878c", y === 0.25 ? 0.026 : 0.012); shape([[0.48, T - 0.36], [0.48, T - 0.12], [0.9, T - 0.08], [0.9, T - 0.24], [0.78, T - 0.32]], "#1a1e21");
    headShape([[0.52, T - 0.32], [0.52, T - 0.15], [0.86, T - 0.11], [0.86, T - 0.22], [0.76, T - 0.29]], [[0.61, T - 0.22, 0.05]]); disc(0.61, T - 0.225, 0.06, "#6d7981"); disc(0.61, T - 0.225, 0.044, "#fff"); shape([[0.78, T - 0.27], [0.8, T - 0.13], [0.86, T - 0.12], [0.86, T - 0.22]], AMBER);
    box(-0.2, 0.2, 1.0, 0.5, 0.04, "#33383c"); box(-0.2, 0.26, 0.46, 0.35, 0.02, "#101214"); bars(0.45, 0.26, 0.35, 2, "#59636a", 0.008); disc(0.69, 0.34, 0.056, "#101214"); disc(0.69, 0.34, 0.04, "#eef3f5"); plate(0.38);
  },
  /** Lamps in the bumper, one long chrome bar with a hexagon of slats under it. */
  dyna(k) {
    const { box, shape, line, headBox, plate, bars, front, side, T, chrome } = k; cabSide(k);
    shape([[0, T - 0.15], [0.66, T - 0.15], [0.7, T - 0.21], [0.52, T - 0.44], [0, T - 0.44]], "#15181a"); bars(0.5, T - 0.44, T - 0.2, 4, "#59636a", 0.01); line([[-0.1, T - 0.17], [0.67, T - 0.17]], chrome(T - 0.2, T - 0.14), 0.036); line([[0.2, T - 0.06], [0.72, T - 0.06]], "#24282b", 0.012);
    box(-0.2, 0.25, 1.05, 0.62, 0.04, "#e3e8ea"); headBox(0.5, 0.42, 0.78, 0.57, 0.03, "#24282b"); box(0.805, 0.42, 0.9, 0.57, 0.02, AMBER); box(-0.2, 0.3, 0.42, 0.42, 0.02, "#24282b"); box(0.52, 0.31, 0.72, 0.36, 0.014, "#24282b"); plate(0.31);
  },
  /** A wide smile of chrome between lamps that lean outwards. */
  giga(k) {
    const { box, shape, line, disc, headShape, plate, bars, side, front, T, chrome } = k; cabSide(k);
    shape([[0, T - 0.13], [0.74, T - 0.11], [0.68, T - 0.25], [0, T - 0.3]], "#15181a"); line([[-0.1, T - 0.2], [0.68, T - 0.17]], chrome(T - 0.23, T - 0.15), 0.034); line([[-0.1, T - 0.275], [0.66, T - 0.235]], "#7e878c", 0.012); shape([[0, T - 0.38], [0.56, T - 0.36], [0.5, T - 0.5], [0, T - 0.5]], "#15181a"); bars(0.5, T - 0.5, T - 0.38, 2, "#59636a", 0.01);
    const eye = [[0.54, 0.44], [0.6, 0.64], [0.92, 0.74], [0.95, 0.58], [0.84, 0.44]]; shape(eye.map(([x, y]) => [x + (x - 0.74) * 0.1, y + (y - 0.58) * 0.12]), "#24282b"); headShape(eye, [[0.68, 0.55, 0.06]]); disc(0.68, 0.545, 0.074, "#6d7981"); disc(0.68, 0.545, 0.054, "#fff"); shape([[0.83, 0.46], [0.84, 0.7], [0.92, 0.72], [0.94, 0.58], [0.86, 0.46]], AMBER);
    box(-0.2, 0.25, 1.05, 0.42, 0.03, "#33383c"); box(-0.2, 0.29, 0.44, 0.36, 0.015, "#101214"); disc(0.66, 0.33, 0.045, "#eef3f5"); plate(0.44);
  },
  /** Two slots high on the face, and wide lamps low beside a deep mouth. */
  dutro(k) {
    const { box, shape, line, disc, headShape, plate, bars, T, chrome } = k; cabSide(k);
    box(-0.2, T - 0.2, 0.6, T - 0.12, 0.03, "#15181a"); box(-0.2, T - 0.34, 0.54, T - 0.25, 0.03, "#15181a"); line([[-0.1, T - 0.225], [0.58, T - 0.225]], chrome(T - 0.24, T - 0.21), 0.026); for (const x of [0.09, 0.2, 0.31, 0.42]) line([[x, T - 0.33], [x, T - 0.26]], "#59636a", 0.012);
    const eye = [[0.5, 0.5], [0.5, 0.66], [0.72, 0.72], [0.96, 0.72], [0.94, 0.56], [0.8, 0.48]]; shape(eye.map(([x, y]) => [x + (x - 0.73) * 0.08, y + (y - 0.6) * 0.14]), "#24282b"); headShape(eye, [[0.61, 0.59, 0.055]]); disc(0.61, 0.59, 0.066, "#6d7981"); disc(0.61, 0.59, 0.048, "#fff"); disc(0.745, 0.61, 0.05, "#7e8a92"); disc(0.745, 0.61, 0.034, "#fff"); shape([[0.83, 0.52], [0.84, 0.71], [0.94, 0.71], [0.93, 0.57]], AMBER);
    box(-0.2, 0.25, 1.06, 0.46, 0.04, "#dfe4e7"); shape([[0, 0.5], [0.42, 0.5], [0.46, 0.3], [0, 0.3]], "#15181a"); bars(0.42, 0.42, 0.5, 1, "#59636a", 0.012); box(0.56, 0.31, 0.74, 0.37, 0.016, "#24282b"); disc(0.65, 0.34, 0.034, "#eef3f5"); plate(0.31);
  },
  /** A black belt right across the face with the lamps in its ends. */
  fuso(k) {
    const { box, shape, line, disc, headShape, plate, bars, T, chrome } = k; cabSide(k);
    shape([[0, T - 0.17], [0.4, T - 0.17], [0.98, T - 0.22], [0.98, T - 0.5], [0.44, T - 0.5], [0.36, T - 0.42], [0, T - 0.42]], "#15181a"); line([[-0.1, T - 0.24], [0.42, T - 0.24]], chrome(T - 0.26, T - 0.22), 0.026); line([[-0.1, T - 0.34], [0.38, T - 0.34]], "#7e878c", 0.014);
    headShape([[0.5, T - 0.44], [0.48, T - 0.27], [0.92, T - 0.29], [0.92, T - 0.44]], [[0.6, T - 0.36, 0.055]]); disc(0.6, T - 0.355, 0.07, "#6d7981"); disc(0.6, T - 0.355, 0.05, "#fff"); disc(0.745, T - 0.36, 0.055, "#7e8a92"); disc(0.745, T - 0.36, 0.038, "#fff"); box(0.84, T - 0.44, 0.92, T - 0.3, 0.01, AMBER);
    box(-0.2, 0.27, 1.08, 0.56, 0.04, "#33383c"); box(-0.2, 0.34, 0.46, 0.5, 0.02, "#101214"); bars(0.45, 0.34, 0.5, 3, "#59636a", 0.01); disc(0.7, 0.42, 0.05, "#101214"); disc(0.7, 0.42, 0.036, "#eef3f5"); plate(0.37);
  },
  /** The big one: a tall ladder of bright slats, a second mouth below, and lamps in a heavy bumper. */
  ud(k) {
    const { box, shape, line, disc, headShape, plate, bars, T, chrome } = k; cabSide(k);
    shape([[0, T - 0.12], [0.6, T - 0.12], [0.66, T - 0.2], [0.56, T - 0.62], [0, T - 0.62]], "#15181a"); for (const [i, w] of [0.6, 0.6, 0.58, 0.55].entries()) line([[-0.1, T - 0.2 - i * 0.115], [w, T - 0.2 - i * 0.115]], chrome(T - 0.23 - i * 0.115, T - 0.17 - i * 0.115), 0.04);
    box(-0.2, 0.26, 1.12, 0.66, 0.05, "#e3e8ea"); const eye = [[0.58, 0.46], [0.6, 0.62], [0.96, 0.7], [1.0, 0.56], [0.9, 0.46]]; shape(eye.map(([x, y]) => [x + (x - 0.78) * 0.08, y + (y - 0.57) * 0.14]), "#24282b"); headShape(eye, [[0.69, 0.545, 0.055]]); disc(0.69, 0.545, 0.064, "#6d7981"); disc(0.69, 0.545, 0.046, "#fff"); disc(0.82, 0.565, 0.05, "#7e8a92"); disc(0.82, 0.565, 0.034, "#fff"); shape([[0.9, 0.48], [0.91, 0.68], [0.96, 0.68], [0.99, 0.56]], AMBER);
    box(-0.2, 0.32, 0.5, 0.56, 0.03, "#15181a"); bars(0.48, 0.33, 0.55, 3, "#59636a", 0.012); disc(0.7, 0.36, 0.042, "#24282b"); disc(0.7, 0.36, 0.03, "#eef3f5"); plate(0.38);
  },
  /** The newer travel van: eyes that climb the fenders, a chrome bar between them, and a wide dark mouth that opens downwards. */
  hiace(k) {
    const { box, shape, line, disc, headShape, tail, crease, flanks, plate, bars, front, back, side, lit, fade, chrome } = k, T = k.T - 0.03, D = k.D;
    crease([[1.2, 0.62], [-1.2, 0.66]], 2); flanks({ doors: [front - 0.02, front - 0.5], top: 1.02, handles: [front - 0.6], handleY: 0.72, low: 0.2, handle: "#eef1f2" });
    line(side([[front - 0.5, 0.28], [back + 0.46, 0.28]]), GAP, 0.007); line(side([[back + 0.64, 0.99], [back + 0.64, 0.28]]), GAP, 0.007); line(side([[front - 0.44, 0.235], [back + 0.46, 0.235]]), "#2b3034", 0.05);
    shape([[0, T - 0.09], [0.4, T - 0.07], [0.42, T - 0.13], [0, T - 0.16]], chrome(T - 0.16, T - 0.07)); shape([[0, T - 0.17], [0.44, T - 0.14], [0.66, 0.3], [0.6, 0.2], [0, 0.2]], "#101315"); bars(0.5, 0.36, T - 0.17, 3, "#7e878c", 0.013); bars(0.56, 0.2, 0.32, 2, "#3b4247", 0.009); line([[0.45, T - 0.14], [0.67, 0.3], [0.6, 0.195], [0, 0.195]], chrome(0.19, T - 0.14), 0.02);
    const eye = [[0.42, T - 0.15], [0.45, T - 0.08], [0.62, T - 0.05], [0.86, T + 0.0], [0.88, T - 0.04], [0.76, T - 0.15], [0.6, T - 0.2]]; shape(eye.map(([x, y]) => [x + (x - 0.64) * 0.06, y + (y - T + 0.1) * 0.16]), "#1a1e21"); headShape(eye, [[0.55, T - 0.125, 0.045]]); disc(0.55, T - 0.125, 0.05, "#59656d"); disc(0.55, T - 0.125, 0.036, "#ffffff"); disc(0.68, T - 0.105, 0.04, "#6d7981"); disc(0.68, T - 0.105, 0.028, "#ffffff"); shape([[0.78, T - 0.11], [0.87, T - 0.04], [0.86, T - 0.005], [0.78, T - 0.03]], AMBER);
    shape([[0.72, 0.42], [0.84, 0.46], [0.84, 0.28], [0.74, 0.25]], "#15181a"); disc(0.79, 0.36, 0.036, "#eef3f5"); plate(0.36);
    tail(() => { const red = [[0.72, D - 0.36], [0.72, D + 0.02], [0.86, D + 0.02], [0.88, D - 0.36]]; shape(red, fade(D - 0.36, D + 0.02, "#a31714", "#e02a22", "#ff5a48")); lit((c) => shape(red, "#00ff00", c)); box(0.735, D - 0.23, 0.87, D - 0.16, 0.008, "#f3e9e4"); box(-0.2, D - 0.3, 0.3, D - 0.25, 0.01, chrome(D - 0.3, D - 0.25)); plate(D - 0.43); line([[0.64, D], [0.62, 0.36], [0, 0.36]], GAP, 0.008); box(-0.2, 0.14, 0.95, 0.3, 0.03, "#2b3034"); box(0.6, 0.23, 0.76, 0.265, 0.01, "#d3231d"); });
  },
};
/** Every car gets { draw } for the body; the bus also has its own windows. */
export const panels = Object.fromEntries(Object.entries(art).map(([id, draw]) => [id, { draw: (o) => draw(kit(o)) }]));

/** Milky glass with a blue star of six arms, so nobody can look in where the patient lies. */
function frosted(g, p, s, tall, poly) {
  poly(p, "#dcebf3"); const xs = p.map((q) => q[0] * s), ys = p.map((q) => q[1] * tall), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 0.38;
  g.save(); g.translate(x, y); g.fillStyle = "#1f63c4"; for (let i = 0; i < 3; i++) { g.rotate(Math.PI / 3); g.fillRect(-r * 0.2, -r, r * 0.4, r * 2); } g.restore();
}
/** Windows in one black frame, in metres of the real car: x along it, y above the ground. `line` is a bright trim. */
const windows = ({ frame, panes, trims = [], milk = [] }) => (g, s, { tall }) => {
  const poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * s, y * tall) : g.moveTo(x * s, y * tall))); g.closePath(); g.fillStyle = fill; g.fill(); };
  const low = Math.min(...frame.map((p) => p[1])) * tall, top = Math.max(...frame.map((p) => p[1])) * tall, f = g.createLinearGradient(0, low, 0, top); f.addColorStop(0, "#4a555d"); f.addColorStop(0.55, "#2b343a"); f.addColorStop(1, "#191e22");
  poly(frame, "#101214"); for (const [i, p] of panes.entries()) { if (milk.includes(i)) { frosted(g, p, s, tall, poly); continue; } poly(p, f); g.save(); g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x * s, y * tall) : g.moveTo(x * s, y * tall))); g.clip(); const x0 = Math.min(...p.map((q) => q[0])), x1 = Math.max(...p.map((q) => q[0])), m = x0 + (x1 - x0) * 0.42, w = (x1 - x0) * 0.2; poly([[m + 0.2, 0.9], [m + 0.2 + w, 0.9], [m + w - 0.2, 2.1], [m - 0.2, 2.1]], "rgba(205,222,232,.13)"); g.restore(); }
  for (const { pts, color = "#dfe5e8", width = 0.016 } of trims) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * s, y * tall) : g.moveTo(x * s, y * tall))); g.lineJoin = g.lineCap = "round"; g.strokeStyle = color; g.lineWidth = width; g.stroke(); }
};
// The last window dips below the others.
panels.mobilio.drawCabin = windows({ frame: [[1.32, 1.09], [0.42, 1.45], [0.1, 1.52], [-1.2, 1.53], [-1.7, 1.48], [-1.9, 1.38], [-2.06, 1.17], [-1.3, 1.13], [-1.18, 1.19], [-0.1, 1.15]], panes: [[[0.86, 1.15], [0.34, 1.4], [0.02, 1.46], [-0.16, 1.47], [-0.16, 1.18]], [[-0.3, 1.19], [-0.3, 1.47], [-1.08, 1.475], [-1.12, 1.22]], [[-1.28, 1.18], [-1.22, 1.47], [-1.62, 1.43], [-1.8, 1.34], [-1.93, 1.2]]] });
// The line below the windows jumps up behind the back door, and the black runs on into the back window.
panels.fortunerGr.drawCabin = windows({ frame: [[1.24, 1.23], [0.42, 1.62], [0.1, 1.69], [-1.3, 1.69], [-1.95, 1.62], [-2.12, 1.48], [-2.24, 1.36], [-1.5, 1.35], [-1.24, 1.23]], panes: [[[0.8, 1.27], [0.36, 1.55], [0.02, 1.625], [-0.14, 1.63], [-0.14, 1.27]], [[-0.28, 1.27], [-0.28, 1.63], [-1.12, 1.63], [-1.22, 1.36], [-1.1, 1.27]], [[-1.42, 1.41], [-1.28, 1.625], [-1.76, 1.59], [-2.0, 1.48], [-2.06, 1.42]]] });
// Bright all around, and the back door ends in a point.
panels.crv.drawCabin = windows({ frame: [[1.24, 1.14], [0.46, 1.48], [0.16, 1.56], [-0.3, 1.6], [-1.2, 1.59], [-1.62, 1.51], [-1.92, 1.3], [-1.86, 1.2], [-1.2, 1.17]], panes: [[[0.84, 1.18], [0.4, 1.42], [0.06, 1.515], [-0.16, 1.53], [-0.16, 1.19]], [[-0.3, 1.19], [-0.3, 1.535], [-1.0, 1.54], [-1.14, 1.21]], [[-1.28, 1.22], [-1.14, 1.535], [-1.56, 1.46], [-1.8, 1.29], [-1.76, 1.245]]], trims: [{ pts: [[1.2, 1.135], [-1.2, 1.165], [-1.86, 1.195], [-1.92, 1.3], [-1.62, 1.51], [-1.2, 1.59]] }] });
// A small window in front of the mirror, a chrome blade behind the front door, and big windows for the back seats.
panels.alphard.drawCabin = windows({ frame: [[1.78, 1.27], [0.92, 1.72], [0.66, 1.79], [-1.9, 1.8], [-2.2, 1.7], [-2.32, 1.4], [-2.28, 1.33], [-0.2, 1.33], [0.1, 1.27]], panes: [[[1.46, 1.31], [1.02, 1.55], [0.98, 1.31]], [[0.88, 1.31], [0.88, 1.63], [0.62, 1.73], [0.24, 1.73], [0.24, 1.31]], [[0.02, 1.38], [0.02, 1.74], [-1.14, 1.745], [-1.24, 1.38]], [[-1.44, 1.39], [-1.34, 1.745], [-1.9, 1.74], [-2.08, 1.66], [-2.16, 1.4]]], trims: [{ pts: [[1.76, 1.262], [0.12, 1.262], [0.0, 1.32], [-2.26, 1.322]], width: 0.02 }, { pts: [[0.93, 1.3], [0.93, 1.66]], width: 0.008 }, { pts: [[1.72, 1.29], [0.92, 1.71], [0.66, 1.785], [-1.9, 1.795], [-2.2, 1.695], [-2.3, 1.42]], width: 0.01 }, { pts: [[0.12, 1.265], [0.2, 1.36], [0.16, 1.5]], width: 0.022 }] });

/** The bus: white above the waist, square windows in a row. x runs from the back of the cabin to the front. */
panels.kombi.drawCabin = (g, s, { roof, belt }) => {
  g.fillStyle = "#f6f3ea"; g.fillRect(-3, 0.8, 6, 1.4);
  const y0 = belt + 0.09, y1 = roof - 0.17, pane = (x0, x1) => { g.beginPath(); g.roundRect(x0 * s - 0.012, y0 - 0.012, (x1 - x0) * s + 0.024, y1 - y0 + 0.024, 0.045); g.fillStyle = "#9aa3a8"; g.fill(); const f = g.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, "#4a555d"); f.addColorStop(0.55, "#2b343a"); f.addColorStop(1, "#191e22"); g.beginPath(); g.roundRect(x0 * s, y0, (x1 - x0) * s, y1 - y0, 0.035); g.fillStyle = f; g.fill(); };
  pane(0.82, 1.5); pane(-0.02, 0.66); pane(-0.86, -0.18); pane(-1.7, -1.02);
};

/** Square panes in one long dark band, as on a bus. Every pane is [back, front], and `y` the lower and the upper edge. */
const band = ({ y: [y0, y1], from, to, panes, door, milk }) => windows({ milk, frame: [...door, [to, y1], [from + 0.1, y1], [from, y1 - 0.1], [from, y0]], panes });
panels.elf.drawCabin = band({ y: [1.36, 2.02], from: -2.5, to: 1.86, door: [[1.2, 1.36], [1.24, 1.27], [2.3, 1.27]], panes: [[[2.14, 1.33], [1.8, 1.95], [1.34, 1.95], [1.34, 1.33]], ...[[0.22, 1.08], [-1.02, -0.02], [-2.36, -1.26]].map(([a, b]) => [[a, 1.43], [b, 1.43], [b, 1.95], [a, 1.95]])] });
panels.hiace.drawCabin = band({ y: [1.32, 1.94], from: -2.42, to: 0.86, door: [[0.16, 1.32], [0.2, 1.25], [1.86, 1.25]], panes: [[[1.6, 1.31], [1.24, 1.58], [1.2, 1.31]], [[1.08, 1.31], [1.08, 1.66], [0.82, 1.87], [0.32, 1.87], [0.32, 1.31]], [[0.06, 1.39], [0.06, 1.87], [-1.06, 1.87], [-1.06, 1.39]], [[-1.24, 1.39], [-1.24, 1.87], [-2.2, 1.87], [-2.3, 1.8], [-2.3, 1.39]]] });
// The ambulances: clear glass for the driver, milky glass for the patient.
const milky = (y0, y1, ...at) => at.map(([a, b]) => [[a, y0], [b, y0], [b, y1], [a, y1]]);
panels.l300.drawCabin = band({ y: [1.24, 1.8], from: -2.06, to: 1.1, door: [[0.66, 1.24], [0.7, 1.18], [1.88, 1.18]], milk: [2, 3], panes: [[[1.66, 1.23], [1.12, 1.73], [0.8, 1.73], [0.8, 1.23]], ...milky(1.3, 1.73, [-0.02, 0.6], [-0.98, -0.14], [-1.94, -1.1])] });
panels.apv.drawCabin = band({ y: [1.19, 1.68], from: -1.84, to: 0.36, door: [[-0.12, 1.19], [-0.08, 1.14], [1.24, 1.14]], milk: [3, 4], panes: [[[1.04, 1.18], [0.72, 1.4], [0.68, 1.18]], [[0.58, 1.18], [0.58, 1.45], [0.3, 1.62], [0.04, 1.62], [0.04, 1.18]], ...milky(1.25, 1.62, [-0.62, -0.18], [-1.2, -0.74], [-1.74, -1.32])] });
panels.granmax.drawCabin = band({ y: [1.23, 1.78], from: -1.86, to: 0.76, door: [[0.36, 1.23], [0.4, 1.17], [1.5, 1.17]], milk: [2, 3], panes: [[[1.3, 1.22], [0.78, 1.71], [0.5, 1.71], [0.5, 1.22]], ...milky(1.29, 1.71, [-0.3, 0.3], [-1.02, -0.42], [-1.74, -1.14])] });
panels.starex.drawCabin = band({ y: [1.25, 1.75], from: -2.26, to: 0.36, door: [[-0.24, 1.25], [-0.2, 1.2], [1.38, 1.2]], milk: [3, 4], panes: [[[1.16, 1.24], [0.82, 1.45], [0.78, 1.24]], [[0.66, 1.24], [0.66, 1.52], [0.32, 1.69], [-0.08, 1.69], [-0.08, 1.24]], ...milky(1.31, 1.69, [-0.86, -0.3], [-1.52, -0.98], [-2.14, -1.64])] });
panels.hiaceAid = { ...panels.hiace, drawCabin: band({ y: [1.32, 1.94], from: -2.42, to: 0.86, door: [[0.16, 1.32], [0.2, 1.25], [1.86, 1.25]], milk: [2, 3], panes: [[[1.6, 1.31], [1.24, 1.58], [1.2, 1.31]], [[1.08, 1.31], [1.08, 1.66], [0.82, 1.87], [0.32, 1.87], [0.32, 1.31]], ...milky(1.39, 1.87, [-1.06, 0.06], [-2.3, -1.24])] }) };
panels.alphardAid = { ...panels.alphard, drawCabin: windows({ milk: [2, 3], frame: [[1.78, 1.27], [0.92, 1.72], [0.66, 1.79], [-1.9, 1.8], [-2.2, 1.7], [-2.32, 1.4], [-2.28, 1.33], [-0.2, 1.33], [0.1, 1.27]], panes: [[[1.46, 1.31], [1.02, 1.55], [0.98, 1.31]], [[0.88, 1.31], [0.88, 1.63], [0.62, 1.73], [0.24, 1.73], [0.24, 1.31]], [[0.02, 1.38], [0.02, 1.74], [-1.14, 1.745], [-1.24, 1.38]], [[-1.44, 1.39], [-1.34, 1.745], [-1.9, 1.74], [-2.08, 1.66], [-2.16, 1.4]]], trims: [{ pts: [[1.76, 1.262], [0.12, 1.262], [0.0, 1.32], [-2.26, 1.322]], width: 0.02 }, { pts: [[1.72, 1.29], [0.92, 1.71], [0.66, 1.785], [-1.9, 1.795], [-2.2, 1.695], [-2.3, 1.42]], width: 0.01 }] }) };
/** The window of the door of a truck, a bit lower in front. x is counted from the middle of the cab. */
const door = (belt, roof, back, front, lean) => windows({ frame: [[back, belt + 0.06], [back, roof - 0.13], [front - lean, roof - 0.13], [front, belt + 0.06]], panes: [[[back + 0.05, belt + 0.1], [back + 0.05, roof - 0.18], [front - lean - 0.03, roof - 0.18], [front - 0.1, belt + 0.1]]] });
export const truckDoor = (c) => { const [b, f] = c.ends, foot = c.cabin.roof.at(-1)[0], top = c.cabin.roof.at(-2)[0]; return door(c.cabin.belt, Math.max(...c.cabin.roof.map((q) => q[1])), b + 0.16, foot - 0.06, foot - top + 0.0); };
