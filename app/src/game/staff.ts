// The people who work in the player's businesses, and how that goes in real life: an advertisement, letters that come in over hours, an interview, a talk about the pay, a first month on trial, moods, raises, notice, and payday once a month.
// The owner of the game asked for recruiting, vacancies and resignations "like in the real world", for a talk about the pay, for somebody new when somebody leaves, and for payday every month in every business.
// The five with books of their own (audio, interior, AC, electrics, the car workshop) pay their wages with their monthly bill. The other eight have a small team of their own here, with a payday of its own. Every draw follows from the player's number, the month and the person, so opening the game again changes nothing.
import { specs } from "./ac.ts";
import { dueAt, roles as shopRoles, stopped, wageFor } from "./audio.ts";
import type { State } from "./engine.ts";
import { hash } from "./ev.ts";
import { crew as trades } from "./interior.ts";
import { landOf, lands, standing, type LandId } from "./land.ts";
import { weekEnd, weekOf } from "./league.ts";
import { repairRoles } from "./repair.ts";
import { voltRoles } from "./volt.ts";

type Text = readonly [string, string];
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
/** `tries`: offers in a talk. `web`: what an advertisement on the internet costs. `notice`: how long somebody stays after giving notice. `trial`: the first month, without severance. `cap`: wages of the eight businesses with a payday of their own are never more than this share of what the business earned. `perk`: regular customers a good team brings, as a share of that. */
export const STAFF = { tries: 3, web: 60, notice: 2 * DAY, trial: 7 * DAY, answer: 3 * DAY, ad: 2 * DAY, cap: 0.12, perk: 0.15, grace: 3 * DAY, log: 40, offers: [80, 90, 100, 110, 120] as const, raises: [5, 10, 20] as const, rates: [90, 100, 115] as const, gifts: [10, 25, 50] as const } as const;

export type Role = { id: string; name: Text; says: Text; pay: number; step: number; most: number };
/** Everybody who works for you, whatever the business. The AC shop writes `spec` for the work, the others `role`. */
export type Person = { who: number; role?: string; spec?: string; skill: number; pay: number; since: number; /** 0 to 100. */ mood?: number; /** They asked for this pay, and wait for an answer until then. */ ask?: { pay: number; until: number }; /** They gave notice: the day they go, why, and whether you tried to keep them. */ quit?: { at: number; why: number; tried?: true }; /** The month of the last talk about pay. */ talk?: number; /** The months of the last raise and the last bonus that came from you. */ up?: number; gift?: number };
export type Ad = { role: string; at: number; web: boolean; /** In percent of the usual pay. */ rate: number; /** How many people it draws, in percent. */ pull: number };
/** A talk with somebody who applied. `left` is 0 when they went home. `counter` is what they want after a no. */
export type Talk = { who: number; left: number; n: number; met?: true; last?: number; counter?: number; at: number };
export type Bill = { week: number; in: number; wage: number; perk: number; due: number; paid?: number; fine?: number };
export type Room = { rep: number; ads: Ad[]; talks: Talk[] };
export type House = { staff: Person[]; /** What the business brought in this month. */ took: number; /** Owed to people who left. */ owe: number; bills: Bill[] };
export type LogKind = "in" | "walk" | "notice" | "left" | "stay" | "ask" | "raise" | "no" | "up" | "fired" | "bonus" | "warn";
export type Entry = { at: number; id: LandId; k: LogKind; who: number; role: string; pay?: number; why?: number };
export type PlainId = "taxi" | "travel" | "tow" | "hospital" | "truck" | "angkot" | "bus" | "wash";
export type Hr = { seed: number; /** The month everybody was looked at last. */ week: number; rooms: Partial<Record<LandId, Room>>; houses: Record<PlainId, House>; auto: boolean; log: Entry[]; /** How much of the log you have seen. */ seen: number };

