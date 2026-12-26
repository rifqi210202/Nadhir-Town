import * as THREE from "three";
import { cars } from "./models.js";
import * as veloz from "./veloz.js";

/** Cars with hand-drawn panels instead of the generic nose, side and tail. */
const panels = { veloz };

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
const common = `// n is the normal in the world, for light. o is the normal on the car itself, for deciding what is side, nose or tail.
precision highp float; varying vec3 p, n, o; varying vec2 vInfo; varying float u;
uniform sampler2D ink, shade; uniform vec4 frame; uniform float drawn;  // hand-drawn panels; frame is x, y, width, height
uniform int layer; uniform vec3 eye;
float box(vec2 q, vec2 c, vec2 h, float r){ vec2 d = abs(q - c) - h + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
float aa(float d){ float f = fwidth(d) + 1e-5; return 1. - smoothstep(-f * .5, f * .5, d); }
float light(vec3 N){ return .5 + .44 * max(dot(N, normalize(vec3(-.15, 1., .1))), 0.) + .3 * max(dot(N, normalize(vec3(.35, .25, .9))), 0.); }
vec3 N(){ vec3 m = normalize(n); return gl_FrontFacing ? m : -m; }
float gloss(vec3 N){ vec3 r = reflect(-eye, N); float sun = pow(max(dot(r, normalize(vec3(-.25, .85, .45))), 0.), 38.); float sky = smoothstep(.5, .62, r.y) * (1. - smoothstep(.72, .95, r.y)); return clamp(sun * .75 + sky * .2, 0., .85); }
void emit(vec3 col, float solid, float shade, float shine){
  if (layer == 2) { gl_FragColor = vec4(0.); return; }
  if (layer == 0) gl_FragColor = vec4(vec3(min(shade, 1.)), 1.);
  else { float a = max(solid, shine); gl_FragColor = vec4(mix(vec3(1.), col, a > 0. ? solid / a : 0.), a); }
}`;

const bodyFragment = common + `
uniform vec2 ends, wheels, doors, bed; uniform float sill, wheelR, halfW, lamp, stripe, belt, grille, tail, twoTone;
void paintOver(inout vec3 c, inout float s, vec3 k, float a){ c = mix(c, k, a); s = max(s, a); }
void main(){
  vec3 m = N(), b = normalize(o); float L = light(m); vec3 c = vec3(0.); float s = 0.;
  if (!gl_FrontFacing) { emit(vec3(.05, .055, .06), 1., .1, 0.); return; }
  float side = smoothstep(.55, .75, abs(b.z)), az = abs(p.z), y = p.y, T = vInfo.x;
  float front = step(ends.y - .2, p.x), rear = step(p.x, ends.x + .2);
  float dark = 0.;
  if (drawn > .5) {
    vec2 at = (vec2(u, y) - frame.xy) / frame.zw; float on = 1. - smoothstep(.72, .9, b.y);
    vec4 k = texture2D(ink, at) * on; c = k.rgb * (L * .45 + .6) / max(k.a, 1e-3); s = k.a;
    L *= mix(1., texture2D(shade, at).r * 2., on);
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
    paintOver(c, s, mix(vec3(.74, .06, .06), vec3(1., .4, .32), smoothstep(-.04, .07, y - ly)), aa(d));
    if (tail > 2.5 && tail < 3.5) paintOver(c, s, vec3(1., .72, .62), aa(min(length(f - vec2(halfW * .76, ly)) - .035, length(f - vec2(halfW * .45, ly)) - .03)));
    if (grille < 3.5) paintOver(c, s, twoTone > .5 ? vec3(.17, .175, .18) * (L + .3) : chrome, aa(box(f, vec2(0., sill + .15), vec2(1., .06), .03)));
    paintOver(c, s, vec3(.96, .96, .92), aa(box(f, vec2(0., sill + .32), vec2(.17, .055), .014)));
  }
  }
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
  emit(col, solid, L, gloss(m) * (1. - solid));
}`;

