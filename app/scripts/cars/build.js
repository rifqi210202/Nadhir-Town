// Builds a car out of its numbers in models.js and its drawings in panels.js. Used by scene.js for the pictures and by live.js for the car you can turn in the game.
import * as THREE from "three";
import { none as noMold } from "./rims.js";
import { cars } from "./models.js";
import * as veloz from "./veloz.js";
import { kit as pens, panels as drawn } from "./panels.js";
import { blind, electric } from "./ev-face.js";
import { stockCabin, stockFace } from "../nascar/body.js";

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

/** Keeps the last answer: all points of one section ask for the same x. */
const once = (f) => { let was, v; return (x) => (x === was ? v : ((v = f((was = x))), v)); };
/** Grid of section(x) polylines, closed at both ends. info(x) goes to the shader as (top, half width). `bare` leaves the normals to the caller.
 * It fills the numbers straight into typed arrays: a phone does this on the thread that also draws the screen. */
function loft(xs, section, info, around = () => 0, bare = false) {
  const made = xs.map((x) => ({ x, pts: section(x) })), cols0 = made[0].pts.length, all = (made.length + 16) * cols0, pos = new Float32Array(all * 3), inf = new Float32Array(all * 2), wrap = new Float32Array(all), idx = new (all > 65535 ? Uint32Array : Uint16Array)((made.length + 13) * (cols0 - 1) * 6), grids = []; let at = 0, to = 0;
  const add = (rows) => {
    const start = at, cols = rows[0].pts.length; grids.push({ start, rows: rows.length, cols });
    for (const { x, pts, k } of rows) { const [tall, wide] = info(x), flat = k === undefined ? around(x, k, 0) : 0; for (let j = 0; j < cols; j++, at++) { const y = pts[j][0], z = pts[j][1]; pos[at * 3] = x; pos[at * 3 + 1] = y; pos[at * 3 + 2] = z; inf[at * 2] = tall; inf[at * 2 + 1] = wide; wrap[at] = k === undefined ? flat : around(x, k, z); } }
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < cols - 1; j++) {
      const a = start + i * cols + j, b = a + cols;
      idx[to++] = a; idx[to++] = b; idx[to++] = a + 1; idx[to++] = b; idx[to++] = b + 1; idx[to++] = a + 1;
    }
  };
  const rows = made;
  add(rows);
  for (const r of [rows[0], rows.at(-1)]) {               // caps have their own vertices, so the edge stays crisp
    const steps = [1, 0.96, 0.88, 0.74, 0.56, 0.38, 0.18, 0].map((k) => ({ x: r.x, k, pts: r.pts.map(([y, z]) => [y, z * k]) }));
    add(r === rows[0] ? steps.reverse() : steps);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("info", new THREE.BufferAttribute(inf, 2));
  g.setAttribute("wrap", new THREE.BufferAttribute(wrap, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); if (!bare) g.computeVertexNormals(); g.userData.grids = grids;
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

/** How far the skin stands out from a flat nose or tail: rounded from side to side, and leaning back above and below the bumper. In metres, at most 3 cm. */
export function swell(c, side, y, z, deck = curve(c.top)(c.ends[side > 0 ? 1 : 0])) {
  const t = clamp((y - c.sill) / Math.max(0.2, deck - c.sill), 0, 1), low = clamp((0.32 - t) / 0.32, 0, 1), high = clamp((t - 0.32) / 0.68, 0, 1), across = clamp(Math.abs(z) / c.half, 0, 1);
  return (side > 0 ? 1 : 0.7) * (c.swell ?? 1) * (0.03 - 0.075 * across * across - 0.02 * low * low - 0.05 * high ** 1.8);
}
function swollen(c, g) {
  const q = g.attributes.position, [a, b] = c.ends, reach = 0.17, tail = curve(c.top)(a), nose = curve(c.top)(b);
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), side = x > (a + b) / 2 ? 1 : -1, d = side > 0 ? b - x : x - a; if (d < reach) { const k = 1 - d / reach; q.setX(i, x + side * swell(c, side, q.getY(i), q.getZ(i), side > 0 ? nose : tail) * k * k * (3 - 2 * k)); } }
  g.computeVertexNormals(); return g;
}
function bodyGeometry(c) {
  const o = outline(c), top = curve(c.top), half = once(plan(c)), inside = cabinHalf(c, half), under = [c.cabin.roof[0][0] + 0.03, c.cabin.roof.at(-1)[0] - 0.03], [a, b] = c.ends, arch = c.wheelR + 0.042;
  const section = (x) => {
    const e = endRound(x, a, b, 0.12), T = top(x) - 0.08 * (1 - e), W = half(x) - 0.05 * (1 - e);
    let low = c.sill + 0.04 * (1 - e);
    for (const w of c.wheels) { const d = Math.abs(x - w); if (d < arch) low = Math.max(low, c.wheelR + Math.sqrt(arch * arch - d * d)); }
    const r = clamp(T - low - 0.03, 0.05, c.corner); low = Math.min(low, T - r - 0.02);
    const wing = c.flare * Math.max(...c.wheels.map((w) => Math.exp(-(((x - w) / 0.4) ** 4))));
    const side = (y) => { const t = (y - c.sill) / (T - r - c.sill); return W * (1.03 - 0.1 * (1 - t) ** 2 - 0.1 * smooth(0.5, 1, t)) + wing * (1 - smooth(0.55, 1, t)) * e; };
    const pts = [];
    for (const y0 of range(c.sill, T - r, 34)) { const y = Math.max(y0, low); pts.push([y, side(y)]); }
    const zs = side(T - r);
    for (const t of range(0, Math.PI / 2, 10).slice(1)) pts.push([T - r + r * Math.sin(t), zs - r + r * Math.cos(t)]);
    const zi = zs - r, inBed = c.bed && x > c.bed[0] && x < c.bed[1];
    for (const k of range(0, 1, 30).slice(1)) {
      const z = zi * (1 - k); let y = T + c.crown * (1 - (1 - k) ** 2);
      if (x > under[0] && x < under[1] && z < inside(x) - 0.1) y = Math.min(y, c.cabin.belt - 0.08); // hidden by the cabin
      if (inBed && z < zi - 0.02) y = c.sill + 0.36;
      pts.push([y, z]);
    }
    return [...pts, ...pts.slice(0, -1).reverse().map(([y, z]) => [y, -z])];
  };
  return swollen(c, loft(c.bed ? [...stations(a, b, 0.14), ...c.bed.flatMap((v) => [v - 0.001, v + 0.001])].sort((p, q) => p - q) : stations(a, b, 0.14), section, (x) => [top(x), half(x)], (x, k, z) => {
    if (k === undefined) return o.at(x);
    const u = o.edge * k * Math.min(1, Math.abs(z) / Math.max(1e-6, k * o.edge * 0.93)); return x > 0 ? u : o.length - u;
  }, true));
}

