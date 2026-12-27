// Mastery: a job you do often gets easier. Every job has five levels of its own, counted in jobs you collected.
type Text = readonly [string, string];

/** Finished jobs in total for each level. A quick job needs more of them than one that takes all night. */
export const GOALS: Record<string, readonly [number, number, number, number, number]> = {
  rinse: [10, 30, 75, 150, 300], oil: [10, 25, 60, 120, 240], tires: [8, 20, 50, 100, 200], brakes: [6, 18, 42, 85, 170],
  polish: [5, 15, 35, 70, 140], aircon: [5, 12, 30, 60, 120], tune: [4, 10, 25, 50, 100], seats: [4, 9, 22, 45, 90],
  panel: [3, 8, 20, 40, 80], respray: [3, 7, 15, 30, 60], camper: [2, 5, 12, 23, 45], overhaul: [2, 4, 9, 18, 35],
};
/** Paid once, on reaching a level. Only the last one adds a gem. */
export const PRIZES = [{ coins: 200 }, { coins: 500 }, { coins: 1200 }, { coins: 2500 }, { coins: 5000, credits: 1 }] as const;
/** What every level adds to the pay and the XP of that job, for good. */
export const GAIN = { coins: 0.03, xp: 0.1 };
export const MASTERY_MAX = PRIZES.length;
export const levelNames: Text[] = [["Pemula", "Beginner"], ["Terlatih", "Trained"], ["Terampil", "Skilled"], ["Mahir", "Expert"], ["Ahli", "Master"], ["Maestro", "Maestro"]];

export const masteryOf = (job: string, done = 0) => GOALS[job].filter((n) => done >= n).length;
/** The level, the finished jobs, and how many the next level takes. `goal` is missing at the top. */
export function mastery(skill: Record<string, number>, job: string) { const done = skill[job] ?? 0, level = masteryOf(job, done); return { done, level, goal: GOALS[job][level] as number | undefined }; }
/** The share on top of the pay and the XP at a level. */
export const masteryGain = (level: number) => ({ coins: GAIN.coins * level, xp: GAIN.xp * level });
