import { readPlate } from "@/game/plates";

/** Draws a number plate, in the browser. Every car, the window and the garage photo use the same drawing. The shape is that of the boards in car-plates.json. */
export const PLATE = { w: 450, h: 140 } as const;
type G = CanvasRenderingContext2D;
/** What lies under the letters, and how the letters look. `left` keeps room free at the start of the plate. */
type Art = { ground: (g: G) => string | CanvasGradient; ink: string; edge?: string; rim?: string; left?: number; under?: (g: G) => void; glow?: string; outline?: string };
const { w: W, h: H } = PLATE;
const down = (g: G, ...stops: string[]) => { const f = g.createLinearGradient(0, 0, 0, H); stops.forEach((s, i) => f.addColorStop(i / (stops.length - 1), s)); return f; };
const across = (g: G, ...stops: string[]) => { const f = g.createLinearGradient(0, 0, W, H); stops.forEach((s, i) => f.addColorStop(i / (stops.length - 1), s)); return f; };
const petal = (g: G, x: number, y: number, r: number, color: string) => { g.save(); g.translate(x, y); g.fillStyle = color; for (let i = 0; i < 5; i++) { g.rotate((Math.PI * 2) / 5); g.beginPath(); g.ellipse(0, -r * 0.6, r * 0.38, r * 0.58, 0, 0, 7); g.fill(); } g.fillStyle = "#ffe27a"; g.beginPath(); g.arc(0, 0, r * 0.22, 0, 7); g.fill(); g.restore(); };

const looks: Record<string, Art> = {
  white: { ground: (g) => down(g, "#ffffff", "#eceff1"), ink: "#15181b" },
  black: { ground: (g) => down(g, "#33383d", "#14171a"), ink: "#ffffff" },
  yellow: { ground: (g) => down(g, "#ffd83a", "#f5b800"), ink: "#15181b" },
  electric: { ground: (g) => down(g, "#ffffff", "#eceff1"), ink: "#15181b", under: (g) => { g.fillStyle = "#1f8fe0"; g.fillRect(0, H - 34, W, 34); } },
  euro: { ground: (g) => down(g, "#ffffff", "#eceff1"), ink: "#15181b", left: 62, under: (g) => { g.fillStyle = "#1b49a8"; g.fillRect(0, 0, 66, H); g.fillStyle = "#ffffff"; g.font = '40px "Lilita One", sans-serif'; g.textAlign = "center"; g.fillText("GG", 38, 104); g.strokeStyle = "#ffd23f"; g.lineWidth = 5; g.beginPath(); g.arc(38, 44, 14, 0, 7); g.stroke(); } },
  green: { ground: (g) => down(g, "#ffffff", "#eaf1ea"), ink: "#0f6b39" },
  sunset: { ground: (g) => down(g, "#5b2a86", "#e0457b", "#ff9d3c"), ink: "#ffffff", outline: "#3b1550", under: (g) => { g.fillStyle = "#ffe066"; g.beginPath(); g.arc(W / 2, H * 0.92, 74, Math.PI, 0); g.fill(); g.fillStyle = "#3b1550"; for (const x of [34, 414]) { g.save(); g.translate(x, H); g.fillRect(-3, -62, 6, 62); for (const a of [-2.6, -2.1, -1.57, -1.05, -0.55]) { g.save(); g.translate(0, -62); g.rotate(a); g.beginPath(); g.ellipse(17, 0, 18, 5, 0, 0, 7); g.fill(); g.restore(); } g.restore(); } } },
  carbon: { ground: () => "#1b1e21", ink: "#f4f7f8", edge: "#e8402c", under: (g) => { for (let y = 0; y < H; y += 14) for (let x = 0; x < W; x += 14) { const f = g.createLinearGradient(x, y, (x + y) % 28 ? x + 14 : x, (x + y) % 28 ? y : y + 14); f.addColorStop(0, "#3b4147"); f.addColorStop(1, "#191c1f"); g.fillStyle = f; g.fillRect(x, y, 14, 14); } } },
  kawung: { ground: () => "#5a2f14", ink: "#ffe9b0", outline: "#3a1b08", edge: "#e3b04b", under: (g) => { g.fillStyle = "#b9803a"; for (let y = 0; y <= H + 40; y += 40) for (let x = 0; x <= W + 40; x += 40) for (const a of [0.785, 2.356, 3.927, 5.498]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(14, 0, 11, 6, 0, 0, 7); g.fill(); g.restore(); } } },
  sakura: { ground: (g) => across(g, "#ffe3ee", "#ffb3d0"), ink: "#8c1d4f", outline: "#fff4f8", edge: "#e0568f", under: (g) => { for (const [x, y, r] of [[36, 34, 26], [92, 116, 18], [410, 104, 30], [352, 24, 19], [226, 122, 14], [160, 22, 12], [434, 30, 12]]) petal(g, x, y, r, "#f58ab4"); } },
  neon: { ground: (g) => across(g, "#12062b", "#2a0b52"), ink: "#ffffff", glow: "#19e3ff", edge: "#ff3fc8", under: (g) => { g.strokeStyle = "rgb(255 63 200 / .45)"; g.lineWidth = 3; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(W / 2 + i * 34, 88); g.lineTo(W / 2 + i * 110, H); g.stroke(); } for (const y of [90, 100, 116]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } } },
  gold: { ground: (g) => across(g, "#a8700f", "#ffe58a", "#d79a1e", "#fff3b8", "#b97f14"), ink: "#4a2c00", outline: "#ffefb0", edge: "#6b4300" },
};

