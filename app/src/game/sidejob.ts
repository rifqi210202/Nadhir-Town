// Side jobs: work for a few minutes or hours that you apply for yourself, with a talk about the pay first.
// The owner of the game asked for many side jobs around AC work, and for four ways to ask: low, normal, high and reckless. How likely a yes is depends on your level, your name, and the skill of your AC crew.
// What is on the board follows from the player's own number and the clock, and so does every answer, so only the talks, the work and the name are saved.
import { bestOf, specs, type AcShop, type SpecId } from "./ac.ts";
import type { State } from "./engine.ts";
import { hash } from "./ev.ts";
import { random } from "./race.ts";

type Text = readonly [string, string];
const MIN = 60_000, HOUR = 60 * MIN;
/** `slot`: how long a board hangs. `board`: how many offers it has. `counter`: what they offer after a no. `cool` and `angry`: how long they do not want to talk after two times no, or after a reckless ask. */
export const SIDE = { level: 3, slot: 6 * HOUR, board: 6, tries: 2, counter: 0.85, cool: 45 * MIN, angry: 2 * HOUR, rep: 20 } as const;

export type AskId = "low" | "fair" | "high" | "wild";
/** `chance`: how likely a yes is for a beginner, in percent. `grow`: how much of your name and level counts here. */
export const asks: { id: AskId; name: Text; pay: number; chance: number; grow: number }[] = [
  { id: "low", name: ["Rendah", "Low"], pay: 0.9, chance: 95, grow: 0.2 }, { id: "fair", name: ["Normal", "Normal"], pay: 1, chance: 80, grow: 0.5 },
  { id: "high", name: ["Tinggi", "High"], pay: 1.35, chance: 40, grow: 1 }, { id: "wild", name: ["Nekat", "Reckless"], pay: 1.8, chance: 10, grow: 0.9 },
];
export const askOf = (id: AskId) => asks.find((a) => a.id === id)!;

