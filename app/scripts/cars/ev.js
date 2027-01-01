// One generator for all electric cars. The letter in the id (ev-s-byd-atto-3) picks a silhouette, and the rest of the id bends it a little, so no two are the same.
// The petrol cars of the dealers (ic-s-toyota-rush) are made here too, with the words and extra shapes of gas.js.
// There are only numbers here and nothing of three.js, so the page can draw a simple outline with them too.
import { gasLooks, gasShapes } from "./gas.js";
const shapes = {
  ...gasShapes,
  h: { way: "small", length: 3.95, tall: 1.05, squash: 0.6, wheels: [-1.22, 1.25], half: 0.83, corner: 0.13, round: 0.56, flare: 0.03, sill: 0.15, rim: 4, lip: "roof",
    top: [[-1, 0.96], [-0.7, 1.0], [0.3, 0.97], [0.72, 0.92], [1, 0.8]], belt: 0.95, tumble: 0.82, roof: [[-0.97, 0.99], [-0.88, 1.32], [-0.74, 1.47], [-0.2, 1.52], [0.06, 1.48], [0.2, 1.38], [0.68, 0.95]], glass: [-0.8, 0.14], pillars: [-0.18] },
  s: { way: "big", length: 4.5, tall: 0.94, squash: 0.59, wheels: [-1.34, 1.38], half: 0.87, corner: 0.11, round: 0.48, flare: 0.05, sill: 0.22, rim: 7, lip: "roof", rails: 1,
    top: [[-1, 1.12], [-0.5, 1.14], [0.35, 1.12], [0.75, 1.08], [1, 0.97]], belt: 1.08, tumble: 0.84, roof: [[-0.96, 1.14], [-0.87, 1.47], [-0.76, 1.64], [-0.4, 1.72], [0.0, 1.71], [0.16, 1.62], [0.6, 1.12]], glass: [-0.78, 0.12], pillars: [-0.12] },
  m: { way: "van", length: 4.85, tall: 0.86, squash: 0.58, wheels: [-1.42, 1.5], half: 0.88, corner: 0.09, round: 0.44, flare: 0.02, sill: 0.16, rim: 4, lip: "roof",
    top: [[-1, 1.13], [-0.4, 1.13], [0.4, 1.1], [0.78, 1.04], [1, 0.93]], belt: 1.06, tumble: 0.87, roof: [[-0.97, 1.15], [-0.93, 1.55], [-0.84, 1.77], [-0.5, 1.86], [0.1, 1.85], [0.28, 1.74], [0.76, 1.08]], glass: [-0.87, 0.24], pillars: [-0.02, -0.46] },
  d: { way: "plain", length: 4.75, tall: 1.02, squash: 0.57, wheels: [-1.4, 1.45], half: 0.87, corner: 0.15, round: 0.6, flare: 0.04, sill: 0.13, rim: 4, lip: "deck",
    top: [[-1, 0.95], [-0.72, 1.01], [0.2, 0.95], [0.66, 0.88], [1, 0.73]], belt: 0.93, tumble: 0.78, roof: [[-0.86, 1.0], [-0.5, 1.29], [-0.24, 1.39], [0.04, 1.38], [0.18, 1.29], [0.6, 0.92]], glass: [-0.52, 0.12], pillars: [-0.16] },
  v: { way: "van", length: 4.95, tall: 0.86, squash: 0.57, wheels: [-1.4, 1.48], half: 0.88, corner: 0.08, round: 0.42, flare: 0.01, sill: 0.17, rim: 1,
    top: [[-1, 1.14], [0.6, 1.13], [1, 1.02]], belt: 1.09, tumble: 0.9, roof: [[-0.98, 1.16], [-0.96, 1.62], [-0.9, 1.88], [-0.6, 1.95], [0.3, 1.94], [0.52, 1.8], [0.93, 1.09]], glass: [-0.9, 0.47], pillars: [0.18, -0.36] },
  b: { way: "bus", length: 5.6, tall: 0.86, squash: 0.55, wheels: [-1.7, 1.75], half: 0.9, corner: 0.07, round: 0.36, flare: 0.0, sill: 0.17, rim: 1, mirrors: 1,
    top: [[-1, 1.16], [1, 1.14]], belt: 1.12, tumble: 0.94, roof: [[-0.99, 1.18], [-0.98, 1.85], [-0.93, 2.08], [-0.7, 2.13], [0.7, 2.13], [0.86, 2.04], [0.98, 1.16]], glass: [-0.92, 0.82], pillars: [0.42, -0.02, -0.46] },
  c: { way: "low", length: 4.6, tall: 1.03, wheels: [-1.32, 1.4], half: 0.9, corner: 0.17, round: 0.62, flare: 0.07, sill: 0.14, rim: 8, lip: "deck",
    top: [[-1, 0.93], [-0.72, 0.99], [0.1, 0.92], [0.62, 0.84], [1, 0.66]], belt: 0.9, tumble: 0.76, roof: [[-0.86, 0.98], [-0.42, 1.23], [-0.16, 1.31], [0.04, 1.29], [0.17, 1.21], [0.6, 0.88]], glass: [-0.48, 0.1], pillars: [-0.18] },
};
const hash = (text) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ (h >>> 13)) >>> 0; };
/** What each car is known for: its real length and height in meters, its lamps, its mouth, its tail lamps, and extras. The variants of a car share a line.
 * Extras: q square, f a tail that slopes like that of a coupe, k dark plastic around the wheels, s a spare wheel on the tail, w a white roof, 2 two doors, r rails, o an open sports car's low screen. */
