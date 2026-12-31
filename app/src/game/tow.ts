// The tow truck. Somebody's car broke down in town: find the quickest way there, put it on the hook, and bring it home.
// The map of a call follows from the player's own number, so only that number, the truck and the stars are saved.
import { crowdOf } from "./crowd.ts";
import type { State } from "./engine.ts";
import { member, members } from "./kopdar.ts";
import { random } from "./race.ts";
import { needleAt } from "./trail.ts";

type Text = readonly [string, string];
const MIN = 60_000;
/** `slack`: how many minutes over the quickest way still earn the star. `stars` multiplies the coins. */
export const TOW = { level: 5, next: 20 * MIN, away: 5 * MIN, perDay: 6, slack: 2, coins: 300, perLevel: 0.07, stars: [1, 1.3, 1.7], xp: [20, 32, 45], n: 5 } as const;
/** Every truck does the job. A better one has a wider green zone on the hook and pays more. */
export const trucks: { name: Text; price: number; level: number; pay: number; wide: number; paint: string }[] = [
  { name: ["Derek Si Tua", "Old Faithful"], price: 1500, level: 5, pay: 1, wide: 0.22, paint: "#e8402c" },
  { name: ["Derek Si Kekar", "The Strong One"], price: 7000, level: 10, pay: 1.2, wide: 0.28, paint: "#1f8be0" },
  { name: ["Derek Raja Jalan", "King of the Road"], price: 20000, level: 18, pay: 1.45, wide: 0.34, paint: "#8a3fd6" },
];
/** All stars together. Every step pays once. */
export const towRanks: { at: number; name: Text; coins: number; credits: number }[] = [
  { at: 0, name: ["Sopir derek baru", "New tow driver"], coins: 0, credits: 0 }, { at: 12, name: ["Penolong jalanan", "Helper of the road"], coins: 800, credits: 1 }, { at: 40, name: ["Andalan kota", "The town relies on you"], coins: 2500, credits: 2 },
  { at: 90, name: ["Pahlawan mogok", "Breakdown hero"], coins: 6000, credits: 3 }, { at: 180, name: ["Legenda derek", "Tow truck legend"], coins: 15000, credits: 5 },
];
/** How long until the next call: on a busy moment somebody breaks down soon, on a quiet one it takes a while. */
export const towWait = (seed: number, now: number) => TOW.next * [2, 1, 0.6, 0.35][crowdOf("tow", seed, now)];
export const towRank = (stars: number) => towRanks.findLastIndex((r) => stars >= r.at);

export type Tow = { seed: number; /** 0 is no truck yet. */ truck: number; /** The number of the next call, and when it comes. */ n: number; at: number; day: string; done: number; stars: number; jobs: number };
export const newTow = (seed: number): Tow => ({ seed, truck: 0, n: 0, at: 0, day: "", done: 0, stars: 0, jobs: 0 });