const r = (id: string, id1: string, en: string, says: Text, pay: number, most = 1): Role => ({ id, name: [id1, en], says, pay, step: 18, most });
const plain: Record<PlainId, Role[]> = {
  taxi: [r("cs", "Admin aplikasi", "App support", ["Membalas ulasan dan keluhan penumpang.", "Answers reviews and complaints."], 60), r("mech", "Mekanik", "Mechanic", ["Menjaga mobil tetap enak dinaiki.", "Keeps the ride smooth."], 70)],
  travel: [r("driver", "Sopir travel", "Van driver", ["Bolak-balik dengan tenang dan tepat waktu.", "Back and forth, calm and on time."], 75, 2), r("desk", "Petugas tiket", "Ticket clerk", ["Mencatat pesanan dan mengatur kursi.", "Takes bookings and hands out seats."], 55)],
  tow: [r("driver", "Operator derek", "Tow operator", ["Mengaitkan mobil mogok tanpa lecet.", "Hooks a car up without a scratch."], 80), r("desk", "Penerima telepon", "Dispatcher", ["Menenangkan orang yang mobilnya mogok.", "Calms people with a dead car."], 55)],
  hospital: [r("driver", "Sopir ambulans", "Ambulance driver", ["Cepat, tapi tetap halus.", "Fast, and gentle all the same."], 80), r("nurse", "Paramedis", "Paramedic", ["Menjaga pasien sepanjang jalan.", "Looks after the patient on the way."], 90)],
  truck: [r("driver", "Sopir truk", "Truck driver", ["Hafal semua gudang dan jalan pintas.", "Knows every warehouse and shortcut."], 80, 2), r("load", "Kuli angkut", "Loader", ["Muatan rapi dan tidak ada yang pecah.", "Neat loads, and nothing broken."], 60)],
  angkot: [r("driver", "Sopir angkot", "Angkot driver", ["Tahu di mana penumpang menunggu.", "Knows where people wait."], 65, 2), r("mech", "Mekanik", "Mechanic", ["Menjaga angkot tidak mogok di jalan.", "No breakdowns on the road."], 70)],
  bus: [r("driver", "Sopir bus", "Coach driver", ["Malam, hujan, tanjakan: tetap mulus.", "Night, rain or hills, always smooth."], 90, 2), r("mate", "Kernet", "Conductor", ["Membantu penumpang dan bagasinya.", "Helps with people and their bags."], 60), r("desk", "Petugas loket", "Ticket clerk", ["Menjual tiket dan mengatur kursi.", "Sells tickets and hands out seats."], 55)],
  wash: [r("chief", "Kepala regu", "Crew chief", ["Mengatur sepuluh pencuci supaya tidak ada yang terlewat.", "Runs the ten washers, and misses no spot."], 75), r("desk", "Kasir", "Cashier", ["Menyapa pelanggan dan mencatat pesanan.", "Greets customers and takes orders."], 50)],
};
const shop = shopRoles.map((x): Role => ({ ...x }));
/** The work there is at every business, and how many people it can have. */
export const roleBook: Record<LandId, Role[]> = {
  ...plain, audio: shop, interior: shop.map((x) => ({ ...x, name: trades[x.id as "tech"].name, says: trades[x.id as "tech"].says })), ac: specs.map((x) => ({ id: x.id, name: x.name, says: x.says, pay: 110, step: 45, most: 8 })), volt: voltRoles, repair: repairRoles,
};
/** The AC shop has eight places for any mix of people. */
const most: Partial<Record<LandId, number>> = { ac: 8 };
export const placesOf = (id: LandId) => most[id] ?? roleBook[id].reduce((n, x) => n + x.most, 0);
export const plainIds = Object.keys(plain) as PlainId[];
export const isPlain = (id: LandId): id is PlainId => id in plain;
export const roleOf = (id: LandId, role: string) => roleBook[id].find((x) => x.id === role)!;
export const doing = (p: Person) => p.role ?? p.spec ?? "";

