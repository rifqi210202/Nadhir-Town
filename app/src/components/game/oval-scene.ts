// The oval on a canvas, seen from above like the drift courses, with the same things beside the road. New here are the pits, the wall and the seven other cars.
import { boxOf, laneAt, ME, OVAL, STEP, type Race, type Ring } from "@/game/oval";
import { random } from "@/game/race";
import { drawShot, newTurned, rollOn, type Turntable } from "./drift-cars";
import { around, INK, person, scaleFor, shade, themes, things, type Kind, type Placed } from "./drift-scene";

const RISE = 0.87, CAR = 1.6, HALF = OVAL.width / 2, doors = ["#ffc823", "#e8402c", "#1f8fe0", "#38b24a", "#ff6fa8", "#7a4bd0", "#ff8a1e", "#20b8c4"];
/** What stands around the oval. The same oval always looks the same. */
export function adorn(x: Ring): Placed[] {
  const r = random(x.oval.id.length * 977 + x.oval.level), xs = x.line.map((p) => p.x), ys = x.line.map((p) => p.y), x0 = Math.min(...xs) - 34, x1 = Math.max(...xs) + 34, y0 = Math.min(...ys) - 44, y1 = Math.max(...ys) + 44, list: Placed[] = [], some = x.line.filter((_, i) => i % 5 === 0);
  // The pits need the strip inside the front straight.
  const pits = (X: number, Y: number, room: number) => X > x.pit.from - room - 6 && X < x.pit.to + room + 6 && Y < 0 && Y > -26 - room;
  const free = (X: number, Y: number, room: number, gap: number) => !pits(X, Y, room) && some.every((p) => Math.hypot(p.x - X, p.y - Y) > HALF + room + gap) && list.every((o) => Math.hypot(o.x - X, o.y - Y) > (things[o.kind].r + room) * 0.86);
  const clear = (kind: Kind, X: number, Y: number) => { const o = things[kind], up = o.tall * 1.74 * (kind === "crane" ? 0.45 : 0.85); return kind === "lamp" || some.every((p) => Math.abs(p.x - X) > o.r + 1.5 || Y - p.y < 0 || Y - p.y > up + HALF); };
  // People on the far side of the front straight, all along it.
  for (let X = x.pit.from; X < x.pit.to; X += 6.5) list.push({ kind: "crowd", x: X, y: HALF + 6.2, k: Math.floor(r() * 24) });
  const area = ((x1 - x0) * (y1 - y0)) / 1000, looks: [Kind, number, number][] = [["stand", 2.4, 3], ["tower", 0.5, 4], ...around[x.oval.look].filter(([k]) => k !== "stand" && k !== "tower")];
  for (const [kind, often, gap] of looks) for (let i = 0, put = 0; i < often * area * 7 && put < often * area; i++) { const X = x0 + r() * (x1 - x0), Y = y0 + r() * (y1 - y0); if (free(X, Y, things[kind].r, gap) && clear(kind, X, Y)) { list.push({ kind, x: X, y: Y, k: Math.floor(r() * 24) }); put++; } }
  return list.sort((a, b) => a.y - b.y);
}

