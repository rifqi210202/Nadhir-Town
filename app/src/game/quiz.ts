// The car quiz: ten questions about the cars of the game, two helps, and a list of the cars you know by now.
// A quiz is only a seed. The questions, the wrong answers and what a friend says all follow from it, so engine.ts can check every answer again.
import { carFacts } from "./car-facts.ts";
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { neighbors } from "./hood.ts";
import { motors } from "./motors.ts";
import { random } from "./race.ts";

type Text = readonly [string, string];
/** `perDay` quizzes a day pay, after that it is practice. `coins` is what every right answer pays, one after the other. `perfect` comes on top for ten out of ten, with `gems` once a day. `friend` is how often a friend is right. */
export const QUIZ = { level: 3, perDay: 3, coins: [15, 15, 20, 20, 25, 30, 35, 40, 45, 55], perfect: 100, gems: 1, xp: 2, perfectXp: 10, perLevel: 0.04, friend: 0.8 } as const;
/** Gems for knowing this many cars, once each. */
export const knowGifts: { cars: number; gems: number }[] = [{ cars: 10, gems: 1 }, { cars: 20, gems: 1 }, { cars: 30, gems: 2 }, { cars: 40, gems: 3 }];

/** What is asked. The first five show or tell something and want the name of the car. */
export type Kind = "shape" | "tail" | "close" | "sound" | "story" | "country" | "engine" | "oldest" | "fastest";
export const kinds: Record<Kind, { ask: (car: string) => Text; /** In seconds. */ time: number }> = {
  shape: { ask: () => ["Bayangan mobil apa ini?", "Which car has this shadow?"], time: 15 },
  tail: { ask: () => ["Ekor mobil apa ini?", "Whose tail is this?"], time: 15 },
  close: { ask: () => ["Potongan mobil apa ini?", "Which car is this a piece of?"], time: 15 },
  sound: { ask: () => ["Dengarkan! Mesin mobil apa ini?", "Listen! Which car has this engine?"], time: 25 },
  story: { ask: () => ["Mobil apa yang diceritakan ini?", "Which car is this story about?"], time: 30 },
  country: { ask: (c) => [`${c} berasal dari negara mana?`, `Which country does the ${c} come from?`], time: 20 },
  engine: { ask: (c) => [`Mesin apa yang ada di ${c}?`, `Which engine is in the ${c}?`], time: 25 },
  oldest: { ask: () => ["Mana mobil yang paling tua?", "Which car is the oldest?"], time: 20 },
  fastest: { ask: () => ["Mana mobil yang paling kencang?", "Which car is the fastest?"], time: 20 },
};
/** `options` are cars, or texts when the question names the car itself. */
export type Question = { kind: Kind; car: string; right: number; options: ({ car: string } | { text: Text })[] };

const brandless = (name: string) => name.split(" ").slice(1).join(" ").split(" ")[0], twin = (a: cat.CarModel, b: cat.CarModel) => a.name.split(" ")[0] === b.name.split(" ")[0] && brandless(a.name) === brandless(b.name);
/** What an ear can tell apart: how many cylinders, and what kind of engine. */
export const voice = (id: string) => `${motors[id].kind ?? ""}${motors[id].cylinders}`;
/** A story that names its own car would give it away. */
export const tellable = (c: cat.CarModel) => { const told = carFacts[c.id].story.join(" ").toLowerCase(); return !c.name.toLowerCase().split(/[\s-]+/).some((w) => w.length > 2 && told.includes(w)); };

