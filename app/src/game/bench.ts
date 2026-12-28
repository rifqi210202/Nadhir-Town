// The engine bench. People bring an engine in pieces: pick the parts in an order that works, tighten the head, set the timing, and start it.
// A job follows from the player's own number, so only that number, the stars and the best result of every engine are saved.
import type { State } from "./engine.ts";
import { member, members } from "./kopdar.ts";
import { random } from "./race.ts";
import { needleAt } from "./trail.ts";

type Text = readonly [string, string];
const MIN = 60_000;
/** `slips`: wrong parts and hints that still earn the star. `first` is paid once per engine, for the first three stars. */
export const BENCH = { level: 6, next: 25 * MIN, away: 5 * MIN, perDay: 5, slips: 1, coins: 340, perLevel: 0.07, stars: [1, 1.3, 1.7], xp: [22, 35, 50], first: { coins: 1000, credits: 1 }, most: 80 } as const;

/** Every engine is built from the same eleven parts. `banks` are the angles of the rows of cylinders, `sound` is a car that runs on an engine like it. Never rename an id, saves use it. */
export type EngineKind = { id: string; name: Text; about: Text; level: number; pay: number; cylinders: number; sound: string };
export const engines: EngineKind[] = [
  { id: "i4", name: ["4 silinder segaris", "Inline four"], about: ["Empat silinder berjajar. Dipakai kebanyakan mobil keluarga.", "Four cylinders in a row. Most family cars have one."], level: 6, pay: 1, cylinders: 4, sound: "toyota-ae86" },
  { id: "b4", name: ["Boxer 4", "Flat four"], about: ["Silindernya tidur saling membelakangi, seperti petinju beradu tinju.", "The cylinders lie down back to back, and the pistons move like boxing gloves."], level: 9, pay: 1.15, cylinders: 4, sound: "subaru-wrx-sti-2009" },
  { id: "v6", name: ["V6", "V6"], about: ["Dua baris berisi tiga silinder. Kuat tapi tetap ringkas.", "Two rows of three. Strong, and still compact."], level: 13, pay: 1.3, cylinders: 6, sound: "honda-nsx-2003" },
  { id: "v8", name: ["V8", "V8"], about: ["Suara beratnya datang dari urutan apinya yang tidak rata.", "Its deep rumble comes from the uneven order in which it fires."], level: 18, pay: 1.5, cylinders: 8, sound: "ford-mustang-1967" },
  { id: "v12", name: ["V12", "V12"], about: ["Dua belas silinder yang berputar sangat halus. Mesin para supercar.", "Twelve cylinders that run as smooth as silk. The engine of supercars."], level: 26, pay: 1.8, cylinders: 12, sound: "ferrari-enzo-2002" },
];
export const engineOf = (id: string) => engines.find((e) => e.id === id);

