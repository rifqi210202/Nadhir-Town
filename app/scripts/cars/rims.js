// The rims and tires that can be put on a car, in the order of the numbers in the wheel shader (build.js) and of the close-ups in public/cars/rims.webp and tires.webp.
// The first six rims are written out in the shader. All later ones are numbers in this table, so a new one is one line here, one line in `moreRims` or `gemRims` (catalog.ts), and `node scripts/cars/render.mjs molds`.
// The page reads the names here too, so three.js stays out of this file.

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
/**
 * n spokes, that turn by `twist` on their way out, `w` half as wide in the middle and at the edge (metres). `split` parts every spoke in two, `cross` lays a second set the other way.
 * `lip` is where the outer ring begins, `hub` how big the middle is (parts of the radius). `aero` closes the wheel: then the spokes are slots, from `slots[0]` to `slots[1]`.
 * `bolts` around the lip, `glow` for a line of light. Colors: face, flank of a spoke, lip, and the accent of hub, bolts and light.
 */
const mold = ({ n, twist = 0, w, split = 0, cross = 0, lip = 0.9, hub = 0.24, aero = 0, slots = [0.4, 0.8], bolts = 0, glow = 0, face, flank, rim = face, accent = "#b9c0c8" }) =>
  ({ shape: [n, twist, w[0], w[1], split, cross, lip, hub, aero, slots[0], slots[1], bolts, glow, 0, 0, 0], tone: [face, flank, rim, accent].flatMap(rgb) });
export const molds = {
  six: mold({ n: 6, w: [0.034, 0.026], face: "#6d747c", flank: "#2b2f34", rim: "#8b929a" }),
  twin: mold({ n: 5, w: [0.013, 0.017], split: 0.2, face: "#e3e7ea", flank: "#83898f", hub: 0.27 }),
  snow: mold({ n: 8, w: [0.012, 0.012], cross: 0.42, face: "#f7f8f8", flank: "#a9b1b8", lip: 0.88, accent: "#5cb7ea" }),
  blade: mold({ n: 7, twist: 0.55, w: [0.014, 0.03], face: "#e8ebee", flank: "#202327", rim: "#26292d", lip: 0.92, accent: "#e8ebee" }),
  bronze: mold({ n: 10, w: [0.014, 0.012], face: "#b57a3a", flank: "#5d3a16", rim: "#c48a48", hub: 0.3, accent: "#26221d" }),
  aero: mold({ n: 5, w: [0.016, 0.034], aero: 1, slots: [0.42, 0.78], face: "#d5dade", flank: "#7e868e", rim: "#f2f4f5", hub: 0.2, accent: "#19b3a6" }),
  turbofan: mold({ n: 18, twist: 0.75, w: [0.006, 0.016], aero: 1, slots: [0.34, 0.86], face: "#f4f4f1", flank: "#8d9297", rim: "#d5d8da", hub: 0.25, accent: "#c8202a" }),
  concave: mold({ n: 5, w: [0.018, 0.012], split: 0.42, face: "#33373c", flank: "#0c0d0f", rim: "#1b1d20", lip: 0.94, hub: 0.22, accent: "#c9ced3" }),
  lace: mold({ n: 14, w: [0.006, 0.006], cross: 0.5, face: "#f1f4f7", flank: "#8f98a1", rim: "#e4e9ee", lip: 0.82, hub: 0.26, bolts: 20, accent: "#f7d774" }),
  candy: mold({ n: 5, twist: 0.12, w: [0.05, 0.03], face: "#1c6fe0", flank: "#0a2f6e", rim: "#eef2f5", lip: 0.84, bolts: 25, accent: "#eef2f5" }),
  sultan: mold({ n: 9, w: [0.02, 0.013], face: "#f5c542", flank: "#8a5a0a", rim: "#ffd76a", lip: 0.83, hub: 0.28, bolts: 27, accent: "#fff3c4" }),
  petal: mold({ n: 6, w: [0.016, 0.03], split: 0.3, twist: 0.2, face: "#eaa79a", flank: "#8c4a46", rim: "#f6c9bd", hub: 0.3, accent: "#ffffff" }),
  titan: mold({ n: 12, twist: -0.6, w: [0.02, 0.012], face: "#3a3e44", flank: "#121316", rim: "#c8202a", lip: 0.92, hub: 0.24, bolts: 0, glow: 0.5, accent: "#ff3b30" }),
  crystal: mold({ n: 8, w: [0.026, 0.014], cross: 0.18, face: "#b48cff", flank: "#4a1f9c", rim: "#dcc9ff", lip: 0.87, glow: 0.7, bolts: 16, accent: "#f3e8ff" }),
  galaxy: mold({ n: 7, twist: 0.9, w: [0.01, 0.045], face: "#27306b", flank: "#090c24", rim: "#11163a", lip: 0.86, hub: 0.22, glow: 1, bolts: 21, accent: "#35f0ff" }),
};
export const classic = ["star", "mesh", "turbine", "dish", "split", "wire"], rimIds = [...classic, ...Object.keys(molds)];
/** The forged wheel of a stock car, held by one big nut in the middle. Not for sale: it belongs to the car. The second one is for a world champion. */
export const stockRims = [mold({ n: 10, w: [0.03, 0.017], face: "#3b4046", flank: "#0d0f11", rim: "#5d646b", lip: 0.88, hub: 0.27, accent: "#d8342b" }), mold({ n: 10, w: [0.03, 0.017], face: "#f2bd3d", flank: "#6b4506", rim: "#ffdf80", lip: 0.88, hub: 0.27, accent: "#17191f" })];
/** What an electric car stands on from the factory. It is not for sale. */
export const EV_STOCK = "evstock";
export const gasTires = ["whitewall", "redstripe", "letters", "mud", "slick", "lightring"], evTireIds = [EV_STOCK, "evsaver", "evhush", "evlong", "evterrain", "evgrip", "evaero"], tireIds = [...gasTires, ...evTireIds];
/** The numbers of a rim for the shader. A new array every time it changes and never a changed one, so a picture taken in between can put it back. */
export const none = molds.six, moldOf = (id) => molds[id] ?? none;