/** Why somebody leaves. The first two are about you, the others happen to everybody. Only add at the end. */
export const reasons: { says: Text; stay: number }[] = [
  { says: ["gajinya di bawah pasaran", "is paid less than elsewhere"], stay: 55 }, { says: ["tidak betah kerja di sini", "is not happy here"], stay: 30 }, { says: ["dapat tawaran dari bengkel lain", "has an offer from another business"], stay: 45 },
  { says: ["pindah kota ikut keluarga", "is moving away with the family"], stay: 5 }, { says: ["mau lanjut kuliah", "is going back to school"], stay: 8 }, { says: ["mau buka usaha sendiri", "is starting a business"], stay: 15 }, { says: ["ingin istirahat dulu", "needs a break"], stay: 25 },
];
/** What somebody is like. It shows in the interview, and it follows from who they are. */
export const traits: { id: string; name: Text; says: Text; mood: number; go: number; grow: number; deal: number }[] = [
  { id: "loyal", name: ["Setia", "Loyal"], says: ["Jarang pindah kerja.", "Hardly ever changes jobs."], mood: 4, go: -4, grow: 0, deal: 4 },
  { id: "eager", name: ["Cepat belajar", "Fast learner"], says: ["Skill-nya cepat naik, lalu minta gaji yang pantas.", "Skill grows quickly, and then the pay has to follow."], mood: 0, go: 1, grow: 18, deal: 0 },
  { id: "cheer", name: ["Periang", "Cheerful"], says: ["Membuat satu tim lebih betah.", "Makes the whole team happier."], mood: 7, go: -2, grow: 0, deal: 6 },
  { id: "proud", name: ["Gengsi tinggi", "Proud"], says: ["Susah ditawar dan gampang tersinggung soal gaji.", "Hard to bargain with, and touchy about pay."], mood: -5, go: 3, grow: 4, deal: -12 },
  { id: "calm", name: ["Kalem", "Calm"], says: ["Tidak banyak menuntut.", "Asks for little."], mood: 2, go: -1, grow: -4, deal: 8 },
];
export const traitOf = (who: number) => traits[Math.floor(who / 53) % traits.length];
/** Years in this line of work, more for the skilled. */
export const yearsOf = (p: Pick<Person, "who" | "skill">) => Math.max(0, p.skill * 2 - 2 + (Math.floor(p.who / 29) % 4));

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n)), ten = (n: number) => Math.round(n / 10) * 10, dice = (...x: (string | number)[]) => hash(x.join(":")) % 100;
/** How easy it is to find somebody for this work this month: -1 is easy, 1 is hard. */
export const marketOf = (id: LandId, role: string, now: number) => ((hash(`market:${weekOf(now)}:${id}:${role}`) % 3) - 1) as -1 | 0 | 1;
export const marketName = (m: -1 | 0 | 1): Text => (m < 0 ? ["Banyak pencari kerja", "Many people look for work"] : m ? ["Tenaga kerja langka", "Hard to find people"] : ["Pasar kerja biasa", "A normal job market"]);
/** What this work pays elsewhere this month. */
export const usual = (id: LandId, role: string, skill: number, now: number) => { const x = roleOf(id, role); return ten((x.pay + x.step * skill) * (1 + marketOf(id, role, now) * 0.06)); };

const house = (seed: number, id: PlainId): House => ({ staff: plain[id].flatMap((x) => Array.from({ length: x.most }, (_, i): Person => { const who = hash(`${seed}:${id}:first:${x.id}:${i}`) || 1, skill = 2 + (Math.floor(who / 13) % 2); return { who, role: x.id, skill, pay: ten(x.pay + x.step * skill), since: 0, mood: 60 + (who % 15) }; })), took: 0, owe: 0, bills: [] });
export const newHr = (from: number): Hr => { const seed = (from * 29 + 83) % 2_147_483_647; return { seed, week: 0, rooms: {}, houses: Object.fromEntries(plainIds.map((id) => [id, house(seed, id)])) as Record<PlainId, House>, auto: true, log: [], seen: 0 }; };

