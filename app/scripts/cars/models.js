import { evNumbers } from "./ev.js";
import { kindIn, stockNumbers } from "../nascar/body.js";
// Real cars, modelled by us from their well-known shapes, with no badges or logos.
// Makers own the names and designs: get licences before any public or paid release.
// Profiles are in metres ([x, y], front is +x). chubby() turns them into the squashed game shape.
const real = {
  "mini-cooper-1965": { panels: "mini", length: 3.05, wheels: [-1.02, 1.02], half: 0.8, corner: 0.2, flare: 0.04, lamp: "round", grille: "oval", tail: "round", rim: 0, whiteRoof: 1,
    top: [[-1.525, 0.82], [-1.3, 0.89], [0.75, 0.92], [1.2, 0.89], [1.525, 0.78]],
    cabin: { belt: 0.88, tumble: 0.86, roof: [[-1.44, 0.9], [-1.25, 1.22], [-0.95, 1.34], [0.25, 1.35], [0.5, 1.26], [0.86, 0.92]], glass: [-1.1, 0.36], pillars: [-0.3] } },
  "vw-beetle-1967": { panels: "beetle", length: 4.08, wheels: [-1.2, 1.2], half: 0.76, corner: 0.26, flare: 0.13, lamp: "round", grille: "none", tail: "round", rim: 0,
    top: [[-2.04, 0.72], [-1.6, 0.9], [-1.1, 1.0], [0.5, 0.98], [1.1, 0.95], [1.65, 0.86], [2.04, 0.74]],
    cabin: { belt: 0.94, tumble: 0.8, roof: [[-1.8, 0.86], [-1.35, 1.2], [-0.75, 1.44], [-0.1, 1.51], [0.35, 1.45], [0.6, 1.32], [0.95, 0.97]], glass: [-1.0, 0.45], pillars: [-0.3] } },
  "toyota-ae86": { panels: "ae86", length: 4.18, wheels: [-1.15, 1.25], half: 0.82, corner: 0.12, flare: 0.03, lamp: "square", grille: "bars", tail: "bar", rim: 3, twoTone: 0,
    top: [[-2.09, 0.88], [-1.7, 0.94], [0.6, 0.88], [1.5, 0.83], [2.09, 0.74]],
    cabin: { belt: 0.87, tumble: 0.8, roof: [[-1.8, 0.92], [-0.95, 1.27], [-0.45, 1.34], [0.08, 1.33], [0.3, 1.25], [0.95, 0.88]], glass: [-0.8, 0.18], pillars: [-0.35] } },
  "ford-mustang-1967": { panels: "mustang", length: 4.66, wheels: [-1.3, 1.45], half: 0.84, corner: 0.14, flare: 0.04, lamp: "round", grille: "deep", tail: "triple", rim: 2, stripe: 0.3,
    top: [[-2.33, 0.88], [-1.95, 0.95], [-1.0, 0.92], [0.5, 0.93], [1.6, 0.91], [2.33, 0.82]],
    cabin: { belt: 0.91, tumble: 0.78, roof: [[-2.0, 0.94], [-1.0, 1.21], [-0.45, 1.31], [0.02, 1.31], [0.25, 1.24], [0.85, 0.92]], glass: [-0.75, 0.15], pillars: [] } },
  "nissan-skyline-r34": { panels: "skyline", length: 4.6, wheels: [-1.35, 1.35], half: 0.85, corner: 0.13, flare: 0.05, lamp: "wide", grille: "intake", tail: "quad", rim: 2, spoiler: 1,
    top: [[-2.3, 0.94], [-1.9, 0.99], [-1.0, 0.94], [0.6, 0.91], [1.5, 0.87], [2.3, 0.77]],
    cabin: { belt: 0.91, tumble: 0.8, roof: [[-1.6, 0.97], [-0.9, 1.29], [-0.45, 1.37], [0.12, 1.36], [0.35, 1.28], [1.05, 0.91]], glass: [-0.75, 0.24], pillars: [-0.45] } },
  "toyota-hilux-1988": { panels: "hilux", length: 4.7, wheels: [-1.45, 1.4], half: 0.82, corner: 0.11, flare: 0.05, sill: 0.24, lamp: "square", grille: "bars", tail: "square", rim: 1, bed: [-2.18, -0.42],
    top: [[-2.35, 0.98], [-0.3, 0.98], [0.7, 1.02], [1.5, 1.0], [2.35, 0.92]],
    cabin: { belt: 1.0, tumble: 0.86, roof: [[-0.34, 1.02], [-0.27, 1.5], [-0.05, 1.6], [0.55, 1.6], [0.78, 1.52], [1.3, 1.05]], glass: [-0.14, 0.66], pillars: [] } },
  "toyota-veloz-2022": { length: 4.475, squash: 0.62, tall: 1, wheels: [-1.375, 1.375], half: 0.87, corner: 0.075, round: 0.42, flare: 0.025, sill: 0.18, rim: 4, rails: 1, panels: "veloz",
    top: [[-2.2375, 1.13], [-1.9, 1.15], [-1.0, 1.15], [0.6, 1.11], [1.2, 1.1], [1.75, 1.06], [2.2375, 1.02]],
    cabin: { belt: 1.06, tumble: 0.86, roof: [[-2.16, 1.16], [-2.06, 1.4], [-1.93, 1.58], [-1.5, 1.625], [-0.5, 1.655], [0.05, 1.63], [0.25, 1.57], [1.2, 1.12]], glass: [-1.96, 0.18], pillars: [-0.25] } },
  "toyota-kijang-1992": { length: 4.4, squash: 0.6, tall: 0.92, wheels: [-1.35, 1.32], half: 0.82, corner: 0.09, round: 0.4, flare: 0.02, sill: 0.18, rim: 1, panels: "kijang",
    top: [[-2.2, 1.0], [-1, 1.01], [1.0, 1.02], [1.6, 0.99], [2.2, 0.93]],
    cabin: { belt: 0.99, tumble: 0.88, roof: [[-2.16, 1.02], [-2.11, 1.45], [-2.0, 1.6], [-1.6, 1.67], [0.25, 1.67], [0.55, 1.6], [1.22, 1.03]], glass: [-2.02, 0.46], pillars: [-0.12, -1.12] } },
  "suzuki-jimny-2018": { length: 3.6, squash: 0.64, tall: 0.93, wheels: [-1.12, 1.15], half: 0.8, corner: 0.06, round: 0.26, flare: 0.05, sill: 0.24, rim: 2, panels: "jimny",
    top: [[-1.8, 1.02], [0.9, 1.04], [1.4, 1.03], [1.8, 0.99]],
    cabin: { belt: 1.0, tumble: 0.92, roof: [[-1.77, 1.04], [-1.75, 1.5], [-1.66, 1.63], [-1.3, 1.67], [0.15, 1.67], [0.34, 1.6], [0.68, 1.05]], glass: [-1.61, 0.3], pillars: [-0.52] } },
  "honda-brio-2019": { length: 3.8, squash: 0.6, tall: 1.06, wheels: [-1.2, 1.2], half: 0.82, corner: 0.11, round: 0.5, flare: 0.03, rim: 4, panels: "brio",
    top: [[-1.9, 0.92], [-1.4, 0.98], [-0.4, 0.96], [0.8, 0.93], [1.4, 0.89], [1.9, 0.82]],
    cabin: { belt: 0.92, tumble: 0.82, roof: [[-1.85, 0.95], [-1.62, 1.3], [-1.35, 1.43], [-0.3, 1.49], [0.1, 1.45], [0.32, 1.36], [1.25, 0.93]], glass: [-1.5, 0.22], pillars: [-0.28] } },
  "bmw-m3-e30": { length: 4.35, wheels: [-1.25, 1.32], half: 0.84, corner: 0.08, round: 0.4, flare: 0.07, rim: 3, spoiler: 1, panels: "e30",
    top: [[-2.17, 0.92], [-1.3, 0.95], [0.6, 0.9], [1.5, 0.87], [2.17, 0.82]],
    cabin: { belt: 0.89, tumble: 0.82, roof: [[-1.55, 0.95], [-1.05, 1.27], [-0.7, 1.35], [0.12, 1.35], [0.35, 1.27], [0.95, 0.9]], glass: [-0.88, 0.24], pillars: [-0.35] } },
  "mazda-rx7-1993": { length: 4.3, tall: 1.04, wheels: [-1.22, 1.3], half: 0.86, corner: 0.2, round: 0.66, flare: 0.07, rim: 2, panels: "rx7",
    top: [[-2.15, 0.84], [-1.75, 0.94], [-1.1, 0.95], [0.4, 0.88], [1.2, 0.85], [1.75, 0.76], [2.15, 0.64]],
    cabin: { belt: 0.88, tumble: 0.76, roof: [[-1.8, 0.94], [-1.0, 1.19], [-0.5, 1.26], [-0.02, 1.25], [0.25, 1.17], [1.0, 0.87]], glass: [-1.08, 0.12], pillars: [-0.42] } },
  "toyota-supra-1994": { length: 4.5, tall: 1.04, wheels: [-1.25, 1.32], half: 0.86, corner: 0.17, round: 0.6, flare: 0.06, rim: 2, spoiler: 1, panels: "supra",
    top: [[-2.25, 0.94], [-1.8, 0.99], [-1.1, 0.95], [0.5, 0.9], [1.3, 0.87], [1.85, 0.82], [2.25, 0.75]],
    cabin: { belt: 0.9, tumble: 0.78, roof: [[-1.75, 0.98], [-0.95, 1.24], [-0.45, 1.3], [0.05, 1.29], [0.3, 1.21], [1.05, 0.89]], glass: [-1.02, 0.16], pillars: [-0.4] } },
  "porsche-911-1973": { length: 4.15, tall: 1.04, wheels: [-1.15, 1.2], half: 0.82, corner: 0.19, round: 0.6, flare: 0.07, rim: 2, panels: "p911",
    top: [[-2.07, 0.74], [-1.85, 0.84], [-1.45, 0.92], [-0.8, 0.95], [0.5, 0.9], [1.3, 0.89], [1.75, 0.87], [2.07, 0.82]],
    cabin: { belt: 0.89, tumble: 0.78, roof: [[-1.7, 0.86], [-1.2, 1.1], [-0.7, 1.26], [-0.2, 1.32], [0.1, 1.31], [0.32, 1.24], [0.9, 0.89]], glass: [-0.95, 0.2], pillars: [-0.42] } },
  "vw-kombi-1965": { length: 4.28, squash: 0.62, tall: 0.88, wheels: [-1.25, 1.2], half: 0.82, corner: 0.06, round: 0.5, flare: 0.0, sill: 0.17, rim: 0, whiteRoof: 1, panels: "kombi",
    top: [[-2.14, 1.13], [2.14, 1.13]],
    cabin: { belt: 1.12, tumble: 0.86, roof: [[-2.1, 1.14], [-2.0, 1.55], [-1.85, 1.75], [-1.5, 1.87], [1.2, 1.87], [1.6, 1.76], [2.04, 1.14]], glass: [-1.83, 1.52], pillars: [] } },
  "dodge-charger-1969": { length: 5.1, wheels: [-1.45, 1.55], half: 0.86, corner: 0.13, round: 0.46, flare: 0.05, rim: 2, panels: "charger",
    top: [[-2.55, 0.92], [-2.0, 0.98], [-1.1, 0.99], [0.1, 0.92], [1.6, 0.93], [2.55, 0.86]],
    cabin: { belt: 0.92, tumble: 0.78, roof: [[-2.1, 0.99], [-1.0, 1.24], [-0.45, 1.32], [0.05, 1.32], [0.3, 1.24], [0.95, 0.93]], glass: [-1.08, 0.18], pillars: [] } },
  "lamborghini-countach-1985": { length: 4.14, tall: 1.05, wheels: [-1.15, 1.22], half: 0.92, corner: 0.06, round: 0.44, flare: 0.05, rim: 2, spoiler: 1, panels: "countach",
    top: [[-2.07, 0.88], [-1.6, 0.95], [-0.6, 0.95], [0.4, 0.88], [1.2, 0.8], [1.6, 0.71], [2.07, 0.57]],
    cabin: { belt: 0.79, tumble: 0.74, roof: [[-1.65, 0.96], [-0.75, 1.13], [-0.35, 1.18], [0.02, 1.16], [1.25, 0.82]], glass: [-0.85, 0.12], pillars: [-0.35] } },
  "fiat-500-1957": { length: 2.97, squash: 0.64, tall: 1.1, wheels: [-0.92, 0.92], half: 0.74, corner: 0.22, round: 0.6, flare: 0.05, rim: 0, panels: "fiat",
    top: [[-1.485, 0.72], [-1.3, 0.82], [-0.9, 0.9], [0.5, 0.9], [1.0, 0.86], [1.3, 0.8], [1.485, 0.72]],
    cabin: { belt: 0.88, tumble: 0.82, roof: [[-1.32, 0.84], [-1.12, 1.08], [-0.75, 1.27], [-0.2, 1.34], [0.2, 1.31], [0.42, 1.21], [0.82, 0.89]], glass: [-0.95, 0.32], pillars: [-0.3] } },
  "toyota-fortuner-2016": { length: 4.8, squash: 0.59, tall: 0.92, wheels: [-1.4, 1.4], half: 0.87, corner: 0.1, round: 0.44, flare: 0.05, sill: 0.24, rim: 2, rails: 1, panels: "fortuner",
    top: [[-2.4, 1.16], [-1.0, 1.18], [0.8, 1.15], [1.6, 1.13], [2.1, 1.1], [2.4, 1.03]],
    cabin: { belt: 1.12, tumble: 0.86, roof: [[-2.33, 1.18], [-2.16, 1.52], [-1.95, 1.71], [-1.4, 1.77], [0.0, 1.78], [0.35, 1.7], [1.3, 1.16]], glass: [-2.0, 0.3], pillars: [-0.2, -1.12] } },
  "ferrari-f40-1987": { length: 4.36, tall: 1.05, wheels: [-1.18, 1.25], half: 0.92, corner: 0.09, round: 0.5, flare: 0.05, rim: 2, spoiler: 2, panels: "f40",
    top: [[-2.18, 0.9], [-1.6, 0.94], [-0.8, 0.93], [0.3, 0.86], [1.1, 0.79], [1.7, 0.7], [2.18, 0.58]],
    cabin: { belt: 0.81, tumble: 0.76, roof: [[-1.75, 0.95], [-0.85, 1.12], [-0.4, 1.17], [0.05, 1.15], [0.3, 1.08], [1.15, 0.81]], glass: [-0.7, 0.18], pillars: [-0.28] } },
  // Family cars of today, from the photos of the owner. neat keeps the drawing of the lamps off the hood and the lid, tower is a brake lamp beside the back window, fin is the small antenna on the roof, mirrors: 1 makes the mirrors black.
  "honda-mobilio-rs-2017": { length: 4.4, squash: 0.665, tall: 0.83, wheels: [-1.3, 1.36], half: 0.85, corner: 0.1, round: 0.5, flare: 0.02, sill: 0.085, rim: 6, rails: 2, lip: "roof", neat: 1, panels: "mobilio",
    top: [[-2.2, 1.1], [-1.0, 1.09], [0.5, 1.05], [1.2, 1.02], [1.75, 0.97], [2.2, 0.88]],
    cabin: { belt: 1.02, tumble: 0.84, roof: [[-2.14, 1.12], [-2.0, 1.36], [-1.82, 1.5], [-1.3, 1.57], [-0.4, 1.6], [0.1, 1.575], [0.36, 1.5], [1.5, 1.03]], glass: [-1.86, 0.24], pillars: [-0.3, -1.2] } },
  "toyota-fortuner-2026": { length: 4.8, squash: 0.59, tall: 0.92, wheels: [-1.4, 1.42], half: 0.88, corner: 0.09, round: 0.4, flare: 0.06, sill: 0.24, rim: 8, mirrors: 1, fin: 1, lip: "roof", neat: 1, panels: "fortunerGr",
    top: [[-2.4, 1.18], [-1.0, 1.2], [0.8, 1.17], [1.6, 1.16], [2.1, 1.12], [2.4, 1.05]],
    cabin: { belt: 1.13, tumble: 0.85, roof: [[-2.33, 1.2], [-2.14, 1.52], [-1.93, 1.7], [-1.4, 1.77], [0.0, 1.78], [0.35, 1.7], [1.3, 1.18]], glass: [-2.0, 0.3], pillars: [-0.2, -1.12] } },
  "honda-cr-v-2026": { length: 4.7, squash: 0.595, tall: 0.96, wheels: [-1.3, 1.42], half: 0.88, corner: 0.09, round: 0.42, flare: 0.05, sill: 0.2, rim: 7, rails: 2, fin: 1, lip: "roof", neat: 1, panels: "crv", tower: [1.02, 1.47, 0.115],
    top: [[-2.35, 1.09], [-1.0, 1.1], [0.6, 1.08], [1.5, 1.07], [2.05, 1.03], [2.35, 0.95]],
    cabin: { belt: 1.04, tumble: 0.83, roof: [[-2.28, 1.11], [-2.04, 1.42], [-1.8, 1.58], [-1.2, 1.67], [-0.2, 1.68], [0.15, 1.63], [0.4, 1.53], [1.3, 1.09]], glass: [-1.84, 0.32], pillars: [-0.3, -1.2] } },
  "toyota-alphard-2026": { length: 5.0, squash: 0.575, tall: 0.835, wheels: [-1.45, 1.56], half: 0.89, corner: 0.08, round: 0.34, flare: 0.02, sill: 0.17, rim: 4, fin: 1, lip: "roof", neat: 1, panels: "alphard",
    top: [[-2.5, 1.2], [-1.0, 1.2], [1.0, 1.17], [1.7, 1.17], [2.2, 1.13], [2.5, 1.06]],
    cabin: { belt: 1.13, tumble: 0.88, roof: [[-2.46, 1.22], [-2.38, 1.62], [-2.24, 1.84], [-1.8, 1.92], [0.0, 1.94], [0.55, 1.88], [0.8, 1.78], [1.85, 1.18]], glass: [-2.24, 0.7], pillars: [-0.1, -1.3] } },
  // The cars of the gacha event.
  "ford-focus-2000": { length: 4.15, squash: 0.58, tall: 1.04, wheels: [-1.28, 1.32], half: 0.84, corner: 0.1, round: 0.5, flare: 0.04, rim: 2, panels: "focus", lip: "roof",
    top: [[-2.07, 0.98], [-1.6, 1.01], [-0.4, 0.98], [0.8, 0.94], [1.5, 0.88], [2.07, 0.78]],
    cabin: { belt: 0.94, tumble: 0.82, roof: [[-2.0, 1.0], [-1.72, 1.27], [-1.4, 1.38], [-0.4, 1.45], [0.05, 1.42], [0.3, 1.33], [1.3, 0.94]], glass: [-1.62, 0.2], pillars: [-0.42] } },
  "nissan-240sx-1995": { length: 4.5, tall: 1.03, wheels: [-1.25, 1.3], half: 0.84, corner: 0.15, round: 0.56, flare: 0.05, rim: 2, panels: "s14", lip: "deck",
    top: [[-2.25, 0.93], [-1.75, 0.97], [-1.0, 0.93], [0.5, 0.88], [1.3, 0.85], [1.85, 0.79], [2.25, 0.7]],
    cabin: { belt: 0.88, tumble: 0.79, roof: [[-1.6, 0.96], [-0.95, 1.22], [-0.5, 1.29], [0.05, 1.28], [0.3, 1.2], [1.1, 0.88]], glass: [-0.92, 0.18], pillars: [-0.42] } },
  "bmw-540i-2001": { length: 4.78, tall: 1.02, wheels: [-1.38, 1.45], half: 0.86, corner: 0.12, round: 0.46, flare: 0.03, rim: 4, panels: "e39",
    top: [[-2.39, 0.98], [-1.9, 1.02], [-1.1, 0.98], [0.6, 0.93], [1.6, 0.89], [2.39, 0.8]],
    cabin: { belt: 0.93, tumble: 0.81, roof: [[-1.75, 1.0], [-1.15, 1.32], [-0.7, 1.41], [0.1, 1.42], [0.38, 1.34], [1.15, 0.93]], glass: [-1.08, 0.28], pillars: [-0.36] } },
  "buick-grand-national-1987": { length: 5.0, tall: 1.02, wheels: [-1.38, 1.5], half: 0.86, corner: 0.06, round: 0.3, flare: 0.02, rim: 2, panels: "gn", lip: "deck", hood: "bulge",
    top: [[-2.5, 0.95], [-2.0, 0.98], [-1.0, 0.95], [0.6, 0.94], [1.6, 0.92], [2.5, 0.87]],
    cabin: { belt: 0.94, tumble: 0.82, roof: [[-1.5, 0.98], [-1.12, 1.29], [-0.75, 1.37], [0.05, 1.37], [0.32, 1.29], [0.95, 0.94]], glass: [-0.98, 0.22], pillars: [-0.45] } },
  "subaru-wrx-sti-2009": { length: 4.42, squash: 0.58, tall: 1.02, wheels: [-1.28, 1.34], half: 0.87, corner: 0.11, round: 0.5, flare: 0.07, rim: 4, panels: "sti", lip: "roof", hood: "scoop",
    top: [[-2.2, 1.0], [-1.6, 1.04], [-0.4, 1.0], [0.8, 0.97], [1.5, 0.92], [2.2, 0.82]],
    cabin: { belt: 0.97, tumble: 0.82, roof: [[-2.1, 1.02], [-1.78, 1.33], [-1.45, 1.43], [-0.45, 1.48], [0.05, 1.45], [0.32, 1.36], [1.3, 0.97]], glass: [-1.68, 0.22], pillars: [-0.36] } },
  "plymouth-road-runner-1970": { length: 5.18, wheels: [-1.45, 1.55], half: 0.87, corner: 0.12, round: 0.42, flare: 0.05, rim: 2, panels: "runner", hood: "scoop",
    top: [[-2.59, 0.9], [-2.0, 0.96], [-1.0, 0.95], [0.4, 0.92], [1.6, 0.92], [2.59, 0.86]],
    cabin: { belt: 0.92, tumble: 0.78, roof: [[-1.6, 0.96], [-1.0, 1.24], [-0.6, 1.33], [0.02, 1.33], [0.28, 1.25], [0.9, 0.93]], glass: [-0.86, 0.16], pillars: [] } },
  "ford-gran-torino-1972": { length: 5.2, wheels: [-1.42, 1.58], half: 0.88, corner: 0.15, round: 0.52, flare: 0.06, rim: 2, panels: "torino", hood: "scoop",
    top: [[-2.6, 0.86], [-2.05, 0.97], [-1.3, 1.0], [-0.1, 0.91], [1.6, 0.93], [2.6, 0.84]],
    cabin: { belt: 0.91, tumble: 0.77, roof: [[-2.15, 0.96], [-1.1, 1.24], [-0.5, 1.32], [0.02, 1.31], [0.28, 1.23], [0.98, 0.92]], glass: [-0.98, 0.16], pillars: [] } },
  "chevrolet-chevelle-1970": { length: 4.82, wheels: [-1.36, 1.46], half: 0.87, corner: 0.13, round: 0.42, flare: 0.05, rim: 2, stripe: 1, panels: "chevelle",
    top: [[-2.41, 0.89], [-1.9, 0.97], [-1.1, 0.98], [0.2, 0.92], [1.6, 0.93], [2.41, 0.86]],
    cabin: { belt: 0.92, tumble: 0.78, roof: [[-1.75, 0.97], [-1.0, 1.24], [-0.5, 1.33], [0.02, 1.33], [0.28, 1.25], [0.92, 0.93]], glass: [-0.86, 0.16], pillars: [] } },
  "honda-nsx-2003": { length: 4.42, tall: 1.05, wheels: [-1.22, 1.3], half: 0.89, corner: 0.12, round: 0.52, flare: 0.05, rim: 2, panels: "nsx", lip: "tail",
    top: [[-2.21, 0.92], [-1.7, 0.95], [-0.8, 0.91], [0.4, 0.84], [1.1, 0.8], [1.7, 0.71], [2.21, 0.6]],
    cabin: { belt: 0.83, tumble: 0.76, roof: [[-1.7, 0.95], [-0.85, 1.12], [-0.4, 1.18], [0.12, 1.17], [0.4, 1.09], [1.3, 0.81]], glass: [-0.68, 0.28], pillars: [-0.3] } },
  "dodge-charger-1970": { length: 5.1, wheels: [-1.45, 1.55], half: 0.87, corner: 0.13, round: 0.46, flare: 0.06, rim: 2, panels: "charger70", hood: "blower",
    top: [[-2.55, 0.92], [-2.0, 0.98], [-1.1, 0.99], [0.1, 0.92], [1.6, 0.93], [2.55, 0.86]],
    cabin: { belt: 0.92, tumble: 0.78, roof: [[-2.1, 0.99], [-1.0, 1.24], [-0.45, 1.32], [0.05, 1.32], [0.3, 1.24], [0.95, 0.93]], glass: [-1.08, 0.18], pillars: [] } },
  // The cars of the Ferrari dealer.
  "ferrari-308-1975": { length: 4.23, tall: 1.06, wheels: [-1.13, 1.2], half: 0.87, corner: 0.13, round: 0.5, flare: 0.06, rim: 2, panels: "f308",
    top: [[-2.11, 0.9], [-1.65, 0.94], [-0.8, 0.93], [0.3, 0.88], [1.1, 0.81], [1.65, 0.71], [2.11, 0.57]],
    cabin: { belt: 0.82, tumble: 0.75, roof: [[-1.55, 0.95], [-0.75, 1.13], [-0.35, 1.18], [0.02, 1.17], [0.28, 1.08], [1.05, 0.82]], glass: [-0.62, 0.18], pillars: [-0.3] } },
  "ferrari-f355-1994": { length: 4.25, tall: 1.06, wheels: [-1.18, 1.26], half: 0.89, corner: 0.18, round: 0.6, flare: 0.06, rim: 2, panels: "f355",
    top: [[-2.12, 1.0], [-1.85, 0.99], [-1.1, 0.95], [0.3, 0.87], [1.1, 0.81], [1.65, 0.73], [2.12, 0.6]],
    cabin: { belt: 0.81, tumble: 0.75, roof: [[-1.7, 0.98], [-0.8, 1.13], [-0.35, 1.19], [0.05, 1.18], [0.32, 1.09], [1.15, 0.81]], glass: [-0.62, 0.22], pillars: [-0.28] } },
  "ferrari-daytona-1968": { length: 4.42, tall: 1.03, wheels: [-1.22, 1.22], half: 0.85, corner: 0.16, round: 0.6, flare: 0.05, rim: 2, panels: "daytona",
    top: [[-2.21, 0.8], [-1.75, 0.9], [-1.0, 0.95], [0.2, 0.93], [1.2, 0.9], [1.75, 0.81], [2.21, 0.66]],
    cabin: { belt: 0.92, tumble: 0.76, roof: [[-1.98, 0.9], [-1.2, 1.12], [-0.7, 1.22], [-0.2, 1.24], [0.06, 1.16], [0.72, 0.93]], glass: [-1.12, -0.02], pillars: [-0.5] } },
  "ferrari-testarossa-1984": { length: 4.48, tall: 1.05, wheels: [-1.24, 1.31], half: 0.94, corner: 0.09, round: 0.4, flare: 0.07, rim: 2, panels: "testarossa",
    top: [[-2.24, 0.93], [-1.8, 0.97], [-0.8, 0.95], [0.3, 0.87], [1.1, 0.8], [1.7, 0.7], [2.24, 0.57]],
    cabin: { belt: 0.79, tumble: 0.72, roof: [[-1.7, 0.98], [-0.8, 1.11], [-0.35, 1.16], [0.05, 1.15], [0.3, 1.07], [1.2, 0.79]], glass: [-0.62, 0.2], pillars: [-0.26] } },
  "ferrari-purosangue-2022": { length: 4.97, squash: 0.57, tall: 0.93, wheels: [-1.48, 1.54], half: 0.92, corner: 0.17, round: 0.6, flare: 0.08, sill: 0.2, rim: 4, panels: "puro", lip: "roof",
    top: [[-2.48, 1.1], [-2.0, 1.17], [-1.2, 1.12], [0.3, 1.07], [1.2, 1.03], [1.9, 0.93], [2.48, 0.78]],
    cabin: { belt: 1.06, tumble: 0.79, roof: [[-2.28, 1.14], [-1.85, 1.37], [-1.3, 1.54], [-0.5, 1.6], [0.05, 1.57], [0.36, 1.46], [1.25, 1.06]], glass: [-1.62, 0.26], pillars: [-0.5] } },
  "ferrari-458-2009": { length: 4.53, tall: 1.05, wheels: [-1.28, 1.36], half: 0.92, corner: 0.2, round: 0.62, flare: 0.08, rim: 4, panels: "f458",
    top: [[-2.26, 0.94], [-1.8, 1.0], [-1.1, 0.97], [0.2, 0.9], [1.1, 0.85], [1.7, 0.76], [2.26, 0.58]],
    cabin: { belt: 0.84, tumble: 0.73, roof: [[-1.85, 1.0], [-0.9, 1.16], [-0.4, 1.22], [0.08, 1.21], [0.38, 1.12], [1.25, 0.84]], glass: [-0.72, 0.28], pillars: [-0.32] } },
  "ferrari-250-gto-1962": { length: 4.33, tall: 1.05, wheels: [-1.18, 1.22], half: 0.83, corner: 0.25, round: 0.72, flare: 0.09, rim: 5, panels: "gto", lip: "deck",
    top: [[-2.16, 0.85], [-1.7, 0.92], [-1.0, 0.95], [0.1, 0.9], [1.1, 0.89], [1.65, 0.8], [2.16, 0.58]],
    cabin: { belt: 0.89, tumble: 0.75, roof: [[-1.9, 0.91], [-1.15, 1.13], [-0.7, 1.21], [-0.25, 1.23], [0.0, 1.16], [0.62, 0.9]], glass: [-0.98, -0.08], pillars: [-0.48] } },
  "ferrari-enzo-2002": { length: 4.7, tall: 1.05, wheels: [-1.3, 1.36], half: 0.96, corner: 0.12, round: 0.46, flare: 0.06, rim: 2, panels: "enzo",
    top: [[-2.35, 0.95], [-1.8, 0.99], [-1.0, 0.97], [0.2, 0.88], [1.2, 0.82], [1.8, 0.71], [2.35, 0.53]],
    cabin: { belt: 0.81, tumble: 0.68, roof: [[-1.9, 1.0], [-0.8, 1.13], [-0.3, 1.18], [0.15, 1.16], [0.45, 1.07], [1.35, 0.81]], glass: [-0.58, 0.34], pillars: [-0.22] } },
  "ferrari-laferrari-2013": { length: 4.7, tall: 1.04, wheels: [-1.3, 1.36], half: 0.95, corner: 0.16, round: 0.54, flare: 0.1, rim: 4, panels: "laferrari",
    top: [[-2.35, 0.95], [-1.8, 1.0], [-1.0, 0.95], [0.1, 0.87], [1.2, 0.85], [1.8, 0.75], [2.35, 0.52]],
    cabin: { belt: 0.83, tumble: 0.67, roof: [[-1.95, 1.0], [-0.85, 1.12], [-0.3, 1.17], [0.15, 1.15], [0.45, 1.06], [1.35, 0.835]], glass: [-0.6, 0.34], pillars: [-0.22] } },
};