const looks = Object.fromEntries(`byd-atto-1 3.93 1.59 slant low bar;byd-dolphin 4.29 1.57 eye low bar w;byd-atto-3 4.46 1.62 bar low bar r;byd-sealion-7 4.83 1.62 slant low bar f;byd-m6 4.71 1.69 bar chrome bar;byd-seal 4.80 1.46 slant low bar f
denza-d9 5.25 1.92 slim chrome upright;seres-e1 3.03 1.64 round smooth round 2;wuling-air-ev 2.97 1.63 bar smooth bar 2w;wuling-aira-ev 3.06 1.62 round smooth box 2w;wuling-binguo-ev 3.95 1.58 round smooth round w;wuling-cloud-ev 4.30 1.65 bar smooth bar;wuling-darion-ev 4.91 1.77 split low bar;wuling-eksion-ev 4.75 1.68 split low bar kr
hyundai-ioniq-5 4.64 1.61 pixel low pixel qk;hyundai-ioniq-6 4.86 1.50 pixel smooth pixel f;hyundai-ioniq-9 5.06 1.79 pixel low upright k;hyundai-kona-electric 4.36 1.58 line low bar k;hyundai-staria-electric 5.25 1.99 line grid upright
aion-y-plus 4.54 1.65 slim smooth bar q;aion-v 4.61 1.69 box low box qk;aion-i60 4.69 1.66 slim low bar;aion-ut 4.27 1.58 eye smooth box;aion-hyptec-ht 4.94 1.70 slim low bar f
vinfast-vf-3 3.19 1.62 box chrome box qks2;vinfast-vf-5 3.97 1.58 wing low wing k;vinfast-vf-e34 4.30 1.61 wing low wing;vinfast-vf-6 4.24 1.59 wing low wing k;vinfast-vf-7 4.55 1.64 wing low wing f;vinfast-limo-green 4.74 1.73 wing chrome wing;vinfast-vf-mpv-7 4.74 1.73 wing low wing
xpeng-g6 4.75 1.65 line smooth bar f;xpeng-x9 5.29 1.79 line smooth bar f;xpeng-p7 4.89 1.45 line smooth bar f;leapmotor-b10 4.52 1.66 slim smooth bar;leapmotor-c10 4.74 1.68 bar smooth bar
zeekr-x 4.45 1.57 split low bar qk;zeekr-009 5.21 1.85 split grid upright q;neta-v-ii 4.07 1.54 eye smooth bar k;neta-x 4.62 1.63 slim smooth bar;smart-1 4.27 1.64 bar smooth bar w;smart-3 4.40 1.56 bar low bar fw
icaur-v23 4.22 1.85 round slots box qks;lepas-e4 4.36 1.64 slim chrome bar k;lepas-e6 4.55 1.68 slim chrome bar kr;aletra-l8-ev 4.80 1.70 bar smooth bar;polytron-g3 4.72 1.72 split low bar;mab-niaga-ev-medium-bus 7.00 2.90 box low box;mab-niaga-ev-box-ev 6.40 2.80 box low box
kia-ev6 4.70 1.55 wing low bar fk;kia-ev9 5.01 1.75 upright smooth upright qk;kia-carens-ev 4.54 1.71 upright low bar k;chery-e5 4.42 1.59 slim smooth bar fk;chery-j6 4.41 1.72 box slots box qksr;chery-q 4.20 1.57 round smooth round;jaecoo-j5-ev 4.38 1.65 slim slots bar qk;jaecoo-j6 4.41 1.72 box slots box qks
mg-4-ev 4.29 1.50 slant low bar f;mg-zs-ev 4.32 1.65 eye low wing kr;mg-s5-ev 4.48 1.62 slant low bar k;mg-cyberster 4.54 1.33 slant wide arrow o2;geely-ex2 4.14 1.58 eye smooth box;geely-ex5 4.62 1.67 slim smooth bar;changan-lumin 3.27 1.55 round smooth round 2;changan-deepal-s05 4.62 1.60 slim smooth bar f;changan-nevo-q05 4.47 1.62 bar smooth bar;changan-deepal-s07 4.75 1.63 slim low bar f
baic-t1 4.40 1.76 box slots box qks;citroen-e-c3 4.02 1.57 split low box qk;nissan-leaf 4.49 1.56 slant shield boomerang;nissan-ariya 4.60 1.66 slim shield bar f;suzuki-e-vitara 4.28 1.64 wing low bar k;mazda-6e 4.92 1.49 slim shield round f
lexus-ux-300e 4.50 1.55 slant spindle bar k;lexus-rz 4.81 1.64 slant spindle bar fk;lexus-es-350e 5.14 1.56 slim spindle bar f;bmw-ix1 4.50 1.62 angel kidney wing;bmw-ix3 4.78 1.64 upright kidney wing;bmw-i4 4.78 1.45 angel kidney wing f;bmw-i5 5.06 1.52 angel kidney wing;bmw-i7 5.39 1.54 split kidney wing
mercedes-benz-eqa 4.46 1.62 bar shield bar;mercedes-benz-eqb 4.68 1.67 bar shield bar qr;mercedes-benz-g-580-electric 4.62 1.99 round chrome box qks;mercedes-benz-eqe 4.95 1.51 slant shield bar f;mercedes-benz-eqs 5.22 1.51 bar shield bar f
porsche-taycan 4.96 1.38 quad low bar f;porsche-macan-electric 4.78 1.62 quad low bar fk;audi-q4-e-tron 4.59 1.63 slant frame bar k;audi-q6-e-tron 4.77 1.65 split frame bar k;audi-e-tron-gt 4.99 1.41 slant frame bar f
volvo-ex30 4.23 1.55 hammer smooth upright k;volvo-ex40 4.44 1.65 hammer smooth upright k;volvo-c40 4.44 1.59 hammer smooth upright fk;maxus-mifa-7 4.91 1.76 slim smooth bar;maxus-mifa-9 5.27 1.84 line chrome upright;dfsk-gelora-e 4.50 2.00 eye low box
porsche-taycan-4s 4.96 1.38 quad sidevents bar fb;porsche-taycan-gts 4.97 1.37 quad flaps bar fb;porsche-taycan-turbo 4.96 1.37 quad wide slimtail f;porsche-taycan-cross-turismo 4.97 1.42 quad low bar Tkr;bmw-i4-m50 4.78 1.44 mslim kidney slimtail fb;bmw-i5-m60 5.06 1.50 mslim kidney wing b
maserati-granturismo-folgore 4.96 1.35 slant trident arrow g2;denza-z9-gt 5.18 1.48 line smooth bar Tb;hyundai-ioniq-5-n 4.72 1.58 pixel gazoowide pixel qkb;audi-rs-e-tron-gt 4.99 1.39 slant rsmesh bar fb`
  .split(/[;\n]/).map((x) => { const [id, length, tall, lamp, mouth, tail, more = ""] = x.split(" "); return [id, { length: +length, tall: +tall, lamp, mouth, tail, more }]; }));
