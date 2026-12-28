import type { ClimateId } from "@/game/climate";
import type { DayPart } from "@/game/daytime";

/** The colors a season gives the town. `leaves` go from the dark side of a tree to its light spot, and the trees take turns with the sets. */
export type ClimateLook = { ground: string; mown: string; road: string; walk: string; slab: string; dirt: string; dirtLight: string; leaves: [string, string, string, string, string][] };
const plain: ClimateLook = {
  ground: "#8fce55", mown: "#9ad761", road: "#59636e", walk: "#c3ccd4", slab: "#d3dae0", dirt: "#c9a063", dirtLight: "#d6b074", leaves: [["#328529", "#3f9a35", "#4cad3c", "#66c04c", "#77ce57"]],
};
export const looks: Record<ClimateId, ClimateLook> = {
  rain: { ...plain, ground: "#63b04f", mown: "#6fbb59", road: "#465360", walk: "#a9b7c4", slab: "#b7c4d0", dirt: "#a57e4b", dirtLight: "#b28b57", leaves: [["#1f7038", "#2a8443", "#36984e", "#4eae62", "#66c077"]] },
  dry: { ...plain, ground: "#e2c566", mown: "#ebd179", road: "#6d6f70", walk: "#d8d0bd", slab: "#e5decc", dirt: "#d2a35c", dirtLight: "#e0b56f", leaves: [["#7d8a26", "#94a02f", "#a9b43b", "#bfc654", "#d3d76e"], ["#a87a24", "#bd8d2d", "#d0a03a", "#deb553", "#ecc96e"], ["#5f8d2a", "#729f33", "#86b03f", "#9dc255", "#b3d06c"]] },
  autumn: { ...plain, ground: "#b9b84c", mown: "#c5c25a", leaves: [["#c2491a", "#d95d20", "#ec742a", "#f59142", "#ffb163"], ["#c48a12", "#dba01b", "#efb528", "#f8c94a", "#ffdf7a"], ["#9c2a1e", "#b73628", "#cf4633", "#e0614c", "#ee8068"]] },
  snow: { ...plain, ground: "#e4eef7", mown: "#f3f8fd", road: "#7d8a98", walk: "#d9e4ee", slab: "#eaf2f9", dirt: "#d3dfea", dirtLight: "#e2ecf5", leaves: [["#1f6a58", "#2a7c67", "#348d75", "#eef6fd", "#ffffff"]] },
  spring: { ...plain, ground: "#86d35c", mown: "#94de6b", leaves: [["#d9629b", "#ea7bb0", "#f695c3", "#ffb6d7", "#ffd6e8"], ["#4a9f2f", "#5cb53c", "#70c84c", "#8cd968", "#a8e688"], ["#e9a9c8", "#f3bfd8", "#fbd3e5", "#ffe6f1", "#ffffff"]] },
};
export const lookOf = (id?: ClimateId) => (id ? looks[id] : plain);

/** The veil that lies over the street, and how much of it. Colors are mixed by hand, so nothing has to be blended on the screen. */
export const veils: Record<Exclude<DayPart, "day">, { c: string; a: number }> = { dawn: { c: "#ffb48c", a: 0.24 }, dusk: { c: "#8a3a63", a: 0.4 }, night: { c: "#0e1a4a", a: 0.66 } };
const rgb = (c: string) => { const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join("") : c.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
/** A color of the street as it looks in this part of the day. */
export const veiled = (c: string, part: DayPart = "day") => { if (part === "day") return c; const v = veils[part], b = rgb(v.c); return `#${rgb(c).map((x, i) => Math.round(x + (b[i] - x) * v.a).toString(16).padStart(2, "0")).join("")}`; };
export const lampsOn = (part?: DayPart) => part === "dusk" || part === "night";
