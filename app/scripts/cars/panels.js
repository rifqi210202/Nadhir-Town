// Hand-drawn panels for the newer cars, each following the best known face of the real one. No badges, no lettering.
// Same strip as veloz.js: u = 0 at the middle of the nose, round the corner, along the side, to the middle of the tail.
// Both halves of the car share the strip, so everything drawn at u is mirrored for free.
const DARK = "#1d2023", BLACK = "#101214", GAP = "#3a3f42", AMBER = "#ff9a1f", PLATE = "#f1f0e8";

function kit({ ink, shade, lamps, at, length: L, wheels: [back, front], wheelR: R, noseTop: T, tailTop: D }) {
  let g = ink;
  const shape = (pts, fill, c = g) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };
  const box = (x0, y0, x1, y1, r, fill, c = g) => { c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, r); c.fillStyle = fill; c.fill(); };
  const disc = (x, y, r, fill, c = g) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); };
  const line = (pts, color, width, blur = 0, c = g) => { c.save(); c.filter = blur ? `blur(${blur}px)` : "none"; c.lineJoin = c.lineCap = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = color; c.lineWidth = width; c.stroke(); c.restore(); };
  const fade = (y0, y1, ...stops) => { const f = ink.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => f.addColorStop(i / (stops.length - 1), s)); return f; };
  const chrome = (y0, y1) => fade(y0, y1, "#8d959b", "#f4f7f8", "#aab2b8", "#ffffff");
  const glass = (y0, y1) => fade(y0, y1, "#8d9aa4", "#dfe7ec", "#ffffff");
  const lit = (draw) => { lamps.globalCompositeOperation = "lighter"; draw(lamps); };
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
  return { shape, box, disc, line, fade, chrome, glass, headDisc, headBox, headShape, brakeBox, brakeDisc, tail, side, band, crease, flanks, plate, bars, at, L, T, D, back, front, R, shade, ink, lit };
}

const art = {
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
};
/** Every car gets { draw } for the body; the bus also has its own windows. */
export const panels = Object.fromEntries(Object.entries(art).map(([id, draw]) => [id, { draw: (o) => draw(kit(o)) }]));

/** The bus: white above the waist, square windows in a row. x runs from the back of the cabin to the front. */
panels.kombi.drawCabin = (g, s, { roof, belt }) => {
  g.fillStyle = "#f6f3ea"; g.fillRect(-3, 0.8, 6, 1.4);
  const y0 = belt + 0.09, y1 = roof - 0.17, pane = (x0, x1) => { g.beginPath(); g.roundRect(x0 * s - 0.012, y0 - 0.012, (x1 - x0) * s + 0.024, y1 - y0 + 0.024, 0.045); g.fillStyle = "#9aa3a8"; g.fill(); const f = g.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, "#4a555d"); f.addColorStop(0.55, "#2b343a"); f.addColorStop(1, "#191e22"); g.beginPath(); g.roundRect(x0 * s, y0, (x1 - x0) * s, y1 - y0, 0.035); g.fillStyle = f; g.fill(); };
  pane(0.82, 1.5); pane(-0.02, 0.66); pane(-0.86, -0.18); pane(-1.7, -1.02);
};
