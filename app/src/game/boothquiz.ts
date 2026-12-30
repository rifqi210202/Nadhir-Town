// The quiz at every booth of the motor show, and what it gives away. You do not have to buy a car for it.
// The questions and the prizes follow from the brand and the year, so engine.ts can check the answers and only what you won is saved.
import * as cat from "./catalog.ts";
import { isDealer } from "./dealership.ts";
import { evModel, hash, shapeNames } from "./ev.ts";
import { gasModel, gasShapes } from "./ice.ts";
import { boothOf, booths, fairAt, type Booth, type Coupon } from "./fair.ts";
import { random } from "./race.ts";
import { quizMerch } from "./stickers.ts";
import type { State } from "./engine.ts";
type Text = readonly [string, string];

/** `perDay` quizzes a day, and every booth once in a show. `again` is what you get for a sticker that you have already. */
export const BOOTH_QUIZ = { perDay: 5, questions: 3, again: 300 } as const;
export type Option = { text: Text } | { car: string };
export type BoothQuestion = { ask: Text; /** The car that the question is about. */ car?: string; options: Option[]; right: number };

/** The right answer always comes first here. They are mixed before you see them. */
const current: [Text, Text, Text, Text][] = [
  [["Apa satuan isi baterai mobil listrik?", "In what do you measure the battery of an electric car?"], ["kWh", "kWh"], ["Liter", "Liters"], ["Kilogram", "Kilograms"]],
  [["Apa gunanya rem regeneratif?", "What does regenerative braking do?"], ["Mengisi baterai saat mobil melambat", "It charges the battery while the car slows down"], ["Membuat klakson lebih keras", "It makes the horn louder"], ["Memompa ban", "It pumps up the tires"]],
  [["Di mana mobil listrik mengecas di jalan?", "Where does an electric car charge on the way?"], ["Di stasiun pengisian listrik (SPKLU)", "At a charging station"], ["Di pompa bensin biasa", "At a petrol pump"], ["Di tempat cuci mobil", "At the car wash"]],
  [["Apa tugas BMS di mobil listrik?", "What does the BMS of an electric car do?"], ["Menjaga baterai", "It looks after the battery"], ["Memutar musik", "It plays music"], ["Membersihkan kaca", "It cleans the windows"]],
  [["Apa yang tidak dibutuhkan mobil listrik?", "What does an electric car not need?"], ["Oli mesin", "Engine oil"], ["Ban", "Tires"], ["Rem", "Brakes"]],
  [["Mana yang paling cepat mengisi baterai?", "What charges the battery the fastest?"], ["Pengecas cepat DC", "A DC fast charger"], ["Colokan di rumah", "A plug at home"], ["Pengecas HP", "A phone charger"]],
  [["Apa yang memutar roda mobil listrik?", "What turns the wheels of an electric car?"], ["Motor listrik", "An electric motor"], ["Busi", "Spark plugs"], ["Knalpot", "The exhaust"]],
  [["Di mana baterai mobil listrik biasanya dipasang?", "Where is the battery of an electric car, as a rule?"], ["Di bawah lantai", "Under the floor"], ["Di atap", "On the roof"], ["Di dalam ban", "Inside the tires"]],
];
const petrol: [Text, Text, Text, Text][] = [
  [["Apa tugas busi?", "What does a spark plug do?"], ["Menyalakan campuran bensin dan udara", "It lights the mix of fuel and air"], ["Mendinginkan kabin", "It cools the cabin"], ["Mengisi angin ban", "It fills the tires"]],
  [["Apa yang memutar turbo?", "What spins a turbo?"], ["Gas buang mesin", "The exhaust gas of the engine"], ["Kipas AC", "The fan of the air conditioner"], ["Setir", "The steering wheel"]],
  [["Berapa silinder yang dimiliki mesin V8?", "How many cylinders does a V8 have?"], ["8", "8"], ["4", "4"], ["12", "12"]],
  [["Apa gunanya oli mesin?", "What is engine oil for?"], ["Melumasi bagian yang bergerak", "It keeps the moving parts running smoothly"], ["Membuat kaca bening", "It keeps the windows clear"], ["Menambah angin ban", "It adds air to the tires"]],
  [["Apa tugas radiator?", "What does the radiator do?"], ["Mendinginkan mesin", "It cools the engine"], ["Menyalakan lampu", "It turns on the lamps"], ["Memutar roda", "It turns the wheels"]],
  [["Apa yang diatur saat spooring?", "What is set right during an alignment?"], ["Arah roda", "The direction of the wheels"], ["Volume radio", "The volume of the radio"], ["Warna cat", "The color of the paint"]],
  [["Tenaga mobil sering ditulis dalam HP. Apa artinya?", "The power of a car is often given in HP. What does it mean?"], ["Tenaga kuda", "Horsepower"], ["Harga pasar", "Hot price"], ["Hemat premium", "High premium"]],
  [["Apa yang menghubungkan mesin dan roda?", "What links the engine to the wheels?"], ["Transmisi", "The gearbox"], ["Wiper", "The wipers"], ["Kaca spion", "The mirrors"]],
];
const isEv = (id: string) => !!evModel(id), year = (id: string) => cat.carModel(id).year, top = (id: string) => cat.carModel(id).top, cost = (id: string) => cat.carModel(id).price;
const has = (b: Booth) => { const ev = b.models.some(isEv), gas = b.models.some((m) => !isEv(m)); return ev && gas ? "both" : ev ? "ev" : "gas"; };
const known = new Map<string, BoothQuestion[]>();
/** The three questions of a booth: one about the brand, one about its cars, and one that everybody can know. */
export function questionsAt(id: string, now: number): BoothQuestion[] {
  const { key } = fairAt(now), name = `${key}:${id}`, old = known.get(name); if (old) return old;
  const b = boothOf(id), r = random(hash(`quiz:${name}`)), any = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)], mix = <T,>(l: readonly T[]) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const make = (ask: Text, right: Option, wrong: Option[], car?: string): BoothQuestion => { const options = mix([right, ...wrong]); return { ask, options, right: options.indexOf(right), ...(car && { car }) }; }, word = (x: Text): Option => ({ text: x });
  const brand = () => {
    if (r() < 0.6) { const alike = (a: Text, c: Text) => a[0].includes(c[0].split(",")[0]) || c[0].includes(a[0].split(",")[0]), wrong: Text[] = []; for (const x of mix(booths)) if (wrong.length < 2 && !alike(x.from, b.from) && !wrong.some((w) => alike(w, x.from))) wrong.push(x.from); return make([`Dari mana asal merek ${b.name}?`, `Where does ${b.name} come from?`], word(b.from), wrong.map(word)); }
    const all: Record<string, Text> = { ev: ["Mobil listrik saja", "Only electric cars"], gas: ["Mobil bensin saja", "Only petrol cars"], both: ["Mobil bensin dan listrik", "Petrol and electric cars"] }, mine = has(b); return make([`Mobil apa yang dipamerkan ${b.name} di sini?`, `What does ${b.name} show here?`], word(all[mine]), Object.keys(all).filter((k) => k !== mine).map((k) => word(all[k])));
  };
  const model = () => {
    /** One car that is ahead of two others by `f`. */
    const best = (f: (id: string) => number) => { const l = [...new Map(mix(b.models).map((m) => [f(m), m])).values()].sort((x, y) => f(y) - f(x)); return l.length < 3 ? null : [l[0], ...mix(l.slice(1)).slice(0, 2)]; }, says = (l: string[], ask: Text) => () => make(ask, { car: l[0] }, l.slice(1).map((car) => ({ car })));
    const dear = best(cost), fast = best(top), one = any(b.models), ways: (() => BoothQuestion)[] = [];
    if (dear) ways.push(says(dear, [`Mana mobil ${b.name} yang paling mahal?`, `Which ${b.name} costs the most?`])); if (fast) ways.push(says(fast, [`Mana mobil ${b.name} yang paling kencang?`, `Which ${b.name} is the fastest?`]));
    const ev = evModel(one), petrol = gasModel(one); if (petrol) { const wrong = mix(Object.entries(gasShapes).filter(([k]) => k !== petrol.shape && !("MV".includes(k) && "MV".includes(petrol.shape)) && !("CX".includes(k) && "CX".includes(petrol.shape)) && !("PK".includes(k) && "PK".includes(petrol.shape))).map(([, x]) => x)).slice(0, 2); ways.push(() => make([`${petrol.name} termasuk jenis apa?`, `What kind of car is the ${petrol.name}?`], word(gasShapes[petrol.shape]), wrong.map(word), one)); }
    else if (ev) { const kinds = shapeNames, wrong = mix(Object.values(kinds).filter((x) => x !== kinds[ev.shape])).slice(0, 2); ways.push(() => make([`${ev.name} termasuk jenis apa?`, `What kind of car is the ${ev.name}?`], word(kinds[ev.shape]), wrong.map(word), one)); }
    else { const y = year(one), gaps = mix([-14, -9, 8, 13].filter((d) => y + d <= 2026)).slice(0, 2), num = (n: number): Option => word([String(n), String(n)]); ways.push(() => make([`Tahun berapa ${cat.carModel(one).name} ini dibuat?`, `From which year is this ${cat.carModel(one).name}?`], num(y), gaps.map((d) => num(y + d)), one)); }
    const others = mix(booths.filter((x) => x !== b)).slice(0, 2).map((x) => any(x.models)); ways.push(says([one, ...others], [`Mana mobil buatan ${b.name}?`, `Which of these cars is a ${b.name}?`]));
    return any(ways)();
  };
  const [ask, right, ...wrong] = any(has(b) === "ev" ? current : has(b) === "gas" ? petrol : [...current, ...petrol]), list = [brand(), model(), make(ask, word(right), wrong.map(word))]; known.set(name, list); return list;
}