type S = Pick<State, "hr" | "audio" | "interior" | "ac" | "volt" | "repair" | "land">;
const NEW: Room = { rep: 55, ads: [], talks: [] };
export const roomOf = (s: Pick<State, "hr">, id: LandId): Room => s.hr.rooms[id] ?? NEW;
const open = (s: Pick<State, "hr">, id: LandId) => (s.hr.rooms[id] ??= { rep: NEW.rep, ads: [], talks: [] });
/** The people of a business, the same list that its own file reads. */
export const teamOf = (s: S, id: LandId): Person[] => (isPlain(id) ? s.hr.houses[id].staff : s[id as "audio" | "interior" | "ac" | "volt" | "repair"].staff);
const setTeam = (s: S, id: LandId, list: Person[]) => { if (isPlain(id)) s.hr.houses[id].staff = list; else (s[id as "audio"] as { staff: Person[] }).staff = list; };
export const roomFor = (s: S, id: LandId, role: string) => { const team = teamOf(s, id); return Math.max(0, Math.min(roleOf(id, role).most - team.filter((p) => doing(p) === role).length, placesOf(id) - team.length)); };
const note = (s: Pick<State, "hr">, e: Entry) => { s.hr.log = [e, ...s.hr.log].slice(0, STAFF.log); s.hr.seen = Math.min(s.hr.seen, STAFF.log); };
/** The log counts from the newest, so "seen" is how many at the end are old. */
const fresh = (s: Pick<State, "hr">) => { s.hr.seen = Math.max(0, s.hr.seen - 1); };
const moodOf = (p: Person) => p.mood ?? 65;
export const moodName = (p: Person): Text => { const m = moodOf(p); return m >= 75 ? ["Betah", "Happy"] : m >= 50 ? ["Biasa saja", "Fine"] : m >= 32 ? ["Kurang betah", "Unhappy"] : ["Ingin pergi", "Wants to leave"]; };
export const moodNow = moodOf;

// An advertisement, and who answers it.
export type Applicant = { who: number; role: string; skill: number; /** What they hope for. */ hope: number; from: number; until: number };
/** An advertisement draws more people when it pays well, when the business has a good name, and when many look for work. */
export const pullOf = (rep: number, market: number, rate: number, web: boolean) => Math.round(clamp(100 + (rate - 100) * 3 + (rep - 55) * 0.8 - market * 25 + (web ? 60 : 0), 35, 240));
export const adEnds = (a: Ad) => a.at + STAFF.ad;
/** Everybody who answers, now and later. The first letter comes quickly, good people do not wait long, and on the internet more people see it. */
export function lettersFor(seed: number, id: LandId, a: Ad, now: number): Applicant[] {
  let at = a.at; const gap = (a.web ? 26 : 45) * (100 / a.pull), out: Applicant[] = [], x = roleOf(id, a.role);
  for (let i = 0; i < clamp(Math.round((a.pull / 100) * 6), 3, 12); i++) {
    const who = hash(`${seed}:${id}:${a.role}:${a.at}:${i}`) || 1, u = (who % 997) / 997; at += Math.round(gap * (i ? 0.5 + ((who >>> 4) % 100) / 100 : 0.06) * (i > 3 ? 3 : 1)) * MIN + (i ? 0 : 20_000);
    const skill = clamp(1 + Math.floor(u ** (a.rate > 100 ? 0.75 : a.rate < 100 ? 1.35 : 1) * 5), 1, 5); if (at > adEnds(a)) break;
    out.push({ who, role: a.role, skill, hope: ten((x.pay + x.step * skill) * (1 + marketOf(id, a.role, a.at) * 0.06) * (0.93 + ((who >>> 7) % 18) / 100 + (traitOf(who).id === "proud" ? 0.05 : 0))), from: at, until: at + (14 - skill * 1.5) * HOUR });
  }
  return out.filter((p) => now < p.until);
}
/** Who can be talked to now: the letter is there, and they have not found something else or gone home. */
export const waiting = (s: S, id: LandId, now: number) => { const room = roomOf(s, id), team = new Set(teamOf(s, id).map((p) => p.who)); return room.ads.flatMap((a) => lettersFor(s.hr.seed, id, a, now)).filter((p) => now >= p.from && !team.has(p.who) && talkOf(room, p.who)?.left !== 0); };
export const nextLetter = (s: S, id: LandId, role: string, now: number) => roomOf(s, id).ads.filter((a) => a.role === role).flatMap((a) => lettersFor(s.hr.seed, id, a, now)).filter((p) => now < p.from).sort((a, b) => a.from - b.from)[0];
export const talkOf = (room: Pick<Room, "talks">, who: number) => room.talks.find((t) => t.who === who);
/** What a letter promises: the skill may be one better or worse until you met them. */
export const guessOf = (p: Pick<Applicant, "who" | "skill">): readonly [number, number] => { const k = (p.who >>> 9) % 2; return [Math.max(1, p.skill - k), Math.min(5, p.skill + 1 - k)]; };
/** How likely somebody says yes to this pay, in percent. */
export const dealChance = (rep: number, p: Pick<Applicant, "who" | "hope">, pay: number, market: number) => Math.round(clamp(66 + (pay / p.hope - 1) * 300 + (rep - 55) * 0.4 - market * 6 + traitOf(p.who).deal, 3, 98));
/** What you can offer, rounded like a real wage. */
export const offersFor = (p: Pick<Applicant, "hope">) => STAFF.offers.map((k) => ({ k, pay: Math.max(10, Math.round((p.hope * k) / 100)) }));

