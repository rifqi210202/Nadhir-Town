import * as THREE from "three";
import { cars } from "./models.js";
import * as veloz from "./veloz.js";
import { panels as drawn } from "./panels.js";

/** Cars with hand-drawn panels instead of the generic nose, side and tail. */
const panels = { veloz, ...drawn };

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Monotone cubic through points sorted by x, so profiles never overshoot. */
function curve(pts) {
  const n = pts.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (x) => {
    if (x <= pts[0][0]) return pts[0][1];
    if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0; while (x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h;
    return pts[i][1] * (1 + 2 * t) * (1 - t) ** 2 + h * m[i] * t * (1 - t) ** 2 + pts[i + 1][1] * t * t * (3 - 2 * t) + h * m[i + 1] * t * t * (t - 1);
  };
}

/** Grid of section(x) polylines, closed at both ends. info(x) goes to the shader as (top, half width). */
function loft(xs, section, info, around = () => 0) {
  const pos = [], inf = [], idx = [], wrap = [];
  const add = (rows) => {
    const start = pos.length / 3, cols = rows[0].pts.length;
    for (const { x, pts, k } of rows) for (const [y, z] of pts) { pos.push(x, y, z); inf.push(...info(x)); wrap.push(around(x, k, z)); }
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < cols - 1; j++) {
      const a = start + i * cols + j, b = a + cols;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  };
  const rows = xs.map((x) => ({ x, pts: section(x) }));
  add(rows);
  for (const r of [rows[0], rows.at(-1)]) {               // caps have their own vertices, so the edge stays crisp
    const steps = [1, 0.5, 0].map((k) => ({ x: r.x, k, pts: r.pts.map(([y, z]) => [y, z * k]) }));
    add(r === rows[0] ? steps.reverse() : steps);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("info", new THREE.Float32BufferAttribute(inf, 2));
  g.setAttribute("wrap", new THREE.Float32BufferAttribute(wrap, 1));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** Extra stations close to both ends, where the shape rounds off. */
const stations = (a, b, r) => [...range(0, 1, 12).map((t) => a + r * (1 - Math.cos((t * Math.PI) / 2))), ...range(a + r, b - r, 260).slice(1, -1), ...range(0, 1, 12).map((t) => b - r + r * Math.sin((t * Math.PI) / 2))];
const endRound = (x, a, b, r) => { const d = Math.min(x - a, b - x); return d >= r ? 1 : Math.sqrt(Math.max(0, 1 - (1 - d / r) ** 2)); };

/** Half width of the body seen from above: rounded towards both ends. */
const plan = (c) => (x) => { const [a, b] = c.ends, e = endRound(x, a, b, c.round); return c.half * (0.87 + 0.13 * e) - 0.04 * smooth(0.6, 1, Math.abs((x - (a + b) / 2) / ((b - a) / 2))); };

/** The cabin stands inside the shoulders of the body. */
const cabinHalf = (c, half) => (x) => Math.min(c.cabin.half, half(x) * 0.95 - c.corner * 0.5);

/** Distance along the outline seen from above, starting at the middle of the nose. */
function outline(c) {
  const [a, b] = c.ends, half = plan(c), edge = half(b) - 0.05, n = 400, table = [edge];
  for (let i = 1; i <= n; i++) { const x0 = b - ((b - a) * (i - 1)) / n, x1 = b - ((b - a) * i) / n; table.push(table[i - 1] + Math.hypot(x1 - x0, half(x1) - half(x0))); }
  const at = (x) => { const f = clamp((b - x) / (b - a), 0, 1) * n, i = Math.min(n - 1, Math.floor(f)); return table[i] + (table[i + 1] - table[i]) * (f - i); };
  return { at, edge, length: table[n] + edge };
}

function bodyGeometry(c) {
  const o = outline(c), top = curve(c.top), half = plan(c), under = [c.cabin.roof[0][0] + 0.03, c.cabin.roof.at(-1)[0] - 0.03], [a, b] = c.ends, arch = c.wheelR + 0.042;
  const section = (x) => {
    const e = endRound(x, a, b, 0.12), T = top(x) - 0.08 * (1 - e), W = half(x) - 0.05 * (1 - e), r = c.corner;
    let low = c.sill + 0.04 * (1 - e);
    for (const w of c.wheels) { const d = Math.abs(x - w); if (d < arch) low = Math.max(low, c.wheelR + Math.sqrt(arch * arch - d * d)); }
    low = Math.min(low, T - r - 0.02);
    const wing = c.flare * Math.max(...c.wheels.map((w) => Math.exp(-(((x - w) / 0.4) ** 4))));
    const side = (y) => { const t = (y - c.sill) / (T - r - c.sill); return W * (1 - 0.06 * (1 - t) ** 2 - 0.05 * smooth(0.6, 1, t)) + wing * (1 - smooth(0.55, 1, t)) * e; };
    const pts = [];
    for (const y0 of range(c.sill, T - r, 34)) { const y = Math.max(y0, low); pts.push([y, side(y)]); }
    const zs = side(T - r);
    for (const t of range(0, Math.PI / 2, 10).slice(1)) pts.push([T - r + r * Math.sin(t), zs - r + r * Math.cos(t)]);
    const zi = zs - r, inBed = c.bed && x > c.bed[0] && x < c.bed[1];
    for (const k of range(0, 1, 30).slice(1)) {
      const z = zi * (1 - k); let y = T + c.crown * (1 - (1 - k) ** 2);
      if (x > under[0] && x < under[1] && z < cabinHalf(c, half)(x) - 0.1) y = Math.min(y, c.cabin.belt - 0.08); // hidden by the cabin
      if (inBed && z < zi - 0.02) y = c.sill + 0.36;
      pts.push([y, z]);
    }
    return [...pts, ...pts.slice(0, -1).reverse().map(([y, z]) => [y, -z])];
  };
  return loft(c.bed ? [...stations(a, b, 0.14), ...c.bed.flatMap((v) => [v - 0.001, v + 0.001])].sort((p, q) => p - q) : stations(a, b, 0.14), section, (x) => [top(x), half(x)], (x, k, z) => {
    if (k === undefined) return o.at(x);
    const u = o.edge * k * Math.min(1, Math.abs(z) / Math.max(1e-6, k * o.edge * 0.93)); return x > 0 ? u : o.length - u;
  });
}

function cabinGeometry(c) {
  const k = c.cabin, half = plan(c), deck = curve(c.top), ends = k.roof.map(([x, y], i) => [x, i === 0 || i === k.roof.length - 1 ? deck(x) + 0.012 : y]), top = curve(ends), a = k.roof[0][0], b = k.roof.at(-1)[0], peak = Math.max(...k.roof.map((p) => p[1]));
  const widthAt = (y, x) => cabinHalf(c, half)(x) * (1 - (1 - k.tumble) * clamp((y - k.belt) / (peak - k.belt), 0, 1));
  const section = (x) => {
    const T = Math.max(top(x), k.belt + 0.002), low = k.belt - 0.2, r = Math.min(0.09, (T - k.belt) * 0.5 + 0.004), pts = [];
    for (const y of range(low, T - r, 20)) pts.push([y, widthAt(y, x)]);
    const zs = widthAt(T - r, x);
    for (const t of range(0, Math.PI / 2, 10).slice(1)) pts.push([T - r + r * Math.sin(t), zs - r + r * Math.cos(t)]);
    for (const q of range(0, 1, 14).slice(1)) pts.push([T + c.crown * (1 - (1 - q) ** 2), (zs - r) * (1 - q)]);
    return [...pts, ...pts.slice(0, -1).reverse().map(([y, z]) => [y, -z])];
  };
  return loft(range(a, b, 220), section, (x) => [top(x), widthAt(top(x), x)]);
}

const vertex = `attribute vec2 info; attribute float wrap; varying vec3 p, n, o; varying vec2 vInfo; varying float u;
void main(){ p = position; u = wrap; o = normal; vInfo = info; n = normalize(mat3(modelMatrix) * normal); vec4 q = modelMatrix * vec4(position, 1.); gl_Position = projectionMatrix * viewMatrix * q; }`;

// layer 0 = paint in greys, to be tinted. layer 1 = everything else plus highlights.
// layer 2 = only the rims in a shop design. Everything else is erased, so the body still hides what it should.
// layer 3 = the same for tires, layer 4 for lamps, layer 6 for window glass. ghost erases one mesh the same way in any layer.
const common = `// n is the normal in the world, for light. o is the normal on the car itself, for deciding what is side, nose or tail.
precision highp float; varying vec3 p, n, o; varying vec2 vInfo; varying float u;
uniform sampler2D ink, shade; uniform vec4 frame; uniform float drawn;  // hand-drawn panels; frame is x, y, width, height
uniform int layer; uniform float ghost; uniform vec3 eye;
float box(vec2 q, vec2 c, vec2 h, float r){ vec2 d = abs(q - c) - h + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
float aa(float d){ float f = fwidth(d) + 1e-5; return 1. - smoothstep(-f * .5, f * .5, d); }
float light(vec3 N){ return .5 + .44 * max(dot(N, normalize(vec3(-.15, 1., .1))), 0.) + .3 * max(dot(N, normalize(vec3(.35, .25, .9))), 0.); }
vec3 N(){ vec3 m = normalize(n); return gl_FrontFacing ? m : -m; }
float gloss(vec3 N){ vec3 r = reflect(-eye, N); float sun = pow(max(dot(r, normalize(vec3(-.25, .85, .45))), 0.), 38.); float sky = smoothstep(.5, .62, r.y) * (1. - smoothstep(.72, .95, r.y)); return clamp(sun * .75 + sky * .2, 0., .85); }
void emit(vec3 col, float solid, float shade, float shine){
  if (layer >= 2 || ghost > .5) { gl_FragColor = vec4(0.); return; }
  if (layer == 0) gl_FragColor = vec4(vec3(min(shade, 1.)), 1.);
  else { float a = max(solid, shine); gl_FragColor = vec4(mix(vec3(1.), col, a > 0. ? solid / a : 0.), a); }
}`;

const bodyFragment = common + `
uniform sampler2D lamps; uniform vec3 tint;
uniform vec2 ends, wheels, doors, bed; uniform float sill, wheelR, halfW, lamp, stripe, belt, grille, tail, twoTone;
void paintOver(inout vec3 c, inout float s, vec3 k, float a){ c = mix(c, k, a); s = max(s, a); }
void main(){
  vec3 m = N(), b = normalize(o); float L = light(m); vec3 c = vec3(0.); float s = 0.;
  if (!gl_FrontFacing) { emit(vec3(.05, .055, .06), 1., .1, 0.); return; }
  float side = smoothstep(.55, .75, abs(b.z)), az = abs(p.z), y = p.y, T = vInfo.x;
  float front = step(ends.y - .2, p.x), rear = step(p.x, ends.x + .2);
  float dark = 0., lit = 0., brake = 0., hot = 0.;
  if (drawn > .5) {
    vec2 at = (vec2(u, y) - frame.xy) / frame.zw; float on = 1. - smoothstep(.72, .9, b.y);
    vec4 k = texture2D(ink, at) * on; c = k.rgb * (L * .45 + .6) / max(k.a, 1e-3); s = k.a;
    L *= mix(1., texture2D(shade, at).r * 2., on);
    vec4 e = texture2D(lamps, at); lit = e.r * on; brake = e.g * on; hot = e.b;
  } else {
  // panel gaps, handles, sill
  float seam = min(abs(p.x - doors.x), abs(p.x - doors.y));
  dark = max(dark, aa(seam - .008) * side * step(sill + .1, y) * step(y, T - .06));
  dark = max(dark, aa(abs(y - sill - .1) - .007) * side * step(doors.x, p.x) * step(p.x, doors.y));
  paintOver(c, s, vec3(.12, .13, .14), dark * .8);
  paintOver(c, s, vec3(.14, .15, .16) * (L + .3), aa(y - sill - .065));
  paintOver(c, s, vec3(.86, .88, .9) * (L + .2), aa(box(vec2(p.x, y), vec2(doors.x + .13, T - .17), vec2(.065, .014), .012)) * side);
  for (int i = 0; i < 2; i++) { float d = length(vec2(p.x - (i == 0 ? wheels.x : wheels.y), y - wheelR)); paintOver(c, s, vec3(.1, .105, .11) * (L + .3), aa(d - wheelR - .085) * side); }
  // hood shut line and stripes
  float up = smoothstep(.6, .8, m.y);
  if (stripe > .5) paintOver(c, s, vec3(.96, .95, .92) * min(L + .12, 1.), aa(abs(az - .2) - .085) * step(sill + .3, y));
  bool inBed = bed.x < bed.y && p.x > bed.x - .02 && p.x < bed.y + .02 && y > sill + .3 && y < T - .02 && az < vInfo.y - .125;
  if (inBed) { float rib = smoothstep(.3, .5, abs(fract(p.z * 9.) - .5)); paintOver(c, s, vec3(.2, .21, .22) * (L * (.75 + .35 * rib)), 1.); }
  if (twoTone > .5) paintOver(c, s, vec3(.12, .125, .13) * (L + .35), aa(y - (sill + (T - sill) * .5)) * step(.3, abs(b.z) + abs(b.x)));
  // nose. lamp: 0 round, 1 square, 2 wide. grille: 0 none, 1 bars, 2 oval, 3 deep, 4 intake
  vec2 f = vec2(az, y); float top = T; vec3 chrome = vec3(.86, .88, .9) * (L + .22);
  if (front > .5 && b.x > .15) {
    float ly = top - .25; vec2 lc = vec2(halfW * .7, ly), gh = vec2(halfW * .5, .1);
    if (grille > .5 && grille < 1.5) { gh = vec2(halfW * .52, .085); }
    if (grille > 1.5 && grille < 2.5) { ly -= .03; gh = vec2(halfW * .42, .12); }
    if (grille > 2.5 && grille < 3.5) gh = vec2(halfW * .56, .125);
    if (grille > .5 && grille < 3.5) {
      float g = box(f, vec2(0., ly), gh, grille > 1.5 && grille < 2.5 ? .11 : .035);
      paintOver(c, s, chrome, aa(g - .022)); paintOver(c, s, vec3(.08, .085, .095), aa(g));
      float bars = grille > 2.5 ? min(abs(y - ly) - .008, 1.) : abs(fract((y - ly) * 20.) - .5) / 20. - .009;
      paintOver(c, s, chrome * .85, aa(max(bars, g + .015)));
    }
    if (grille > 3.5) {
      paintOver(c, s, vec3(.08, .085, .095), aa(box(f, vec2(0., ly), vec2(halfW * .36, .035), .02)));
      paintOver(c, s, vec3(.08, .085, .095), aa(box(f, vec2(0., sill + .15), vec2(halfW * .66, .075), .04)));
      paintOver(c, s, vec3(.3, .32, .34), aa(abs(fract((y - sill) * 22.) - .5) / 22. - .006) * aa(box(f, vec2(0., sill + .15), vec2(halfW * .4, .065), .03)));
    }
    float d = lamp < .5 ? length(f - lc) - .125 : box(f, lc, lamp < 1.5 ? vec2(.125, .09) : vec2(.18, .075), .04);
    paintOver(c, s, lamp < 1.5 ? chrome : vec3(.16, .17, .19), aa(d - .026));
    paintOver(c, s, mix(vec3(.6, .67, .73), vec3(.97, .98, .97), smoothstep(-.1, .05, y - ly)), aa(d));
    lit = aa(d); hot = smoothstep(.1, .02, length(f - lc));
    paintOver(c, s, vec3(1.), aa(length((f - lc - vec2(-.035, .035)) * vec2(1., 1.2)) - .026));
    if (lamp > 1.5 && lamp < 2.5) { paintOver(c, s, vec3(.34, .37, .4), aa(d)); for (int i = 0; i < 2; i++) { float e = length(f - lc - vec2(i == 0 ? -.075 : .055, 0.)); paintOver(c, s, vec3(.8, .84, .88), aa(e - .056) * aa(d)); paintOver(c, s, vec3(1., .99, .94), aa(e - .034) * aa(d)); } }
    if (grille < 3.5) paintOver(c, s, twoTone > .5 ? vec3(.17, .175, .18) * (L + .3) : chrome, aa(box(f, vec2(0., sill + .15), vec2(1., .06), .03)));
    paintOver(c, s, vec3(1., .62, .16), (lamp > .5 && lamp < 1.5 ? 1. : 0.) * aa(box(f, vec2(halfW * .72, sill + .15), vec2(.08, .028), .012)));
    paintOver(c, s, vec3(.96, .96, .92), aa(box(f, vec2(0., sill + .15), vec2(.17, .05), .014)));
  }
  // tail: 0 round, 1 square, 2 bar, 3 quad round, 4 triple upright
  if (rear > .5 && b.x < -.15 && !inBed) {
    float ly = top - .24; vec2 lc = vec2(halfW * .72, ly); float d;
    if (tail < .5) d = box(f, lc, vec2(.075, .115), .07);
    else if (tail < 1.5) d = box(f, lc, vec2(.085, .12), .025);
    else if (tail < 2.5) d = box(f, vec2(halfW * .62, ly), vec2(.2, .07), .025);
    else if (tail < 3.5) d = min(length(f - vec2(halfW * .76, ly)) - .095, length(f - vec2(halfW * .45, ly)) - .08);
    else d = max(box(f, vec2(halfW * .66, ly), vec2(.165, .1), .02), .018 - abs(fract((az - halfW * .66 + .165) / .11) - .0) * .11);
    paintOver(c, s, tail > 1.5 && tail < 2.5 ? vec3(.1) : chrome * (tail > 2.5 && tail < 3.5 ? .2 : 1.), aa(d - .02));
    paintOver(c, s, mix(vec3(.74, .06, .06), vec3(1., .4, .32), smoothstep(-.04, .07, y - ly)), aa(d)); brake = aa(d);
    if (tail > 2.5 && tail < 3.5) paintOver(c, s, vec3(1., .72, .62), aa(min(length(f - vec2(halfW * .76, ly)) - .035, length(f - vec2(halfW * .45, ly)) - .03)));
    if (grille < 3.5) paintOver(c, s, twoTone > .5 ? vec3(.17, .175, .18) * (L + .3) : chrome, aa(box(f, vec2(0., sill + .15), vec2(1., .06), .03)));
    paintOver(c, s, vec3(.96, .96, .92), aa(box(f, vec2(0., sill + .32), vec2(.17, .055), .014)));
  }
  }
  if (layer == 4) { gl_FragColor = vec4(mix(mix(tint, vec3(1.), hot * .75), vec3(1., .2, .16), step(lit, brake)), max(lit, brake)); return; }
  float shadeLow = mix(.66, 1., smoothstep(sill, sill + .5, y) * (1. - drawn * .35) + drawn * .35) * (1. + .1 * side * smoothstep(.12, .0, abs(y - T + .2)));
  for (int i = 0; i < 2; i++) shadeLow *= 1. - .3 * side * smoothstep(.14, 0., length(vec2(p.x - (i == 0 ? wheels.x : wheels.y), y - wheelR)) - wheelR - .04);
  emit(c, s, L * shadeLow, gloss(m) * (1. - s * .6));
}`;

const cabinFragment = common + `
uniform vec2 glass, low; uniform vec4 pillars; uniform float belt, whiteRoof;
void main(){
  vec3 m = N(); float L = light(m), T = vInfo.x, W = vInfo.y, az = abs(p.z);
  float side = step(.62, abs(normalize(o).z)), g = 0.;
  float s1 = max(max(p.y - (T - .075), belt + .045 - p.y), 0.) ;
  float d = max(p.y - (T - .085), belt + .04 - p.y);
  float gap = min(min(abs(p.x - pillars.x), abs(p.x - pillars.y)), min(abs(p.x - pillars.z), abs(p.x - pillars.w)));
  if (side > .5) g = aa(max(d, .032 - gap));
  else {                                                    // windscreen and rear window, apart, so no seam shows between them
    float across = az - (W - .085), lift = mix(.1, .055, drawn);
    g = max(aa(max(max(glass.y + .05 - p.x, across), low.y + lift - p.y)), aa(max(max(p.x - glass.x + .05, across), low.x + lift - p.y)));
  }
  vec3 r = reflect(-eye, m);
  vec3 col = mix(vec3(.075, .095, .115), vec3(.3, .37, .42), smoothstep(-.1, .95, r.y));
  float streak = smoothstep(.06, .05, abs(fract((p.x + p.y * .9 - p.z * .35) * .9) - .5) - .07);
  col = mix(col, vec3(.78, .87, .92), streak * .13);
  float trim = side > .5 ? aa(max(d - .018, .014 - gap)) : 0.;
  col = mix(vec3(.1, .11, .12), col, g);
  float roof = whiteRoof * aa(max(T - .07 - p.y, max(glass.x - .1 - p.x, p.x - glass.y - .08))) * (1. - g);
  col = mix(col, vec3(.97, .96, .92) * min(L + .02, 1.), roof);
  float solid = max(max(g, trim), roof);
  if (drawn > .5 && side > .5) { vec4 k = texture2D(ink, (p.xy - frame.xy) / frame.zw); col = k.rgb / max(k.a, 1e-3); solid = k.a; }
  if (layer == 6) {                                         // window film: middle grey keeps the color of the film, brighter is a reflection
    if (drawn > .5 && side > .5) { float l = dot(col, vec3(.3, .59, .11)); g = solid * smoothstep(.08, .095, l) * (1. - smoothstep(.4, .45, l)); }
    float shine = smoothstep(-.1, .95, r.y); gl_FragColor = vec4(vec3(.4 + .12 * shine + (side > .5 ? .13 : .07) * streak), g); return; }
  emit(col, solid, L, gloss(m) * (1. - solid));
}`;

const wheelFragment = common + `
uniform float R, style, outer; uniform int kit; uniform sampler2D letters;
float spokes(float a, float n){ return abs(fract(a / 6.28318 * n) - .5) * 6.28318 / n; }     // angle to the nearest spoke
/** The shop designs. r is 0 in the middle and 1 at the edge, L is the light. */
vec3 design(float r, float a, float L){
  float d = r * R * .84; vec3 back = vec3(.1, .105, .115), silver = vec3(.8, .82, .85) * (L + .28), c = back;
  if (kit == 1) {                                                        // five broad white spokes
    vec3 w = vec3(.95) * (L + .3); float s = spokes(a + .31, 5.) * d;
    c = mix(c, w * .72, aa(s - .062 + .016 * r)); c = mix(c, w, aa(s - .044 + .016 * r)); c = mix(c, w, aa(.88 - r)); c = mix(c, w * .8, aa(abs(r - .88) - .012)); c = mix(c, w, aa(r - .27)); c = mix(c, vec3(.85, .16, .12), aa(r - .13));
  } else if (kit == 2) {                                                 // gold mesh inside a polished lip
    vec3 g = vec3(.93, .69, .2) * (L + .3); float s = min(spokes(a + r * .75, 12.), spokes(a - r * .75, 12.)) * d;
    c = mix(c, g * .7, aa(s - .015)); c = mix(c, g, aa(s - .009)); c = mix(c, g, aa(r - .26)); c = mix(c, silver, aa(r - .12)); c = mix(c, silver * 1.1, aa(.8 - r)); c = mix(c, silver * .6, aa(abs(r - .8) - .012));
  } else if (kit == 3) {                                                 // turbine blades
    float s = fract((a + r * 1.5) / 6.28318 * 11.); c = mix(back, silver * (.62 + .5 * s), smoothstep(.0, .1, s - .3)); c = mix(c, silver, aa(.9 - r)); c = mix(c, silver * .9, aa(r - .24)); c = mix(c, vec3(.12, .37, .72), aa(r - .14));
  } else if (kit == 4) {                                                 // deep chrome dish with round holes
    vec3 ch = vec3(.88, .9, .93) * (.45 + .75 * pow(abs(sin(a * 1. + .9)), 1.5)); c = ch * (L + .15); c = mix(c, vec3(.35, .37, .4), aa(abs(r - .62) - .016));
    vec3 g = vec3(.36, .38, .41) * (L + .35); c = mix(c, g, aa(r - .6)); float q = mod(a, 1.0472) - .5236; vec2 h = r * vec2(cos(q), sin(q)); c = mix(c, back * .7, aa(length(h - vec2(.4, 0.)) - .115)); c = mix(c, silver, aa(r - .16));
  } else if (kit == 5) {                                                 // black split spokes, red lip
    vec3 k = vec3(.27, .28, .3) * (L + .35); float t = abs(mod(a + .31, 1.25664) - .62832), gap = .06 + .3 * smoothstep(.3, 1., r); c = back * .45;
    c = mix(c, k, aa((abs(t - gap) * d) - .021)); c = mix(c, k, aa(r - .3)); c = mix(c, vec3(.62, .64, .67), aa(r - .12)); c = mix(c, vec3(.9, .13, .1) * (L + .25), aa(.9 - r));
  } else {                                                               // thin crossed wires, big hub
    float s = min(spokes(a + .55 * (1. - r), 20.), spokes(a - .55 * (1. - r), 20.)) * d; c = mix(c, silver * 1.05, aa(s - .0065)); c = mix(c, silver * 1.12, aa(.86 - r)); c = mix(c, silver * .55, aa(abs(r - .86) - .012)); c = mix(c, silver * 1.1, aa(r - .25)); c = mix(c, silver * .6, aa(abs(r - .15) - .015));
  }
  return min(c, 1.);
}
/** The tire designs. w is 0 in the middle of the wheel and 1 at the ground, across is the way over the tread. */
vec4 tireDesign(float w, float a, float L, float face, float across){
  vec3 rubber = vec3(.105, .11, .115) * (L + .5), white = vec3(.96, .95, .91) * (L + .32), c = rubber; float on = face * aa(.84 - w);
  if (kit == 1) c = mix(c, white, aa(abs(w - .9) - .046));                                   // whitewall
  else if (kit == 2) c = mix(c, vec3(.93, .14, .1) * (L + .4), aa(abs(w - .9) - .034));      // red stripe
  else if (kit == 3) { float k = texture2D(letters, vec2(fract((p.z > 0. ? -a : a) / 6.28318), (w - .85) / .115)).r; c = mix(c, white, k * step(.85, w) * step(w, .965)); }
  else if (kit == 4) {                                                                         // mud tires: big blocks over the shoulder
    float t = fract(a / 6.28318 * 18.), block = aa(abs(t - .5) - .31); c = mix(vec3(.035), vec3(.3, .275, .24) * (L + .45), face > .5 ? block * aa(.925 - w) : 0.);
    if (face > .5) c = mix(c, rubber * 1.25, aa(w - .915));
    else { float row = abs(across) > .52 ? 0. : .5, s = fract(a / 6.28318 * 18. + row); c = mix(vec3(.03), vec3(.3, .275, .24) * (L + .45), aa(abs(s - .5) - .31) * aa(.05 - abs(abs(across) - .52))); }
    on = max(on, 1. - face);
  } else if (kit == 5) { c = mix(c, vec3(1., .79, .05) * (L + .35), aa(abs(w - .883) - .03)); c = mix(c, vec3(1., .79, .05) * (L + .35), aa(abs(w - .95) - .012)); }   // racing slick
  else c = mix(c, vec3(.45, 1., .96), aa(abs(w - .9) - .04));                                  // ring of light
  return vec4(min(c, 1.), on);
}
void main(){
  vec3 m = N(); float L = light(m); vec2 q = p.xy; float d = length(q), a = atan(q.y, q.x), face = step(.5, abs(normalize(o).z)), seen = step(0., p.z * outer);   // shop designs stay off the inner side
  vec3 c = vec3(.105, .11, .115) * (L + .5);
  c = mix(c, vec3(.17), aa(abs(d - R * .92) - .006) * face);
  float rim = R * .84; vec3 metal = vec3(.8, .82, .84) * (L + .28);
  float n = style < .5 ? 0. : style < 1.5 ? 8. : style < 2.5 ? 5. : 10.;
  vec3 k = vec3(.13);
  if (n < 1.) k = mix(metal, metal * .62, aa(abs(d - rim * .62) - .012));
  else { float sp = abs(fract(a / 6.28318 * n) - .5) * 6.28318 / n * d; k = mix(k, metal, aa(sp - (n < 6. ? .046 : style > 3.5 ? .012 + .02 * smoothstep(R * .2, R * .75, d) : .02))); }
  k = mix(k, style > 3.5 ? vec3(.12) : metal * 1.08, aa(rim * (style > 3.5 ? .93 : .9) - d)); k = mix(k, metal, aa(d - rim * .22)); k = mix(k, vec3(.3), aa(abs(d - rim * .22) - .005));
  c = mix(c, k, aa(d - rim) * face);
  if (layer == 2) { gl_FragColor = vec4(design(d / rim, a, L), aa(d - rim) * face * seen); return; }
  if (layer == 3) { gl_FragColor = tireDesign(d / R, a, L, face, p.z / .17); gl_FragColor.a *= max(seen, 1. - face); return; }
  emit(min(c, 1.), 1., .2, 0.);
}`;

const eye = new THREE.Vector3(), layer = { value: 0 }, kit = { value: 1 }, ghost = { value: 0 }, tint = { value: new THREE.Color(1, 1, 1) };
const mat = (fragmentShader, u, shared = {}) => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader, side: THREE.DoubleSide, uniforms: { layer, kit, ghost, tint, lamps: { value: null }, eye: { value: eye }, drawn: { value: 0 }, ink: { value: null }, shade: { value: null }, frame: { value: new THREE.Vector4(0, 0, 1, 1) }, ...Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v?.isTexture || v?.isVector4 ? v : Array.isArray(v) ? (v.length === 4 ? new THREE.Vector4(...v) : new THREE.Vector2(...v)) : v }])), ...shared } });