/* ---------- the prizes ---------- */
export type Prize = { kind: "coins" | "gems" | "fuel" | "power"; n: number } | { kind: "sticker"; id: string } | { kind: "service" | "car"; off: number } | { kind: "drive" };
/** The brands that came with the petrol dealers get their prizes last, so the others keep theirs. */
const isLate = (b: Booth) => !isDealer(b.id) && b.models.every((m) => gasModel(m));
/** What a booth gives for three, for two, and for fewer right answers. Everybody who answers gets something. */
const table = new Map([...booths].sort((a, b) => Number(isLate(a)) - Number(isLate(b)) || hash(`prize:${a.id}`) - hash(`prize:${b.id}`)).map((b, i): [string, [Prize, Prize, Prize]] => {
  const works = isDealer(b.id) || isDealer(`ic-${b.id}`), ev = b.models.some(isEv), gas = b.models.some((m) => !isEv(m)), lux = b.luxury ? 1 : 0, fill = (n: number): Prize => (ev && (!gas || i % 2) ? { kind: "power", n } : { kind: "fuel", n }), coins = (n: number): Prize => ({ kind: "coins", n });
  const gold: Prize[] = [{ kind: "sticker", id: quizMerch[Math.floor(i / 6) % quizMerch.length].id }, works ? { kind: "service", off: 40 + 5 * lux } : coins(500 + 10 * i), { kind: "car", off: 4 + lux }, coins(350 + 10 * (i % 20) + 100 * lux), { kind: "gems", n: 1 }, fill(40 + 10 * lux)];
  const silver: Prize[] = [coins(150 + 10 * (i % 9)), fill(15 + 5 * (i % 3)), works ? { kind: "service", off: 15 + 5 * (i % 3) } : coins(180 + 5 * i), { kind: "drive" }, { kind: "car", off: 2 }], a = gold[i % 6]; let c = silver[i % 5];
  // Three of the same kind would be no list at all.
  if (c.kind === a.kind) c = a.kind === "coins" ? { kind: "drive" } : coins(150 + 10 * (i % 9)); return [b.id, [a, c, i % 3 === 2 && a.kind !== "power" && a.kind !== "fuel" && c.kind !== "power" && c.kind !== "fuel" ? fill(5 + (i % 4)) : coins(50 + 5 * (i % 12))]];
}));
export const prizesOf = (id: string) => table.get(id)!;
export const prizeFor = (id: string, right: number) => prizesOf(id)[right >= 3 ? 0 : right === 2 ? 1 : 2];
export const rightAnswers = (id: string, now: number, picks: readonly number[]) => questionsAt(id, now).filter((q, i) => q.right === picks[i]).length;

/* ---------- what is saved ---------- */
const today = (now: number) => new Date(now).toISOString().slice(0, 10);
export const boothsLeft = (s: Pick<State, "fair">, now: number) => BOOTH_QUIZ.perDay - (s.fair.quiz.day === today(now) ? s.fair.quiz.n : 0);
export const quizDone = (s: Pick<State, "fair">, id: string, now: number) => s.fair.quiz.key === fairAt(now).key && s.fair.quiz.done.includes(id);
/** The coupon that a prize puts in your pocket. */
export const couponOf = (id: string, p: Prize, now: number): Coupon | null => (p.kind === "service" || p.kind === "car" ? { booth: id, kind: p.kind, off: p.off, key: fairAt(now).key } : p.kind === "drive" ? { booth: id, kind: "drive", off: 0, key: fairAt(now).key } : null);