// Short and round like a toy, but not tall: a puffed body, a domed roof, big rims, fat tires, very little overhang.
const TALL = 0.97, WHEEL = 0.36;
/** The longer the car, the more goes off, so a big one is as chubby as a small one. In metres, after the first squeeze. */
const SHORT = 1.88, plump = (length) => SHORT + (length - SHORT) * 0.55;
/**
 * Every kind is chubby in its own way: a van is tall, an SUV or pickup is big, a sports car is low and wide, a small car is a ball.
 * `loft` stretches the cabin above the windowsill, `long` the length; `wide`, `wheel` and `crown` are extra metres for half the width, the wheel and the dome.
 */
const ways = {
  plain: { loft: 1, long: 1, wide: 0, wheel: 0, crown: 0 },
  van: { loft: 1.12, long: 0.93, wide: 0, wheel: 0, crown: -0.02 },
  big: { loft: 1.03, long: 1, wide: 0.045, wheel: 0.035, crown: -0.005 },
  low: { loft: 0.96, long: 1, wide: 0.03, wheel: 0, crown: 0 },
  bus: { loft: 1.04, long: 0.97, wide: 0.1, wheel: 0.01, crown: 0.02 },
  small: { loft: 1.04, long: 0.96, wide: 0.02, wheel: 0, crown: 0.02 },
  stock: { loft: 0.94, long: 1.12, wide: 0.03, wheel: -0.025, crown: -0.005 },
};
const kinds = {
  van: ["toyota-alphard-2026", "vw-kombi-1965"],
  big: ["toyota-fortuner-2016", "toyota-fortuner-2026", "honda-cr-v-2026", "toyota-hilux-1988", "ferrari-purosangue-2022"],
  low: ["mazda-rx7-1993", "toyota-supra-1994", "lamborghini-countach-1985", "honda-nsx-2003", "ferrari-f40-1987", "ferrari-308-1975", "ferrari-f355-1994", "ferrari-testarossa-1984", "ferrari-458-2009", "ferrari-enzo-2002", "ferrari-laferrari-2013"],
  small: ["mini-cooper-1965", "vw-beetle-1967", "fiat-500-1957", "honda-brio-2019", "suzuki-jimny-2018"],
};
const wayOf = (slug) => ways[Object.keys(kinds).find((k) => kinds[k].includes(slug)) ?? "plain"];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** A car is a little longer than a van or a truck of a business, up to where its picture ends: chubby, but with the proportions of the real one. */
const LONG = 1.26, ROOM = 4.46;
function chubby(c, way, stretch = 1) {
  const slim = stretch > 1 ? 0.035 : 0;
  const short = way.long * plump(c.squash ? c.squash * c.length : 0.9 + 0.325 * c.length), broad = 2 * (c.half + c.flare + 0.045 - slim + way.wide), sx = Math.max(short, Math.min(short * stretch, (c.room ?? ROOM) - broad)) / c.length, tall = c.tall ?? TALL, scale = (pts) => pts.map(([x, y]) => [x * sx, y * tall]), end = (c.length * sx) / 2, k = c.cabin, belt = k.belt * tall, R = WHEEL + way.wheel;
  return {
    sill: 0.13, spoiler: 0, lip: null, hood: null, stripe: 0, twoTone: 0, whiteRoof: 0, rails: 0, ...c, round: clamp((c.round ?? 0.6) + 0.14, 0.5, 0.64), corner: clamp(c.corner + 0.03, 0.12, 0.22), tuck: 0.09, flare: c.flare + 0.015, half: c.half + 0.03 - slim + way.wide, crown: 0.062 + way.crown, loft: way.loft, tire: 0.38, wheelR: R, scaleX: sx,
    ends: [-end, end], top: scale(c.top), bed: c.bed?.map((x) => x * sx) ?? null,
    wheels: [Math.max(c.wheels[0] * sx, -end + R + 0.13), Math.min(c.wheels[1] * sx, end - R - 0.17)],
    cabin: { ...k, belt, half: c.half * 0.95 - slim + way.wide * 0.7, roof: scale(k.roof).map(([x, y]) => [x, belt + (y - belt) * way.loft]), glass: k.glass.map((x) => x * sx), pillars: k.pillars.map((x) => x * sx) },
  };
}
export const cars = Object.fromEntries(Object.entries(real).map(([slug, c]) => [slug, chubby(c, wayOf(slug), LONG)]));
const electric = new Map();
/** Any car by its id. The electric ones are made from their id the first time somebody looks at them. @param {string} id */
export function bodyOf(id) {
  if (cars[id]) return cars[id];
  // Stock cars of one kind share their shape; only the livery is another one.
  if (id.startsWith("nc-")) { const k = `nc-${kindIn(id)}`; let s = electric.get(k); if (!s) { s = chubby(stockNumbers(k), ways.stock, LONG); electric.set(k, s); } return s; }
  if (!id.startsWith("ev-") && !id.startsWith("ic-")) return cars[id]; let c = electric.get(id); if (!c) { const { way, real: r } = evNumbers(id); c = chubby(r, ways[way], LONG); electric.set(id, c); } return c;
}