/** A canvas measured in car units with y up. */
function sheet(x, y, w, h, fill) {
  const S = 1000, cv = document.createElement("canvas"); cv.width = w * S; cv.height = h * S;
  const g = cv.getContext("2d"); if (fill) { g.fillStyle = fill; g.fillRect(0, 0, cv.width, cv.height); }
  g.setTransform(S, 0, 0, -S, -x * S, (y + h) * S);
  return { g, frame: new THREE.Vector4(x, y, w, h), texture: () => { const t = new THREE.CanvasTexture(cv); t.premultiplyAlpha = !fill; t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; return t; } };
}
function drawnPanels(c) {
  if (!c.panels) return { body: {}, cabin: {} };
  const o = outline(c), art = panels[c.panels], ink = sheet(0, 0, o.length, 1.4), shade = sheet(0, 0, o.length, 1.4, "#808080"), lamps = sheet(0, 0, o.length, 1.4, "#000"), [a, b] = [c.cabin.roof[0][0], c.cabin.roof.at(-1)[0]], cab = sheet(a, 0.9, b - a, 0.9);
  const place = { ...o, wheels: c.wheels, wheelR: c.wheelR }, deck = curve(c.top);
  if (art.draw) art.draw({ ...place, ink: ink.g, shade: shade.g, lamps: lamps.g, noseTop: deck(c.ends[1]), tailTop: deck(c.ends[0]) }); else { art.drawBody(ink.g, shade.g, place); art.drawLamps(lamps.g, o); }
  art.drawCabin?.(cab.g, c.scaleX, { belt: c.cabin.belt, roof: Math.max(...c.cabin.roof.map((q) => q[1])) });
  return { body: { drawn: 1, ink: ink.texture(), shade: shade.texture(), lamps: lamps.texture(), frame: ink.frame }, cabin: art.drawCabin ? { drawn: 1, ink: cab.texture(), frame: cab.frame } : {} };
}

