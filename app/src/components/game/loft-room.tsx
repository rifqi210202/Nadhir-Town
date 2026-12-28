// Drawings of the second floor: the room on top of the garage building, and the round stands in it.
import { lampsOn } from "./climate-looks";
import type { DayPart } from "@/game/daytime";
import { memo } from "react";
import type { RoomLook } from "@/game/catalog";
import { iso, points, TILE } from "@/game/iso";
import type { Spot } from "@/game/loft";
import { floors, WALL, walls } from "./room-styles";

/** How far the garage below reaches down, in the unit of the walls. */
export const BELOW = 3.3;
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");

/** One side of the garage below, u along the wall and z up from the street. */
function Facade({ n, dark, doors, sky }: { sky?: DayPart; n: number; dark?: boolean; doors?: boolean }) {
  const k = Math.floor(n / 4);
  return <>
    <path d={rect(0, 0, n, BELOW)} fill={dark ? "#a8452f" : "#d2705a"} /><path d={many(9, (j) => many(n, (i) => rect(i + (j % 2) * 0.5, 0.1 + j * 0.34, 0.42, 0.26)))} fill={dark ? "#b9513a" : "#de8068"} />
    <path d={rect(0, 0, n, 0.35)} fill={dark ? "#3b4753" : "#4d5b69"} /><path d={rect(0, BELOW - 0.55, n, 0.4)} fill={dark ? "#e09a00" : "#ffc823"} /><path d={rect(0, BELOW - 0.15, n, 0.15)} fill={dark ? "#b9c9d6" : "#fff"} />
    {Array.from({ length: k }, (_, i) => { const u = (n - k * 4) / 2 + i * 4 + 0.55; return doors ? (
      <g key={i}><path d={rect(u - 0.12, 0, 3.14, 2.4)} fill="#fff" /><path d={rect(u, 0, 2.9, 2.28)} fill="#9fb0bf" /><path d={many(8, (j) => rect(u, 0.06 + j * 0.28, 2.9, 0.21))} fill="#dfe7ee" /></g>
    ) : <g key={i}><path d={rect(u, 0.9, 2.9, 1.45)} fill={dark ? "#dbe6ef" : "#fff"} /><path d={rect(u + 0.12, 1.02, 1.25, 1.2) + rect(u + 1.53, 1.02, 1.25, 1.2)} fill={lampsOn(sky) ? "#ffd873" : "#7cc3e6"} /><path d={`M${u + 0.3} 1.02l.6 1.200h.35l-.6-1.200ZM${u + 1.7} 1.02l.6 1.200h.35l-.6-1.200Z`} fill="#fff" opacity=".55" /></g>; })}
  </>;
}
/** The two doors of the lift that brings the cars up. */
const Lift = () => <g><path d={rect(0.5, 0, 2.7, 2.6)} fill="#ffc823" /><path d={rect(0.65, 0, 2.4, 2.2)} fill="#41505f" /><path d={rect(0.72, 0, 1.1, 2.12) + rect(1.88, 0, 1.1, 2.12)} fill="#c3d0dc" /><path d={rect(0.8, 0.1, 0.35, 1.9) + rect(1.96, 0.1, 0.35, 1.9)} fill="#eef3f7" /><path d="M1.500 2.300h.3l-.15.2ZM1.900 2.500h.3l-.15-.2Z" fill="#12283c" /></g>;
/** Big windows between the stands, because a showroom wants light. */
const Panes = ({ n, dark, sky = "day" }: { n: number; dark?: boolean; sky?: DayPart }) => <>{Array.from({ length: Math.floor((n - 3.400) / 4) }, (_, i) => { const u = 3.7 + i * 4; return <g key={i}><path d={rect(u, 1.25, 3.3, 1.5)} fill="#fff" /><path d={rect(u + 0.1, 1.35, 1, 1.3) + rect(u + 1.15, 1.35, 1, 1.3) + rect(u + 2.2, 1.35, 1, 1.3)} fill={sky !== "day" ? { dawn: "#ffc9a3", dusk: "#c4577c", night: "#1c2a66" }[sky] : dark ? "#7cc3e6" : "#a5dcf5"} />{sky === "night" && <path d={rect(u + 0.35, 2.3, 0.07, 0.08) + rect(u + 0.8, 1.9, 0.05, 0.06) + rect(u + 1.5, 2.4, 0.05, 0.06) + rect(u + 1.85, 2.05, 0.07, 0.08) + rect(u + 2.5, 2.35, 0.05, 0.06) + rect(u + 2.95, 1.95, 0.06, 0.07)} fill="#fff6c9" />}<path d={`M${u + 0.25} 1.350l.55 1.300h.3l-.55-1.300ZM${u + 2.35} 1.350l.55 1.300h.3l-.55-1.300Z`} fill="#fff" opacity=".7" /></g>; })}</>;

