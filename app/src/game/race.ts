// The rules of the reflex race. The browser animates them and whoever keeps the score replays them,
// so a result is never taken on trust.
export type RaceInputs = { launch: number; shifts: number[]; /** When the pedal of the launch was let go. Without it the start was a plain one. */ lift?: number };      // ms since the start screen
/** The tires at the start: they bit, nothing special happened, or they spun. */
export type Start = "bite" | "safe" | "slip";
export type Call = "Perfect" | "Good" | "Late" | "Too early";
export type Verdict = { falseStart: boolean; reaction: number; calls: Call[]; score: number; rivalScore: number; won: boolean; perfect: number; start: Start; /** What the start added to the score or took from it. */ grip: number };

/** The same numbers for the same seed, so a result can always be worked out again. */
export function random(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** When the light turns green, and where each shift line sits (0 to 1 on the rev bar). */
export function course(seed: number) {
  const r = random(seed);
  return { green: 1600 + r() * 2200, shiftAt: [0, 1, 2].map(() => 0.7 + r() * 0.18), luck: r() * 2 - 1, biteAt: 0.4 + r() * 0.12 };
}
/** How far from the middle of the zone the tires still bite, and what a start is worth. A tap is always safe, so only who holds the pedal takes the risk. */
export const BITE = { half: 0.045, gain: 40, slip: [15, 60] } as const;
/** What a race crew makes easier, as a share: a wider zone at the start and more room around the shift lines. */
export type Help = { start: number; shift: number };
export const NO_HELP: Help = { start: 0, shift: 0 };
export const biteHalf = (h: Help) => BITE.half * (1 + h.start);
/** How far from the line a shift is still perfect. */
export const perfectHalf = (h: Help) => 0.03 * (1 + h.shift);
/** The start for the revs at which the pedal was let go. */
export function startFor(rpm: number, biteAt: number, help = NO_HELP): { start: Start; grip: number } {
  const d = rpm - biteAt, half = biteHalf(help); if (d < -half) return { start: "safe", grip: 0 }; if (d <= half) return { start: "bite", grip: BITE.gain };
  const [least, most] = BITE.slip; return { start: "slip", grip: -Math.round(least + (most - least) * Math.min(1, (d - half) / 0.2)) };
}
/** When the announcer says one, two and three. "Go" is the green light itself. The pause before it is never the same, so the light still decides. */
export function countAt(green: number): [number, number, number] {
  const pause = Math.min(green - 1000, 480 + 520 * ((green * 0.618) % 1)), three = green - pause, beat = Math.min(520, (three - 100) / 2); return [three - 2 * beat, three - beat, three];
}
/** Rev bar in a gear. Stronger cars rev faster, so they are quicker but harder to time. */
export const gearMs = (power: number, gear: number) => (1500 + gear * 350) * (300 / (power + 150)) ** 0.3;
export const rpmAt = (power: number, gear: number, ms: number) => Math.min(1, 0.15 + (0.85 * ms) / gearMs(power, gear));

/** How much of the top speed each gear can give. */
const REACH = [0.32, 0.56, 0.79, 1];
/** The speed at a moment, in the unit of `top`. A gear pulls hard at first and then less, up to what it can give, so a late shift holds the car back and an early one costs speed. */
export function speedAt(power: number, top: number, { launch, shifts }: RaceInputs, now: number): number {
  let speed = 0, from = launch;
  for (let g = 0; g < REACH.length && from < now; g++) { const to = Math.min(now, shifts[g] ?? now), pull = (rpmAt(power, g + 1, to - from) - 0.15) / 0.85; speed += (REACH[g] * top - speed) * (1 - (1 - pull) ** 1.7); from = to; }
  return speed;
}

export function callFor(rpm: number, target: number, help = NO_HELP): Call {
  const d = rpm - target;
  return Math.abs(d) <= perfectHalf(help) ? "Perfect" : Math.abs(d) <= 0.1 ? "Good" : d < 0 ? "Too early" : "Late";
}

export function judge(seed: number, power: number, rival: { power: number; skill: number }, inputs: RaceInputs, help = NO_HELP): Verdict {
  const { green, shiftAt, luck, biteAt } = course(seed), edge = (300 * power) / (power + rival.power);
  const rivalScore = Math.round(rival.skill * 850 + (300 - edge) + luck * 45);
  const reaction = Math.round(inputs.launch - green);
  if (reaction < 0) return { falseStart: true, reaction, calls: [], score: 0, rivalScore, won: false, perfect: 0, start: "safe", grip: 0 };
  // Who shifts without letting go first, lets go right then.
  const { start, grip } = inputs.lift === undefined ? { start: "safe" as const, grip: 0 } : startFor(rpmAt(power, 1, Math.min(inputs.lift, inputs.shifts[0]) - inputs.launch), biteAt, help);
  let score = edge + grip + 250 * Math.max(0, 1 - Math.max(0, reaction - 100) / 700), from = inputs.launch;   // nobody reacts faster than 0.1 s
  const calls = shiftAt.map((target, g) => {
    const rpm = rpmAt(power, g + 1, inputs.shifts[g] - from); from = inputs.shifts[g];
    score += 200 * Math.max(0, 1 - Math.max(0, Math.abs(rpm - target) - 0.015 - 0.03 * help.shift) / 0.25);
    return callFor(rpm, target, help);
  });
  score = Math.round(score);
  return { falseStart: false, reaction, calls, score, rivalScore, won: score > rivalScore, perfect: calls.filter((c) => c === "Perfect").length, start, grip };
}
/** A finish time to show on screen. */
export const seconds = (score: number) => 15.5 - score / 220;