/** A rounded box: softer than a cube, squarer than an egg. */
const mirrorShape = (() => {
  const g = new THREE.SphereGeometry(1, 40, 28), q = g.attributes.position, soft = (v) => Math.sign(v) * Math.abs(v) ** 0.62;
  for (let i = 0; i < q.count; i++) { const z = soft(q.getZ(i)); q.setXYZ(i, soft(q.getX(i)) * 0.05, soft(q.getY(i)) * 0.055 * (1 - 0.12 * z), z * 0.085); }
  g.computeVertexNormals(); return g;
})();

/** White lettering for the sidewall, our own word, twice round the tire. */
const letters = (() => { const cv = document.createElement("canvas"); cv.width = 2048; cv.height = 110; const g = cv.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 2048, 110); g.fillStyle = "#fff"; g.font = "900 128px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; for (const x of [512, 1536]) g.fillText("GEMBUL", x, 60, 620); return new THREE.CanvasTexture(cv); })();

const kitGhost = { ghost: { value: 0 } };
const painted = (dim = 1) => mat(common + `void main(){ vec3 m = N(); emit(vec3(0.), 0., light(m) * ${dim.toFixed(2)}, gloss(m)); }`, {}, kitGhost);
const colored = (r, g, b, shine = 0.5) => mat(common + `void main(){ vec3 m = N(); emit(min(vec3(${[r, g, b].map((v) => v.toFixed(3))}) * (light(m) + .3) + gloss(m) * ${shine.toFixed(2)}, 1.), 1., .2, 0.); }`, {}, kitGhost);
/** A shape cut from a plate: points in x and z for a flat one, x and y for an upright one. */
const cut = (pts, depth, bevel, flat) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 }); g.translate(0, 0, bevel); if (flat) g.rotateX(-Math.PI / 2); return g; };
const place = (geometry, material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); return m; };
const tube = (pts, r, material, closed = false) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed, "catmullrom", 0.12), 80, r, 12, closed), material);
const softBox = (x, y, z, r = 0.02) => cut([[-x / 2 + r, -y / 2 + r], [x / 2 - r, -y / 2 + r], [x / 2 - r, y / 2 - r], [-x / 2 + r, y / 2 - r]], z, r).translate(0, 0, -z / 2);