type Puff = { x: number; y: number; r: number; age: number; life: number };
export type Tag = { name: string; me: boolean };
export type OvalScene = { draw: (r: Race, o: { dt: number; calm: boolean }) => void; resize: () => void };
export function createOval(canvas: HTMLCanvasElement, x: Ring, cars: Turntable[], tags: Tag[]): OvalScene {
  const g = canvas.getContext("2d")!, t = themes[x.oval.look], placed = adorn(x), sprites = new Map<string, { c: HTMLCanvasElement; x: number; y: number }>(), eye = { x: 0, y: 0, set: false }, puffs: Puff[] = [];
  let S = 12, px = 1, W = 1, H = 1, time = 0; const yaws = cars.map(() => 0), turned = cars.map(newTurned);
  const at = (s: number) => { const n = x.line.length, i = (((s / STEP) % n) + n) % n, a = x.line[Math.floor(i) % n], b = x.line[(Math.floor(i) + 1) % n], k = i - Math.floor(i); let turn = b.h - a.h; if (turn > Math.PI) turn -= 2 * Math.PI; if (turn < -Math.PI) turn += 2 * Math.PI; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, h: a.h + turn * k }; };
  const ring = (side: number) => { const p = new Path2D(); x.line.forEach((q) => p.lineTo(q.x - Math.sin(q.h) * side, q.y + Math.cos(q.h) * side)); p.closePath(); return p; };
  const road = ring(0), edges = [-1, 1].map((k) => ring(k * (HALF - 0.3))), lanes = [-0.5, 0.5].map((k) => ring(k * OVAL.lane)), wall = ring(HALF + 0.9), banner = ring(HALF + 0.9), kerbs = x.bends.map((b) => { const p = new Path2D(); for (let s = b.from; s <= b.to; s += STEP) { const q = at(s); p.lineTo(q.x + Math.sin(q.h) * HALF, q.y - Math.cos(q.h) * HALF); } return p; });
  const pit = new Path2D(), P = OVAL.pitLane; { const { from, to } = x.pit; pit.moveTo(from - 7, -OVAL.lane); pit.quadraticCurveTo(from + 1, -OVAL.lane, from + 6, P); pit.lineTo(to - 8, P); pit.quadraticCurveTo(to, P + 1, to + 9, -OVAL.lane); }
  const resize = () => { const box = canvas.getBoundingClientRect(); W = Math.max(1, canvas.clientWidth || box.width); H = Math.max(1, canvas.clientHeight || box.height); px = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(W * px); canvas.height = Math.round(H * px); S = scaleFor(W, H); sprites.clear(); };
  const sprite = (kind: Kind, k: number) => { const key = kind + (k % 6), had = sprites.get(key); if (had) return had; const o = things[kind], s = S * px, w = Math.ceil((o.r * 2 + 4) * s * (kind === "crane" ? 1.7 : 1)), up = Math.ceil((o.tall + 1.5) * s), down = Math.ceil((o.r * 0.75 + 1) * s), b = document.createElement("canvas"); b.width = w; b.height = up + down; const q = b.getContext("2d")!; q.translate(w / 2, up); q.lineJoin = "round"; o.draw(q, s, k % 6); const out = { c: b, x: w / 2 / px, y: up / px }; sprites.set(key, out); return out; };
  const sx = (X: number) => (X - eye.x) * S + W / 2, sy = (Y: number, z = 0) => (Y - eye.y) * S * 0.5 + H * 0.56 - z * S * RISE;
  /** The pit building stands behind the boxes and faces the viewer, with one door for every car. */
  const building = () => {
    const y = sy(OVAL.box - 4.6), a = boxOf(x, 0) - 4.5, b = boxOf(x, OVAL.cars - 1) + 4.5, h = S * 4.2, gap = (b - a) / OVAL.cars; if (y < -h || y > H + h) return; g.strokeStyle = INK; g.lineWidth = Math.max(1.5, S * 0.14); g.lineJoin = "round";
    g.fillStyle = "#ffffff"; g.beginPath(); g.rect(sx(a), y - h, (b - a) * S, h); g.fill(); g.stroke(); for (let i = 0; i < OVAL.cars; i++) { const X = sx(a + gap * (i + 0.1)), w = gap * 0.8 * S; g.fillStyle = "#33415f"; g.beginPath(); g.roundRect(X, y - h * 0.62, w, h * 0.62, [S * 0.4, S * 0.4, 0, 0]); g.fill(); g.stroke(); g.fillStyle = doors[i]; g.beginPath(); g.rect(X, y - h * 0.86, w, h * 0.2); g.fill(); g.stroke(); }
    g.fillStyle = "#e8402c"; g.beginPath(); g.moveTo(sx(a - 0.8), y - h); g.lineTo(sx(b + 0.8), y - h); g.lineTo(sx(b - 0.4), y - h - S * 1.5); g.lineTo(sx(a + 0.4), y - h - S * 1.5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.font = `800 ${Math.round(S * 1.15)}px sans-serif`; g.textAlign = "center"; for (const u of [0.2, 0.5, 0.8]) g.fillText("PIT", sx(a + (b - a) * u), y - h - S * 0.35);
  };
  const car = (r: Race, i: number, calm: boolean, X: number, Y: number) => {
    const c = r.cars[i], q = cars[i], shot = q.shots[0], w = q.wide * CAR * S, h = (w * shot.height) / shot.width, wob = !calm && c.v > 4 ? Math.sin(time * 41 + i) * 0.35 : 0; if (X < -w || X > W + w || Y < -h || Y > H + h) return; drawShot(g, q, yaws[i], X - w / 2, Y - h * q.ground + wob, w, turned[i]);
    // The pit crew kneels at both ends of the car.
    if (c.pit === 2) for (const [u, v, k] of [[-3.4, 1.7, 1], [3.4, 1.7, 2], [-3.2, -1.9, 3], [3.2, -1.9, 4]] as const) person(g, X + u * S, Y + v * S * 0.5 + (calm ? 0 : Math.abs(Math.sin(time * 12 + k)) * -S * 0.16), S * 0.85, i + k);
  };
  const label = (r: Race, i: number, X: number, Y: number, order: number[]) => {
    const c = r.cars[i], top = Y - S * 3.5; if (X < 0 || X > W || top < 0 || Y > H + 40) return; if (tags[i].me) { g.fillStyle = "#ffd23f"; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(X, top + S * 0.75); g.lineTo(X - S * 0.75, top - S * 0.25); g.lineTo(X + S * 0.75, top - S * 0.25); g.closePath(); g.fill(); g.stroke(); return; }
    if (c.pit === 2 || Math.abs(c.s - r.cars[ME].s) > 26) return; g.font = "700 12px sans-serif"; const text = `${order.indexOf(i) + 1}  ${tags[i].name}`, w = g.measureText(text).width + 12; g.fillStyle = "rgb(8 38 74 / .82)"; g.beginPath(); g.roundRect(X - w / 2, top - 9, w, 18, 9); g.fill(); g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, X, top + 0.5); g.textBaseline = "alphabetic";
  };
  resize();
  return { resize, draw(r, { dt, calm }) {
    time += dt; r.cars.forEach((c, i) => rollOn(turned[i], cars[i], c.v, c.pit === 3 && c.v > 0 && c.v < 6 ? 14 : 0, dt)); canvas.dataset.turn = turned[ME].at.map((v) => v.toFixed(2)).join(" "); const spots = r.cars.map((c, i) => { const p = at(c.s), near = at(c.s + 1), off = c.off, aim = c.pit === 0 ? laneAt(c.lane) : off, slip = Math.max(-0.22, Math.min(0.22, (aim - off) * 0.1)) * Math.min(1, c.v / 8); yaws[i] = near.h + slip - (c.push > 0.15 ? 0.16 : 0); return { x: p.x - Math.sin(p.h) * off, y: p.y + Math.cos(p.h) * off, h: p.h, i }; });
    const me = spots[ME], look = { x: me.x + Math.cos(me.h) * 7, y: me.y + Math.sin(me.h) * 9 }, ease = eye.set ? 1 - Math.exp(-dt * 6) : 1; eye.set = true; eye.x += (look.x - eye.x) * ease; eye.y += (look.y - eye.y) * ease;
    g.setTransform(px, 0, 0, px, 0, 0); g.fillStyle = t.ground; g.fillRect(0, 0, W, H); g.setTransform(S * px, 0, 0, S * 0.5 * px, (W / 2 - eye.x * S) * px, (H * 0.56 - eye.y * S * 0.5) * px);
    const wide = W / S / 2 + 8, high = H / S + 8, band = 9; g.fillStyle = t.tile; for (let i = Math.floor((eye.x - eye.y - wide - high) / band); i <= (eye.x - eye.y + wide + high) / band; i++) if (i % 2 === 0) { const X = i * band + eye.y; g.beginPath(); g.moveTo(X - high, eye.y - high); g.lineTo(X + band - high, eye.y - high); g.lineTo(X + band + high, eye.y + high); g.lineTo(X + high, eye.y + high); g.fill(); }
    g.lineJoin = "round"; g.lineCap = "butt"; const stroke = (q: Path2D, w: number, color: string, dash: number[] = []) => { g.lineWidth = w; g.strokeStyle = color; g.setLineDash(dash); g.stroke(q); };
    stroke(pit, 5.4, t.edge); stroke(pit, 4.6, "#4a5362"); g.fillStyle = "#6d7889"; g.fillRect(boxOf(x, 0) - 5, OVAL.box - 3, boxOf(x, OVAL.cars - 1) - boxOf(x, 0) + 10, 5.2);
    stroke(road, OVAL.width + 3.4, "rgb(10 24 50 / .22)"); stroke(road, OVAL.width + 1, t.edge); stroke(road, OVAL.width, t.road); lanes.forEach((q) => stroke(q, 0.2, "rgb(255 255 255 / .55)", [2.6, 3.4])); edges.forEach((q) => stroke(q, 0.28, t.line)); kerbs.forEach((q) => { stroke(q, 1.2, t.curb[1]); stroke(q, 1.2, t.curb[0], [1.7, 1.7]); });
    // The way into the pits crosses the inner edge of the road.
    stroke(pit, 4.4, "rgb(74 83 98 / .9)"); stroke(pit, 0.18, "#ffd23f", [1.4, 1.6]); g.setLineDash([]); for (let i = 0; i < OVAL.cars; i++) { const X = boxOf(x, i); g.lineWidth = 0.22; g.strokeStyle = i === ME ? "#ffd23f" : "#ffffff"; if (i === ME) { g.fillStyle = "rgb(255 210 63 / .4)"; g.fillRect(X - 3.2, OVAL.box - 2.4, 6.4, 4.4); } g.strokeRect(X - 3.2, OVAL.box - 2.4, 6.4, 4.4); }
    for (let i = 0; i < OVAL.width; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? "#ffffff" : INK; g.fillRect(j - 1, -HALF + i, 1, 1); } stroke(wall, 0.9, INK); stroke(wall, 0.62, "#ffffff"); stroke(banner, 0.62, t.curb[0], [5, 9]); g.setLineDash([]);
    g.setTransform(px, 0, 0, px, 0, 0);
    if (t.night) { g.fillStyle = t.night; g.globalCompositeOperation = "multiply"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over"; for (const q of spots) { const X = sx(q.x + Math.cos(q.h) * 6), Y = sy(q.y + Math.sin(q.h) * 6), f = g.createRadialGradient(X, Y, 0, X, Y, S * 6); f.addColorStop(0, "rgb(255 246 190 / .5)"); f.addColorStop(1, "rgb(255 246 190 / 0)"); g.save(); g.translate(X, Y); g.scale(1, 0.5); g.translate(-X, -Y); g.fillStyle = f; g.beginPath(); g.arc(X, Y, S * 6, 0, 7); g.fill(); g.restore(); } }
    for (const q of spots) shade(g, sx(q.x), sy(q.y), S * 2.3);
    // Everything that stands, from the back to the front.
    const list: { y: number; draw: () => void }[] = [{ y: OVAL.box - 4.6, draw: building }, ...spots.map((q) => ({ y: q.y, draw: () => car(r, q.i, calm, sx(q.x), sy(q.y)) }))], low = eye.y + (H * 0.44) / (S * 0.5) + 24, top = eye.y - (H * 0.56) / (S * 0.5) - 8, reach = W / 2 / S + 12;
    for (const o of placed) if (o.y > top && o.y < low && Math.abs(o.x - eye.x) < reach && o.kind !== "parked") list.push({ y: o.y, draw: () => { const q = sprite(o.kind, o.k), hop = o.kind === "crowd" && !calm ? Math.abs(Math.sin(time * 8 + o.k)) * S * 0.25 : 0; g.drawImage(q.c, sx(o.x) - q.x, sy(o.y) - q.y - hop, q.c.width / px, q.c.height / px); } });
    list.sort((a, b) => a.y - b.y).forEach((o) => o.draw());
    if (dt > 0) spots.forEach((q) => { const c = r.cars[q.i]; if ((c.push > 0.12 || (c.pit === 3 && c.v < 6 && c.v > 0)) && puffs.length < 90) puffs.push({ x: q.x - Math.cos(q.h) * 2.4 + Math.sin(time * 77) * 0.8, y: q.y - Math.sin(q.h) * 2.4 + Math.cos(time * 53) * 0.8, r: 0.6, age: 0, life: 0.7 }); });
    for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.age += dt; if (q.age >= q.life) { puffs.splice(i, 1); continue; } const e = q.age / q.life; g.fillStyle = `rgb(${t.smoke} / ${(0.42 * (1 - e)).toFixed(2)})`.replace(/(\d+),(\d+),(\d+)/, "$1 $2 $3"); g.beginPath(); g.arc(sx(q.x), sy(q.y, 0.4 + e), (q.r + e * 1.8) * S, 0, 7); g.fill(); }
    // Lines of air show that you follow another car closely.
    const mine = r.cars[ME]; if (mine.draft && !calm) { g.strokeStyle = "rgb(255 255 255 / .75)"; g.lineWidth = 2; g.lineCap = "round"; for (let i = 0; i < 6; i++) { const k = (time * 2.6 + i / 6) % 1, u = 5 - k * 11, v = (i % 3) * 1.7 - 1.7, on = (d: number): [number, number] => [sx(me.x + Math.cos(me.h) * (u + d) - Math.sin(me.h) * v), sy(me.y + Math.sin(me.h) * (u + d) + Math.cos(me.h) * v, 0.7)]; g.globalAlpha = Math.sin(k * Math.PI); g.beginPath(); g.moveTo(...on(0)); g.lineTo(...on(2.2)); g.stroke(); } g.globalAlpha = 1; }
    if (t.night) for (const o of placed) if ((o.kind === "lamp" || o.kind === "tower") && Math.abs(o.x - eye.x) < reach && o.y > top && o.y < low) { const X = sx(o.x) + (o.kind === "lamp" ? S * 1.4 : 0), Y = sy(o.y) - S * (o.kind === "lamp" ? 6.6 : 12.5), R = S * (o.kind === "lamp" ? 5 : 8), f = g.createRadialGradient(X, Y, 0, X, Y, R); f.addColorStop(0, "rgb(255 240 170 / .55)"); f.addColorStop(1, "rgb(255 240 170 / 0)"); g.fillStyle = f; g.fillRect(X - R, Y - R, R * 2, R * 2); }
    const order = r.cars.map((_, i) => i).sort((a, b) => r.cars[b].s - r.cars[a].s); for (const q of [...spots].reverse()) label(r, q.i, sx(q.x), sy(q.y), order);
  } };
}