const troubles: { name: Text; line: Text }[] = [
  { name: ["Mesin kepanasan", "The engine is too hot"], line: ["Kapnya berasap. Kukira tadi kabut.", "There is steam under the hood. I thought it was fog."] },
  { name: ["Aki habis", "The battery is dead"], line: ["Radionya kunyalakan semalaman. Lagunya memang bagus.", "I left the radio on all night. It was a good song, though."] },
  { name: ["Ban pecah dua", "Two flat tires"], line: ["Ban serep cuma satu, yang bocor dua. Matematikanya tidak cocok.", "One spare, two flat tires. The math does not work out."] },
  { name: ["Bensin habis", "Out of fuel"], line: ["Jarumnya sudah di merah sejak kemarin. Kukira hiasan.", "The needle was on red since yesterday. I thought it was decoration."] },
  { name: ["Kunci tertinggal di dalam", "Keys locked inside"], line: ["Kuncinya kelihatan jelas dari sini. Aku saja yang di luar.", "I can see the keys from here. It's just me who is outside."] },
  { name: ["Kopling jebol", "The clutch gave up"], line: ["Mesinnya meraung, mobilnya diam. Kami sama-sama bingung.", "The engine roars and the car stays put. We are both confused."] },
  { name: ["Terjebak lumpur", "Stuck in the mud"], line: ["Jalan pintasnya ternyata sawah.", "The shortcut turned out to be a rice field."] },
  { name: ["Alternator mati", "The alternator is dead"], line: ["Lampunya makin redup, romantis tapi mengkhawatirkan.", "The lights got dimmer and dimmer. Romantic, but worrying."] },
  { name: ["Salah isi bahan bakar", "The wrong fuel"], line: ["Mesinnya minum solar. Sekarang ia batuk-batuk.", "It drank diesel. Now it will not stop coughing."] },
  { name: ["Rem terkunci", "The brakes are locked"], line: ["Setidaknya aku yakin mobilnya tidak akan ke mana-mana.", "At least I know it is not going anywhere."] },
  { name: ["Kucing di ruang mesin", "A cat in the engine bay"], line: ["Kucingnya sudah turun, tapi kabelnya sempat digigit.", "The cat has left, but not before it tried the cables."] },
  { name: ["Terkunci di parkiran banjir", "Caught in a flooded car park"], line: ["Mobilku bisa berenang, ternyata cuma gaya batu.", "I thought it could swim. It only knows how to sink."] },
];

/** A street between two crossings. In an alley the truck fits alone, but not with a car behind it. */
export type Street = { a: number; b: number; min: number; kind: "road" | "alley" | "closed" };
export type City = { base: number; car: number; streets: Street[]; /** The quickest way there and back, as crossings. */ out: number[]; home: number[]; best: [number, number] };
export type Call = { n: number; who: string; trouble: (typeof troubles)[number]; city: City; green: [number, number] };
export type Leg = "out" | "home";
const open = (s: Street, leg: Leg) => s.kind === "road" || (s.kind === "alley" && leg === "out");
export const streetAt = (c: Pick<City, "streets">, a: number, b: number) => c.streets.find((s) => (s.a === a && s.b === b) || (s.a === b && s.b === a));
/** Where the truck can go next from here. */
export const nextTo = (c: Pick<City, "streets">, at: number, leg: Leg) => c.streets.flatMap((s) => (open(s, leg) ? (s.a === at ? [s.b] : s.b === at ? [s.a] : []) : []));
/** The minutes of a way, or null when the truck cannot drive it. */
export function minutes(c: Pick<City, "streets">, way: number[], leg: Leg) {
  let sum = 0; for (let i = 1; i < way.length; i++) { const s = streetAt(c, way[i - 1], way[i]); if (!s || !open(s, leg)) return null; sum += s.min; } return sum;
}
function quickest(streets: Street[], from: number, to: number, leg: Leg): number[] | null {
  const time = new Map([[from, 0]]), before = new Map<number, number>(), left = new Set(Array.from({ length: TOW.n ** 2 }, (_, i) => i));
  while (left.size) { const at = [...left].filter((x) => time.has(x)).sort((a, b) => time.get(a)! - time.get(b)! || a - b)[0]; if (at === undefined) return null; left.delete(at); if (at === to) break;
    for (const x of nextTo({ streets }, at, leg)) { const m = time.get(at)! + streetAt({ streets }, at, x)!.min; if (m < (time.get(x) ?? Infinity)) { time.set(x, m); before.set(x, at); } } }
  const way = [to]; while (way[0] !== from) way.unshift(before.get(way[0])!); return way;
}
/** A town with a jam here and works there. The way back is never the way there, so both have to be found. */
export function cityFor(seed: number): City {
  const N = TOW.n; for (let k = 0; ; k++) {
    const r = random(seed + k * 7919); r(); const streets: Street[] = [];
    for (let i = 0; i < N * N; i++) for (const b of [i % N < N - 1 ? i + 1 : -1, i + N < N * N ? i + N : -1]) if (b >= 0) { const x = r(), y = r(); streets.push(x < 0.12 ? { a: i, b, min: 0, kind: "closed" } : x < 0.32 ? { a: i, b, min: 1 + Math.floor(y * 2), kind: "alley" } : { a: i, b, min: y < 0.3 ? 7 + Math.floor(r() * 3) : 2 + Math.floor(r() * 4), kind: "road" }); }
    const base = N * (N - 1), car = [N - 1, N - 2, 2 * N - 1][Math.floor(r() * 3)], out = quickest(streets, base, car, "out"), home = quickest(streets, car, base, "home"); if (!out || !home) continue;
    const city = { streets }, best: [number, number] = [minutes(city, out, "out")!, minutes(city, home, "home")!]; if (best[1] - best[0] < 3) continue;
    return { base, car, streets, out, home, best };
  }
}
export const callOf = (s: Pick<Tow, "seed" | "n">): Call => { const r = random(s.seed + s.n * 131 + 17); r(); return { n: s.n, who: members[Math.floor(r() * members.length)].id, trouble: troubles[Math.floor(r() * troubles.length)], city: cityFor(s.seed % 1e6 + s.n * 104_729), green: [0.25 + r() * 0.5, 0.25 + r() * 0.5] }; };
type Has = Pick<State, "tow" | "level">;
/** Who waits for you now, or null. You need a truck first. */
export const callNow = (s: Has, now: number): Call | null => (s.tow.truck > 0 && now >= s.tow.at ? callOf(s.tow) : null);
/** Whether to put a dot on the map: somebody waits. */
export const towCalls = (s: Has, now: number) => s.tow.truck > 0 && now >= s.tow.at;
export const HOOK = [2300, 1900] as const;
export const hooked = (ms: number, i: 0 | 1, green: number, truck: number) => Math.abs(needleAt(ms, HOOK[i]) - green) <= trucks[truck - 1].wide / 2;