/** Body kits. They only ever add to a car, so each one is an overlay that is hidden correctly by the car itself. */
function bodyKits(c) {
  const [a, b] = c.ends, [back, front] = c.wheels, half = plan(c), k = c.cabin, deck = curve(c.top), roof = curve(k.roof), gap = c.wheelR + 0.075, black = colored(0.1, 0.105, 0.115, 0.35), peak = Math.max(...k.roof.map((q) => q[1]));
  /** The outline of the car from above between two stations, a little wider than the car. */
  const around = (x0, x1, off) => { const xs = range(x0, x1, 40), nose = x1 >= b - 0.01 ? off : 0, tail = x0 <= a + 0.01 ? off : 0, end = (x) => x + (x === x1 ? nose : x === x0 ? -tail : 0); return [...xs.map((x) => [end(x), half(x) + off]), ...xs.slice().reverse().map((x) => [end(x), -half(x) - off])]; };
  const low = (g, off, paint = true) => { for (const [x0, x1] of [[front + gap, b], [back + gap, front - gap], [a, back - gap]]) if (x1 - x0 > 0.05) { if (paint) g.add(place(cut(around(x0, x1, off - 0.025), 0.13, 0.022, true), painted(0.86), 0, 0.11)); else g.add(place(cut(around(x0, x1, -0.012), 0.13, 0.01, true), black, 0, 0.08)); g.add(place(cut(around(x0, x1, off - 0.005), 0.045, 0.012, true), black, 0, 0.075)); } };
  const scoop = (g) => { const from = k.roof.at(-1)[0], len = clamp((b - from) * 0.55, 0.2, 0.36), x = from + (b - from) * 0.48, y = deck(x) + c.crown;
    g.add(place(cut([[-len / 2, -0.06], [len / 2 - 0.03, -0.06], [len / 2 - 0.02, 0.075], [len / 2 - 0.1, 0.1], [-len / 2, 0.01]], 0.4, 0.022), painted(1), x, y, -0.2)); g.add(place(softBox(0.03, 0.062, 0.31, 0.012), colored(0.03, 0.03, 0.035, 0), x + len / 2 - 0.012, y + 0.03)); };
  const wide = (g) => { for (const x of c.wheels) for (const s of [-1, 1]) {
    const r0 = c.wheelR + 0.068, r1 = c.wheelR + 0.112, arch = (r, from, to) => range(from, to, 40).map((t) => [r * Math.cos(t), r * Math.sin(t)]), z = c.half + c.flare;
    g.add(place(cut([...arch(r1, -0.38, Math.PI + 0.38), ...arch(r0, -0.38, Math.PI + 0.38).reverse()], 0.24, 0.04), painted(0.97), x, c.wheelR, s > 0 ? z - 0.19 : -z - 0.05));
    for (const t of [0.35, 0.95, 1.57, 2.19, 2.79]) g.add(place(new THREE.SphereGeometry(0.017, 14, 10), black, x + (r0 + r1) / 2 * Math.cos(t), c.wheelR + (r0 + r1) / 2 * Math.sin(t), s * (z + 0.05))); } };
  /** Hatchbacks carry the wing on the roof, the others on the tail. */
  const wing = (g) => { const top = k.roof.find((q) => q[1] > peak - 0.14)[0], hatch = top - a < 0.62 && !c.bed && !c.spoiler, x = hatch ? top - 0.06 : a + 0.17, foot = hatch ? roof(top + 0.08) : deck(x + 0.05), w = c.half * (hatch ? 1.5 : 1.84), y = foot + (c.spoiler ? 0.46 : hatch ? 0.2 : 0.38), blade = [[-0.15, 0.035], [-0.12, 0.05], [0.05, 0.022], [0.12, -0.012], [0.11, -0.03], [-0.02, -0.022]];
    g.add(place(cut(blade, w, 0.008), painted(1.04), x, y, -w / 2));
    for (const s of [-1, 1]) { g.add(place(softBox(0.32, 0.17, 0.03, 0.012), black, x, y, s * w / 2)); g.add(place(cut([[-0.05, y - foot], [0.05, y - foot - 0.03], [0.11, -0.06], [-0.01, -0.06]], 0.035, 0.008), black, x, foot, s * 0.36 - 0.017)); } };
  const make = (...f) => { const g = new THREE.Group(); f.forEach((h) => h(g)); return g; };
  return {
    lip: make((g) => low(g, 0.055)),
    scoop: make(scoop, (g) => low(g, 0.03, false)),
    rack: make((g) => {
      const x0 = k.glass[0] - 0.02, x1 = k.glass[1] - 0.04, z = k.half * k.tumble - 0.1, y = Math.max(roof(x0), roof(x1), peak - 0.02) + 0.1, dark = colored(0.13, 0.135, 0.145, 0.3);
      for (const h of [0, 0.075]) g.add(tube([[x0, y + h, -z], [x1, y + h, -z], [x1, y + h, z], [x0, y + h, z]], 0.015, dark, true));
      for (const x of range(x0, x1, 5)) g.add(tube([[x, y, -z], [x, y, z]], 0.012, dark));
      for (const x of [x0 + 0.07, x1 - 0.07]) for (const s of [-1, 1]) g.add(tube([[x, roof(x) - 0.03, s * z], [x, y + 0.075, s * z]], 0.014, dark));
      const len = x1 - x0; g.add(place(softBox(len * 0.44, 0.17, z * 0.95, 0.03), colored(0.6, 0.33, 0.15, 0.25), x0 + len * 0.27, y + 0.095, -z * 0.42)); for (const q of [-0.1, 0.1]) g.add(place(softBox(0.03, 0.18, z * 0.96, 0.008), colored(0.93, 0.8, 0.55, 0.2), x0 + len * (0.27 + q), y + 0.096, -z * 0.42));
      g.add(place(softBox(len * 0.36, 0.13, z * 0.8, 0.03), colored(0.1, 0.42, 0.72, 0.3), x0 + len * 0.25, y + 0.075, z * 0.5)); g.add(place(softBox(len * 0.24, 0.2, z * 0.42, 0.025), colored(0.86, 0.16, 0.1, 0.4), x0 + len * 0.74, y + 0.11, z * 0.45));
      const roll = tube([[0, 0, -z * 0.75], [0, 0, z * 0.05]], 0.075, colored(0.42, 0.52, 0.22, 0.2)); roll.position.set(x0 + len * 0.76, y + 0.085, 0); g.add(roll);
      const n = b + 0.075, w = c.half * 0.5, metal = colored(0.72, 0.75, 0.79, 0.6); for (const h of [0.3, 0.42]) g.add(tube([[n, h, -w], [n, h, w]], 0.02, metal)); g.add(tube([[n - 0.09, 0.2, -w], [n, 0.24, -w], [n, 0.5, -w * 0.94], [n, 0.55, -w * 0.8], [n, 0.55, w * 0.8], [n, 0.5, w * 0.94], [n, 0.24, w], [n - 0.09, 0.2, w]], 0.026, metal));
    }),
    wide: make(wide, (g) => low(g, 0.05)),
    gt: make(wing, (g) => low(g, 0.06, false)),
    race: make(wide, wing, scoop, (g) => low(g, 0.06)),
  };
}