/** The vans of the travel office. Nobody can buy them in the shop, so they are not in `cars`. Photographed by scripts/travel/render.mjs. */
export const vans = Object.fromEntries(Object.entries({
  // A truck underneath: the driver sits above the front wheels, a flat upright face, and a tall square box behind it.
  elf: { length: 5.4, squash: 0.6, tall: 0.86, high: 1.3, wheels: [-1.2, 1.9], half: 0.9, corner: 0.12, round: 0.46, flare: 0.0, sill: 0.2, rim: 0, neat: 1, panels: "elf",
    top: [[-2.7, 1.24], [2.7, 1.24]],
    cabin: { belt: 1.22, tumble: 0.93, roof: [[-2.68, 1.25], [-2.64, 1.9], [-2.56, 2.14], [-2.3, 2.24], [1.5, 2.24], [1.95, 2.16], [2.2, 2.0], [2.62, 1.25]], glass: [-2.5, 2.0], pillars: [] } },
  // A van with a short hood in front of a big slanted windscreen, and a high roof.
  hiace: { length: 5.4, squash: 0.62, tall: 0.86, high: 1.3, wheels: [-1.55, 1.75], half: 0.9, corner: 0.16, round: 0.5, flare: 0.015, sill: 0.17, rim: 4, neat: 1, panels: "hiace",
    top: [[-2.7, 1.2], [1.4, 1.2], [1.9, 1.17], [2.35, 1.1], [2.7, 0.96]],
    cabin: { belt: 1.16, tumble: 0.9, roof: [[-2.67, 1.22], [-2.6, 1.8], [-2.46, 2.06], [-2.1, 2.15], [0.3, 2.17], [0.8, 2.1], [1.12, 1.94], [2.12, 1.2]], glass: [-2.45, 0.95], pillars: [] } },
}).map(([id, c]) => [id, chubby(c, ways.bus)]));