function cabinGeometry(c) {
  const k = c.cabin, inside = once(cabinHalf(c, plan(c))), deck = once(curve(c.top)), ends = k.roof.map(([x, y], i) => [x, i === 0 || i === k.roof.length - 1 ? deck(x) + 0.012 : y]), top = curve(ends), a = k.roof[0][0], b = k.roof.at(-1)[0], peak = Math.max(...k.roof.map((p) => p[1]));
  const widthAt = (y, x) => inside(x) * (1 - (1 - k.tumble) * clamp((y - k.belt) / (peak - k.belt), 0, 1)) * (1 - 0.32 * clamp((Math.min(k.belt, deck(x) + 0.03) - y) / 0.2, 0, 1));                 // below the deck it draws in, so no corner stands outside the body
  const section = (x) => {
    const T = Math.max(top(x), k.belt + 0.002), low = Math.min(k.belt - 0.2, deck(x) - 0.22), r = Math.min(0.15, (T - k.belt) * 0.5 + 0.004), pts = [];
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
// layer 9 = the whole car at once in its own paint, with everything the player fitted. This is the one the game shows live.
// layer 3 = the same for tires, layer 4 for lamps, layer 6 for window glass. ghost erases one mesh the same way in any layer.
export const common = `// n is the normal in the world, for light. o is the normal on the car itself, for deciding what is side, nose or tail.
precision highp float; varying vec3 p, n, o; varying vec2 vInfo; varying float u;
uniform sampler2D ink, shade; uniform vec4 frame; uniform float drawn;  // hand-drawn panels; frame is x, y, width, height
uniform int layer; uniform float ghost; uniform vec3 eye;
uniform vec3 paint; uniform vec4 film; uniform float lampOn; uniform int rimKit, tireKit;  // only for layer 9
uniform sampler2D skin; uniform float skinned, dressed; uniform vec4 span; uniform float wide;  // the livery. span is tail, nose, sill and roof; wide is half the width
/** Which panel of a livery lies here, and where on it, seen upright: 0 right side, 1 left side, 2 top, 3 nose, 4 tail. The nose points right on the right side and on the top. */
vec3 panelAt(){
  vec3 k = normalize(o), a = abs(k); float x = clamp((p.x - span.x) / (span.y - span.x), 0., .999), h = clamp((span.w - p.y) / (span.w - span.z), 0., .999), z = clamp(p.z / wide * .5 + .5, 0., .999);
  if (k.y > max(a.x, a.z)) return vec3(2., x, z);
  if (a.x > a.z) return k.x > 0. ? vec3(3., .999 - z, h) : vec3(4., z, h);
  return k.z > 0. ? vec3(0., x, h) : vec3(1., .999 - x, h);
}
float box(vec2 q, vec2 c, vec2 h, float r){ vec2 d = abs(q - c) - h + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
float aa(float d){ float f = fwidth(d) + 1e-5; return 1. - smoothstep(-f * .5, f * .5, d); }
float light(vec3 N){ return .46 + .475 * max(dot(N, normalize(vec3(-.15, 1., .1))), 0.) + .27 * max(dot(N, normalize(vec3(.35, .25, .9))), 0.); }
/** What the clear coat mirrors: an open sky, a far row of trees and houses, and the road. x is how bright, y is 1 below the horizon. */
vec2 around(vec3 r){
  float a = atan(r.z, r.x), h = .05 + .028 * sin(a * 3.) + .016 * sin(a * 7. + 1.3) + .01 * sin(a * 17.), w = max(fwidth(r.y), 0.) * .7 + .034;
  float sky = mix(1., .42, smoothstep(.02, .85, r.y)), road = mix(.12, .3, smoothstep(-.75, -.05, r.y)), under = 1. - smoothstep(h - w, h + w, r.y);
  return vec2(mix(sky, mix(road, .1, smoothstep(-.09, h, r.y)), under), under);
}
float fresnel(vec3 N){ return .05 + .95 * pow(1. - clamp(dot(N, eye), 0., 1.), 4.2); }
vec3 N(){ vec3 m = normalize(n); return gl_FrontFacing ? m : -m; }
vec2 env; float shone = -1.;                  // what gloss found, because every part asks for it several times
float gloss(vec3 N){
  if (shone >= 0.) return shone;
  vec3 r = reflect(-eye, N); vec2 e = around(r); env = e; float s = max(dot(r, normalize(vec3(-.25, .85, .45))), 0.), lamp = smoothstep(.985, .992, s) * .55 + pow(s, 260.) * .5 + pow(s, 26.) * .2;
  float soft = smoothstep(.52, .56, r.y) * (1. - smoothstep(.74, .86, r.y)) * smoothstep(-.75, -.2, r.x + r.z * .3); return shone = clamp(lamp + soft * .15 + e.x * (1. - e.y * .75) * fresnel(N) * .9, 0., .92);
}
/** Paint under its clear coat: darker where it mirrors the road, with a crisp line where the sky begins. */
float coat(vec3 N){ gloss(N); return light(N) * mix(1.03, .82, env.y); }
void emit(vec3 col, float solid, float shade, float shine){
  if (layer == 7) {                                       // the map of the body for liveries: ten bits for each place, three for the panel
    if (dressed < .5 || ghost > .5 || !gl_FrontFacing) { gl_FragColor = vec4(0.); return; }
    vec3 at = panelAt(); vec2 q = floor(at.yz * 1024.), hi = floor(q / 256.); gl_FragColor = vec4((q - hi * 256.) / 255., (at.x * 16. + hi.x * 4. + hi.y) / 255., 1.); return;
  }
  if (layer == 9) { float a = max(solid, shine); vec3 coat = paint;
    if (skinned * dressed > .5) {                         // the same places as in src/components/ui/livery-paint.ts
      vec3 at = panelAt(); vec2 c = at.x < 2.5 ? vec2(0., at.x * .3) : vec2(.61538462, (at.x - 3.) * .3), s = vec2(at.x < 2.5 ? .61538462 : .38461538, at.x > 1.5 && at.x < 2.5 ? .4 : .3);
      vec2 e = vec2(.0008); vec4 k = texture2D(skin, clamp(c + at.yz * s, c + e, c + s - e)); coat = paint * (1. - k.a) + k.rgb;
    }
    gl_FragColor = vec4(mix(coat * min(shade, 1.), mix(vec3(1.), col, a > 0. ? solid / a : 0.), a), 1.); return; }
  if (layer >= 2 || ghost > .5) { gl_FragColor = vec4(0.); return; }
  if (layer == 0) gl_FragColor = vec4(vec3(min(shade, 1.)), 1.);
  else { float a = max(solid, shine); gl_FragColor = vec4(mix(vec3(1.), col, a > 0. ? solid / a : 0.), a); }
}`;

const bodyFragment = common + `
uniform sampler2D lamps, over, overLamps; uniform vec4 frameTop; uniform float topped, neat; uniform vec3 tint;   // neat keeps lamps that reach the corners off the lid and the hood between them
   // over: what is drawn from above, on the hood and the tail
uniform vec4 seams; uniform vec2 ends, wheels, doors, bed; uniform float sill, wheelR, halfW, lamp, stripe, belt, grille, tail, twoTone;
void paintOver(inout vec3 c, inout float s, vec3 k, float a){ c = mix(c, k, a); s = max(s, a); }
void main(){
  vec3 m = N(), b = normalize(o); float L = light(m), shut = 0., lift = 0.; vec3 c = vec3(0.); float s = 0.;
  if (!gl_FrontFacing) { emit(vec3(.05, .055, .06), 1., .1, 0.); return; }
  float side = smoothstep(.55, .75, abs(b.z)), az = abs(p.z), y = p.y, T = vInfo.x;
  float front = step(ends.y - .2, p.x), rear = step(p.x, ends.x + .2);
  float dark = 0., lit = 0., brake = 0., hot = 0.;
  if (drawn > .5) {
    vec2 at = (vec2(u, y) - frame.xy) / frame.zw; float on = (1. - smoothstep(.72, .9, b.y)) * (1. - neat * smoothstep(.115, .15, min(u, frame.z - u) - az) * smoothstep(.04, .12, b.y) * (1. - smoothstep(.25, .5, abs(b.z))));
    vec4 k = texture2D(ink, at) * on; c = k.rgb * (L * .45 + .6) / max(k.a, 1e-3); s = k.a;
    L *= mix(1., texture2D(shade, at).r * 2., on);
    vec2 mm = .001 / frame.zw; float over1 = k.a, under1 = k.a; if (on > .02) { over1 = texture2D(ink, at + vec2(4., 7.) * mm).a; under1 = texture2D(ink, at - vec2(4., 7.) * mm).a; }
    lift = on * (1. - s) * (max(over1 - k.a, 0.) * .2 - max(under1 - k.a, 0.) * .16);                       // every gap has an edge that catches the light and one that does not
    vec4 e = texture2D(lamps, at); lit = e.r * on; brake = e.g * on; hot = e.b;
    float deep = dot(k.rgb, vec3(.3, .59, .11)), any = max(lit, brake), end = smoothstep(.5, .75, abs(b.x));
    if (any > .01) {                                                                                                               // a lamp is a bowl under a rounded glass
      vec4 l1 = texture2D(lamps, at + vec2(0., 13.) * mm), l2 = texture2D(lamps, at - vec2(0., 13.) * mm), l3 = texture2D(lamps, at + vec2(13., 0.) * mm), l4 = texture2D(lamps, at - vec2(13., 0.) * mm);
      vec4 v = vec4(max(l1.r, l1.g), max(l2.r, l2.g), max(l3.r, l3.g), max(l4.r, l4.g)); float rim = clamp(1. - dot(v, vec4(.25)), 0., 1.), core = clamp(4. * hot * (1. - texture2D(lamps, at + vec2(0., 7.) * mm).b * texture2D(lamps, at - vec2(0., 7.) * mm).b * texture2D(lamps, at + vec2(7., 0.) * mm).b * texture2D(lamps, at - vec2(7., 0.) * mm).b), 0., 1.);
      float high = texture2D(lamps, at + vec2(0., 34.) * mm).r + texture2D(lamps, at + vec2(0., 34.) * mm).g, glint = clamp((1. - v.x) * v.y * 1.4, 0., 1.);
      if (lit > brake) { float facet = .5 + .5 * sin(u * 260.); vec3 bowl = c * (.93 + .12 * facet * (1. - hot)) * (1. - .5 * rim) * (1. - .22 * (1. - min(high, 1.))); bowl = mix(bowl, bowl * .6, core); bowl = mix(bowl, vec3(1.), hot * (1. - core) * .7); c = mix(c, bowl + glint * .3, lit); }
      else { vec2 q = abs(fract(vec2(u, y) * 46.) - .5); float cell = smoothstep(.5, .36, max(q.x, q.y)); c = mix(c, c * (.66 + .5 * cell) * (1. - .45 * rim) + glint * .34, brake); }
    } else if (deep < .17 && k.a > .97 && end > .5) {                                                                              // dark openings: the edge throws a shadow, and wire mesh lies behind it
      float in4 = texture2D(ink, at + vec2(0., 20.) * mm).a * texture2D(ink, at - vec2(0., 14.) * mm).a; vec3 n1 = texture2D(ink, at + vec2(15., 0.) * mm).rgb, n2 = texture2D(ink, at - vec2(15., 0.) * mm).rgb, n3 = texture2D(ink, at + vec2(0., 15.) * mm).rgb, n4 = texture2D(ink, at - vec2(0., 15.) * mm).rgb;
      float calm = 1. - smoothstep(.12, .2, max(max(n1.g, n2.g), max(n3.g, n4.g))); vec2 h = vec2(u * 38., y * 38. * 1.1547), h1 = abs(fract(h) - .5), h2 = abs(fract(h + .5) - .5); float hex = max(max(1. - 2. * h1.x - h1.y, 1. - 2. * h2.x - h2.y), 0.);
      c *= mix(.45, 1., in4); c = mix(c, vec3(.27, .28, .3) * (L * .7 + .2), smoothstep(.2, .02, hex) * .55 * calm * in4 * on);
    } else if (deep > .5 && end > .3) c *= 1. + .12 * (1. - over1) - .16 * (1. - under1);
    if (topped > .5) {
      float up = smoothstep(.35, .5, b.y); vec2 q = (vec2(p.x, az) - frameTop.xy) / frameTop.zw; vec4 h = texture2D(over, q) * up; c = mix(c, h.rgb * (light(m) * .45 + .6) / max(h.a, 1e-3), h.a); s = max(s, h.a);
      vec4 f = texture2D(overLamps, q) * up; lit = max(lit, f.r); hot = max(hot, f.b);
    }
    if (stripe > .5) paintOver(c, s, vec3(.09, .095, .105) * (L + .5), max(aa(abs(az - .235) - .125), aa(abs(az - .39) - .008)) * smoothstep(.6, .8, b.y));
    if (stripe > .1 && stripe < .5) paintOver(c, s, vec3(.96, .95, .92) * min(L + .1, 1.), aa(abs(az - .17) - .085) * smoothstep(.6, .8, b.y));
    if (bed.x < bed.y && p.x > bed.x - .02 && p.x < bed.y + .02 && y > sill + .3 && y < T - .02 && az < vInfo.y - .125) { lift = 0.; float rib = smoothstep(.3, .5, abs(fract(p.z * 9.) - .5)); paintOver(c, s, vec3(.13, .135, .145) * (L * (.75 + .35 * rib)), 1.); }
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
  if (seams.x < seams.y) {                                                                                                         // the shut lines of the hood and the lid
    float flat1 = smoothstep(.55, .75, b.y), w = vInfo.y - .115, hood = max(max(az - w, seams.x - p.x), p.x - seams.y), lid = max(max(az - w, seams.z - p.x), p.x - seams.w), d = seams.z < seams.w ? min(abs(hood), abs(lid)) : abs(hood);
    shut = aa(d - .0028) * flat1 * (1. - s); lift += flat1 * (1. - s) * .12 * (aa(abs(d - .008) - .0035));
  }
  if (layer == 4) { gl_FragColor = vec4(mix(mix(tint, vec3(1.), hot * .75), vec3(1., .2, .16), step(lit, brake)), max(lit, brake)); return; }
  float shadeLow = mix(.66, 1., smoothstep(sill, sill + .5, y) * (1. - drawn * .35) + drawn * .35) * (1. + .1 * side * smoothstep(.12, .0, abs(y - T + .2)));
  for (int i = 0; i < 2; i++) shadeLow *= 1. - .3 * side * smoothstep(.14, 0., length(vec2(p.x - (i == 0 ? wheels.x : wheels.y), y - wheelR)) - wheelR - .04);
  float sun1 = gloss(m), at1 = env.y, foot = smoothstep(sill + .16, sill, y) * (1. - smoothstep(.2, .6, b.y));
  c = mix(c, vec3(.1, .105, .115), shut * .8 * (1. - s)); s = max(s, shut * .8);
  emit(min(c + sun1 * s * .32, 1.), s, L * mix(1.04, .8, at1) * shadeLow * (1. - .16 * foot) + lift, clamp(sun1 * (1. - s * .85) + max(lift, 0.) * .5, 0., .95));
  if (layer == 9) gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(mix(tint, vec3(1.), hot * .75), vec3(1., .2, .16), step(lit, brake)), max(lit, brake) * lampOn);
}`;

const cabinFragment = common + `
uniform vec2 glass, low; uniform vec4 pillars, tower; uniform float belt, whiteRoof;   // tower: brake lamps that climb the back of the cabin, from, to, how wide, and where they end at the side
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
  vec3 r = reflect(-eye, m); float paneOwn = 0.;
  gloss(m); vec2 sky = env; float F = fresnel(m);
  vec3 col = mix(vec3(.05, .062, .088), vec3(.1, .122, .165), smoothstep(-.3, .9, r.y));                                           // dark tinted glass, lighter to the top, with the sky on it
  col += vec3(.62, .74, .86) * sky.x * (1. - sky.y) * (F * .5 + .035);
  float streak = smoothstep(.06, .05, abs(fract((p.x + p.y * .9 - p.z * .35) * .9) - .5) - .07);
  col = mix(col, vec3(.7, .8, .9), streak * .07);
  if (side < .5) {                                                                                                                 // the black edge of the glass, and two wipers at rest on the windscreen
    float across = az - (W - .085), l = mix(.1, .055, drawn), edge = max(glass.y + .05 - p.x, across) , foot1 = low.y + l; float in1 = p.x > glass.y ? max(edge, foot1 - p.y) : max(max(p.x - glass.x + .05, across), low.x + l - p.y);
    col *= mix(.35, 1., smoothstep(-.004, -.016, in1));
    if (p.x > glass.y) { float z = p.z + .02; for (int i = 0; i < 2; i++) { float q = (z - (i == 0 ? -.42 : .06)) / .4; float up = foot1 + .018 + q * .05; if (q > 0. && q < 1.) col = mix(col, vec3(.02), aa(abs(p.y - up) - .0045)); } }
    else { float wire = aa(abs(fract(p.y * 30.) - .5) / 30. - .0012); col = mix(col, col * 1.5 + .02, wire * .35); }
  }
  float trim = side > .5 ? aa(max(d - .018, .014 - gap)) : 0.;
  col = mix(vec3(.1, .11, .12), col, g);
  float roof = min(whiteRoof, 1.) * aa(max(T - .07 - p.y, max(glass.x - .1 - p.x, p.x - glass.y - .08))) * (1. - g);
  col = mix(col, (whiteRoof > 1.5 ? vec3(.07, .075, .085) + sky.x * F * .5 : vec3(.97, .96, .92) * min(L + .02, 1.)), roof);
  float solid = max(max(g, trim), roof);
  if (drawn > .5 && side > .5) {                                                                                                    // drawn windows: the panes take the same dark glass, the frames stay as they are drawn
    vec4 k = texture2D(ink, (p.xy - frame.xy) / frame.zw); vec3 own = k.rgb / max(k.a, 1e-3); solid = k.a; float l = dot(own, vec3(.3, .59, .11)), hue = max(own.r, max(own.g, own.b)) - min(own.r, min(own.g, own.b)), glassy = smoothstep(.085, .1, l) * (1. - smoothstep(.42, .5, l)) * (1. - smoothstep(.2, .3, hue)); col = mix(own, vec3(.045, .056, .08) + own * .22 + vec3(.6, .72, .85) * sky.x * (1. - sky.y) * F * .4, glassy); paneOwn = glassy * k.a; }
  // window film: middle grey keeps the color of the film, brighter is a reflection
  float pane = g; if (drawn > .5 && side > .5) { pane = paneOwn; }
  float grey = .4 + .12 * smoothstep(-.1, .95, r.y) + (side > .5 ? .13 : .07) * streak;
  if (layer == 6) { gl_FragColor = vec4(vec3(grey), pane); return; }
  float red = 0.;
  if (tower.y > 0. && p.x < glass.x + .05) {
    float up = (p.y - tower.x) / (tower.y - tower.x), wide = tower.z * (1. - .55 * clamp(up, 0., 1.)), d = max(max(W - wide - az, p.y - tower.y), p.x - tower.w + .1 * up); d = max(d, tower.x - p.y);
    if (side < .5 || p.x < tower.w) { float edge = aa(d - .012); red = aa(d); col = mix(col, vec3(.09, .05, .055), edge); col = mix(col, mix(vec3(.62, .05, .05), vec3(1., .3, .24), smoothstep(-.5, .9, az * 3. - 1.7 + up * .3)), red); solid = max(solid, edge); }
  }
  if (layer == 4) { gl_FragColor = vec4(1., .2, .16, red); return; }
  float up2 = env.y, tuck2 = smoothstep(belt + .1, belt - .02, p.y); emit(min(col + gloss(m) * solid * (g > .5 ? .35 : .18), 1.), solid, L * mix(1.04, .8, up2) * (1. - .22 * tuck2), gloss(m) * (1. - solid));
  if (layer == 9) gl_FragColor.rgb = mix(gl_FragColor.rgb, grey < .5 ? 2. * grey * film.rgb : 1. - 2. * (1. - grey) * (1. - film.rgb), pane * film.a);
}`;

const wheelFragment = common + `
uniform vec4 shape[4]; uniform vec3 tone[4]; uniform float R, style, outer, whirl; uniform int kit; uniform sampler2D letters;
float spokes(float a, float n){ return abs(fract(a / 6.28318 * n) - .5) * 6.28318 / n; }     // angle to the nearest spoke
/** What you see between the spokes: a drilled steel brake disc in the dark. */
vec3 behind(float d, float a, float L){
  float r = d / (R * .84); vec3 c = vec3(.035, .038, .044), steel = vec3(.34, .355, .375) * (.55 + .5 * abs(sin(a * 1. + .6))) * (L * .6 + .4); float q = (fract(a / 6.28318 * 14. + r * 1.2) - .5) * 6.28318 / 14.;
  c = mix(c, steel, aa(abs(d - R * .84 * .5) - R * .84 * .2)); c = mix(c, vec3(.05), aa(length(vec2(r - .54, q * r)) - .032)); c = mix(c, vec3(.09, .095, .105), aa(r - .3)); return c;
}
/** A rim from the table in rims.js. */
vec3 molded(float r, float a, float L){
  float d = r * R * .84, n = shape[0].x, arc = 6.28318 / n, w = mix(shape[0].z, shape[0].w, r), lit = L + .3, turn = shape[0].y * r; vec3 c = behind(d, a, L), face = tone[0] * lit * (.9 + .16 * sin(a + 1.1)), flank = tone[1] * (L + .35);
  float t = abs(mod(a + turn, arc) - arc * .5) * d, other = abs(mod(a - shape[1].y * r + arc * .5, arc) - arc * .5) * d;
  if (shape[1].y > 0.) t = min(abs(mod(a + shape[1].y * r + arc * .5, arc) - arc * .5) * d, other);
  if (shape[1].x > 0.) t = abs(t - shape[1].x * (.25 + .75 * r) * d * .9);
  if (shape[2].x > .5) {                                                 // a closed disc: every slot has a dark edge above and a bright one below
    float cut = max(t - w, max(shape[2].y - r, r - shape[2].z) * R * .84), dome = .84 + .2 * smoothstep(0., .9, r); c = mix(c * .7, flank, aa(-cut - .007)); c = mix(c, face * dome, aa(-cut)); c = mix(c, tone[0] * lit * 1.12, aa(abs(cut - .004) - .0022));
    c = mix(c, flank, .6 * aa(abs(r - shape[2].z - .05) - .008));
  } else { c = mix(c, flank, aa(t - w - .007)); c = mix(c, face, aa(t - w)); c = mix(c, min(tone[0] * lit * 1.28, 1.), .75 * aa(abs(t - w * .62) - .0016)); }
  float lip = shape[1].z; vec3 ring = tone[2] * lit; c = mix(c, tone[1] * .6, aa((lip - .02 - r) * R * .84)); c = mix(c, ring * (.86 + .3 * pow(abs(sin(a + .6)), 3.)), aa((lip - r) * R * .84));
  if (shape[2].w > 0.) { float m = (lip + .945) * .5, q = (fract(a / 6.28318 * shape[2].w) - .5) * 6.28318 / shape[2].w; vec2 b = vec2(r - m, q * r) * R * .84; c = mix(c, tone[1] * .5, aa(length(b + vec2(0., .001)) - .0062)); c = mix(c, min(tone[3] * lit, 1.), aa(length(b) - .0045)); }
  float hub = shape[1].w, five = (fract(a / 6.28318 * 5.) - .5) * 1.256637; c = mix(c, flank, aa((r - hub - .02) * R * .84)); c = mix(c, face, aa((r - hub) * R * .84)); c = mix(c, vec3(.05), aa(length(vec2(r - hub * .74, five * r)) * R * .84 - .0062));
  c = mix(c, tone[1] * .7, aa((r - hub * .46) * R * .84)); c = mix(c, min(tone[3] * lit, 1.), aa((r - hub * .38) * R * .84));
  if (shape[3].x > 0.) { float line = min(abs(r - lip + .012), abs(r - hub - .035)) * R * .84; c = mix(c, tone[3], shape[3].x * (aa(line - .0028) + .5 * smoothstep(.022, 0., line) * (1. - aa(line - .0028)))); c += tone[3] * shape[3].x * .16 * smoothstep(.5, 0., abs(r - .6)); }
  return min(c, 1.);
}
/** The shop designs. r is 0 in the middle and 1 at the edge, L is the light. */
vec3 design(int kit, float r, float a, float L){
  if (kit > 6) return molded(r, a, L);
  float d = r * R * .84; vec3 back = behind(d, a, L), silver = vec3(.8, .82, .85) * (L + .28), c = back;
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
vec4 tireDesign(int kit, float w, float a, float L, float face, float across){
  vec3 rubber = vec3(.105, .11, .115) * (L + .5), white = vec3(.96, .95, .91) * (L + .32), c = rubber; float on = face * aa(.84 - w);
  if (kit > 6) {                                                                               // electric: a smooth flank that lets the air by, a flat tread with thin grooves, and a mark in its own color
    vec3 mark = kit == 7 ? vec3(.16, .62, .58) : kit == 8 ? vec3(.36, .85, .36) : kit == 9 ? vec3(.62, .72, .95) : kit == 10 ? vec3(.1, .8, .95) : kit == 11 ? vec3(.93, .62, .2) : kit == 12 ? vec3(.98, .3, .55) : vec3(.55, 1., .85); float turn = a / 6.28318;
    vec3 smooth1 = vec3(.085, .1, .112) * (L + .55); c = mix(smooth1, smooth1 * 1.5, smoothstep(.03, 0., abs(w - .93)));
    if (face < .5) { c = smooth1 * mix(.35, 1., smoothstep(.02, .045, abs(abs(across) - .4))); if (kit == 11) c *= mix(.35, 1., smoothstep(.06, .12, abs(fract(turn * 24. + step(0., across) * .5) - .5))); }
    float line = abs(w - .9) - (kit == 7 ? .008 : kit == 9 ? .012 : .02), part1 = 1.;
    if (kit == 8) part1 = step(.28, fract(turn * 12.)); else if (kit == 9) line = min(line, abs(w - .945) - .006); else if (kit == 10) part1 = step(fract(turn * 3.), .72); else if (kit == 11) part1 = step(abs(fract(turn * 24.) - .5), .3); else if (kit == 12) { part1 = step(fract(turn * 16. + w * 5.), .5); line = abs(w - .9) - .04; } else if (kit == 13) line = abs(w - .9) - .034;
    if (kit == 13) c = mix(c, vec3(.75, 1., .92), aa(line)); else c = mix(c, mark * (L + .4), aa(line) * part1); on = max(1. - face, on);
  }
  else if (kit == 1) c = mix(c, white, aa(abs(w - .9) - .046));                                   // whitewall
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
/** The rim the car came with, at distance d and angle a. */
vec3 ownRim(float d, float a, float L){
  float rim = R * .84; vec3 metal = vec3(.8, .82, .84) * (L + .28);
  float n = style < .5 ? 0. : style < 1.5 ? 8. : style < 2.5 ? 5. : 10.;
  vec3 k = behind(d, a, L);
  if (n < 1.) {                                                           // a hub cap on a steel wheel, with slots for the air
    float q = (fract(a / 6.28318 * 10.) - .5) * .628318; vec2 h = d * vec2(cos(q), sin(q)) - vec2(rim * .76, 0.); k = mix(metal, metal * .62, aa(abs(d - rim * .62) - .012)); k = mix(k, vec3(.15, .155, .165), aa(length(h * vec2(1.75, 1.)) - rim * .105));
  }
  else { float sp = abs(fract(a / 6.28318 * n) - .5) * 6.28318 / n * d; k = mix(k, metal, aa(sp - (n < 6. ? .046 : style > 3.5 ? .012 + .02 * smoothstep(R * .2, R * .75, d) : .02))); }
  k = mix(k, style > 3.5 ? vec3(.12) : metal * 1.08, aa(rim * (style > 3.5 ? .93 : .9) - d)); k = mix(k, metal, aa(d - rim * .22)); k = mix(k, vec3(.3), aa(abs(d - rim * .22) - .005));
  if (style > 5.5) {                                                      // twin spokes: 6 five pairs cut bright on black, 7 the same all black, 8 six pairs
    float r = d / rim, m5 = style > 7.5 ? 1.0471976 : 1.2566371, t = abs(mod(a + 1.5708, m5) - m5 * .5), pair = abs(t - .1 - .13 * r) * d; bool night = style > 6.5 && style < 7.5; vec3 cutFace = night ? vec3(.27, .28, .3) * (L + .5) : metal;
    k = behind(d, a, L); k = mix(k, vec3(.2, .205, .215) * (L + .3), aa(t * d - (.1 + .13 * r) * d)); k = mix(k, cutFace, aa(pair - .017 - .012 * r)); k = mix(k, night ? cutFace * .8 : metal * .75, aa(.945 - r)); k = mix(k, night ? cutFace : vec3(.17), aa(r - .24)); k = mix(k, metal * (night ? .5 : .9), aa(abs(r - .15) - .012));
  } else if (style > 4.5) k = design(6, d / rim, a, L);                          // crossed wires, as on the racing cars of the sixties
  return k;
}
int shopKit = 0;
/** The rim with depth: spokes with a lit edge and a shadow under them, a bowl that goes in, and a polished barrel. A turning wheel (whirl) shows the average over an arc.
 *  The designs stand here only once, in a loop: a shader with many copies of them takes a slow device seconds to prepare. */
vec3 bowl(vec2 q, float L){
  float d = length(q), a = atan(q.y, q.x), r = d / (R * .84), wall = step(.945, r), rim = R * .84, still = step(whirl, 0.); vec3 w = vec3(.3, .59, .11), k = vec3(0.), far = vec3(0.); vec2 to = q + vec2(-.0022, .0052) * (R / .36);
  for (int i = 0; i < 10; i++) {
    if (i > 1 && still > .5) break; float e = mix(d, rim * .985, wall), b = a + whirl * float(i) / 9.; bool edge = i == 1 && still > .5; if (edge) { if (wall > .5) break; e = length(to); b = atan(to.y, to.x); }
    vec3 v = shopKit > 0 ? design(shopKit, e / rim, b, L) : ownRim(e, b, L); if (edge) far = v; else k += v;
  }
  if (still < .5) k /= 10.;
  if (wall > .5) { float up = -q.y / max(d, 1e-4), lip = smoothstep(.966, .972, r); return k * mix(.34 + .5 * smoothstep(-.5, 1., up) + .3 * pow(max(up, 0.), 8.), 1.08 + .18 * smoothstep(.2, 1., -up), lip) + mix(0., .1, lip) * smoothstep(.5, 1., -up); }
  if (still > .5) k = clamp(k + (dot(k, w) - dot(far, w)) * vec3(.3), 0., 1.);
  return k * mix(.8, 1.06, smoothstep(.15, .95, r)) * (.94 + .12 * sin(a * 2. + .8));
}
void main(){
  vec3 m = N(); float L = light(m); vec2 q = p.xy; float d = length(q), a = atan(q.y, q.x), face = step(d, R * .966), seen = step(0., p.z * outer);   // shop designs stay off the inner side
  vec3 c = vec3(.105, .11, .115) * (L + .5);
  c = vec3(.07, .073, .08) * (L + .5);                                       // rubber: a round shoulder, thin rings, our own name in it, and grooves on the tread
  float rim = R * .84, w1 = d / R;
  if (face > .5) { c *= 1. + .55 * smoothstep(.05, .0, abs(w1 - .915)) * smoothstep(-.4, 1., q.y / max(d, 1e-4)); c = mix(c, vec3(.15), .7 * aa(abs(w1 - .955) * R - .0012)); c = mix(c, vec3(.13), .7 * aa(abs(w1 - .868) * R - .0014)); float word1 = w1 > .876 && w1 < .948 ? texture2D(letters, vec2(fract((p.z > 0. ? -a : a) / 6.28318), (w1 - .872) / .08)).r : 0.; if (whirl <= 0.) c = mix(c, vec3(.19, .195, .205) * (L + .4), word1 * .55); }
  else { float z = p.z / .19, cut1 = min(abs(abs(z) - .26), abs(abs(z) - .62)); c *= mix(.3, 1., smoothstep(.03, .06, cut1)); if (whirl <= 0.) c *= mix(.55, 1., smoothstep(.05, .12, abs(fract(a / 6.28318 * 44. + z * .35 * sign(z)) - .5) + step(abs(z), .3))); }
  float in1 = aa(d - rim) * face; vec3 disc = vec3(.045, .048, .054); shopKit = layer == 2 ? kit : layer == 9 ? rimKit : 0; if (in1 > 0.) { if (seen > .5) disc = bowl(q, L); c = mix(c, disc, in1); }
  if (layer == 2) { gl_FragColor = vec4(disc, in1 * seen); return; }
  int tread = layer == 3 ? kit : layer == 9 ? tireKit : 0;
  if (tread > 0) { vec4 t = tireDesign(tread, d / R, a, L, face, p.z / .17); t.a *= max(seen, 1. - face); if (layer == 3) { gl_FragColor = t; return; } c = mix(c, t.rgb, t.a); }
  emit(min(c, 1.), 1., .2, 0.);
}`;

export const eye = new THREE.Vector3(), layer = { value: 0 }, kit = { value: 1 }, ghost = { value: 0 }, tint = { value: new THREE.Color(1, 1, 1) };
/** What the player fitted, for layer 9. */
export const live = { paint: { value: new THREE.Vector3(1, 1, 1) }, film: { value: new THREE.Vector4(0, 0, 0, 0) }, lampOn: { value: 0 }, rimKit: { value: 0 }, /** The numbers of a rim from rims.js. */ shape: { value: noMold.shape }, tone: { value: noMold.tone }, tireKit: { value: 0 }, skin: { value: null }, skinned: { value: 0 }, /** Over which arc the spokes are smeared, see roll.js. */ whirl: { value: 0 } };
/** Dots per metre in the drawn panels. The game uses less, to be kind to the memory of a phone. */
export const detail = { value: 1000 };
/** More than 1 for photographs: drawn panels stay sharp at a flat angle. It costs a browser without a graphics card half its speed, so the live cars go without. */
export const crisp = { value: 1 };
export const mat = (fragmentShader, u, shared = {}) => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader, side: THREE.DoubleSide, uniforms: { layer, kit, ghost, tint, ...live, dressed: { value: 0 }, span: { value: new THREE.Vector4(0, 1, 0, 1) }, wide: { value: 1 }, lamps: { value: null }, over: { value: null }, overLamps: { value: null }, frameTop: { value: new THREE.Vector4(0, 0, 1, 1) }, topped: { value: 0 }, eye: { value: eye }, drawn: { value: 0 }, ink: { value: null }, shade: { value: null }, frame: { value: new THREE.Vector4(0, 0, 1, 1) }, ...Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v?.isTexture || v?.isVector4 ? v : Array.isArray(v) ? (v.length === 4 ? new THREE.Vector4(...v) : new THREE.Vector2(...v)) : v }])), ...shared } });