/** What the lamps show in each design. pods adds four round lamps on the nose. The neon sets wear the LED lamps plus the glow on the ground, which gets its color in the browser. */
const lightKits = {
  retro: { tint: [1, 0.8, 0.12] }, led: { tint: [0.93, 0.98, 1] }, xenon: { tint: [0.35, 0.62, 1] }, rally: { tint: [1, 0.95, 0.8], pods: true },
};
function podLamps(c) {
  const g = new THREE.Group(), b = c.ends[1], y = curve(c.top)(b) + 0.03, body = mat(common + "void main(){ gl_FragColor = ghost > .5 ? vec4(0.) : vec4(vec3(.13, .135, .145) * (light(N()) + .4), 1.); }", {});
  const lens = mat(common + "void main(){ float d = length(p.xy); gl_FragColor = vec4(mix(vec3(1., .86, .42), vec3(1., 1., .93), smoothstep(.09, .02, d)), 1.); }", {});
  g.add(tube([[b - 0.01, y - 0.08, -c.half * 0.66], [b - 0.01, y - 0.08, c.half * 0.66]], 0.024, body));
  for (const z of [-0.6, -0.2, 0.2, 0.6]) { const shell = new THREE.CylinderGeometry(0.105, 0.075, 0.1, 40).rotateZ(-Math.PI / 2); g.add(place(shell, body, b, y, z * c.half)); const glass = new THREE.Mesh(new THREE.CircleGeometry(0.088, 40), lens); glass.rotation.y = Math.PI / 2; glass.position.set(b + 0.052, y, z * c.half); g.add(glass); }
  return g;
}
function neonGround(c) {
  const [a, b] = c.ends, m = new THREE.ShaderMaterial({ blending: THREE.NoBlending, depthWrite: false, uniforms: { h: { value: new THREE.Vector2((b - a) / 2 - 0.1, c.half - 0.05) }, },
    vertexShader: "varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 q; uniform vec2 h; void main(){ vec2 d = abs(q) - h + .3; float s = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .3, f = 1. - clamp((s + .05) / .43, 0., 1.); gl_FragColor = vec4(vec3(1.), f * (1.6 - .6 * f) * .92); }" });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(b - a + 1.4, c.half * 2 + 1.4), m); mesh.position.set((a + b) / 2, 0.003, 0); mesh.renderOrder = 1; return mesh;
}

