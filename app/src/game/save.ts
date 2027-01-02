// Backups: the save as a file the player keeps. Plain functions, so the tests can run them.
// A file can come from anywhere, so it is checked field by field before the game opens it.
import { isPlug, isPower } from "./charge.ts";
import { engines } from "./bench.ts";
import { road as prizeRoad } from "./party.ts";
import { trucks } from "./tow.ts";
import { isLease } from "./rent.ts";
import { isBuddy, isDuels } from "./duel.ts";
import { isEarner } from "./till.ts";
import { isSpan, isStart, readLot } from "./auction.ts";
import * as cat from "./catalog.ts";
import { neighbor } from "./hood.ts";
import { cleanPal } from "./share.ts";
import { FREE_PLATE, plateStyle, readPlate } from "./plates.ts";
import { member } from "./kopdar.ts";
import { cup, PRIX } from "./prix.ts";
import { POT, table } from "./pot.ts";
import { page, slotKeys } from "./album.ts";
import { stampSpot, stampPage } from "./passport.ts";
import { celeb } from "./celeb.ts";
import { isCinema } from "./cinema.ts";
import { isQuiz } from "./quiz.ts";
import { isDrift } from "./drift.ts";
import { isOvals } from "./oval.ts";
import { isF1State } from "./f1.ts";
import { isNascar } from "./nascar.ts";
import { isStrips } from "./strip.ts";
import { isDyno } from "./dyno.ts";
import { isSchool } from "./school.ts";
import { isTaxi } from "./taxi.ts";
import { isTravel } from "./travel.ts";
import { isAid } from "./ambulance.ts";
import { isFleet } from "./trucks.ts";
import { isAngkots } from "./angkot.ts";
import { isCarWash } from "./carwash.ts";
import { isBuses } from "./bus.ts";
import { isBag } from "./bag.ts";
import { isTrials } from "./dealership.ts";
import { isPhone } from "./secret.ts";
import { isHrd } from "./hrd.ts";
import { isFair, MOST_OFF } from "./fair.ts";
import { isHit, isInsure, isPolicy } from "./insure.ts";
import { isLand } from "./land.ts";
import { isGifts } from "./gifts.ts";
import { isStats } from "./stats.ts";
import { brand, isSponsors } from "./sponsor.ts";
import { boardOk, sticker } from "./stickers.ts";
import { choices, DREAM, dream, dreamKeys } from "./dream.ts";
import { BIZ, kindOf, plotOf, ranks, rows, type Biz } from "./biz.ts";
import { carSet } from "./sets.ts";
import { tireClass, TIRES } from "./tires.ts";
import { CHAMP, league, seasonOf } from "./champ.ts";
import { isLetter, MAIL } from "./mail.ts";
import { WASH } from "./wash.ts";
import { frame, pictureIds, readPhoto, title } from "./profile.ts";
import { MAX_VIP } from "./vip.ts";
import { checkLivery, isPicture, isPictureId, isPrint, livery, PRINTS } from "./livery.ts";
import { isAudio, isCarAudio } from "./audio.ts";
import { isAc } from "./ac.ts";
import { isRepair } from "./repair.ts";
import { isCarLamps, isVolt } from "./volt.ts";
import { isHr, isPerson } from "./staff.ts";
import { isArisan } from "./arisan.ts";
import { isKiosk } from "./kiosk.ts";
import { isNames } from "./names.ts";
import { isConvoy, isTouring } from "./touring.ts";
import { isSide } from "./sidejob.ts";
import { isCarInterior, isInterior } from "./interior.ts";
import { isTax } from "./tax.ts";
import { isKind, JUNK } from "./junkyard.ts";
import { lofts, spotOf } from "./loft.ts";
import { spinBox } from "./spin.ts";
import { modes, roadOf } from "./story.ts";
import { guest, worker, type Seen } from "./people.ts";
import { TUTORIAL_DONE, upgradeSave, type Place, type State } from "./engine.ts";