const wheelFragment = common + `
uniform float R, style; uniform int kit;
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
void main(){
  vec3 m = N(); float L = light(m); vec2 q = p.xy; float d = length(q), a = atan(q.y, q.x), face = step(.5, abs(normalize(o).z));
  vec3 c = vec3(.105, .11, .115) * (L + .5);
  c = mix(c, vec3(.17), aa(abs(d - R * .92) - .006) * face);
  float rim = R * .84; vec3 metal = vec3(.8, .82, .84) * (L + .28);
  float n = style < .5 ? 0. : style < 1.5 ? 8. : style < 2.5 ? 5. : 10.;
  vec3 k = vec3(.13);
  if (n < 1.) k = mix(metal, metal * .62, aa(abs(d - rim * .62) - .012));
  else { float sp = abs(fract(a / 6.28318 * n) - .5) * 6.28318 / n * d; k = mix(k, metal, aa(sp - (n < 6. ? .046 : style > 3.5 ? .012 + .02 * smoothstep(R * .2, R * .75, d) : .02))); }
  k = mix(k, style > 3.5 ? vec3(.12) : metal * 1.08, aa(rim * (style > 3.5 ? .93 : .9) - d)); k = mix(k, metal, aa(d - rim * .22)); k = mix(k, vec3(.3), aa(abs(d - rim * .22) - .005));
  c = mix(c, k, aa(d - rim) * face);
  if (layer == 2) { gl_FragColor = vec4(design(d / rim, a, L), aa(d - rim) * face); return; }
  emit(min(c, 1.), 1., .2, 0.);
}`;

const eye = new THREE.Vector3(), layer = { value: 0 }, kit = { value: 1 };
const mat = (fragmentShader, u) => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader, side: THREE.DoubleSide, uniforms: { layer, kit, eye: { value: eye }, drawn: { value: 0 }, ink: { value: null }, shade: { value: null }, frame: { value: new THREE.Vector4(0, 0, 1, 1) }, ...Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v?.isTexture || v?.isVector4 ? v : Array.isArray(v) ? (v.length === 4 ? new THREE.Vector4(...v) : new THREE.Vector2(...v)) : v }])) } });

/** A canvas measured in car units with y up. */
function sheet(x, y, w, h, fill) {
  const S = 1000, cv = document.createElement("canvas"); cv.width = w * S; cv.height = h * S;
  const g = cv.getContext("2d"); if (fill) { g.fillStyle = fill; g.fillRect(0, 0, cv.width, cv.height); }
  g.setTransform(S, 0, 0, -S, -x * S, (y + h) * S);
  return { g, frame: new THREE.Vector4(x, y, w, h), texture: () => { const t = new THREE.CanvasTexture(cv); t.premultiplyAlpha = !fill; t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; return t; } };
}
function drawnPanels(c) {
  if (!c.panels) return { body: {}, cabin: {} };
  const o = outline(c), art = panels[c.panels], ink = sheet(0, 0, o.length, 1.4), shade = sheet(0, 0, o.length, 1.4, "#808080"), [a, b] = [c.cabin.roof[0][0], c.cabin.roof.at(-1)[0]], cab = sheet(a, 0.9, b - a, 0.9);
  art.drawBody(ink.g, shade.g, { ...o, wheels: c.wheels, wheelR: c.wheelR }); art.drawCabin(cab.g, c.scaleX);
  return { body: { drawn: 1, ink: ink.texture(), shade: shade.texture(), frame: ink.frame }, cabin: { drawn: 1, ink: cab.texture(), frame: cab.frame } };
}