/** The ambulances of the hospital, from the first one to the best. Also not for sale in the shop. Photographed by scripts/ambulance/render.mjs. */
export const ambulances = Object.fromEntries(Object.entries({
  // The driver sits on the front wheels: a flat face, and a windscreen that starts right above it.
  l300: { length: 4.5, squash: 0.68, tall: 0.88, high: 1.3, wheels: [-1.2, 1.36], half: 0.82, corner: 0.1, round: 0.42, flare: 0.01, sill: 0.2, rim: 0, neat: 1, panels: "l300",
    top: [[-2.25, 1.14], [2.25, 1.12]],
    cabin: { belt: 1.12, tumble: 0.9, roof: [[-2.22, 1.15], [-2.16, 1.7], [-2.06, 1.9], [-1.8, 1.97], [0.85, 1.98], [1.2, 1.92], [1.42, 1.78], [2.14, 1.13]], glass: [-2.04, 1.28], pillars: [] } },
  // A small van with a short round nose: hood and windscreen are nearly one line.
  apv: { length: 4.2, squash: 0.72, tall: 0.88, high: 1.3, wheels: [-1.24, 1.3], half: 0.82, corner: 0.16, round: 0.54, flare: 0.02, sill: 0.18, rim: 3, neat: 1, panels: "apv",
    top: [[-2.1, 1.1], [0.9, 1.1], [1.4, 1.07], [1.8, 0.98], [2.1, 0.84]],
    cabin: { belt: 1.06, tumble: 0.87, roof: [[-2.06, 1.12], [-1.98, 1.58], [-1.84, 1.78], [-1.5, 1.86], [0.05, 1.87], [0.45, 1.8], [0.72, 1.66], [1.56, 1.09]], glass: [-1.84, 0.58], pillars: [] } },
  // A square box with a stub of a nose, and a face that is taller than it is wide.
  granmax: { length: 4.1, squash: 0.74, tall: 0.9, high: 1.3, wheels: [-1.22, 1.28], half: 0.82, corner: 0.12, round: 0.46, flare: 0.005, sill: 0.19, rim: 0, neat: 1, panels: "granmax",
    top: [[-2.05, 1.12], [1.3, 1.12], [1.75, 1.08], [2.05, 0.98]],
    cabin: { belt: 1.1, tumble: 0.93, roof: [[-2.02, 1.13], [-1.97, 1.7], [-1.88, 1.88], [-1.6, 1.94], [0.55, 1.95], [0.86, 1.88], [1.06, 1.74], [1.78, 1.1]], glass: [-1.84, 0.92], pillars: [] } },
  // Long, wide and round, with a real hood in front.
  starex: { length: 5.1, squash: 0.64, tall: 0.86, high: 1.3, wheels: [-1.48, 1.62], half: 0.92, corner: 0.18, round: 0.56, flare: 0.03, sill: 0.17, rim: 2, neat: 1, panels: "starex",
    top: [[-2.55, 1.16], [0.9, 1.16], [1.5, 1.13], [2.1, 1.02], [2.55, 0.84]],
    cabin: { belt: 1.1, tumble: 0.86, roof: [[-2.5, 1.18], [-2.42, 1.66], [-2.26, 1.86], [-1.9, 1.93], [-0.1, 1.94], [0.4, 1.86], [0.72, 1.72], [1.72, 1.14]], glass: [-2.24, 0.56], pillars: [] } },
}).map(([id, c]) => [id, chubby(c, ways.bus)]).concat([["hiace", { ...vans.hiace, panels: "hiaceAid" }], ["alphard", { ...cars["toyota-alphard-2026"], panels: "alphardAid", high: 1.3 }]]));

