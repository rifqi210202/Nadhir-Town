// Where everything stands in the town. The model that is photographed, the pins on the map and the tests all read it here.
// The town is one grid of equal blocks, seen on a slant: rows of five and four, with a street of two lanes between all of them.
export const PITCH = 7.2, BLOCK = 5.6;
/** The middle of a block: the row from the back to the front, and how far left or right of the middle, in half blocks. */
export const cell = (row, side) => ({ row, side, x: ((row + side) / 2) * PITCH, y: ((row - side) / 2) * PITCH });
export const sides = (row) => (row % 2 ? [-3, -1, 1, 3] : [-4, -2, 0, 2, 4]);
/** Who stands where, from the back to the front and from left to right. `lot0` to `lot12` are for sale: your own businesses go there. The town is full, so two of the last ones lie next to the formula arena, one in the petrol district, and one behind the back row. */
const town = [
  ["lot3", "lot1", "wayan", "school", "insure"],
  ["lot2", "rina", "mei", "hall"],
  ["yard", "bagas", "home", "tigor", "cinema"],
  ["lot4", "friends", "sari", "lot0"],
  ["cafe", "lot5", "dealer", "biz", "lot8"],
  ["lot6", "spklu", "fair", "lot7"],
];
export const blocks = [...town.flatMap((list, row) => list.map((id, i) => ({ id, ...cell(row, sides(row)[i]) }))), { id: "lot9", ...cell(18, 4) }, { id: "lot10", ...cell(18, -4) }, { id: "lot11", ...cell(29, 1) }, { id: "lot12", ...cell(-1, 1) }];
export const blockOf = Object.fromEntries(blocks.map((b) => [b.id, b]));
/** The EV District has the eight rows in front, a block for every brand. */
export const EV_ROWS = [6, 13];
export const evBlocks = Array.from({ length: 8 }, (_, i) => sides(6 + i).map((side) => cell(6 + i, side))).flat();
/** In front of that lies the racing quarter: the arena on four blocks in the middle, without a street between them, and a garage for each of the fourteen drivers around it. */
const quarter = [14, 15, 16, 17].flatMap((row) => sides(row).map((side) => cell(row, side))), oval = new Set(["14,0", "15,-1", "15,1", "16,0"]);
export const arena = { row: 15, side: 0, x: 7.5 * PITCH, y: 7.5 * PITCH, half: PITCH / 2 + BLOCK / 2 }, arenaBlocks = quarter.filter((c) => oval.has(`${c.row},${c.side}`)), driverBlocks = quarter.filter((c) => !oval.has(`${c.row},${c.side}`));
/** And in front of that the formula quarter: the F1 arena on four blocks, your own garage for formula cars next to it, and one for each of the eleven others. The two blocks in the far corners are `lot9` and `lot10`. */
const paddock = [18, 19, 20, 21].flatMap((row) => sides(row).map((side) => cell(row, side))), circuit = new Set(["18,0", "19,-1", "19,1", "20,0"]), SPARE = new Set(["18,-4", "18,4"]), MINE = "20,-2";
export const f1Arena = { row: 19, side: 0, x: 9.5 * PITCH, y: 9.5 * PITCH, half: PITCH / 2 + BLOCK / 2 }, f1ArenaBlocks = paddock.filter((c) => circuit.has(`${c.row},${c.side}`)), myF1Block = paddock.find((c) => `${c.row},${c.side}` === MINE), teamBlocks = paddock.filter((c) => { const k = `${c.row},${c.side}`; return !circuit.has(k) && !SPARE.has(k) && k !== MINE; });
/** Where your cars stand in front of your garage, from the middle of its block, the furthest first: twelve, one for every car. */
export const F1_BAYS = Array.from({ length: 12 }, (_, i) => ({ x: -1.6 + (i % 3) * 1.575, y: -0.55 + Math.floor(i / 3) * 0.83 }));
/** The petrol district lies in front of all that: 34 dealers, and a petrol station in the middle of the first row you see. The block next to it is `lot11`. */
const fuel = Array.from({ length: 8 }, (_, i) => sides(22 + i).map((side) => cell(22 + i, side))).flat(), EXTRA = ["29,-1"], FREE = "29,1";
export const gasBlocks = fuel.filter((c) => ![...EXTRA, FREE].includes(`${c.row},${c.side}`)), gasExtras = fuel.filter((c) => EXTRA.includes(`${c.row},${c.side}`));
/** And the sport district in front of that: a block for each of the 13 dealers, and a square with a stage in the middle of the first row. */
const sporty = [30, 31, 32].flatMap((row) => sides(row).map((side) => cell(row, side)));
export const sportBlocks = sporty.filter((c) => c.row !== 32 || c.side), sportExtras = sporty.filter((c) => c.row === 32 && !c.side);
export const LOTS = 13, lots = Array.from({ length: LOTS }, (_, i) => blockOf[`lot${i}`]);
/** What always fits in the window, in pixels of the map, and the picture, which goes on past it on every side. */
export const VIEW = { x: -1152, y: -330, w: 2304, h: 4149 };
export const PICTURE = { x: -1632, y: -510, w: 3264, h: 4509 };
/** One business or building site by itself: this much around the middle of its block. */
export const CUT = { x: -190, y: -240, w: 380, h: 340 };
