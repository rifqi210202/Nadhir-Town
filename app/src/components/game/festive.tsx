// What an event hangs up around the garage. All drawn here.
import { memo } from "react";
import { iso, points } from "@/game/iso";
import type { SeasonId } from "@/game/season";
import { can, Shape, signSpan } from "./art";
import { WALL } from "./room-styles";

/** A rope along the top of a wall from hook to hook, sagging in between, with something hanging every `step`. It runs straight over `gap`, where the name sign is. */
function rope(n: number, side: "x" | "y", step: number, gap: readonly [number, number] = [n, n]) {
  const part = (a: number, b: number) => { const k = Math.max(1, Math.round((b - a) / 3.4)); return Array.from({ length: k }, (_, i) => [a + ((b - a) * i) / k, a + ((b - a) * (i + 1)) / k]); }, spans = [...part(0, gap[0]), ...(gap[1] < n - 0.6 ? part(gap[1], n) : [])];
  const z = (u: number) => { const s = spans.find(([a, b]) => u >= a && u <= b); if (!s) return WALL - 0.12; const k = (u - s[0]) / (s[1] - s[0]); return WALL - 0.12 - Math.min(1.5, (s[1] - s[0]) * 0.45) * k * (1 - k); }, at = (u: number, h = 0): [number, number, number] => (side === "x" ? [u, 0.02, z(u) - h] : [0.02, u, z(u) - h]);
  const line = Array.from({ length: Math.ceil(n * 3) + 1 }, (_, i) => { const p = iso(...at(Math.min(n, i / 3))); return `${i ? "L" : "M"}${p.x} ${p.y}`; }).join("");
  return { line, at, hooks: Array.from({ length: Math.floor((n - 0.3) / step) }, (_, i) => 0.3 + i * step).filter((u) => u < gap[0] - 0.2 || (u > gap[1] + 0.2 && gap[1] < n - 0.6)) };
}
const Ketupat = ({ x, y, k = 1, i = 0 }: { x: number; y: number; k?: number; i?: number }) => <g transform={`translate(${x} ${y}) scale(${k})`} stroke="#2c6b22" strokeWidth={1.4} strokeLinejoin="round"><path d="M0-7V0" fill="none" /><path d="M-3 19c-3 5-2 9-5 13M3 19c3 5 2 9 5 13" fill="none" stroke="#8fc94a" strokeWidth={2.6} strokeLinecap="round" /><path d="M0 0 11 11 0 22-11 11Z" fill={i % 2 ? "#ffd23f" : "#6cc04a"} /><path d="M5.5 5.5-5.5 16.5 M0 0 M-5.5 5.5 5.5 16.5" fill="none" stroke={i % 2 ? "#e09a00" : "#d6f0a0"} strokeWidth={3} /></g>;
const Star = ({ x, y }: { x: number; y: number }) => <path transform={`translate(${x} ${y})`} d="M0-1 2.6 5 9 5.6 4 10 5.6 16.5 0 13-5.6 16.5-4 10-9 5.6-2.6 5Z" fill="#ffd23f" stroke="#b87400" strokeWidth={1.4} strokeLinejoin="round" />;
const party = ["#ff5a7a", "#ffd23f", "#4fb4ff", "#7be05a", "#c58bff"];