/** Puts an advertisement out. There is one for each kind of work. */
export function postAd(s: S, id: LandId, role: string, rate: number, web: boolean, now: number) { const room = open(s, id); room.ads = [...room.ads.filter((a) => a.role !== role), { role, at: now, web, rate, pull: pullOf(room.rep, marketOf(id, role, now), rate, web) }]; }
const talk = (room: Room, who: number, now: number) => { let t = talkOf(room, who); if (!t) { t = { who, left: STAFF.tries, n: 0, at: now }; room.talks = [...room.talks, t].slice(-40); } return t; };
export const meet = (s: S, id: LandId, who: number, now: number) => { talk(open(s, id), who, now).met = true; };
export type Deal = { ok: boolean; who: number; pay: number; left: number; counter?: number };
/** One offer. An answer depends on the person and on how often you asked, not on when. */
export function offer(s: S, id: LandId, p: Applicant, pay: number, now: number): Deal {
  const room = open(s, id), t = talk(room, p.who, now), sure = t.counter !== undefined && pay >= t.counter, chance = dealChance(room.rep, p, pay, marketOf(id, p.role, now)), ok = sure || dice(s.hr.seed, p.who, "deal", t.n) < chance; t.n++;
  if (ok) {
    const person: Person = { who: p.who, ...(id === "ac" ? { spec: p.role } : { role: p.role }), skill: p.skill, pay, since: now, mood: Math.round(clamp(70 + (pay / p.hope - 1) * 120 + traitOf(p.who).mood, 35, 95)), talk: weekOf(now) };
    setTeam(s, id, [...teamOf(s, id), person]); room.talks = room.talks.filter((x) => x !== t); if (!roomFor(s, id, p.role)) room.ads = room.ads.filter((a) => a.role !== p.role); room.rep = clamp(room.rep + 1, 5, 100); note(s, { at: now, id, k: "in", who: p.who, role: p.role, pay }); return { ok, who: p.who, pay, left: 0 };
  }
  t.last = pay; t.left = Math.max(0, t.left - (pay < p.hope * 0.85 ? 2 : 1)); if (t.left) t.counter = Math.max(pay + 10, ten(p.hope * (1.02 + (p.who % 5) / 100))); else { delete t.counter; room.rep = clamp(room.rep - 1, 5, 100); note(s, { at: now, id, k: "walk", who: p.who, role: p.role, pay }); }
  return { ok, who: p.who, pay, left: t.left, ...(t.counter && { counter: t.counter }) };
}