/** A canvas measured in car units with y up. */
function sheet(x, y, w, h, fill) {
  const S = detail.value, cv = document.createElement("canvas"); cv.width = w * S; cv.height = h * S;
  const g = cv.getContext("2d"); if (fill) { g.fillStyle = fill; g.fillRect(0, 0, cv.width, cv.height); }
  g.setTransform(S, 0, 0, -S, -x * S, (y + h) * S);
  return { g, frame: new THREE.Vector4(x, y, w, h), texture: () => { const t = new THREE.CanvasTexture(cv); t.premultiplyAlpha = !fill; t.anisotropy = crisp.value > 1 ? 8 : fill ? 1 : 2; t.minFilter = THREE.LinearMipmapLinearFilter; return t; } };
}
function drawnPanels(c) {
  if (!c.panels && !c.face && !c.art && !c.stock) return { body: {}, cabin: {} };
  const o = outline(c), art = c.art ?? (c.stock ? { draw: (x) => stockFace(pens(x), c.stock), drawCabin: stockCabin(c.stock) } : c.face ? { draw: (x) => electric(pens(x), c.face), drawCabin: c.face.blind ? blind(c.face) : undefined } : panels[c.panels]), ink = sheet(0, 0, o.length, 1.4), shade = sheet(0, 0, o.length, 1.4, "#808080"), lamps = sheet(0, 0, o.length, 1.4, "#000"), [a, b] = [c.cabin.roof[0][0], c.cabin.roof.at(-1)[0]], cab = sheet(a, 0.9, b - a, c.high ?? 0.9);
  const place = { ...o, wheels: c.wheels, wheelR: c.wheelR }, deck = curve(c.top), above = {}, high = (id) => (above[id] ??= sheet(c.ends[0], 0, c.ends[1] - c.ends[0], 1.1));
  if (art.draw) art.draw({ ...place, ink: ink.g, shade: shade.g, lamps: lamps.g, ends: c.ends, high: (id) => high(id).g, noseTop: deck(c.ends[1]), tailTop: deck(c.ends[0]) }); else { art.drawBody(ink.g, shade.g, place); art.drawLamps(lamps.g, o); }
  cab.g.translate(0, c.cabin.belt * (1 - c.loft)); cab.g.scale(1, c.loft);   // the windows grow with a taller cabin
  const drawCabin = c.drawCabin ?? art.drawCabin; drawCabin?.(cab.g, c.scaleX, { tall: c.tall, belt: c.cabin.belt, roof: c.cabin.belt + (Math.max(...c.cabin.roof.map((q) => q[1])) - c.cabin.belt) / c.loft });
  return { body: { drawn: 1, ink: ink.texture(), shade: shade.texture(), lamps: lamps.texture(), frame: ink.frame, ...(above.ink ? { topped: 1, over: above.ink.texture(), overLamps: high("lamps").texture(), frameTop: above.ink.frame } : { topped: 0 }) }, cabin: drawCabin ? { drawn: 1, ink: cab.texture(), frame: cab.frame } : {} };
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
/** Tells shell.js the color of a part without its shader. No color means the paint of the car. */
const plainly = (m, flat, dim = 1) => { m.userData = { flat, dim }; return m; };
export const painted = (dim = 1) => plainly(mat(common + `void main(){ vec3 m = N(); emit(vec3(0.), 0., coat(m) * ${dim.toFixed(2)}, gloss(m)); }`, {}, kitGhost), null, dim);
export const colored = (r, g, b, shine = 0.5) => plainly(mat(common + `void main(){ vec3 m = N(); emit(min(vec3(${[r, g, b].map((v) => v.toFixed(3))}) * (light(m) + .3) + gloss(m) * ${shine.toFixed(2)}, 1.), 1., .2, 0.); }`, {}, kitGhost), [r, g, b]);
/** A shape cut from a plate: points in x and z for a flat one, x and y for an upright one. */
const cut = (pts, depth, bevel, flat) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 }); g.translate(0, 0, bevel); if (flat) g.rotateX(-Math.PI / 2); return g; };
export const place = (geometry, material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); return m; };
export const tube = (pts, r, material, closed = false) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed, "catmullrom", 0.12), 80, r, 12, closed), material);
export const softBox = (x, y, z, r = 0.02) => cut([[-x / 2 + r, -y / 2 + r], [x / 2 - r, -y / 2 + r], [x / 2 - r, y / 2 - r], [-x / 2 + r, y / 2 - r]], z, r).translate(0, 0, -z / 2);

