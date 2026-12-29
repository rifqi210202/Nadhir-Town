// The vans of the travel office in the paint of the company, without a camera, so the game can build them too.
import * as THREE from "three";
import { build, shadow, spanOf } from "../cars/build.js";
import { vans } from "../cars/models.js";

const canvas = (w, h) => { const o = document.createElement("canvas"); o.width = w; o.height = h; return o; };
/** The paint of the company on the places of a livery, see `panelAt` in build.js: both sides, the roof, the nose and the tail. Both sides can be read. */
function coat(c, main, second) {
  const S = 2080, o = canvas(S, 1600), g = o.getContext("2d"), [a, b, sill, roof] = spanOf(c), side = [0, 1].map((i) => [0, i * 480, 1280, 480]), y = (m) => ((roof - m) / (roof - sill)) * 480, long = b - a;
  for (const [i, [x, top, w, h]] of side.entries()) {
    g.save(); g.beginPath(); g.rect(x, top, w, h); g.clip(); g.translate(x, top); g.save(); if (i) { g.translate(w, 0); g.scale(-1, 1); }   // the shapes point to the nose, on both sides
    const sweep = (low, high, back, lean, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-10, y(low)); g.lineTo(w * back, y(low)); g.bezierCurveTo(w * (back + 0.12), y(low), w * (back + 0.16), y(high), w * (back + lean), y(high)); g.lineTo(w + 10, y(high)); g.lineTo(w + 10, y(high) + 26); g.lineTo(w * (back + lean), y(high) + 26); g.bezierCurveTo(w * (back + 0.24), y(high) + 30, w * (back + 0.2), y(0), w * back, y(-0.4)); g.lineTo(-10, y(-0.4)); g.fill(); };
    sweep(0.66, 0.36, 0.3, 0.44, second); sweep(0.59, 0.3, 0.26, 0.44, main); g.restore();
    g.translate(w * (i ? 0.53 : 0.47), y(c.cabin.belt - 0.13)); g.scale(1280 / long / (480 / (roof - sill)), 1); g.fillStyle = main; g.font = "900 44px Baloo, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("GEMBUL TRAVEL", 0, 0); g.restore();
  }
  g.fillStyle = main; g.fillRect(1280, y(0.44), 800, 480 - y(0.44)); g.fillRect(1280, 480 + y(0.6), 800, 480 - y(0.6)); g.fillStyle = second; g.fillRect(1280, 480 + y(0.6) - 26, 800, 26);
  const t = new THREE.CanvasTexture(o); t.flipY = false; t.premultiplyAlpha = true; t.anisotropy = 8; return t;
}
/** One van with its shadow, and the sheet with its livery. @param {string} id */
export function makeVan(id) { const c = vans[id]; return { car: build(c), sh: shadow(c), skin: coat(c, "#0f7f8c", "#ff9a1f"), paint: [0.985, 0.985, 0.97] }; }