// Leaving.
/** What you owe somebody you send away: nothing in the first month, half a month's pay after that. */
export const severance = (p: Person, now: number) => (now - p.since < STAFF.trial || p.quit ? 0 : Math.round(p.pay / 2));
/** Takes somebody out of the team. What they earned this month goes on the bill. */
export function depart(s: S, id: LandId, who: number, at: number, now: number, k: "left" | "fired") {
  const team = teamOf(s, id), p = team.find((x) => x.who === who); if (!p) return; if (isPlain(id)) s.hr.houses[id].owe += wageFor(p, s.hr.week || weekOf(now), at); else { const w = s[id as "audio"]; if (w.use.week) w.use.wage += wageFor(p, w.use.week, at); }
  setTeam(s, id, team.filter((x) => x !== p)); const room = open(s, id); if (k === "fired") { room.rep = clamp(room.rep - 3, 5, 100); for (const q of teamOf(s, id)) q.mood = clamp(moodOf(q) - 4, 5, 98); } fresh(s); note(s, { at: now, id, k, who, role: doing(p), ...(p.quit && { why: p.quit.why }) });
}
export const raised = (p: Person, by: number) => Math.max(p.pay + by, Math.ceil((p.pay * (100 + by)) / 500) * 5);
/** How likely somebody who gave notice stays for this much more. Money helps when it is about money. */
export const stayChance = (s: Pick<State, "hr">, id: LandId, p: Person, by: number) => (p.quit ? Math.round(clamp(reasons[p.quit.why].stay * (0.5 + by / 15) + (roomOf(s, id).rep - 55) * 0.3 + (traitOf(p.who).id === "loyal" ? 10 : 0), 2, 95)) : 0);
/** One try to keep somebody. */
export function keep(s: S, id: LandId, p: Person, by: number, now: number) { const ok = dice(s.hr.seed, p.who, p.quit!.at, "stay") < stayChance(s, id, p, by); if (ok) { p.pay = raised(p, by); p.mood = clamp(moodOf(p) + 20, 50, 98); p.talk = weekOf(now); delete p.quit; fresh(s); note(s, { at: now, id, k: "stay", who: p.who, role: doing(p), pay: p.pay }); } else p.quit!.tried = true; return ok; }
/** An answer to somebody who asked for more: all of it, half of it, or nothing. */
export function answer(s: S, id: LandId, p: Person, how: "yes" | "half" | "no", now: number) {
  const want = p.ask!.pay, more = want - p.pay; delete p.ask; p.talk = weekOf(now); const ok = how === "yes" || (how === "half" && dice(s.hr.seed, p.who, want, "half") < 60 + traitOf(p.who).deal);
  if (how !== "no") p.pay = how === "yes" ? want : Math.max(p.pay + 10, ten(p.pay + more / 2)); p.mood = clamp(moodOf(p) + (how === "yes" ? 14 : ok ? 4 : how === "half" ? -4 : -14), 5, 98); fresh(s); note(s, { at: now, id, k: how === "no" ? "no" : "raise", who: p.who, role: doing(p), pay: p.pay }); return ok;
}

/** A raise nobody asked for, once a month. Somebody who waits for an answer about less than this has it now. */
export function giveRaise(s: S, id: LandId, p: Person, by: number, now: number) { p.pay = raised(p, by); p.up = p.talk = weekOf(now); if (p.ask && p.pay >= p.ask.pay) delete p.ask; p.mood = clamp(moodOf(p) + 4 + by, 5, 98); fresh(s); note(s, { at: now, id, k: "raise", who: p.who, role: doing(p), pay: p.pay }); }
export const giftOf = (p: Pick<Person, "pay">, by: number) => Math.max(5, Math.round((p.pay * by) / 500) * 5);
/** A bonus from the boss, once a month, paid at once. */
export function giveBonus(s: S, id: LandId, p: Person, by: number, now: number) { const coins = giftOf(p, by); p.gift = weekOf(now); p.mood = clamp(moodOf(p) + 4 + Math.round(by / 3), 5, 98); fresh(s); note(s, { at: now, id, k: "bonus", who: p.who, role: doing(p), pay: coins }); return coins; }
export const warned = (s: S, id: LandId, p: Person, now: number) => { fresh(s); note(s, { at: now, id, k: "warn", who: p.who, role: doing(p) }); };

