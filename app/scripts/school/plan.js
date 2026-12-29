// What stands around a lesson of the driving school: live.js builds it on the graphics card, soft.js draws it without one.
// Every entry is [x, y, z, how long, how high, how wide, color], measured from its middle. The dice always fall the same way for a lesson.
export const rad = (d) => (d * Math.PI) / 180;
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** The other cars, and the drawings on the signs. */
export const parked = [["honda-brio-2019", "#ffc21a"], ["vw-beetle-1967", "#4fb4ff"], ["honda-brio-2019", "#e8443a"], ["vw-beetle-1967", "#7cc84a"]];
export const word = (text, back, front) => (x, w, h) => { x.fillStyle = back; x.fillRect(0, 0, w, h); x.strokeStyle = "#ffffff"; x.lineWidth = h * 0.06; x.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); x.fillStyle = front; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${h * 0.62}px "Lilita One", sans-serif`; x.fillText(text, w / 2, h * 0.54, w * 0.9); };
export const round = (text, back, edge, front, sides) => (x, w) => { const r = w / 2, shape = (k) => { x.beginPath(); if (sides) for (let i = 0; i < sides; i++) { const a = ((i + 0.5) * 2 * Math.PI) / sides; x.lineTo(r + Math.cos(a) * k, r + Math.sin(a) * k); } else x.arc(r, r, k, 0, 7); x.closePath(); x.fill(); }; x.fillStyle = edge; shape(r * 0.98); x.fillStyle = back; shape(r * 0.84); x.fillStyle = front; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${w * (text.length > 2 ? 0.3 : 0.5)}px "Lilita One", sans-serif`; x.fillText(text, r, w * 0.53); };

/** @param {import("../../src/game/school.ts").Lesson} lesson
 * @param {{ x: number; z: number; h: number; back: boolean }[]} poses */
export function layout(lesson, poses) {
  const spots = [...lesson.cones, ...poses.map((p) => [p.x, p.z]), ...lesson.solids.map((s) => s.at)], xs = spots.map((p) => p[0]), zs = spots.map((p) => p[1]), x0 = Math.min(...xs) - 9, x1 = Math.max(...xs) + 9, z0 = Math.min(...zs) - 8, z1 = Math.max(...zs) + 8, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  // The road runs on a little before the start and after the end.
  const road = [{ ...poses[0], x: poses[0].x - Math.cos(poses[0].h) * 3, z: poses[0].z - Math.sin(poses[0].h) * 3 }, ...poses], e = poses[poses.length - 1]; road.push({ ...e, x: e.x + Math.cos(e.h) * 4, z: e.z + Math.sin(e.h) * 4 });
  const r = dice(lesson.id.length * 811 + 7);
  const trunks = [], crowns = [], tree = (x, z) => { const k = 0.8 + r() * 0.7, c = ["#3fae3c", "#58c247", "#2f9a48"][Math.floor(r() * 3)]; trunks.push([x, 0.9 * k, z, 0.17 * k, 1.8 * k, 0.17 * k]); crowns.push([x, 2.5 * k, z, 1.25 * k, 1.15 * k, 1.25 * k, c], [x + 0.5 * k, 3.3 * k, z + 0.2, 0.85 * k, 0.8 * k, 0.85 * k, c]); };
  for (let x = x0; x < x1 + 4; x += 5 + r() * 3) { tree(x, z0 - 2.5 - r() * 4); tree(x + 2, z1 + 3.5 + r() * 5); } for (let z = z0; z < z1; z += 5 + r() * 2) tree(x0 - 3 - r() * 4, z);
  const tires = []; for (let x = x0 + 1; x < x1; x += 2.6) for (const z of [z0 + 0.7, z1 - 0.7]) tires.push([x, 0.18, z, 0.42, 0.36, 0.42, Math.round(x) % 2 ? "#ffffff" : "#e8443a"]);
  const bits = []; for (const s of lesson.solids) if (s.car === undefined) { const along = s.l >= s.w, long = along ? s.l : s.w, n = Math.max(1, Math.round(long / 1.4)), high = s.tall ? 1.5 : 0.75; for (let i = 0; i < n; i++) { const d = ((i + 0.5) / n - 0.5) * long; bits.push([s.at[0] + (along ? d : 0), high / 2, s.at[1] + (along ? 0 : d), along ? long / n - 0.02 : s.l, high, along ? s.w : long / n - 0.02, s.tall ? (i % 2 ? "#4c9be0" : "#5fb0f2") : i % 2 ? "#ffffff" : "#e8352b"]); } if (s.tall) bits.push([s.at[0], 1.56, s.at[1], s.l + 0.12, 0.12, s.w + 0.12, "#ffffff"]); }
  return { x0, x1, z0, z1, cx, cz, road, trunks, crowns, tires, bits };
}