/** The trucks of Nadh Truck, from the first to the best. Only the cab is a "car": its ends are the ends of the cab, the rear wheels stand behind it, and scripts/trucks/scene.js puts the bed, the box or the kitchen on top.
 * `cab` is how long the cab is, `load` how long the part behind it, `deck` how high that stands. These are metres of the game already, so nothing here goes through chubby(). */
export const truck = ({ cab: L, load, deck, R, belt, roof, half, foot = 0.05, lean = 0.3, nose = 0, noseY = belt, sill = 0.24, corner = 0.12, round = 0.3, rim, panels, paint, axles = 1 }) => {
  const f = L / 2, b = -f, rear = b - 0.07 - load, foot2 = f - nose - foot, axle = rear + (axles > 1 ? 0.96 : 0.24) + R + (axles > 1 ? 0 : load * 0.12);
  return { cab: L, load, deck, paint, axles, rear, sill, spoiler: 0, lip: null, hood: null, stripe: 0, twoTone: 0, whiteRoof: 0, rails: 0, neat: 1, round, corner, tuck: 0.09, flare: 0.015, half, crown: 0.1, loft: 1, tall: 1, tire: 0.36, wheelR: R, scaleX: 1, high: 1.75, rim, panels, length: L,
    ends: [b, f], bed: null, wheels: [axle, f - R - 0.17, ...(axles > 1 ? [axle - R * 2 - 0.07] : [])],
    top: nose ? [[b, belt], [foot2 - 0.02, belt], [f - nose * 0.45, noseY + (belt - noseY) * 0.6], [f, noseY]] : [[b, belt], [f, belt]],
    cabin: { belt, tumble: 0.94, half: half - 0.05, roof: [[b + 0.02, belt], [b + 0.04, roof - 0.16], [b + 0.1, roof - 0.05], [b + 0.24, roof], [foot2 - lean - 0.16, roof], [foot2 - lean + 0.02, roof - 0.07], [foot2 - lean + 0.1, roof - 0.18], [foot2, belt]], glass: [b + 0.1, foot2 - lean - 0.02], pillars: [] } };
};
export const trucks = Object.fromEntries(Object.entries({
  l300: { cab: 1.36, load: 1.34, deck: 0.8, R: 0.37, belt: 1.0, roof: 1.68, half: 0.84, lean: 0.36, rim: 0, panels: "l300", paint: "#2c3238" },
  rangga: { cab: 1.66, load: 1.4, deck: 0.82, R: 0.4, belt: 1.06, roof: 1.72, half: 0.88, nose: 0.42, noseY: 0.96, lean: 0.34, corner: 0.13, rim: 3, panels: "rangga", paint: "#c2a77c" },
  dyna: { cab: 1.34, load: 1.76, deck: 0.98, R: 0.41, belt: 1.12, roof: 1.92, half: 0.9, lean: 0.26, sill: 0.27, rim: 0, panels: "dyna", paint: "#2467b8" },
  giga: { cab: 1.38, load: 1.86, deck: 1.0, R: 0.42, belt: 1.15, roof: 2.02, half: 0.94, lean: 0.22, sill: 0.28, rim: 0, panels: "giga", paint: "#f3f3ee" },
  dutro: { cab: 1.4, load: 1.96, deck: 1.02, R: 0.43, belt: 1.17, roof: 2.06, half: 0.95, lean: 0.24, sill: 0.28, rim: 0, panels: "dutro", paint: "#2f9150" },
  fuso: { cab: 1.44, load: 2.08, deck: 1.06, R: 0.45, belt: 1.21, roof: 2.16, half: 0.98, lean: 0.2, sill: 0.3, rim: 0, panels: "fuso", paint: "#f2a51c" },
  ud: { cab: 1.52, load: 2.5, deck: 1.12, R: 0.46, belt: 1.32, roof: 2.5, half: 1.02, lean: 0.15, sill: 0.3, rim: 0, panels: "ud", paint: "#c9281f", axles: 2 },
}).map(([id, o]) => [id, truck(o)]));
