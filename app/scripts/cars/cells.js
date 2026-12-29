// How the sheets public/cars/flat-*.webp are laid out: render.mjs draws them and shell.js reads them. All in dots.
/** One car on a sheet. The first place of every sheet has the rims of the shop, and under them the tires. */
export const CELL = [768, 320], COLS = 3, PER = 23;
export const places = { side: [0, 0, 256, 160], top: [0, 160, 256, 160], tail: [256, 0, 256, 192], nose: [256, 192, 256, 128], mask: [512, 0, 256, 160], wheel: [512, 192, 128, 128] };
