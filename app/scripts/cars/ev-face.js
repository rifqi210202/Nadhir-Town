// Draws the face, the sides and the tail of an electric car, or of a petrol car with the help of gas-face.js, from the few words that ev.js knows about it. One drawing for all of them.
import { lamps, mouths, pipes, tails } from "./gas-face.js";
const BLACK = "#0f1214", GAP = "#3a3f42", CHROME = "#cfd6da";
/** @param {any} k The pens of panels.js @param {any} f The words, from `lookOf` */
export function electric(k, f) {
  const { box, shape, line, disc, headDisc, headBox, headShape, brakeBox, brakeDisc, tail, crease, flanks, plate, front, back, side, lit, fade, chrome } = k, T = k.T - 0.06, D = k.D - 0.06, has = (x) => f.more.includes(x), low = 0.17, beam = (x0, y0, x1, y1, r = 0.01) => { box(x0, y0, x1, y1, r, "#fbfeff"); lit((c) => { box(x0, y0, x1, y1, r, "#ff0000", c); }); };
  // The sides: doors, and handles that lie flush.
  crease([[front, k.T * 0.86], [0, k.T * 0.88], [back, k.D * 0.9]], 2); crease([[front - 0.48, 0.34], [back + 0.46, 0.4]], 2);
  const two = has("2"), doors = f.bus ? [front - 0.42] : two ? [front - 0.44, back + 0.4] : [front - 0.45, (front + back) / 2 - 0.02, back + 0.42], hy = Math.min(k.T, k.D) - 0.1; flanks({ doors, top: k.T + 0.05, handles: f.bus ? [] : two ? [back + 0.5] : [doors[1] + 0.1, back + 0.52], handleY: hy, low, cladding: has("k") ? 0.075 : 0, handle: has("k") ? "#24282b" : "#c9ced1" });
  if (f.van && !f.bus) line(side([[doors[1] ?? 0, k.D - 0.08], [back + 0.05, k.D - 0.08]]), GAP, 0.007); line(side([[front - 0.44, 0.235], [back + 0.46, 0.235]]), has("k") ? "#1b1e21" : CHROME, 0.02);
  // The flap of the charger, behind the front wheel. That of the fuel is behind the back door.
  if (f.gas) line(side([[back + 0.3, hy - 0.02], [back + 0.3, hy - 0.13], [back + 0.4, hy - 0.13], [back + 0.4, hy - 0.02], [back + 0.3, hy - 0.02]]), GAP, 0.005); else line(side([[front - 0.36, hy - 0.02], [front - 0.36, hy - 0.13], [front - 0.26, hy - 0.13], [front - 0.26, hy - 0.02], [front - 0.36, hy - 0.02]]), GAP, 0.005);

  // The mouth. An electric car hardly needs one, so most are closed on top and breathe below.
  const breath = (w, y0 = 0.2, y1 = 0.37) => { shape([[0, y1], [w - 0.05, y1], [w + 0.03, y0 + 0.04], [w - 0.04, y0], [0, y0]], BLACK); for (const t of [0.33, 0.66]) line([[0, y0 + (y1 - y0) * t], [w - 0.06, y0 + (y1 - y0) * t]], "#3b4247", 0.007); }, m = f.mouth;
  mouths[m]?.({ T, shape, line, disc, box, chrome, breath, mesh: (x0, y0, x1, y1) => { for (let y = y0, r = 0; y < y1; y += 0.035, r++) for (let x = x0 + (r % 2 ? 0.02 : 0); x < x1; x += 0.04) disc(x, y, 0.008, "#7b868d"); }, fog: () => { shape([[0.6, 0.41], [0.77, 0.44], [0.75, 0.25], [0.62, 0.24]], BLACK); disc(0.69, 0.33, 0.034, "#e9eef1"); } });
  if (m === "smooth") { shape([[0, 0.27], [0.5, 0.27], [0.62, 0.2], [0, 0.18]], BLACK); line([[0, 0.3], [0.52, 0.3], [0.68, 0.22]], "rgba(20,24,28,.45)", 0.008); }
  if (m === "low") { breath(0.5); shape([[0.62, 0.42], [0.76, 0.45], [0.74, 0.27], [0.66, 0.25]], BLACK); }
  if (m === "wide") { breath(0.62, 0.18, 0.4); line([[0, 0.17], [0.7, 0.17]], CHROME, 0.012); }
  if (m === "chrome") { shape([[0, T - 0.13], [0.36, T - 0.13], [0.46, 0.42], [0.36, 0.34], [0, 0.34]], chrome(0.34, T - 0.13)); shape([[0, T - 0.155], [0.335, T - 0.155], [0.43, 0.425], [0.34, 0.365], [0, 0.365]], BLACK); for (let x = 0.03; x < 0.36; x += 0.055) line([[x, T - 0.17], [x * 1.1, 0.385]], "#b9c2c8", 0.014); breath(0.42, 0.18, 0.28); }
  if (m === "grid") { shape([[0, T - 0.2], [0.42, T - 0.2], [0.54, 0.3], [0, 0.28]], BLACK); for (let y = 0.33; y < T - 0.22; y += 0.045) for (let x = 0.0; x < 0.42; x += 0.055) line([[x, y], [x + 0.028, y]], "#8a949a", 0.014); }
  if (m === "slots") { box(-0.2, T - 0.27, 0.36, T - 0.06, 0.03, "#15181a"); for (let x = 0.025; x < 0.34; x += 0.062) box(x, T - 0.245, x + 0.034, T - 0.085, 0.012, "#aab4ba"); box(-0.2, 0.2, 0.62, 0.36, 0.03, "#24282b"); box(-0.2, 0.2, 0.4, 0.25, 0.01, CHROME); }
  if (m === "shield") { shape([[0, T - 0.09], [0.38, T - 0.09], [0.44, T - 0.16], [0.36, 0.44], [0, 0.42]], "#101315"); for (let i = 0; i < 9; i++) disc(0.07 + (i % 3) * 0.1, T - 0.16 - Math.floor(i / 3) * 0.06, 0.007, "#8f9aa1"); disc(0, T - 0.2, 0.055, CHROME); disc(0, T - 0.2, 0.042, "#15181a"); breath(0.5, 0.19, 0.31); }
  if (m === "frame") { const o = [[0, T - 0.08], [0.32, T - 0.08], [0.43, T - 0.2], [0.33, 0.31], [0, 0.3]]; shape(o, "#8d979d"); shape(o.map(([x, y]) => [x * 0.93, T - 0.09 + (y - T + 0.08) * 0.95]), "#1a1e21"); for (const x of [0.05, 0.12, 0.19, 0.26]) line([[x, T - 0.13], [x, 0.36]], "#59636a", 0.008); shape([[0.5, 0.38], [0.72, 0.42], [0.7, 0.24], [0.48, 0.24]], BLACK); }
  if (m === "kidney") { box(0.014, T - 0.29, 0.25, T - 0.07, 0.055, chrome(T - 0.29, T - 0.07)); box(0.034, T - 0.27, 0.23, T - 0.09, 0.042, "#0c0e10"); for (const x of [0.075, 0.12, 0.165, 0.2]) line([[x, T - 0.25], [x, T - 0.11]], "#4a5358", 0.007); breath(0.56, 0.18, 0.33); line([[0.6, 0.4], [0.7, 0.24]], "#1a7fd4", 0.014); }
  if (m === "spindle") { shape([[0, T - 0.09], [0.4, T - 0.07], [0.26, T - 0.25], [0.5, 0.24], [0, 0.22]], "#15181a"); for (let y = T - 0.14; y > 0.27; y -= 0.05) line([[0, y], [0.2 + Math.abs(y - T + 0.25) * 0.25, y]], "#5b666d", 0.009); disc(0, T - 0.19, 0.05, CHROME); disc(0, T - 0.19, 0.036, "#15181a"); }
  if (!["shield", "spindle", "hexbar", "parametric", "star", "starwide", "chevron", "rhombus", "trident", "pony", "eggcrate", "bodymesh", "flaps", "rsmesh"].includes(m)) disc(0, T - (m === "slots" || m === "kidney" || m === "frame" ? 0.03 : 0.07), 0.032, CHROME);

  // The lamps. Those of today are thin lines of light over a dark pod.
  const a = f.lamp, slim = [[0.36, T - 0.115], [0.6, T - 0.06], [0.95, T - 0.005], [0.95, T - 0.06], [0.64, T - 0.125], [0.42, T - 0.155]], eye = [[0.38, T - 0.2], [0.4, T - 0.06], [0.64, T + 0.0], [0.86, T + 0.02], [0.84, T - 0.1], [0.66, T - 0.2]];
  const rim = (pts, grow = 0.05) => { const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length; shape(pts.map(([x, y]) => [x + (x - mx) * grow, y + Math.sign(y - my) * 0.014]), "#101315"); };
  lamps(a, { T, shape, line, disc, box, headBox, headDisc, headShape, beam, lit, rim });
  if (a === "slim") { rim(slim); headShape(slim, [[0.68, T - 0.08, 0.03]]); }
  if (a === "bar") { box(-0.2, T - 0.125, 0.45, T - 0.075, 0.01, "#101315"); rim(slim); headShape(slim, [[0.68, T - 0.08, 0.03]]); beam(-0.2, T - 0.11, 0.42, T - 0.09); }
  if (a === "line") { beam(-0.2, T - 0.05, 0.94, T - 0.03); box(0.5, T - 0.3, 0.78, T - 0.17, 0.03, "#101315"); headBox(0.53, T - 0.275, 0.63, T - 0.195, 0.02, null); headBox(0.65, T - 0.275, 0.75, T - 0.195, 0.02, null); }
  if (a === "split") { shape([[0.44, T - 0.05], [0.94, T + 0.0], [0.94, T - 0.04], [0.44, T - 0.09]], "#101315"); line([[0.46, T - 0.07], [0.92, T - 0.02]], "#fbfeff", 0.018); lit((c) => line([[0.46, T - 0.07], [0.92, T - 0.02]], "#ff0000", 0.024, 0, c)); box(0.52, T - 0.32, 0.8, T - 0.19, 0.03, "#101315"); headBox(0.55, T - 0.3, 0.77, T - 0.21, 0.02, null); }
  if (a === "slant") { const p = [[0.4, T - 0.17], [0.44, T - 0.12], [0.92, T + 0.02], [0.93, T - 0.03], [0.74, T - 0.15], [0.52, T - 0.2]]; rim(p, 0.06); headShape(p, [[0.6, T - 0.14, 0.03], [0.72, T - 0.105, 0.03]]); for (const [x, y] of [[0.6, T - 0.14], [0.72, T - 0.105]]) { disc(x, y, 0.028, "#6d7981"); disc(x, y, 0.018, "#fff"); } }
  if (a === "eye") { rim(eye); headShape(eye, [[0.55, T - 0.115, 0.05]]); disc(0.55, T - 0.115, 0.06, "#6d7981"); disc(0.55, T - 0.115, 0.045, "#fff"); }
  if (a === "round") { disc(0.6, T - 0.15, 0.135, "#101315"); headDisc(0.6, T - 0.15, 0.105); }
  if (a === "box") { box(0.44, T - 0.255, 0.78, T - 0.04, 0.045, "#101315"); headBox(0.48, T - 0.225, 0.74, T - 0.07, 0.03, null); disc(0.61, T - 0.148, 0.05, "#6d7981"); disc(0.61, T - 0.148, 0.036, "#fff"); }
  if (a === "pixel") { box(-0.2, T - 0.19, 0.86, T - 0.06, 0.02, "#15181a"); for (const x of [0.52, 0.66]) headBox(x, T - 0.175, x + 0.11, T - 0.075, 0.008, "#6d7981"); for (let x = 0; x < 0.44; x += 0.055) beam(x, T - 0.135, x + 0.026, T - 0.115, 0); }
  if (a === "wing") { line([[0, T - 0.17], [0.4, T - 0.06], [0.95, T - 0.02]], "#fbfeff", 0.02); lit((c) => line([[0, T - 0.17], [0.4, T - 0.06], [0.95, T - 0.02]], "#ff0000", 0.024, 0, c)); const p = [[0.5, T - 0.27], [0.5, T - 0.14], [0.84, T - 0.08], [0.82, T - 0.2], [0.64, T - 0.27]]; rim(p); headShape(p, [[0.64, T - 0.185, 0.04]]); }
  if (a === "upright") { const p = [[0.5, T - 0.31], [0.5, T - 0.04], [0.74, T - 0.0], [0.72, T - 0.3]]; rim(p, 0.1); headBox(0.53, T - 0.28, 0.56, T - 0.075, 0.008, null); headBox(0.61, T - 0.27, 0.68, T - 0.19, 0.01, null); headBox(0.61, T - 0.15, 0.68, T - 0.07, 0.01, null); }
  if (a === "quad") { const p = [[0.46, T - 0.17], [0.48, T - 0.03], [0.68, T + 0.02], [0.84, T + 0.0], [0.82, T - 0.12], [0.68, T - 0.19]]; rim(p); shape(p, "#23292d"); for (const [x, y] of [[0.56, T - 0.055], [0.68, T - 0.035], [0.56, T - 0.13], [0.68, T - 0.115]]) { disc(x, y, 0.038, "#fbfeff"); lit((c) => { disc(x, y, 0.038, "#ff0000", c); disc(x, y, 0.02, "#0000ff", c); }); } }
  if (a === "angel") { const p = [[0.36, T - 0.18], [0.36, T - 0.06], [0.62, T - 0.03], [0.88, T + 0.02], [0.86, T - 0.09], [0.66, T - 0.17]]; rim(p); shape(p, "#c9d4da"); for (const x of [0.48, 0.65]) { const y = T - 0.115 + (x - 0.48) * 0.12; disc(x, y, 0.052, "#fff"); disc(x, y, 0.036, "#5b6870"); disc(x, y, 0.02, "#fff"); lit((c) => { disc(x, y, 0.055, "#ff0000", c); disc(x, y, 0.022, "#0000ff", c); }); } }
  if (a === "hammer") { const p = [[0.42, T - 0.19], [0.42, T - 0.05], [0.88, T + 0.01], [0.86, T - 0.13], [0.66, T - 0.2]]; rim(p); shape(p, "#2a3136"); line([[0.45, T - 0.115], [0.84, T - 0.06]], "#fff", 0.03); line([[0.74, T - 0.035], [0.74, T - 0.14]], "#fff", 0.026); lit((c) => { line([[0.45, T - 0.115], [0.84, T - 0.06]], "#ff0000", 0.034, 0, c); }); line([[0, T - 0.25], [0.3, T - 0.08]], CHROME, 0.018); }
  plate(m === "slots" ? 0.26 : 0.38);

  // The tail.
  tail(() => {
    const z = f.tail, bar = (y0, y1, x = 0.86) => { box(-0.2, y0 - 0.02, x + 0.02, y1 + 0.02, 0.02, "#1a0c0d"); brakeBox(-0.2, y0, x, y1, 0.012); };
    if (z === "bar") { bar(D - 0.16, D - 0.115); brakeBox(0.5, D - 0.2, 0.87, D - 0.09, 0.03); if (f.tint) line([[0.52, D - 0.145], [0.84, D - 0.13]], "#ffb3a6", 0.01); }
    if (z === "box") { brakeBox(0.52, D - 0.29, 0.78, D - 0.06, 0.03); box(0.545, D - 0.2, 0.755, D - 0.15, 0.008, "#f3e9e4"); box(-0.2, D - 0.16, 0.4, D - 0.11, 0.01, "#24282b"); }
    if (z === "round") for (const x of f.lamp === "slim" ? [0.4, 0.62] : [0.62]) { const r = f.lamp === "slim" ? 0.062 : 0.1; disc(x, D - 0.16, r + 0.02, "#1a0c0d"); brakeDisc(x, D - 0.16, r); }
    if (z === "pixel") { box(-0.2, D - 0.24, 0.84, D - 0.08, 0.02, "#1a0c0d"); for (const y of [D - 0.21, D - 0.15]) for (let x = 0.03; x < 0.8; x += 0.066) brakeBox(x, y, x + 0.044, y + 0.044, 0.004); }
    if (z === "upright") { const p = [[0.68, 0.46], [0.68, D - 0.1], [0.72, D + 0.06], [0.86, D + 0.07], [0.86, 0.5]]; shape(p.map(([x, y]) => [x + (x - 0.77) * 0.15, y + (y - 0.7) * 0.03]), "#1a0c0d"); shape(p, fade(0.46, D + 0.07, "#8f1413", "#d3231d", "#ff5a48")); lit((c) => shape(p, "#00ff00", c)); }
    if (z === "wing") { const p = [[0, D - 0.15], [0.34, D - 0.13], [0.5, D - 0.08], [0.87, D - 0.02], [0.86, D - 0.14], [0.56, D - 0.2], [0.34, D - 0.165], [0, D - 0.18]]; shape(p, fade(D - 0.2, D - 0.02, "#a31714", "#e02a22", "#ff5a48")); lit((c) => shape(p, "#00ff00", c)); }
    if (z === "boomerang") { const p = [[0.46, D - 0.12], [0.62, D - 0.16], [0.7, D - 0.32], [0.82, D - 0.3], [0.84, D - 0.02], [0.5, D - 0.05]]; shape(p, fade(D - 0.32, D, "#a31714", "#e02a22", "#ff5a48")); lit((c) => shape(p, "#00ff00", c)); }
    if (z === "arrow") { bar(D - 0.15, D - 0.12, 0.5); const p = [[0.5, D - 0.135], [0.7, D - 0.03], [0.84, D - 0.05], [0.68, D - 0.135], [0.84, D - 0.22], [0.7, D - 0.24]]; shape(p, "#e02a22"); lit((c) => shape(p, "#00ff00", c)); }
    tails(z, { D, shape, line, box, disc, brakeBox, brakeDisc, fade, lit, bar });
    if (!has("s")) disc(0, D - (z === "bar" || z === "wing" ? 0.07 : 0.2), 0.03, CHROME); plate(has("s") ? 0.24 : D - 0.38); line([[0.5, D - 0.26], [0.52, 0.42], [0, 0.42]], GAP, 0.007);
    shape([[0, 0.13], [0, 0.29], [0.46, 0.29], [0.56, 0.24], [0.88, 0.24], [0.88, 0.13]], "#15181a"); box(0.58, 0.33, 0.78, 0.36, 0.01, "#d3231d"); if (f.gas) pipes(f.more, { disc, box });
  });
}
/** A van that carries goods: only the driver has a window. */
export const blind = (f) => (g, s, { belt, roof }) => { const at = f.bus ? [0.5, 0.5, 0.84, 0.93] : [0.26, 0.26, 0.5, 0.84], y = [belt + 0.07, roof - 0.17, roof - 0.17, belt + 0.07]; for (const [grow, fill] of [[0.025, "#101214"], [0, "#2b343a"]]) { g.beginPath(); at.forEach((x, i) => g.lineTo(x * f.e * s + (i < 2 ? -grow : grow), y[i] + (i % 3 ? grow : -grow))); g.closePath(); g.fillStyle = fill; g.fill(); } };