export type PartId = "crank" | "pistons" | "pan" | "head" | "cams" | "belt" | "plugs" | "cover" | "intake" | "exhaust" | "fan";
/** `needs` has to be on the engine first, and `why` says so. `does` is what you learn when it is on. */
export const parts: { id: PartId; name: Text; needs: PartId[]; why: Text; does: Text }[] = [
  { id: "crank", name: ["Kruk as", "Crankshaft"], needs: [], why: ["", ""], does: ["Kruk as mengubah gerakan piston jadi putaran untuk roda.", "The crankshaft turns the strokes of the pistons into a spin for the wheels."] },
  { id: "pistons", name: ["Piston", "Pistons"], needs: ["crank"], why: ["Setang piston dijepit di kruk as. Pasang kruk as dulu.", "The rods of the pistons clamp onto the crankshaft. That goes in first."], does: ["Piston didorong ledakan kecil, ribuan kali setiap menit.", "Little explosions push the pistons, thousands of times a minute."] },
  { id: "pan", name: ["Bak oli", "Oil pan"], needs: ["crank", "pistons"], why: ["Bak oli menutup bagian bawah. Kruk as dan piston harus masuk dulu.", "The oil pan closes the bottom. The crankshaft and pistons go in first."], does: ["Bak oli menampung oli yang melumasi semua bagian.", "The oil pan holds the oil that keeps everything slippery."] },
  { id: "head", name: ["Kepala silinder", "Cylinder head"], needs: ["pistons"], why: ["Kepala silinder menutup lubang silinder. Piston harus masuk dulu.", "The head closes the cylinders. The pistons go in first."], does: ["Kepala silinder menahan ledakannya, jadi bautnya harus kencang.", "The head holds back the explosions, so its bolts must be tight."] },
  { id: "cams", name: ["Noken as", "Camshafts"], needs: ["head"], why: ["Noken as duduk di atas kepala silinder. Pasang kepalanya dulu.", "The camshafts sit on the cylinder head. That goes on first."], does: ["Noken as membuka dan menutup klep pada saat yang tepat.", "The camshafts open and close the valves at the right moment."] },
  { id: "belt", name: ["Sabuk timing", "Timing belt"], needs: ["crank", "cams"], why: ["Sabuk timing menghubungkan kruk as dan noken as. Keduanya harus terpasang.", "The timing belt links the crankshaft and the camshafts. Both must be on."], does: ["Sabuk timing menjaga klep dan piston bergerak bersamaan.", "The timing belt keeps the valves and the pistons in step."] },
  { id: "plugs", name: ["Busi", "Spark plugs"], needs: ["head"], why: ["Busi disekrup ke kepala silinder. Pasang kepalanya dulu.", "Spark plugs screw into the cylinder head. That goes on first."], does: ["Busi memercikkan api yang membakar bensin.", "The spark plugs light the fuel."] },
  { id: "cover", name: ["Tutup klep", "Valve cover"], needs: ["cams"], why: ["Tutup klep menutupi noken as. Pasang noken as dulu.", "The valve cover goes over the camshafts. Those go in first."], does: ["Tutup klep menahan oli supaya tidak muncrat.", "The valve cover keeps the oil from splashing out."] },
  { id: "intake", name: ["Saluran masuk", "Intake manifold"], needs: ["head"], why: ["Saluran masuk dibaut ke kepala silinder. Pasang kepalanya dulu.", "The intake bolts to the cylinder head. That goes on first."], does: ["Saluran masuk membagi udara segar ke setiap silinder.", "The intake shares fresh air among the cylinders."] },
  { id: "exhaust", name: ["Pipa buang", "Exhaust pipes"], needs: ["head"], why: ["Pipa buang dibaut ke kepala silinder. Pasang kepalanya dulu.", "The exhaust bolts to the cylinder head. That goes on first."], does: ["Pipa buang membawa asap keluar, dan ikut membuat suaranya.", "The exhaust carries the smoke away, and shapes the sound."] },
  { id: "fan", name: ["Kipas", "Cooling fan"], needs: ["belt"], why: ["Kipas dipasang di depan sabuk timing. Pasang sabuknya dulu.", "The fan sits in front of the timing belt. That goes on first."], does: ["Kipas mendinginkan mesin saat mobil diam.", "The fan cools the engine when the car stands still."] },
];
export const partOf = (id: string) => parts.find((p) => p.id === id);
/** Things in the box that belong somewhere else. */
export const strays: { id: string; name: Text; why: Text }[] = [
  { id: "duck", name: ["Bebek karet", "Rubber duck"], why: ["Bebek karet itu untuk bak mandi, bukan bak oli.", "The rubber duck is for the bath, not for the oil pan."] },
  { id: "donut", name: ["Donat", "Donut"], why: ["Donat memang bulat, tapi bukan paking. Simpan untuk nanti.", "A donut is round, but it is no gasket. Save it for later."] },
  { id: "mug", name: ["Gelas kopi", "Coffee mug"], why: ["Kopi untuk montirnya. Mesinnya minum oli.", "Coffee is for the mechanic. The engine drinks oil."] },
];
export const HINT = "hint";
const stories: Text[] = [
  ["Kubongkar sendiri. Merakitnya lagi ternyata tidak semudah videonya.", "I took it apart myself. Putting it back looked easier in the video."], ["Sampai di bengkel sudah dalam kardus. Semoga lengkap.", "It came in a cardboard box. I hope nothing is missing."],
  ["Mesin ini warisan kakek. Tolong bikin dia bernyanyi lagi.", "This was my grandpa's engine. Please make it sing again."], ["Adikku mencampur kotaknya dengan mainan. Maaf ya.", "My little brother mixed the box with his toys. Sorry."],
  ["Aku cuma mau ganti oli. Entah kenapa jadi begini.", "I only wanted to change the oil. No idea how it came to this."], ["Besok mau kupakai touring. Bisa selesai hari ini?", "I need it for a trip tomorrow. Can it be done today?"],
];
/** All stars together. Every step pays once. */
export const benchRanks: { at: number; name: Text; coins: number; credits: number }[] = [
  { at: 0, name: ["Tukang bongkar", "Good at taking apart"], coins: 0, credits: 0 }, { at: 10, name: ["Montir mesin", "Engine mechanic"], coins: 900, credits: 1 }, { at: 35, name: ["Ahli mesin", "Engine expert"], coins: 2800, credits: 2 },
  { at: 80, name: ["Dokter mesin", "Engine doctor"], coins: 6500, credits: 3 }, { at: 160, name: ["Maestro mesin", "Engine maestro"], coins: 16000, credits: 5 },
];
export const benchRank = (stars: number) => benchRanks.findLastIndex((r) => stars >= r.at);