const longest = (l) => Object.keys(l).sort((a, b) => b.length - a.length), names = longest(looks), gasNames = longest(gasLooks);
/** @param {string} id */
export const lookOf = (id) => id.startsWith("ic-") ? gasLooks[gasNames.find((n) => id.slice(5).startsWith(n)) ?? ""] : looks[names.find((n) => id.slice(5).startsWith(n)) ?? ""];

/** The numbers of an electric car or a petrol car of the dealers, in the form of the list in models.js. @param {string} id */
export function evNumbers(id) {
  const s = shapes[id.slice(3, 4)] ?? shapes.h, h = hash(id), l = lookOf(id), has = (x) => l.more.includes(x), bus = id[3] === "b", length = bus ? 5.6 * (l.length / 6.7) : Math.min(l.length, 5.05), scale = length / s.length, e = length / 2, square = has("q"), open = has("o"), sloped = has("f"), at = (x) => x * e;
  const { way, belt, tumble, glass, pillars, roof, top, ...rest } = s, peak = Math.max(...roof.map((q) => q[1])), foot = roof.at(-1)[0], front = roof.at(-2)[0], tall = rest.tall * Math.max(0.88, Math.min(has("u") ? 1.2 : 1.14, bus ? l.tall / 2.85 : l.tall / (peak * (id[3] === "h" ? 1.04 : 0.985))));
  // The windscreen of a square car stands up. A sloping tail comes down behind the back seats, that of a square car does not.
  const back = has("g") ? 0.13 : 0, cap = roof.map(([X, y], i) => { const x = X - (X > -0.5 ? back : back * 0.3); if (has("T") && i < 3) return [at([-0.95, -0.86, -0.66][i]), [1.0, 1.31, 1.39][i]]; const n = roof.length - 1; if (i === n) return [at(front + (foot - front) * (square ? 0.45 : 1)), y]; if (square && i < 3) return [at(roof[0][0] + i * 0.03), y]; if (sloped && /[dc]/.test(id[3]) && y > belt + 0.05 && !has("T")) return [at(x + Math.max(0, 0.06 - x) * 0.16 * (i < 3 ? 1.6 : 1)), y - (i < 3 ? 0.04 : 0)]; return [at(x), open && y > belt + 0.05 ? belt + (y - belt) * 0.72 : y]; });
  // The others lean their back window forward, but keep it.
  if (sloped && /[hsm]/.test(id[3])) for (const i of [1, 2]) cap[i] = [cap[i][0] + e * 0.05 * i, cap[i][1] - 0.03];
  const van = id.endsWith("blind-van") || id.endsWith("box-ev");
  return { way: l.length < 3.5 ? "small" : way, real: { ...rest, length, tall, corner: square ? 0.07 : rest.corner, round: square ? 0.3 : rest.round, flare: rest.flare + (has("k") ? 0.02 : 0), wheels: rest.wheels.map((x) => x * scale), lamp: "wide", grille: "none", tail: "bar", rim: [4, 7, 8, 6, 2][(h >>> 12) % 5], rails: has("r") ? 1 : 0,  spare: has("s") ? 1 : 0,
    whiteRoof: has("w") || id.endsWith("two-tone") || id.endsWith("takumi") ? 1 : has("b") ? 2 : 0, neat: 1, fin: open || id[3] === "x" ? 0 : 1, ...(rest.bed && { bed: rest.bed.map(at) }), ...(has("W") && { spoiler: 0.16 }), face: { ...l, id, bus, blind: van, e, van: van || id[3] === "v" || id[3] === "m", tint: (h >>> 6) % 3 },
    top: top.map(([x, y], i) => [at(x), square && i === top.length - 1 ? y + 0.07 : y]), cabin: { belt, tumble: square ? 0.93 : tumble, roof: cap, glass: glass.map((x) => at(has("T") && x < 0 ? -0.78 : x - back)), pillars: has("T") ? [at(-0.16), at(-0.56)] : has("2") ? pillars.slice(0, 1).map((x) => at(x - 0.12)) : pillars.map((x) => at(x - back)) } } };
}