/** Body kits. They only ever add to a car, so each one is an overlay that is hidden correctly by the car itself. Nothing is made until you ask for it: a car wears one kit at most. */
export function kitsOf(c) {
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
  const make = (...f) => (g = new THREE.Group()) => { f.forEach((h) => h(g)); return g; };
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
/** All of them at once. */
export const bodyKits = (c) => Object.fromEntries(Object.entries(kitsOf(c)).map(([id, make]) => [id, make()]));

/** What the lamps show in each design. pods adds four round lamps on the nose. The neon sets wear the LED lamps plus the glow on the ground, which gets its color in the browser. */
export const lightKits = {
  retro: { tint: [1, 0.8, 0.12] }, led: { tint: [0.93, 0.98, 1] }, xenon: { tint: [0.35, 0.62, 1] }, rally: { tint: [1, 0.95, 0.8], pods: true },
};
export function podLamps(c, g = new THREE.Group()) {
  const b = c.ends[1] + 0.03, y = curve(c.top)(b) + 0.03, body = mat(common + "void main(){ gl_FragColor = ghost > .5 ? vec4(0.) : vec4(vec3(.13, .135, .145) * (light(N()) + .4), 1.); }", {});
  const lens = mat(common + "void main(){ float d = length(p.xy); gl_FragColor = vec4(mix(vec3(1., .86, .42), vec3(1., 1., .93), smoothstep(.09, .02, d)), 1.); }", {});
  g.add(tube([[b - 0.01, y - 0.08, -c.half * 0.66], [b - 0.01, y - 0.08, c.half * 0.66]], 0.024, body));
  for (const z of [-0.6, -0.2, 0.2, 0.6]) { const shell = new THREE.CylinderGeometry(0.105, 0.075, 0.1, 40).rotateZ(-Math.PI / 2); g.add(place(shell, body, b, y, z * c.half)); const glass = new THREE.Mesh(new THREE.CircleGeometry(0.088, 40), lens); glass.rotation.y = Math.PI / 2; glass.position.set(b + 0.052, y, z * c.half); g.add(glass); }
  return g;
}
export function neonGround(c) {
  const [a, b] = c.ends, m = new THREE.ShaderMaterial({ blending: THREE.NoBlending, depthWrite: false, uniforms: { h: { value: new THREE.Vector2((b - a) / 2 - 0.1, c.half - 0.05) }, },
    vertexShader: "varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 q; uniform vec2 h; void main(){ vec2 d = abs(q) - h + .3; float s = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .3, f = 1. - clamp((s + .05) / .43, 0., 1.); gl_FragColor = vec4(vec3(1.), f * (1.6 - .6 * f) * .92); }" });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(b - a + 1.4, c.half * 2 + 1.4), m); mesh.position.set((a + b) / 2, 0.003, 0); mesh.renderOrder = 1; return mesh;
}

