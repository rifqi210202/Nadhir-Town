import { brand } from "@/game/sponsor";

/** The logos of the made-up sponsors, drawn here on canvas: for the page, for the paint of a car and for the car in 3D. They belong to no real company. */
export const LOGO = { w: 480, h: 240 } as const;
/** The same as a badge for the doors, where there is only a little room between the wheels: the name below the mascot. */
export const BADGE = { w: 260, h: 280 } as const;
type G = CanvasRenderingContext2D;
type Art = { ground: [string, string]; ink: string; /** The big word and the small one above it. */ big: string; small: string; edge: string; icon: (d: Pen) => void };
type Pen = { g: G; /** Fills a shape and draws its outline. */ fill: (color: string, path: string, line?: number) => void; line: (color: string, path: string, wide: number, outline?: number) => void; dot: (color: string, x: number, y: number, r: number, line?: number) => void };
const eyes = (d: Pen, x: number, y: number, gap: number, r = 6) => { for (const m of [-1, 1]) { d.dot("#fff", x + m * gap, y, r, 2.5); d.dot("#1b1410", x + m * gap + r * 0.25, y + r * 0.1, r * 0.55, 0); } };

const looks: Record<string, Art> = {
  oil: { ground: ["#0e6f9e", "#062a55"], ink: "#04182f", big: "#ffe14a", small: "#ffffff", edge: "#ffc928", icon: (d) => {
    d.fill("#ff8a2a", "M22 70 12 56 28 58ZM38 48 34 30 50 42ZM60 60 66 46 74 60ZM86 62 98 54 94 70Z"); d.line("#25c7b0", "M8 88Q18 60 34 62T58 78 86 74", 17); d.line("#25c7b0", "M34 62Q44 34 62 30", 17); d.line("#c9fff0", "M16 86Q24 70 34 70T56 84", 4, 0);
    d.fill("#25c7b0", "M50 34Q46 12 68 12 84 12 96 26 98 34 88 36L72 40Q56 46 50 34Z"); d.fill("#ff8a2a", "M56 16 46 2 64 10ZM68 12 68-2 78 13Z"); d.dot("#fff", 71, 23, 6.5, 2.5); d.dot("#04182f", 73, 23, 3.4, 0); d.line("#04182f", "M80 32 92 30", 3, 0);
    d.fill("#ffc928", "M84 78Q98 96 84 98 70 96 84 78Z", 3); } },
  tire: { ground: ["#ffd22e", "#ff9d0a"], ink: "#22190a", big: "#22190a", small: "#7a2b00", edge: "#22190a", icon: (d) => {
    d.line("#22190a", "M2 28H22M-4 46H14M2 64H20", 6, 0); d.dot("#2a2d33", 58, 50, 45, 5); d.g.save(); d.g.setLineDash([8, 6]); d.line("#6b7079", "M58 50m-39 0a39 39 0 1 0 78 0a39 39 0 1 0-78 0", 7, 0); d.g.restore(); d.dot("#f4f6f8", 58, 50, 27, 4);
    for (let i = 0; i < 5; i++) { d.g.save(); d.g.translate(58, 50); d.g.rotate((i * Math.PI * 2) / 5); d.fill("#e03a1e", "M-5-6-7-23H7L5-6Z", 2.5); d.g.restore(); } d.dot("#ffd22e", 58, 50, 7, 3); } },
  plug: { ground: ["#1f7a4a", "#06301f"], ink: "#04190f", big: "#f8ff6a", small: "#ffffff", edge: "#c8f53c", icon: (d) => {
    const glow = d.g.createRadialGradient(50, 78, 2, 50, 78, 34); glow.addColorStop(0, "#fdff9a"); glow.addColorStop(1, "rgb(253 255 154 / 0)"); d.g.fillStyle = glow; d.g.fillRect(10, 40, 80, 70);
    d.fill("#d8fbff", "M42 40Q8 10 4 34 4 54 42 50ZM58 40Q92 10 96 34 96 54 58 50Z", 3.5); d.fill("#fff", "M38 26H62V54H38Z"); d.fill("#b8c2cc", "M32 52H68V64H32Z"); d.fill("#8d98a3", "M39 64H61V78H39Z"); d.line("#5c6670", "M40 69H60M40 74H60", 2.5, 0); d.fill("#fff36a", "M50 74 58 86 52 86 56 98 42 84 49 84Z", 3);
    d.dot("#ffb42e", 50, 18, 15); eyes(d, 50, 17, 6, 5.5); d.line("#04190f", "M43 5Q38-4 32 0M57 5Q62-4 68 0", 3.5, 0); d.line("#04190f", "M44 26Q50 31 56 26", 2.8, 0); } },
  paint: { ground: ["#ffffff", "#dcecff"], ink: "#24185c", big: "#24185c", small: "#e0307a", edge: "#24185c", icon: (d) => {
    ["#ff3d4e", "#ff9a1f", "#ffe03a", "#35c759", "#2f8bff"].forEach((c, i) => { const r = 46 - i * 7; d.line(c, `M${50 - r} 62A${r} ${r} 0 0 1 ${50 + r} 62`, 7.6, i ? 0 : 4); });
    d.fill("#9b5cf0", "M26 58H74L70 96H30Z"); d.fill("#c9a4ff", "M26 58Q26 50 50 50T74 58 50 66 26 58Z"); d.fill("#ff3d4e", "M34 60Q50 66 66 60V74Q63 80 60 74V70Q57 66 54 72V84Q50 90 46 84V70Q42 66 40 71 37 76 34 70Z", 3); } },
  coffee: { ground: ["#8a4a24", "#3f1c0b"], ink: "#260f04", big: "#fff0cf", small: "#ffb95e", edge: "#ffcf8a", icon: (d) => {
    d.line("#ffe9c4", "M36 26Q28 16 36 6M54 26Q46 14 54 2", 5, 0); d.line("#fff6e4", "M72 46Q96 42 92 62 88 78 68 74", 8); d.fill("#fff6e4", "M12 32H76L70 82Q68 92 58 92H30Q20 92 18 82Z"); d.fill("#6b3413", "M12 32Q12 26 44 26T76 32 44 40 12 32Z", 3);
    d.fill("#5aa84a", "M16.500 74 34 50 44 62 54 46 71 74 70 82Q68 91 58 91H30Q20 91 18 82Z", 3); d.line("#fff6e4", "M40 91Q34 80 44 74T46 60", 4, 0); d.line("#260f04", "M6 96H82", 5, 0); } },
  cracker: { ground: ["#ff4b2e", "#b3110f"], ink: "#3d0503", big: "#fff3d0", small: "#ffd23f", edge: "#ffd23f", icon: (d) => {
    d.fill("#ffb01f", "M2 60 20 52 10 44 30 42 28 74 12 70 18 64Z", 3.5); d.fill("#aab4be", "M20 48H44V70H20Z"); d.fill("#ffe3a3", "M40 40Q34 18 54 14 66 2 78 16 96 20 92 40 102 56 88 68 84 88 66 84 46 90 42 72 30 58 40 40Z");
    d.line("#e0a94a", "M54 26Q62 34 74 26M52 72Q62 62 76 72M82 38Q74 48 84 58", 4, 0); eyes(d, 64, 42, 9, 6.5); d.fill("#7d1008", "M54 54H76Q74 68 65 68T54 54Z", 3); } },
  battery: { ground: ["#ff8a3c", "#5a1e8c"], ink: "#26073f", big: "#ffffff", small: "#ffe45c", edge: "#ffe45c", icon: (d) => {
    d.fill("#b8c2cc", "M22 14H38V26H22ZM62 14H78V26H62Z"); d.fill("#3b2a63", "M8 24H92V90H8Z"); d.fill("#6d4fb0", "M8 24H92V42H8Z", 3.5); d.line("#ff6b6b", "M24 33H36M30 27V39", 4, 0); d.line("#7fd4ff", "M64 33H76", 4, 0); d.fill("#ffe45c", "M56 36 32 66H47L40 96 70 58H54Z"); } },
  brake: { ground: ["#b7ec4a", "#3f9a1c"], ink: "#12330a", big: "#12330a", small: "#ffffff", edge: "#12330a", icon: (d) => {
    d.fill("#ffd05c", "M72 48Q74 26 92 30 104 38 98 52 90 64 72 62Z"); d.dot("#fff", 90, 41, 5.5, 2.5); d.dot("#12330a", 91.500, 41, 3, 0); d.fill("#ffd05c", "M16 76 10 94H28L32 80ZM60 80 64 94H82L74 74ZM8 62-2 70 12 74Z"); d.dot("#dfe5ea", 44, 52, 37); d.dot("#9aa5af", 44, 52, 27, 3); d.dot("#e03a1e", 44, 52, 14, 3.5);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; d.dot("#12330a", 44 + Math.cos(a) * 21, 52 + Math.sin(a) * 21, 2.6, 0); } d.fill("#ff7a2a", "M20 24Q42 4 66 22L60 32Q42 20 28 34Z", 3.5); } },
  helmet: { ground: ["#ffffff", "#ffd9d2"], ink: "#1d0d10", big: "#d3141f", small: "#1d0d10", edge: "#d3141f", icon: (d) => {
    d.line("#1d0d10", "M34 14Q28-2 16 2M56 12Q60-4 74 0", 5, 0); d.dot("#1d0d10", 15, 3, 5, 0); d.dot("#1d0d10", 75, 1, 5, 0); d.fill("#ef2b36", "M4 58Q2 10 48 10 92 12 94 54L90 60 84 92H30Q4 88 4 58Z"); d.line("#1d0d10", "M48 10Q30 40 30 92", 4, 0); for (const [x, y, r] of [[18, 40, 7], [16, 66, 6], [44, 26, 6.5], [66, 22, 5]]) d.dot("#1d0d10", x, y, r, 0);
    d.fill("#274b7a", "M44 44Q68 36 94 46L90 68Q64 72 46 66Z"); d.line("#a9d8ff", "M54 50Q68 45 84 49", 4.5, 0); } },
  tea: { ground: ["#22c3c9", "#0a5f86"], ink: "#062c40", big: "#ffffff", small: "#ffe27a", edge: "#ffffff", icon: (d) => {
    d.line("#ff4f6d", "M60 34 72-2H86", 7); d.fill("#d8f6ff", "M16 22H84L74 96H26Z"); d.fill("#e8761c", "M19 38H81L73.500 93H26.500Z", 0); for (const [x, y, a] of [[34, 44, -0.2], [58, 40, 0.3], [70, 54, -0.1]]) { d.g.save(); d.g.translate(x, y); d.g.rotate(a); d.fill("#f3fcff", "M-8-8H8V8H-8Z", 3); d.g.restore(); }
    d.line("#ffe27a", "M50 74A4 4 0 1 1 46 70 12 12 0 1 1 38 80 20 20 0 0 0 66 74", 5, 0); d.line("#062c40", "M12 22H88", 6, 0); } },
};