/** The ten questions. Without `sound` nothing has to be heard. The first ones are easy: the wrong cars are of another kind. Later they are alike. */
export function questionsOf(x: { seed: number; sound: boolean }): Question[] {
  const r = random(x.seed * 11 + 7), any = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)], mix = <T,>(l: readonly T[]) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const extra = mix<Kind>(["country", "engine", "oldest", "fastest"]), order: Kind[] = ["shape", ...mix<Kind>(["close", extra[0], x.sound ? "sound" : "tail"]), ...mix<Kind>(["tail", "story", extra[1], x.sound ? "sound" : "close", "shape", "story"])], used = new Set<string>();
  return order.map((kind, n) => {
    const near = n >= 5, fresh = cat.allCars.filter((c) => !used.has(c.id)); let car: cat.CarModel, wrong: cat.CarModel[];
    /** Three others, no two of them alike by `key`. Alike cars come first once it gets hard, and last before that. */
    const three = (key: (c: cat.CarModel) => string, ok: (c: cat.CarModel) => boolean = () => true) => { const out: cat.CarModel[] = [], alike = (a: cat.CarModel, b: cat.CarModel) => key(a) === key(b) || twin(a, b) || (kind === "engine" && carFacts[a.id].engine[0] === carFacts[b.id].engine[0]), all = mix(cat.allCars.filter((c) => c !== car && !alike(c, car) && ok(c))), like = (c: cat.CarModel) => c.class === car.class; for (const c of [...all.filter((c) => like(c) === near), ...all.filter((c) => like(c) !== near)]) if (out.length < 3 && !out.some((o) => alike(o, c))) out.push(c); return out; };
    if (kind === "oldest" || kind === "fastest") {
      const least = kind === "oldest" ? 4 : 15, by = (c: cat.CarModel) => (kind === "oldest" ? -c.year : c.top); car = any(fresh.filter((c) => cat.allCars.filter((o) => by(o) <= by(c) - least).length >= 12)); wrong = three((c) => c.id, (o) => by(o) <= by(car) - least);
    } else {
      car = any(kind === "story" ? fresh.filter(tellable) : fresh);
      if (kind === "country" || kind === "engine") {
        const say = (c: cat.CarModel) => (kind === "country" ? carFacts[c.id].from : carFacts[c.id].engine); used.add(car.id);
        const options = mix([car, ...three((c) => (kind === "country" ? carFacts[c.id].from[0] : voice(c.id)))]); return { kind, car: car.id, right: options.indexOf(car), options: options.map((c) => ({ text: say(c) })) };
      }
      wrong = three(kind === "sound" ? (c) => voice(c.id) : (c) => c.id);
    }
    used.add(car.id); const options = mix([car, ...wrong]); return { kind, car: car.id, right: options.indexOf(car), options: options.map((c) => ({ car: c.id })) };
  });
}
export const helps = ["half", "friend"] as const;
export type Help = (typeof helps)[number];
/** The two wrong answers that fall away. */
export function halfOf(seed: number, n: number, q: Question): number[] { const out = [0, 1, 2, 3].filter((i) => i !== q.right); out.splice(Math.floor(random(seed * 5 + n * 17 + 1)() * 3), 1); return out; }
/** Who picks up the phone, and which answer they give. `gone` fell away already. */
export function friendOf(seed: number, n: number, q: Question, gone: number[]): { who: (typeof neighbors)[number]; pick: number } {
  const r = random(seed * 3 + n * 29 + 2), who = neighbors[Math.floor(r() * neighbors.length)], sure = r() < QUIZ.friend, others = [0, 1, 2, 3].filter((i) => i !== q.right && !gone.includes(i)); return { who, pick: sure ? q.right : others[Math.floor(r() * others.length)] };
}

/** `given` are the answers so far, -1 when the time ran out. `helps` says at which question a help was used. `paid` was decided at the start. `before` is how many cars you knew then. */
export type Round = { id: string; seed: number; sound: boolean; paid: boolean; given: number[]; helps: Partial<Record<Help, number>>; before: number };
/** `known` are the cars you got right at least once, in that order. `gifts` counts the presents of `knowGifts`. `gem` is the day of the last gem for ten out of ten. */
export type Quiz = { day: string; used: number; n: number; best: number; known: string[]; gifts: number; gem: string; open: Round | null };
export const NO_QUIZ: Quiz = { day: "", used: 0, n: 0, best: 0, known: [], gifts: 0, gem: "", open: null };
export type QuizResult = { right: number; perfect: boolean; record: boolean; paid: boolean; /** Cars you did not know before. */ fresh: string[]; /** Gems for knowing many cars. */ gift: number };
export const quizLeft = (s: Pick<State, "quiz">, day: string) => QUIZ.perDay - (s.quiz.day === day ? s.quiz.used : 0);
export const rightOf = (x: Pick<Round, "seed" | "sound" | "given">) => { const q = questionsOf(x); return x.given.map((g, i) => g === q[i].right); };
const more = (level: number, coins: number) => Math.round((coins * (1 + QUIZ.perLevel * (level - 1))) / 5) * 5;
/** What the right answers pay at this level. */
export const quizPay = (level: number, right: boolean[]) => { const n = right.filter(Boolean).length, all = n === QUIZ.coins.length; return { coins: right.reduce((c, ok, i) => c + (ok ? more(level, QUIZ.coins[i]) : 0), 0) + (all ? more(level, QUIZ.perfect) : 0), xp: n * QUIZ.xp + (all ? QUIZ.perfectXp : 0) }; };

const whole = (n: unknown, max: number, min = 0) => Number.isInteger(n) && (n as number) >= min && (n as number) <= max, ten = QUIZ.coins.length;
/** Whether a save holds a quiz this game could have made. */
export function isQuiz(x: Quiz): boolean {
  if (!x || typeof x.day !== "string" || typeof x.gem !== "string" || !whole(x.used, QUIZ.perDay) || !whole(x.n, 1e9) || !whole(x.best, ten) || !whole(x.gifts, knowGifts.length)) return false;
  if (!Array.isArray(x.known) || new Set(x.known).size !== x.known.length || !x.known.every((id) => cat.allCars.some((c) => c.id === id))) return false; const o = x.open;
  return o === null || (!!o && typeof o.id === "string" && typeof o.sound === "boolean" && typeof o.paid === "boolean" && whole(o.seed, 2 ** 31) && whole(o.before, x.known.length) && Array.isArray(o.given) && o.given.length < ten && o.given.every((g) => whole(g, 3, -1)) && !!o.helps && Object.entries(o.helps).every(([k, n]) => helps.includes(k as Help) && whole(n, ten - 1)));
}