export type TowResult = { who: string; stars: 1 | 2 | 3; quick: boolean; firm: boolean; mine: number; best: number; rank?: number };
/** Null when the ways do not lead there and back. */
export function judgeTow(call: Call, truck: number, x: { out: number[]; home: number[]; hits: number[] }): Omit<TowResult, "rank"> | null {
  const { city } = call, a = minutes(city, x.out, "out"), b = minutes(city, x.home, "home"); if (a === null || b === null) return null;
  if (x.out[0] !== city.base || x.out.at(-1) !== city.car || x.home[0] !== city.car || x.home.at(-1) !== city.base || x.hits.length !== 2) return null;
  const best = city.best[0] + city.best[1], quick = a + b <= best + TOW.slack * 2, firm = x.hits.every((ms, i) => hooked(ms, i as 0 | 1, call.green[i], truck)); return { who: call.who, quick, firm, mine: a + b, best, stars: (1 + +quick + +firm) as 1 | 2 | 3 };
}
export const towPay = (s: Has, stars: 1 | 2 | 3) => ({ coins: Math.round((TOW.coins * (1 + s.level * TOW.perLevel) * trucks[Math.max(1, s.tow.truck) - 1].pay * TOW.stars[stars - 1]) / 5) * 5, xp: TOW.xp[stars - 1] });
export const personOf = (c: Pick<Call, "who">) => member(c.who);
/** What they say at the garage, worst first. */
export const thanksOf: Record<1 | 2 | 3, Text> = { 1: ["Agak lama dan agak goyang, tapi sampai juga. Terima kasih!", "A bit slow and a bit shaky, but we made it. Thank you!"], 2: ["Untung ada kamu! Aku hampir mendorongnya sendiri.", "Lucky you came! I was about to push it myself."], 3: ["Cepat dan halus sekali! Kopiku saja tidak tumpah.", "So quick and so smooth! I did not even spill my coffee."] };
export const seatName = (i: number) => `${"ABCDE"[i % TOW.n]}${Math.floor(i / TOW.n) + 1}`;