/** A rounded box: softer than a cube, squarer than an egg. */
const mirrorShape = (() => {
  const g = new THREE.SphereGeometry(1, 40, 28), q = g.attributes.position, soft = (v) => Math.sign(v) * Math.abs(v) ** 0.62;
  for (let i = 0; i < q.count; i++) { const z = soft(q.getZ(i)); q.setXYZ(i, soft(q.getX(i)) * 0.05, soft(q.getY(i)) * 0.055 * (1 - 0.12 * z), z * 0.085); }
  g.computeVertexNormals(); return g;
})();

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
  inside.position.y = c.sill + (c.bed ? 0.17 : 0.28); g.add(inside);          // blocks the view through the wheel arches
  if (c.spoiler) { const deck = curve(c.top)(c.ends[0] + 0.2);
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
  for (const x of c.wheels) for (const s of [-1, 1]) { const m = new THREE.Mesh(tire, mat(wheelFragment, { R, style: c.rim })); m.position.set(x, R, s * (c.half + c.flare - h - 0.065)); g.add(m); }
  return g;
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
const canvas = (w, h) => { const o = document.createElement("canvas"); o.width = w; o.height = h; return o; };
/** The rim designs in the shop, in the order of `kit` in the shader. */
const rims = ["star", "mesh", "turbine", "dish", "split", "wire"];
/** Returns { "slug-view-layer": dataURL }. Every image shares one scale and one ground point.
 *  With `only` set it returns the rims instead: one sheet per design (show, front / rear, side) and a close-up of the car's own rim. */
window.renderCar = (slug, only) => {
  const c = cars[slug], car = build(c), sh = shadow(c), scene = new THREE.Scene().add(car, sh), out = {}, sheets = {};
  for (const [name, v] of Object.entries(views)) {
    const width = 3.3, height = (width * H) / W, t = THREE.MathUtils.degToRad(v.tilt), away = v.lens ? height / 2 / Math.tan(THREE.MathUtils.degToRad(v.lens / 2)) : 20,
      cam = v.lens ? new THREE.PerspectiveCamera(v.lens, W / H, 0.1, 50) : new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 50);
    car.rotation.y = v.turn; sh.rotation.set(-Math.PI / 2, 0, v.turn);
    eye.set(0, Math.sin(t), Math.cos(t)); cam.position.copy(eye).multiplyScalar(away).add(new THREE.Vector3(0, 0.68, 0)); cam.lookAt(0, 0.68, 0); cam.updateMatrixWorld();
    if (only) {
      const n = Object.keys(views).indexOf(name); layer.value = 2; sh.visible = false;
      rims.forEach((id, i) => { kit.value = i + 1; shoot(scene, cam, (sheets[id] ??= canvas(W * 2, H * 2)).getContext("2d"), (n % 2) * W, n > 1 ? H : 0); });
      continue;
    }
    for (const [i, id] of [[0, "paint"], [1, "top"]]) {
      layer.value = i; sh.visible = i === 1; renderer.render(scene, cam);
      const o = document.createElement("canvas"); o.width = W; o.height = H;
      const x = o.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(renderer.domElement, 0, 0, W, H);
      out[`${slug}-${name}-${id}`] = o.toDataURL("image/webp", 0.9);
    }
  }
  for (const [id, o] of Object.entries(sheets)) out[`${slug}-rim-${id}`] = o.toDataURL("image/webp", 0.88);
  if (only) {                                              // close-ups for the shop: the standard rim, then each design once
    car.rotation.y = 0; const S = 192, near = new THREE.OrthographicCamera(-0.37, 0.37, 0.37, -0.37, 0.1, 50); near.position.set(c.wheels[1], c.wheelR, 20); eye.set(0, 0, 1); near.updateMatrixWorld();
    const close = (name) => { const o = canvas(S, S), x = o.getContext("2d"), r = (S * c.wheelR) / 0.74, side = renderer.domElement; renderer.setSize(S * SS, S * SS, false); renderer.render(scene, near); x.beginPath(); x.arc(S / 2, S / 2, r, 0, 7); x.clip(); x.imageSmoothingQuality = "high"; x.drawImage(side, 0, 0, S, S); return o; };
    layer.value = 1; const base = close(); out[`${slug}-rim-standard`] = base.toDataURL("image/webp", 0.9);
    if (slug === window.slugs[0]) { layer.value = 2; rims.forEach((id, i) => { kit.value = i + 1; const o = canvas(S, S), x = o.getContext("2d"); x.drawImage(base, 0, 0); x.drawImage(close(), 0, 0); out[`rim-${id}`] = o.toDataURL("image/webp", 0.9); }); }
    renderer.setSize(W * SS, H * SS, false);
  }
  return out;
};
window.slugs = Object.keys(cars);