/** Everything behind the cars. The middle of the back corner is the origin, like downstairs. */
export const LoftRoom = memo(function LoftRoom({ n, room, sky }: { n: number; room: RoomLook; sky?: DayPart }) {
  return (
    <g>
      <g transform={`matrix(${TILE} ${TILE / 2} 0 -39 ${-TILE * n} ${(TILE / 2) * n + BELOW * 39})`}><Facade sky={sky} n={n} doors /></g>
      <g transform={`matrix(${TILE} ${-TILE / 2} 0 -39 0 ${TILE * n + BELOW * 39})`}><Facade sky={sky} n={n} dark /></g>
      <g transform={`matrix(${TILE} ${TILE / 2} ${-TILE} ${TILE / 2} 0 0)`}>{floors[room.floor](n)}</g>
      <polygon points={points([0, 0], [0.9, 0], [0.9, 0.9], [0.9, n], [0, n])} fill="#12283c" opacity={0.08} />
      <g transform={`matrix(${TILE} ${-TILE / 2} 0 -39 ${-TILE * n} ${(TILE / 2) * n})`}>{walls[room.wall](n, false)}<g transform={`matrix(-1 0 0 1 ${n} 0)`}><Panes sky={sky} n={n} /></g></g>
      <g transform={`matrix(${TILE} ${TILE / 2} 0 -39 0 0)`}>{walls[room.wall](n, true)}<Lift /><Panes sky={sky} n={n} dark /></g>
      <polygon points={points([0, 0, WALL], [n, 0, WALL], [n, -0.3, WALL], [-0.3, -0.3, WALL], [-0.3, n, WALL], [0, n, WALL])} fill="#fff" />
      <polygon points={points([0, n, 0], [-0.3, n, 0], [-0.3, n, WALL], [0, n, WALL])} fill="#dbe6ef" /><polygon points={points([n, 0, 0], [n, -0.3, 0], [n, -0.3, WALL], [n, 0, WALL])} fill="#b9c9d6" />
    </g>
  );
});
/** The glass rail along the open sides, in front of everything. */
export function Rail({ n }: { n: number }) {
  const posts = Array.from({ length: n / 2 + 1 }, (_, i) => i * 2), up = 0.62;
  return <g><polygon points={points([0, n, 0], [n, n, 0], [n, n, up], [0, n, up])} fill="#bfe7ff" opacity=".3" /><polygon points={points([n, 0, 0], [n, n, 0], [n, n, up], [n, 0, up])} fill="#8fcdf0" opacity=".34" />
    <path d={[...posts.map((i) => [[i, n], [i, n]] as const), ...posts.map((i) => [[n, i], [n, i]] as const)].map(([[x, y]]) => { const a = iso(x, y), b = iso(x, y, up); return `M${a.x} ${a.y}L${b.x} ${b.y}`; }).join("")} stroke="#e8eef3" strokeWidth="3" />
    <polyline points={points([0, n, up], [n, n, up], [n, 0, up])} fill="none" stroke="#1557a3" strokeWidth="7" strokeLinejoin="round" /><polyline points={points([0, n, up], [n, n, up], [n, 0, up])} fill="none" stroke="#fff" strokeWidth="3.500" strokeLinejoin="round" /></g>;
}
/** How far a stand lifts what is on it, in pixels. */
export const LIFT = 9;
const R = { car: 1.8, item: 1.25 };
/** A round stand. Its middle is the origin. An empty one is only marked on the floor. */
export function Stand({ kind, empty }: { kind: Spot["kind"]; empty?: boolean }) {
  const rx = R[kind] * TILE * Math.SQRT2, ry = rx / 2;
  if (empty) return <g><ellipse rx={rx - 4} ry={ry - 2} fill="#fff" opacity=".28" /><ellipse rx={rx - 4} ry={ry - 2} fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="13 9" /><ellipse rx={rx - 4} ry={ry - 2} fill="none" stroke="#1557a3" strokeWidth="3" strokeDasharray="13 9" /></g>;
  return <g><ellipse cy="5" rx={rx + 5} ry={ry + 4} fill="#12283c" opacity=".2" /><path d={`M${-rx} ${-LIFT}v${LIFT}a${rx} ${ry} 0 0 0 ${2 * rx} 0v${-LIFT}Z`} fill="#1557a3" /><path d={`M${-rx} ${-LIFT / 2}a${rx} ${ry} 0 0 0 ${2 * rx} 0`} fill="none" stroke="#ffc823" strokeWidth="2.500" />
    <ellipse cy={-LIFT} rx={rx} ry={ry} fill="#e4ecf3" stroke="#fff" strokeWidth="2" /><ellipse cy={-LIFT} rx={rx * 0.86} ry={ry * 0.86} fill="#f6f9fc" /><path d={`M${-rx * 0.6} ${-LIFT - ry * 0.45}A${rx * 0.75} ${ry * 0.75} 0 0 1 ${rx * 0.1} ${-LIFT - ry * 0.74}`} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></g>;
}
