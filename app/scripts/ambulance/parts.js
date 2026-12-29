// The livery and the lights of the ambulances, without a camera, so the game can build them too.
import * as THREE from "three";
import { build, colored, place, shadow, softBox, spanOf } from "../cars/build.js";
import { ambulances } from "../cars/models.js";

const RED = "#e0261c", BLUE = "#1f63c4";
const canvas = (w, h) => { const o = document.createElement("canvas"); o.width = w; o.height = h; return o; };
/** The livery on the places of `panelAt` in build.js: a red band with a blue line along both sides, the name, a blue star, and AMBULANCE in mirror writing on the hood, as other drivers read it in their mirror. */
function coat(c, id) {
  const S = 2080, o = canvas(S, 1600), g = o.getContext("2d"), [a, b, sill, roof] = spanOf(c), long = b - a, tall = roof - sill, y = (m) => ((roof - m) / tall) * 480, squeeze = 1280 / long / (480 / tall);
  const star = (x, at, r) => { g.save(); g.translate(x, at); g.scale(squeeze, 1); for (const [c2, k, w] of [["#ffffff", 1.16, 0.32], [BLUE, 1, 0.2]]) { g.fillStyle = c2; for (let i = 0; i < 3; i++) { g.rotate(Math.PI / 3); g.fillRect(-r * w, -r * k, r * w * 2, r * k * 2); } } g.restore(); };
  const word = (text, x, at, size, fill, sx = 1) => { g.save(); g.translate(x, at); g.scale(sx, 1); g.fillStyle = fill; g.font = `900 ${size}px Baloo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 0); g.restore(); };
  const belt = c.cabin.belt;
  for (const i of [0, 1]) {
    g.save(); g.beginPath(); g.rect(0, i * 480, 1280, 480); g.clip(); g.translate(0, i * 480);
    g.fillStyle = RED; g.fillRect(0, y(belt - 0.33), 1280, y(belt - 0.51) - y(belt - 0.33)); g.fillStyle = BLUE; g.fillRect(0, y(belt - 0.535), 1280, y(belt - 0.575) - y(belt - 0.535));
    word("AMBULANCE", 640, y(belt - (id === "alphard" ? 0.18 : 0.165)), id === "alphard" ? 40 : 46, RED, squeeze); g.restore();
  }
  // From above: x runs to the nose. Everybody on the hood reads it from the front.
  g.save(); g.beginPath(); g.rect(0, 960, 1280, 640); g.clip(); const nose = c.cabin.roof.at(-1)[0], hood = b - nose, X = (m) => ((m - a) / long) * 1280;
  if (id !== "l300") { g.save(); g.translate(X(nose + hood * (hood > 0.3 ? 0.42 : 0.5)), 960 + 320); g.rotate(-Math.PI / 2); g.scale(-0.8, Math.min(1.35, hood * 3.4 + (id === "granmax" ? 0 : 0.2))); g.fillStyle = RED; g.font = "900 78px Baloo, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("AMBULANCE", 0, 0); g.restore(); }
  star(X((a + c.cabin.roof.at(-3)[0]) / 2 - 0.1), 960 + 320, 90); g.restore();
  // The nose and the tail.
  g.fillStyle = RED; g.fillRect(1280, 480 + y(belt - 0.33), 800, y(belt - 0.51) - y(belt - 0.33)); g.fillStyle = BLUE; g.fillRect(1280, 480 + y(belt - 0.535), 800, y(belt - 0.575) - y(belt - 0.535)); word("AMBULANCE", 1680, 480 + y(belt - 0.18), 54, RED, 1.2);
  if (id === "l300") { g.save(); g.translate(1680, y(belt - 0.2)); g.scale(-1.35, 1); g.fillStyle = RED; g.font = "900 56px Baloo, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("AMBULANCE", 0, 0); g.restore(); }
  const t = new THREE.CanvasTexture(o); t.flipY = false; t.premultiplyAlpha = true; t.anisotropy = 8; return t;
}
/** The bar of lights over the driver: blue on the left, red on the right, and a horn in the middle. The later cars have a lower one. */
function lights(c, id) {
  const k = c.cabin.roof, top = Math.max(...k.map((q) => q[1])), x = k.findLast((q) => q[1] > top - 0.06)[0] - 0.12, y = top + c.crown, low = id === "alphard" || id === "starex" || id === "hiace", h = low ? 0.1 : 0.14, d = 0.22;
  const g = new THREE.Group().add(place(softBox(d + 0.02, 0.05, 1.02, 0.02), colored(0.16, 0.18, 0.2, 0.4), x, y + 0.02), place(softBox(d, h, 0.4, 0.035), colored(0.1, 0.36, 0.95, 0.9), x, y + 0.05 + h / 2, -0.3), place(softBox(d, h, 0.4, 0.035), colored(0.95, 0.12, 0.1, 0.9), x, y + 0.05 + h / 2, 0.3), place(softBox(d * 0.9, h * 0.8, 0.2, 0.02), colored(0.93, 0.95, 0.97, 0.6), x, y + 0.05 + h * 0.4));
  const back = k.find((q) => q[1] > top - 0.06)[0] + 0.12; for (const s of [-1, 1]) g.add(place(softBox(0.12, 0.09, 0.16, 0.03), s > 0 ? colored(0.95, 0.12, 0.1, 0.9) : colored(0.1, 0.36, 0.95, 0.9), back, y - 0.015, s * 0.3)); return g;
}
/** One ambulance with its shadow, and the sheet with its livery. @param {string} id */
export function makeAmbulance(id) { const c = ambulances[id]; return { car: build(c).add(lights(c, id)), sh: shadow(c), skin: coat(c, id), paint: [0.985, 0.985, 0.98] }; }