const MARK = "garasi-gembul";
export type Backup = { state: State; /** When it was made, or null when the file does not say. */ made: number | null; /** The pictures the player uses as a livery, by id. */ pictures?: Record<string, string> };

export const makeBackup = (state: State, now: number, pictures: Record<string, string> = {}) => JSON.stringify({ game: MARK, made: new Date(now).toISOString(), save: state, ...(Object.keys(pictures).length && { pictures }) });

function need(ok: unknown): asserts ok { if (!ok) throw new Error("not a backup"); }
const count = (x: unknown) => need(Number.isSafeInteger(x) && (x as number) >= 0);
const time = (x: unknown) => need(Number.isFinite(x));
const words = (x: unknown) => need(Array.isArray(x) && x.every((w) => typeof w === "string"));
const record = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const counts = (x: unknown) => { need(record(x)); Object.values(x).forEach(count); };
const place = (p: Place | null) => need(p === null || (Number.isInteger(p.x) && Number.isInteger(p.y) && [0, 90, 180, 270].includes(p.turn)));

const look = (c: Seen) => { cat.carModel(c.model); need(/^#[0-9a-f]{6}$/.test(c.paint)); if (c.rim !== undefined) cat.rim(c.rim); for (const [slot, p] of Object.entries(c.fit ?? {})) if (slot === "livery") checkLivery(p); else if (slot === "plate") readPlate(p); else if (slot === "sponsor") brand(p); else need(cat.part(p).slot === slot); };
/** Throws on anything the game could not have written itself. The lookups in the catalog throw on unknown ids. */
function check(s: State) {
  need(/^[\p{L}\p{N}_]{3,20}$/u.test(s.name)); [s.coins, s.credits, s.xp, s.lot, s.tutorial].forEach(count);
  need(Number.isInteger(s.level) && s.level >= 1 && s.level <= cat.MAX_LEVEL && s.lot < cat.lots.length && s.tutorial <= TUTORIAL_DONE);
  const consigned = s.auction.mine ? [s.auction.mine.car] : [];
  need(s.cars.length > 0); const ids = [...s.cars, ...consigned, ...s.items].map((x) => x.id); words(ids); need(new Set(ids).size === ids.length);
  for (const c of [...s.cars, ...consigned]) {
    look(c); place(c.place); need([...(c.parts ?? []), ...(c.fit?.tires && c.fit.tires !== cat.STANDARD_RIM ? [c.fit.tires] : [])].every((p) => cat.suits(c.model, cat.part(p))));
    (c.rims ?? []).forEach((r) => cat.rim(r)); (c.parts ?? []).forEach((p) => cat.part(p));
    need(c.engine === undefined || (Number.isInteger(c.engine) && c.engine >= 0 && c.engine <= cat.engine.length));
    if (c.tune !== undefined) { need(record(c.tune)); for (const [p, n] of Object.entries(c.tune)) need(cat.isTune(p) && Number.isInteger(n) && n! >= 0 && n! <= cat.TUNE.max); }
    if (c.work !== undefined) { need(record(c.work) && cat.isTune(c.work.part) && c.work.to === (c.tune?.[c.work.part] ?? 0) + 1 && c.work.to <= cat.TUNE.max); [c.work.startedAt, c.work.endsAt].forEach(time); }
    if (c.dirt !== undefined) { count(c.dirt); need(c.dirt <= WASH.max); } if (c.fuel !== undefined) count(c.fuel); if (c.eased !== undefined) { count(c.eased); need(c.eased < 100); } need(record(c.care)); for (const k of cat.care) { const x = c.care[k.id]; need(x); time(x.at); count(x.races); } need(Object.keys(c.care).length === cat.care.length);
    need(c.gems === undefined || c.gems === true); need(c.promo === undefined || (Number.isInteger(c.promo) && c.promo > 0 && c.promo <= MOST_OFF));
    if (c.audio !== undefined) need(isCarAudio(c.audio)); if (c.interior !== undefined) need(isCarInterior(c.interior)); if (c.lamps !== undefined) need(isCarLamps(c.lamps)); if (c.policy !== undefined) need(isPolicy(c.policy)); if (c.hit !== undefined) need(isHit(c.hit));
    if (c.shop !== undefined) { need(c.shop.what === "fuel" || c.shop.what === "care" || c.shop.what === "fix" || c.shop.what === "audio" || c.shop.what === "interior" || c.shop.what === "volt"); need(c.shop.at === undefined || isPlug(c.shop.at)); [c.shop.startedAt, c.shop.endsAt].forEach(time); }
  }
  for (const i of s.items) { cat.item(i.item); need(!cat.yardThings.some((x) => x.id === i.item)); place(i.place); }
  for (const r of s.runs) { cat.job(r.job); words([r.id, r.bay]); [r.startedAt, r.endsAt, r.expiresAt].forEach(time); [r.coins, r.xp].forEach(count); }
  for (const x of s.trips) { cat.delivery(x.delivery); words([x.id, x.car]); [x.startedAt, x.endsAt].forEach(time); [x.coins, x.xp].forEach(count); need((x.delivery === cat.convoy.id) === (x.convoy !== undefined) && (x.convoy === undefined || isConvoy(x.convoy))); need((x.delivery === cat.rental.id) === (x.rent !== undefined) && (x.rent === undefined || isLease(x.rent))); }
  { const x = s.bench; need(record(x) && record(x.best)); [x.seed, x.n, x.done, x.stars, x.jobs].forEach(count); need(x.seed > 0 && x.stars >= x.jobs && x.stars <= x.jobs * 3 && Object.entries(x.best).every(([k, v]) => engines.some((e) => e.id === k) && [1, 2, 3].includes(v as number))); time(x.at); words([x.day]); }
  { const x = s.tow; need(record(x)); [x.seed, x.truck, x.n, x.done, x.stars, x.jobs].forEach(count); need(x.seed > 0 && x.truck <= trucks.length && x.stars >= x.jobs && x.stars <= x.jobs * 3); time(x.at); words([x.day]); }
  [s.rent.stars, s.rent.n].forEach(count); words(s.rent.done);
  [s.lastCollected, s.claimed, s.today.claimed, [s.daily.day, s.wins.day, s.today.day]].forEach(words);
  [s.counts, s.wins.by, s.street, s.today.counts].forEach(counts); count(s.daily.days); count(s.can); if (s.today.level !== undefined) { count(s.today.level); need(s.today.level >= 1); }
  words([s.show.day]); [s.show.level, s.show.place].forEach(count); if (s.show.car) look(s.show.car);
  [s.league.week, s.league.points, ...s.league.claimed].forEach(count); s.league.prizes.forEach((p) => [p.week, p.points, p.place].forEach(count));
  count(s.bet.week); need(record(s.bet.done)); for (const [id, how] of Object.entries(s.bet.done)) { cat.bettor(id); need(how === "won" || how === "lost"); }
  if (s.bet.open) { const o = s.bet.open; cat.bettor(o.rival); words([o.id]); count(o.seed); need(typeof o.again === "boolean" && s.cars.some((c) => c.id === o.car)); }
  words([s.hood.day]); need(record(s.hood.done)); Object.entries(s.hood.done).forEach(([id, list]) => { neighbor(id); words(list); }); counts(s.hood.friends); Object.keys(s.hood.friends).forEach(neighbor);
  need(typeof s.card === "string" && s.pals.length <= cat.PALS); s.pals = s.pals.map(cleanPal); need(new Set(s.pals.map((p) => p.id)).size === s.pals.length);
  words([s.season.key, s.season.gift, s.season.day, ...s.season.claimed]); [s.season.tokens, s.season.today, s.season.old].forEach(count); counts(s.season.counts); { const x = s.season, r = [x, ...(x.late ? [x.late] : [])]; for (const y of r) { count(y.sum); need(Array.isArray(y.road) && y.road.every((n) => prizeRoad.some((p) => p.at === n))); } words([x.show]); need(typeof x.bell === "boolean"); }
  [s.quest.week, s.quest.level, s.quest.left.coins, s.quest.left.credits].forEach(count); need(s.quest.level >= 1); counts(s.quest.counts); words(s.quest.claimed);
  need(record(s.story) && record(s.story.done)); count(s.story.seed); for (const m of modes) { count(s.story.done[m.id]); need(s.story.done[m.id] <= (s.story.seed ? roadOf(s.story.seed, m.id).races.length : 0)); }
  need(record(s.dare)); [s.dare.seed, s.dare.n, s.dare.done].forEach(count); need(s.dare.seed > 0); time(s.dare.at); words([s.dare.day]);
  need(record(s.expo) && Number.isInteger(s.expo.said) && s.expo.said >= -1); if (s.expo.entry) { const x = s.expo.entry; count(x.n); count(x.level); need(x.level >= 1); look(x.car); }
  need(record(s.auction)); words(s.auction.done); words([s.auction.day]); count(s.auction.n); need(s.auction.done.every(readLot));
  if (s.auction.live) { const l = s.auction.live; need(readLot(l.id) && s.auction.done.includes(l.id) && Array.isArray(l.bids) && l.bids.length < 500); time(l.at); l.bids.forEach((b) => { count(b.amount); time(b.at); }); need(l.held === (l.bids.at(-1)?.amount ?? 0) && !ids.includes(`lot-${l.id}`)); }
  if (s.auction.mine) { const m = s.auction.mine; need(isStart(m.start) && isSpan(m.span) && m.car.place === null); [m.seed, m.value].forEach(count); need(m.value > 0); time(m.at); }
  need(record(s.market)); for (const [id, p] of Object.entries(s.market)) { cat.carModel(id); need(record(p) && Number.isInteger(p.by) && Math.abs(p.by) <= 40); count(p.tick); }
  words(s.plates); s.plates.forEach(plateStyle); need(!s.plates.includes(FREE_PLATE) && new Set(s.plates).size === s.plates.length); words(s.liveries); s.liveries.forEach(livery); need(Array.isArray(s.prints) && s.prints.length <= PRINTS && s.prints.every(isPrint) && new Set(s.prints.map((p) => p.id)).size === s.prints.length);
  need(record(s.vip)); count(s.vip.spent); words([s.vip.day]); need(Array.isArray(s.vip.taken) && s.vip.taken.every((l) => Number.isInteger(l) && l >= 1 && l <= MAX_VIP) && new Set(s.vip.taken).size === s.vip.taken.length);
  { const p = s.profile; need(record(p)); words([p.photo, p.face, p.frame, p.title, p.car]); words(p.frames); words(p.seen); count(p.renamed); frame(p.frame); p.frames.forEach(frame); if (p.title) title(p.title); p.seen.forEach(title); need((p.face === "" || isPictureId(p.face)) && !s.prints.some((x) => x.id === p.face)); }
  { const k = s.kopdar; need(record(k) && Number.isInteger(k.said) && k.said >= -1); count(k.fame); counts(k.friends); Object.entries(k.friends).forEach(([id, n]) => { member(id); need(n > 0); }); if (k.entry) { count(k.entry.n); look(k.entry.car); words(k.entry.talked); k.entry.talked.forEach(member); need(k.entry.talked.every((id) => id in k.friends)); } }
  { const p = s.prix; need(record(p)); count(p.week); [p.won, p.cups].forEach((x) => { counts(x); Object.keys(x).forEach(cup); }); need(Object.values(p.won).every((n) => n <= PRIX.races));
    if (p.open) { const o = p.open; words([o.id]); [o.week, o.stage, o.seed, o.power, o.foe, o.top].forEach(count); need(o.stage < PRIX.races && o.power > 0 && o.foe > 0 && o.top > 0 && Array.isArray(o.cars) && o.cars.length === cup(o.cup).cars); o.cars.forEach(look); if (o.crew !== undefined) { words(o.crew); need(o.crew.every((id) => id in s.crew)); } } }
  { const p = s.pot; need(record(p)); count(p.day); count(p.used); need(p.used <= POT.perDay); const o = p.open; if (o) { need(record(o)); table(o.table); count(o.day); count(o.n); need(o.stage === 0 || o.stage === 1); const r = o.run; if (r) { need(record(r)); words([r.id, r.car]); count(r.seed); need(Number.isFinite(r.power) && r.power > 0 && typeof r.again === "boolean"); } else need(r === null); } else need(o === null); }
  { const c = s.champ; need(record(c) && record(c.runs) && record(c.medals)); for (const [id, m] of Object.entries(c.medals)) { league(id); need(Array.isArray(m) && m.length === 3); m.forEach(count); }
    for (const [id, run] of Object.entries(c.runs)) { league(id); need(record(run)); count(run.week); need(Array.isArray(run.rounds) && run.rounds.length > 0 && run.rounds.length <= CHAMP.rounds); const { drivers } = seasonOf(id, run.week); for (const r of run.rounds) { need((r.score === null || Number.isFinite(r.score)) && Number.isFinite(r.sideScore) && drivers.some((d) => d.m.id === r.side)); } } }
  need(record(s.mail) && Array.isArray(s.mail.list) && s.mail.list.length <= MAIL.size && s.mail.list.every(isLetter) && new Set(s.mail.list.map((l) => l.id)).size === s.mail.list.length); count(s.mail.day);
  need(record(s.gacha)); words([s.gacha.last]); count(s.gacha.pulls); words(s.known); s.known.forEach(cat.carModel); words(s.sets); s.sets.forEach(carSet); need(new Set(s.sets).size === s.sets.length); { const x = s.album; need(record(x) && record(x.slots)); words([x.last, ...Object.values(x.slots)]); need(Object.values(x.slots).every(isPictureId) && Object.keys(x.slots).every((k) => slotKeys.includes(k))); words(x.done); x.done.forEach(page); need(new Set(x.done).size === x.done.length); }
  { const x = s.passport; need(record(x)); words(x.been); x.been.forEach(stampSpot); counts(x.stamps); Object.keys(x.stamps).forEach(stampSpot); need(Object.values(x.stamps).every((t) => t > 0)); words(x.done); x.done.forEach(stampPage); need([x.been, x.done].every((l) => new Set(l).size === l.length)); }
  need(isNames(s.names)); need(isKiosk(s.kiosk)); need(isArisan(s.arisan)); need(isTouring(s.touring));
  need(isTrials(s.trials)); need(isInsure(s.insure)); need(isAudio(s.audio) && s.audio.jobs.every((j) => !j.car || s.cars.some((c) => c.id === j.car))); s.audio.jobs.forEach((j) => cat.carModel(j.model)); need(isInterior(s.interior) && s.interior.jobs.every((j) => !j.car || s.cars.some((c) => c.id === j.car))); s.interior.jobs.forEach((j) => cat.carModel(j.model)); need(isAc(s.ac)); need(isVolt(s.volt) && s.volt.jobs.every((j) => !j.car || s.cars.some((c) => c.id === j.car))); s.volt.jobs.forEach((j) => cat.carModel(j.v)); need(isRepair(s.repair)); need(isHr(s.hr) && [s.audio, s.interior, s.ac, s.volt, s.repair].every((w) => w.staff.every(isPerson))); need(isSide(s.side)); need(isTax(s.tax)); need(isPower(s.power)); need(isDuels(s.duel) && Object.keys(s.duel.book).every(isBuddy)); need(isCinema(s.cinema)); need(isQuiz(s.quiz)); need(isDrift(s.drift)); need(isOvals(s.oval)); need(isNascar(s.nascar) && !s.nascar.cars.some((c) => ids.includes(c.id)) && new Set(s.nascar.cars.map((c) => c.id)).size === s.nascar.cars.length); need(isF1State(s.f1) && !s.f1.cars.some((c) => ids.includes(c.id) || s.nascar.cars.some((x) => x.id === c.id)) && new Set(s.f1.cars.map((c) => c.id)).size === s.f1.cars.length); need(isStrips(s.strip)); need(isDyno(s.dyno)); need(isSchool(s.school)); need(isTaxi(s.taxi)); need(isTravel(s.travel)); need(isAid(s.aid)); need(isFleet(s.fleet)); need(isAngkots(s.angkot)); need(isBuses(s.bus)); need(isCarWash(s.carwash)); need(isFair(s.fair)); need(isHrd(s.hrd)); need(isPhone(s.phone)); need(isBag(s.bag)); need(isLand(s.land)); need(isGifts(s.gifts)); need(isStats(s.stats)); need(isSponsors(s.sponsor)); { const worn = s.cars.flatMap((c) => c.fit?.sponsor ?? []); need(new Set(worn).size === worn.length && worn.every((id) => s.sponsor.deals.some((d) => d.brand === id))); }
  { const x = s.stickers; need(record(x)); words(x.own); x.own.forEach(sticker); need(new Set(x.own).size === x.own.length && [x.door, x.box].every((b) => boardOk(b) && b.every((p) => x.own.includes(p.id)))); }
  { const x = s.dream; need(record(x) && record(x.wall)); [x.seed, x.done].forEach(count); need(x.seed > 0 && x.done <= DREAM.perDay); words([x.day]); for (const [id, w] of Object.entries(x.wall)) { dream(id); need(record(w)); [w.stars, w.n].forEach(count); time(w.at); need(w.stars >= 1 && w.stars <= 3 && w.n >= 1); }
    const o = x.open; if (o) { need(record(o) && record(o.dress)); dream(o.id); [o.peeks, o.asked].forEach(count); time(o.until); words(o.hints); need(typeof o.memory === "boolean" && o.peeks <= DREAM.peeks && o.hints.length <= o.asked && o.hints.every((k) => dreamKeys.includes(k)) && Object.keys(o.dress).length === dreamKeys.length && dreamKeys.every((k) => choices(k).some((c) => c.id === o.dress[k]))); } else need(o === null); }
  { const x = s.celeb; need(record(x) && record(x.book)); [x.seed, x.n, x.done, x.level].forEach(count); need(x.seed > 0); time(x.at); words([x.day]); for (const [id, m] of Object.entries(x.book)) { celeb(id); need(record(m)); [m.hearts, m.rides, m.best].forEach(count); time(m.at); look(m.car); need(m.best >= 1 && m.best <= 3 && m.rides >= 1 && m.hearts >= m.rides && m.hearts <= m.rides * 3); } }
  { const x = s.business, list = record(x) && record(x.plots) ? Object.entries(x.plots) as [string, Biz][] : []; need(record(x) && record(x.plots)); count(x.rows); need(x.rows >= 1 && x.rows <= rows.length); need(Array.isArray(x.done) && x.done.every((n) => ranks.some((r) => r.at === n && n)) && new Set(x.done).size === x.done.length); need(new Set(list.map(([, b]) => b.id)).size === list.length);
    for (const [p, b] of list) { const plot = plotOf(p); need(plot && plot.row < x.rows && record(b)); kindOf(b.id); time(b.at); count(b.level); need(b.level <= BIZ.max && (b.level > 0 || b.work)); if (b.work) { need(record(b.work)); time(b.work.endsAt); need(b.work.to === b.level + 1 && b.work.to <= BIZ.max); } } }
  { const x = s.tires; need(record(x)); words([x.day, x.last]); count(x.used); need(x.used <= TIRES.perDay); counts(x.best); Object.keys(x.best).forEach(tireClass); words(x.gold); x.gold.forEach(tireClass); }
  need(record(s.spin)); words([s.spin.last]); if (s.spin.open) { const o = s.spin.open; words([o.id]); need(o.model in spinBox(o.box).cars && !s.cars.some((c) => c.id === o.id)); count(o.turns); }
  need(record(s.till)); for (const [id, at] of Object.entries(s.till)) { need(isEarner(id)); time(at); } counts(s.skill); Object.keys(s.skill).forEach(cat.job); counts(s.crew); need(record(s.pit) && record(s.pit.turns)); words(s.pit.team); need(new Set(s.pit.team).size === s.pit.team.length && s.pit.team.every((id) => id in s.crew)); counts(s.pit.races); Object.keys(s.pit.races).forEach(worker); count(s.pit.turns.fuel); count(s.pit.turns.care); words([s.rode.day, ...s.rode.ids]); s.trips.forEach((x) => x.ride?.forEach(guest)); need(s.runs.every((r) => r.crew === undefined || r.crew in s.crew));
  need(record(s.loft) && record(s.loft.spots) && record(s.loft.room)); count(s.loft.size); need(s.loft.size <= lofts.length && cat.isRoomStyle("floor", s.loft.room.floor) && cat.isRoomStyle("wall", s.loft.room.wall)); { const up = Object.entries(s.loft.spots); need(up.every(([id, x]) => spotOf(s, id) && [0, 90, 180, 270].includes(x.turn)) && new Set(up.map(([, x]) => x.id)).size === up.length); }
  need(record(s.junk)); words([s.junk.day, s.junk.last]); words(s.junk.taken); count(s.junk.n); counts(s.junk.parts); need(Object.keys(s.junk.parts).every(isKind) && Array.isArray(s.junk.cars) && s.junk.cars.length <= JUNK.cars);
  for (const c of s.junk.cars) { words([c.id]); cat.carModel(c.model); counts(c.need); counts(c.got); need(Object.keys(c.need).length > 0 && [...Object.keys(c.need), ...Object.keys(c.got)].every(isKind) && Object.entries(c.got).every(([k, n]) => n <= (c.need[k as keyof typeof c.need] ?? 0)) && Object.values(c.need).every((n) => n > 0) && !ids.includes(c.id)); }
  need(new Set(s.junk.cars.map((c) => c.id)).size === s.junk.cars.length);
  need(record(s.chest)); words([s.chest.last]); time(s.chest.at); words([s.box.day, s.box.last]); need(Number.isInteger(s.trail.season) && s.trail.season >= -1 && s.trail.picks.length <= 30 && s.trail.picks.every((p) => p === 0 || p === 1)); need(record(s.pack)); [s.pack.rope, s.pack.lunch].forEach(count); words(s.pack.bought);
  need(record(s.chains)); Object.values(s.chains).forEach((c) => { count(c.step); count(c.from); });
}

/** Reads the text of a file. Returns null when it is not a backup of this game or is damaged. */
export function readBackup(text: string, now: number): Backup | null {
  try {
    const file = JSON.parse(text) as { game?: unknown; made?: unknown; save?: State; pictures?: unknown };
    need(file.game === MARK && record(file.save) && file.save.version === 1);
    const state = upgradeSave(file.save, now); check(state);
    // A race cannot be picked up halfway on another device.
    state.race = null; state.drift.open = null; state.oval.open = null; state.strip.open = null; if (!readPhoto(state, state.profile.photo)) state.profile.photo = "me";
    const made = typeof file.made === "string" ? Date.parse(file.made) : NaN;
    // Only pictures this garage knows, and only real ones. A missing picture is no reason to refuse the garage.
    const pictures = Object.fromEntries(pictureIds(state).flatMap((id) => { const x = record(file.pictures) ? file.pictures[id] : null; return isPicture(x) ? [[id, x]] : []; }));
    return { state, made: Number.isFinite(made) ? made : null, ...(Object.keys(pictures).length && { pictures }) };
  } catch { return null; }
}