function build(c) {
  const art = drawnPanels(c);
  const g = new THREE.Group(), k = c.cabin, xs = k.roof.map((q) => q[0]);
  const P = [...k.pillars, 9, 9, 9, 9].slice(0, 4);
  const body = { ends: c.ends, wheels: c.wheels, doors: [k.pillars.at(-1) ?? k.glass[0] + 0.02, Math.min(k.glass[1] + 0.34, c.wheels[1] - c.wheelR - 0.12)], bed: c.bed ?? [1, -1], sill: c.sill, wheelR: c.wheelR, halfW: c.half, lamp: { round: 0, square: 1, wide: 2 }[c.lamp], grille: { none: 0, bars: 1, oval: 2, deep: 3, intake: 4 }[c.grille], tail: { round: 0, square: 1, bar: 2, quad: 3, triple: 4 }[c.tail], twoTone: c.twoTone, stripe: c.stripe, belt: k.belt, ...art.body };
  g.add(new THREE.Mesh(bodyGeometry(c), mat(bodyFragment, body)));
  const cab = mat(cabinFragment, { glass: k.glass, low: [curve(c.top)(xs[0]), curve(c.top)(xs.at(-1))], pillars: P, belt: k.belt, whiteRoof: c.whiteRoof, ...art.cabin });
  g.add(new THREE.Mesh(cabinGeometry(c), cab));
  const plain = mat(common + "void main(){ vec3 m = N(); emit(vec3(0.), 0., light(m), gloss(m)); }", {});
  const inside = new THREE.Mesh(new THREE.BoxGeometry(c.ends[1] - c.ends[0] - 0.3, c.bed ? 0.28 : 0.5, (c.half - c.tire - 0.02) * 2), mat(common + "void main(){ emit(vec3(.05, .055, .06), 1., .1, 0.); }", {}));
  inside.position.y = c.sill + (c.bed ? 0.17 : 0.28); g.add(inside); const chassis = [inside];          // blocks the view through the wheel arches
  if (c.spoiler === 2) {                                   // one hoop across the whole tail, growing out of the flanks
    const x = c.ends[0] + 0.15, foot = curve(c.top)(x) - 0.1, w = c.half * 0.93, up = 0.3;
    g.add(place(cut([[-0.16, 0.03], [-0.13, 0.05], [0.09, 0.016], [0.14, -0.012], [0.12, -0.024], [-0.04, -0.018]], w * 2, 0.012), plain, x, foot + up, -w));
    for (const s of [-1, 1]) g.add(place(cut([[-0.15, up + 0.03], [0.11, up - 0.005], [0.36, 0.03], [0.36, -0.02], [-0.13, -0.02]], 0.05, 0.016), plain, x, foot, s * (w - 0.03) - 0.025));
  } else if (c.spoiler) { const deck = curve(c.top)(c.ends[0] + 0.2);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.045, c.half * 1.5), plain); wing.position.set(c.ends[0] + 0.17, deck + 0.22, 0); wing.rotation.z = -0.12; g.add(wing);
    for (const z of [-0.45, 0.45]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.04), plain); post.position.set(c.ends[0] + 0.2, deck + 0.1, z); g.add(post); }
    for (const z of [-1, 1]) { const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.02), plain); plate.position.set(c.ends[0] + 0.17, deck + 0.22, z * c.half * 0.75); g.add(plate); }
  }
  if (c.rails) {
    const dark = mat(common + "void main(){ emit(vec3(.2, .21, .22) * (light(N()) + .4), 1., .2, 0.); }", {}), roof = curve(k.roof), from = k.glass[0] + 0.12, to = k.glass[1] - 0.02;
    for (const s of [-1, 1]) {
      const path = new THREE.CatmullRomCurve3(range(0, 1, 12).map((t) => { const x = from + (to - from) * t; return new THREE.Vector3(x, roof(x) + 0.03 * Math.min(1, 6 * Math.min(t, 1 - t)), s * (k.half * k.tumble - 0.1)); }));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 40, 0.016, 10), dark));
    }
  }
  for (const s of [-1, 1]) { const mirror = new THREE.Mesh(mirrorShape, plain); mirror.position.set(k.glass[1] + 0.2, k.belt + 0.1, s * (cabinHalf(c, plan(c))(k.glass[1] + 0.2) + 0.08)); g.add(mirror);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.1), mat(common + "void main(){ emit(vec3(.1, .105, .11) * (light(N()) + .4), 1., .2, 0.); }", {})); foot.position.copy(mirror.position).add(new THREE.Vector3(0, -0.065, -s * 0.05)); g.add(foot); }
  const R = c.wheelR, h = c.tire / 2, tire = new THREE.LatheGeometry([[0, -h + 0.03], [R * 0.8, -h + 0.03], [R * 0.85, -h], [R * 0.95, -h], [R, -h + 0.04], [R, h - 0.04], [R * 0.95, h], [R * 0.85, h], [R * 0.8, h - 0.03], [0, h - 0.03]].map(([x, y]) => new THREE.Vector2(x, y)), 64);
  tire.rotateX(Math.PI / 2);
  for (const x of c.wheels) for (const s of [-1, 1]) { const m = new THREE.Mesh(tire, mat(wheelFragment, { R, style: c.rim, outer: s, letters })); m.position.set(x, R, s * (c.half + c.flare - h - 0.065)); g.add(m); chassis.push(m); }
  g.userData.chassis = chassis; return g;
}