/** `pay` is the usual pay. `spec`: which AC technicians help you, everybody when it is not there. */
export type SideJob = { id: string; name: Text; says: Text; who: Text; level: number; min: number; pay: number; spec?: SpecId };
export const sideJobs: SideJob[] = [
  { id: "flyer", name: ["Sebar brosur servis AC", "Hand out AC flyers"], says: ["Keliling kompleks, satu brosur tiap pagar.", "Around the block, one flyer for every gate."], who: ["Bengkel Pak RT", "The block's workshop"], level: 3, min: 15, pay: 110 },
  { id: "house", name: ["Teknisi AC panggilan", "AC technician on call"], says: ["AC mobil pelanggan mati di rumah. Datangi, cek, isi.", "A customer's AC died at home. Go there, check it, fill it."], who: ["Warga Gang Mangga", "Mangga Lane"], level: 3, min: 30, pay: 230, spec: "car" },
  { id: "valet", name: ["Jemput antar mobil servis", "Pick-up and drop-off driver"], says: ["Ambil mobil pelanggan, antar lagi setelah dingin.", "Fetch the car, bring it back once it is cold."], who: ["Bengkel Sejuk Abadi", "Sejuk Abadi workshop"], level: 4, min: 45, pay: 320 },
  { id: "angkot", name: ["Pasang kipas dan AC angkot", "Fans and AC for angkots"], says: ["Sepuluh angkot mau naik kelas jadi ber-AC.", "Ten angkots want to move up to air conditioning."], who: ["Koperasi Angkot Kota", "The angkot cooperative"], level: 5, min: 60, pay: 450, spec: "transport" },
  { id: "teach", name: ["Pengajar kursus AC mobil", "Teacher of an AC course"], says: ["Satu kelas anak SMK, satu manifold gauge.", "One class of students, one manifold gauge."], who: ["SMK Otomotif Nusantara", "Nusantara Vocational School"], level: 6, min: 60, pay: 480, spec: "car" },
  { id: "bus", name: ["Cek AC armada bus AKAP", "AC check of a coach fleet"], says: ["Dua belas bus harus dingin sebelum jam berangkat.", "Twelve coaches have to be cold before they leave."], who: ["PO Sinar Gembul", "Sinar Gembul coaches"], level: 8, min: 90, pay: 780, spec: "bus" },
  { id: "truck", name: ["Service AC truk logistik", "AC service for lorries"], says: ["Kabin sopirnya sudah seperti oven.", "The drivers' cabs are like ovens."], who: ["Paket Kilat", "Paket Kilat"], level: 9, min: 90, pay: 760, spec: "transport" },
  { id: "ambulance", name: ["Service AC ambulans", "AC service for ambulances"], says: ["Harus cepat, dan suhunya harus pas untuk pasien.", "It has to be quick, and just right for the patients."], who: ["Rumah sakit kota", "The town hospital"], level: 10, min: 75, pay: 740, spec: "transport" },
  { id: "cold", name: ["Teknisi box pendingin", "Cold box technician"], says: ["Es krim satu truk menunggu, dan sudah mulai meleleh.", "A lorry full of ice cream waits, and it is melting."], who: ["Es Krim Beku Bareng", "Beku Bareng ice cream"], level: 12, min: 120, pay: 1080, spec: "transport" },
  { id: "ev", name: ["Konsultan efisiensi AC mobil listrik", "EV air-conditioning consultant"], says: ["Dinginnya sama, jarak tempuhnya tambah jauh.", "Just as cold, and the car drives further."], who: ["Dealer Distrik EV", "A dealer in the EV District"], level: 14, min: 90, pay: 1020, spec: "car" },
  { id: "pit", name: ["Kru pit pendingin balap", "Cooling crew in the pits"], says: ["Pasang selang udara dingin sebelum lampu hijau.", "Plug in the cold air before the green light."], who: ["Tim balap kota", "A racing team"], level: 16, min: 60, pay: 860, spec: "car" },
  { id: "expo", name: ["Penjaga booth AC di pameran", "AC booth at the motor show"], says: ["Tiup angin dingin, senyum, bagikan brosur.", "Blow cold air, smile, hand out brochures."], who: ["Panitia pameran", "The motor show"], level: 18, min: 120, pay: 1250 },
  { id: "ebus", name: ["Kalibrasi AC bus listrik", "Electric coach AC tuning"], says: ["Heat pump, sensor, dan dua puluh louver.", "A heat pump, sensors, and twenty vents."], who: ["Terminal Bus Listrik", "The electric coach terminal"], level: 22, min: 150, pay: 1700, spec: "bus" },
  { id: "train", name: ["Overhaul AC bus pariwisata", "Overhaul of tour coaches"], says: ["Lima bus, satu malam, besok pagi berangkat ke Bali.", "Five coaches, one night, off to Bali in the morning."], who: ["PO Wisata Riang", "Wisata Riang tours"], level: 28, min: 240, pay: 2900, spec: "bus" },
  { id: "convoy", name: ["Teknisi siaga konvoi", "Technician of a convoy"], says: ["Ikut rombongan, siap kalau ada AC yang menyerah.", "Ride along in case an AC gives up."], who: ["Panitia touring", "A touring club"], level: 35, min: 180, pay: 2500 },
  { id: "city", name: ["Audit pendingin transportasi kota", "Cooling audit for the city"], says: ["Semua angkot, bus, dan ambulans kota diperiksa.", "Every angkot, coach and ambulance of the city."], who: ["Dinas Perhubungan", "The transport office"], level: 50, min: 300, pay: 4600, spec: "transport" },
];
export const sideJob = (id: string) => sideJobs.find((j) => j.id === id)!;

/** One talk about one offer. `n` counts every ask, so that each gets an answer of its own; `left` is how often you may still ask. */
export type Talk = { offer: string; n: number; left: number; counter?: number; until?: number };
export type Working = { offer: string; job: string; pay: number; start: number; end: number };
export type Side = { seed: number; /** Your name, 0 to 100. */ rep: number; done: number; earned: number; talks: Talk[]; work?: Working };
export const newSide = (seed: number): Side => ({ seed: (seed * 23 + 77) % 2_147_483_647, rep: SIDE.rep, done: 0, earned: 0, talks: [] });

