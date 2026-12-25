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