/** The sticker: a mascot with the name beside it, or below it on a badge, and a white edge around both. */
function draw(id: string, k: number, badge = false) {
  const { name } = brand(id), a = looks[id]; if (!a) throw new Error(`no drawing for ${id}`); const { w, h } = badge ? BADGE : LOGO, c = document.createElement("canvas"); c.width = w * k; c.height = h * k; const g = c.getContext("2d")!; g.scale(k, k); g.lineJoin = "round"; g.lineCap = "round";
  const box = (m: number, r: number) => { g.beginPath(); g.roundRect(m, m, w - 2 * m, h - 2 * m, r); };
  box(2, 46); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 3; g.strokeStyle = "rgb(0 0 0 / .35)"; g.stroke();
  const down = g.createLinearGradient(0, 0, 0, h); down.addColorStop(0, a.ground[0]); down.addColorStop(1, a.ground[1]); box(12, 36); g.fillStyle = down; g.fill(); g.save(); g.clip();
  g.fillStyle = "rgb(255 255 255 / .2)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * 0.26); g.quadraticCurveTo(w / 2, h * 0.5, 0, h * 0.36); g.fill(); g.restore(); box(16, 32); g.lineWidth = 8; g.strokeStyle = a.edge; g.stroke();
  g.save(); if (badge) { g.translate(66, 34); g.scale(1.28, 1.28); } else { g.translate(34, 42); g.scale(1.58, 1.58); } const shape = (p: string) => new Path2D(p);
  a.icon({ g, fill: (color, path, line = 4.5) => { const p = shape(path); if (line) { g.strokeStyle = a.ink; g.lineWidth = line; g.stroke(p); } g.fillStyle = color; g.fill(p); }, line: (color, path, wide, outline = 7) => { const p = shape(path); if (outline) { g.strokeStyle = a.ink; g.lineWidth = wide + outline; g.stroke(p); } g.strokeStyle = color; g.lineWidth = wide; g.stroke(p); },
    dot: (color, x, y, r, line = 4.5) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = color; g.fill(); if (line) { g.strokeStyle = a.ink; g.lineWidth = line * 0.7; g.stroke(); } } }); g.restore();
  // The first word is small, the others as large as they fit.
  const [first, ...rest] = name.toUpperCase().replace("-", "- ").split(" "), left = badge ? 24 : 206, room = w - left - (badge ? 24 : 30), x = left + room / 2; g.textAlign = "center"; g.textBaseline = "middle";
  const say = (text: string, y: number, most: number, color: string) => { let size = most; const wide = () => { g.font = `${size}px "Lilita One", "Baloo 2 Variable", sans-serif`; return g.measureText(text).width; }; while (wide() > room && size > 20) size -= 2; const light = color === "#ffffff" || color.startsWith("#ff") || color.startsWith("#f8"); g.lineWidth = light ? 11 : 8; g.strokeStyle = light ? a.ink : "#ffffff"; g.strokeText(text, x, y); g.fillStyle = color; g.fillText(text, x, y); };
  if (badge) { say(first, 188, 40, a.small); say(rest.join(" ").replace("- ", "-"), 234, 58, a.big); }
  else if (rest.length > 1) { say(first, 58, 46, a.small); say(rest[0], 119, 72, a.big); say(rest[1], 183, 72, a.big); } else { say(first, 78, 62, a.small); say(rest[0], 154, 92, a.big); } return c;
}

function keep<T>(make: (id: string) => Promise<T>) { const all = new Map<string, Promise<T>>(); return (id: string) => { let p = all.get(id); if (!p) { p = make(id); p.catch(() => all.delete(id)); all.set(id, p); } return p; }; }
const letters = () => document.fonts.load('40px "Lilita One"').catch(() => {});
export const logoSheet = keep(async (id) => { await letters(); return { wide: draw(id, 1), badge: draw(id, 1, true) }; });
const ready = new Map<string, string>();
export const logoSrc = keep(async (id) => { await letters(); const src = draw(id, 1).toDataURL("image/png"); ready.set(id, src); return src; });
export const readyLogo = (id: string) => ready.get(id);
