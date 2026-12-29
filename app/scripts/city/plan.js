// Where everything stands in the town. The model that is photographed, the pins on the map and the tests all read it here.
// The town is one grid of equal blocks, seen on a slant: rows of five and four, with a street of two lanes between all of them.
export const PITCH = 7.2, BLOCK = 5.6;
/** The middle of a block: the row from the back to the front, and how far left or right of the middle, in half blocks. */
export const cell = (row, side) => ({ row, side, x: ((row + side) / 2) * PITCH, y: ((row - side) / 2) * PITCH });
export const sides = (row) => (row % 2 ? [-3, -1, 1, 3] : [-4, -2, 0, 2, 4]);
/** Who stands where, from the back to the front and from left to right. `lot0` to `lot5` are for sale: your own businesses go there. */
const town = [
  ["lot3", "lot1", "wayan", "school", "insure"],
  ["lot2", "rina", "mei", "hall"],
  ["yard", "bagas", "home", "tigor", "cinema"],
  ["lot4", "friends", "sari", "lot0"],
  ["cafe", "lot5", "dealer", "biz", "square"],
  ["garden", "spklu", "lake", "playground"],
];
export const blocks = town.flatMap((list, row) => list.map((id, i) => ({ id, ...cell(row, sides(row)[i]) })));
export const blockOf = Object.fromEntries(blocks.map((b) => [b.id, b]));
/** The EV District has the eight rows in front, a block for every brand. */
export const EV_ROWS = [6, 13];
export const evBlocks = Array.from({ length: 8 }, (_, i) => sides(6 + i).map((side) => cell(6 + i, side))).flat();
export const LOTS = 6, lots = Array.from({ length: LOTS }, (_, i) => blockOf[`lot${i}`]);
/** What always fits in the window, in pixels of the map, and the picture, which goes on past it on every side. */
export const VIEW = { x: -1152, y: -330, w: 2304, h: 1960 };
export const PICTURE = { x: -1632, y: -510, w: 3264, h: 2320 };
/** One business or building site by itself: this much around the middle of its block. */
export const CUT = { x: -190, y: -240, w: 380, h: 340 };