export type Offer = { id: string; job: SideJob; /** The usual pay for this one. */ pay: number };
const slotOf = (now: number) => Math.floor(now / SIDE.slot);
export const boardEnds = (now: number) => (slotOf(now) + 1) * SIDE.slot;
/** The offers that hang on the board now. Better levels earn a little more for the same work. */
export function boardOf(s: Pick<State, "level"> & { side: Pick<Side, "seed"> }, now: number): Offer[] {
  const slot = slotOf(now), r = random((s.side.seed % 1_000_000_007) + (slot % 9_999_991) * 4441), open = sideJobs.filter((j) => j.level <= s.level), out: Offer[] = []; r();
  while (out.length < SIDE.board && open.length) { const [job] = open.splice(Math.floor(r() * open.length), 1); out.push({ id: `${slot}:${job.id}`, job, pay: Math.round((job.pay * (0.9 + r() * 0.3) * (1 + Math.min(150, s.level) * 0.006)) / 10) * 10 }); }
  return out.sort((a, b) => a.job.min - b.job.min);
}
export const talkOf = (x: Pick<Side, "talks">, offer: string) => x.talks.find((t) => t.offer === offer);
/** How good your AC crew is at this, 0 to 5. */
export const helpOf = (ac: Pick<AcShop, "staff">, j: SideJob) => (j.spec ? bestOf(ac, j.spec) : Math.max(...specs.map((p) => bestOf(ac, p.id))));
/** How likely a yes is, in percent. Level and name bring up to 45, the crew up to 15. */
export function chanceOf(s: Pick<State, "level" | "side" | "ac">, j: SideJob, ask: AskId) { const a = askOf(ask), more = Math.min(1, s.level / 100) * 20 + (s.side.rep / 100) * 25 + helpOf(s.ac, j) * 3; return Math.max(5, Math.min(98, Math.round(a.chance + more * a.grow))); }
export const payFor = (o: Pick<Offer, "pay">, ask: AskId) => Math.round((o.pay * askOf(ask).pay) / 10) * 10;
export const xpFor = (j: SideJob) => Math.round(12 + j.min * 0.55);
/** Whether they say yes to this ask. */
export const agrees = (s: Pick<State, "level" | "side" | "ac">, o: Offer, ask: AskId) => hash(`${s.side.seed}:${o.id}:${talkOf(s.side, o.id)?.n ?? 0}:${ask}`) % 100 < chanceOf(s, o.job, ask);
export const repName = (rep: number): Text => (rep < 25 ? ["Anak baru", "New face"] : rep < 50 ? ["Mulai dikenal", "Getting known"] : rep < 75 ? ["Dipercaya", "Trusted"] : ["Rebutan klien", "Everybody wants you"]);
export type SideTalk = { ok: boolean; ask: AskId; pay: number; /** What they offer instead. */ counter?: number; until?: number };
/** Work that is done and waits for its pay. */
export const sideReady = (s: Pick<State, "side">, now: number) => !!s.side.work && now >= s.side.work.end;

export const isSide = (x: unknown): x is Side => {
  const s = x as Side, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0, offer = (o: unknown) => typeof o === "string" && /^\d+:[a-z]+$/.test(o) && sideJobs.some((j) => j.id === o.split(":")[1]);
  return !!s && typeof s === "object" && [s.seed, s.rep, s.done, s.earned].every(whole) && s.rep <= 100 && Array.isArray(s.talks) && s.talks.length <= 30 && s.talks.every((t) => t && offer(t.offer) && whole(t.n) && whole(t.left) && t.left <= SIDE.tries && (t.counter === undefined || whole(t.counter)) && (t.until === undefined || whole(t.until)))
    && (s.work === undefined || (!!s.work && offer(s.work.offer) && s.work.offer.endsWith(`:${s.work.job}`) && [s.work.pay, s.work.start, s.work.end].every(whole) && s.work.end > s.work.start && s.work.end - s.work.start <= 6 * HOUR && s.work.pay < 30_000));
};
