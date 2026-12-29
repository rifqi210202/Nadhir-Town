// Where everything stands in the town of the online taxi: live.js builds it on the graphics card, soft.js draws it without one.
// Every entry is [x, y, z, how long, how high, how wide, color], measured from its middle. The dice always fall the same way, so the town is always the same.
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const walls = ["#ffd9a0", "#ffb3a0", "#bfe3f7", "#d8c7f5", "#c5ecc9", "#fff0c9", "#f7c6da", "#b9d4ea", "#f4a261", "#e9edf1"], roofs = ["#c8431a", "#1f6fc4", "#7a4320", "#2f9a48", "#6d3fdc", "#59636e"], shades = ["#e8443a", "#1f6fc4", "#2f9a48", "#ff8a1f", "#8a5cf0"];
/** @param {{ wide: number; deep: number; wall: number; block: number; road: number; cols: number; rows: number }} town */
export function layout(town) {
  const { block: B, road: R, wide, deep, wall } = town;
  const flats = { road: [], walk: [], white: [], yellow: [], grass: [] }, flat = (to, x, z, l, w, y) => flats[to].push([x, y, z, l, 1, w]);
  // Streets: dark asphalt over a light sidewalk, a dashed line in the middle, crossings where the lights are.
  flats.walk.push([wide / 2, -0.03, deep / 2, wide + 90, 1, deep + 90]);
  for (let c = 0; c < town.cols; c++) flat("road", c * B, deep / 2, R * 2, deep + R * 2, -0.012); for (let r = 0; r < town.rows; r++) flat("road", wide / 2, r * B, wide + R * 2, R * 2, -0.01);
  for (let r = 0; r < town.rows; r++) for (let c = 0; c < town.cols - 1; c++) for (let i = 0; i < 6; i++) flat("white", c * B + R + 1.9 + i * 2.1, r * B, 1.1, 0.13, 0.004);
  for (let c = 0; c < town.cols; c++) for (let r = 0; r < town.rows - 1; r++) for (let i = 0; i < 6; i++) flat("white", c * B, r * B + R + 1.9 + i * 2.1, 0.13, 1.1, 0.004);
  // A yellow edge where nobody may park.
  for (let c = 0; c < town.cols; c++) for (let r = 0; r < town.rows; r++) for (const [dx, dz] of [[1, 0], [0, 1]]) { if (c + dx >= town.cols || r + dz >= town.rows) continue; const x = c * B + (dx * B) / 2, z = r * B + (dz * B) / 2; for (const k of [-1, 1]) flat("yellow", x + dz * k * (R - 0.15), z + dx * k * (R - 0.15), dx ? B - 2 * R - 0.6 : 0.12, dz ? B - 2 * R - 0.6 : 0.12, 0.003); }

  // Every block: four houses around a yard, or a park. Outside the last street stands one more row, so the town never ends in a field.
  const r = dice(4711), small = [], tall = [], tops = [], pointed = [], awnings = [], doors = [], trunks = [], crowns = [], lamps = [], bulbs = [], benches = [], water = [];
  const tree = (x, z, k = 0.8 + r() * 0.5) => { const c = ["#3fae3c", "#58c247", "#2f9a48"][Math.floor(r() * 3)]; trunks.push([x, 0.8 * k, z, 0.15 * k, 1.6 * k, 0.15 * k]); crowns.push([x, 2.2 * k, z, 1.1 * k, 1 * k, 1.1 * k, c], [x + 0.4 * k, 2.9 * k, z + 0.2, 0.75 * k, 0.7 * k, 0.75 * k, c]); };
  const house = (x, z, l, w) => { const high = r() < 0.4 ? 6.5 + r() * 5 : 3.6 + r() * 1.6, c = walls[Math.floor(r() * walls.length)], top = roofs[Math.floor(r() * roofs.length)]; (high > 6 ? tall : small).push([x, high / 2, z, l, high, w, c]); if (high < 6 && r() < 0.6) pointed.push([x, high + 0.8, z, l * 1.02, 1.6, w * 1.02, top]); else tops.push([x, high + 0.12, z, l + 0.3, 0.28, w + 0.3, top]); if (high > 6 && r() < 0.5) tops.push([x + 0.8, high + 0.8, z - 0.5, 1.4, 1.2, 1.4, "#dfe7ee"]);
    // A striped awning and a door on the street side.
    const s = shades[Math.floor(r() * shades.length)]; for (const [dx, dz, ow] of [[1, 0, w], [-1, 0, w], [0, 1, l], [0, -1, l]]) { const n = 5; for (let i = 0; i < n; i++) { const q = ((i + 0.5) / n - 0.5) * ow * 0.8; awnings.push([x + dx * (l / 2 + 0.24) + dz * q, 1.62, z + dz * (w / 2 + 0.24) + dx * q, dx ? 0.5 : (ow * 0.8) / n, 0.14, dz ? 0.5 : (ow * 0.8) / n, i % 2 ? "#ffffff" : s]); } doors.push([x + dx * (l / 2 + 0.01), 0.65, z + dz * (w / 2 + 0.01), dx ? 0.05 : 0.9, 1.3, dz ? 0.05 : 0.9, "#5e3820"]); } };
  const inner = B - 2 * wall - 0.9;
  for (let c = -1; c < town.cols; c++) for (let q = -1; q < town.rows; q++) {
    const x = (c + 0.5) * B, z = (q + 0.5) * B, edge = c < 0 || q < 0 || c === town.cols - 1 || q === town.rows - 1, park = (c === 1 && q === 1) || (c === 4 && q === 2);
    if (park) { flat("grass", x, z, inner + 1, inner + 1, -0.02); water.push([x, 0.02, z, 2.6, 0.06, 1.9]); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; tree(x + Math.cos(a) * 4.3, z + Math.sin(a) * 4.3); } for (const k of [-1, 1]) benches.push([x + k * 3.3, 0.3, z, 0.5, 0.14, 1.6, "#a8693a"]); continue; }
    for (const a of [-1, 1]) for (const b of [-1, 1]) house(x + (a * (inner + 0.4)) / 4, z + (b * (inner + 0.4)) / 4, inner / 2 - 0.5, inner / 2 - 0.5); if (!edge) tree(x, z, 1.1);
  }
  // Lamps and small trees on the sidewalks.
  for (let c = 0; c < town.cols; c++) for (let q = 0; q < town.rows; q++) for (const [a, b] of [[1, 0], [0, 1]]) { if (c + a >= town.cols || q + b >= town.rows) continue; for (const k of [-1, 1]) for (const f of [0.31, 0.69]) { const x = c * B + a * B * f + b * k * (R + 0.45), z = q * B + b * B * f + a * k * (R + 0.45); if (f < 0.5 === k > 0) { lamps.push([x, 1.7, z, 0.055, 3.4, 0.055, "#3a4653"], [x - b * k * 0.35, 3.4, z - a * k * 0.35, b ? 0.4 : 0.05, 0.05, a ? 0.4 : 0.05, "#3a4653"]); bulbs.push([x - b * k * 0.7, 3.32, z - a * k * 0.7, 0.18, 0.1, 0.18, "#fff3c4"]); } else tree(x + b * k * 0.15, z + a * k * 0.15, 0.62); } }

  return { flats, small, tall, tops, pointed, awnings, doors, trunks, crowns, lamps, bulbs, benches, water };
}
