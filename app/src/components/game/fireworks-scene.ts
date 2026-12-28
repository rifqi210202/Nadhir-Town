// The fireworks of the New Year show, drawn on a canvas over the town at night. Every burst is a ball of sparks in space, seen in perspective.
import { heightAt, SHOW, type Kind, type Rocket } from "@/game/party";

type Spark = { x: number; y: number; vx: number; vy: number; vz: number; t: number; life: number; c: string; w: number; drag: number; fall: number; /** For a word in the sky: where to go. */ to?: [number, number] };
export const palette = [["#ff5a7a", "#ffd9e2"], ["#ffd23f", "#fff6c8"], ["#4fb4ff", "#e2f4ff"], ["#7be05a", "#ecffd9"], ["#c58bff", "#f3e6ff"], ["#ff9a3d", "#ffe7cf"]];
const up = 0.82, top = 0.22;   // the roofs and the highest point, as shares of the height
const heart = (a: number): [number, number] => [16 * Math.sin(a) ** 3 / 17, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17];
const star = (a: number): [number, number] => { const k = (a / (2 * Math.PI)) * 10, i = Math.floor(k), f = k - i, p = (n: number) => { const r = n % 2 ? 0.42 : 1, b = (n * Math.PI) / 5; return [Math.sin(b) * r, Math.cos(b) * r]; }, [x, y] = p(i), [u, v] = p(i + 1); return [x + (u - x) * f, y + (v - y) * f]; };