export const Festive = memo(function Festive({ n, edge = n, season, name }: { /** What the sign says, to keep it free. */ name: string; n: number; /** Where the pavement starts, when there is land for sale. */ edge?: number; season: SeasonId }) {
  const sides = (["y", "x"] as const).map((side) => ({ side, ...rope(n, side, season === "lebaran" ? 1.1 : 0.62, side === "x" ? signSpan(n, name) : undefined) }));
  // One tall banner at each end of the pavement
  const banner = ([x, y]: [number, number]) => { const p = iso(x, y), c = season === "newyear" ? ["#6d3fdc", "#ffd23f"] : season === "lebaran" ? ["#2f9e5b", "#ffd23f"] : ["#e02d2d", "#ffffff"]; return (
    <g key={x}><Shape p={can(x, y, 0, 0.16, 0.12, "#26333f")} /><g transform={`translate(${p.x} ${p.y})`}><path d="M0 0V-104q0-12 12-14" fill="none" stroke="#8a5a33" strokeWidth={4} strokeLinecap="round" />
      <path d="M2-104q2-10 12-12q16 8 12 26q-4 16 2 32t-6 40q-10-6-20-2Z" fill={c[0]} stroke="#12283c" strokeWidth={1.5} strokeLinejoin="round" />{season === "merdeka" ? <path d="M2-62q14 4 24-2q4 12 2 24t-6 20q-10-6-20-2Z" fill={c[1]} stroke="#12283c" strokeWidth={1.5} strokeLinejoin="round" /> : season === "lebaran" ? <><path d="M19-84a9 9 0 1 0 0 15 7.5 7.5 0 1 1 0-15Z" fill={c[1]} /><Ketupat x={13} y={-56} k={0.8} i={1} /></> : <><Star x={14} y={-98} /><Star x={13} y={-72} /><Star x={13} y={-46} /></>}</g></g>); };
  return (
    <g aria-hidden>
      {sides.map(({ side, line, at, hooks }) => (
        <g key={side}><path d={line} fill="none" stroke={season === "lebaran" ? "#b87400" : "#35506b"} strokeWidth={2} />
          {hooks.map((u, i) => {
            const p = iso(...at(u)), along = (d: number, h: number): [number, number, number] => { const [x, y, z] = at(u, h); return side === "x" ? [x + d, y, z] : [x, y + d, z]; };
            if (season === "lebaran") return i % 3 === 2 ? <Star key={i} x={p.x} y={p.y} /> : <Ketupat key={i} x={p.x} y={p.y + 3} k={0.85} i={i % 3} />;
            const flag = <polygon points={points(along(-0.21, 0), along(0.21, 0), along(0, 0.46))} fill={season === "merdeka" ? (i % 2 ? "#ffffff" : "#e02d2d") : party[i % 5]} stroke={season === "merdeka" ? "#9c1f12" : "#12283c"} strokeWidth={1} strokeLinejoin="round" />;
            return season === "newyear" && i % 2 ? <g key={i}><circle cx={p.x} cy={p.y + 6} r={9} fill={party[(i >> 1) % 5]} opacity={0.35} /><circle cx={p.x} cy={p.y + 6} r={4.5} fill={party[(i >> 1) % 5]} stroke="#fff" strokeWidth={1.5} /></g> : <g key={i}>{flag}</g>;
          })}</g>))}
      {banner([edge + 1.6, 0.6])}{banner([0.6, edge + 1.6])}
    </g>
  );
});

/** Fireworks over the roofs, in a layer of their own so the street behind them is not painted again and again. */
export function Fireworks({ n }: { n: number }) {
  return <>{([[-2, n * 0.7, 6.2, 0, 0], [-3, -3, 6.4, 1.1, 1], [n * 0.75, -2, 6.6, 2, 2], [-2.5, n * 0.2, 6.9, 2.7, 4]] as const).map(([x, y, z, wait, c]) => { const p = iso(x, y, z); return (
    <svg key={c} aria-hidden viewBox="-60 -60 120 120" className="anim-burst pointer-events-none absolute w-34" style={{ left: p.x - 68, top: p.y - 68, animationDelay: `${wait}s` }}>
      {Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, far = i % 2 ? 40 : 52; return <g key={i}><path d={`M${Math.cos(a) * 16} ${Math.sin(a) * 16}L${Math.cos(a) * far} ${Math.sin(a) * far}`} stroke={party[(c + i % 2) % 5]} strokeWidth={5} strokeLinecap="round" /><circle cx={Math.cos(a) * far} cy={Math.sin(a) * far} r={4.5} fill="#fff" /></g>; })}<circle r={7} fill="#fff6c8" /></svg>); })}</>;
}