/** One month goes by for one business that worked: moods follow the pay, the bills and luck, some learn, some ask for more, and now and then one gives notice. */
function turn(s: S, id: LandId, week: number, now: number) {
  const team = teamOf(s, id), room = open(s, id), cheer = team.some((p) => traitOf(p.who).id === "cheer") ? 3 : 0, late = isPlain(id) ? s.hr.houses[id].bills.some((b) => b.paid === undefined && now > b.due) : stopped(s[id as "audio"], now), short = 1 - team.length / placesOf(id); let gone = 0;
  for (const p of team) {
    const q = (what: string) => dice(s.hr.seed, week, p.who, what), x = traitOf(p.who), fair = p.pay / usual(id, doing(p), p.skill, now), aim = 62 + (fair - 1) * 150 + x.mood + cheer - (late ? 30 : 0) - short * 15 + (q("mood") % 21) - 10;
    p.mood = Math.round(clamp(moodOf(p) + (aim - moodOf(p)) / 2, 5, 98)); if (p.quit) continue;
    if (p.ask && now > p.ask.until) { delete p.ask; p.mood = clamp(p.mood - 12, 5, 98); }
    if (p.skill < 5 && weekEnd(week) - p.since > 5 * DAY && q("grow") < 12 + x.grow) { p.skill++; note(s, { at: now, id, k: "up", who: p.who, role: doing(p) }); fresh(s); }
    const go = 3 + x.go + Math.max(0, 42 - p.mood) * 1.4; if (gone < Math.ceil(team.length / 5) && p.since + 5 * DAY < now && q("go") < go) { gone++; const why = fair < 0.92 ? 0 : p.mood < 40 ? 1 : 2 + (q("why") % (reasons.length - 2)); delete p.ask; p.quit = { at: now + STAFF.notice, why }; fresh(s); note(s, { at: now, id, k: "notice", who: p.who, role: doing(p), why }); continue; }
    const real = usual(id, doing(p), p.skill, now); if (!p.ask && real >= p.pay + 10 && fair < 0.95 && week - (p.talk ?? 0) >= 2 && q("ask") < 55) { p.ask = { pay: real, until: now + STAFF.answer }; fresh(s); note(s, { at: now, id, k: "ask", who: p.who, role: doing(p), pay: real }); }
  }
  const mean = team.length ? team.reduce((n, p) => n + moodOf(p), 0) / team.length : 50; room.rep = Math.round(clamp(room.rep + (mean - room.rep) * 0.25 - (late ? 6 : 0), 5, 100));
}
/** How good a team is for the regular customers, from 0 to 1. */
export const qualityOf = (id: LandId, team: Person[]) => Math.min(1, team.reduce((n, p) => n + (p.skill / 5) * 0.6 + (moodOf(p) / 100) * 0.4, 0) / placesOf(id));
/** What payday costs at one of the eight, and what its regular customers bring. */
export function paydayOf(h: House, id: PlainId, week: number, now: number) { const full = h.owe + h.staff.reduce((n, p) => n + wageFor(p, week, now), 0); return { full, wage: h.took ? Math.min(full, Math.floor(h.took * STAFF.cap)) : 0, perk: Math.round(h.took * STAFF.perk * qualityOf(id, h.staff)) }; }
/** Brings every team up to now. It runs before the books are closed, because a month without work changes nothing. */
export function settleStaff(s: S, now: number) {
  const h = s.hr, week = weekOf(now); if (!h.week) h.week = week;
  for (const { id } of lands) {
    for (const p of teamOf(s, id)) if (p.quit && now >= p.quit.at) depart(s, id, p.who, p.quit.at, now, "left");
    const room = h.rooms[id]; if (room) { if (room.ads.some((a) => now > adEnds(a))) room.ads = room.ads.filter((a) => now <= adEnds(a)); if (room.talks.some((t) => now > t.at + 4 * DAY)) room.talks = room.talks.filter((t) => now <= t.at + 4 * DAY); }
  }
  if (week <= h.week) return;
  for (const { id } of lands) { const worked = isPlain(id) ? h.houses[id].took > 0 : s[id as "audio"].use.jobs > 0; if (worked && standing(s, id, now)) turn(s, id, h.week, now); }
  for (const id of plainIds) { const x = h.houses[id]; if (x.took) { const { wage, perk } = paydayOf(x, id, h.week, weekEnd(h.week)); x.bills = [{ week: h.week, in: x.took, wage, perk, due: dueAt(week, STAFF.grace, now) }, ...x.bills].filter((b, i) => i < 8 || b.paid === undefined).slice(0, 30); } x.took = x.owe = 0; }
  h.week = week;
}
/** The staff as it is now, without changing the save. */
export const staffNow = <T extends S>(s: T, now: number): T => { if (weekOf(now) <= s.hr.week && !lands.some(({ id }) => teamOf(s, id).some((p) => p.quit && now >= p.quit.at))) return s; const x = structuredClone({ hr: s.hr, audio: s.audio, interior: s.interior, ac: s.ac, volt: s.volt, repair: s.repair, land: s.land }); settleStaff(x, now); return { ...s, ...x }; };
/** A late payday costs a tenth more, and the regular customers are gone. */
export const payFine = (b: Bill, now: number) => (b.paid === undefined && now > b.due ? Math.ceil(b.wage * 0.1) : b.fine ?? 0);
export const unpaidWages = (s: Pick<State, "hr">) => plainIds.flatMap((id) => s.hr.houses[id].bills.filter((b) => b.paid === undefined).map((b) => ({ id, b })));
/** Everything that waits for an answer in a business: somebody asks for more, somebody gave notice, or somebody applied. */
export const staffCalls = (s: S, id: LandId, now: number) => teamOf(s, id).filter((p) => p.ask || (p.quit && !p.quit.tried)).length + (roomOf(s, id).ads.length ? waiting(s, id, now).length : 0);
export const staffName = (id: LandId): Text => landOf(id).name;