/** With k 2 it is sharp enough for the car in 3D and for the large one in the window. */
function draw(word: string, k: number) {
  const { style, text } = readPlate(word), a = looks[style.id]; if (!a) throw new Error(`no drawing for ${style.id}`);
  const c = document.createElement("canvas"); c.width = W * k; c.height = H * k; const g = c.getContext("2d")!; g.scale(k, k); g.imageSmoothingQuality = "high";
  g.beginPath(); g.roundRect(1, 1, W - 2, H - 2, 20); g.save(); g.clip(); g.fillStyle = a.ground(g); g.fillRect(0, 0, W, H); a.under?.(g);
  g.fillStyle = "rgb(255 255 255 / .16)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H * 0.3); g.quadraticCurveTo(W / 2, H * 0.52, 0, H * 0.38); g.fill(); g.restore();
  g.lineWidth = 8; g.strokeStyle = a.edge ?? a.ink; g.beginPath(); g.roundRect(7, 7, W - 14, H - 14, 15); g.stroke();
  // As large as they fit: short words grow in height, long ones are pressed together a little.
  const left = a.left ?? 0, room = W - 44 - left, x = left + (W - left) / 2, base = style.id === "electric" ? 60 : 72; let size = 122; const set = () => { g.font = `${size}px "Lilita One", "Baloo 2 Variable", sans-serif`; return g.measureText(text).width; };
  while (set() * 0.78 > room && size > 40) size -= 2; if (style.id === "electric") { size = Math.min(size, 96); set(); }
  const press = Math.min(1, room / g.measureText(text).width), box = g.measureText(text), y = base + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
  g.save(); g.translate(x, y); g.scale(press, 1); g.textAlign = "center"; g.lineJoin = "round";
  if (a.outline) { g.strokeStyle = a.outline; g.lineWidth = 14; g.strokeText(text, 0, 0); }
  if (a.glow) { g.shadowColor = a.glow; g.shadowBlur = 22 * k; g.fillStyle = a.glow; g.fillText(text, 0, 0); g.fillText(text, 0, 0); g.shadowBlur = 8 * k; }
  g.fillStyle = a.ink; g.fillText(text, 0, 0); g.restore(); return c;
}

/** The newest few dozen are kept: a garage has up to that many cars, and typing makes a new plate with every letter. */
function keep<T>(make: (word: string) => Promise<T>) { const all = new Map<string, Promise<T>>(); return (word: string) => { let p = all.get(word); if (p) all.delete(word); else { p = make(word); p.catch(() => all.delete(word)); } all.set(word, p); if (all.size > 80) all.delete(all.keys().next().value!); return p; }; }
const letters = () => document.fonts.load('40px "Lilita One"').catch(() => {});
/** The plate as a canvas, for the photo and the car in 3D. */
export const plateSheet = keep(async (word) => { await letters(); return draw(word, 2); });
const ready = new Map<string, string>();
/** The plate as the address of a picture, for the page. */
export const plateSrc = keep(async (word) => { await letters(); const src = draw(word, 1).toDataURL("image/png"); ready.set(word, src); if (ready.size > 80) ready.delete(ready.keys().next().value!); return src; });
/** The same when it was drawn before, so a car that comes back does not blink. */
export const readySrc = (word: string) => ready.get(word);