/** How big the panels of a livery are on this car, in metres: tail, nose, sill, roof, half the width, belt line, where the cabin begins and ends, and how far down the paint goes. */
export const spanOf = (c) => [c.ends[0], c.ends[1], c.sill, Math.max(...c.cabin.roof.map((q) => q[1])) + c.crown, c.half + c.flare + 0.02, c.cabin.belt, c.cabin.roof[0][0], c.cabin.roof.at(-1)[0], c.twoTone ? c.sill + (curve(c.top)(0) - c.sill) * 0.5 : c.sill];

/** Where the hood begins and ends, and the lid behind: metres on the car. A nose or a tail that is too short has none. */
const seamsOf = (c) => { const [a, b] = c.ends, from = c.cabin.roof[0][0], to = c.cabin.roof.at(-1)[0], hood = b - to > 0.3, lid = from - a > 0.22 && !c.bed; return [hood ? to + 0.012 : 9, hood ? b - 0.1 : 8, lid ? a + 0.07 : 9, lid ? from - 0.012 : 8]; };

/** The back window of an electric car ends where its roof begins to lie flat: a long one on a sloping tail, an upright one on a square car. */
function hindGlass(k) {
  const top = curve(k.roof), peak = Math.max(...k.roof.map((q) => q[1])), a = k.roof[0][0], at = (part) => { for (let x = a; x < a + 1.2; x += 0.01) if (top(x) > k.belt + (peak - k.belt) * part) return x; return k.glass[0]; }, x = at(0.86);
  return x - a > 0.46 ? x + 0.05 : at(0.74) + 0.045;                      // an upright one stops under the little wing
}

