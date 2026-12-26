// Real cars, modelled by us from their well-known shapes, with no badges or logos.
// Makers own the names and designs: get licences before any public or paid release.
// Profiles are in metres ([x, y], front is +x). chubby() turns them into the squashed game shape.
const real = {
  "mini-cooper-1965": { length: 3.05, wheels: [-1.02, 1.02], half: 0.8, corner: 0.2, flare: 0.04, lamp: "round", grille: "oval", tail: "round", rim: 0, whiteRoof: 1,
    top: [[-1.525, 0.82], [-1.3, 0.89], [0.75, 0.92], [1.2, 0.89], [1.525, 0.78]],
    cabin: { belt: 0.88, tumble: 0.86, roof: [[-1.44, 0.9], [-1.25, 1.22], [-0.95, 1.34], [0.25, 1.35], [0.5, 1.26], [0.86, 0.92]], glass: [-1.1, 0.36], pillars: [-0.3] } },
  "vw-beetle-1967": { length: 4.08, wheels: [-1.2, 1.2], half: 0.76, corner: 0.26, flare: 0.13, lamp: "round", grille: "none", tail: "round", rim: 0,
    top: [[-2.04, 0.72], [-1.6, 0.9], [-1.1, 1.0], [0.5, 0.98], [1.1, 0.95], [1.65, 0.86], [2.04, 0.74]],
    cabin: { belt: 0.94, tumble: 0.8, roof: [[-1.8, 0.86], [-1.35, 1.2], [-0.75, 1.44], [-0.1, 1.51], [0.35, 1.45], [0.6, 1.32], [0.95, 0.97]], glass: [-1.0, 0.45], pillars: [-0.3] } },
  "toyota-ae86": { length: 4.18, wheels: [-1.15, 1.25], half: 0.82, corner: 0.12, flare: 0.03, lamp: "square", grille: "bars", tail: "bar", rim: 3, twoTone: 1,
    top: [[-2.09, 0.88], [-1.7, 0.94], [0.6, 0.88], [1.5, 0.83], [2.09, 0.74]],
    cabin: { belt: 0.87, tumble: 0.8, roof: [[-1.8, 0.92], [-0.95, 1.27], [-0.45, 1.34], [0.08, 1.33], [0.3, 1.25], [0.95, 0.88]], glass: [-0.8, 0.18], pillars: [-0.35] } },
  "ford-mustang-1967": { length: 4.66, wheels: [-1.3, 1.45], half: 0.84, corner: 0.14, flare: 0.04, lamp: "round", grille: "deep", tail: "triple", rim: 2, stripe: 1,
    top: [[-2.33, 0.88], [-1.95, 0.95], [-1.0, 0.92], [0.5, 0.93], [1.6, 0.91], [2.33, 0.82]],
    cabin: { belt: 0.91, tumble: 0.78, roof: [[-2.0, 0.94], [-1.0, 1.21], [-0.45, 1.31], [0.02, 1.31], [0.25, 1.24], [0.85, 0.92]], glass: [-0.75, 0.15], pillars: [] } },
  "nissan-skyline-r34": { length: 4.6, wheels: [-1.35, 1.35], half: 0.85, corner: 0.13, flare: 0.05, lamp: "wide", grille: "intake", tail: "quad", rim: 2, spoiler: 1,
    top: [[-2.3, 0.94], [-1.9, 0.99], [-1.0, 0.94], [0.6, 0.91], [1.5, 0.87], [2.3, 0.77]],
    cabin: { belt: 0.91, tumble: 0.8, roof: [[-1.6, 0.97], [-0.9, 1.29], [-0.45, 1.37], [0.12, 1.36], [0.35, 1.28], [1.05, 0.91]], glass: [-0.75, 0.24], pillars: [-0.45] } },
  "toyota-hilux-1988": { length: 4.7, wheels: [-1.45, 1.4], half: 0.82, corner: 0.11, flare: 0.05, sill: 0.24, lamp: "square", grille: "bars", tail: "square", rim: 1, bed: [-2.18, -0.42],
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
    cabin: { belt: 1.0, tumble: 0.92, roof: [[-1.77, 1.04], [-1.75, 1.5], [-1.66, 1.63], [-1.3, 1.67], [0.15, 1.67], [0.34, 1.6], [0.68, 1.05]], glass: [-1.68, 0.3], pillars: [-0.52] } },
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
    cabin: { belt: 1.12, tumble: 0.86, roof: [[-2.1, 1.14], [-2.0, 1.55], [-1.85, 1.75], [-1.5, 1.87], [1.2, 1.87], [1.6, 1.76], [2.04, 1.14]], glass: [-1.9, 1.52], pillars: [] } },
  "dodge-charger-1969": { length: 5.1, wheels: [-1.45, 1.55], half: 0.86, corner: 0.13, round: 0.46, flare: 0.05, rim: 2, panels: "charger",
    top: [[-2.55, 0.92], [-2.0, 0.98], [-1.1, 0.99], [0.1, 0.92], [1.6, 0.93], [2.55, 0.86]],
    cabin: { belt: 0.92, tumble: 0.78, roof: [[-2.1, 0.99], [-1.0, 1.24], [-0.45, 1.32], [0.05, 1.32], [0.3, 1.24], [0.95, 0.93]], glass: [-1.08, 0.18], pillars: [] } },
  "lamborghini-countach-1985": { length: 4.14, tall: 1.05, wheels: [-1.15, 1.22], half: 0.92, corner: 0.06, round: 0.44, flare: 0.05, rim: 2, spoiler: 1, panels: "countach",
    top: [[-2.07, 0.88], [-1.6, 0.95], [-0.6, 0.95], [0.4, 0.88], [1.2, 0.8], [1.6, 0.71], [2.07, 0.57]],
    cabin: { belt: 0.79, tumble: 0.74, roof: [[-1.65, 0.96], [-0.75, 1.13], [-0.35, 1.18], [0.02, 1.16], [1.25, 0.82]], glass: [-0.85, 0.12], pillars: [-0.35] } },
};

// Short, but not tall: low wide body, small cabin, big rims, very little overhang.
const TALL = 1.03, WHEEL = 0.35;
function chubby(c) {
  const sx = c.squash ?? (0.9 + 0.325 * c.length) / c.length, tall = c.tall ?? TALL, scale = (pts) => pts.map(([x, y]) => [x * sx, y * tall]), end = (c.length * sx) / 2, k = c.cabin;
  return {
    sill: 0.13, spoiler: 0, stripe: 0, twoTone: 0, whiteRoof: 0, rails: 0, round: 0.6, ...c, crown: 0.05, tire: 0.34, wheelR: WHEEL, scaleX: sx,
    ends: [-end, end], top: scale(c.top), bed: c.bed?.map((x) => x * sx) ?? null,
    wheels: [Math.max(c.wheels[0] * sx, -end + 0.45), Math.min(c.wheels[1] * sx, end - 0.48)],
    cabin: { ...k, belt: k.belt * tall, half: c.half * 0.94, roof: scale(k.roof), glass: k.glass.map((x) => x * sx), pillars: k.pillars.map((x) => x * sx) },
  };
}
export const cars = Object.fromEntries(Object.entries(real).map(([slug, c]) => [slug, chubby(c)]));