function shadow(c) {                                       // soft contact shadow, drawn first, only in layer 1
  const [a, b] = c.ends, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: new THREE.Vector2((b - a) / 2, c.half) } },
    vertexShader: "varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 q; uniform vec2 h; void main(){ vec2 d = abs(q) - h + .22; float s = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .16; gl_FragColor = vec4(.08, .1, .1, .42 * (1. - smoothstep(-.16, .16, s))); }" });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(b - a + 1, c.half * 2 + 1), m);
  mesh.rotation.x = -Math.PI / 2; mesh.position.set((a + b) / 2, 0.002, 0); mesh.renderOrder = -1; return mesh;
}

const W = 640, H = 560, SS = 3;
const views = { show: { turn: -0.72, tilt: 13, lens: 20 }, front: { turn: -Math.PI / 4, tilt: 30 }, rear: { turn: Math.PI / 4, tilt: 30 }, side: { turn: 0, tilt: 7 } };
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
renderer.setSize(W * SS, H * SS, false); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 0);

const shoot = (scene, cam, x, left, top) => { renderer.render(scene, cam); x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, left, top, W, H); };
const turns = ["front", "rear", "side"];
const canvas = (w, h) => { const o = document.createElement("canvas"); o.width = w; o.height = h; return o; };
/** split(car, true) turns the wheels and the floor into holes, split(car, false) hides everything but them, split(car) puts the car back. */
const hole = new THREE.ShaderMaterial({ side: THREE.DoubleSide, blending: THREE.NoBlending, vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "void main(){ gl_FragColor = vec4(0.); }" });
function split(car, body) {
  const low = car.userData.chassis;
  for (const m of car.children) if (!low.includes(m)) m.visible = body !== false;
  for (const m of low) { m.userData.own ??= m.material; m.material = body ? hole : m.userData.own; }
}
/** Wheels only fill the middle band of a picture, so two designs share one sheet: 2 wide, 4 high, each cell half as high as a full picture. */
const BAND = { y: 250, h: 280 }, band = (i, n, picture, sheets, kind) => { const name = `${kind}-${Math.floor(i / 2) + 1}`, x = (sheets[name] ??= canvas(W * 2, BAND.h * 4)).getContext("2d"); x.drawImage(picture, 0, BAND.y, W, BAND.h, (n % 2) * W, ((i % 2) * 2 + (n > 1 ? 1 : 0)) * BAND.h, W, BAND.h); };
/** The rim designs in the shop, in the order of `kit` in the shader. */
const rims = ["star", "mesh", "turbine", "dish", "split", "wire"], tires = ["whitewall", "redstripe", "letters", "mud", "slick", "lightring"];
/** Every view shares one scale and one ground point. */
function camera(v) {
  const width = 3.3, height = (width * H) / W, t = THREE.MathUtils.degToRad(v.tilt), away = v.lens ? height / 2 / Math.tan(THREE.MathUtils.degToRad(v.lens / 2)) : 20,
    cam = v.lens ? new THREE.PerspectiveCamera(v.lens, W / H, 0.1, 50) : new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 50);
  eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, 0.68, 0)); cam.lookAt(0, 0.68, 0); cam.updateMatrixWorld(); return cam;
}
/** The front wheel seen straight on, cut out as a circle. Leaves the renderer at the small size. */
function closeUp(scene, c) {
  const S = 192, near = new THREE.OrthographicCamera(-0.37, 0.37, 0.37, -0.37, 0.1, 50), o = canvas(S, S), x = o.getContext("2d"); near.position.set(c.wheels[1], c.wheelR, 20); eye.set(0, 0, 1); near.updateMatrixWorld();
  renderer.setSize(S * SS, S * SS, false); renderer.render(scene, near); x.beginPath(); x.arc(S / 2, S / 2, (S * c.wheelR) / 0.74, 0, 7); x.clip(); x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, 0, 0, S, S); return o;
}
/** Returns { "slug-view-layer": dataURL }. Every image shares one scale and one ground point.
 *  With `only` set it returns the rims instead: one sheet per two designs (show, front / rear, side, then the next one) and a close-up of the car's own rim. */