/** What only a stock car has: the blade on the tail, the splitter, the skirts, the pipes at the side, and the little things on the roof. */
function stockParts(g, c, plain) {
  const [a, b] = c.ends, w = c.half * 0.9, x = a + 0.13, deck = curve(c.top)(x) + c.crown * 0.35, up = c.stock === "ram" ? 0.24 : 0.21, dark = colored(0.075, 0.08, 0.088, 0.5), steel = colored(0.66, 0.69, 0.72, 0.9), hole = colored(0.02, 0.02, 0.024, 0);
  g.add(place(cut([[-0.09, up], [-0.066, up + 0.012], [0.05, 0.012], [0.05, -0.05], [-0.0, -0.05]], w * 2, 0.008), plain, x, deck, -w));                                                              // the blade
  for (const s of [-1, 1]) g.add(place(cut([[-0.105, up + 0.022], [0.0, up * 0.72], [0.12, -0.02], [-0.03, -0.05]], 0.022, 0.006), dark, x, deck, s * w - 0.011)); for (const z of [-0.6, -0.2, 0.2, 0.6]) g.add(place(cut([[-0.03, up * 0.78], [0.02, 0.05], [0.13, -0.02], [0.02, -0.03]], 0.016, 0.005), steel, x + 0.045, deck, z * w - 0.008));
  g.add(place(cut([[-0.3, 0.028], [0.05, 0.028], [0.085, 0.012], [0.07, -0.006], [-0.3, -0.006]], c.half * 1.72, 0.008), dark, b - 0.05, 0.085, -c.half * 0.86));                                      // the splitter
  const s0 = c.wheels[0] + c.wheelR + 0.07, s1 = c.wheels[1] - c.wheelR - 0.07; for (const s of [-1, 1]) {
    g.add(place(softBox(s1 - s0, 0.055, 0.07, 0.012), dark, (s0 + s1) / 2, c.sill + 0.005, s * (c.half + 0.012)));
    // Two pipes come out right in front of the back wheel.
    for (const d of [0, 0.115]) { const pipe = (r, long, m, out) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, long, 28), m); t.rotation.set(Math.PI / 2, 0, 0); t.position.set(s0 + 0.12 + d, c.sill + 0.075, s * (c.half + out)); g.add(t); }; pipe(0.043, 0.12, steel, 0.018); pipe(0.032, 0.125, hole, 0.0205); }
  }
  const k = c.cabin, roof = curve(k.roof), rx = k.glass[0] + 0.1; for (const s of [-1, 1]) g.add(place(cut([[-0.1, 0.0], [-0.02, 0.01], [0.04, 0.004], [0.04, -0.02], [-0.1, -0.02]], 0.2, 0.004), dark, rx, roof(rx) + c.crown * 0.82, s * 0.24 - 0.1));             // the flaps that keep it on the ground
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.22, 10), dark), mx = k.glass[1] - 0.06; mast.position.set(mx, roof(mx) + c.crown + 0.1, 0.22); mast.rotation.z = 0.22; g.add(mast);
  if (c.stock === "ram") { const y = curve(c.top)((a + k.roof[0][0]) / 2) + c.crown; g.add(place(softBox(0.012, 0.012, c.half * 1.5, 0.004), dark, k.roof[0][0] - 0.05, y)); }
}
export function build(c) {
  const art = drawnPanels(c), size = spanOf(c), dress = { dressed: 1, span: new THREE.Vector4(...size.slice(0, 4)), wide: size[4] };
  const g = new THREE.Group(), k = c.cabin, xs = k.roof.map((q) => q[0]);
  const P = [...k.pillars, 9, 9, 9, 9].slice(0, 4);
  const body = { ends: c.ends, wheels: c.wheels, doors: [k.pillars.at(-1) ?? k.glass[0] + 0.02, Math.min(k.glass[1] + 0.34, c.wheels[1] - c.wheelR - 0.12)], bed: c.bed ?? [1, -1], sill: c.sill, wheelR: c.wheelR, halfW: c.half, lamp: { round: 0, square: 1, wide: 2 }[c.lamp], grille: { none: 0, bars: 1, oval: 2, deep: 3, intake: 4 }[c.grille], tail: { round: 0, square: 1, bar: 2, quad: 3, triple: 4 }[c.tail], twoTone: c.twoTone, stripe: c.stripe, neat: c.neat ? 1 : 0, belt: k.belt, seams: seamsOf(c), ...art.body };
  g.add(new THREE.Mesh(bodyGeometry(c), mat(bodyFragment, { ...body, ...dress })));
  const cab = mat(cabinFragment, { glass: c.neat ? [hindGlass(k), k.glass[1]] : k.glass, low: [curve(c.top)(xs[0]), curve(c.top)(xs.at(-1))], pillars: P, tower: c.tower ? new THREE.Vector4(c.tower[0] * c.tall, k.belt + (c.tower[1] * c.tall - k.belt) * c.loft, c.tower[2], k.roof[0][0] + 0.13) : new THREE.Vector4(), belt: k.belt, whiteRoof: c.whiteRoof, ...art.cabin, ...dress });
  g.add(new THREE.Mesh(cabinGeometry(c), cab));
  const plain = plainly(mat(common + "void main(){ vec3 m = N(); emit(vec3(0.), 0., coat(m), gloss(m)); }", dress), null);
  const inside = new THREE.Mesh(new THREE.BoxGeometry(c.ends[1] - c.ends[0] - 0.3, c.bed ? 0.28 : 0.5, (c.half - c.tire - 0.02) * 2), mat(common + "void main(){ emit(vec3(.05, .055, .06), 1., .1, 0.); }", {}));
  inside.position.y = c.sill + (c.bed ? 0.17 : 0.28); g.add(inside); const chassis = [inside];
  if (c.bed) for (const s of [-1, 1]) { const box = new THREE.Mesh(softBox(c.wheelR * 1.9, c.wheelR * 1.3, c.tire - 0.08, 0.05), mat(common + "void main(){ emit(vec3(.1, .105, .115) * (light(N()) + .2), 1., 1., 0.); }", {})); box.position.set(c.wheels[0], c.sill + c.wheelR * 0.98, s * (c.half - 0.13 - c.tire / 2)); g.add(box); }          // blocks the view through the wheel arches
  if (c.spoiler === 2) {                                   // one hoop across the whole tail, growing out of the flanks
    const x = c.ends[0] + 0.15, foot = curve(c.top)(x) - 0.1, w = c.half * 0.93, up = 0.3;
    g.add(place(cut([[-0.16, 0.03], [-0.13, 0.05], [0.09, 0.016], [0.14, -0.012], [0.12, -0.024], [-0.04, -0.018]], w * 2, 0.012), plain, x, foot + up, -w));
    for (const s of [-1, 1]) g.add(place(cut([[-0.15, up + 0.03], [0.11, up - 0.005], [0.36, 0.03], [0.36, -0.02], [-0.13, -0.02]], 0.05, 0.016), plain, x, foot, s * (w - 0.03) - 0.025));
  } else if (c.spoiler) { const deck = curve(c.top)(c.ends[0] + 0.2);
    const w = c.half * 0.82, x = c.ends[0] + 0.17, y = deck + 0.21; g.add(place(cut([[-0.13, 0.034], [-0.105, 0.05], [0.04, 0.026], [0.105, -0.006], [0.1, -0.02], [-0.02, -0.014]], w * 2, 0.008), plain, x, y, -w));
    for (const z of [-1, 1]) { g.add(place(cut([[-0.045, y - deck], [0.04, y - deck - 0.01], [0.1, -0.06], [-0.02, -0.06]], 0.034, 0.008), plain, x, deck, z * w * 0.6 - 0.017)); g.add(place(cut([[-0.14, 0.066], [-0.02, 0.06], [0.115, 0.005], [0.11, -0.036], [-0.12, -0.044]], 0.022, 0.007), plain, x, y, z * w - 0.011)); }
  }
  // A small edge at the back of the roof, on the lid, or grown out of the tail as one hoop.
  if (c.lip === "roof") { const from = k.roof.findIndex((q) => q[1] > Math.max(...k.roof.map((r) => r[1])) - 0.12), [x, y] = k.roof[from]; g.add(place(cut([[-0.15, -0.045], [-0.14, -0.03], [0.12, 0.022], [0.14, 0], [-0.02, -0.055]], k.half * 1.4, 0.01), plain, x - 0.02, y + 0.005, -k.half * 0.7)); }
  if (c.lip === "deck") { const x = c.ends[0] + 0.12, w = c.half * 0.8; g.add(place(cut([[-0.08, 0.018], [-0.06, 0.036], [0.12, -0.01], [0.12, -0.05], [-0.05, -0.05]], w * 2, 0.012), plain, x, curve(c.top)(x) + c.crown * 0.6, -w)); }
  if (c.lip === "tail") { const x = c.ends[0] + 0.13, foot = curve(c.top)(x), w = c.half * 0.88; g.add(place(cut([[-0.13, 0.02], [-0.11, 0.04], [0.08, 0.02], [0.11, -0.006], [-0.02, -0.014]], w * 2, 0.012), plain, x, foot + 0.095, -w)); for (const s of [-1, 1]) g.add(place(cut([[-0.12, 0.11], [0.08, 0.095], [0.24, -0.02], [-0.1, -0.05]], 0.05, 0.016), plain, x, foot, s * (w - 0.03) - 0.025)); }
  if (c.hood) {
    const from = k.roof.at(-1)[0], b = c.ends[1], len = clamp((b - from) * 0.5, 0.2, 0.34), x = from + (b - from) * 0.42, y = curve(c.top)(x) + c.crown, solid = (r, v, bl, shine) => plainly(mat(common + `void main(){ vec3 m = N(); emit(min(vec3(${r}, ${v}, ${bl}) * (light(m) + .3) + gloss(m) * ${shine}, 1.), 1., .2, 0.); }`, {}), [+r, +v, +bl]);
    if (c.hood === "bulge") g.add(place(cut([[-len * 0.9, -0.05], [len * 0.95, -0.06], [len * 0.7, 0.03], [-len * 0.5, 0.055], [-len * 0.9, 0.02]], 0.46, 0.025), plain, x, y, -0.23));
    if (c.hood === "scoop") { g.add(place(cut([[-len / 2, -0.06], [len / 2 - 0.03, -0.06], [len / 2 - 0.02, 0.06], [len / 2 - 0.1, 0.082], [-len / 2, 0.01]], 0.42, 0.022), plain, x, y, -0.21)); g.add(place(softBox(0.03, 0.055, 0.33, 0.012), solid("0.03", "0.03", "0.035", "0."), x + len / 2 - 0.012, y + 0.018)); }
    if (c.hood === "blower") { const steel = solid("0.62", "0.65", "0.69", ".7"), dark = solid("0.12", "0.125", "0.135", ".4");   // the case, its ribs, and the box of air intakes on top
      g.add(place(softBox(0.36, 0.05, 0.5, 0.015), dark, x, y)); g.add(place(softBox(0.3, 0.15, 0.36, 0.03), steel, x - 0.01, y + 0.08)); for (const q of [-0.09, -0.03, 0.03, 0.09]) g.add(place(softBox(0.022, 0.17, 0.375, 0.008), steel, x + q, y + 0.082));
      g.add(place(cut([[-0.15, 0], [0.12, 0], [0.18, 0.13], [0.1, 0.15], [-0.15, 0.08]], 0.4, 0.018), steel, x, y + 0.16, -0.2)); for (const z of [-0.12, 0, 0.12]) g.add(place(softBox(0.03, 0.075, 0.095, 0.012), solid("0.75", "0.12", "0.09", ".3"), x + 0.155, y + 0.232, z)); }
  }
  if (c.stock) stockParts(g, c, plain);
  if (c.rails) {
    const dark = c.rails === 2 ? colored(0.72, 0.75, 0.78, 0.6) : plainly(mat(common + "void main(){ emit(vec3(.2, .21, .22) * (light(N()) + .4), 1., .2, 0.); }", {}), [0.2, 0.21, 0.22]), roof = curve(k.roof), from = k.glass[0] + 0.12, to = k.glass[1] - 0.02;
    for (const s of [-1, 1]) {
      const path = new THREE.CatmullRomCurve3(range(0, 1, 12).map((t) => { const x = from + (to - from) * t; return new THREE.Vector3(x, roof(x) + 0.022 * Math.min(1, 6 * Math.min(t, 1 - t)), s * (cabinHalf(c, plan(c))(x) * k.tumble - 0.12)); }));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 40, 0.016, 10), dark));
    }
  }
  if (c.spare) { const x = c.ends[0] - 0.035, y = curve(c.top)(c.ends[0]) - 0.17, disc = (r, d, m, off) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, d, 48), m); w.rotation.z = Math.PI / 2; w.position.set(x - off, y, 0); g.add(w); }; disc(0.215, 0.13, colored(0.1, 0.105, 0.115, 0.35), 0); disc(0.16, 0.03, painted(0.95), 0.07); }   // on the back door
  if (c.fin) { const roof = curve(k.roof), x = k.glass[0] + 0.24, y = roof(x) + c.crown; g.add(place(cut([[-0.07, -0.03], [0.1, -0.03], [0.06, 0.012], [-0.045, 0.062], [-0.07, 0.05]], 0.034, 0.01), plain, x, y, -0.017)); }
  for (const s of [-1, 1]) { const mirror = new THREE.Mesh(mirrorShape, c.mirrors ? colored(0.1, 0.105, 0.115, 0.5) : plain); mirror.position.set(k.glass[1] + 0.2, k.belt + 0.1, s * (cabinHalf(c, plan(c))(k.glass[1] + 0.2) + 0.08)); g.add(mirror);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.1), mat(common + "void main(){ emit(vec3(.1, .105, .11) * (light(N()) + .4), 1., .2, 0.); }", {})); foot.position.copy(mirror.position).add(new THREE.Vector3(0, -0.065, -s * 0.05)); g.add(foot); }
  const R = c.wheelR, h = c.tire / 2, deep = Math.min(0.075, h * 0.5), tire = new THREE.LatheGeometry([[0, -h + 0.05], [0.8, -h + 0.05], [0.845, -h + 0.012], [0.9, -h], [0.95, -h + 0.006], [0.985, -h + 0.026], [1, -h + 0.055], [1, h - 0.055], [0.985, h - 0.026], [0.95, h - 0.006], [0.9, h], [0.845, h - 0.01], [0.838, h - 0.006], [0.815, h - 0.01], [0.796, h - deep], [0.5, h - deep * 1.05], [0.24, h - deep * 0.72], [0.2, h - deep * 0.5], [0, h - deep * 0.45]].map(([x, y]) => new THREE.Vector2(x * R, y)), 80);
  tire.rotateX(Math.PI / 2); const other = tire.clone().scale(1, 1, -1); { const q = other.index; for (let i = 0; i < q.count; i += 3) { const a = q.getX(i); q.setX(i, q.getX(i + 1)); q.setX(i + 1, a); } }
  for (const x of c.wheels) for (const s of [-1, 1]) { const m = new THREE.Mesh(s > 0 ? tire : other, mat(wheelFragment, { R, style: c.rim, outer: s, letters })); m.position.set(x, R, s * (c.half + c.flare - h - c.tuck)); g.add(m); chassis.push(m); }
  // Mirrors and wings tell the livery where they are on the car, not where they are on themselves.
  for (const m of g.children) if (m.material === plain) { m.updateMatrix(); m.geometry = m.geometry.clone().applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); }
  g.userData.chassis = chassis; return g;
}

export function shadow(c) {                                       // soft contact shadow, drawn first, only in layer 1
  const [a, b] = c.ends, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: new THREE.Vector2((b - a) / 2, c.half) } },
    vertexShader: "varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 q; uniform vec2 h; void main(){ vec2 d = abs(q) - h + .22; float s = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .16; gl_FragColor = vec4(.08, .1, .1, .42 * (1. - smoothstep(-.16, .16, s))); }" });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(b - a + 1, c.half * 2 + 1), m);
  mesh.rotation.x = -Math.PI / 2; mesh.position.set((a + b) / 2, 0.002, 0); mesh.renderOrder = -1; return mesh;
}