export type Bench = { seed: number; /** The number of the next engine, and when it comes. */ n: number; at: number; day: string; done: number; stars: number; jobs: number; /** The most stars for each engine. */ best: Record<string, number> };
export const newBench = (seed: number): Bench => ({ seed, n: 0, at: 0, day: "", done: 0, stars: 0, jobs: 0, best: {} });
type Has = Pick<State, "bench" | "level">;

export type Build = { n: number; who: string; kind: string; story: Text; /** What lies in the box, in this order. */ box: string[]; /** Where the good spot is on the wrench and on the timing wheel, 0 to 1. */ green: [number, number] };
/** The box of one engine: all its parts and two things that do not belong there. */
function build(r: () => number, kind: string): Pick<Build, "kind" | "box" | "green"> {
  const odd = [...strays]; odd.splice(Math.floor(r() * odd.length), 1); const box = [...parts, ...odd].map((p) => p.id as string);
  for (let i = box.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [box[i], box[j]] = [box[j], box[i]]; } return { kind, box, green: [0.3 + r() * 0.5, 0.3 + r() * 0.5] };
}
export function buildOf(s: Has): Build {
  const r = random((s.bench.seed % 1e6) + s.bench.n * 733 + 41); r(); const who = members[Math.floor(r() * members.length)].id, story = stories[Math.floor(r() * stories.length)], can = engines.filter((e) => e.level <= Math.max(BENCH.level, s.level)), fresh = can.find((e) => !s.bench.best[e.id]);
  // An engine you never built comes first, so a new one shows up as soon as it opens.
  const at = r(); return { n: s.bench.n, who, story, ...build(r, (fresh ?? can[Math.floor(at * can.length)]).id) };
}
/** For practice, with another box every time. It pays nothing. */
export const practice = (kind: string, seed: number) => { const r = random(seed); r(); return build(r, kind); };
export const benchNow = (s: Has, now: number): Build | null => (s.level >= BENCH.level && now >= s.bench.at ? buildOf(s) : null);

export const fits = (id: string, on: readonly string[]) => { const p = partOf(id); return !!p && !on.includes(id) && p.needs.every((x) => on.includes(x)); };
/** Goes through everything the player picked. Wrong ones and hints count, and do not go on. */
export function assemble(picks: readonly string[]) { const on: PartId[] = []; let slips = 0; for (const x of picks) if (fits(x, on)) on.push(x as PartId); else slips++; return { on, slips, whole: on.length === parts.length }; }
/** The wrench swings back and forth, the timing wheel goes round. `wide` is the share of green. */
export const WRENCH = { period: 2200, wide: 0.24 } as const, TIMING = { period: 2400, wide: 0.16 } as const;
export const turnAt = (ms: number) => (ms % TIMING.period) / TIMING.period;
export const firmAt = (ms: number, green: number) => Math.abs(needleAt(ms, WRENCH.period) - green) <= WRENCH.wide / 2;
export const timedAt = (ms: number, green: number) => { const d = Math.abs(turnAt(ms) - green); return Math.min(d, 1 - d) <= TIMING.wide / 2; };

export type BenchResult = { who?: string; kind: string; stars: 1 | 2 | 3; slips: number; tidy: boolean; firm: boolean; timed: boolean; /** The first three stars for this engine. */ first?: true; rank?: number };
/** Null when the engine is not whole. */
export function judgeBuild(b: Pick<Build, "kind" | "green"> & { who?: string }, x: { picks: string[]; hits: number[] }): BenchResult | null {
  if (x.picks.length > BENCH.most || x.hits.length !== 2 || !x.hits.every((ms) => Number.isFinite(ms) && ms >= 0)) return null; const { slips, whole } = assemble(x.picks); if (!whole) return null;
  const tidy = slips <= BENCH.slips, firm = firmAt(x.hits[0], b.green[0]), timed = timedAt(x.hits[1], b.green[1]); return { who: b.who, kind: b.kind, slips, tidy, firm, timed, stars: (1 + +tidy + +(firm && timed)) as 1 | 2 | 3 };
}
export const benchPay = (s: Has, kind: string, stars: 1 | 2 | 3) => ({ coins: Math.round((BENCH.coins * (1 + s.level * BENCH.perLevel) * engineOf(kind)!.pay * BENCH.stars[stars - 1]) / 5) * 5, xp: BENCH.xp[stars - 1] });
export const ownerOf = (b: Pick<Build, "who">) => member(b.who);
/** What they say when it runs, worst first. */
export const cheers: Record<1 | 2 | 3, Text> = { 1: ["Batuk sedikit, tapi hidup! Terima kasih.", "It coughs a little, but it lives! Thank you."], 2: ["Dengar itu! Mesinnya hidup lagi.", "Listen to that! It runs again."], 3: ["Halus sekali! Lebih enak daripada waktu masih baru.", "So smooth! It runs better than when it was new."] };