export function createSky(canvas: HTMLCanvasElement, calm: boolean) {
  const ctx = canvas.getContext("2d")!; let sparks: Spark[] = [], w = 0, h = 0, k = 1, idle = 0;
  const size = () => { k = Math.min(2, devicePixelRatio || 1); w = canvas.clientWidth; h = canvas.clientHeight; if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); } };
  const at = (r: Pick<Rocket, "x">, ms: number): [number, number] => [r.x * w, h * (up - (up - top) * heightAt(ms))];
  const add = (x: number, y: number, vx: number, vy: number, vz: number, c: string, more: Partial<Spark> = {}) => sparks.push({ x, y, vx, vy, vz, c, t: 0, life: 1.3 + Math.random() * 0.6, w: 2, drag: 2.1, fall: 34, ...more });
  const burst = (x: number, y: number, kind: Kind, color: number, power: number) => {
    const [c, light] = palette[color], n = Math.round((calm ? 46 : 130) * (0.45 + power * 0.55)), s = Math.min(w, h * 1.5) * (0.24 + 0.2 * power), ball = (many: number, speed: number, col: string, more?: Partial<Spark>) => { for (let i = 0; i < many; i++) { const u = 1 - (2 * (i + 0.5)) / many, a = i * 2.39996, q = Math.sqrt(1 - u * u), v = speed * (0.94 + Math.random() * 0.12); add(x, y, Math.cos(a) * q * v, u * v, Math.sin(a) * q * v, col, more); } };
    if (kind === "heart" || kind === "star") { const f = kind === "heart" ? heart : star; for (let i = 0; i < n; i++) { const [u, v] = f((i / n) * Math.PI * 2); add(x, y, u * s, -v * s, 0, i % 3 ? c : light, { life: 1.7, fall: 18 }); } }
    else if (kind === "ring") { ball(n * 0.35, s * 0.42, light); for (let i = 0; i < n * 0.8; i++) { const a = (i / (n * 0.8)) * Math.PI * 2; add(x, y, Math.cos(a) * s * 1.1, Math.sin(a) * s * 0.42, Math.sin(a) * s, c, { life: 1.6 }); } }
    else if (kind === "willow") ball(n, s * 0.85, "#ffc94f", { life: 2.5, fall: 62, drag: 1.7, w: 1.6 });
    else if (kind === "double") { ball(n * 0.7, s, c); ball(n * 0.45, s * 0.5, palette[(color + 2) % 6][0]); } else { ball(n, s, c); ball(n * 0.2, s * 0.3, light); }
  };
  return {
    burst: (r: Rocket, ms: number, power: number) => { const [x, y] = at(r, ms); burst(x, y, r.kind, r.color, power); return [x / w, y / h] as const; },
    /** A rocket nobody lit: a few sparks that fall. */
    dud: (r: Rocket) => { const [x, y] = at(r, SHOW.rise); for (let i = 0; i < 10; i++) add(x, y, (Math.random() - 0.5) * 30, Math.random() * 20, 0, "#b9c4d0", { life: 0.9, fall: 90 }); },
    volley: (i: number) => burst(w * (0.12 + ((i * 0.37) % 0.78)), h * (0.16 + ((i * 0.23) % 0.3)), (["peony", "ring", "double", "willow"] as const)[i % 4], i % 6, 0.85),
    word: (text: string) => { const o = document.createElement("canvas"), W = 146, H = 64; o.width = W; o.height = H; const g = o.getContext("2d")!; g.font = "900 62px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, W / 2, H / 2 + 3, W - 6); const d = g.getImageData(0, 0, W, H).data, scale = Math.min((w * 0.8) / W, (h * 0.36) / H), step = calm ? 5 : 4;
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 128) add(w / 2, h * 0.32, 0, 0, 0, x < W / 2 ? "#ffd23f" : "#ff8fb0", { to: [w / 2 + (x - W / 2) * scale, h * 0.32 + (y - H / 2) * scale], life: 3 + Math.random() * 0.4, w: Math.max(2, scale * 1.7), fall: 60 }); },
    /** Draws one moment. `flying` is the rocket on its way, with its time. */
    frame(dt: number, flying: { r: Rocket; ms: number; open: boolean } | null) {
      size(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = `rgb(0 0 0 / ${Math.min(1, dt * 11)})`; ctx.fillRect(0, 0, w, h); idle = sparks.length || flying ? 0 : idle + dt; if (idle > 0.4) ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = "source-over"; ctx.lineCap = "round";
      sparks = sparks.filter((p) => { p.t += dt; const f = p.t / p.life; if (f >= 1) return false;
        let x: number, y: number, px: number, py: number; if (p.to) { const go = (t: number) => 1 - Math.exp(-t * 5), hang = Math.max(0, p.t - p.life + 0.9), q = (t: number): [number, number] => [p.x + (p.to![0] - p.x) * go(t), p.y + (p.to![1] - p.y) * go(t) + hang * hang * p.fall]; [x, y] = q(p.t); [px, py] = q(Math.max(0, p.t - 0.02)); }
        else { const q = (t: number): [number, number] => { const m = (1 - Math.exp(-p.drag * t)) / p.drag * 1.5, z = 1 + (p.vz * m) / 900; return [p.x + p.vx * m * z, p.y + p.vy * m * z + p.fall * t * t]; }; [x, y] = q(p.t); [px, py] = q(Math.max(0, p.t - 0.035)); }
        const fade = f < 0.55 ? 1 : (1 - f) / 0.45, blink = f > 0.6 && !calm ? 0.5 + 0.5 * Math.sin(p.t * 40 + p.vx) : 1; ctx.globalAlpha = fade * blink; ctx.strokeStyle = f < 0.1 ? "#fff" : p.c; ctx.lineWidth = p.w * (1 - f * 0.4); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y + 0.01); ctx.stroke(); return true; });
      if (flying) { const { r, ms, open } = flying, [x, y] = at(r, ms); if (open) { ctx.globalAlpha = 1; ctx.strokeStyle = "#fff6c8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); if (Math.random() < 0.7) add(x, y + 8, (Math.random() - 0.5) * 16, 30, 0, "#ffb347", { life: 0.35, w: 1.4 }); } }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; return sparks.length;
    },
    place: (r: Rocket, ms: number) => { const [x, y] = at(r, ms); return [x, y] as const; },
  };
}
