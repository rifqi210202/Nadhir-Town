// How the sheets public/cars/flat-*.webp are laid out: render.mjs draws them and shell.js reads them. All in dots.
/** One car on a sheet. The first place of every sheet is empty: the rims and tires of the shop have a sheet of their own, flat-wheels.webp, first all rims and then all tires, eight in a row. */
export const CELL = [768, 320], COLS = 3, PER = 23;
export const discAt = (n) => [(n % 8) * 128, Math.floor(n / 8) * 128];
/** The rims from the table in rims.js are photographed once for all cars, on one wheel: in five squares, SPOT wide in the dots of a car picture, with the middle of the rim in the middle. */
export const SPOT = 144, spots = ["show-rear", "show-front", "front", "rear", "side"];
export const places = { side: [0, 0, 256, 160], top: [0, 160, 256, 160], tail: [256, 0, 256, 192], nose: [256, 192, 256, 128], mask: [512, 0, 256, 160], wheel: [512, 192, 128, 128] };