window.renderCar = (slug, only) => {
  const c = cars[slug], car = build(c), sh = shadow(c), scene = new THREE.Scene().add(car, sh), out = {}, sheets = {};
  for (const [name, v] of Object.entries(views)) {
    const cam = camera(v); car.rotation.y = v.turn; sh.rotation.set(-Math.PI / 2, 0, v.turn);
    if (only) {
      const n = Object.keys(views).indexOf(name); layer.value = 2; sh.visible = false;
      rims.forEach((_, i) => { kit.value = i + 1; band(i, n, snap(scene, cam), sheets, "rims"); });
      continue;
    }
    // Three rows: the paint, the rest of the body, and what stays on the ground (wheels, floor, shadow). The body has holes where the
    // wheels show, so the browser can move it up and down over them. Two sheets: "show" for the shop, "turn" with front, rear and side.
    for (const i of [0, 1, 2]) {
      layer.value = Math.min(i, 1); sh.visible = i === 2; split(car, i < 2); renderer.render(scene, cam); split(car);
      const col = turns.indexOf(name), sheet = col < 0 ? "show" : "turn", x = (sheets[sheet] ??= canvas(W * (col < 0 ? 1 : 3), H * 3)).getContext("2d");
      x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, Math.max(col, 0) * W, i * H, W, H);
    }
  }
  for (const [id, o] of Object.entries(sheets)) out[`${slug}-${id}`] = o.toDataURL("image/webp", only ? 0.88 : 0.9);
  if (only) {                                              // close-ups for the shop: the standard rim, then each design once
    car.rotation.y = 0; const S = 192, close = () => closeUp(scene, c);
    layer.value = 1; const base = close(); out[`${slug}-rim-standard`] = base.toDataURL("image/webp", 0.9);
    if (slug === window.slugs[0]) { layer.value = 2; rims.forEach((id, i) => { kit.value = i + 1; const o = canvas(S, S), x = o.getContext("2d"); x.drawImage(base, 0, 0); x.drawImage(close(), 0, 0); out[`rim-${id}`] = o.toDataURL("image/webp", 0.9); }); }
    renderer.setSize(W * SS, H * SS, false);
  }
  return out;
};
/** One picture of the scene at final size. `halo` lets its colors shine over their edges. */
function snap(scene, cam, halo = 0) {
  const o = canvas(W, H), x = o.getContext("2d"); shoot(scene, cam, x, 0, 0); if (!halo) return o;
  const g = canvas(W, H), y = g.getContext("2d"); y.filter = `blur(${halo}px)`; y.drawImage(o, 0, 0); y.drawImage(o, 0, 0); y.filter = `blur(${halo / 3}px)`; y.globalAlpha = 0.7; y.drawImage(o, 0, 0); y.globalAlpha = 1; y.filter = "none"; y.drawImage(o, 0, 0); return g;
}
/** Everything in the shop besides rims. Lights, the glow of the neon sets and window glass: one sheet of two by two. Tires share sheets like the rims. Body kits: four wide, paint on the left half and the rest on the right. */
window.renderParts = (slug, kinds = ["body", "lights", "tires", "glass"]) => {
  const c = cars[slug], car = build(c), kits = bodyKits(c), pods = podLamps(c), ground = neonGround(c), scene = new THREE.Scene().add(car, ground), out = {}, sheets = {}, hidden = [...Object.values(kits), pods];
  hidden.forEach((g) => { g.visible = false; car.add(g); }); ground.visible = false;
  const put = (name, wide, at, picture) => (sheets[name] ??= canvas(W * wide, H * 2)).getContext("2d").drawImage(picture, at[0] * W, at[1] * H);
  Object.values(views).forEach((v, n) => {
    const cam = camera(v), at = [n % 2, n > 1 ? 1 : 0]; car.rotation.y = v.turn; ground.rotation.set(-Math.PI / 2, 0, v.turn);
    if (kinds.includes("body")) { ghost.value = 1; for (const [id, g] of Object.entries(kits)) { g.visible = true; for (const i of [0, 1]) { layer.value = i; put(`body-${id}`, 4, [at[0] + i * 2, at[1]], snap(scene, cam)); } g.visible = false; } ghost.value = 0; }
    if (kinds.includes("tires")) { layer.value = 3; tires.forEach((id, i) => { kit.value = i + 1; band(i, n, snap(scene, cam, id === "lightring" ? 9 : 0), sheets, "tires"); }); }
    if (kinds.includes("lights")) { layer.value = 4; for (const [id, l] of Object.entries(lightKits)) { tint.value.setRGB(...l.tint); pods.visible = !!l.pods; ghost.value = 1; put(`lights-${id}`, 2, at, snap(scene, cam, 16)); ghost.value = 0; if (l.pods) put(`lights-${id}`, 2, at, snap(scene, cam));
    } pods.visible = false; car.visible = false; ground.visible = true; put("glow", 2, at, snap(scene, cam)); ground.visible = false; car.visible = true; }
    if (kinds.includes("glass")) { layer.value = 6; put("glass", 2, at, snap(scene, cam)); }
  });
  for (const [id, o] of Object.entries(sheets)) out[`${slug}-${id}`] = o.toDataURL("image/webp", 0.88);
  if (slug === window.slugs[0] && kinds.includes("tires")) { car.rotation.y = 0; layer.value = 3; tires.forEach((id, i) => { kit.value = i + 1; out[`tires-${id}`] = closeUp(scene, c).toDataURL("image/webp", 0.9); }); renderer.setSize(W * SS, H * SS, false); }
  return out;
};
window.slugs = Object.keys(cars);