const whole = (n: unknown, top = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= top, big = 2 ** 32, opt = (n: unknown, top?: number) => n === undefined || whole(n, top);
/** The part of a person that is the same in every business. */
export const isPerson = (p: Person) => !!p && whole(p.who, big) && p.who > 0 && whole(p.skill, 5) && p.skill > 0 && whole(p.pay, 1e5) && whole(p.since) && opt(p.mood, 100) && opt(p.talk) && opt(p.up) && opt(p.gift) && (p.ask === undefined || (!!p.ask && whole(p.ask.pay, 1e5) && whole(p.ask.until))) && (p.quit === undefined || (!!p.quit && whole(p.quit.at) && whole(p.quit.why, reasons.length - 1) && (p.quit.tried === undefined || p.quit.tried === true)));
const list = (x: unknown, top: number) => Array.isArray(x) && x.length <= top;
export const isHr = (x: unknown): x is Hr => {
  const h = x as Hr; if (!h || typeof h !== "object" || ![h.seed, h.week, h.seen].every((n) => whole(n)) || typeof h.auto !== "boolean" || !h.rooms || typeof h.rooms !== "object" || !h.houses || typeof h.houses !== "object" || !list(h.log, STAFF.log)) return false;
  const land = (id: unknown): id is LandId => lands.some((l) => l.id === id), role = (id: LandId, q: unknown) => roleBook[id].some((y) => y.id === q);
  return Object.entries(h.rooms).every(([id, q]) => land(id) && !!q && whole(q.rep, 100) && list(q.ads, 8) && q.ads.every((a) => a && role(id, a.role) && whole(a.at) && typeof a.web === "boolean" && (STAFF.rates as readonly number[]).includes(a.rate) && whole(a.pull, 240) && a.pull >= 35) && list(q.talks, 40) && q.talks.every((t) => t && whole(t.who, big) && whole(t.left, STAFF.tries) && whole(t.n, 99) && whole(t.at) && opt(t.last, 1e5) && opt(t.counter, 1e5)))
    && plainIds.every((id) => { const q = h.houses[id]; return !!q && whole(q.took) && whole(q.owe) && list(q.staff, placesOf(id)) && q.staff.every((p) => isPerson(p) && role(id, p.role)) && plain[id].every((y) => q.staff.filter((p) => p.role === y.id).length <= y.most) && new Set(q.staff.map((p) => p.who)).size === q.staff.length && list(q.bills, 30) && q.bills.every((b) => b && [b.week, b.in, b.wage, b.perk, b.due].every((n) => whole(n)) && opt(b.paid) && opt(b.fine)); })
    && h.log.every((e) => e && whole(e.at) && land(e.id) && typeof e.k === "string" && whole(e.who, big) && role(e.id, e.role) && opt(e.pay, 1e5) && opt(e.why, reasons.length - 1));
};
