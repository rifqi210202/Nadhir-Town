import { createHash } from "node:crypto";
import { CAFE } from "./kopdar.ts";
import { DEALER } from "./dealer.ts";
import { HALL } from "./auction.ts";
import * as sec from "./secret.ts";
import * as biz from "./biz.ts";
import * as celeb from "./celeb.ts";
import * as dr from "./dream.ts";
import * as cin from "./cinema.ts";
import * as qz from "./quiz.ts";
import * as df from "./drift.ts";
import * as ov from "./oval.ts";
import * as sr from "./strip.ts";
import * as dy from "./dyno.ts";
import * as sc from "./school.ts";
import * as ds from "./dealership.ts";
import * as bg from "./bag.ts";
import * as bq from "./boothquiz.ts";
import * as fr from "./fair.ts";
import * as hr from "./hrd.ts";
import * as td from "./testdrive.ts";
import { GAS, LEFT, RIGHT } from "./school.ts";
import * as tx from "./taxi.ts";
import * as tv from "./travel.ts";
import * as am from "./ambulance.ts";
import * as tk from "./trucks.ts";
import * as ak from "./angkot.ts";
import * as cw from "./carwash.ts";
import * as bu from "./bus.ts";
import * as busModels from "../../scripts/bus/models.js";
import busSheet from "../components/ui/bus-sheet.json" with { type: "json" };
import { telolets, teloletLength } from "./synth.ts";
import * as ld from "./land.ts";
import * as wk from "./works.ts";
import * as ev from "./ev.ts";
import * as city from "../../scripts/city/plan.js";
import { careFor, chargingAt, DEALER_CHARGE, freePlugs, HOME, homeDealer, NEW_POWER, plugsIn, speeds, stationGems, tokenDigits, tokens, WALLBOX } from "./charge.ts";
import { evNumbers, lookOf } from "../../scripts/cars/ev.js";
import { bodyOf } from "../../scripts/cars/models.js";
import * as du from "./duel.ts";
import * as gf from "./gifts.ts";
import * as ss from "./stats.ts";
import * as sp from "./sponsor.ts";
import * as st from "./stickers.ts";
import { bookPage, coverOf, covers, freshIn, NO_PASSPORT, passportCalls, stampSpot, places as places2, stamped, stampPage, stampPages, starsOf } from "./passport.ts";
import { EXPO, expoCall, expoDay, expoField, expoNow, expoOf, expoPlace, expoThemes, judgeExpo, places } from "./expo.ts";
import { motors, overtones, turns } from "./motors.ts";
import { clock, songAfter, songName } from "./songs.ts";
import { asks, collectors, demand, forGems, heat, history, MARKET, mood, newsOf, offers, pushOf, tickOf } from "./market.ts";
import { dig, finds, JUNK, kinds, partsFor, progress, searches, SLOTS, spareCount, spares, wreckAt, wreckLook, yardNow, yardRoom } from "./junkyard.ts";
import { AUCTION, bidders, bidding, comers, forecast, hallCalls, hallNow, hallRoom, levelFor, liveNow, lotAt, LOTS, lotCar, mineNow, openingBid, readLot, sessionOf, slotsLeft, spans, starts, valueOf, YOU, yours } from "./auction.ts";
import { dealerNow, isDealers, lineup, pairs, showroom, SLOTS as DEALER_SLOTS } from "./dealer.ts";
import { gacha, gachaGroups, pullCar } from "./gacha.ts";
import { spinBox, spinBoxes, spinCar } from "./spin.ts";
import { challenger, challengers, DARE, dareId, dareModes, dareNow, darePrize, dareRace } from "./dare.ts";
import { readdirSync, readFileSync } from "node:fs";
import { drawnRims, EV_STOCK, films, gasTires, lifts, molds, neons, rimSheets, tireSheets } from "../components/ui/car-look.ts";
import { frames, hasFrame, hasTitle, mainCar, myTitles, newTitles, pictureIds, playerNumber, readPhoto, RENAME, renameCost, titles, arts } from "./profile.ts";
import { arrival, bondOf, bonds, cafeCalls, cafeRoom, contacts, dayNumber, entryAt, extraDay, guestsAt, KOPDAR, meetCall, meetNow, meetOn, members, nextMeets, rankOf as fameRank, ranks as fameRanks, topics, weekday } from "./kopdar.ts";
import { due, holds, isLetter, MAIL, mailbox, NO_MAIL, waiting, written, writeChance, type Letter } from "./mail.ts";
import { MAX_VIP, spentOn, VIP, vipGifts, vipLevel, vipNow, vipPay, vips } from "./vip.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { crosswise, medalOf, newStop, nextBolt, NO_TIRES, planOf, press, pressesOf, tireClass, tireClasses, tirePay, TIRES, tiresLeft, treads, type Hand, type Stop, type TireClass } from "./tires.ts";
import { filled, NO_ALBUM, page, pages, pagesReady, pageState, photoIn, photoMoods, photoPlaces, slotKeys, type Shot } from "./album.ts";
import { carSet, carSets, setCount, setsOf, setsReady, setState } from "./sets.ts";
import { refitPrice, specials } from "./bays.ts";
import { blur, seen } from "../../scripts/cars/roll.js";
import { dayTasks, TASKS, tasksOn, weekTasks, type Task } from "./tasks.ts";
import { chooseSky, dayParts, lightOf, partAt, skyChoice } from "./daytime.ts";
import { asksAt, boardAt, fame, fameOf, isLease, quote, RENT, rentals, rentBack, slotsAt as rentSlots, terms, wishes, type Ask } from "./rent.ts";
import * as bench from "./bench.ts";
import * as fo from "./f1.ts";
import * as nc from "./nascar.ts";
import * as sim from "./nascar-sim.ts";
import * as ins from "./insure.ts";
import * as party from "./party.ts";
import { callNow, callOf, cityFor, hooked, judgeTow, minutes, TOW, towCalls, towPay, towRanks, trucks } from "./tow.ts";
import * as cat from "./catalog.ts";
import { dayNumber as potDay, field, NO_POT, POT, potId, potOf, potRace, tables, takerOf, usedOn } from "./pot.ts";
import { CHAMP, champId, champRace, leagues, NO_CHAMP, orderOf, over, placeOf, roundPay, runNow, seasonOf as champSeason, sideOf, tableOf, type Run } from "./champ.ts";
import { cup, cups, judgePrix, needleAt, NO_PRIX, plan, PRIX, prixNow, prixPay, pushFor, rivalAt, teams, trackFor, worthOf, ZONE } from "./prix.ts";
import { sellsFor, auctionValue, pitNow, marketPays, careDue, careOf, carStop, carWorth, carPower, chainState, chestWait, conflicts, dailyMissions, dayOf, draw, drawBonus, GameError, newGame, notOwned, run, salePrice, tank, TUTORIAL_DONE, upgradeSave, waitingGuests, type OwnedCar, type Outcome, type State, quickBonus } from "./engine.ts";
import { opensAt, rankOf, ranks } from "./levels.ts";
import { forLoft, lofts, spotsOf, upstairs } from "./loft.ts";
import { depthSort } from "./iso.ts";
import { BITE, callFor, countAt, course, gearMs, judge, speedAt, startFor, random } from "./race.ts";
import { anyPlate, FREE_PLATE, isPlateText, plates, plateWord, readPlate, regionOf, regions, tidyPlate } from "./plates.ts";
import { canWash, dirtLevel, isWet, WASH, washPay } from "./wash.ts";
import { liveries, livery, LIMITS, ownWord, labelOf, PRINTS, readOwn, type Own } from "./livery.ts";
import { makeBackup, readBackup } from "./save.ts";
import { GOALS, leagueNow, leaguePlace, leagueReady, prizeFor, rivalsAt, weekEnd, weekOf } from "./league.ts";
import { betNow, bettorsIn, carOf } from "./bet.ts";
import { CHORES, choresOn, garageOf, HEARTS, helpedAt, markAt, needHelp, neighbor, neighbors } from "./hood.ts";
import { makeVisit, palGarage, readVisit, type Pal } from "./share.ts";
import { AGAIN, chapters, HALF, insteadOf, LAST, modeOf, PART, modes, racerOf, RACES, roadOf, storyAt, storyNow, type PlaceId } from "./story.ts";
import { dayGift, giftCar, giftCars, monthGift } from "./login.ts";
import { carFacts } from "./car-facts.ts";
import { questNow, questsOn, questsWait, weekly, weeklyPool } from "./quest.ts";
import { collect, EID, SEASON, seasonNow, seasonOn, seasons, seasonsAhead, seasonWaits, TOKENS } from "./season.ts";
import { helpOf, NO_PIT, pitGain, posts } from "./pit.ts";
import { crew, fareOf, gainOf, guests, guestsOn, jobWith, STARS, worker } from "./people.ts";
import { earners, full, isEarner, tillSum, tillWait } from "./till.ts";
import { GOALS as TIMES, levelNames, mastery, masteryGain, MASTERY_MAX, masteryOf, PRIZES } from "./mastery.ts";
import { changes, judgeCar, placeIn, showColors, showOn, themes, total } from "./show.ts";
import { tunes } from "./synth.ts";
import { blocks, CLEAR, crosses, goodsAt, GOODS, greens, isHit, needleAt as swingAt, seasonOf, trailNow, trailOf } from "./trail.ts";
import { CLIMATE, climateNow, climates, climatesAhead, inSeason, seasonPay, type ClimateId } from "./climate.ts";

let n = 0; const id = () => `id${++n}`, T = Date.UTC(2026, 0, 10, 12);
/** All the land in town is bought, unless a test is about that. The postman stays away, unless a test asks for him with a `mail` of its own. */
const game = (patch: Partial<State> = {}): State => ({ ...newGame("tester", id), tutorial: TUTORIAL_DONE, land: ld.lands.map((l, spot) => ({ id: l.id, spot, ready: 0 })), mail: { day: 1e6, list: [] }, insure: { ...ins.newInsure(5), left: 1e6 }, ...patch });
/** Every car full and just serviced, so a test about something else never runs dry. */
const ready = (s: State): State => ({ ...s, cars: s.cars.map(({ fuel: _f, care: _c, shop: _s, ...c }) => c) });
/** What is in the tank of one car. */
/** Filled up, with the wear it has. */
const ready2 = (s: State): State => ({ ...s, cars: s.cars.map(({ fuel: _f, ...c }) => c) });
const gas = (s: State, at = 0) => tank(s.cars[at]).amount;
const refuses = (code: string, f: () => unknown) => assert.throws(f, (e) => e instanceof GameError && e.code === code);
const bay = (s: State) => s.items[0].id;
const rinse = cat.job("rinse"), QUICK = cat.quickPay(rinse.coins);

test("a job costs coins, pays once, and a repeated click changes nothing", () => {
  const s0 = game(), input = { id: "r1", job: "rinse", bay: bay(s0) };
  let s = run(s0, "startJob", input, T).state;
  assert.equal(s.coins, s0.coins - rinse.cost);
  assert.deepEqual(run(s, "startJob", input, T).state, s);
  refuses("not_ready", () => run(s, "collect", { run: "r1" }, T + rinse.ms - 1));
  s = run(s, "collect", { run: "r1" }, T + rinse.ms).state;
  assert.equal(s.coins, s0.coins - rinse.cost + rinse.coins + QUICK); assert.equal(s.xp, rinse.xp);
  assert.deepEqual(run(s, "collect", { run: "r1" }, T + rinse.ms).state, s);
  assert.equal(s0.runs.length, 0, "the original state is never changed");
});
test("spoiled work pays nothing and frees the bay", () => {
  const s0 = game(), s = run(s0, "startJob", { id: "r", job: "rinse", bay: bay(s0) }, T).state, late = s.runs[0].expiresAt;
  const out = run(s, "collect", { run: "r" }, late);
  assert.equal(out.reward, undefined); assert.equal(out.state.coins, s.coins); assert.equal(out.state.runs.length, 0);
});
test("one job per bay, workers are limited, level and money are checked", () => {
  let s = game({ coins: 99999 }); const first = bay(s);
  for (const x of ["b2", "b3"]) s = run(s, "buyItem", { id: x, item: "bay" }, T).state;
  s = run(s, "startJob", { id: "1", job: "oil", bay: first }, T).state;
  refuses("bay_busy", () => run(s, "startJob", { id: "2", job: "oil", bay: first }, T));
  s = run(s, "startJob", { id: "2", job: "oil", bay: s.items.at(-2)!.id }, T).state;
  s.items.at(-1)!.place ??= { x: 0, y: 0, turn: 0 };
  refuses("workers", () => run(s, "startJob", { id: "3", job: "oil", bay: s.items.at(-1)!.id }, T));
  const fresh = game(); refuses("level", () => run(fresh, "startJob", { id: "x", job: "tune", bay: bay(fresh) }, T));
  refuses("coins", () => run(game({ coins: 5 }), "buyItem", { id: "x", item: "cone" }, T));
});
test("rushing costs credits only while the job runs", () => {
  const s0 = game(); let s = run(s0, "startJob", { id: "r", job: "oil", bay: bay(s0) }, T).state;
  s = run(s, "finishNow", { run: "r" }, T + 5).state; assert.equal(s.credits, s0.credits - cat.RUSH_CREDITS);
  assert.equal(run(s, "finishNow", { run: "r" }, T + 6).state.credits, s.credits);
  assert.ok(run(s, "collect", { run: "r" }, T + 6).reward);
});
test("levels pay their reward, also when two come at once", () => {
  const s = game({ xp: cat.xpFor(3) - rinse.xp, runs: [{ id: "r", job: "rinse", bay: "b", startedAt: T, endsAt: T, expiresAt: T + 1, coins: 0, xp: rinse.xp }] });
  const out = run(s, "collect", { run: "r" }, T);
  assert.deepEqual(out.reward?.levels, [2, 3]); assert.equal(out.state.level, 3); assert.equal(out.state.coins, s.coins + cat.levelReward(2).coins + cat.levelReward(3).coins);
});
test("cars: buying charges once, a full lot sends it to storage, the last car stays", () => {
  let s = game({ coins: 99999, level: 5 });
  s = run(s, "buyCar", { id: "c", model: "vw-beetle-1967" }, T).state; assert.equal(run(s, "buyCar", { id: "c", model: "vw-beetle-1967" }, T).state.coins, s.coins);
  for (let i = 0; i < 20; i++) s = run(s, "buyCar", { id: `c${i}`, model: "vw-beetle-1967" }, T).state;
  assert.equal(s.cars.at(-1)!.place, null); assert.equal(conflicts(s).size, 0);
  assert.equal(run(s, "sellCar", { car: "c" }, T).reward?.coins, 450);
  const one = game(); refuses("last_car", () => run(one, "sellCar", { car: one.cars[0].id }, T));
});
test("layout: no overlap, nothing outside, swaps in one save, a busy bay cannot be stored", () => {
  const s = game(), [b, box, tires] = s.items, car = s.cars[0], at = (x: number, y: number) => ({ x, y, turn: 0 as const });
  refuses("layout", () => run(s, "saveLayout", { places: { [car.id]: at(0, 0) } }, T));
  refuses("layout", () => run(s, "saveLayout", { places: { [car.id]: at(8, 5) } }, T));
  refuses("layout", () => run(s, "saveLayout", { places: { [car.id]: at(1.5, 5) } }, T));
  assert.deepEqual(run(s, "saveLayout", { places: { [box.id]: tires.place, [tires.id]: box.place } }, T).state.items[1].place, tires.place);
  const busy = run(s, "startJob", { id: "r", job: "oil", bay: b.id }, T).state;
  refuses("busy", () => run(busy, "saveLayout", { places: { [b.id]: null } }, T)); refuses("busy", () => run(busy, "sellItem", { item: b.id }, T));
});
test("expanding is one step at a time and a repeat is free", () => {
  const s0 = game({ coins: 99999, level: 9 }), s = run(s0, "expand", { to: 1 }, T).state;
  assert.equal(s.coins, 99999 - cat.lots[1].price); assert.equal(run(s, "expand", { to: 1 }, T).state.coins, s.coins); refuses("max", () => run(s, "expand", { to: 3 }, T));
});
const perfectRun = (seed: number, power: number) => {
  const c = course(seed); let t = c.green + 120; const launch = t;
  return { launch, shifts: c.shiftAt.map((at, g) => (t += ((at - 0.15) / 0.85) * gearMs(power, g + 1))) };
};
test("race: a clean run beats every rival it can reach, a false start loses", () => {
  for (const r of cat.rivals) for (let seed = 1; seed < 60; seed++) {
    const power = cat.carModel(r.car).power, v = judge(seed, power, { power, skill: r.skill }, perfectRun(seed, power));
    assert.ok(v.won && v.perfect === 3, `${r.id} ${seed} ${v.score} ${v.rivalScore}`);
  }
  assert.equal(judge(1, 200, { power: 200, skill: 0 }, { launch: course(1).green - 1, shifts: [] }).won, false);
});
test("race crew: every duty does its own small thing, and it is written down", () => {
  const all = Object.fromEntries(crew.map((w) => [w.id, 0])), s0: State = { ...game({ level: 40, coins: 9000 }), tutorial: TUTORIAL_DONE, crew: all }, car = s0.cars[0].id, power = carPower(s0.cars[0]);
  assert.deepEqual(crew.filter((w) => !posts[w.id]), []); assert.equal(Object.keys(posts).length, crew.length);
  refuses("level", () => run({ ...s0, level: 11 }, "pickPit", { team: ["agus", "kevin"] }, T)); refuses("level", () => run(s0, "pickPit", { team: ["agus", "agus"] }, T)); refuses("gone", () => run({ ...s0, crew: {} }, "pickPit", { team: ["agus"] }, T));
  const go = (st: State, team: string[], inputs = perfectRun(7, power), practice = false) => { const open = run(run(ready(st), "pickPit", { team }, T).state, "openRace", { id: "r", car, rival: "sari", practice, seed: 7 }, T); return { open: open.state, end: run(open.state, "finishRace", { id: "r", inputs }, T) }; };
  const plain = go(s0, []); assert.equal(plain.end.pit, undefined); assert.equal(plain.open.race!.crew, undefined);
  // Coins and XP on top, and a race more for everybody who was there.
  const paid = go(s0, ["dewi", "fitri"]).end; assert.deepEqual([paid.reward!.coins, paid.reward!.xp], [Math.round(cat.RACE.coins * 1.05), Math.round(cat.RACE.xp * 1.1)]); assert.equal(paid.state.coins, plain.end.state.coins + paid.pit!.coins); assert.equal(paid.state.xp, plain.end.state.xp + paid.pit!.xp);
  assert.deepEqual(paid.state.pit.races, { dewi: 1, fitri: 1 }); assert.equal(paid.state.counts.pit_raced, 1); assert.deepEqual(paid.state.crew, all, "the stars of the garage are counted apart");
  const lap = go(s0, ["fitri"], undefined, true).end; assert.equal(lap.pit, undefined); assert.deepEqual(lap.state.pit.races, {});
  // Fuel: the sixth race is free, and with three stars the third.
  let s = s0; const burnt = [1, 2, 3, 4, 5, 6, 7].map(() => { const r = go(s, ["rojali"]), used = tank(ready(s).cars[0]).amount - tank(r.open.cars[0]).amount; assert.equal(!!r.end.pit!.free, used === 0); assert.equal(!!r.open.race!.free, used === 0); assert.ok(r.open.cars[0].dirt); s = r.end.state; return used; });
  assert.deepEqual(burnt, [2, 2, 2, 2, 2, 0, 2]); assert.equal(pitGain("rojali", 100), 3); assert.equal(pitGain("harun", 100), 2);
  // Tires and gears: what just missed is good with help, and never the other way round.
  const { biteAt, shiftAt } = course(7), wide = { start: 0.5, shift: 0.5 }; assert.equal(startFor(biteAt + 0.06, biteAt).start, "slip"); assert.equal(startFor(biteAt + 0.06, biteAt, wide).start, "bite"); assert.equal(callFor(shiftAt[0] + 0.04, shiftAt[0]), "Good"); assert.equal(callFor(shiftAt[0] + 0.04, shiftAt[0], wide), "Perfect");
  for (let seed = 1; seed < 40; seed++) for (const off of [-300, -120, 0, 120, 300]) { const p = perfectRun(seed, 200), inputs = { ...p, lift: p.launch + 500 + off, shifts: p.shifts.map((x) => x + off / 3) }, foe = { power: 200, skill: 0.5 }, a = judge(seed, 200, foe, inputs), b = judge(seed, 200, foe, inputs, { start: 0.7, shift: 0.5 }); assert.ok(b.score >= a.score && b.score - a.score <= 145 && b.rivalScore === a.rivalScore, `${seed} ${off}`); }
  assert.equal(helpOf(["agus", "togar"], {}).start, 0.4, "the better of two counts"); assert.equal(helpOf(["agus", "togar"], { agus: 100 }).start, 0.5);
  // A mechanic takes the wear of one hard race in five.
  const strong = { ...s0, cars: [{ ...s0.cars[0], model: "fiat-500-1957" }] }, boss = cat.rivals.find((r) => cat.powerAt(r.car, r.engine) > cat.carModel("fiat-500-1957").power * 1.1)!; let m: State = run(strong, "pickPit", { team: ["harun"] }, T).state;
  const seen = [1, 2, 3, 4, 5].map(() => { const o = run(run(ready(m), "openRace", { id: "h", car, rival: boss.id, practice: false, seed: 7 }, T).state, "finishRace", { id: "h", inputs: { launch: 9000, shifts: [12000, 15000, 18000] } }, T); m = o.state; return [!!o.strain, o.pit!.spared, o.state.cars[0].care?.oil?.races ?? 0]; });
  assert.deepEqual(seen.map((x) => x.slice(0, 2)), [[true, false], [true, false], [true, false], [true, false], [false, true]]); assert.deepEqual(seen.map((x) => x[2]), [1, 1, 1, 1, 0]);
  // At work means not at the race, and old saves have no crew.
  const b = s0.items.find((x) => x.item === "bay")!.id, work = run(s0, "startJob", { id: "j", job: "rinse", bay: b, crew: "agus" }, T).state; assert.deepEqual(pitNow({ ...work, pit: { ...work.pit, team: ["agus", "kevin"] } }, T), ["kevin"]);
  const old = JSON.parse(JSON.stringify(s0)); delete old.pit; assert.deepEqual(upgradeSave(old, T).pit, NO_PIT); assert.ok(readBackup(makeBackup(paid.state, T), T)); assert.equal(readBackup(makeBackup({ ...paid.state, pit: { ...paid.state.pit, team: ["nobody"] } }, T), T)?.state.pit.team.length ?? 0, 0);
});
test("race: pays coins at most ten times a day per rival, results count once", () => {
  let s = game(); const car = s.cars[0].id, power = cat.carModel(s.cars[0].model).power;
  const race = (st: State, id: string, practice = false, now = T) => run(run(ready(st), "openRace", { id, car, rival: "sari", practice, seed: 7 }, now).state, "finishRace", { id, inputs: perfectRun(7, power) }, now);
  assert.equal(race(s, "p", true).reward?.coins, undefined);
  for (let i = 0; i < 10; i++) { const o = race(s, `r${i}`); assert.equal(o.reward?.coins, cat.RACE.coins); s = o.state; }
  const x = race(s, "x"); assert.equal(x.capped, true); assert.deepEqual([x.reward?.coins, x.reward?.xp], [undefined, cat.RACE.xp], "the XP goes on"); assert.ok(race(s, "y", false, T + 86_400_000).reward);
  refuses("race", () => run(s, "finishRace", { id: "r9", inputs: perfectRun(7, power) }, T));
  const open = run(s, "openRace", { id: "bad", car, rival: "sari", practice: false, seed: 7 }, T).state;
  refuses("race", () => run(open, "finishRace", { id: "bad", inputs: { launch: 9999, shifts: [1, 2, 3] } }, T)); refuses("race", () => run(open, "finishRace", { id: "bad", inputs: { launch: 9999, shifts: [] } }, T));
});
test("missions and daily bonus pay once, and a missed day does not reset the count", () => {
  let s = game({ counts: { job_collected: 1 } }); const c = s.coins;
  s = run(s, "claimMission", { mission: "first-pay" }, T).state; assert.equal(s.coins, c + 150); refuses("claimed", () => run(s, "claimMission", { mission: "first-pay" }, T)); refuses("not_ready", () => run(s, "claimMission", { mission: "winner" }, T));
  s = run(s, "claimDaily", {}, T).state; refuses("claimed", () => run(s, "claimDaily", {}, T + 1000));
  s = run(s, "claimDaily", {}, T + 86_400_000).state; assert.equal(s.daily.days, 2);
  assert.equal(run(s, "claimDaily", {}, T + 3 * 86_400_000).state.daily.days, 3); assert.equal(dayOf(T), "2026-01-10");
});
test("the tutorial can be finished from a new game with no spare money", () => {
  let s = { ...newGame("Budi", id), coins: 10, credits: 0 }; const car = s.cars[0].id, b = s.items[0].id;
  s = run(s, "startJob", { id: "r", job: "rinse", bay: b }, T).state; s = run(s, "collect", { run: "r" }, T + cat.TUTORIAL_JOB_MS).state;
  s = run(s, "paint", { car, hex: "#123456", with: "coins" }, T).state; s = run(s, "openRace", { id: "q", car, rival: "sari", practice: true, seed: 3 }, T).state;
  s = run(s, "finishRace", { id: "q", inputs: { launch: 0, shifts: [] } }, T).state; s = run(s, "dress", { look: s.avatar }, T).state; s = run(s, "claimMission", { mission: "first-pay" }, T).state;
  assert.equal(s.tutorial, TUTORIAL_DONE);
});
test("a story opens one step at a time and ends with its bonus", () => {
  const c = cat.chain("start"); let s = game({ coins: 1000, counts: { job_collected: 2, item_bought: 9 } }); refuses("not_ready", () => run(s, "claimChain", { chain: "start", step: 0 }, T));
  s = { ...s, counts: { ...s.counts, job_collected: 3 } }; s = run(s, "claimChain", { chain: "start", step: 0 }, T).state; assert.equal(s.coins, 1000 + c.steps[0].coins);
  refuses("claimed", () => run(s, "claimChain", { chain: "start", step: 0 }, T)); refuses("claimed", () => run(s, "claimChain", { chain: "start", step: 2 }, T)); refuses("not_ready", () => run(s, "claimChain", { chain: "start", step: 1 }, T));
  s = run(s, "decorate", { room: { floor: "redchecker", wall: "brick" } }, T).state; s = run(s, "claimChain", { chain: "start", step: 1 }, T).state;
  assert.equal(chainState(s, c).done, 0, "things bought before the step opened do not count"); s = { ...s, counts: { ...s.counts, item_bought: 11 } }; s = run(s, "claimChain", { chain: "start", step: 2 }, T).state;
  refuses("not_ready", () => run(s, "decorate", { room: { floor: "checker", wall: "tools" } }, T));
  s = { ...s, counts: { ...s.counts, delivery_done: 2 } }; const end = run(s, "claimChain", { chain: "start", step: 3 }, T); assert.equal(end.reward?.credits, c.credits); s = end.state;
  assert.deepEqual(s.styles, ["redchecker", "tools"]); assert.equal(chainState(s, c).step, null); refuses("claimed", () => run(s, "claimChain", { chain: "start", step: 4 }, T));
  assert.equal(run(s, "decorate", { room: { floor: "checker", wall: "tools" } }, T).state.room.wall, "tools"); refuses("level", () => run(game({ counts: { car_painted: 5 } }), "claimChain", { chain: "dream", step: 0 }, T));
});
test("no story can get stuck, and every reward exists", () => {
  // Things a player can run out of have to count from the start of the game.
  const most: Partial<Record<cat.EventName, number>> = { garage_expanded: cat.lots.length - 1, spot_cleared: cat.spots.length, clothes_bought: cat.clothes.filter((c) => c.price).length, style_bought: cat.roomStyles.filter((x) => x.price).length };
  for (const c of cat.chains) for (const x of c.steps) { const cap = most[x.event]; assert.equal(!!x.ever, cap !== undefined, `${c.id}: ${x.title[1]}`); if (cap !== undefined) assert.ok(x.target <= cap); }
  assert.deepEqual(cat.roomStyles.flatMap((x) => ("chain" in x ? [`${x.chain}:${x.id}`] : [])).sort(), cat.chains.flatMap((c) => (c.style ? [`${c.id}:${c.style}`] : [])).sort());
});
test("floors and walls are paid once and swap for free", () => {
  const s0 = game({ coins: 5000, level: 4 }), room = { floor: "planks", wall: "kawung" } as const, price = cat.roomStyle("planks").price + cat.roomStyle("kawung").price;
  let s = run(s0, "decorate", { room }, T).state; assert.equal(s.coins, 5000 - price); assert.equal(s.counts.style_bought, 2); assert.equal(run(s, "decorate", { room }, T).state.coins, s.coins, "a repeated click is free");
  s = run(s, "decorate", { room: cat.DEFAULT_ROOM }, T).state; s = run(s, "decorate", { room }, T).state; assert.equal(s.coins, 5000 - price);
  refuses("level", () => run(s, "decorate", { room: { ...room, floor: "epoxy" } }, T)); refuses("coins", () => run({ ...s, coins: 0 }, "decorate", { room: { ...room, floor: "concrete" } }, T)); refuses("gone", () => run(s, "decorate", { room: { floor: "brick", wall: "brick" } as unknown as cat.RoomLook }, T));
  const { chains: _, room: __, styles: ___, ...old } = game(), up = upgradeSave(structuredClone(old) as State, T); assert.deepEqual([up.chains, up.room, up.styles], [{}, cat.DEFAULT_ROOM, []]);
});
test("every car has all its pictures, and the wheel sheets follow the catalog", () => {
  assert.deepEqual([...rimSheets].sort(), cat.allRims.map((r) => r.id).sort()); assert.deepEqual([...tireSheets].sort(), [EV_STOCK, ...cat.shelf("tires").map((p) => p.id)].sort());
  const files = new Set(readdirSync(new URL("../../public/cars/", import.meta.url))), places = JSON.parse(readFileSync(new URL("../components/ui/car-sheets.json", import.meta.url), "utf8")) as Record<string, Record<string, { size: number[]; at: Record<string, number[][]> }>>, of = (slot: string) => cat.parts.filter((p) => p.slot === slot).map((p) => p.id);
  const parts = ["standard", ...drawnRims, ...gasTires, ...of("body").flatMap((x) => [x, `${x}-paint`]), ...of("lights").filter((x) => !(x in neons)), "glow", "glass"].sort(); for (const x of ["rims", "tires", "net", "flat-wheels", ...Object.keys(molds).map((id) => `rim-${id}`)]) assert.ok(files.delete(`${x}.webp`), x);
  for (const c of cat.allCars) {
    const sheets = places[c.id]; for (const x of ["show", "turn", "skin", "net", ...Object.keys(sheets)]) assert.ok(files.delete(`${c.id}-${x}.webp`), `${c.id}-${x}`); assert.deepEqual(Object.values(sheets).flatMap((s) => Object.keys(s.at)).sort(), parts, c.id);
    for (const [name, { size, at }] of Object.entries(sheets)) { const all = Object.entries(at).flatMap(([part, list]) => { assert.ok(list[0].length === 6 && list.length === (part === "standard" ? 1 : 4), `${c.id} ${part}`); return list.filter((p) => p.length); }); all.forEach(([x, y, w, h, l, t], i) => { assert.ok(x + w <= size[0] && y + h <= size[1] && l + w <= 80 && t + h <= 70, `${c.id}-${name} fits`); for (const [a, b, c2, d] of all.slice(i + 1)) assert.ok(x >= a + c2 || a >= x + w || y >= b + d || b >= y + h, `${c.id}-${name}: no two pictures on one place`); }); }
  }
  const flat = JSON.parse(readFileSync(new URL("../components/ui/car-flat.json", import.meta.url), "utf8")) as string[]; assert.deepEqual([...flat].sort(), cat.allCars.map((c) => c.id).sort(), "run render.mjs flat after a change of the cars"); for (let i = 0; i * 23 < flat.length; i++) assert.ok(files.delete(`flat-${i + 1}.webp`), `flat-${i + 1}`);
  assert.ok(files.delete("ev.webp"), "the electric cars share one sheet, see ev-sheet.mjs"); assert.ok(files.delete("f1.webp"), "the formula cars too"); assert.ok(files.delete("nascar.webp") && files.delete("flat-nascar.webp"), "and so do the stock cars");
  assert.deepEqual([...files], [], "no pictures that nobody uses");
  // Every car has its marks for the pattern, in order, as many as the pattern for all cars has.
  type Marks = Record<string, number[][]>; const nets = JSON.parse(readFileSync(new URL("../components/ui/car-nets.json", import.meta.url), "utf8")) as { any: Marks; cars: Record<string, Marks> }; assert.deepEqual(Object.keys(nets.cars).sort(), cat.allCars.map((c) => c.id).sort());
  for (const [id, m] of Object.entries(nets.cars)) for (const [side, lines] of Object.entries(nets.any)) lines.forEach((line, i) => { const own = m[side][i]; assert.equal(own.length, line.length, `${id} ${side}`); [0, ...own, 1].forEach((v, k, all) => assert.ok(!k || v > all[k - 1], `${id} ${side} in order`)); });
  assert.equal(run(game(), "snap", { id: "photo-0001", shot: { kind: "garage", shape: "square", mood: "day", me: true } }, T).state.counts.photo_taken, 1);
});
test("every 3D window waits for its scene", () => {   // the one-page version loads it with a script tag, so there it always comes later
  const folder = new URL("../components/", import.meta.url), names = [...readFileSync(new URL("../../scripts/preview/car-3d.ts", import.meta.url), "utf8").matchAll(/export const (\w+) = async/g)].map((m) => m[1]); assert.ok(names.length >= 7);
  for (const f of readdirSync(folder, { recursive: true }) as string[]) if (f.endsWith(".tsx")) for (const m of readFileSync(new URL(f, folder), "utf8").matchAll(new RegExp(`(.{6})\\b(${names.join("|")})\\(`, "g"))) assert.ok(m[1] === "await " || m[1].endsWith(" => "), `${f}: ${m[2]}`);   // or it hands the promise on to the next `then`
});
test("a look is bought as a whole, and clothes are paid once", () => {
  const s0 = game({ coins: 2000, level: 3 }), base = s0.avatar, price = cat.cloth("batik").price + cat.cloth("cap").price;
  let s = run(s0, "dress", { look: { ...base, top: "batik", hat: "cap", hair: "long" } }, T).state;
  assert.equal(s.coins, 2000 - price); assert.equal(s.avatar.hair, "long"); assert.deepEqual([...s.wardrobe].sort(), ["batik", "cap"]); assert.equal(s.counts.clothes_bought, 2);
  assert.equal(run(s, "dress", { look: s.avatar }, T).state.coins, s.coins, "a repeated click is free");
  s = run(s, "dress", { look: base }, T).state; s = run(s, "dress", { look: { ...base, top: "batik" } }, T).state; assert.equal(s.coins, 2000 - price, "swapping back is free");
  refuses("level", () => run(s, "dress", { look: { ...base, hat: "crown" } }, T)); refuses("coins", () => run({ ...s, coins: 299 }, "dress", { look: { ...base, top: "stripe" } }, T));
  refuses("gone", () => run(s, "dress", { look: { ...base, hat: "batik" } as unknown as cat.Look }, T)); refuses("gone", () => run(s, "dress", { look: { ...base, skin: "red" } }, T));
  const ids = cat.clothes.map((c) => c.id); assert.equal(new Set(ids).size, ids.length); assert.ok(cat.validLook(cat.DEFAULT_LOOK)); assert.deepEqual(notOwned({ wardrobe: [] }, cat.DEFAULT_LOOK), []);
});
test("saves from before the avatar keep their place in the tutorial", () => {
  const old = (tutorial: number) => { const { avatar: _, wardrobe: __, ...s } = game({ tutorial }); return upgradeSave(structuredClone(s) as State, T); };
  assert.equal(old(5).tutorial, TUTORIAL_DONE); assert.equal(old(4).tutorial, 4); assert.equal(old(2).tutorial, 2); assert.deepEqual(old(5).avatar, cat.DEFAULT_LOOK);
  const now = upgradeSave(game({ tutorial: 5 }), T); assert.equal(now.tutorial, 5, "a new save waiting for the last step is left alone");
  const odd = upgradeSave({ ...game(), avatar: { ...cat.DEFAULT_LOOK, hat: "x" } as unknown as cat.Look, wardrobe: ["cap", "x"] }, T); assert.equal(odd.avatar.hat, "nohat"); assert.deepEqual(odd.wardrobe, ["cap"]);
});
test("rims are paid once per car, swap for free, and are locked by level", () => {
  const s0 = game({ coins: 5000 }), car = s0.cars[0].id, star = cat.rim("star");
  let s = run(s0, "fitRim", { car, rim: "star" }, T).state; assert.equal(s.coins, 5000 - star.price); assert.equal(s.cars[0].rim, "star");
  assert.equal(run(s, "fitRim", { car, rim: "star" }, T).state.coins, s.coins, "a repeated click is free");
  s = run(s, "fitRim", { car, rim: "standard" }, T).state; assert.equal(s.cars[0].rim, undefined);
  s = run(s, "fitRim", { car, rim: "star" }, T).state; assert.equal(s.coins, 5000 - star.price); assert.equal(s.counts.rim_bought, 1);
  refuses("level", () => run(s, "fitRim", { car, rim: "split" }, T)); refuses("coins", () => run({ ...s, coins: 0, level: 9 }, "fitRim", { car, rim: "split" }, T));
});
const HOUR = 3_600_000;
test("engine parts: one level at a time, paid with coins, fitted after hours, more HP, worth more", () => {
  let s = game({ coins: 99999, level: 9 }), now = T; const car = s.cars[0].id, model = s.cars[0].model, base = carPower(s.cars[0]), up = (st: State, part: string, to: number, at = now) => run(st, "tuneUp", { car, part: part as cat.TuneId, to }, at).state;
  refuses("engine_max", () => up(s, "turbo", 2)); refuses("level", () => up({ ...s, level: 5 }, "turbo", 1)); refuses("coins", () => up({ ...s, coins: 0 }, "turbo", 1)); refuses("gone", () => up(s, "wings", 1));
  let paid = 0;
  for (let to = 1; to <= cat.TUNE.max; to++) {
    const before = s, p = carPower(s.cars[0]), ms = cat.TUNE.ms[to - 1]; s = up(s, "exhaust", to); paid += before.coins - s.coins; assert.equal(before.coins - s.coins, cat.tunePrice(model, "exhaust", to));
    assert.equal(s.cars[0].work!.endsAt - now, ms); assert.ok(ms >= HOUR && (to === 1 || ms > cat.TUNE.ms[to - 2]), "at least an hour, and longer every time"); assert.equal(carPower(s.cars[0]), p, "nothing changes before it is done"); assert.deepEqual(up(s, "exhaust", to), s, "a double click pays once"); refuses("tuning", () => up(s, "intake", 1));
    assert.equal(run(s, "tuneDone", {}, now + ms - 1).state.cars[0].tune?.exhaust ?? 0, to - 1); now += ms; s = run(s, "tuneDone", {}, now).state; assert.equal(s.cars[0].tune!.exhaust, to); assert.equal(s.cars[0].work, undefined); assert.ok(carPower(s.cars[0]) > p);
  }
  assert.equal(carPower(s.cars[0]), Math.round(base * 1.1)); assert.equal(paid, cat.tuneTotal(model, "exhaust")); refuses("engine_max", () => up(s, "exhaust", 6)); assert.equal(s.counts.engine_upgraded, 5);
  s.cars.push({ id: "spare", model, paint: "#ffffff", place: null }); assert.equal(run(s, "sellCar", { car }, now).reward?.coins, Math.floor((cat.carModel(model).price + paid) / 2));
});
test("engine parts: gems finish the wait, more of them the longer it still takes", () => {
  const s = game({ coins: 99999, credits: 100, level: 9 }), car = s.cars[0].id; s.cars[0].tune = { turbo: 4 }; const busy = run(s, "tuneUp", { car, part: "turbo", to: 5 }, T).state, rush = (at: number, credits = 100) => run({ ...busy, credits }, "tuneRush", { car }, at).state;
  assert.equal(100 - rush(T).credits, 12 * cat.TUNE.gems); assert.equal(100 - rush(T + 9.5 * HOUR).credits, 3 * cat.TUNE.gems); assert.equal(100 - rush(T + 12 * HOUR - 1).credits, cat.TUNE.gems); assert.equal(rush(T + 12 * HOUR).credits, 100, "nothing to pay once it is done");
  const quick = rush(T); assert.equal(quick.cars[0].tune!.turbo, 5); assert.equal(quick.cars[0].work, undefined); assert.equal(run(quick, "tuneRush", { car }, T).state.credits, quick.credits, "a double click pays once"); refuses("credits", () => rush(T, 12 * cat.TUNE.gems - 1));
  assert.deepEqual(cat.TUNE.ms.map((ms) => cat.tuneRush(ms)), [3, 6, 12, 24, 36]);
});
test("engine parts: for every car, with the old stages as finished parts and not one HP lost", () => {
  for (const m of cat.allCars) {
    for (const p of cat.tunes) { const all = cat.TUNE.ms.map((_, i) => cat.tunePrice(m.id, p.id, i + 1)); assert.ok(all.every((x, i) => x > 0 && (i === 0 || x >= all[i - 1])), `${m.id} ${p.id} ${all}`); assert.equal(all.reduce((a, b) => a + b), cat.tuneTotal(m.id, p.id)); }
    const steps = Array.from({ length: cat.tunes.length * cat.TUNE.max + 1 }, (_, i) => cat.powerAt(m.id, i / cat.TUNE.max)); assert.ok(steps.every((x, i) => i === 0 || x > steps[i - 1]), "every level can be felt"); assert.equal(steps.at(-1), Math.round(m.power * 1.8)); assert.ok(cat.topAt(m.id, 8) <= 400);
    for (let engine = 0; engine <= 5; engine++) { const old = game(); old.cars[0] = { ...old.cars[0], model: m.id, engine }; const power = carPower(old.cars[0]), worth = carWorth(old.cars[0]), now = upgradeSave(structuredClone(old), T); assert.equal(now.cars[0].engine, undefined); assert.equal(carPower(now.cars[0]), power); assert.equal(carWorth(now.cars[0]), worth); assert.equal(cat.tuned(now.cars[0]), engine); }
  }
  // It keeps running while the car is out, the race counts what the car had at the start, and it survives a backup.
  const s = game({ coins: 9999, level: 9 }), car = s.cars[0].id, busy = run(s, "tuneUp", { car, part: "intake", to: 1 }, T).state, race = run(busy, "openRace", { id: "r", car, rival: "sari", practice: false, seed: 7 }, T + HOUR - 5000).state, power = carPower(busy.cars[0]);
  const end = run(race, "finishRace", { id: "r", inputs: perfectRun(7, power) }, T + HOUR + 9000); assert.equal(end.verdict!.perfect, 3); assert.equal(end.state.cars[0].tune!.intake, 1); assert.equal(end.state.cars[0].work, undefined);
  assert.deepEqual(readBackup(makeBackup(busy, T), T)?.state.cars[0].work, busy.cars[0].work); const trip = run(busy, "startDelivery", { id: "t", delivery: cat.deliveries[0].id, car }, T).state; assert.ok(trip.cars[0].work);
  for (const twist of [{ tune: { wings: 1 } }, { tune: { turbo: 6 } }, { tune: { turbo: "5" } }, { work: { part: "turbo", to: 3, startedAt: 0, endsAt: 1 } }, { work: { part: "x", to: 1, startedAt: 0, endsAt: 1 } }]) { const f = JSON.parse(makeBackup(s, T)); Object.assign(f.save.cars[0], twist); assert.equal(readBackup(JSON.stringify(f), T), null, JSON.stringify(twist)); }
});
test("fuel: every car has its own tank, and an empty one stays home until it is filled", () => {
  let s = game({ coins: 1000, credits: 5 }); s.cars.push({ ...s.cars[0], id: "b", place: null }); const car = s.cars[0].id, cap = cat.carModel(cat.STARTER_CAR).tank, open = (st: State, id: string, now = T, practice = false, which = car) => run(st, "openRace", { id, car: which, rival: "sari", practice, seed: 7 }, now).state;
  assert.equal(gas(open(s, "p", T, true)), cap); s = open(s, "a"); assert.equal(gas(s), cap - 2); assert.equal(gas(s, 1), cap, "the other car keeps its fuel"); assert.equal(gas(open(s, "a")), cap - 2, "the same race is charged once");
  for (const id of ["c", "d", "e", "f", "g1", "g2"]) s = open(s, id); assert.equal(gas(s), 0); refuses("fuel", () => open(s, "g")); refuses("fuel", () => open(s, "g", T + 1e9)); assert.equal(carStop(s, s.cars[0], T), "fuel"); open(s, "p", T, true);
  assert.equal(carStop(s, s.cars[1], T), null); assert.equal(gas(open(s, "x", T, false, "b"), 1), cap - 2, "another car can still go");
  // The pump: coins, then a wait, in which this car can do nothing.
  const at = run(s, "refuel", { car, from: "pump" }, T).state, ends = T + cap * cat.FUEL.ms; assert.equal(at.coins, 1000 - cap * cat.FUEL.price); assert.deepEqual(run(at, "refuel", { car, from: "pump" }, T).state, at, "a repeated click pays once");
  assert.equal(carStop(at, at.cars[0], ends - 1), "pump"); refuses("shop", () => open(at, "h", ends - 1)); refuses("shop", () => open(at, "h", ends - 1, true)); refuses("shop", () => run(at, "sellCar", { car }, T)); assert.equal(gas(open(at, "h", ends)), cap - 2);
  const quick = run(at, "rushCar", { car }, T).state; assert.equal(quick.credits, 5 - cat.RUSH_CREDITS); assert.equal(gas(open(quick, "h")), cap - 2); assert.equal(run(quick, "rushCar", { car }, T).state.credits, quick.credits, "a car that is ready costs nothing");
  // With few coins it takes what it can get, and a full tank costs nothing.
  const poor = run({ ...s, coins: 50 }, "refuel", { car, from: "pump" }, T).state; assert.equal(poor.coins, 10); assert.equal(gas(poor), 2); refuses("coins", () => run({ ...s, coins: 19 }, "refuel", { car, from: "pump" }, T)); assert.equal(run(s, "refuel", { car: "b", from: "pump" }, T).state.coins, s.coins);
  // The jerrycan pours at once.
  refuses("fuel", () => run(s, "refuel", { car, from: "can" }, T)); const can = run({ ...s, can: 20 }, "refuel", { car, from: "can" }, T).state; assert.equal(can.can, 20 - cap); assert.equal(gas(can), cap); assert.equal(carStop(can, can.cars[0], T), null);
  s.xp = 95; const up = run({ ...s, race: null, runs: [{ id: "r", job: "rinse", bay: bay(s), startedAt: T, endsAt: T, expiresAt: T + 1, coins: 1, xp: 8 }] }, "collect", { run: "r" }, T).state; assert.equal(up.level, 2); assert.equal(gas(up), cap, "a new level fills every tank"); assert.equal(gas(up, 1), cap);
});
test("every car model has a tank of its own size, and even the smallest makes the longest drive", () => {
  const sizes = cat.allCars.map((c) => c.tank); assert.equal(new Set(sizes).size, cat.allCars.length); assert.ok(sizes.every((n) => Number.isInteger(n)));
  const longest = Math.max(...cat.deliveries.map((d) => d.fuel), ...cat.tours.map((d) => d.fuel), ...[0, 1, 2, 3].flatMap((n) => trailOf(n).steps.flat().map((x) => x.fuel))); assert.ok(Math.min(...sizes) >= longest);
  const fiat = { model: "fiat-500-1957" }, big = { model: "lamborghini-countach-1985" }; assert.ok(tank(fiat).cap < tank(big).cap); assert.equal(tank({ ...fiat, fuel: 1 }).missing, tank(fiat).cap - 1);
});
test("service: due after three months or a few hard races, and until then the car stays home", () => {
  let s = upgradeSave(game({ coins: 2000 }), T); const car = s.cars[0].id, day = 86_400_000, late = T + cat.WEAR.days * day, open = (st: State, now: number, rival = "sari", id = "a") => run(st, "openRace", { id, car, rival, practice: false, seed: 7 }, now).state;
  assert.equal(cat.WEAR.days, 90); assert.equal(careDue(s.cars[0], late - 1).length, 0); assert.equal(careDue(s.cars[0], late).length, cat.care.length); assert.equal(carStop(s, s.cars[0], late), "care");
  refuses("care", () => open(s, late)); refuses("care", () => run({ ...s, level: 2 }, "startDelivery", { id: "t", delivery: "pizza", car }, late)); run(s, "openRace", { id: "p", car, rival: "sari", practice: true, seed: 7 }, late);
  // Paying for it takes a while, and starts the three months again.
  const all = cat.care.map((k) => k.id), sum = (f: (k: cat.Care) => number) => cat.care.reduce((n, k) => n + f(k), 0), done = run(s, "service", { car, parts: all }, late).state, ends = late + sum((k) => k.ms); assert.equal(done.coins, 2000 - sum((k) => k.price)); assert.deepEqual(run(done, "service", { car, parts: all }, late).state, done, "a repeated click pays once");
  refuses("shop", () => open(done, ends - 1)); open(done, ends); assert.equal(careDue(done.cars[0], late + 89 * day).length, 0); refuses("coins", () => run({ ...s, coins: 10 }, "service", { car, parts: ["oil"] }, late)); refuses("gone", () => run(s, "service", { car, parts: [] }, T));
  // A rival far stronger wears the car, win or lose. An easy win, practice and a false start do not.
  const weak = carPower(s.cars[0]), sari = cat.rival("sari"), theirs = cat.powerAt(sari.car, sari.engine), end = (st: State, inputs: Parameters<typeof judge>[3], practice = false, seed = 7) => run(run(st, "openRace", { id: "r", car, rival: "sari", practice, seed }, T).state, "finishRace", { id: "r", inputs }, T);
  const slow = { launch: 9000, shifts: [9001, 9002, 9003] }, good = perfectRun(7, weak), easy = end(s, good), v = easy.verdict!; assert.ok(theirs < weak * cat.WEAR.stronger); assert.equal(!!easy.strain, Math.abs(v.score - v.rivalScore) <= cat.WEAR.close);
  const strong = { ...s, level: 14, cars: [{ ...s.cars[0], model: "fiat-500-1957" }] }, boss = cat.rivals.find((r) => cat.powerAt(r.car, r.engine) > cat.carModel("fiat-500-1957").power * 1.1)!, run1 = (st: State, inputs: typeof slow, practice = false) => run(run(st, "openRace", { id: "r", car, rival: boss.id, practice, seed: 7 }, T).state, "finishRace", { id: "r", inputs }, T);
  const hard = run1(strong, slow); assert.deepEqual(hard.strain, { hard: true, tight: false }); assert.ok(careOf(hard.state.cars[0], T).every((x) => x.races === x.k.races - 1)); assert.equal(run1(strong, slow, true).strain, undefined); assert.equal(run1(strong, { launch: 1, shifts: [] } as never).strain, undefined);
  let worn = strong; for (let i = 0; i < 4; i++) worn = run1(ready2(worn), slow).state; assert.deepEqual(careDue(worn.cars[0], T).map((x) => x.k.id), ["oil"], "the oil goes first"); refuses("care", () => run1(ready2(worn), slow));
  const oil = run(worn, "service", { car, parts: ["oil"] }, T).state; assert.equal(careDue(oil.cars[0], T).length, 0); assert.equal(careOf(oil.cars[0], T)[1].races, 4, "the other parts stay as they were");
  // A finish within 0.2 seconds counts too, whoever is stronger.
  const near = [...Array(400).keys()].map((seed) => judge(seed + 1, weak, { power: theirs, skill: sari.skill }, perfectRun(seed + 1, weak))).findIndex((x) => Math.abs(x.score - x.rivalScore) <= cat.WEAR.close); if (near >= 0) assert.equal(end(s, perfectRun(near + 1, weak), false, near + 1).strain?.tight, true);
});
test("a save from before cars had tanks opens with full, serviced cars and the old fuel in the jerrycan", () => {
  const { can: _, ...rest } = game({ coins: 777, level: 4 }), s = upgradeSave(structuredClone({ ...rest, fuel: { amount: 5, at: T } }) as unknown as State, T);
  assert.equal(gas(s), cat.carModel(cat.STARTER_CAR).tank); assert.equal(s.can, 5); assert.ok(!("fuel" in s)); assert.equal(careDue(s.cars[0], T).length, 0); assert.equal(s.coins, 777); assert.equal(carPower(s.cars[0]), cat.carModel(s.cars[0].model).power);
  const older = upgradeSave(structuredClone(rest) as State, T); assert.equal(older.can, 0); assert.ok(readBackup(makeBackup(run(s, "refuel", { car: s.cars[0].id, from: "can" }, T).state, T), T));
});
test("a delivery takes the car away, costs fuel, pays once and never spoils", () => {
  const s0 = game({ level: 2 }), car = s0.cars[0].id, d = cat.delivery("pizza"), go = { id: "t1", delivery: "pizza", car };
  let s = run(s0, "startDelivery", go, T).state; assert.equal(gas(s), cat.carModel(cat.STARTER_CAR).tank - d.fuel); assert.deepEqual(run(s, "startDelivery", go, T).state, s);
  for (const f of [() => run(s, "startDelivery", { ...go, id: "t2" }, T), () => run(s, "openRace", { id: "q", car, rival: "sari", practice: true, seed: 1 }, T), () => run(s, "tuneUp", { car, part: "intake", to: 1 }, T), () => run({ ...s, cars: [...s.cars, { ...s.cars[0], id: "x", place: null }] }, "sellCar", { car }, T), () => run(s, "saveLayout", { places: { [car]: null } }, T)]) refuses("busy", f);
  refuses("not_ready", () => run(s, "collectDelivery", { trip: "t1" }, T + d.ms - 1));
  const out = run(s, "collectDelivery", { trip: "t1" }, T + d.ms * 500); assert.equal(out.reward?.coins, d.coins); s = out.state;
  assert.equal(s.trips.length, 0); assert.deepEqual(run(s, "collectDelivery", { trip: "t1" }, T + d.ms * 500).state, s);
  refuses("tutorial", () => run({ ...s0, tutorial: 2 }, "startDelivery", go, T)); refuses("level", () => run(s0, "startDelivery", { ...go, delivery: "island" }, T)); refuses("fuel", () => run({ ...s0, cars: s0.cars.map((c) => ({ ...c, fuel: 0 })) }, "startDelivery", go, T));
  const fast = run({ ...s0, cars: [{ ...s0.cars[0], engine: 4 }] }, "startDelivery", go, T).state; assert.equal(fast.trips[0].endsAt - T, d.ms * 0.8, "four engine stages save a fifth of the time");
});
test("street races go in order, pay the prize once, and the last win clears the place", () => {
  const spot = cat.spots[0], ids = spot.racers.map((r) => r.id); let s = game({ cars: [{ ...game().cars[0], id: "c", engine: 5 }] }); const power = carPower(s.cars[0]), credits = s.credits;
  const race = (st: State, rival: string, id: string) => run(run(ready(st), "openRace", { id, car: "c", rival, practice: false, seed: 7 }, T).state, "finishRace", { id, inputs: perfectRun(7, power) }, T);
  refuses("not_ready", () => race(s, ids[1], "early")); refuses("level", () => race(s, cat.spots[1].racers[0].id, "far"));
  spot.racers.forEach((r, k) => { const o = race(s, r.id, `w${k}`); assert.equal(o.reward?.coins, r.prize); assert.equal(o.reward?.credits, k === 2 ? spot.credits : undefined); s = { ...o.state, level: 1 }; });
  assert.equal(s.street.coffee, 3); assert.equal(s.counts.spot_cleared, 1); assert.ok(s.credits >= credits + spot.credits);
  const again = race(s, ids[2], "again"); assert.equal(again.reward?.coins, cat.STREET.rematchCoins); assert.equal(again.state.street.coffee, 3); assert.equal(again.state.counts.spot_cleared, 1);
});
test("a race left halfway does not lock the car", () => {
  const s0 = game({ coins: 99999 }), car = s0.cars[0].id, s = run(s0, "openRace", { id: "left", car, rival: "sari", practice: false, seed: 7 }, T).state;
  const up = run(s, "tuneUp", { car, part: "intake", to: 1 }, T).state; assert.ok(up.cars[0].work); refuses("race", () => run(up, "finishRace", { id: "left", inputs: perfectRun(7, 230) }, T));
});
test("daily missions: five a day, counted for that day only, paid once, with extras at three and five", () => {
  const D = 86_400_000, both = [...cat.dailyPool, ...cat.dailyMore];
  for (let d = 0; d < 400; d++) { const l = cat.missionsOn(dayOf(T + d * D)); assert.equal(new Set(l.map((m) => m.id)).size, 5); assert.equal(l.filter((m) => cat.dailyPool.includes(m)).length, 3); }
  assert.equal(new Set(Array.from({ length: 60 }, (_, d) => cat.missionsOn(dayOf(T + d * D)).map((m) => m.id)).flat()).size, both.length, "each one comes up");
  assert.deepEqual(cat.missionsOn("2026-12-26").slice(0, 3).map((m) => m.id), ["d-street","d-win","d-deliver"], "the first three stay as they were before there were five");
  let s = game(); const day = dayOf(T), list = cat.missionsOn(day), full = (n: number) => Object.fromEntries(list.slice(0, n).map((m) => [m.event, m.target]));
  refuses("not_ready", () => run(s, "claimToday", { mission: list[0].id }, T)); refuses("gone", () => run(s, "claimToday", { mission: both.find((m) => !list.includes(m))!.id }, T));
  s = { ...s, today: { day, counts: full(2), claimed: [] } }; refuses("not_ready", () => run(s, "claimToday", { mission: "three" }, T));
  s = { ...s, today: { day, counts: full(5), claimed: [] } }; const c = s.coins, g = s.credits; for (const m of list) s = run(s, "claimToday", { mission: m.id }, T).state; assert.equal(s.coins, c + list.reduce((a, m) => a + m.coins, 0)); assert.equal(s.counts.daily_done, 5); refuses("claimed", () => run(s, "claimToday", { mission: list[0].id }, T));
  s = run(s, "claimToday", { mission: "three" }, T).state; const b = run(s, "claimToday", { mission: "all" }, T); assert.equal(b.state.credits, g + 1); refuses("claimed", () => run(b.state, "claimToday", { mission: "all" }, T)); assert.equal(b.state.counts.daily_done, 5, "the extras are not missions");
  refuses("not_ready", () => run(b.state, "claimToday", { mission: cat.missionsOn(dayOf(T + D))[0].id }, T + D)); assert.equal(dailyMissions(b.state, T + D).list.every((x) => x.n === 0 && !x.claimed), true);
});
test("weekly missions: up to fifteen a week for your level, paid once, and forgotten rewards are kept", () => {
  const D = 86_400_000, W = 7 * D, week = weekOf(T), seen = new Set<string>();
  for (let w = week; w < week + 200; w++) for (const level of [1, 2, 3, 30]) { const l = questsOn(w, level); assert.equal(new Set(l.map((q) => q.event)).size, l.length); assert.ok(level === 1 ? l.length >= 12 : l.length === TASKS); assert.ok(l.every((q) => q.level <= level) && l[0].event === "daily_done"); l.slice(0, 5).forEach((q) => seen.add(q.id)); }
  assert.equal(seen.size, weeklyPool.length + 1, "each one comes up"); assert.ok(weeklyPool.filter((q) => q.level === 1).length >= 4);
  let s = game({ level: 1, coins: 0, credits: 0 }); const list = questsOn(week, 1).slice(0, 5); refuses("not_ready", () => run(s, "claimWeek", { week, mission: list[1].id }, T)); assert.equal(questsWait(s, T), 0);
  // Progress comes from playing, and only from this week
  const job = run({ ...s, coins: 500 }, "startJob", { id: "r", job: "rinse", bay: bay(s) }, T).state, paid = run(job, "collect", { run: "r" }, T + rinse.ms).state; assert.equal(paid.quest.counts.job_collected, 1); assert.equal(paid.quest.week, week); assert.deepEqual(questNow(paid, T + W).counts, {});
  const counts = (n: number) => Object.fromEntries(list.slice(0, n).map((q) => [q.event, q.target])), at = (n: number, claimed: string[] = []) => ({ ...s, quest: { week, level: 1, counts: counts(n), claimed, left: { coins: 0, credits: 0 } } });
  refuses("not_ready", () => run(at(2), "claimWeek", { week, mission: "three" }, T)); refuses("ended", () => run(at(5), "claimWeek", { week: week - 1, mission: list[0].id }, T)); assert.equal(questsWait(at(5), T), 7);
  const sum = list.reduce((a, q) => a + q.coins, 0) + 4500, half = run(at(5), "claimWeek", { week, mission: "all" }, T).state; assert.deepEqual([half.coins, half.credits], [3000, 3]); refuses("claimed", () => run(half, "claimWeek", { week, mission: "all" }, T));
  s = at(5); for (const m of [...list.map((q) => q.id), "three", "all"]) s = run(s, "claimWeek", { week, mission: m }, T).state; assert.deepEqual([s.coins, s.credits], [sum, 3]); assert.equal(questsWait(s, T), 0); assert.deepEqual(questNow(s, T + W).left, { coins: 0, credits: 0 });
  // A level gained during the week changes neither the missions nor the pay
  assert.deepEqual(weekly({ ...at(1), level: 9 }, T).list.slice(0, 5).map((q) => [q.m.id, q.pay.coins]), list.map((q) => [q.id, q.coins])); assert.ok(weekly({ ...at(1), level: 9 }, T + W).list[0].pay.coins > list[0].coins);
  // Whoever forgets gets it later, once, also after several weeks
  const late = T + 3 * W; refuses("ended", () => run(half, "claimWeek", { week, mission: "three" }, late)); assert.equal(questsWait(half, late), 1); const got = run(half, "claimWeekLeft", {}, late); assert.deepEqual([got.state.coins, got.state.credits], [sum, 3]); refuses("claimed", () => run(got.state, "claimWeekLeft", {}, late)); refuses("claimed", () => run(half, "claimWeekLeft", {}, T));
  assert.deepEqual(readBackup(makeBackup(half, T), T)?.state.quest, half.quest); const old = JSON.parse(JSON.stringify(half)); delete old.quest; assert.equal(upgradeSave(old, T).quest.week, 0);
});

test("parts are paid once per car, one per slot, and count in the sale price", () => {
  const s0 = game({ coins: 5000 }), car = s0.cars[0].id, lip = cat.part("lip"), retro = cat.part("retro"), worth = carWorth(s0.cars[0]);
  let s = run(s0, "fitPart", { car, slot: "body", part: "lip" }, T).state; s = run(s, "fitPart", { car, slot: "lights", part: "retro" }, T).state;
  assert.deepEqual(s.cars[0].fit, { body: "lip", lights: "retro" }); assert.equal(s.coins, 5000 - lip.price - retro.price); assert.equal(s.counts.part_bought, 2);
  assert.equal(run(s, "fitPart", { car, slot: "body", part: "lip" }, T).state.coins, s.coins, "a repeated click is free");
  s = run(s, "fitPart", { car, slot: "body", part: "standard" }, T).state; assert.deepEqual(s.cars[0].fit, { lights: "retro" }); assert.equal(s.cars[0].parts!.length, 2);
  s = run(s, "fitPart", { car, slot: "body", part: "lip" }, T).state; assert.equal(s.coins, 5000 - lip.price - retro.price, "swapping back is free");
  assert.equal(carWorth(s.cars[0]), worth + lip.price + retro.price);
  refuses("level", () => run(s, "fitPart", { car, slot: "body", part: "race" }, T)); refuses("coins", () => run({ ...s, coins: 0, level: 9 }, "fitPart", { car, slot: "body", part: "race" }, T));
  refuses("gone", () => run(s, "fitPart", { car, slot: "tires", part: "lip" }, T));
  const ids = cat.parts.map((p) => p.id); assert.equal(new Set(ids).size, ids.length); const of = (slot: string) => cat.parts.filter((p) => p.slot === slot).map((p) => p.id).sort(); for (const slot of ["body", "lights", "tires"]) assert.equal(of(slot).length, 6);
  assert.deepEqual(of("suspension"), Object.keys(lifts).sort()); assert.deepEqual(of("glass"), Object.keys(films).sort());
  for (const r of [...cat.rivals, ...cat.spots.flatMap((x) => x.racers)]) for (const [slot, id] of Object.entries(r.fit ?? {})) assert.equal(cat.part(id).slot, slot);
});
test("every car can be bought at its own level and has all its pictures", () => {
  assert.equal(new Set(cat.cars.map((m) => m.id)).size, cat.cars.length); assert.deepEqual(cat.cars.map((m) => m.price), cat.cars.map((m) => m.price).sort((a, b) => a - b));
  const sheets = new Set(readdirSync(new URL("../../public/cars/", import.meta.url)));
  const kinds = [...sheets].filter((n) => n.startsWith(`${cat.STARTER_CAR}-`)).map((n) => n.slice(cat.STARTER_CAR.length));
  for (const m of cat.cars) {
    refuses("level", () => run(game({ level: m.level - 1, coins: 99999 }), "buyCar", { id: "n", model: m.id }, T));
    const s = run(game({ level: m.level, coins: m.price }), "buyCar", { id: "n", model: m.id }, T).state; assert.equal(s.coins, 0); assert.ok(s.cars.some((c) => c.model === m.id && c.paint === m.paint));
    for (const k of kinds) assert.ok(sheets.has(m.id + k), m.id + k);
  }
});
test("a backup brings back the whole garage, whatever is going on in it", () => {
  let s = game({ coins: 9000000, credits: 500, level: 100, xp: 400000 }); const car = s.cars[0].id, play = <K extends Parameters<typeof run>[1]>(k: K, i: Parameters<typeof run<K>>[2], at = T) => { s = run(s, k, i, at).state; };
  play("startJob", { id: "r1", job: "rinse", bay: bay(s) }); play("fitRim", { car, rim: cat.rims[0].id }); for (const p of cat.parts) play("fitPart", { car, slot: p.slot, part: p.id }); play("tuneUp", { car, part: "intake", to: 1 });
  for (const m of cat.cars) play("buyCar", { id: `b-${m.id}`, model: m.id }); for (const i of cat.items.filter((x) => !x.gift)) play("buyItem", { id: `i-${i.id}`, item: i.id }); play("expand", { to: 1 });
  play("startDelivery", { id: "t1", delivery: cat.deliveries[0].id, car }); play("decorate", { room: { floor: "planks", wall: "kawung" } }); play("dress", { look: { ...cat.DEFAULT_LOOK, top: "stripe" } }); play("startTour", { id: "t2", tour: "bandung", car: "b-vw-kombi-1965", guests: [guestsOn(dayOf(T))[0].id] }); play("enterShow", { day: dayOf(T), car: "b-mini-cooper-1965" }); play("claimDaily", {}); play("snap", { id: "photo-0001", shot: { kind: "garage", shape: "wide", mood: "dusk", me: true } }); play("openBox", { id: "box1", seed: 1, free: true }); play("hire", { worker: "agus" });
  s = upgradeSave(s, T); s.cars[2].fuel = 1; play("refuel", { car: s.cars[2].id, from: "pump" }); play("service", { car: s.cars[3].id, parts: ["oil", "filter"] });
  const back = readBackup(makeBackup(s, T), T + 5000);
  assert.deepEqual(back, { state: s, made: T }); assert.deepEqual(readBackup(makeBackup(newGame("baru", id), T), T)?.state.name, "baru");
  assert.equal(run(back!.state, "collect", { run: "r1" }, T + rinse.ms).reward?.coins, rinse.coins + vipPay(s.vip, rinse.coins) + QUICK, "a job goes on after restoring");
});
test("a backup drops a race left halfway and fills in what an older save lacks", () => {
  const s0 = game(), s = run(s0, "openRace", { id: "x", car: s0.cars[0].id, rival: cat.rivals[0].id, practice: true, seed: 1 }, T).state, old = JSON.parse(makeBackup(s, T)); assert.ok(old.save.race);
  for (const k of ["can", "trips", "street", "today", "avatar", "chains", "room", "styles", "wardrobe"]) delete old.save[k]; old.made = "?";
  const back = readBackup(JSON.stringify(old), T); assert.ok(back); assert.equal(back.state.race, null); assert.equal(gas(back.state), 14); assert.equal(back.made, null);
});
test("a file that is not a sound backup is refused", () => {
  const good = JSON.parse(makeBackup(game(), T)), bad = (change: (f: any) => void) => { const f = structuredClone(good); change(f); return readBackup(JSON.stringify(f), T); };
  assert.ok(bad(() => {}), "the file itself is fine");
  for (const text of ["", "halo", "null", "[]", "42", "{}", JSON.stringify(good.save), makeBackup(game(), T).slice(0, -9)]) assert.equal(readBackup(text, T), null, text.slice(0, 20));
  const changes: ((f: any) => void)[] = [
    (f) => { f.game = "lain"; }, (f) => { f.save = null; }, (f) => { f.save.version = 2; }, (f) => { f.save.name = "<b>"; }, (f) => { f.save.coins = -1; }, (f) => { f.save.coins = "99"; }, (f) => { f.save.level = 101; }, (f) => { f.save.lot = 9; },
    (f) => { f.save.cars = []; }, (f) => { delete f.save.cars; }, (f) => { f.save.cars[0].model = "x"; }, (f) => { f.save.cars[0].paint = "url(x)"; }, (f) => { f.save.cars[0].place = { x: 1 }; }, (f) => { f.save.cars[0].fit = { glass: cat.parts.find((p) => p.slot === "body")!.id }; }, (f) => { f.save.cars[0].tune = { turbo: 9 }; }, (f) => { f.save.cars.push(f.save.cars[0]); },
    (f) => { f.save.items[0].item = "x"; }, (f) => { f.save.runs = [{}]; }, (f) => { f.save.counts = { race_won: "1" }; }, (f) => { f.save.chains = { start: null }; }, (f) => { f.save.can = "9"; }, (f) => { f.save.cars[0].fuel = -1; }, (f) => { f.save.cars[0].care = { oil: { at: 0 } }; }, (f) => { f.save.cars[0].shop = { what: "x", startedAt: 0, endsAt: 1 }; }, (f) => { f.save.today = {}; }, (f) => { f.save.claimed = [1]; }];
  for (const c of changes) assert.equal(bad(c), null, String(c));
});
test("the mystery box: one free a day, then credits, and a repeated click opens nothing", () => {
  const s0 = game({ credits: 4 }), seedOf = (id: string) => { for (let k = 0; ; k++) if (draw(k).id === id) return k; }, coins = seedOf("c400");
  const one = run(s0, "openBox", { id: "b1", seed: coins, free: true }, T); assert.equal(one.state.coins, s0.coins + 400); assert.equal(one.state.credits, 4); assert.deepEqual(run(one.state, "openBox", { id: "b1", seed: coins, free: true }, T).state, one.state);
  refuses("claimed", () => run(one.state, "openBox", { id: "b2", seed: coins, free: true }, T));
  const two = run(one.state, "openBox", { id: "b2", seed: coins, free: false }, T).state; assert.equal(two.credits, 4 - cat.BOX.credits); refuses("credits", () => run(two, "openBox", { id: "b3", seed: coins, free: false }, T));
  assert.equal(run(two, "openBox", { id: "b3", seed: coins, free: false }, T + 86_400_000).state.credits, two.credits, "a new day is free even when the button said otherwise");
  const fuel = run(s0, "openBox", { id: "f", seed: seedOf("fuel"), free: true }, T).state; assert.equal(fuel.can, s0.can + cat.BOX.fuel, "fuel goes into the jerrycan");
  const item = seedOf("item"), won = run(s0, "openBox", { id: "i1", seed: item, free: true }, T), again = run(won.state, "openBox", { id: "i2", seed: item, free: false }, T);
  assert.equal(won.state.items.length, s0.items.length + 1); assert.ok(won.state.items.at(-1)!.place); assert.equal(conflicts(won.state).size, 0); assert.equal(again.prize?.again, true); assert.equal(again.state.items.length, won.state.items.length); assert.equal(again.state.coins, s0.coins + cat.BOX.again);
  for (const g of cat.items.filter((x) => x.gift)) refuses("gone", () => run(game({ coins: 99999, level: 30 }), "buyItem", { id: "x", item: g.id }, T));
  refuses("tutorial", () => run(game({ tutorial: 0 }), "openBox", { id: "t", seed: 1, free: true }, T));
});
test("the mystery box keeps to the chances it shows", () => {
  assert.equal(cat.prizes.reduce((a, p) => a + p.chance, 0), 100);
  const N = 200_000, seen: Record<string, number> = {}; for (let k = 0; k < N; k++) { const d = draw((k * 2654435761) >>> 0); seen[d.id] = (seen[d.id] ?? 0) + 1; if (d.item) seen[d.item] = (seen[d.item] ?? 0) + 1; }
  for (const p of cat.prizes) assert.ok(Math.abs((seen[p.id] / N) * 100 - p.chance) < 0.5, `${p.id}: ${(seen[p.id] / N) * 100}`);
  for (const g of cat.items.filter((x) => x.gift === "box")) assert.ok(Math.abs((seen[g.id] / N) * 100 - 2) < 0.3, g.id);
});
test("every season has a fair map, and the same one for everybody", () => {
  for (let n = 0; n < 60; n++) {
    const a = trailOf(n); assert.equal(a.steps.length, 30); assert.equal(a.map, cat.trails[n % 3]);
    a.steps.forEach((step, i) => { assert.ok(step.length === 1 || step.length === 2); assert.equal(step.some((x) => x.kind === "boss"), i % 10 === 9); if (i % 10 === 9) assert.equal(step.length, 1); for (const x of step) assert.ok(x.coins || x.credits || x.tank || x.kind === "shop"); });
    assert.ok(a.steps.reduce((sum, step) => sum + Math.max(...step.map((x) => x.fuel)), 0) < 90, "the dearest road fits in the fuel of one day");
  }
  assert.equal(seasonOf(cat.TRAIL.start - 5), 0); assert.equal(seasonOf(cat.TRAIL.start + cat.TRAIL.ms), 1); assert.equal(trailOf(3).endsAt, cat.TRAIL.start + 4 * cat.TRAIL.ms);
  const ids = [...cat.rivals, ...cat.spots.flatMap((x) => x.racers), ...cat.trails.flatMap((x) => x.bosses), ...cat.bettors].map((x) => x.id); assert.equal(new Set(ids).size, ids.length);
});
/** Three presses right in the middle of the green. */
const byHand = (season: number, step: number, pick: number) => greens(season, step, pick).map((g, i) => Math.round((g / 2) * CLEAR.rounds[i].period));
test("every part of every map has a shop and after it an obstacle", () => {
  for (let n = 0; n < 60; n++) {
    const t = trailOf(n), all = t.steps.flat().filter((x) => x.kind === "block"); assert.equal(all.length, 5); assert.equal(new Set(all.map((x) => x.block)).size, 3, "all three kinds of this map");
    for (let part = 0; part < 3; part++) { const own = t.steps.slice(part * 10, part * 10 + 10), shop = own.findIndex((x) => x[0].kind === "shop"), after = own.findIndex((x) => x.length === 1 && x[0].kind === "block"); assert.ok(shop > 0 && after > shop, `${n}/${part}: ${shop} ${after}`); assert.equal(own.filter((x) => x.some((y) => y.kind === "shop")).length, 1);
      assert.ok(own.some((x) => x.length === 2 && x.some((y) => y.kind === "fuel")), "the fuel stop at the fork is still there");
      const goods = goodsAt(n, part * 10 + shop); assert.equal(goods.length, 3); assert.equal(new Set(goods.map((g) => g.id)).size, 3); assert.equal(goods.filter((g) => g.sale).length, 1); assert.equal(goods.some((g) => g.item === t.map.ware), part > 0); for (const g of goods) assert.ok(g.price > 0 && g.price % 10 === 0, String(g.price)); }
    t.steps.forEach((step, i) => step.forEach((x, p) => { if (x.kind !== "block") return; const g = greens(n, i, p); g.forEach((at, r) => { assert.ok(at - CLEAR.rounds[r].wide / 2 >= 0.1 && at + CLEAR.rounds[r].wide / 2 <= 1); assert.ok(isHit(byHand(n, i, p)[r], r, at)); }); }));
  }
  assert.deepEqual([0, 500, 1000, 1500, 2000].map((ms) => swingAt(ms, 2000)), [0, 0.5, 1, 0.5, 0]);
  for (const b of blocks) for (const f of b.fits) assert.equal(cat.part(f).slot, b.slot);
  for (const m of cat.trails) { const w = cat.item(m.ware); assert.equal(w.gift, "trail"); assert.ok(salePrice(w.price) <= Math.round((w.price * GOODS.off) / 10) * 10, "no money from buying and selling"); }
  assert.ok(crosses({ model: "suzuki-jimny-2018" }, "flood")); assert.ok(!crosses({ model: "suzuki-jimny-2018", fit: { suspension: "slam" } }, "flood")); assert.ok(!crosses({ model: "suzuki-jimny-2018" }, "tree")); assert.ok(crosses({ model: "honda-brio-2019", fit: { body: "rack" } }, "tree"));
});
test("obstacles: over, with a rope, by hand or around, and the shop on the way", () => {
  const now = cat.TRAIL.start + 86_400_000, t = trailOf(0), at = t.steps.findIndex((x) => x[0].kind === "block"), shop = t.steps.findIndex((x) => x[0].kind === "shop"), stop = t.steps[at][0], b = blocks.find((x) => x.id === stop.block)!;
  const start = (step: number, over: Partial<State> = {}) => { const s = game({ level: 5, xp: cat.xpFor(5), coins: 5000, trail: { season: 0, picks: Array(step).fill(0) }, ...over }); s.cars[0].fuel = 14; return s; };
  const s = start(at), i = { season: 0, step: at, pick: 0, car: s.cars[0].id }, go = (from: State, more: { how: "car" | "rope" | "hand" | "around"; presses?: number[] }) => run(from, "clearBlock", { ...i, ...more }, now);
  refuses("block", () => go(s, { how: "car" })); refuses("block", () => go(s, { how: "rope" })); refuses("block", () => go(s, { how: "hand" })); refuses("block", () => go(s, { how: "hand", presses: [100, 100] })); refuses("block", () => go(s, { how: "hand", presses: [100, 100, 1.5] })); refuses("block", () => go(s, { how: "hand", presses: [100, 100, NaN] }));
  refuses("ended", () => run(s, "clearBlock", { ...i, season: 1, how: "around" }, now)); refuses("gone", () => run(s, "clearBlock", { ...i, step: at + 1, how: "around" }, now)); refuses("gone", () => run(start(0), "clearBlock", { ...i, step: 0, how: "around" }, now)); refuses("level", () => go({ ...s, level: 1 }, { how: "around" })); refuses("fuel", () => go({ ...s, cars: s.cars.map((c) => ({ ...c, fuel: 2 })) }, { how: "around" }));
  const fit = structuredClone(s); fit.cars[0].fit = { [b.slot]: b.fits[0] }; const over = go(fit, { how: "car" }); assert.equal(over.reward!.coins, stop.coins); assert.equal(gas(over.state), 14 - stop.fuel); assert.equal(over.state.counts.block_cleared, 1);
  const tied = go({ ...s, pack: { rope: 1, lunch: 0, bought: [] } }, { how: "rope" }); assert.equal(tied.reward!.coins, stop.coins); assert.equal(tied.state.pack.rope, 0); assert.deepEqual(go(tied.state, { how: "rope" }).state, tied.state, "a second press uses nothing");
  const good = byHand(0, at, 0), miss = greens(0, at, 0).map((g, n) => { let ms = 60; while (isHit(ms, n, g)) ms++; return ms; }); for (let hits = 0; hits <= 3; hits++) { const out = go(s, { how: "hand", presses: good.map((x, n) => (n < hits ? x : miss[n])) }); assert.equal(out.cleared!.hits, hits); assert.equal(out.reward!.coins, Math.round((stop.coins! * CLEAR.pays[hits]) / 10) * 10); assert.equal(trailNow(out.state, now).at, at + 1); }
  const lunch = { rope: 0, lunch: 2, bought: [] }, wide = go({ ...s, pack: lunch }, { how: "around" }); assert.equal(wide.reward!.coins, undefined); assert.equal(gas(wide.state), 14 - stop.fuel - CLEAR.around); assert.equal(wide.state.pack.lunch, 2, "a stop without coins eats nothing"); assert.equal(wide.state.counts.block_cleared, undefined);
  const fed = go({ ...s, pack: lunch }, { how: "hand", presses: good }); assert.equal(fed.reward!.coins, Math.round(stop.coins! * 1.5)); assert.equal(fed.fed, true); assert.equal(fed.state.pack.lunch, 1);
  // The shop
  let x = start(shop); const goods = goodsAt(0, shop), buy = (from: State, good: "fuel" | "rope" | "lunch" | "item", price = goods.find((g) => g.id === good)!.price) => run(from, "trailBuy", { season: 0, step: shop, good, price, id: `w-${good}` }, now).state;
  refuses("coins", () => buy({ ...x, coins: 0 }, "rope")); refuses("price", () => buy(x, "rope", 1)); refuses("gone", () => buy(x, "item", 1)); refuses("gone", () => run(start(0), "trailBuy", { season: 0, step: shop, good: "rope", price: 1, id: "q" }, now)); refuses("ended", () => run(x, "trailBuy", { season: 1, step: shop, good: "rope", price: 1, id: "q" }, now));
  const first = x; for (const g of goods) { x = buy(x, g.id); assert.deepEqual(buy(x, g.id), x, "each of them once"); } assert.equal(x.coins, first.coins - goods.reduce((a, g) => a + g.price, 0)); assert.equal(x.can, first.can + GOODS.fuel); assert.equal(x.pack.rope, 1); assert.equal(x.pack.lunch, GOODS.lunch); assert.equal(x.counts.trail_shop, 3); assert.ok(readBackup(makeBackup(x, now), now));
  x = run(x, "travel", { season: 0, step: shop, pick: 0, car: x.cars[0].id }, now).state; assert.equal(trailNow(x, now).at, shop + 1); assert.equal(x.pack.lunch, GOODS.lunch); refuses("gone", () => buy(x, "rope"));
  // The piece for the garage: once, and the list of what was bought starts again with a new map
  const late = trailOf(1).steps.findIndex((y, n) => n > 10 && y[0].kind === "shop"), then = cat.TRAIL.start + cat.TRAIL.ms + 5, ware = goodsAt(1, late).find((g) => g.item)!; let y = run({ ...x, trail: { season: 1, picks: Array(late).fill(0) } }, "trailBuy", { season: 1, step: late, good: "item", price: ware.price, id: "w" }, then).state;
  assert.equal(y.items.filter((o) => o.item === ware.item).length, 1); assert.equal(conflicts(y).size, 0); assert.deepEqual(y.pack.bought, [`1-${late}-item`]); assert.equal(y.pack.rope, 1, "ropes stay in the pack"); refuses("claimed", () => run({ ...y, pack: { ...y.pack, bought: [] } }, "trailBuy", { season: 1, step: late, good: "item", price: ware.price, id: "w2" }, then));
  // Saves and backups from before the pack
  const { pack: _, ...old } = structuredClone(x); assert.deepEqual(upgradeSave(old as unknown as State, now).pack, { rope: 0, lunch: 0, bought: [] });
});
test("the map adventure: forks, bosses, the souvenir, and a new season", () => {
  let s = game({ level: 5, xp: cat.xpFor(5) }); const now = cat.TRAIL.start + 86_400_000, car = s.cars[0].id;
  refuses("level", () => run(game({ level: 1 }), "travel", { season: 0, step: 0, pick: 0, car }, now)); refuses("ended", () => run(s, "travel", { season: 1, step: 0, pick: 0, car }, now)); refuses("gone", () => run(s, "travel", { season: 0, step: 1, pick: 0, car }, now)); refuses("gone", () => run(s, "travel", { season: 0, step: 0, pick: 1, car }, now));
  refuses("fuel", () => run({ ...s, cars: s.cars.map((c) => ({ ...c, fuel: 0 })) }, "travel", { season: 0, step: 0, pick: 0, car: s.cars[0].id }, now));
  refuses("ended", () => run(s, "openRace", { id: "z", car, rival: "laras", practice: false, seed: 1 }, now));
  const finish = (won: boolean, at = now) => { const t = trailNow(s, now), stop = t.here![0]; s = run(s, "openRace", { id: `r${t.at}${won}`, car, rival: stop.boss!, practice: false, seed: 5 }, now).state; const before = s, out = run(s, "finishRace", { id: s.race!.id, inputs: won ? perfectRun(5, carPower(s.cars[0])) : { launch: 1, shifts: [] } }, at); s = out.state; return { before, out, stop }; };
  while (trailNow(s, now).here) {
    const t = trailNow(s, now), stop = t.here!.at(-1)!; s = ready(s); s.cars[0].fuel = 14;
    if (stop.kind === "boss") {
      refuses("gone", () => run(s, "travel", { season: 0, step: t.at, pick: 0, car }, now));
      finish(false); assert.equal(trailNow(s, now).at, t.at, "losing keeps you where you are"); const { before, out } = finish(true); assert.equal(trailNow(s, now).at, t.at + 1); assert.equal(out.reward!.credits, t.at === 29 ? cat.TRAIL.gems : undefined); assert.ok(s.coins >= before.coins + stop.coins!);
    } else if (stop.kind === "block") {
      const at = { season: 0, step: t.at, pick: t.here!.length - 1, car: s.cars[0].id }, before = s; refuses("gone", () => run(s, "travel", at, now)); const i = { ...at, how: "hand" as const, presses: byHand(0, t.at, at.pick) }, out = run(s, "clearBlock", i, now); s = out.state; assert.deepEqual(out.cleared, { how: "hand", hits: 3 }); assert.equal(out.reward!.coins, stop.coins); assert.equal(trailNow(s, now).at, t.at + 1); assert.deepEqual(run(s, "clearBlock", i, now).state, s); if (before.level === s.level) assert.equal(gas(s), 14 - stop.fuel);
    } else { const i = { season: 0, step: t.at, pick: t.here!.length - 1, car: s.cars[0].id }, before = s; s = run(s, "travel", i, now).state; assert.ok(s.coins >= before.coins + (stop.coins ?? 0)); if (before.level === s.level) assert.equal(gas(s), 14 - stop.fuel + (stop.tank ?? 0)); assert.deepEqual(run(s, "travel", i, now).state, s); }
  }
  assert.equal(s.trail.picks.length, 30); assert.equal(s.counts.trail_done, 1); assert.equal(s.items.filter((x) => x.item === "surf").length, 1); assert.equal(conflicts(s).size, 0); assert.ok(readBackup(makeBackup(s, now), now));
  refuses("gone", () => run(s, "travel", { season: 0, step: 30, pick: 0, car }, now)); assert.equal(trailNow(s, now + cat.TRAIL.ms).at, 0);
  // The souvenir comes once. After that it is coins. A map that changes during the race still pays the win.
  const three = cat.TRAIL.start + 3 * cat.TRAIL.ms + 5, last = { ...s, race: null, trail: { season: 3, picks: Array(29).fill(0) as number[] } };
  let r = run(last, "openRace", { id: "q", car, rival: "samudra", practice: false, seed: 5 }, three).state; const inputs = perfectRun(5, carPower(r.cars[0])), again = run(r, "finishRace", { id: "q", inputs }, three); assert.equal(again.prize?.again, true); assert.equal(again.reward?.coins, 2500 + cat.TRAIL.again); assert.equal(again.state.items.length, s.items.length);
  const late = run(r, "finishRace", { id: "q", inputs }, three + cat.TRAIL.ms); assert.equal(late.reward?.coins, cat.RACE.coins); assert.equal(trailNow(late.state, three + cat.TRAIL.ms).at, 0);
});
test("the garage grows step by step to 32 x 32, and things may stand anywhere on it", () => {
  let s = game({ level: 30, coins: cat.lots.reduce((a, l) => a + l.price, 0) }); cat.lots.forEach((l, i) => { if (!i) return; assert.ok(l.size > cat.lots[i - 1].size && l.price > cat.lots[i - 1].price && l.level > cat.lots[i - 1].level); s = run(s, "expand", { to: i }, T).state; });
  assert.equal(s.coins, 0); assert.equal(cat.lots[s.lot].size, 32); refuses("max", () => run(s, "expand", { to: cat.lots.length }, T));
  const id = s.cars[0].id; assert.equal(run(s, "saveLayout", { places: { [id]: { x: 28, y: 29, turn: 0 } } }, T).state.cars[0].place!.x, 28); refuses("layout", () => run(s, "saveLayout", { places: { [id]: { x: 31, y: 29, turn: 0 } } }, T));
});
test("the tunes have eight notes in every bar", () => {
  for (const t of Object.values(tunes)) { assert.equal(t.melody.length, t.chords.length * 8); for (const x of t.melody) assert.ok(x === "." || /^[A-G][3-6]$/.test(x), x); }
});
test("gems are rare: every fifth level, one for a full day, and never for coins", () => {
  for (let l = 2; l <= cat.MAX_LEVEL; l++) assert.equal(cat.levelReward(l).credits, l % 5 ? undefined : l > 50 ? 10 : l > 30 ? 5 : 2);
  const m = cat.items.filter((x) => x.gems); assert.ok(m.length >= 4); let s = game({ level: 30, coins: 0, credits: m[0].gems! });
  const t = run(s, "buyItem", { id: "g", item: m[0].id }, T).state; assert.equal(t.credits, 0); assert.equal(t.coins, 0); assert.ok(t.items.at(-1)!.place); refuses("credits", () => run(t, "buyItem", { id: "g2", item: m[0].id }, T)); refuses("level", () => run(game({ level: 1, credits: 99 }), "buyItem", { id: "g3", item: m[0].id }, T));
  for (const x of m) assert.ok(x.price / 2 < x.gems! * cat.GEMS.coins, "buying with gems and selling never beats the swap");
  s = run(s, "swapGems", { have: s.credits }, T).state; assert.equal(s.coins, cat.GEMS.coins); assert.equal(s.credits, m[0].gems! - 1); assert.deepEqual(run(s, "swapGems", { have: m[0].gems! }, T).state, s); refuses("credits", () => run(game({ credits: 0 }), "swapGems", { have: 0 }, T));
});
test("employees: hired once, one job at a time, on top of the regular workers, and better with every star", () => {
  assert.equal(new Set(crew.map((w) => w.id)).size, crew.length); for (const w of crew) assert.ok(cat.validLook(w.look), w.id);
  refuses("level", () => run(game({ level: 1, coins: 9e5 }), "hire", { worker: "agus" }, T)); refuses("coins", () => run(game({ level: 5, coins: 1 }), "hire", { worker: "agus" }, T)); { const g = game(); refuses("gone", () => run(g, "startJob", { id: "a", job: "rinse", bay: bay(g), crew: "agus" }, T)); }
  const bays = [0, 1, 2, 3].map((k) => ({ id: `b${k}`, item: "bay", place: { x: 0, y: k * 3, turn: 0 as const } })); let s = game({ level: 4, xp: 600, coins: 50000, lot: 1, items: bays });
  s = run(s, "hire", { worker: "agus" }, T).state; assert.equal(s.coins, 50000 - worker("agus").price); assert.deepEqual(run(s, "hire", { worker: "agus" }, T).state, s, "paid once"); s = run(s, "hire", { worker: "dewi" }, T).state;
  const start = (id: string, b: string, who?: string) => { s = run(s, "startJob", { id, job: "polish", bay: b, crew: who }, T).state; return s.runs.at(-1)!; }, j = cat.job("polish");
  start("r0", "b0"); start("r1", "b1"); refuses("workers", () => start("r2", "b2")); const fast = start("r2", "b2", "agus"), rich = start("r3", "b3", "dewi");
  assert.equal(fast.endsAt - T, j.ms * 0.9); assert.equal(rich.coins, Math.round(j.coins * 1.1)); refuses("crew", () => run({ ...s, runs: s.runs.filter((r) => r.id !== "r3") }, "startJob", { id: "r9", job: "rinse", bay: "b3", crew: "agus" }, T));
  s = run(s, "collect", { run: "r2" }, T + j.ms).state; assert.equal(s.crew.agus, 1); assert.deepEqual(run(s, "collect", { run: "r2" }, T + j.ms).state, s);
  for (const w of crew) { assert.ok(gainOf(w, STARS[2]) > gainOf(w, 0)); assert.equal(gainOf(w, STARS[0] - 1), gainOf(w, 0)); for (const x of cat.jobs) { const b = jobWith(x, w, 999); assert.ok(b.ms >= x.ms / 2 && b.ms <= x.ms && b.coins >= x.coins && b.xp >= x.xp && b.coins <= x.coins * 1.5); } }
  let c = game({ level: 6, coins: 9000 }); c = run(c, "hire", { worker: "rojali" }, T).state; c = run(c, "startJob", { id: "k", job: "rinse", bay: bay(c), crew: "rojali" }, T).state; assert.equal(run(c, "collect", { run: "k" }, T + 400 * 86_400_000).reward?.coins, rinse.coins, "with Rojali nothing spoils");
  const old = JSON.parse(JSON.stringify(s)); delete old.crew; assert.deepEqual(upgradeSave(old, T).crew, {}); assert.ok(old.runs.every((r: { crew?: string }) => !r.crew));
});
test("a long trip: as many passengers as seats, each once a day, and a tip for the right car", () => {
  assert.equal(new Set(guests.map((g) => g.id)).size, guests.length); for (const g of guests) assert.ok(cat.validLook(g.look), g.id);
  // Everybody can be made happy by some car, and nobody by every car
  const full = cat.cars.flatMap((m) => [{ model: m.id, paint: m.paint }, { model: m.id, paint: "#a63a2b", rim: "star", engine: 3, fit: { body: "lip", lights: "led", glass: "smoke", suspension: "high" } }, { model: m.id, paint: m.paint, fit: { suspension: "low" } }]);
  for (const g of guests) assert.ok(full.some(g.likes) && !full.every(g.likes), g.id);
  for (let d = 0; d < 60; d++) assert.equal(new Set(guestsOn(dayOf(T + d * 86_400_000))).size, 6); assert.notDeepEqual(guestsOn("2026-01-10"), guestsOn("2026-01-11"));
  const here = guestsOn(dayOf(T)).map((g) => g.id), away = guests.find((g) => !here.includes(g.id))!.id, base = game({ level: 8, xp: 2800, coins: 1000 }), car = base.cars[0].id, go = (s: State, list: string[], id = "t", tour = "bandung") => run(s, "startTour", { id, tour, car, guests: list }, T);
  refuses("seats", () => go(base, [])); refuses("gone", () => go(base, [away])); refuses("level", () => go({ ...base, level: 2 }, [here[0]])); refuses("gone", () => run(base, "startDelivery", { id: "x", delivery: "bali", car }, T));
  const small = { ...base, cars: [{ ...base.cars[0], model: "mazda-rx7-1993" }] }; refuses("seats", () => go(small, here.slice(0, 2)));
  let s = go(base, here.slice(0, 3)).state; const t = cat.tour("bandung"), pay = here.slice(0, 3).map((id) => fareOf(t, guests.find((g) => g.id === id)!, base.cars[0])).reduce((a, b) => a + b, 0);
  assert.equal(s.coins, 1000 - t.cost); assert.equal(gas(s), tank({ model: s.cars[0].model }).cap - t.fuel); assert.equal(s.trips[0].coins, pay); assert.deepEqual(go(s, here.slice(0, 3)).state, s, "a repeated click sends nobody twice"); assert.equal(waitingGuests(s, T).length, 3); assert.equal(waitingGuests(s, T + 86_400_000).length, 6);
  refuses("not_ready", () => run(s, "collectDelivery", { trip: "t" }, T + 1000)); const end = run(s, "collectDelivery", { trip: "t" }, T + 5 * 86_400_000); assert.equal(end.reward?.coins, pay); assert.equal(end.state.counts.tour_done, 1); assert.equal(end.state.counts.delivery_done, undefined);
  s = end.state; refuses("gone", () => go(s, [here[0]], "t9")); assert.equal(go(s, [here[4]], "t9").state.trips.length, 1);
});
test("the car show: one car a day, the same judges for everybody, and fair rivals", () => {
  const T2 = T + 86_400_000, s0 = game({ level: 5, xp: 1000 }), car = s0.cars[0].id, day = dayOf(T); refuses("level", () => run(game({ level: 2 }), "enterShow", { day, car }, T)); refuses("ended", () => run(s0, "enterShow", { day, car }, T2));
  const { state: s, reward } = run(s0, "enterShow", { day, car }, T); assert.equal(reward?.coins, cat.SHOW.prizes[s.show.place - 1]); assert.equal(s.counts.show_joined, 1); assert.deepEqual(run(s, "enterShow", { day, car }, T).state, s, "a repeated click enters once"); assert.equal(run(s, "enterShow", { day: dayOf(T2), car }, T2).state.counts.show_joined, 2);
  s.cars[0].paint = "#000000"; assert.notEqual(s.show.car!.paint, "#000000", "the judges remember the car as it was"); assert.equal(placeIn(20, [20, 21, 3]), 2);
  let best = 0, plain = 0; const seen = new Set<string>(), days = 200;
  for (let d = 0; d < days; d++) for (const level of [3, 30]) {
    const show = showOn(dayOf(T + d * 86_400_000), level); seen.add(show.theme.id); assert.equal(new Set(show.rivals.map((r) => r.name)).size, 5);
    for (const r of show.rivals) { cat.carModel(r.car.model); assert.match(r.car.paint, /^#[0-9a-f]{6}$/); assert.deepEqual(r.points, judgeCar(r.car, show.theme, show.color.hex)); for (const p of r.points) assert.ok(p >= 0 && p <= 10); if (r.car.rim) cat.rim(r.car.rim); for (const [k, p] of Object.entries(r.car.fit ?? {})) assert.equal(cat.part(p!).slot, k); }
    const top = Math.max(...show.rivals.map((r) => total(r.points))); assert.ok(top < 30, "a perfect car always wins"); if (level === 3) { best += top; if (placeIn(15, show.rivals.map((r) => total(r.points))) <= 3) plain++; }
  }
  assert.equal(seen.size, themes.length); assert.ok(best / days > 15 && best / days < 26, `the best rival of a beginner gets ${best / days}`); assert.ok(plain > days / 4, "a simple car can reach the podium"); assert.equal(changes({ model: "toyota-ae86", paint: "#000000", rim: "star", fit: { body: "lip" } }), 2);
  // Every theme can be met by a car somebody at level 3 can own
  const early = cat.cars.filter((m) => m.level <= 4).flatMap((m) => [{}, { suspension: "low" }, { suspension: "high" }, { lights: "led" }].map((fit) => ({ model: m.id, paint: showColors[0].hex, fit }))); for (const x of themes) assert.ok(early.some(x.fits), x.id);
});
test("the weekly league: points for what you do, goals once a week, and a prize that waits", () => {
  const w = weekOf(T), end = weekEnd(w); assert.equal(new Date(end).getUTCDay(), 1); assert.equal(new Date(end).getUTCHours(), 0); assert.equal(weekOf(end), w + 1); assert.equal(weekOf(end - 1), w);
  for (const week of [w, w + 1, w + 7]) { let before = rivalsAt(week, weekEnd(week - 1)); assert.ok(before.every((x) => x.points === 0)); assert.equal(new Set(before.map((x) => x.racer.id)).size, 11);
    for (let h = 1; h <= 168; h++) { const at = rivalsAt(week, weekEnd(week - 1) + h * 3_600_000); for (const x of at) assert.ok(x.points >= before.find((y) => y.racer.id === x.racer.id)!.points, "nobody loses points"); before = at; }
    assert.ok(before[0].points > 500 && before[0].points < 800 && before[10].points > 30 && before[10].points < 60); }
  let s = game({ coins: 500 }); s = run(s, "startJob", { id: "r", job: "rinse", bay: bay(s) }, T).state; s = run(s, "collect", { run: "r" }, T + rinse.ms).state; assert.deepEqual([s.league.week, s.league.points], [w, 2]); assert.equal(leagueReady(s, T), 0);
  refuses("not_ready", () => run(s, "claimGoal", { week: w, at: 30 }, T)); s = { ...s, league: { ...s.league, points: 120 } }; assert.equal(leagueReady(s, T), 2); const c = s.coins; s = run(s, "claimGoal", { week: w, at: 30 }, T).state; assert.equal(s.coins, c + GOALS[0].coins); refuses("claimed", () => run(s, "claimGoal", { week: w, at: 30 }, T)); refuses("ended", () => run(s, "claimGoal", { week: w, at: 100 }, end));
  const next = leagueNow(s, end + 5), place = leaguePlace(120, rivalsAt(w, end)); assert.deepEqual(next, { week: w + 1, points: 0, claimed: [], prizes: [{ week: w, points: 120, place }] }); assert.equal(leagueNow(s, T), s.league);
  const late = end + 30 * 86_400_000, paid = run(s, "claimLeague", { week: w }, late); assert.equal(paid.reward?.coins, prizeFor(place).coins); refuses("claimed", () => run(paid.state, "claimLeague", { week: w }, late)); assert.equal(paid.state.league.week, weekOf(late));
  assert.deepEqual(leagueNow(game(), late).prizes, [], "no prize for doing nothing"); assert.equal(leaguePlace(99999, rivalsAt(w, end)), 1); for (let p = 2; p <= 12; p++) assert.ok(prizeFor(p).coins <= prizeFor(p - 1).coins);
});
test("races for cars: fair stakes, one race each, and exactly one car changes hands", () => {
  const w = weekOf(T), three = bettorsIn(w), foe = three[0], worth = (b: cat.Bettor) => carWorth({ id: "", place: null, ...carOf(b) });
  for (const b of cat.bettors) { cat.carModel(b.car); for (const [slot, p] of Object.entries(b.fit ?? {})) assert.equal(cat.part(p).slot, slot); } for (const tier of [1, 2, 3]) assert.equal(cat.bettors.filter((b) => b.tier === tier).length, 4);
  assert.ok(Math.max(...cat.bettors.filter((b) => b.tier === 1).map(worth)) <= cat.carModel(cat.STARTER_CAR).price, "the first car is enough for a cheap one"); assert.equal(new Set(Array.from({ length: 30 }, (_, k) => bettorsIn(w + k).map((b) => b.id)).flat()).size, 12, "everybody comes by");
  const base = game({ level: 6, xp: 1500 }); base.cars = [{ ...base.cars[0], id: "a" }, { ...base.cars[0], id: "b", model: "vw-beetle-1967", place: null }]; const power = carPower(base.cars[0]);
  const bet = (s: State, car = "a", rival = foe.id, id = "x", now = T) => run(s, "openBet", { id, car, rival, seed: 7 }, now).state, slow = { ...perfectRun(7, power), launch: course(7).green + 900 }; slow.shifts = slow.shifts.map((t) => t + 3000);
  refuses("level", () => bet({ ...base, level: 4 })); refuses("worth", () => bet(base, "b")); refuses("last_car", () => bet({ ...base, cars: [base.cars[0]] })); refuses("ended", () => bet(base, "a", cat.bettors.find((b) => !three.includes(b))!.id)); refuses("gone", () => run(base, "openRace", { id: "q", car: "a", rival: foe.id, practice: false, seed: 1 }, T));
  assert.ok(run(base, "openRace", { id: "q", car: "a", rival: foe.id, practice: true, seed: 1 }, T).race, "practice is free");
  const open = bet(base); assert.equal(gas(open), tank({ model: open.cars[0].model }).cap - 2); assert.deepEqual(bet(open), open, "a repeated click bets once"); for (const f of [() => bet(open, "a", foe.id, "y"), () => run(open, "sellCar", { car: "a" }, T)]) assert.throws(f, GameError);
  refuses("last_car", () => run(open, "sellCar", { car: "b" }, T)); refuses("bet", () => run(open, "tuneUp", { car: "a", part: "intake", to: 1 }, T)); refuses("bet", () => run(open, "startDelivery", { id: "d", delivery: "pizza", car: "a" }, T));
  const won = run(open, "finishRace", { id: "x", inputs: perfectRun(7, power) }, T); assert.equal(won.bet?.won, true); assert.equal(won.state.cars.length, 3); assert.equal(carWorth(won.state.cars[2]), worth(foe)); assert.equal(won.state.counts.bet_won, 1); assert.equal(won.state.bet.done[foe.id], "won"); assert.equal(conflicts(won.state).size, 0);
  refuses("race", () => run(won.state, "finishRace", { id: "x", inputs: perfectRun(7, power) }, T)); refuses("claimed", () => bet(won.state, "a", foe.id, "z")); assert.deepEqual(betNow(won.state, weekEnd(w)).done, {});
  const lost = run(open, "finishRace", { id: "x", inputs: slow }, T); assert.equal(lost.bet?.won, false); assert.deepEqual(lost.state.cars.map((c) => c.id), ["b"]); assert.equal(lost.state.coins, open.coins); assert.deepEqual([lost.reward?.coins, lost.reward?.xp], [undefined, cat.lossXp(cat.BET.xp)]);
  assert.equal(run(open, "finishRace", { id: "x", inputs: { launch: 1, shifts: [] } }, T).state.cars.length, 1, "a false start loses the car");
  // Cut off: the bet survives a reload, a backup and other races. One rerun, then it is lost.
  const back = readBackup(makeBackup(open, T), T)!.state; assert.equal(back.race, null); assert.deepEqual(back.bet, open.bet); const again = run(back, "resumeBet", { id: "x" }, T); assert.equal(again.race?.seed, 7); assert.equal(gas(again.state), tank({ model: open.cars[0].model }).cap - 2, "the rerun costs no fuel"); refuses("claimed", () => run(again.state, "resumeBet", { id: "x" }, T));
  assert.equal(run(again.state, "finishRace", { id: "x", inputs: perfectRun(7, power) }, T).state.cars.length, 3); const gone = run(again.state, "forfeitBet", { id: "x" }, T); assert.deepEqual(gone.state.cars.map((c) => c.id), ["b"]); refuses("gone", () => run(gone.state, "forfeitBet", { id: "x" }, T));
  const later = run(back, "forfeitBet", { id: "x" }, weekEnd(w) + 9 * 86_400_000).state; assert.equal(later.bet.open, null); assert.equal(later.cars.length, 1);
  // A careful player can beat everybody, whatever the seed, with a car as strong as theirs
  for (const b of cat.bettors) for (let seed = 1; seed < 60; seed++) { const p = cat.powerAt(b.car, b.engine); assert.ok(judge(seed, p, { power: p, skill: b.skill }, perfectRun(seed, p)).won, b.id); }
  const old = JSON.parse(JSON.stringify(base)); delete old.bet; assert.deepEqual(upgradeSave(old, T).bet, { week: 0, done: {}, open: null });
});
test("neighbors: tidy garages, three chores a day each, and hearts for days of help", () => {
  const DAY = 86_400_000, day = (k: number) => new Date(T + k * DAY).toISOString().slice(0, 10), seen = new Set<string>();
  for (const n of neighbors) { const g = garageOf(n); assert.equal(conflicts(g).size, 0, n.name); assert.ok(cat.validLook(n.look), n.name); assert.ok(cat.isRoomStyle("floor", g.room.floor) && cat.isRoomStyle("wall", g.room.wall)); for (const c of g.cars) for (const [slot, p] of Object.entries(c.fit ?? {})) assert.equal(cat.part(p).slot, slot);
    for (let k = 0; k < 400; k++) { const list = choresOn(n, day(k)); assert.equal(new Set(list.map((c) => c.id)).size, CHORES); assert.deepEqual(list, choresOn(n, day(k)));
      const at = list.map((c) => markAt(g, c)), far = cat.lots[n.lot].size * 9; assert.ok(at.every((a, i) => at.every((b, j) => i === j || Math.abs(a.x - b.x) >= far || Math.abs(a.y - b.y) >= far)), "the buttons do not cover each other");
      for (const c of list) { seen.add(c.id); if (c.thing) assert.ok([...g.cars, ...g.items].some((x) => x.id === c.thing)); else assert.equal(conflicts({ ...g, items: [...g.items, { id: "mess", item: "cone", place: { ...c.spot!, turn: 0 } }] }).size, 0, "a mess lies on a free tile"); } } }
  assert.equal(seen.size, 6); assert.ok(neighbors.every((n, i) => !i || (n.level > neighbors[i - 1].level && n.tip > neighbors[i - 1].tip)));
  const n = neighbors[0], base = game(), all = (s: State, k: number) => choresOn(n, day(k)).reduce((o, c) => run(o.state, "help", { neighbor: n.id, chore: c.id }, T + k * DAY), { state: s } as ReturnType<typeof run>), first = choresOn(n, day(0))[0].id;
  refuses("level", () => run(base, "help", { neighbor: "wayan", chore: first }, T)); refuses("gone", () => run(base, "help", { neighbor: "nobody", chore: first }, T)); refuses("gone", () => run(base, "help", { neighbor: n.id, chore: "dance" }, T)); refuses("tutorial", () => run({ ...base, tutorial: 0 }, "help", { neighbor: n.id, chore: first }, T));
  assert.equal(needHelp(base, day(0)).length, 1); const one = run(base, "help", { neighbor: n.id, chore: first }, T); assert.equal(one.reward?.coins, n.tip); assert.equal(one.heart, undefined); assert.equal(one.state.counts.neighbor_helped, undefined); refuses("claimed", () => run(one.state, "help", { neighbor: n.id, chore: first }, T));
  const full = all(base, 0); assert.equal(full.heart, 1); assert.equal(full.reward?.coins, n.tip + HEARTS[0].coins); assert.equal(full.state.coins, base.coins + 3 * n.tip + HEARTS[0].coins); assert.equal(full.state.counts.neighbor_helped, 1); assert.equal(needHelp(full.state, day(0)).length, 0); assert.equal(needHelp(full.state, day(1)).length, 1); assert.deepEqual(helpedAt(full.state, n.id, day(1)), []);
  // Thirty days bring five hearts and one gem, whatever days are skipped
  let s = full.state; const hearts = [1]; for (let k = 1; k < 30; k++) { const o = all({ ...s, level: 1, xp: 0 }, k * 2); if (o.heart) hearts.push(o.heart); s = o.state; } assert.deepEqual(hearts, [1, 2, 3, 4, 5]); assert.equal(s.hood.friends[n.id], 30); assert.equal(s.credits, base.credits + 1); assert.equal(all(s, 99).heart, undefined);
  assert.deepEqual(readBackup(makeBackup(s, T), T)?.state.hood, s.hood); const old = JSON.parse(JSON.stringify(base)); delete old.hood; assert.deepEqual(upgradeSave(old, T).hood, { day: "", done: {}, friends: {} }); const odd = JSON.parse(makeBackup(s, T)); odd.save.hood.friends.nobody = 1; assert.equal(readBackup(JSON.stringify(odd), T), null);
});
test("racing a friend: the neighbors and the people from the meets, two kinds, coins once a day, and they practice", () => {
  const all = du.buddies(), base = game(); assert.equal(new Set(all.map((b) => b.id)).size, neighbors.length + members.length + sec.secrets.length); for (const b of all) { assert.ok(/^[\w-]+$/.test(b.id) && b.cars.length > 0 && b.skill >= du.DUEL.low && b.skill <= (sec.isSecret(b.id) ? 95 : 88), b.id); b.cars.forEach((c) => cat.rivalPower(c)); }
  assert.deepEqual(du.friendsNow({ ...base, level: 1 }).map((b) => b.id), ["sari"]); assert.equal(du.friendsNow({ ...base, level: 99 }).length, neighbors.length); const who = members[3], met = { ...base, level: 1, kopdar: { ...base.kopdar, friends: { [who.id]: 1 } } }; assert.deepEqual(du.friendsNow(met).map((b) => b.id), ["sari", who.id]);
  const s = game({ level: 9, xp: cat.xpFor(9) }), ID = "tigor", car = s.cars[0].id, power = carPower(s.cars[0]), real = du.duelId(ID, 0, "real", power), even = du.duelId(ID, 0, "even", power), a = du.duelRace(s, real)!, b = du.duelRace(s, even)!, tigor = cat.racer(ID);
  assert.deepEqual([a.rival.name, a.rival.car, a.rival.rim, a.rival.skill, cat.rivalPower(a.rival)], ["Tigor", tigor.car, "split", tigor.skill, cat.powerAt(tigor.car, tigor.engine)]); assert.equal(du.duelRace(s, du.duelId(ID, 1, "real", power))!.rival.car, "bmw-m3-e30"); assert.equal(cat.rivalPower(b.rival), power); assert.equal(racerOf(s, real).name, "Tigor");
  assert.equal(du.duelPrize(b, 1), du.DUEL.coins); assert.equal(du.duelPrize({ ...a, power: 1 }, 1), du.DUEL.coins * du.DUEL.most); assert.equal(du.duelPrize({ ...a, power: 1e6 }, 1), du.DUEL.coins * du.DUEL.least);
  const open = (st: State, rival: string, more = {}) => run(st, "openRace", { id: "d", car, rival, practice: false, seed: 7, ...more }, T); for (const bad of [du.duelId("nobody-here", 0, "real", power), du.duelId("wayan", 0, "real", power), du.duelId(who.id, 0, "real", power), du.duelId(ID, 3, "real", power), du.duelId(ID, 0, "real", power + 1), `pal:${ID}:0:odd:${power}`, "pal:"]) refuses("gone", () => open(s, bad)); refuses("gone", () => open(s, real, { practice: true })); assert.ok(open({ ...met, cars: s.cars }, du.duelId(who.id, 0, "real", power)).race);
  const lose = { launch: 9000, shifts: [12000, 15000, 18000] }, race = (st: State, rival: string, inputs = perfectRun(7, power), now = T) => { const full = structuredClone(st); full.cars[0].fuel = 14; return run(run(full, "openRace", { id: "d", car, rival, practice: false, seed: 7 }, now).state, "finishRace", { id: "d", inputs }, now); };
  const lost = race(s, even, lose); assert.deepEqual([lost.verdict!.won, lost.reward!.coins, lost.state.duel.book[ID], lost.state.counts.duel_run, lost.state.counts.duel_won], [false, undefined, { won: 0, lost: 1 }, 1, undefined]); assert.equal(du.duelRace(lost.state, even)!.rival.skill, tigor.skill);
  const won = race(lost.state, even); assert.deepEqual([won.verdict!.won, won.reward!.coins, won.state.duel.book[ID], won.state.counts.duel_won], [true, du.duelPrize(b, lost.state.level), { won: 1, lost: 1 }, 1]); assert.equal(Math.round(du.duelRace(won.state, even)!.rival.skill * 100), Math.round(tigor.skill * 100) + 1, "Tigor practices");
  const again = race(won.state, even); assert.deepEqual([again.reward!.coins, again.state.duel.book[ID].won, du.duelPays(again.state, ID, dayOf(T))], [undefined, 2, "paid"]); assert.equal(race(again.state, even, undefined, T + 86_400_000).reward!.coins, du.duelPrize(b, again.state.level), "and again tomorrow");
  const b99 = { form: 0, book: { [ID]: { won: 99, lost: 0 } } }; assert.equal(du.skillNow({ duel: b99 }, all.find((x) => x.id === ID)!), Math.min(du.DUEL.high, Math.round(tigor.skill * 100) + du.DUEL.learn));
  let many: State = { ...s, kopdar: { ...s.kopdar, friends: Object.fromEntries(members.map((m) => [m.id, 1])) } }; for (let k = 0; k < du.DUEL.perDay; k++) { const id = du.duelId(members[k].id, 0, "even", power), prize = du.duelPrize(du.duelRace(many, id)!, many.level), o = race(many, id); assert.equal(o.reward!.coins, prize); many = o.state; } assert.equal(du.duelPays(many, ID, dayOf(T)), "full"); assert.equal(race(many, even).reward!.coins, undefined);
  // The style stays inside its limits, and a jumped start says nothing about it.
  let form = 0; for (let k = 0; k < 40; k++) form = du.formAfter(form, 5000, 100, 100); assert.equal(form, du.DUEL.high); assert.equal(du.formAfter(0, -900, 100, 100), du.DUEL.low); assert.equal(race(s, even, { launch: 1, shifts: [] }).state.duel.form, 0);
  assert.deepEqual(readBackup(makeBackup(won.state, T), T)?.state.duel, won.state.duel); const old = JSON.parse(JSON.stringify(s)); delete old.duel; assert.deepEqual(upgradeSave(old, T).duel, du.NO_DUELS);
  // 1.76 raced garage files. Its scores go, the rest of the garage stays, and its files still open.
  const v176 = JSON.parse(makeBackup(won.state, T)); v176.save.duel.book["abcd-1234-efgh"] = { won: 2, lost: 1 }; assert.deepEqual(readBackup(JSON.stringify(v176), T)?.state.duel, won.state.duel); const file = JSON.parse(makeVisit({ ...s, card: "abcd-1234-efgh" }, T)); assert.ok(!("skill" in file.garage)); file.garage.skill = 80; const pal = readVisit(JSON.stringify(file)); assert.ok(pal && pal !== "backup" && !("skill" in pal));
});

test("a garage as a file: only what a visitor sees, checked on the way in, one per friend", () => {
  const ID = "abcd-1234-efgh", s = game({ coins: 777123, credits: 45, card: ID, level: 9, xp: 4000 }); s.cars[0] = { ...s.cars[0], rim: "mesh", rims: ["mesh", "wire"], fit: { body: "gt" }, parts: ["gt", "lip"], engine: 2 }; s.cars.push({ ...s.cars[0], id: "hidden", model: "ferrari-f40-1987", place: null });
  const text = makeVisit(s, T), pal = readVisit(text) as Pal; assert.ok(pal && typeof pal === "object"); assert.ok(!/777123|credits|ferrari|"lip"|"wire"|counts|xp/.test(text), "no coins, no storage, no progress"); assert.deepEqual([pal.name, pal.level, pal.made, pal.cars.length, pal.items.length], [s.name, 9, T, 1, 3]);
  const g = palGarage(pal); assert.equal(conflicts(g).size, 0); assert.deepEqual(g.cars[0].place, s.cars[0].place); assert.equal(carPower(g.cars[0]), carPower(s.cars[0])); assert.equal(g.cars[0].rim, "mesh");
  assert.equal(readVisit(makeBackup(s, T)), "backup"); assert.equal(readBackup(text, T), null, "a visit never replaces a garage"); for (const t of ["", "null", "[]", "{}", "halo", '{"game":"garasi-gembul"}', '{"game":"garasi-gembul","garage":null}', text.slice(0, -9)]) assert.equal(readVisit(t), null);
  type Odd = Record<string, any>; const twist: ((g: Odd) => void)[] = [(g) => { g.name = "<b>x</b>"; }, (g) => { g.id = "x"; }, (g) => { g.level = 9999; }, (g) => { g.lot = 99; }, (g) => { g.made = null; }, (g) => { g.avatar.hat = "x"; }, (g) => { g.avatar = null; }, (g) => { g.room = { floor: "x", wall: "brick" }; }, (g) => { g.cars[0].model = "x"; }, (g) => { g.cars[0].paint = "url(x)"; }, (g) => { g.cars[0].rim = "x"; }, (g) => { g.cars[0].fit = { body: "mud" }; }, (g) => { g.cars[0].engine = 99; }, (g) => { g.cars[0].engine = 1.25; }, (g) => { g.cars[0].at = [50, 50, 0]; }, (g) => { g.cars[0].at = [0, 0, 45]; }, (g) => { g.items[1].at = g.items[0].at; }, (g) => { g.items = Array(5000).fill(g.items[0]); }, (g) => { g.items[0].item = "x"; }, (g) => { g.cars = {}; }];
  for (const f of twist) { const x = JSON.parse(text); f(x.garage); assert.equal(readVisit(JSON.stringify(x)), null, String(f)); }
  const more = JSON.parse(text); more.garage.evil = "x"; more.garage.cars[0].onload = "x"; more.garage.avatar.more = 1; assert.deepEqual(readVisit(JSON.stringify(more)), pal, "unknown fields are left behind");
  const base = game(); assert.equal(base.card, ""); const shared = run(base, "shareGarage", { card: ID }, T).state; assert.equal(shared.card, ID); assert.equal(run(shared, "shareGarage", { card: "another-one" }, T).state.card, ID, "your file keeps its id"); assert.equal(shared.counts.garage_shared, 1);
  let me = run(base, "keepPal", { pal }, T).state; assert.equal(me.pals.length, 1); me = run(me, "keepPal", { pal: { ...pal, level: 10, made: T + 5 } }, T).state; assert.deepEqual([me.pals.length, me.pals[0].level], [1, 10]); assert.deepEqual({ ...me, pals: [], dare: base.dare, stats: base.stats }, base, "a visit changes nothing else");
  for (let k = 1; k < cat.PALS; k++) me = run(me, "keepPal", { pal: { ...pal, id: `friend-${k}-abc` } }, T).state; refuses("pals", () => run(me, "keepPal", { pal: { ...pal, id: "one-too-many" } }, T)); run(me, "keepPal", { pal }, T); assert.deepEqual(readBackup(makeBackup(me, T), T)?.state.pals, me.pals);
  const less = run(me, "dropPal", { id: ID }, T).state; assert.equal(less.pals.length, cat.PALS - 1); refuses("gone", () => run(less, "dropPal", { id: ID }, T)); const old = JSON.parse(JSON.stringify(base)); delete old.pals; delete old.card; assert.deepEqual([upgradeSave(old, T).pals, upgradeSave(old, T).card], [[], ""]);
  // The biggest garage, full to the last tile, still fits in a file
  const full = game({ card: ID, lot: cat.lots.length - 1, cars: [], items: Array.from({ length: 1024 }, (_, k) => ({ id: `i${k}`, item: "cone", place: { x: k % 32, y: Math.floor(k / 32), turn: 0 as const } })) }); assert.equal((readVisit(makeVisit(full, T)) as Pal).items.length, 1024);
});
test("seasonal events: the calendar, tokens with a daily limit, tasks, items, and what is left over", () => {
  const D = 86_400_000, at = (day: string) => Date.parse(day) + 3 * 3_600_000, id = (day: string) => seasonOn(at(day))?.season.id;
  assert.deepEqual(["2026-12-21", "2026-12-22", "2026-12-31", "2027-01-04", "2027-01-05", "2027-02-06", "2027-02-28", "2027-03-10", "2027-03-13", "2027-03-14", "2027-08-07", "2027-08-08", "2027-08-17", "2027-08-21", "2027-08-22"].map(id), [undefined, "newyear", "newyear", "newyear", undefined, undefined, "lebaran", "lebaran", "lebaran", undefined, undefined, "merdeka", "merdeka", "merdeka", undefined]);
  // The table agrees with the calendar in Node, and every year has all three
  const hijri = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", timeZone: "UTC" }); for (const e of EID) { const p = hijri.formatToParts(Date.parse(e)); assert.deepEqual([p.find((x) => x.type === "month")?.value, p.find((x) => x.type === "day")?.value], ["10", "1"], e); }
  for (let y = 2027; y <= 2036; y++) { const seen = new Set<string>(); for (let d = Date.UTC(y, 0, 1); d < Date.UTC(y + 1, 0, 1); d += D) { const on = seasonOn(d); if (on) seen.add(on.season.id); assert.ok(seasonsAhead(d).length >= 2 && seasonsAhead(d).every((r) => r.start > d)); } assert.equal(seen.size, 3, String(y)); }
  for (const x of Object.values(seasons)) { const items = cat.items.filter((i) => i.season === x.id); assert.equal(items.length, 3); assert.ok(items.every((i) => i.gift === "season" && i.tokens! > 0 && i.price / 2 < i.tokens! * SEASON.rest), "selling an item never beats keeping the tokens"); assert.equal(new Set(x.tasks.map((k) => k.id)).size, 3); }
  const day = at("2027-08-10"), base = game({ coins: 0 }); refuses("ended", () => run(base, "seasonGift", {}, at("2027-06-01"))); refuses("tokens", () => run(base, "seasonItem", { id: "f", item: "flagpole" }, day)); assert.equal(seasonWaits(base, at("2027-06-01")), 0); assert.equal(seasonWaits(base, day), 1);
  let s = run(base, "seasonGift", {}, day).state; assert.equal(s.season.tokens, SEASON.gift); refuses("claimed", () => run(s, "seasonGift", {}, day)); s = run(s, "seasonGift", {}, day + D).state; assert.equal(s.season.tokens, 2 * SEASON.gift);
  const job = run({ ...s, coins: 500 }, "startJob", { id: "r", job: "rinse", bay: bay(s) }, day + D).state, paid = run({ ...job, coins: 0 }, "collect", { run: "r" }, day + D + rinse.ms).state; assert.equal(paid.season.tokens, s.season.tokens + TOKENS.job_collected!);
  refuses("not_ready", () => run(s, "seasonTask", { task: "sack" }, day + D)); for (let k = 0; k < 30; k++) collect(s, "race_won", 1, day + D); assert.deepEqual([s.season.today, s.season.tokens], [SEASON.perDay, 2 * SEASON.gift + SEASON.perDay], "a daily limit"); collect(s, "race_won", 1, day + 2 * D); assert.equal(s.season.today, 2);
  s = run(s, "seasonTask", { task: "sack" }, day + 2 * D).state; assert.equal(s.season.tokens, 2 * SEASON.gift + SEASON.perDay + 2 + SEASON.task); refuses("claimed", () => run(s, "seasonTask", { task: "sack" }, day + 2 * D)); refuses("ended", () => run(s, "seasonTask", { task: "mudik" }, day + 2 * D));
  const got = run(s, "seasonItem", { id: "f", item: "flagpole" }, day + 2 * D); assert.equal(got.stored, false); assert.equal(got.state.items.at(-1)?.item, "flagpole"); assert.equal(got.state.season.tokens, s.season.tokens - 40); assert.equal(got.state.counts.season_item, 1); assert.deepEqual(run(got.state, "seasonItem", { id: "f", item: "flagpole" }, day + 2 * D).state, got.state, "a repeated click trades once"); refuses("ended", () => run(s, "seasonItem", { id: "g", item: "bedug" }, day)); refuses("ended", () => run(s, "seasonItem", { id: "g", item: "cone" }, day)); refuses("gone", () => run({ ...s, coins: 99999 }, "buyItem", { id: "g", item: "flagpole" }, day));
  // After the event the rest waits for as long as it takes, also through the next event
  const left = got.state.season.tokens, late = at("2028-01-02"), over = seasonNow(got.state, late); assert.deepEqual([over.tokens, over.old, over.claimed.length], [0, left, 0]); const cash = run(got.state, "seasonRest", {}, late); assert.equal(cash.reward?.coins, left * SEASON.rest); refuses("claimed", () => run(cash.state, "seasonRest", {}, late)); refuses("claimed", () => run(got.state, "seasonRest", {}, day + 2 * D));
  assert.deepEqual(readBackup(makeBackup(got.state, day), day)?.state.season, got.state.season); const old = JSON.parse(JSON.stringify(base)); delete old.season; assert.equal(upgradeSave(old, T).season.tokens, 0);
});
test("daily gifts: every day differs from the one before, a car ends the week and the month", () => {
  const D = 86_400_000; let s = game({ coins: 0, credits: 0 }); const start = s.cars.length, seen: string[] = []; let coins = 0, credits = 0;
  for (let n = 1; n <= 210; n++) {
    const g = dayGift(n), m = monthGift(n), wish = (["week", "month"] as const).filter((b) => (b === "week" ? g : m)?.car).length, before = s.cars.length, own = new Set(s.cars.map((c) => c.model));
    assert.notDeepEqual(g, dayGift(n + 1)); assert.equal(!!g.car, n % 7 === 0); assert.equal(!!m?.car, n % 30 === 0); if (!g.car && !dayGift(n + 1).car) assert.notEqual(!!g.coins, !!dayGift(n + 1).coins, "coins and gems take turns");
    const out = run(s, "claimDaily", {}, T + n * D); coins += (g.coins ?? 0) + (m?.coins ?? 0); credits += (g.credits ?? 0) + (m?.credits ?? 0); s = out.state;
    assert.equal(out.cars?.length ?? 0, wish); assert.equal(s.cars.length, before + wish); for (const c of out.cars ?? []) { seen.push(c.model); assert.equal(s.cars.find((x) => x.id === c.id)?.place === null, c.stored); if (s.cars.length <= start + 8) assert.ok(!own.has(c.model), "a new model while there is one"); }
    refuses("claimed", () => run(s, "claimDaily", {}, T + n * D + 1000));
  }
  assert.deepEqual([s.coins, s.credits], [coins, credits]); assert.equal(seen.length, 30 + 7); assert.equal(new Set(s.cars.map((c) => c.id)).size, s.cars.length); assert.ok(readBackup(makeBackup(s, T), T));
  // The window shows the car before you get it, and a month's car is always worth more
  const six = game({ daily: { day: "", days: 6 } }); assert.equal(run(six, "claimDaily", {}, T).cars?.[0].model, giftCar(six.cars, "week", 7).id); assert.ok(Math.min(...giftCars.month.map((id) => cat.carModel(id).price)) > Math.max(...giftCars.week.map((id) => cat.carModel(id).price)));
  const all = giftCars.week.map((model) => ({ model })); assert.ok(giftCars.week.includes(giftCar(all, "week", 7).id), "with every model owned it still gives one");
  const old = JSON.parse(JSON.stringify(six)); old.daily = { day: "2026-01-09", streak: 4 }; assert.deepEqual(upgradeSave(old, T).daily, { day: "2026-01-09", days: 4 });
});
test("the collection knows the real car behind every model", () => {
  assert.deepEqual(Object.keys(carFacts).sort(), [...cat.allCars, ...ev.evCars].map((c) => c.id).sort()); for (const f of Object.values(carFacts)) for (const x of [f.from, f.engine, f.story]) assert.ok(x[0].length > 3 && x[1].length > 3);
});

test("the class of a car follows its power", () => {
  assert.deepEqual([0, 249, 250, 399, 400, 549, 550, 699, 700].map(cat.gradeOf), ["D", "D", "C", "C", "B", "B", "A", "A", "S"]);
  const order = cat.grades.map(([g]) => g); for (const c of cat.allCars) assert.ok(order.indexOf(cat.gradeOf(cat.powerAt(c.id, cat.engine.length))) <= order.indexOf(cat.gradeOf(c.power)));
});
test("story: twenty chapters with a number of races of their own, and never the same kind of prize twice in one", () => {
  const counts = new Set<number>(), kind = (p: object) => (["cloth", "rim", "part", "fuel", "credits"] as const).find((k) => k in p) ?? "coins";
  const pictures = new Set(readdirSync(new URL("../../public/story/", import.meta.url))); for (const c of chapters) for (const kind of ["card", "wide", "back", "road"]) assert.ok(pictures.has(`${c.place}-${kind}.webp`), `${c.place}-${kind}`);
  for (const name of ["home", "home-dusk", "home-night"].flatMap((h) => [`${h}-back`, `${h}-road`]).concat("finish")) assert.ok(pictures.has(`${name}.webp`), name);
  assert.equal(chapters.length, 20); assert.equal(new Set(chapters.map((c) => c.place)).size, 20); assert.equal(new Set(chapters.map((c) => c.champ.name)).size, 20); assert.deepEqual(chapters.flatMap((c) => (cat.validLook(c.champ.look) ? [] : [c.champ.name])), []);
  for (let seed = 1; seed < 80; seed++) { const worth = modes.map((m) => {
    const road = roadOf(seed, m.id); assert.deepEqual(road.races.map((r) => r.index), road.races.map((_, i) => i)); let before = 0;
    road.chapters.forEach((races, c) => {
      counts.add(races.length); assert.ok(races.length >= RACES.min && races.length <= RACES.max); assert.equal(new Set(races.map((r) => r.rival.name)).size, races.length);
      const small = races.filter((r) => !r.champion).map((r) => kind(r.prize)); assert.equal(new Set(small).size, small.length); assert.ok(races.every((r) => r.prize.coins > 0));
      const last = races.at(-1)!, p = last.prize; assert.ok(last.champion && last.rival.name === chapters[c].champ.name); assert.equal(!!p.car, c % PART === HALF || c % PART === PART - 1); assert.equal(!!p.item, c % PART === PART - 1); assert.ok(last.rival.skill < 1); assert.equal(p.item, c === PART - 1 ? modes.find((x) => x.id === m.id)!.cups[0] : c === LAST ? modes.find((x) => x.id === m.id)!.cups[1] : undefined);
      for (const { rival: x, prize: q } of races) { cat.carModel(x.car); if (x.rim) cat.rim(x.rim); { const { livery: l, ...fit } = x.fit ?? {}; Object.values(fit).forEach(cat.part); if (l) livery(l); } if (q.cloth) cat.cloth(q.cloth); if (q.rim) cat.rim(q.rim); if (q.part) cat.part(q.part); }
      assert.ok(last.rival.skill > before); before = last.rival.skill;
      // Nobody is out of reach: a clean run in an equal car always wins.
      for (const { rival: x } of races) { const power = cat.powerAt(x.car, x.engine); assert.ok(judge(seed, power, { power, skill: x.skill }, perfectRun(seed, power)).won, `${m.id} ${c + 1} ${x.name}`); }
    });
    return { coins: road.races.reduce((a, r) => a + r.prize.coins, 0) / road.races.length, car: cat.carModel(m.cars.at(-1)!).price, gems: m.gems };
  }); assert.ok(worth[0].coins < worth[1].coins && worth[1].coins < worth[2].coins && worth[0].car < worth[1].car && worth[1].car < worth[2].car && worth[0].gems < worth[2].gems); }
  assert.equal(counts.size, RACES.max - RACES.min + 1, "every length turns up"); assert.notDeepEqual(roadOf(1, "easy").chapters.map((c) => c.length), roadOf(2, "easy").chapters.map((c) => c.length));
});
test("story: the second journey leaves the first as it was, and goes on from there", () => {
  // Drawn before chapters 11 to 20 were written. If this changes, players who are on their way get another road.
  const print = createHash("sha256"); for (let seed = 1; seed < 300; seed++) for (const m of modes) print.update(JSON.stringify(roadOf(seed, m.id).chapters.slice(0, PART))); assert.equal(print.digest("hex").slice(0, 16), "f7d6cd8ffb2a08f0");
  for (const m of modes) { const road = roadOf(5, m.id), done = road.chapters.slice(0, PART).flat().length, s = game({ level: 9, story: { seed: 5, done: { easy: 0, medium: 0, hard: 0, [m.id]: done } } });
    const at = storyAt(s, m.id); assert.equal(at.chapter, PART); assert.ok(!at.finished); assert.equal(storyNow(s, null).next?.id, road.chapters[PART][0].id);
    // The strongest car of all can match everybody, so the last towns are hard but never hopeless.
    const best = Math.max(...cat.cars.map((c) => cat.powerAt(c.id, cat.engine.length))); for (const r of road.races) assert.ok(cat.powerAt(r.rival.car, r.rival.engine) <= best); }
});
test("story: races open in order, each pays once, and the last one gives the cup and the car", () => {
  const start = game({ level: 9, xp: 3600, lot: 2, cars: [{ id: "c", model: "lamborghini-countach-1985", paint: "#24292b", engine: 5, place: null }] });
  refuses("tutorial", () => run(game({ tutorial: 2 }), "beginStory", { seed: 5 }, T)); let s = run(start, "beginStory", { seed: 5 }, T).state; assert.equal(run(s, "beginStory", { seed: 9 }, T).state.story.seed, 5, "the road is drawn once");
  const power = cat.powerAt("lamborghini-countach-1985", 5), at = (id: string) => ({ id: `r-${id}`, car: "c", rival: id, practice: false, seed: 7 });
  const go = (st: State, id: string, win = true) => run(run(ready(st), "openRace", at(id), T).state, "finishRace", { id: `r-${id}`, inputs: win ? perfectRun(7, power) : { launch: 1, shifts: [] } }, T);
  refuses("not_ready", () => run(s, "openRace", at("story:easy:1"), T)); refuses("level", () => run({ ...s, level: 7 }, "openRace", at("story:hard:0"), T)); assert.throws(() => run(start, "openRace", at("story:easy:0"), T), "nothing to race before the book is open");
  const lost = go(s, "story:easy:0", false); assert.equal(lost.verdict?.won, false); assert.equal(lost.state.story.done.easy, 0); assert.deepEqual([lost.reward?.coins, lost.reward?.xp], [undefined, cat.lossXp(modeOf("easy").xp)]);
  const again = go(go(s, "story:easy:0").state, "story:easy:0"); assert.equal(again.reward?.coins, AGAIN.coins); assert.ok(again.story?.again); assert.equal(again.state.story.done.easy, 1);
  for (const m of modes) for (const r of roadOf(5, m.id).races) {
    const had = structuredClone(s), out = go(s, r.id), p = r.prize, instead = insteadOf(p, had, had.cars[0]); s = out.state; assert.equal(out.reward?.coins, p.coins + instead, r.id); assert.equal(s.story.done[m.id], r.index + 1); assert.equal(!!out.story?.chapter, r.champion);
    if (p.cloth) assert.ok(s.wardrobe.includes(p.cloth)); if (p.rim) assert.ok(s.cars[0].rims?.includes(p.rim)); if (p.part) assert.ok(s.cars[0].parts?.includes(p.part)); if (p.fuel) assert.ok(s.can >= p.fuel); if (p.car) assert.equal(s.cars.at(-1)!.model, p.car); if (p.item) assert.equal(s.items.at(-1)!.item, p.item);
  }
  assert.equal(new Set(s.wardrobe).size, s.wardrobe.length); assert.deepEqual([s.counts.story_chapter, s.cars.length, s.items.filter((i) => i.item.startsWith("cup-")).length], [60, 13, 3]); assert.equal(s.items.filter((i) => i.item.startsWith("compass-")).length, 3); assert.ok(modes.every((m) => storyAt(s, m.id).finished)); assert.equal(storyNow(s, null).next, null); assert.deepEqual([...conflicts(s)], []);
  assert.deepEqual(readBackup(makeBackup(s, T), T)?.state.story, s.story); const bad = structuredClone(s); bad.story.done.easy++; assert.equal(readBackup(makeBackup(bad, T), T), null);
  const { story: _, ...old } = game(); assert.deepEqual(upgradeSave(structuredClone(old) as State, T).story, { seed: 0, done: { easy: 0, medium: 0, hard: 0 } });
});
test("challenges: they come after the tutorial, can be refused, and pay by difficulty", () => {
  const next = (s: State, at: number) => dareNow(s, at)?.who.name;
  let s = game({ coins: 5000 }); assert.equal(dareNow(s, T), null); assert.equal(run(game({ tutorial: 1 }), "refuseDare", { n: 0 }, T).state.dare.at, 0, "nobody comes during the tutorial");
  s = run(s, "refuseDare", { n: 0 }, T).state; assert.equal(s.dare.at, T + DARE.first); assert.equal(dareNow(s, T + DARE.first - 1), null); const now = T + DARE.first; assert.equal(dareNow(s, now)?.n, 0); assert.equal(dareNow(s, now + 1e10)?.n, 0, "a challenger waits for an answer");
  const no = run(s, "refuseDare", { n: 0 }, now).state; assert.equal(no.dare.n, 1); assert.equal(no.coins, s.coins); assert.equal(no.dare.done, 0); assert.equal(dareNow(no, now + DARE.refused - 1), null); assert.notEqual(next(no, now + DARE.refused), next(s, now)); assert.deepEqual(run(no, "refuseDare", { n: 0 }, now + DARE.refused).state, no, "a repeated click refuses one");
  const car = s.cars[0].id, power = carPower(s.cars[0]), open = (st: State, rival: string, at = now, id = "r", practice = false) => run(st, "openRace", { id, car, rival, practice, seed: 7 }, at);
  refuses("ended", () => open(s, dareId(1, "easy", power))); refuses("ended", () => open(s, dareId(0, "easy", power), T)); refuses("ended", () => open(s, dareId(0, "easy", power), now, "r", true)); refuses("gone", () => open(s, dareId(0, "easy", power - 50)));
  let last = 0; for (const m of dareModes) {
    const rival = dareId(0, m.id, power), at = open(s, rival).state; assert.equal(at.dare.n, 1); assert.equal(at.dare.at, now + DARE.next); assert.equal(gas(at), gas(s) - cat.FUEL.perRace); assert.deepEqual(open(at, rival).state, at, "a repeated click races once"); refuses("ended", () => open(at, rival, now, "again"));
    const prize = darePrize(dareRace(s, rival)!, 1), won = run(at, "finishRace", { id: "r", inputs: perfectRun(7, power) }, now); assert.ok(won.verdict!.won, m.id); assert.equal(won.reward!.coins, prize.coins); assert.ok(prize.coins > last); last = prize.coins; assert.equal(won.state.coins, at.coins + prize.coins);
    const lost = run(at, "finishRace", { id: "r", inputs: { launch: 1, shifts: [] } }, now); assert.deepEqual([lost.reward?.coins, lost.reward?.xp], [undefined, cat.lossXp(prize.xp)]); assert.equal(lost.state.coins, at.coins); assert.ok(readBackup(makeBackup(won.state, now), now));
  }
  // Eight a day, then nobody until tomorrow.
  let day = s, at = now; for (let i = 0; i < DARE.perDay; i++) { const d = dareNow(day, at)!; assert.ok(d); day = ready(run(open(ready(day), dareId(d.n, "easy", power), at, `d${i}`).state, "finishRace", { id: `d${i}`, inputs: { launch: 1, shifts: [] } }, at).state); at += DARE.next; }
  assert.equal(dayOf(now), dayOf(at)); assert.equal(dareNow(day, at + DARE.next), null); assert.ok(dareNow(day, day.dare.at)); assert.notEqual(dayOf(day.dare.at), dayOf(now));
  const { dare: _, ...rest } = game(), old = upgradeSave(structuredClone(rest) as State, T); assert.ok(old.dare.seed > 0); assert.equal(old.dare.at, 0);
});
test("every challenger is a fair match for every car, on every difficulty", () => {
  const s = game(), powers = cat.cars.flatMap((c) => [c.power, cat.powerAt(c.id, cat.tunes.length)]), most = Math.max(...powers), least = Math.min(...powers);
  for (const c of challengers) { assert.ok(cat.validLook(c.look), c.name); [c.hello, c.won, c.lost].forEach((x) => assert.ok(x[0] && x[1])); } assert.equal(new Set(challengers.map((c) => c.name)).size, challengers.length);
  assert.equal(new Set(Array.from({ length: challengers.length }, (_, n) => challenger(3, n).name)).size, challengers.length, "everybody comes by before anyone returns");
  for (const power of new Set(powers)) for (const m of dareModes) for (const n of [0, 1, 2, 5]) {
    const x = dareRace(s, dareId(n, m.id, power))!, theirs = cat.powerAt(x.rival.car, x.rival.engine), want = Math.max(least, Math.min(most, power * m.power)); assert.ok(Math.abs(theirs - want) <= Math.max(14, want * 0.06), `${power} ${m.id}: ${theirs} for ${want}`); assert.equal(x.gem, m.id === "hard" && n % DARE.gemEvery === DARE.gemEvery - 1); assert.deepEqual(racerOf(s, x.rival.id), x.rival);
    for (const seed of [1, 2, 3, 4, 5, 6]) assert.ok(judge(seed, power, { power: theirs, skill: x.rival.skill }, perfectRun(seed, power)).won, "a perfect run always wins");
  }
  assert.equal(dareRace(s, "dare:0:nope:200"), null); assert.equal(dareRace(s, "dare:-1:easy:200"), null); assert.equal(dareRace(s, "sari"), null);
});
test("the exhibition: two or three days in every week, by the calendar", () => {
  const many = Array.from({ length: 300 }, (_, n) => expoOf(n + 2900)), days = 86_400_000; assert.deepEqual([...new Set(many.map((e) => e.days))].sort(), [2, 3]); assert.ok(new Set(many.map((e) => (e.start / days) % 7)).size >= 4, "not always on the same day");
  many.forEach((e, i) => { assert.equal(e.end - e.start, e.days * days); if (i) assert.ok(e.start > many[i - 1].end, "a day off in between"); assert.equal(expoNow(e.start)?.n, e.n); assert.equal(expoNow(e.start - 1), null); assert.equal(expoNow(e.end), null); assert.equal(expoDay(e, e.end + 9 * days), e.days - 1); });
  for (const t of expoThemes) for (const p of places) { const all = t.likes[p].map((id) => (p === "rim" ? cat.rim(id) : cat.part(id))); assert.ok(all.some((x) => x.level <= EXPO.level), `${t.id} ${p}`); if (p !== "rim") assert.ok(all.every((x) => "slot" in x && x.slot === p)); }
});
test("the judges: the same rule for everyone, and good work wins on any level", () => {
  for (const t of expoThemes) for (const level of [3, 8, 20]) for (const n of [2901, 2902, 2903, 2904]) {
    const e = { ...expoOf(n), theme: t }, plain = judgeExpo({ model: "toyota-veloz-2022", paint: t.colors[0].hex }, t); assert.deepEqual(plain, { color: 20, style: 0, count: 0, quality: 0, total: 20 });
    const best = (p: (typeof places)[number]) => t.likes[p].map((id) => (p === "rim" ? cat.rim(id) : cat.part(id))).filter((x) => x.level <= level).sort((a, b) => b.price - a.price)[0].id, fit = Object.fromEntries(places.filter((p) => p !== "rim").map((p) => [p, best(p)]));
    const mine = judgeExpo({ model: "toyota-veloz-2022", paint: t.colors[0].hex, rim: best("rim"), fit }, t); assert.equal(mine.color + mine.style + mine.count, 80); assert.ok(mine.total <= 100);
    const last = expoField(e, level, e.days - 1), first = expoField(e, level, 0); assert.equal(last.length, 7); assert.equal(new Set(last.map((x) => x.name)).size, 7); assert.ok(last.every((x) => x.marks.total <= mine.total), `${t.id} ${level}`); assert.ok(Math.max(...last.map((x) => x.marks.total)) > plain.total, "paint alone does not win");
    first.forEach((x, i) => { assert.equal(x.name, last[i].name); assert.ok(x.marks.count <= last[i].marks.count, "they keep improving"); }); assert.deepEqual(expoField(e, level, 0), first);
  }
});
test("the exhibition: invited, refused, entered, improved, and paid in gems after the last day", () => {
  const e = expoOf(2950), now = e.start + 1000; let s = game({ level: 5, xp: 1000, coins: 50000 }); const car = s.cars[0].id, enter = (st: State, at = now, n = e.n) => run(st, "enterExpo", { n, car }, at);
  assert.equal(expoCall(s, now)?.kind, "invite"); assert.equal(expoCall(s, e.start - 1), null); assert.equal(expoCall({ ...s, level: 2 }, now), null); refuses("level", () => enter({ ...s, level: 2 })); refuses("ended", () => enter(s, e.end)); refuses("ended", () => enter(s, now, e.n - 1)); refuses("tutorial", () => enter({ ...s, tutorial: 1 }));
  const no = run(s, "refuseExpo", { n: e.n }, now).state; assert.equal(expoCall(no, now), null); assert.equal(no.credits, s.credits); assert.equal(expoCall(no, expoOf(e.n + 1).start)?.kind, "invite"); assert.ok(enter(no).state.expo.entry, "changing your mind is fine");
  s = enter(s).state; assert.equal(s.expo.entry!.level, 5); assert.equal(expoCall(s, now), null); refuses("not_ready", () => run(s, "claimExpo", { n: e.n }, e.end - 1)); run(s, "openRace", { id: "r", car, rival: "sari", practice: false, seed: 7 }, now);
  // Changes to the car only count once the car in the hall is replaced, and the rivals stay the ones from the first day.
  const before = expoPlace(s.expo.entry!, e.days - 1); s = run(s, "paint", { car, hex: e.theme.colors[0].hex, with: "coins" }, now).state; assert.equal(s.expo.entry!.car.paint, cat.carModel(cat.STARTER_CAR).paint);
  s.cars[0].rim = e.theme.likes.rim[0]; s.cars[0].fit = Object.fromEntries(places.filter((p) => p !== "rim").map((p) => [p, e.theme.likes[p].filter((x) => p !== "tires" || cat.suits(cat.STARTER_CAR, cat.part(x))).at(-1)!])); s = enter({ ...s, level: 9 }, e.end - 1).state; assert.equal(s.expo.entry!.level, 5); const place = expoPlace(s.expo.entry!, e.days - 1); assert.ok(place < before); assert.equal(place, 1);
  assert.ok(readBackup(makeBackup(s, now), now)); assert.equal(expoCall(s, e.end + 1e10)?.kind, "result", "the prize waits"); refuses("not_ready", () => enter(s, expoOf(e.n + 1).start, e.n + 1));
  const out = run(s, "claimExpo", { n: e.n }, e.end); assert.equal(out.reward!.credits, EXPO.prizes[0]); assert.equal(out.reward!.coins, undefined); assert.equal(out.state.expo.entry, null); refuses("claimed", () => run(out.state, "claimExpo", { n: e.n }, e.end)); assert.ok(EXPO.prizes.every((x, i) => x > 0 && (!i || x <= EXPO.prizes[i - 1]))); assert.equal(EXPO.prizes.length, 8);
  const { expo: _, ...rest } = game(); assert.deepEqual(upgradeSave(structuredClone(rest) as State, T).expo, { said: -1, entry: null });
});
test("the market: prices move with the demand, and nobody can get rich without waiting", () => {
  const from = tickOf(T), all = cat.cars.flatMap((c) => Array.from({ length: 8 * 60 }, (_, i) => ({ c, d: demand({}, c.id, from + i), tick: from + i }))); assert.deepEqual(collectors.filter((id) => !cat.cars.some((c) => c.id === id)), []);
  for (const { c, d, tick } of all) {
    assert.ok(d >= MARKET.low && d <= MARKET.high); assert.equal(d, demand({}, c.id, tick), "the same for everyone"); assert.ok(Math.abs(d - demand({}, c.id, tick + 1)) < 0.25, "no wild jumps");
    const gems = forGems(c.id), ask = asks(c.id, d), pay = offers({ model: c.id, ...(gems && { gems: true as const }) }, 0, d); assert.ok((gems ? pay.credits : pay.coins) < ask, `${c.id}: buying and selling at once loses`); assert.ok(offers({ model: c.id }, 0, MARKET.high).coins < c.price, "never more than the shop asks"); assert.equal(offers({ model: c.id }, 0, d).credits, 0, "coins never turn into gems");
  }
  assert.equal(new Set(all.map((x) => heat(x.d))).size, 5, "every level of demand happens");
  for (let i = 0; i < 200; i++) { const n = newsOf(from + i * MARKET.day); assert.notEqual(n.up, n.down); assert.ok(n.good[0] && n.good[1] && n.bad[0] && n.bad[1]); assert.deepEqual(newsOf(Math.floor(from / 8) * 8), newsOf(Math.floor(from / 8) * 8 + 7)); }
  const week = history({}, "toyota-ae86", from); assert.equal(week.length, 57); assert.equal(week.at(-1)!.d, demand({}, "toyota-ae86", from)); assert.equal(week[0].tick, from - 56);
});
test("the market: buying, selling, and what your own trades do to the price", () => {
  const model = "honda-brio-2019", k = tickOf(T), ask = (s: State, id = model, at = T) => asks(id, demand(s.market, id, tickOf(at))), s = game({ level: 20, coins: 100000, credits: 200 }), price = ask(s), buy = (st: State, id = "m1", m = model, p = ask(st, m), at = T) => run(st, "marketBuy", { id, model: m, price: p }, at);
  const a = buy(s).state, car = a.cars.at(-1)!; assert.equal(a.coins, s.coins - price); assert.equal(a.credits, s.credits); assert.equal(car.model, model); assert.equal(car.gems, undefined); assert.deepEqual(buy(a, "m1").state, a, "a repeated click buys once");
  assert.ok(ask(a) > price, "wanted a little more"); assert.equal(ask(a, "toyota-ae86"), ask(s, "toyota-ae86"), "other models do not move"); assert.equal(pushOf(a.market, model, k + 3), 0, "and it wears off");
  refuses("price", () => buy(a, "m2", model, price)); refuses("level", () => buy({ ...s, level: 1 }, "m2")); refuses("coins", () => buy({ ...s, coins: price - 1 }, "m2")); refuses("credits", () => buy({ ...s, credits: 0 }, "m2", "ferrari-f40-1987"));
  // Selling pays what the page says, with parts and engine at half price, and lowers the demand.
  const own = { ...car, parts: ["led"], engine: 1 }, b = { ...a, cars: [a.cars[0], own] }, pays = marketPays(b, own, T); assert.equal(pays.credits, 0); assert.equal(pays.coins, marketPays(b, car, T).coins + Math.floor((cat.part("led").price + cat.tuneTotal(model, "intake")) / 2));
  const sold = run(b, "marketSell", { car: "m1", ...pays }, T); assert.equal(sold.state.coins, b.coins + pays.coins); assert.equal(sold.state.cars.length, 1); assert.equal(pushOf(sold.state.market, model, k), MARKET.bought + MARKET.sold); assert.ok(sold.state.coins < s.coins, "there and back costs money"); refuses("gone", () => run(sold.state, "marketSell", { car: "m1", ...pays }, T));
  refuses("price", () => run(b, "marketSell", { car: "m1", coins: pays.coins + 1, credits: 0 }, T)); refuses("last_car", () => run(sold.state, "marketSell", { car: s.cars[0].id, ...marketPays(sold.state, sold.state.cars[0], T) }, T));
  // A car bought with gems pays in gems. The same car from the shop pays coins.
  const gem = "ferrari-f40-1987", g = buy(s, "g1", gem).state; assert.equal(g.credits, s.credits - ask(s, gem)); assert.equal(g.coins, s.coins); assert.equal(g.cars.at(-1)!.gems, true); const back = marketPays(g, g.cars.at(-1)!, T); assert.ok(back.credits > 0 && back.coins === 0); const out = run(g, "marketSell", { car: "g1", ...back }, T).state; assert.equal(out.credits, g.credits + back.credits); assert.ok(out.credits < s.credits);
  const shop = run(s, "buyCar", { id: "c1", model: gem }, T).state; assert.equal(marketPays(shop, shop.cars.at(-1)!, T).credits, 0);
  // The market is part of the save, and a broken one is refused.
  assert.ok(readBackup(makeBackup(g, T), T)); assert.equal(readBackup(makeBackup({ ...g, market: { [model]: { by: 900, tick: k } } }, T), T), null); assert.equal(readBackup(makeBackup({ ...g, market: { nope: { by: 1, tick: k } } }, T), T), null); const { market: _, ...rest } = game(); assert.deepEqual(upgradeSave(structuredClone(rest) as State, T).market, {});
  let many = s; for (let i = 0; i < 12; i++) many = buy(many, `x${i}`).state; assert.equal(ask(many), asks(model, MARKET.high)); assert.ok(mood(model, k) > 0);
});
test("the car box: chances add up, are kept, and nobody gets rich from spinning", () => {
  for (const b of spinBoxes) {
    const cars = Object.entries(b.cars); assert.equal(cars.reduce((a, [, c]) => a + c, 0), 100, b.id); cars.forEach(([id]) => cat.carModel(id));
    const N = 100_000, seen: Record<string, number> = {}; for (let k = 0; k < N; k++) { const id = spinCar(b.id, (k * 2654435761) >>> 0); seen[id] = (seen[id] ?? 0) + 1; }
    for (const [id, chance] of cars) assert.ok(Math.abs((seen[id] / N) * 100 - chance) < 0.6, `${b.id} ${id}: ${(seen[id] / N) * 100}`);
    // The best a player can do: sell on the best day of the market, and spin again whenever that is worth it.
    const again = b.again * cat.GEMS.coins, best = (id: string) => offers({ model: id }, 0, MARKET.high).coins; let v = 0; for (let i = 0; i < 5000; i++) v = cars.reduce((a, [id, c]) => a + (c / 100) * Math.max(best(id), v - again), 0);
    const price = b.price * (b.currency === "coins" ? 1 : cat.GEMS.coins); assert.ok(v < price, `${b.id}: ${v} for ${price}`); assert.ok(v > price * 0.75, `${b.id} is not a rip-off: ${v} for ${price}`);
  }
});
test("the car box: pay, spin again, claim, and nothing twice", () => {
  const s = game({ level: 10, coins: 20000, credits: 60 }), spin = (st: State, box: "bronze" | "silver" | "gold", id = "s1", seed = 5) => run(st, "spin", { id, box, seed }, T).state, a = spin(s, "bronze");
  assert.equal(a.coins, s.coins - spinBox("bronze").price); assert.equal(a.credits, s.credits); assert.equal(a.cars.length, s.cars.length, "not yours yet"); assert.deepEqual(a.spin.open, { id: "s1", box: "bronze", model: spinCar("bronze", 5), turns: 0 }); assert.deepEqual(spin(a, "bronze"), a, "a repeated click pays once"); refuses("spin", () => spin(a, "bronze", "s2"));
  refuses("level", () => spin({ ...s, level: 1 }, "gold")); refuses("coins", () => spin({ ...s, coins: 10 }, "bronze")); refuses("credits", () => spin({ ...s, credits: 1 }, "gold")); refuses("tutorial", () => spin({ ...s, tutorial: 1 }, "bronze")); assert.equal(spin(s, "gold").credits, 60 - spinBox("gold").price);
  const again = (st: State, turn: number, seed = 9) => run(st, "spinAgain", { id: "s1", turn, seed }, T).state, b = again(a, 0); assert.equal(b.credits, a.credits - 1); assert.equal(b.spin.open!.turns, 1); assert.equal(b.spin.open!.model, spinCar("bronze", 9)); assert.deepEqual(again(b, 0, 11), b); refuses("credits", () => again({ ...b, credits: 0 }, 1)); refuses("gone", () => run(s, "spinAgain", { id: "s1", turn: 0, seed: 1 }, T));
  assert.ok(readBackup(makeBackup(b, T), T), "a waiting car is part of the save"); assert.equal(readBackup(makeBackup({ ...b, spin: { last: "s1", open: { ...b.spin.open!, model: "ferrari-f40-1987" } } }, T), T), null, "a car this box does not hold");
  const c = run(b, "claimSpin", { id: "s1" }, T).state, car = c.cars.at(-1)!; assert.equal(car.model, b.spin.open!.model); assert.equal(car.gems, undefined); assert.equal(c.spin.open, null); assert.equal(c.cars.length, s.cars.length + 1); assert.equal(conflicts(c).size, 0); assert.deepEqual(run(c, "claimSpin", { id: "s1" }, T).state, c); refuses("gone", () => run(c, "claimSpin", { id: "nope" }, T)); assert.deepEqual(spin(c, "bronze"), c, "the old click still does nothing");
  const { spin: _, ...rest } = game(); assert.deepEqual(upgradeSave(structuredClone(rest) as State, T).spin, { last: "", open: null });
});
test("the gacha: chances add up, are kept, get smaller with every category, and nobody gets rich", () => {
  const cars = Object.entries(gacha.cars), sum = (list: number[]) => Math.round(list.reduce((a, b) => a + b, 0) * 10) / 10; assert.equal(sum(cars.map(([, c]) => c)), 100); assert.equal(sum(gachaGroups.map((g) => g.chance)), 100);
  assert.deepEqual(gachaGroups.map((g) => g.rarity), cat.rarities.map((r) => r.id)); assert.ok(gachaGroups.every((g, i) => g.cars.length > 0 && (!i || g.chance < gachaGroups[i - 1].chance)), "a rarer category has a smaller chance");
  const byPrice = [...cars].sort((a, b) => cat.carModel(a[0]).price - cat.carModel(b[0]).price); byPrice.forEach(([id, c], i) => assert.ok(!i || c < byPrice[i - 1][1], `${id}: a better car has a smaller chance`));
  assert.deepEqual(cat.eventCars.filter((c) => !(c.id in gacha.cars)).map((c) => c.id), [], "every event car can be won"); assert.ok(cat.eventCars.every((c) => !cat.cars.includes(c)), "and no shop sells it");
  const N = 200_000, seen: Record<string, number> = {}; for (let k = 0; k < N; k++) { const id = pullCar((k * 2654435761) >>> 0); seen[id] = (seen[id] ?? 0) + 1; } for (const [id, chance] of cars) assert.ok(Math.abs((seen[id] / N) * 100 - chance) < 0.4, `${id}: ${(seen[id] / N) * 100}`);
  const v = cars.reduce((a, [id, c]) => a + (c / 100) * offers({ model: id }, 0, MARKET.high).coins, 0); for (const price of [gacha.price.coins, gacha.price.credits * cat.GEMS.coins]) assert.ok(v < price && v > price * 0.9, `${v} for ${price}`);
});
test("the gacha: coins or gems, the same car either way, paid once and yours at once", () => {
  const s = game({ level: 3, coins: 20000, credits: 40 }), pull = (st: State, pay: "coins" | "credits", id = "g1", seed = 5) => run(st, "gacha", { id, pay, seed }, T), a = pull(s, "coins"), b = pull(s, "credits");
  assert.equal(a.state.coins, 20000 - gacha.price.coins); assert.equal(a.state.credits, 40); assert.equal(b.state.credits, 40 - gacha.price.credits); assert.equal(b.state.coins, 20000); for (let seed = 1; seed < 300; seed++) assert.equal(pull(s, "coins", "x", seed).gacha!.model, pull(s, "credits", "x", seed).gacha!.model);
  const car = a.state.cars.at(-1)!; assert.equal(car.id, "g1"); assert.equal(car.model, pullCar(5)); assert.equal(car.model, a.gacha!.model); assert.equal(car.paint, cat.carModel(car.model).paint); assert.equal(b.state.cars.at(-1)!.gems, undefined, "gems never come back out"); assert.equal(conflicts(a.state).size, 0); assert.equal(a.gacha!.had, 0);
  assert.deepEqual(pull(a.state, "coins").state, a.state, "a repeated click pays once"); const two = pull(a.state, "coins", "g2"); assert.equal(two.gacha!.had, 1, "the same car can come out again"); assert.equal(two.state.cars.filter((c) => c.model === car.model).length, 2); assert.equal(two.state.gacha.pulls, 2);
  refuses("coins", () => pull({ ...s, coins: 10 }, "coins")); refuses("credits", () => pull({ ...s, credits: 1 }, "credits")); refuses("tutorial", () => pull({ ...s, tutorial: 1 }, "coins")); refuses("gone", () => run(s, "gacha", { id: "g1", pay: "fuel" as "coins", seed: 1 }, T));
  // A car from here can do what every car can: it is saved, drives, is dressed up, and is sold.
  for (const m of cat.eventCars) { const own = { ...a.state, coins: 99999, level: 20, xp: cat.xpFor(20), cars: [a.state.cars[0], { id: "e", model: m.id, paint: m.paint, place: null }] } as State; assert.ok(readBackup(makeBackup(own, T), T), m.id); assert.equal(run(own, "fitRim", { car: "e", rim: "star" }, T).state.cars[1].rim, "star"); assert.ok(run(own, "sellCar", { car: "e" }, T).reward!.coins! > 0); assert.ok(mood(m.id, tickOf(T)) > 0.5); assert.ok(run(own, "openRace", { id: "r", rival: cat.rivals[0].id, car: "e", practice: false, seed: 3 }, T).state.race, m.id); }
  assert.ok(new Set(cat.eventCars.map((m) => mood(m.id, tickOf(T)).toFixed(6))).size > 8, "each has a market of its own"); const { gacha: _, ...rest } = game(); assert.deepEqual(upgradeSave(structuredClone(rest) as State, T).gacha, { last: "", pulls: 0 }); assert.equal(readBackup(makeBackup({ ...s, gacha: { last: "", pulls: -1 } }, T), T), null);
});
test("the gallery: a model opens once it was yours and stays open, also in an old save and in a backup", () => {
  assert.equal(new Set(cat.allCars.map((c) => c.id)).size, cat.allCars.length); assert.ok(cat.allCars.every((c) => cat.cars.includes(c) || c.id in gacha.cars || isDealers(c.id)), "every car can be had somewhere");
  const s = game({ level: 3, coins: 20000 }); assert.deepEqual(s.known, [cat.STARTER_CAR]); const two = run(s, "buyCar", { id: "b1", model: "mini-cooper-1965" }, T).state; assert.deepEqual(two.known, [cat.STARTER_CAR, "mini-cooper-1965"]);
  const sold = run(two, "sellCar", { car: "b1" }, T).state; assert.ok(!sold.cars.some((c) => c.model === "mini-cooper-1965")); assert.deepEqual(sold.known, two.known, "selling does not lock it again"); assert.deepEqual(run(sold, "buyCar", { id: "b2", model: "mini-cooper-1965" }, T).state.known, two.known, "and it is written down once");
  const { known: _, ...old } = structuredClone(two); assert.deepEqual(upgradeSave(old as State, T).known, two.known, "an old save opens what is in the garage"); assert.deepEqual(readBackup(makeBackup(sold, T), T)?.state.known, two.known); assert.equal(readBackup(makeBackup({ ...sold, known: ["no-such-car"] }, T), T), null);
});
test("the car sets: a full set pays once, a sold car still counts, and nobody gets rich by buying and selling", () => {
  assert.equal(new Set(carSets.map((x) => x.id)).size, carSets.length); assert.ok(cat.allCars.every((c) => setsOf(c.id).length > 0), "every car belongs to a set"); assert.deepEqual(carSet("ferrari").cars.map((c) => c.id).sort(), pairs.flat().sort()); assert.equal(carSet("gacha").cars.length, cat.eventCars.length);
  for (const x of carSets) { const cost = x.cars.reduce((sum, c) => sum + c.price, 0), back = x.cars.reduce((sum, c) => sum + salePrice(c.price), 0); assert.ok(x.cars.length >= 4 && new Set(x.cars).size === x.cars.length, x.id); assert.ok(x.coins > 0 && x.xp > 0 && x.credits > 0 && x.coins + x.credits * cat.GEMS.coins + back < cost, `${x.id}: buying and selling costs more than the reward`); assert.ok(x.name.every(Boolean) && x.note.every(Boolean)); }
  const tiny = carSet("tiny"), all = tiny.cars.map((c) => c.id), s = game({ level: 12, xp: cat.xpFor(12), coins: 0, credits: 0 }), claim = (x: State, set = "tiny") => run(x, "claimSet", { set }, T);
  assert.deepEqual(s.sets, []); assert.equal(setState(s, tiny), "open"); refuses("not_ready", () => claim({ ...s, known: all.slice(1) })); assert.throws(() => claim(s, "no-such-set"));
  const full = { ...s, known: all }; assert.equal(setsReady(full), 1, "none of them stands in the garage any more"); assert.equal(setState(full, tiny), "ready"); const paid = claim(full);
  assert.deepEqual([paid.state.coins, paid.state.credits, paid.state.xp - full.xp], [tiny.coins, tiny.credits, tiny.xp]); assert.deepEqual(paid.state.sets, ["tiny"]); assert.equal(paid.state.counts.set_done, 1); assert.equal(setsReady(paid.state), 0); refuses("claimed", () => claim(paid.state));
  assert.equal(setCount(s, carSet("family")), 1, "the first car"); const { sets: _, ...old } = structuredClone(full); assert.deepEqual(upgradeSave(old as State, T).sets, [], "an old save can collect right away"); assert.equal(setsReady(upgradeSave(structuredClone(old) as State, T)), 1);
  assert.deepEqual(readBackup(makeBackup(paid.state, T), T)?.state.sets, ["tiny"]); for (const sets of [["no-such-set"], ["tiny", "tiny"]]) assert.equal(readBackup(makeBackup({ ...paid.state, sets }, T), T), null);
  assert.ok(hasTitle({ ...s, sets: carSets.map((x) => x.id) }, titles.find((x) => x.id === "curator")!) && !hasTitle(paid.state, titles.find((x) => x.id === "sets")!));
});
test("changing tires: loosen, pull, the right tire, crosswise, and the clock decides the medal", () => {
  /** Plays a whole stop without a mistake, and gives back how many presses that took. */
  const play = (c: TireClass, seed: number) => { const plan = planOf(c, seed); let s = newStop(c), n = 0; const go = (h: Hand) => { const r = press(c, plan.call, s, h); assert.equal(r.did, "ok"); s = r.stop; n++; };
    while (s.step !== "done") { if (s.step === "loosen") go({ bolt: s.on.lastIndexOf(true) }); else if (s.step === "pull") go({ pull: true }); else if (s.step === "fit") go({ tire: plan.racks[s.wheel].find((x) => x === plan.call)! }); else go({ bolt: nextBolt(c, s)! }); } return { s, n }; };
  for (const c of tireClasses) { for (let seed = 1; seed < 40; seed++) { const { racks } = planOf(c, seed); assert.equal(racks.length, c.wheels); assert.ok(racks.every((r) => new Set(r).size === treads.length)); assert.deepEqual(planOf(c, seed), planOf(c, seed)); if (!c.shuffle) assert.ok(racks.every((r) => r === racks[0])); }
    const { s, n } = play(c, 5); assert.equal(n, pressesOf(c)); assert.equal(s.slips, 0); assert.ok(s.on.every(Boolean)); assert.ok(c.times[0] < c.times[1] && c.times[1] < c.times[2] && c.pay.every((x, i) => !i || x < c.pay[i - 1])); const o = crosswise(c.bolts); assert.equal(new Set(o).size, c.bolts); }
  assert.deepEqual(new Set(Array.from({ length: 60 }, (_, i) => planOf(tireClasses[0], i).call)).size, 3, "the sign asks for all of them");
  const c = tireClass("shop"), a = newStop(c), step = (s: Stop, h: Hand, did: string) => { const r = press(c, "rain", s, h); assert.equal(r.did, did); return r.stop; }; assert.equal(step(a, { pull: true }, "none"), a, "bolts first"); step(a, { tire: "rain" }, "none"); step(a, { bolt: 9 }, "none");
  let s = step(a, { bolt: 1 }, "ok"); step(s, { bolt: 1 }, "none"); for (const bolt of [0, 2, 3]) s = step(s, { bolt }, "ok"); assert.equal(s.step, "pull"); s = step(s, { pull: true }, "ok"); s = step(s, { tire: "mud" }, "slip"); assert.equal(s.slips, 1); s = step(s, { tire: "rain" }, "ok"); s = step(s, { bolt: 0 }, "ok"); s = step(s, { bolt: 1 }, "slip"); step(s, { bolt: 0 }, "none"); for (const bolt of [2, 1, 3]) s = step(s, { bolt }, "ok"); assert.deepEqual([s.wheel, s.step, s.slips], [1, "loosen", 2]); assert.equal(a.slips, 0, "the state before is never changed");
  assert.deepEqual([12000, 12099, 12100, 18000, 27099, 27100].map((x) => medalOf(c, x)), [0, 0, 1, 1, 2, 3], "the medal goes by the time on the screen");
  // The pay.
  const g = game({ level: 2, xp: cat.xpFor(2), coins: 0, credits: 0 }), go = (x: State, id: string, ms = 11000, slips = 0, cls = "shop", now = T) => run(x, "changeTires", { id, cls, ms, slips }, now), one = go(g, "a");
  assert.deepEqual(one.tires, { cls: "shop", total: 11000, medal: 0, record: true, first: true, paid: true }); assert.deepEqual([one.state.coins, one.state.credits, one.state.xp - g.xp], [tirePay(c, 0, 2).coins, c.gems, c.xp[0]]); assert.deepEqual(go(one.state, "a").state, one.state, "the same stop pays once"); assert.deepEqual([one.state.counts.tires_changed, one.state.counts.tires_gold], [1, 1]);
  const two = go(one.state, "b", 11000, 2); assert.deepEqual(two.tires, { cls: "shop", total: 13000, medal: 1, record: false, first: false, paid: true }, "a mistake costs a second"); assert.equal(two.state.credits, c.gems, "the gems come once"); assert.equal(two.state.tires.best.shop, 11000);
  let x = two.state; for (const id of ["c", "d", "e"]) x = go(x, id).state; assert.equal(tiresLeft(x, dayOf(T)), 0); const free = go(x, "f", 9000); assert.equal(free.reward, undefined); assert.equal(free.state.coins, x.coins); assert.equal(free.state.tires.best.shop, 9000, "a record still counts"); assert.equal(free.state.counts.tires_changed, 5); assert.equal(tiresLeft(free.state, dayOf(T + 864e5)), TIRES.perDay); assert.ok(go(free.state, "g", 11000, 0, "shop", T + 864e5).reward!.coins! > 0, "a new day pays again");
  refuses("level", () => go(g, "a", 40000, 0, "race")); for (const [ms, slips] of [[pressesOf(c) * TIRES.fastest - 1, 0], [NaN, 0], [Infinity, 0], [11000, -1], [11000, 0.5]]) refuses("not_ready", () => go(g, "a", ms, slips)); assert.throws(() => go(g, "a", 11000, 0, "x"));
  assert.ok(tirePay(tireClass("champion"), 0, 100).coins * TIRES.perDay < 11000); const { tires: _, ...old } = structuredClone(one.state); assert.deepEqual(upgradeSave(old as State, T).tires, NO_TIRES); assert.deepEqual(readBackup(makeBackup(one.state, T), T)?.state.tires, one.state.tires);
  for (const bad of [{ used: 6 }, { best: { x: 5 } }, { best: { shop: -1 } }, { gold: ["x"] }] as Partial<State["tires"]>[]) assert.equal(readBackup(makeBackup({ ...one.state, tires: { ...one.state.tires, ...bad } }, T), T), null);
});
test("the business town: build, collect, upgrade, friends next door, and ranks that pay once", () => {
  const g = game({ level: 40, coins: 1e6, credits: 0, xp: cat.xpFor(40) }), M = 60_000, H = 60 * M, build = (s: State, plot: string, id: biz.BizId, now = T) => run(s, "buildBiz", { plot, id }, now).state, grow = (s: State, plot: string, to: number, now: number) => run(s, "growBiz", { plot, to }, now), plot = (s: State, p: string) => s.business.plots[p];
  // Ten kinds, everyone two friends, both ways, and each step up pays more and costs more.
  assert.equal(biz.kinds.length, 10); assert.equal(biz.plots.length, 12); for (const k of biz.kinds) { const f = biz.friendsOf(k.id); assert.equal(new Set(f).size, 2); for (const x of f) assert.ok(biz.friendsOf(x).includes(k.id)); for (let to = 2; to <= 5; to++) { assert.ok(biz.basePay(k, to) > biz.basePay(k, to - 1)); if (to > 2) assert.ok(biz.stepPrice(k, to) > biz.stepPrice(k, to - 1) && biz.stepTime(k, to) > biz.stepTime(k, to - 1)); } assert.ok(stepsOk(k)); }
  function stepsOk(k: biz.Kind) { const days = biz.stepPrice(k, 1) / (biz.basePay(k, 1) * Math.min(3, (24 * H) / k.ms)); return days > 3 && days < 25; }
  // Everybody can be next to both friends at once: along the edge of the town.
  const edge = ["p0", "p1", "p2", "p3", "p7", "p11", "p10", "p9", "p8", "p4"], order: biz.BizId[] = ["fuel", "wash", "tire", "kart", "bakso", "drive", "bakery", "museum", "hotel", "mart"], best = { ...g, business: { rows: 3, done: [], plots: Object.fromEntries(edge.map((p, i) => [p, { id: order[i], at: T, level: 1 }])) } }; for (const p of edge) assert.equal(biz.nextDoor(best, p, T).length, 2, p);
  // Building.
  refuses("level", () => build({ ...g, level: 2 }, "p0", "wash")); refuses("gone", () => build(g, "p4", "wash")); refuses("gone", () => build(g, "p99", "wash")); refuses("coins", () => build({ ...g, coins: 10 }, "p0", "wash")); refuses("tutorial", () => build({ ...g, tutorial: 0 }, "p0", "wash"));
  let s = build(g, "p0", "wash"); assert.equal(s.coins, 1e6 - 2500); assert.equal(s.counts.biz_built, 1); assert.equal(build(s, "p0", "wash").coins, s.coins, "a double click builds once"); refuses("busy", () => build(s, "p1", "wash")); refuses("busy", () => build(s, "p0", "fuel"));
  assert.equal(biz.fullOnes(s, T + M).length, 0); assert.equal(biz.stars(s, T + M), 0); refuses("busy", () => grow(s, "p0", 2, T + M)); const up = T + 2 * M; assert.equal(biz.stars(s, up), 1); assert.equal(biz.wait(plot(s, "p0"), up), 2 * H); assert.equal(biz.busyToday(s, up), "wash", "the only one is busy every day");
  // Collecting: once full it waits, and a second press pays nothing.
  assert.equal(run(s, "collectBiz", {}, up + 2 * H - 1).reward, undefined); const day = run(s, "collectBiz", {}, up + 90 * H); assert.deepEqual([day.reward?.coins, day.reward?.xp, day.state.counts.biz_collected], [195, 5, 1]); assert.equal(run(day.state, "collectBiz", {}, up + 90 * H).reward, undefined); assert.equal(day.state.coins, s.coins + 195);
  // Friends next door, fuel for the can.
  s = build(s, "p1", "fuel", up); const later = up + 10 * M; assert.deepEqual(biz.nextDoor(s, "p0", up), [], "not finished yet"); assert.deepEqual(biz.nextDoor(s, "p0", later), ["fuel"]); const pay = (x: State, p: string, now: number) => [biz.payOf(x, p, now), biz.busyToday(x, now) === plot(x, p).id] as const, [w, wBusy] = pay(s, "p0", later); assert.equal(w, Math.round(130 * (1.15 + (wBusy ? 0.5 : 0)))); const both = run(s, "collectBiz", {}, later + 6 * H); assert.equal(both.state.can, s.can + 5); assert.equal(both.state.counts.biz_collected, 2);
  const moved = run(s, "moveBiz", { from: "p1", to: "p3" }, later).state; assert.deepEqual(biz.nextDoor(moved, "p0", later), []); assert.equal(moved.coins, s.coins); const swap = run(s, "moveBiz", { from: "p0", to: "p1" }, later).state; assert.deepEqual([plot(swap, "p0").id, plot(swap, "p1").id], ["fuel", "wash"]); refuses("gone", () => run(s, "moveBiz", { from: "p0", to: "p5" }, later)); refuses("gone", () => run(s, "moveBiz", { from: "p2", to: "p0" }, later));
  // Upgrading: what is full is paid, what is half full stays so, and builders stop the clock.
  const half = grow(s, "p0", 2, up + H).state; assert.equal(half.coins, s.coins - 2000); assert.equal(biz.fullOnes(half, up + H + 3 * M).length, 0); assert.equal(biz.wait(plot(half, "p0"), up + H + 4 * M), H); assert.equal(biz.levelOf(plot(half, "p0"), up + H + 4 * M), 2); assert.equal(grow(half, "p0", 2, up + H + M).state.coins, half.coins, "a double click pays once"); refuses("busy", () => grow(half, "p0", 3, up + H + M));
  const ripe = grow(s, "p0", 2, up + 5 * H); assert.ok(ripe.reward!.coins! >= 150); assert.equal(biz.wait(plot(ripe.state, "p0"), up + 5 * H + 4 * M), 2 * H); refuses("max", () => grow(s, "p0", 3, up + H)); refuses("level", () => grow({ ...s, level: 4 }, "p0", 2, up + H)); refuses("gone", () => grow(s, "p2", 2, up));
  // More plots, ranks, and the title.
  refuses("max", () => run(s, "openPlots", { to: 3 }, T)); refuses("level", () => run({ ...s, level: 7 }, "openPlots", { to: 2 }, T)); const wide = run(s, "openPlots", { to: 2 }, T).state; assert.equal(wide.coins, s.coins - 15000); assert.equal(run(wide, "openPlots", { to: 2 }, T).state.coins, wide.coins); assert.ok(plot(build(wide, "p4", "tire"), "p4"));
  refuses("not_ready", () => run(s, "claimRank", { at: 3 }, later)); const three = grow(s, "p0", 2, later).state, then = later + 4 * M; assert.equal(biz.stars(three, then), 3); assert.equal(biz.rankOf(3).at, 3); const gift = run(three, "claimRank", { at: 3 }, then); assert.deepEqual([gift.reward?.coins, gift.reward?.credits], [500, 1]); assert.equal(run(gift.state, "claimRank", { at: 3 }, then).reward, undefined); refuses("gone", () => run(three, "claimRank", { at: 0 }, then));
  assert.equal(biz.townCalls(g, T), true, "an empty town calls"); assert.equal(biz.townCalls({ ...g, level: 2 }, T), false); assert.equal(biz.townCalls(gift.state, then), false);
  // A clock that was turned back does not lock anything, and saves of before start with an empty town.
  assert.equal(biz.wait({ id: "wash", at: T + 99 * H, level: 1 }, T), 0); const { business: _, ...old } = structuredClone(g); assert.deepEqual(upgradeSave(old as unknown as State, T).business, biz.NO_BUSINESS); assert.equal(upgradeSave(structuredClone(three), then).business.plots.p0.level, 2);
  assert.deepEqual(readBackup(makeBackup(three, later), later)?.state.business, three.business); for (const bad of [{ rows: 4 }, { rows: 0 }, { done: [4] }, { done: [3, 3] }, { plots: { x: { id: "wash", at: 0, level: 1 } } }, { plots: { p0: { id: "x", at: 0, level: 1 } } }, { plots: { p0: { id: "wash", at: 0, level: 6 } } }, { plots: { p0: { id: "wash", at: 0, level: 0 } } }, { plots: { p9: { id: "wash", at: 0, level: 1 } } }, { plots: { p0: { id: "wash", at: 0, level: 1 }, p1: { id: "wash", at: 0, level: 1 } } }, { plots: { p0: { id: "wash", at: 0, level: 1, work: { to: 5, endsAt: T + H } } } }, { plots: null }] as unknown as Partial<State["business"]>[]) assert.equal(readBackup(makeBackup({ ...g, business: { ...biz.NO_BUSINESS, ...bad } }, T), T), null, JSON.stringify(bad));
});
test("sponsors: three offers a week, a fee once, pay for races with the sticker, and trust for a contract without a gap", () => {
  const WEEK = 7 * 86_400_000, week = weekOf(T); assert.equal(new Set(sp.brands.map((b) => b.id)).size, sp.brands.length); assert.deepEqual(sp.offersOn(week, 4), []); const seen = new Set<string>();
  for (let w = 0; w < 300; w++) for (const level of [5, 20, 100]) { const o = sp.offersOn(w, level); assert.deepEqual(o.map((x) => x.size), [...sp.sizes]); assert.equal(new Set(o.map((x) => x.brand)).size, 3); for (const x of o) { assert.ok(sp.brand(x.brand).level <= level && sp.brand(x.brand).goals.includes(x.goal)); seen.add(x.brand); } } assert.equal(seen.size, sp.brands.length, "every brand comes by");
  assert.deepEqual([4, 5, 24, 25, 60].map(sp.slotsAt), [0, 1, 1, 2, 3]); for (const size of sp.sizes) for (const goal of sp.goals) { const x = sp.termsOf({ size, goal, level: 100, stars: 5 }); assert.ok(x.fee < x.pay && x.pay <= 50_000 && x.target > 0 && sp.goalText(goal, 3).every(Boolean)); }
  const fresh = (s: State): State => ({ ...s, race: null, cars: s.cars.map((c) => { const { fuel: _f, care: _c, ...x } = c; return x; }) }), g = game({ level: 5, xp: cat.xpFor(5), coins: 0 }); g.cars.push({ ...structuredClone(g.cars[0]), id: "b", place: null }); const [car] = g.cars, power = carPower(car), good = perfectRun(7, power);
  const sign = (s: State, o: sp.Offer, id = car.id, now = T) => run(s, "signSponsor", { brand: o.brand, week: weekOf(now), car: id }, now), [small, medium] = sp.offersNow(5, T), one = sign(g, small), terms = sp.termsOf({ ...small, level: 5, stars: 0 });
  assert.equal(one.reward?.coins, terms.fee); assert.equal(one.state.cars[0].fit?.sponsor, small.brand); assert.deepEqual(sign(one.state, small).state, one.state, "a second click signs nothing"); refuses("sponsors", () => sign(one.state, medium, "b")); refuses("level", () => sign({ ...g, level: 4 }, small)); refuses("tutorial", () => sign({ ...g, tutorial: 1 }, small)); refuses("ended", () => run(g, "signSponsor", { brand: small.brand, week: week - 1, car: car.id }, T)); refuses("ended", () => sign(g, { ...small, brand: "tea" })); refuses("gone", () => sign(g, small, "zz"));
  refuses("sponsor_car", () => sign({ ...one.state, level: 25 }, sp.offersNow(25, T).find((o) => o.brand !== small.brand)!));
  // Races: the sticker has to be on the car, practice and a false start do not count, and a week never counts further than its goal.
  const deal = (goal: sp.Goal, size: sp.Size = "small", patch: Partial<sp.Deal> = {}): State => ({ ...structuredClone(g), cars: g.cars.map((c, i) => (i ? c : { ...c, fit: { sponsor: "oil" } })), sponsor: { deals: [{ id: `oil-${week}`, brand: "oil", size, goal, level: 5, stars: 0, at: T, week: 0, n: 0, got: false, paid: 0, ...patch }], trust: {}, signed: { week, ids: ["oil"] } } });
  const race = (s: State, inputs = good, { practice = false, which = car.id, now = T, rival = "sari" } = {}) => run(run(fresh(s), "openRace", { id: "r", car: which, rival, practice, seed: 7 }, now).state, "finishRace", { id: "r", inputs }, now), n = (s: State) => s.sponsor.deals[0].n;
  const did = race(deal("run")); assert.equal(did.verdict!.won, true); assert.deepEqual(did.ads, [{ deal: `oil-${week}`, add: 1, full: false }]); assert.equal(n(race(deal("win")).state), 1); assert.equal(n(race(deal("perfect")).state), 3); assert.equal(n(race(deal("street")).state), 0, "a daily rival is not on the map"); assert.equal(n(race(deal("bite")).state), Number(did.verdict!.start === "bite"));
  assert.equal(race(deal("run"), good, { practice: true }).ads, undefined); assert.equal(race(deal("run"), good, { which: "b" }).ads, undefined); assert.equal(n(race(deal("run"), { launch: 1, shifts: [] }).state), 0); const street = race(deal("street"), good, { rival: cat.spots[0].racers[0].id }); assert.equal(n(street.state), Number(street.verdict!.won));
  let s = deal("perfect"); const goal = sp.termsOf(s.sponsor.deals[0]).target; for (let i = 0; i < 5; i++) s = race(s).state; assert.equal(n(s), goal, "it stops at the goal"); assert.equal(race(s).ads, undefined); assert.equal(sp.sponsorCalls(s), 1);
  // Pay: once, and the last week ends the contract.
  refuses("not_ready", () => run(deal("win"), "claimSponsor", { deal: `oil-${week}`, week: 0 }, T)); const paid = run(s, "claimSponsor", { deal: `oil-${week}`, week: 0 }, T); assert.deepEqual([paid.deal, paid.reward?.credits, paid.state.sponsor.deals.length, paid.state.sponsor.trust.oil, paid.state.cars[0].fit?.sponsor], [{ brand: "oil", end: "full" }, 1, 0, 1, undefined]); assert.equal(run(paid.state, "claimSponsor", { deal: `oil-${week}`, week: 0 }, T).reward, undefined);
  const long = deal("win", "medium", { n: 7 }), x = sp.termsOf(long.sponsor.deals[0]), half = run(long, "claimSponsor", { deal: `oil-${week}`, week: 0 }, T); assert.deepEqual([half.deal, half.reward?.coins, half.state.sponsor.deals[0].got], [{ brand: "oil" }, x.pay, true]); assert.equal(race(half.state).ads, undefined, "done for this week");
  // A week later: a new goal. What was not collected comes by mail, and so does the end.
  const next = run(half.state, "checkSponsors", {}, T + WEEK).state; assert.deepEqual([next.sponsor.deals[0].week, n(next), next.sponsor.deals[0].got, next.sponsor.deals[0].paid], [1, 0, false, 1]); const late = run(long, "checkSponsors", {}, T + WEEK).state, letter = late.mail.list[0]; assert.deepEqual([letter.kind, letter.gift, late.sponsor.deals[0].paid], ["pay", { coins: x.pay }, 1]); assert.ok(isLetter(letter) && written(letter).brand === "oil");
  const last = { ...next, sponsor: { ...next.sponsor, deals: [{ ...next.sponsor.deals[0], n: 7 }] } }, over = run(last, "checkSponsors", {}, T + 9 * WEEK).state; assert.deepEqual([over.mail.list[0].kind, over.mail.list[0].gift, over.sponsor.deals.length, over.sponsor.trust.oil, over.cars[0].fit?.sponsor], ["deal", { coins: x.pay, credits: 3 }, 0, 1, undefined]);
  const missed = run(deal("win", "medium", { n: 3 }), "checkSponsors", {}, T + 9 * WEEK).state; assert.deepEqual([missed.mail.list.length, missed.mail.list[0].gift, missed.sponsor.trust.oil], [1, undefined, undefined]); for (const l of [...over.mail.list, ...missed.mail.list]) assert.ok(isLetter(l) && written(l).body[1]); const gap = run({ ...missed, ...deal("win", "medium", { week: 1, n: 7 }) }, "claimSponsor", { deal: `oil-${week}`, week: 1 }, T + WEEK); assert.deepEqual([gap.deal?.end, gap.reward?.credits], ["part", undefined]);
  // The sticker moves, comes off when the car goes, and a contract can be ended.
  const d = `oil-${week}`, moved = run(s, "moveSponsor", { deal: d, car: "b" }, T).state; assert.deepEqual([moved.cars.map((c) => c.fit?.sponsor), n(moved)], [[undefined, "oil"], goal]); const sold = run(moved, "sellCar", { car: "b" }, T).state; assert.equal(sold.sponsor.deals.length, 1); assert.equal(sp.wearer(sold.cars, "oil"), undefined); assert.equal(run(sold, "moveSponsor", { deal: d, car: car.id }, T).state.cars[0].fit?.sponsor, "oil");
  const quit = run(one.state, "quitSponsor", { deal: one.state.sponsor.deals[0].id }, T).state; assert.deepEqual([quit.sponsor.deals.length, quit.cars[0].fit?.sponsor, quit.coins], [0, undefined, one.state.coins]); refuses("claimed", () => sign(quit, small)); assert.equal(sign(quit, medium).state.sponsor.deals.length, 1);
  // A Monday letter, backups, garage files and old saves.
  const day = 86_400_000, monday = (() => { let t = T; while (new Date(t).getUTCDay() !== 1) t += day; return t; })(), box = (st2: State) => due({ ...st2, mail: { day: Math.floor(monday / day) - 1, list: [] } }, monday).filter((l) => l.kind === "offer"); assert.equal(box(g).length, 1); assert.ok(isLetter(box(g)[0])); assert.equal(box(one.state).length, 0, "no place, no letter"); assert.equal(box({ ...g, level: 4 }).length, 0);
  assert.deepEqual(readBackup(makeBackup(s, T), T)!.state.sponsor, s.sponsor); for (const change of [(z: State) => { z.sponsor.deals[0].n = 999; }, (z: State) => { z.sponsor.deals[0].brand = "x"; }, (z: State) => { z.sponsor.deals[0].paid = 2; }, (z: State) => { z.cars[1].fit = { sponsor: "oil" }; }, (z: State) => { z.cars[1].fit = { sponsor: "tire" }; }, (z: State) => { z.sponsor.trust = { x: 1 }; }]) { const z = structuredClone(s); change(z); assert.equal(readBackup(makeBackup(z, T), T), null); }
  const pal = readVisit(makeVisit({ ...s, card: "card-1234" }, T)); assert.ok(pal && pal !== "backup"); assert.equal(pal.cars[0].fit?.sponsor, "oil"); const old = structuredClone(g) as Partial<State>; delete old.sponsor; assert.deepEqual(readBackup(makeBackup(old as State, T), T)!.state.sponsor, sp.NO_SPONSORS);
});
test("stickers: ten shops, a sale a day, shiny ones last, a gift once, and boards that hold what you own", () => {
  assert.deepEqual([st.shops.length, st.stickers.length, new Set(st.stickers.map((x) => x.id)).size], [10, 40, 40]); for (const x of st.shops) { assert.equal(x.stickers.filter(st.isShiny).length, 1); assert.ok(st.isShiny(x.stickers[3]) && x.name[0] && x.level >= 1); }
  const spent = (x: st.Souvenirs) => x.stickers.reduce((n, y) => n + (y.coins ?? 0), 0); for (const x of st.shops) { assert.ok(spent(x) > st.STICK.full.coins, "the gift is not a way to earn"); assert.ok(x.stickers[3].credits! > st.STICK.full.credits); }
  const days = new Set(Array.from({ length: 200 }, (_, i) => st.saleOn(T + i * 86_400_000).id)); assert.ok(days.size > 25); assert.ok([...days].every((id) => !st.isShiny(st.sticker(id)))); const sale = st.saleOn(T); assert.ok(st.priceOf(sale, T).coins! <= sale.coins! / 2 + 5);
  const g = game({ level: 20, xp: cat.xpFor(20), coins: 10_000, credits: 20 }), buy = (s: State, id: string, now = T) => run(s, "buySticker", { id, ...st.priceOf(st.sticker(id), now) }, now), [a, b, c, d] = st.shopOf("sari").stickers;
  refuses("sticker_others", () => buy(g, d.id)); refuses("price", () => run(g, "buySticker", { id: a.id, coins: 1 }, T)); refuses("coins", () => buy({ ...g, coins: 0 }, a.id)); refuses("level", () => buy(game({ level: 1, coins: 9000 }), "record")); assert.throws(() => buy(g, "nope"));
  let s = buy(g, a.id).state; assert.equal(s.coins, 10_000 - st.priceOf(a, T).coins!); assert.deepEqual(buy(s, a.id).state, s, "a second click pays nothing"); s = buy(buy(s, b.id).state, c.id).state; const last = buy(s, d.id); assert.deepEqual([last.sticker, last.state.coins - s.coins, last.state.credits - s.credits], [{ id: d.id, full: true }, st.STICK.full.coins, st.STICK.full.credits - d.credits!]);
  assert.deepEqual([last.state.counts.sticker_bought, last.state.counts.sticker_shop, st.fullShops(last.state)], [4, 1, 1]);
  const put = (id: string, more: Partial<st.Stuck> = {}): st.Stuck => ({ id, x: 50, y: 50, size: 100, turn: 0, ...more }), stick = (list: st.Stuck[], x = last.state) => run(x, "stickBoard", { board: "door", list }, T).state;
  s = stick([put(a.id), put(a.id, { x: 10, turn: -30 })]); assert.equal(s.stickers.door.length, 2, "a design can be used twice"); assert.equal(s.counts.sticker_stuck, 2); assert.equal(stick([put(a.id)], s).counts.sticker_stuck, 2); assert.equal(s.coins, last.state.coins);
  for (const bad of [[put("wave")], [put(a.id, { x: 101 })], [put(a.id, { size: 500 })], [put(a.id, { y: 1.5 })], Array.from({ length: 15 }, () => put(a.id))]) refuses("layout", () => stick(bad)); refuses("layout", () => run(s, "stickBoard", { board: "own" as "door", list: [] }, T));
  assert.deepEqual(Object.keys(stick([{ ...put(a.id), extra: 1 } as st.Stuck]).stickers.door[0]).sort(), ["id", "size", "turn", "x", "y"]);
  const { stickers: _, ...before } = structuredClone(s); assert.deepEqual(upgradeSave(before as unknown as State, T).stickers, st.NO_STICKERS); assert.deepEqual(readBackup(makeBackup(s, T), T)?.state.stickers, s.stickers);
  for (const bad of [{ own: ["x"] }, { own: [a.id, a.id] }, { own: [] }, { box: [put("wave")] }, { door: [put(a.id, { size: 1 })] }]) assert.equal(readBackup(makeBackup({ ...s, stickers: { ...s.stickers, ...bad } }, T), T), null);
  const pal = readVisit(makeVisit({ ...s, card: "friend-1234" }, T)); assert.ok(pal && pal !== "backup"); assert.deepEqual(pal.door, s.stickers.door, "a friend sees the door"); const plain = readVisit(makeVisit({ ...g, card: "friend-1234" }, T)); assert.ok(plain && plain !== "backup" && !("door" in plain)); assert.equal(readVisit(makeVisit({ ...s, card: "friend-1234", stickers: { ...s.stickers, door: [put("nope")] } }, T)), null);
});

test("dream cars: pictures that can be made, a fair judge, hints, memory, and a wall that pays once", () => {
  assert.equal(new Set(dr.dreams.map((d) => d.id)).size, neighbors.length * 4); for (const n of neighbors) assert.deepEqual(dr.dreamsOf(n.id).map((d) => d.step), [0, 1, 2, 3]);
  const changed = (d: dr.Dream) => dr.dreamKeys.filter((k) => d.goal[k] !== "standard").length;
  for (const d of dr.dreams) { cat.carModel(d.model); for (const k of dr.dreamKeys) assert.ok(dr.choices(k).some((c) => c.id === d.goal[k]), `${d.id} ${k}`); if (d.step) assert.ok(changed(d) >= changed(dr.dreamsOf(d.who)[d.step - 1]), d.id);
    for (let n = 0; n < 30; n++) for (const seed of [1, 77, 5012]) { const from = dr.startLook(d, seed, n), wrong = dr.wrongIn(d, from).length; assert.ok(wrong >= 3, `${d.id} is not finished at the start`); assert.deepEqual(from, dr.startLook(d, seed, n)); } }
  assert.equal(new Set(dr.dreamPaints.map((p) => p.hex)).size, dr.dreamPaints.length); assert.deepEqual([[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 3], [7, 0]].map(([w, h]) => dr.dreamStars(w, h)), [3, 2, 1, 0, 2, 2, 1, 0]);

  const at = (level: number, more: Partial<State> = {}) => game({ level, xp: cat.xpFor(level), coins: 0, credits: 0, ...more }), id = "sari-1", open = (s: State, memory = false, d = id, now = T) => run(s, "openDream", { id: d, memory }, now).state, goal = dr.dream(id).goal;
  const fit = (s: State, skip = 0) => dr.dreamKeys.slice(skip).reduce((x, key) => run(x, "dressDream", { id: x.dream.open!.id, key, to: dr.dream(x.dream.open!.id).goal[key] }, T).state, s), show = (s: State, now = T) => run(s, "showDream", { id: s.dream.open!.id }, now);
  refuses("level", () => open(at(1))); refuses("level", () => open(at(5), false, "sari-2")); refuses("level", () => open(at(5), false, "mei-1")); refuses("tutorial", () => open(at(5, { tutorial: 0 })));
  const s = open(at(5)); assert.equal(s.dream.open!.until, 0); assert.deepEqual(open(s).dream, s.dream, "asking twice changes nothing"); refuses("dream_open", () => open(s, false, "bagas-1")); refuses("gone", () => run(s, "dressDream", { id, key: "rim", to: "led" }, T)); refuses("ended", () => run(s, "dressDream", { id: "bagas-1", key: "rim", to: "star" }, T));
  const no = show(s); assert.deepEqual([no.dream!.stars, no.reward, no.state.dream.done, no.state.dream.open!.id], [0, undefined, 0, id], "too different: just go on");
  const done = show(fit(s)); assert.deepEqual([done.dream!.stars, done.dream!.wrong, done.state.coins, done.state.dream.open, done.state.dream.wall[id], done.state.dream.done], [3, [], dr.dreamPay(5, 3, false, false).coins, null, { stars: 3, n: 1, at: T }, 1]); assert.deepEqual(done.dream!.dress, goal); assert.equal(run(done.state, "showDream", { id }, T).state.coins, done.state.coins, "a double click pays once");
  assert.deepEqual([done.state.counts.dream_done, done.state.counts.dream_perfect, done.state.counts.dream_memory], [1, 1, undefined]); assert.ok(dr.canDream(done.state, dr.dream("sari-2"))); assert.equal(dr.nextDream(done.state, "sari")!.id, "sari-2");
  // One mistake, and a hint: two stars. The hint names a part that is wrong, and asking for nothing costs the star too.
  const near = run(fit(s), "dressDream", { id, key: "tires", to: "mud" }, T).state, hint = run(near, "hintDream", { id }, T); assert.equal(hint.hint, "tires"); assert.deepEqual(hint.state.dream.open!.hints, ["tires"]); assert.equal(show(near).dream!.stars, 2); assert.equal(show(fit(hint.state)).dream!.stars, 2); const vain = run(fit(s), "hintDream", { id }, T); assert.equal(vain.hint, null); assert.equal(show(vain.state).dream!.stars, 2);
  // From memory: twelve seconds, then two more looks. It pays half as much again.
  const m = open(at(5), true); assert.equal(m.dream.open!.until, T + 12_000); assert.equal(run(m, "peekDream", { id }, T + 5000).state.dream.open!.peeks, 0, "it is still open"); let p = run(m, "peekDream", { id }, T + 13_000).state; assert.deepEqual([p.dream.open!.peeks, p.dream.open!.until], [1, T + 19_000]); p = run(p, "peekDream", { id }, T + 20_000).state; refuses("max", () => run(p, "peekDream", { id }, T + 40_000));
  const mem = show(fit(p)); assert.equal(mem.state.coins, dr.dreamPay(5, 3, true, false).coins); assert.ok(mem.state.coins > done.state.coins); assert.equal(mem.state.counts.dream_memory, 1);
  // Again: half the pay, another start, and the best stars stay. Three a day.
  const twice = show(fit(open(done.state)), T); assert.equal(twice.state.coins - done.state.coins, dr.dreamPay(5, 3, false, true).coins); const worse = show(run(fit(open(done.state)), "dressDream", { id, key: "rim", to: "mesh" }, T).state); assert.deepEqual(worse.state.dream.wall[id], { stars: 3, n: 2, at: T }); assert.equal(worse.dream!.stars, 2);
  const third = show(fit(open(twice.state))).state; refuses("dream_day", () => open(third)); assert.equal(dr.dreamCalls(third, dayOf(T)), false); assert.ok(open(third, false, id, T + 86_400_000).dream.open);
  // The fourth one of a neighbor brings the gift, once.
  const wall = (ids: string[]) => Object.fromEntries(ids.map((x) => [x, { stars: 1, n: 1, at: 1 }])), last = show(fit(open(at(5, { dream: { ...s.dream, open: null, wall: wall(["sari-1", "sari-2", "sari-3"]) } }), false, "sari-4"))); assert.deepEqual([last.dream!.full, last.reward!.credits, last.reward!.coins], [true, 3, dr.dreamPay(5, 3, false, false).coins + 4000]); assert.equal(show(fit(open(last.state, false, "sari-4"))).reward!.credits, undefined);
  const left = run(s, "leaveDream", {}, T).state; assert.deepEqual([left.dream.open, left.dream.done, left.coins], [null, 0, 0]);
  const { dream: _, ...before } = structuredClone(s); assert.deepEqual(upgradeSave(before as unknown as State, T).dream, { seed: s.dare.seed, day: "", done: 0, open: null, wall: {} }); assert.deepEqual(readBackup(makeBackup(p, T), T)?.state.dream, p.dream);
  for (const bad of [{ seed: 0 }, { done: 9 }, { wall: { x: { stars: 1, n: 1, at: 1 } } }, { wall: { [id]: { stars: 4, n: 1, at: 1 } } }, { open: { ...p.dream.open!, peeks: 5 } }, { open: { ...p.dream.open!, dress: { ...goal, rim: "x" } } }, { open: { ...p.dream.open!, hints: ["x"] } }, { open: { ...p.dream.open!, id: "x" } }]) assert.equal(readBackup(makeBackup({ ...p, dream: { ...p.dream, ...bad } } as State, T), T), null, JSON.stringify(bad));
});
test("special guests: who comes, what they ask for, stars, pay, friendship, and a guest book", () => {
  const M = 60_000, own = (model: string, paint: string, more: Partial<OwnedCar> = {}): OwnedCar => ({ ...game().cars[0], id: model, model, paint, dirt: 0, ...more }), town = (level: number, more: Partial<State> = {}) => game({ level, xp: cat.xpFor(level), coins: 0, credits: 0, business: { rows: 1, done: [], plots: { p0: { id: "wash", at: T, level: 1 } } }, ...more }), drive = (s: State, car: string, now = T, n = s.celeb.n) => run(s, "driveCeleb", { n, car }, now);
  // Ten guests with ten favorite places, and in ten visits everybody was here once.
  assert.equal(new Set(celeb.celebs.map((c) => c.home)).size, biz.kinds.length); for (const seed of [1, 7, 12345]) assert.equal(new Set(Array.from({ length: 10 }, (_, n) => celeb.comer(seed, n).id)).size, 10); for (const c of celeb.celebs) assert.ok(cat.validLook(c.look), c.id);
  // Colors as people see them.
  for (const [hex, name] of [["#e02d2d", "red"], ["#a63a2b", "red"], ["#d9601a", "yellow"], ["#cfd63a", "yellow"], ["#a9d8c0", "green"], ["#1557a3", "blue"], ["#8fc9d9", "blue"], ["#d96a9c", "pink"], ["#6b3f73", "pink"], ["#f4f2ea", "white"], ["#24292b", "black"], ["#c0c4c8", null]] as const) assert.equal(celeb.tintOf(hex), name, hex);
  // Every wish can be granted at its level, with a car or a part that is on sale by then, and never two of the same sort.
  const seen = new Set<string>(); for (let level = 3; level <= 60; level++) for (let n = 0; n < 60; n++) { const { must, extra } = celeb.wishOf(level * 31 + 1, n, level); seen.add(must.id); seen.add(extra.id); assert.ok(must.level <= level && extra.level <= level && must.group !== extra.group && extra.group !== "car"); if (must.group === "car") assert.ok(cat.cars.some((c) => c.level < level && must.fits({ model: c.id, paint: c.paint })), must.id); }
  assert.equal(seen.size, celeb.wishes.length, "every wish comes up"); assert.deepEqual(celeb.wishOf(5, 3, 9), celeb.wishOf(5, 3, 9)); for (const w of celeb.wishes) if (w.slot && w.slot !== "rim") assert.ok(cat.parts.some((p) => p.slot === w.slot && p.level < w.level + 1 && w.fits({ model: "vw-beetle-1967", paint: "#ffffff", fit: { [p.slot]: p.id } })), w.id);
  // Nobody comes without a finished business. They wait, and what they ask for stays.
  assert.equal(celeb.celebNow(town(5, { business: biz.NO_BUSINESS }), T), null); assert.equal(celeb.celebNow(town(2), T), null); assert.equal(celeb.celebNow(town(5, { business: { rows: 1, done: [], plots: { p0: { id: "wash", at: T + M, level: 0, work: { to: 1, endsAt: T + M } } } } }), T), null);
  const find = (level: number, ok: (v: celeb.Visit) => boolean) => { for (let n = 0; n < 500; n++) { const s = town(level, { celeb: { seed: 11, n, at: 0, level, day: "", done: 0, book: {} } }), v = celeb.celebNow(s, T)!; if (ok(v)) return { s, v }; } throw new Error("no such guest"); };
  const { s: g, v } = find(6, (x) => x.must.id === "red" && x.extra.id === "low" && x.gem && !x.home); assert.deepEqual(celeb.celebNow({ ...g, level: 30 }, T + 9e8), v, "a higher level does not change the wish"); assert.equal(celeb.celebNow({ ...g, business: { rows: 1, done: [], plots: { p2: { id: v.who.home, at: T, level: 1 }, p0: { id: v.who.home === "wash" ? "bakso" : "wash", at: T, level: 1 } } } }, T)?.plot, "p2", "they go where they like it best");
  const mini = "mini-cooper-1965", blue = own(mini, "#1557a3"), plain = own(mini, "#c8201e", { dirt: 50 }), clean = own(mini, "#c8201e"), all = own(mini, "#c8201e", { fit: { suspension: "low" } }), pay = Math.round((600 * (1 + 0.08 * 5)) / 10) * 10;
  assert.deepEqual([blue, plain, clean, all].map((c) => celeb.starsOf(v, c)), [0, 1, 2, 3]); refuses("wish", () => drive({ ...g, cars: [blue] }, mini)); refuses("ended", () => drive({ ...g, cars: [all] }, mini, T, g.celeb.n + 1)); refuses("fuel", () => drive({ ...g, cars: [{ ...all, fuel: 1 }] }, mini)); refuses("tutorial", () => drive({ ...g, cars: [all], tutorial: 0 }, mini));
  const one = drive({ ...g, cars: [plain] }, mini), three = drive({ ...g, cars: [all] }, mini); assert.deepEqual([one.reward?.coins, one.reward?.credits, one.ride?.stars, one.state.counts.celeb_perfect], [pay, undefined, 1, undefined]); assert.deepEqual([three.reward?.coins, three.reward?.credits, three.ride?.bonds, three.state.counts.celeb_perfect], [Math.round((600 * 1.4 * 1.8) / 10) * 10 + 1500, 2, [3], 1], "three stars make a new friend at once");
  assert.equal(three.state.cars[0].fuel, tank(all).cap - 2); assert.ok(three.state.cars[0].dirt! > 0); assert.deepEqual(three.state.celeb.book[v.who.id], { hearts: 3, rides: 1, best: 3, at: T, car: { model: mini, paint: "#c8201e", fit: { suspension: "low" } } }); const twice = drive(three.state, mini, T, g.celeb.n); assert.equal(twice.reward, undefined); assert.equal(twice.state.coins, three.state.coins, "a double click drives once");
  // The next one comes later, and after five rides tomorrow. Waving costs nothing.
  assert.equal(celeb.celebNow(three.state, T + 39 * M), null); assert.equal(celeb.celebNow(three.state, T + 40 * M)?.n, g.celeb.n + 1); const wave = run(g, "waveCeleb", { n: g.celeb.n }, T).state; assert.equal(wave.coins, 0); assert.equal(celeb.celebNow(wave, T + 9 * M), null); assert.ok(celeb.celebNow(wave, T + 10 * M)); assert.equal(run(wave, "waveCeleb", { n: g.celeb.n }, T + 11 * M).state.celeb.n, wave.celeb.n);
  assert.equal(celeb.nextVisit(5, T), (Math.floor(T / 864e5) + 1) * 864e5); const fifth = drive({ ...g, cars: [all], celeb: { ...g.celeb, day: dayOf(T), done: 4 } }, mini).state; assert.equal(fifth.celeb.done, 5); assert.equal(fifth.celeb.at % 864e5, 0);
  // A worse ride keeps the photo of the best one, hearts add up, and each friendship pays once.
  const met = (hearts: number) => ({ ...g, cars: [plain], celeb: { ...g.celeb, book: { [v.who.id]: { hearts, rides: hearts, best: 3, at: 5, car: { model: mini, paint: "#ffffff" } } } } }); const old = drive(met(6), mini); assert.deepEqual([old.ride?.hearts, old.ride?.bonds, old.reward?.coins], [7, [], pay]); assert.equal(old.state.celeb.book[v.who.id].car.paint, "#ffffff"); assert.deepEqual(drive(met(7), mini).reward?.credits, 2); assert.equal(celeb.bestFriends(drive(met(14), mini).state), 1); assert.deepEqual(celeb.bondGift(2, 9).map((b) => b.at), [3, 8]);
  const fan = find(6, (x) => x.home).v; assert.equal(celeb.celebPay(fan, 1, 1).coins, 750); assert.equal(celeb.celebPay({ home: false, gem: true }, 2, 1).credits, undefined);
  // Saves of before, and a backup that was tampered with.
  const { celeb: _, ...before } = structuredClone(g); assert.deepEqual(upgradeSave(before as unknown as State, T).celeb, { seed: g.dare.seed, n: 0, at: 0, level: 6, day: "", done: 0, book: {} }); assert.deepEqual(readBackup(makeBackup(three.state, T), T)?.state.celeb, three.state.celeb);
  const good = three.state.celeb.book[v.who.id]; for (const bad of [{ seed: 0 }, { n: -1 }, { book: { nobody: good } }, { book: { raka: { ...good, best: 4 } } }, { book: { raka: { ...good, hearts: 9 } } }, { book: { raka: { ...good, car: { model: "x", paint: "#ffffff" } } } }]) assert.equal(readBackup(makeBackup({ ...three.state, celeb: { ...three.state.celeb, ...bad } } as State, T), T), null, JSON.stringify(bad));
});
test("the passport: every place is stamped once, a full page pays once, and old saves keep where they were", () => {
  const g = game({ level: 20, coins: 0, credits: 0, xp: cat.xpFor(20) }), city = stampPage("city"), stamp = (s: State, ...list: string[]) => run(s, "stamp", { places: list }, T), see = (s: State, place: string) => run(s, "visit", { place }, T).state;
  assert.equal(places2.length, 48); assert.equal(new Set(places2.map((p) => p.id)).size, 48); assert.equal(covers.at(-1)!.at, 48); assert.equal(passportCalls(g), 0); refuses("not_ready", () => stamp(g, "city:rina")); refuses("not_ready", () => stamp(g, "town:city"));
  // Going there, the stamp, and no second pay.
  let s = see(see(g, "junkyard"), "junkyard"); assert.deepEqual(s.passport.been, ["city:junkyard"]); assert.equal(freshIn(s, city).length, 1); const one = stamp(s, "city:junkyard", "city:junkyard"); assert.deepEqual([one.state.coins, one.reward?.xp, one.state.counts.stamp_made, one.state.passport.stamps["city:junkyard"]], [city.each.coins, city.each.xp, 1, T]);
  assert.equal(stamp(one.state, "city:junkyard").reward, undefined); refuses("not_ready", () => run(one.state, "claimStamps", { page: "city" }, T)); refuses("level", () => see(game({ level: 1 }), "junkyard")); for (const id of ["x", "expo", "town:city"]) refuses("gone", () => see(g, id));
  for (const n of neighbors) s = see(s, n.id); for (const id of [DEALER, HALL, CAFE]) s = see(s, id); assert.equal(freshIn(s, city).length, 10);
  const e = (() => { let t = T; while (!expoNow(t)) t += 3_600_000; return { n: expoNow(t)!.n, t }; })(); s = run(s, "enterExpo", { n: e.n, car: s.cars[0].id }, e.t).state; const all = stamp(s, ...city.places.map((p) => p.id)); assert.equal(all.state.coins, 11 * city.each.coins); assert.equal(bookPage(all.state, city), "ready"); assert.equal(passportCalls(all.state), 1);
  const paid = run(all.state, "claimStamps", { page: "city" }, T); assert.deepEqual([paid.reward?.coins, paid.reward?.credits, paid.state.counts.passport_page], [city.coins, city.credits, 1]); assert.equal(run(paid.state, "claimStamps", { page: "city" }, T).reward, undefined); assert.equal(coverOf(stamped(paid.state)).id, "blue");
  // Towns and stars follow from the story, streets from the races there.
  const road = roadOf(7, "easy"), hard = roadOf(7, "hard"), jakarta = stampSpot("town:city"), first = { ...g, story: { seed: 7, done: { easy: 1, medium: 0, hard: 0 } } }; assert.deepEqual([passportCalls(first), starsOf(first, jakarta)], [1, 0]); const won = { ...first, story: { seed: 7, done: { easy: road.chapters[0].length, medium: 0, hard: hard.chapters[0].length } } }; assert.deepEqual([passportCalls(won), starsOf(won, jakarta)], [1, 2]);
  const end = { ...first, story: { seed: 7, done: { easy: road.races.length, medium: 0, hard: 0 } } }; assert.equal(freshIn(end, stampPage("one")).length + freshIn(end, stampPage("two")).length, 20); assert.equal(freshIn({ ...g, street: { coffee: 1 } }, stampPage("street")).length, 1);
  // A long trip counts when it is collected, an errand never.
  const trip = (delivery: string, ride?: string[]) => run({ ...g, trips: [{ id: "t", delivery, car: "x", startedAt: 0, endsAt: 1, coins: 1, xp: 1, ...(ride && { ride }) }] } as State, "collectDelivery", { trip: "t" }, T).state.passport.been; assert.deepEqual(trip("bali", ["a"]), ["trip:bali"]); assert.deepEqual(trip("pizza"), []);
  // The adventure map: the last step of a part.
  for (let turn = 0; turn < cat.trails.length; turn++) { const now = cat.TRAIL.start + turn * cat.TRAIL.ms + 5, trail = trailOf(turn), boss = trail.steps[9][0], at = { ...g, trail: { season: turn, picks: Array(9).fill(0) }, cars: [{ ...g.cars[0], tune: Object.fromEntries(cat.tunes.map((x) => [x.id, 5])) }] } as State; assert.ok(boss.boss);
    const pw = carPower(at.cars[0]), on = run(at, "openRace", { id: "r", car: at.cars[0].id, rival: boss.boss!, practice: false, seed: 7 }, now).state, out = run(on, "finishRace", { id: "r", inputs: perfectRun(7, pw) }, now); assert.ok(out.verdict!.won); assert.deepEqual(out.state.passport.been, [`map:${cat.trails[turn].id}-0`]); }
  // Everything can be reached, and there is no page without a place.
  assert.deepEqual(stampPages.map((p) => p.places.length), [11, 5, 3, 10, 10, 9]); for (const p of places2) assert.ok(p.art && p.name[0].length <= 18 && p.level <= 20, p.id);
  // Saves from before, and backups that were tampered with.
  const { passport: _, ...old } = structuredClone({ ...g, hood: { ...g.hood, friends: { rina: 2 } }, trail: { season: 1, picks: Array(21).fill(0) } }); assert.deepEqual(upgradeSave(old as unknown as State, T).passport, { been: ["city:rina", "map:peak-0", "map:peak-1"], stamps: {}, done: [] });
  assert.deepEqual(readBackup(makeBackup(paid.state, T), T)?.state.passport, paid.state.passport); for (const bad of [{ been: ["x"] }, { been: ["city:rina", "city:rina"] }, { stamps: { x: 1 } }, { stamps: { "city:rina": 0 } }, { done: ["x"] }, { done: ["city", "city"] }, { stamps: null }] as unknown as Partial<State["passport"]>[]) assert.equal(readBackup(makeBackup({ ...paid.state, passport: { ...paid.state.passport, ...bad } }, T), T), null);
});
test("the photo album: a photo fills every place it fits, and a full page pays once", () => {
  const place = { x: 0, y: 0, turn: 0 as const }, five = cat.rarities.map((r, i) => ({ id: `car${i}`, model: cat.allCars.find((c) => c.rarity === r.id)!.id, paint: "#ffffff", place: i < 3 ? place : null })), g = game({ cars: five, coins: 0, credits: 0 });
  let n = 0; const shoot = (x: State, shot: Partial<Shot>, now = T) => run(x, "snap", { id: `photo-${String(++n).padStart(4, "0")}`, shot: { kind: "garage", shape: "square", mood: "day", me: false, ...shot } as Shot }, now), town = (car: string, to: PlaceId): Partial<Shot> => ({ kind: "car", car, place: to });
  const one = shoot(g, { shape: "wide", me: true }), first = page("first"); assert.deepEqual(one.pages, ["first", "light", "crowd", "climate"]); assert.equal(filled(one.state, first), 3); assert.equal(photoIn(one.state, first, first.slots[0]), "photo-0001"); assert.equal(pageState(one.state, first), "open"); refuses("not_ready", () => run(one.state, "claimPage", { page: "first" }, T));
  assert.deepEqual(run(one.state, "snap", { id: "photo-0001", shot: { kind: "garage", shape: "square", mood: "night", me: false } }, T).state.counts.photo_taken, 1, "one photo counts once");
  const two = shoot(one.state, town("car0", "city")); assert.deepEqual(two.pages, ["first", "west", "rare"]); assert.equal(two.state.counts.car_photo, 1); assert.equal(pageState(two.state, first), "ready"); assert.equal(pagesReady(two.state), 1); assert.deepEqual(shoot(two.state, { mood: "day" }).pages, [], "the first photo keeps its place");
  const paid = run(two.state, "claimPage", { page: "first" }, T); assert.deepEqual([paid.state.coins, paid.state.credits], [first.coins, first.credits]); assert.equal(pageState(paid.state, first), "claimed"); assert.equal(run(paid.state, "claimPage", { page: "first" }, T).reward, undefined); assert.equal(paid.state.counts.album_page, 1);
  // Everything can be filled, the holidays on the days they are.
  let s = two.state; for (const mood of photoMoods) s = shoot(s, { mood }).state; for (const to of photoPlaces) s = shoot(s, town("car1", to)).state; for (const c of five) s = shoot(s, town(c.id, "bay")).state; for (const c of climatesAhead(T)) s = shoot(s, {}, c.start).state;
  assert.equal(filled(s, page("crowd")), 1, "three cars stand in the garage"); s = shoot({ ...s, cars: Array.from({ length: 10 }, (_, i) => ({ ...five[0], id: `m${i}`, place })) }, {}).state; for (const day of ["2026-12-25", "2027-03-09", "2027-08-17"]) s = shoot(s, {}, Date.parse(day)).state;
  assert.deepEqual(pages.filter((p) => pageState(s, p) !== "ready").map((p) => p.id), []); for (const p of pages) s = run(s, "claimPage", { page: p.id }, T).state; assert.equal(pagesReady(s), 0); assert.ok(hasTitle(s, titles.find((x) => x.id === "album-all")!));
  assert.equal(new Set(slotKeys).size, slotKeys.length); assert.equal(photoPlaces.length, 20);
  for (const bad of [town("nobody", "city"), town("car0", "moon" as PlaceId), { shape: "round" }, { mood: "noon" }, { me: 1 }, { kind: "cat" }] as Partial<Shot>[]) refuses("gone", () => shoot(g, bad)); refuses("gone", () => run(g, "snap", { id: "x", shot: { kind: "garage", shape: "square", mood: "day", me: true } }, T));
  const { album: _, ...old } = structuredClone(s); assert.deepEqual(upgradeSave(old as State, T).album, NO_ALBUM); assert.deepEqual(readBackup(makeBackup(two.state, T), T)?.state.album, two.state.album);
  for (const bad of [{ done: ["x"] }, { done: ["first", "first"] }, { slots: { "first.x": "photo-0001" } }, { slots: { "first.car": "../x" } }, { slots: null }] as unknown as Partial<State["album"]>[]) assert.equal(readBackup(makeBackup({ ...two.state, album: { ...two.state.album, ...bad } }, T), T), null);
});
test("the Ferrari dealer: five Ferraris, other ones every week, for the price on the card", () => {
  const week = weekOf(T), seen = new Set<string>(); assert.deepEqual(pairs.flat().sort(), cat.allCars.filter((c) => c.name.startsWith("Ferrari ")).map((c) => c.id).sort(), "every Ferrari of the game, and nothing else"); assert.equal(pairs.length, DEALER_SLOTS);
  for (let w = weekOf(Date.UTC(2026, 11, 27)); w < 60 + weekOf(Date.UTC(2026, 11, 27)); w++) {
    const now = lineup(w), next = lineup(w + 1); assert.deepEqual(lineup(w), now); assert.equal(new Set(now.map((o) => o.model)).size, DEALER_SLOTS); assert.equal(new Set(now.map((o) => o.paint)).size, DEALER_SLOTS, "five paints"); assert.equal(now.filter((o) => o.rim).length, 2, "two come with other rims");
    assert.ok(now.every((o) => !o.rim || cat.rims.some((r) => r.id === o.rim && r.id !== "standard"))); assert.ok(next.filter((o) => now.some((x) => x.model === o.model)).length <= 1, "at most one stays"); assert.ok(!next.some((o) => now.some((x) => x.model === o.model && x.paint === o.paint)), "and it gets another paint");
    for (const o of now) seen.add(o.model); const prices = now.map((o) => cat.carModel(o.model).price); assert.deepEqual([...prices].sort((a, b) => a - b), prices, "from cheap to dear");
  }
  assert.equal(seen.size, 10, "all of them come by"); assert.equal(dealerNow(T).ends, weekEnd(week)); assert.equal(lineup(week - 500).length, DEALER_SLOTS, "a clock that is far behind does no harm");
  const room = showroom(lineup(week)); assert.equal(conflicts({ ...game(), lot: room.lot, items: room.items, cars: room.cars }).size, 0, "nothing in the showroom overlaps");
  const [o] = lineup(week), m = cat.carModel(o.model), rich = { ...game(), level: 20, xp: cat.xpFor(20), coins: m.price + 5 }, ask = { id: "d1", model: o.model, paint: o.paint };
  const out = run(rich, "dealerBuy", ask, T), c = out.state.cars.at(-1)!; assert.equal(out.state.coins, 5); assert.deepEqual([c.id, c.model, c.paint, c.rim], ["d1", o.model, o.paint, o.rim]); assert.ok(out.state.known.includes(o.model)); assert.ok(readBackup(makeBackup(out.state, T), T)); assert.equal(run(out.state, "dealerBuy", ask, T).state.cars.length, out.state.cars.length, "twice is once");
  const dressed = lineup(week).find((x) => x.rim)!, d = run({ ...rich, coins: 1e6 }, "dealerBuy", { id: "d2", model: dressed.model, paint: dressed.paint }, T).state; assert.equal(d.coins, 1e6 - cat.carModel(dressed.model).price, "the rims are free"); assert.deepEqual(d.cars.at(-1)!.rims, [dressed.rim]);
  refuses("level", () => run({ ...rich, level: m.level - 1 }, "dealerBuy", ask, T)); refuses("coins", () => run({ ...rich, coins: m.price - 1 }, "dealerBuy", ask, T)); refuses("dealer", () => run(rich, "dealerBuy", { ...ask, paint: "#123456" }, T));
  refuses("dealer", () => run(rich, "dealerBuy", { ...ask, model: pairs.flat().find((x) => !lineup(week).some((y) => y.model === x))! }, T)); const late = Date.UTC(2027, 0, 5), then = lineup(weekOf(late) - 1)[0]; refuses("dealer", () => run(rich, "dealerBuy", { id: "d3", model: then.model, paint: then.paint }, late));
});
test("liveries: paid once for the whole garage, coins for simple ones and gems for rare ones", () => {
  assert.equal(new Set(liveries.map((l) => l.id)).size, liveries.length); for (const l of liveries) assert.ok(!l.coins !== !l.credits && l.level >= 1 && l.level <= cat.MAX_LEVEL, l.id);
  const base = game({ level: 5, coins: 20000, credits: 60 }), s = { ...base, cars: [...base.cars, { ...structuredClone(base.cars[0]), id: "second", place: null }] } as State, car = s.cars[0].id, on = (st: State, livery: string, c = car) => run(st, "fitLivery", { car: c, livery }, T).state;
  const a = on(s, "stripes"); assert.equal(a.coins, s.coins - 600); assert.equal(a.credits, s.credits); assert.equal(a.cars[0].fit?.livery, "stripes"); assert.equal(a.counts.livery_on, 1); assert.deepEqual(on(a, "stripes"), a); const both = on(a, "stripes", "second"); assert.equal(both.coins, a.coins, "the second car wears it for free");
  const g = on(a, "kawung"); assert.equal(g.credits, a.credits - livery("kawung").credits!); assert.equal(g.coins, a.coins); const off = on(g, "standard"); assert.equal(off.cars[0].fit?.livery, undefined); assert.equal(on(off, "kawung").credits, off.credits, "still yours after taking it off");
  refuses("level", () => on(s, "holo")); refuses("coins", () => on({ ...s, coins: 1 }, "stripes")); refuses("credits", () => on({ ...s, credits: 1 }, "kawung")); refuses("gone", () => on(s, "stripes", "nope")); assert.throws(() => on(s, "nope"));
  assert.ok(readBackup(makeBackup(both, T), T)); for (const word of ["nope", "my:short:wrap:100:0:0:0", "lip"]) assert.equal(readBackup(makeBackup({ ...a, cars: [{ ...a.cars[0], fit: { livery: word } }] }, T), T), null, word); assert.equal(readBackup(makeBackup({ ...a, liveries: ["nope"] }, T), T), null);
  const { liveries: _, prints: __, ...rest } = game(); const old = upgradeSave(structuredClone(rest) as State, T); assert.deepEqual([old.liveries, old.prints], [[], []]);
});
test("liveries: a picture of the player goes on the car, into the backup, and not to friends", () => {
  const s = game(), car = s.cars[0].id, own = (picture: string, more: Partial<Own> = {}): Own => ({ picture, way: "wrap", size: 100, right: 0, down: 0, mirrored: false, ...more }), id = "picture-1", word = ownWord(own(id)), png = "data:image/png;base64,iVBORw0KGgo=";
  assert.deepEqual(readOwn(ownWord(own(id, { way: "sticker", size: 140, right: -20, down: 8, mirrored: true }))), own(id, { way: "sticker", size: 140, right: -20, down: 8, mirrored: true })); assert.equal(readOwn("stripes"), null);
  for (const bad of [own(id, { size: LIMITS.size[1] + 5 }), own(id, { right: 0.5 }), own(id, { way: "nope" as Own["way"] }), own("a:b")]) assert.throws(() => readOwn(ownWord(bad)));
  assert.equal(labelOf("Livery_naga  merah.final.PNG"), "Livery naga merah.final"); assert.equal(labelOf("<<>>.png"), "Livery"); assert.equal(labelOf("a".repeat(90) + ".jpg").length, 24);
  const add = (st: State, i: string, name = "naga") => run(st, "addPrint", { car, print: { id: i, name }, livery: ownWord(own(i)) }, T).state, a = add(s, id); assert.equal(a.cars[0].fit?.livery, word); assert.deepEqual(a.prints, [{ id, name: "naga" }]); assert.deepEqual([a.coins, a.credits], [s.coins, s.credits], "free"); assert.deepEqual(add(a, id), a);
  const moved = run(a, "fitLivery", { car, livery: ownWord(own(id, { size: 150 })) }, T).state; assert.equal(readOwn(moved.cars[0].fit?.livery)?.size, 150); refuses("gone", () => run(s, "fitLivery", { car, livery: word }, T)); refuses("gone", () => add(s, id, "")); refuses("gone", () => run(s, "addPrint", { car, print: { id, name: "x" }, livery: ownWord(own("picture-2")) }, T));
  // A drawing on a pattern is remembered as one, also when no car wears it.
  const net = run(s, "addPrint", { car, print: { id, name: "pola" }, livery: ownWord(own(id, { way: "net" })) }, T).state; assert.deepEqual(net.prints, [{ id, name: "pola", net: true }]); assert.deepEqual(readBackup(makeBackup(net, T, { [id]: png }), T)?.state.prints, net.prints);
  let many = a; for (let i = 2; i <= PRINTS; i++) many = add(many, `picture-${i}`); refuses("prints", () => add(many, "picture-99")); const less = run(many, "dropPrint", { id: `picture-${PRINTS}` }, T).state; assert.equal(less.prints.length, PRINTS - 1); assert.equal(less.cars[0].fit?.livery, undefined, "the paint shows again"); assert.equal(run(a, "dropPrint", { id: "picture-7" }, T).state.cars[0].fit?.livery, word);
  const back = readBackup(makeBackup(a, T, { [id]: png }), T); assert.deepEqual(back?.pictures, { [id]: png }); assert.deepEqual(back?.state.prints, a.prints); assert.equal(back?.state.cars[0].fit?.livery, word); for (const x of ["data:text/html;base64,PGI+", "javascript:1", "data:image/svg+xml;base64,AAAA", `data:image/png;base64,${"A".repeat(300_000)}`]) { const b = readBackup(makeBackup(a, T, { [id]: x }), T); assert.ok(b); assert.equal(b.pictures, undefined, x.slice(0, 30)); } assert.equal(readBackup(makeBackup(a, T, { "other-one": png }), T)?.pictures, undefined);
  const seen = readVisit(makeVisit({ ...a, card: "card-1234" }, T)); assert.ok(seen && seen !== "backup"); assert.equal(seen.cars[0].fit?.livery, undefined); const made = readVisit(makeVisit({ ...run(a, "fitLivery", { car, livery: "stripes" }, T).state, card: "card-1234" }, T)); assert.ok(made && made !== "backup"); assert.equal(made.cars[0].fit?.livery, "stripes");
});

test("the speedometer follows the car through its gears", () => {
  assert.equal(new Set(cat.allCars.map((c) => c.top)).size, cat.allCars.length, "every car has a top speed of its own"); assert.ok(cat.allCars.every((c) => c.top >= 80 && c.top <= 360)); assert.equal(cat.topAt("ferrari-f40-1987", 5), 400); assert.ok(cat.allCars.every((c) => cat.topAt(c.id, 5) <= cat.MAX_TOP && cat.topAt(c.id, 5) > cat.topAt(c.id)), "no needle goes past the end of the dial");
  for (const c of cat.allCars) {
    const power = cat.powerAt(c.id), full = [1, 2, 3].map((g) => 0.8 * gearMs(power, g)), shifts = full.map((_, i) => 1000 + full.slice(0, i + 1).reduce((a, b) => a + b)), at = (now: number, s = shifts) => speedAt(power, c.top, { launch: 1000, shifts: s.filter((x) => x <= now) }, now);
    assert.equal(at(500), 0); assert.equal(at(1000), 0, "it starts from a standstill"); let before = 0;
    for (let now = 1000; now < shifts[2] + 1500; now += 16) { const v = at(now); assert.ok(v >= before && v - before < c.top * 0.02, `${c.id} never jumps or drops`); before = v; }
    assert.ok(before > c.top * 0.85 && before <= c.top, `${c.id} finishes near its top speed`);
    assert.ok(at(9000, []) < c.top * 0.33, "first gear alone is slow"); const early = [shifts[0] - 900, shifts[1], shifts[2]]; assert.ok(at(early[0] + 100, early) < at(early[0] + 900), "shifting too early costs speed");
  }
});

test("own songs get a readable name and follow each other around", () => {
  assert.equal(songName("Lagu_Favorit__ku.mp3"), "Lagu Favorit ku"); assert.equal(songName("Vol. 2.MP3"), "Vol. 2"); assert.equal(songName(".mp3"), "Lagu"); assert.equal(songName("x".repeat(200)).length, 80);
  assert.deepEqual(["a", "b", "c", "gone", null].map((x) => songAfter(["a", "b", "c"], x)), ["b", "c", "a", "a", "a"]); assert.equal(songAfter(["a"], "a"), "a"); assert.equal(songAfter([], "a"), null);
  assert.equal(clock(187.6), "3:07");
});

test("the announcer counts before every green light, and every car has an engine of its own", () => {
  const pauses = new Set<number>();
  for (let seed = 1; seed < 3000; seed++) { const { green } = course(seed), [one, two, three] = countAt(green), pause = green - three; assert.ok(one >= 99.9 && two - one >= 440 && Math.abs(three - two - (two - one)) < 0.01 && pause >= 479 && pause <= 1001, `${green}: ${one} ${two} ${three}`); pauses.add(Math.round(pause / 50)); }
  assert.ok(pauses.size >= 9, "the pause before go keeps changing");
  assert.deepEqual(Object.keys(motors).sort(), cat.allCars.map((c) => c.id).sort()); assert.equal(new Set(Object.values(motors).map((m) => JSON.stringify(m))).size, cat.allCars.length, "no two sound the same");
  for (const m of Object.values(motors)) { const { real, imag } = overtones(m), of = (n: number) => Math.hypot(real[n], imag[n]); assert.ok([...real, ...imag].every(Number.isFinite) && of(m.cylinders) > of(m.cylinders + 1), "the firing note leads"); assert.ok(turns(m, 0.15) < 1000 && Math.round(turns(m, 1)) === m.red); }
  const lumpy = (id: string) => { const { real, imag } = overtones(motors[id]); return Math.hypot(real[4], imag[4]) + Math.hypot(real[2], imag[2]); }; assert.ok(lumpy("dodge-charger-1969") > 2 * lumpy("ferrari-f40-1987"), "the American V8 rumbles");
  for (const f of ["count", "cheer", "crowd"]) assert.ok(readFileSync(new URL(`../../public/sound/${f}.mp3`, import.meta.url)).length > 10_000);
});

test("every race pays XP, a win about four times as much as a loss", () => {
  const s0 = game({ level: 9, xp: cat.xpFor(9), coins: 5000 }), car = s0.cars[0].id, power = carPower(s0.cars[0]);
  const race = (st: State, rival: string, win: boolean, practice = false) => { const o = run(run(ready(st), "openRace", { id: "r", car, rival, practice, seed: 7 }, T).state, "finishRace", { id: "r", inputs: win ? perfectRun(7, power) : { launch: 1, shifts: [] } }, T); return { ...o, gained: o.state.xp - st.xp }; };
  for (const [rival, win] of [["sari", cat.RACE.xp], [cat.spots[0].racers[0].id, cat.STREET.xp]] as const) { const lost = race(s0, rival, false); assert.equal(lost.gained, cat.lossXp(win)); assert.equal(lost.state.coins, s0.coins, "a loss pays no coins"); const won = race(s0, rival, true); assert.ok(won.verdict!.won); assert.equal(won.gained, win); assert.ok(won.gained >= 3.5 * lost.gained); }
  assert.equal(race({ ...s0, street: { [cat.spots[0].id]: 1 } }, cat.spots[0].racers[0].id, false).gained, cat.lossXp(cat.STREET.rematchXp));
  let s: State = s0; for (let k = 0; k < cat.PRACTICE.perDay; k++) { const o = race(s, "sari", k % 2 === 0, true); assert.equal(o.gained, k % 2 ? cat.lossXp(cat.PRACTICE.xp) : cat.PRACTICE.xp); s = o.state; }
  const over = race(s, "sari", true, true); assert.equal(over.gained, 0, "practice is free, so it stops paying"); assert.equal(over.reward, undefined); assert.equal(race(s, "sari", true).gained, cat.RACE.xp); assert.ok(readBackup(makeBackup(s, T), T));
  const near = race({ ...s0, xp: cat.xpFor(10) - 1 }, "sari", false); assert.deepEqual(near.reward?.levels, [10], "a loss can raise the level too"); assert.equal(near.state.level, 10);
});
test("the golden chest: free every two hours, once per click, with the chances shown", () => {
  const s = game({ level: 4, xp: cat.xpFor(4) }), open = (st: State, id: string, at: number, seed = 5) => run(st, "openChest", { id, seed }, at); assert.equal(chestWait(s, T), 0); assert.equal(chestWait(newGame("Budi", id), T), 0);
  refuses("tutorial", () => open(newGame("Budi", id), "a", T));
  const one = open(s, "a", T); assert.ok(one.chest); assert.ok(one.reward!.coins! >= cat.chestCoins(4)); assert.equal(one.state.xp - s.xp, cat.CHEST.xp); assert.equal(chestWait(one.state, T), cat.CHEST.ms); assert.equal(cat.CHEST.ms, 7_200_000);
  assert.deepEqual(open(one.state, "a", T + 5).state, one.state, "a repeated click opens once"); refuses("not_ready", () => open(one.state, "b", T + cat.CHEST.ms - 1)); assert.ok(open(one.state, "b", T + cat.CHEST.ms).chest);
  assert.equal(chestWait(one.state, T - 86_400_000), 0, "a clock that went back does not lock it");
  assert.equal(cat.chestBonuses.reduce((a, b) => a + b.chance, 0), 100); const seen: Record<string, number> = {}, N = 20000;
  for (let k = 0; k < N; k++) { const b = drawBonus(k * 7919 + 13); seen[b.id] = (seen[b.id] ?? 0) + 1; } for (const b of cat.chestBonuses) assert.ok(Math.abs((seen[b.id] / N) * 100 - b.chance) < 1.2, `${b.id} ${seen[b.id]}`);
  for (const b of cat.chestBonuses) { let seed = 1; while (drawBonus(seed).id !== b.id) seed++; const o = open(s, "z", T, seed); assert.equal(o.chest!.bonus, b.id); assert.equal(o.state.coins - s.coins, cat.chestCoins(4) * (1 + (b.times ?? 0))); assert.equal(o.state.credits - s.credits, b.credits ?? 0); assert.equal(o.state.can - s.can, b.fuel ?? 0); }
  assert.ok(cat.chestBonuses.reduce((a, b) => a + (b.chance * (b.credits ?? 0)) / 100, 0) <= 0.1, "gems stay hard to collect");
  const { chest: _, ...old } = game(); assert.deepEqual(upgradeSave(structuredClone(old) as State, T).chest, { at: 0, last: "" }); assert.ok(readBackup(makeBackup(one.state, T), T)); assert.equal(readBackup(makeBackup({ ...one.state, chest: { at: "x", last: "" } } as unknown as State, T), T), null);
});
test("every car has a category, and a dearer car is never in a lower one", () => {
  const rank = (c: cat.CarModel) => cat.rarities.findIndex((r) => r.id === c.rarity), byPrice = [...cat.allCars].sort((a, b) => a.price - b.price); assert.deepEqual(cat.rarities.map((r) => r.id), ["common", "uncommon", "rare", "epic", "legendary"]);
  byPrice.forEach((c, i) => { assert.ok(rank(c) >= 0, c.id); if (i) assert.ok(rank(c) >= rank(byPrice[i - 1]), c.id); }); const n = cat.rarities.map((r) => cat.cars.filter((c) => c.rarity === r.id).length); assert.ok(n.every((x, i) => x > 0 && (!i || x <= n[i - 1])), `${n}`);
});
test("five seasons of three days follow each other, and each one raises the pay for its own work", () => {
  const D = 86_400_000, start = CLIMATE.start, day = (id: ClimateId) => start + climates.findIndex((c) => c.id === id) * CLIMATE.days * D + 5000; assert.equal(climates.length, 5); assert.equal(new Set(climates.map((c) => c.id)).size, 5);
  assert.equal(climateNow(start).climate.id, "rain"); assert.equal(climateNow(start + 3 * D - 1).climate.id, "rain"); assert.equal(climateNow(start + 3 * D).climate.id, "dry"); assert.equal(climateNow(start - 1).climate.id, "spring", "dates before the first one work too"); assert.equal(climateNow(start + 15 * D).climate.id, "rain");
  const ahead = climatesAhead(T); assert.equal(new Set(ahead.map((x) => x.climate.id)).size, 5); ahead.forEach((x, i) => { assert.equal(x.end - x.start, 3 * D); if (i) assert.equal(x.start, ahead[i - 1].end); }); assert.ok(ahead[0].start <= T && T < ahead[0].end);
  const ids = { job: cat.jobs, delivery: cat.deliveries, tour: cat.tours }; for (const c of climates) { for (const x of c.pays.ids ?? []) assert.ok(ids[c.pays.kind].some((k) => k.id === x), x); }
  for (const j of cat.jobs) assert.equal(climates.filter((c) => inSeason(day(c.id), "job", j.id)).length, 1, `${j.id} has one season`);
  const s = game({ level: 9, coins: 5000 }), work = (id: ClimateId) => run(s, "startJob", { id: "r", job: "rinse", bay: bay(s) }, day(id)).state.runs[0].coins; assert.equal(work("rain"), Math.round(rinse.coins * 1.25)); assert.equal(work("dry"), rinse.coins);
  const send = (id: ClimateId) => run(s, "startDelivery", { id: "t", delivery: "pizza", car: s.cars[0].id }, day(id)).state.trips[0].coins; assert.equal(send("autumn"), seasonPay(day("autumn"), "delivery", "pizza", 70)); assert.equal(send("autumn"), 88); assert.equal(send("rain"), 70);
  const ride = (id: ClimateId) => { const g = guestsOn(dayOf(day(id)))[0], t = cat.tours[0], out = run(s, "startTour", { id: "t", tour: t.id, car: s.cars[0].id, guests: [g.id] }, day(id)).state.trips[0].coins; return out / fareOf(t, g, s.cars[0]); }; assert.ok(Math.abs(ride("spring") - 1.25) < 0.01); assert.equal(ride("snow"), 1);
  const begun = run(s, "startJob", { id: "r", job: "rinse", bay: bay(s) }, day("rain")).state; assert.equal(run(begun, "collect", { run: "r" }, day("rain") + rinse.ms).reward?.coins, 44 + cat.quickPay(44), "the pay is fixed when the work begins");
});

test("mastery: a job done often pays a bonus once, and more from then on", () => {
  assert.deepEqual(Object.keys(TIMES), cat.jobs.map((j) => j.id)); assert.equal(levelNames.length, MASTERY_MAX + 1);
  for (const j of cat.jobs) { const g = TIMES[j.id]; assert.equal(g.length, MASTERY_MAX); g.forEach((n, i) => assert.ok(n > (g[i - 1] ?? 0))); assert.equal(masteryOf(j.id, g[0] - 1), 0); assert.equal(masteryOf(j.id, g[4] + 999), MASTERY_MAX); }
  cat.jobs.forEach((j, i) => { if (i) assert.ok(TIMES[j.id][4] < TIMES[cat.jobs[i - 1].id][4], "longer jobs need fewer"); });
  const once = (s: State, id: string, late = 0) => { const a = run(s, "startJob", { id, job: "rinse", bay: bay(s) }, T).state; return { pay: a.runs[0], ...run(a, "collect", { run: id }, a.runs[0].endsAt + late) }; };
  const s = game({ coins: 1000, skill: { rinse: 8 } }), nine = once(s, "a"); assert.equal(nine.state.skill.rinse, 9); assert.equal(nine.mastery, undefined); assert.equal(nine.reward?.coins, rinse.coins + QUICK);
  const ten = once(nine.state, "b"); assert.deepEqual(ten.mastery, { job: "rinse", level: 1 }); assert.equal(ten.reward?.coins, rinse.coins + QUICK + PRIZES[0].coins); assert.equal(ten.state.coins, nine.state.coins - rinse.cost + rinse.coins + QUICK + PRIZES[0].coins);
  assert.deepEqual(run(ten.state, "collect", { run: "b" }, T + rinse.ms).state, ten.state, "a second click pays nothing");
  const more = once(ten.state, "c"); assert.equal(more.mastery, undefined); assert.equal(more.pay.coins, Math.round(rinse.coins * 1.03)); assert.equal(more.pay.xp, Math.round(rinse.xp * 1.1));
  const lost = once(s, "d", 86_400_000); assert.equal(lost.state.skill.rinse, 8, "a spoiled job does not count"); assert.equal(lost.reward, undefined);
  const last = once(game({ coins: 1000, credits: 2, skill: { rinse: 299 } }), "e"); assert.equal(last.mastery?.level, 5); assert.equal(last.state.credits, 3); assert.equal(mastery(last.state.skill, "rinse").goal, undefined);
  const w = worker("dewi"), j = cat.job("polish"), g = masteryGain(5); assert.equal(jobWith(j, w, 999, 5).coins, Math.round(j.coins * (1 + gainOf(w, 999) + g.coins)), "shares add up"); assert.equal(jobWith(j, undefined, 0, 5).ms, j.ms);
  const { skill: _, ...old } = game(); assert.deepEqual(upgradeSave(structuredClone(old) as State, T).skill, {});
  assert.deepEqual(readBackup(makeBackup(last.state, T), T)?.state.skill, last.state.skill); for (const bad of [{ flying: 1 }, { rinse: -1 }, { rinse: 1.5 }]) assert.equal(readBackup(makeBackup({ ...last.state, skill: bad } as unknown as State, T), T), null);
});

test("things that earn coins fill up once, one of each kind, and wait", () => {
  assert.equal(earners.length, 14); for (const e of earners) { assert.ok(e.earns.coins > 0 && e.earns.ms >= 3_600_000 && e.earns.ms <= 8 * 3_600_000); assert.ok(e.price >= e.earns.coins * 10, `${e.id} has to earn its price back slowly`); }
  assert.ok(!isEarner("cone")); const H = 3_600_000, drinks = earners.find((e) => e.id === "drinks")!, D = drinks.earns;
  let s = run(game({ level: 6, xp: 1500, coins: 9000 }), "buyItem", { id: "d1", item: "drinks" }, T).state; assert.deepEqual(s.till, { drinks: T }); assert.equal(tillWait(s, drinks, T + H), H);
  assert.deepEqual(run(s, "emptyTill", {}, T + H).state, s, "nothing is full, nothing happens"); assert.equal(full(s, T + D.ms - 1).length, 0);
  s = run(s, "buyItem", { id: "d2", item: "drinks" }, T + H).state; assert.deepEqual(s.till, { drinks: T }, "a second one changes nothing");
  const c = s.coins, late = T + 99 * D.ms, out = run(s, "emptyTill", {}, late); assert.equal(out.reward?.coins, D.coins, "it stops when it is full"); assert.equal(out.state.coins, c + D.coins); assert.deepEqual(run(out.state, "emptyTill", {}, late).state, out.state, "a second click pays nothing");
  s = run(s, "buyItem", { id: "k", item: "coffee" }, T + H).state; const both = run(s, "emptyTill", {}, T + 3 * H); assert.equal(both.reward?.coins, D.coins + 35); assert.equal(tillSum(full(s, T + 3 * H)), D.coins + 35); assert.equal(both.reward?.xp, undefined);
  // The other one takes over, and what was full is never lost
  const other = run(s, "saveLayout", { places: { d1: null } }, T + 2 * H); assert.equal(other.reward, undefined); assert.equal(other.state.till.drinks, T);
  const away = run(other.state, "saveLayout", { places: { d2: null } }, T + 2 * H); assert.equal(away.reward?.coins, D.coins); assert.ok(!("drinks" in away.state.till)); assert.equal(full(away.state, T + 50 * H).length, 1);
  const early = run(other.state, "sellItem", { item: "d2" }, T + H); assert.equal(early.reward?.coins, salePrice(drinks.price)); const sold = run(other.state, "sellItem", { item: "d2" }, T + 2 * H); assert.equal(sold.reward?.coins, salePrice(drinks.price) + D.coins);
  assert.equal(run(away.state, "saveLayout", { places: { d1: away.state.items.find((i) => i.id === "d2")!.place ?? { x: 8, y: 8, turn: 0 } } }, T + 5 * H).state.till.drinks, T + 5 * H, "back in the garage it starts from empty");
  assert.equal(tillWait({ ...s, till: { drinks: T + 9 * H } }, drinks, T), 0, "a clock turned back does not lock it");
  const { till: _, ...old } = s; assert.deepEqual(upgradeSave(structuredClone(old) as State, T + H).till, { drinks: T + H, coffee: T + H });
  assert.deepEqual(readBackup(makeBackup(s, T), T)?.state.till, s.till); assert.equal(readBackup(makeBackup({ ...s, till: { cone: 1 } }, T), T), null); assert.equal(readBackup(makeBackup({ ...s, till: { drinks: "x" } } as unknown as State, T), T), null);
});

test("longer jobs pay more in all and less by the hour, and rushing a long one costs more", () => {
  assert.equal(cat.jobs.length, 12); assert.equal(cat.jobs.at(-1)!.ms, 86_400_000);
  cat.jobs.forEach((j, i) => { const b = cat.jobs[i - 1]; if (!b) return; const hour = (x: cat.Job) => (x.coins - x.cost) / x.ms; assert.ok(j.ms > b.ms && j.cost > b.cost && j.coins > b.coins && j.xp > b.xp, j.id); assert.ok(hour(j) < hour(b) && j.xp / j.ms < b.xp / b.ms, `${j.id} by the hour`); });
  const H = 3_600_000; assert.deepEqual([1, 4 * H, 8 * H, 12 * H, 18 * H, 24 * H].map(cat.rushJob), [2, 2, 2, 3, 5, 6]);
  const g = game({ level: 14, xp: 9500, coins: 5000, credits: 6 }), s = run(g, "startJob", { id: "r", job: "overhaul", bay: bay(g) }, T).state;
  assert.equal(run(s, "finishNow", { run: "r" }, T).state.credits, 0); assert.equal(run(s, "finishNow", { run: "r" }, T + 20 * H).state.credits, 4, "waiting makes it cheaper"); refuses("credits", () => run({ ...s, credits: 5 }, "finishNow", { run: "r" }, T));
});

test("the start: tires that bite help, tires that spin cost, and a tap changes nothing", () => {
  for (const power of [90, 300, 900]) for (let seed = 1; seed < 40; seed++) {
    const rival = { power, skill: 0.9 }, plain = perfectRun(seed, power), at = course(seed).biteAt, lift = (rpm: number) => plain.launch + ((rpm - 0.15) / 0.85) * gearMs(power, 1), go = (l?: number) => judge(seed, power, rival, { ...plain, ...(l !== undefined && { lift: l }) });
    const base = go(); assert.equal(base.start, "safe"); assert.deepEqual(go(plain.launch + 120), base, "a tap is what it always was");
    const bite = go(lift(at)), late = go(lift(at + 0.08)), worst = go(plain.shifts[0] + 5000); assert.equal(bite.start, "bite"); assert.equal(bite.score, base.score + BITE.gain); assert.equal(late.start, "slip"); assert.ok(late.score < base.score && worst.score < late.score); assert.deepEqual(worst, go(plain.shifts[0]), "letting go after the shift counts as at the shift");
    assert.ok(lift(at) - plain.launch > 280 && at + BITE.half < Math.min(...course(seed).shiftAt) - 0.1, "time to react, and well before the first shift"); assert.equal(startFor(at + BITE.half + 0.001, at).start, "slip");
  }
  const s = game({ level: 6 }), open = run(s, "openRace", { id: "r", car: s.cars[0].id, rival: "sari", practice: false, seed: 7 }, T).state, own = perfectRun(7, carPower(s.cars[0]));
  refuses("race", () => run(open, "finishRace", { id: "r", inputs: { ...own, lift: own.launch - 1 } }, T)); refuses("race", () => run(open, "finishRace", { id: "r", inputs: { ...own, lift: NaN } }, T));
});

test("the second floor: built in steps, filled from anywhere, and never in the way of the first", () => {
  const poor = game({ level: 10, xp: 5000, coins: lofts[0].price - 1 }); refuses("coins", () => run(poor, "buildLoft", { to: 1 }, T)); refuses("level", () => run(game({ level: 9, coins: 1e6 }), "buildLoft", { to: 1 }, T)); refuses("gone", () => run(poor, "showUp", { spot: "c00", id: poor.cars[0].id }, T));
  let s = run(game({ level: 20, xp: 5e4, coins: 1e6 }), "buildLoft", { to: 1 }, T).state; assert.equal(s.coins, 1e6 - lofts[0].price); assert.equal(run(s, "buildLoft", { to: 1 }, T).state.coins, s.coins, "a double click pays once"); refuses("max", () => run(s, "buildLoft", { to: 3 }, T)); assert.deepEqual(s.loft.room, s.room);
  s.cars.push({ ...structuredClone(s.cars[0]), id: "b", place: null }); s.items.push({ id: "t", item: "trophy", place: null }, { id: "d", item: "drinks", place: null }); const a = s.cars[0].id;
  s = run(s, "showUp", { spot: "c00", id: "b" }, T).state; s = run(s, "showUp", { spot: "c10", id: a }, T).state; assert.equal(s.cars[0].place, null, "it comes up from the first floor"); assert.equal(upstairs(s, a)?.id, "c10");
  s = run(s, "showUp", { spot: "c00", id: a }, T).state; assert.deepEqual(Object.keys(s.loft.spots), ["c00"], "one car stands on one place, and the other went to storage"); s = run(s, "turnUp", { spot: "c00", turn: 90 }, T).state; s = run(s, "showUp", { spot: "c11", id: a }, T).state; assert.deepEqual(s.loft.spots.c11, { id: a, turn: 90 });
  s = run(s, "showUp", { spot: "y0", id: "t" }, T).state; assert.equal(s.loft.spots.y0.turn, 90); for (const [spot, id] of [["x0", a], ["c00", "t"], ["x0", "d"], ["x0", s.items.find((i) => i.item === "bay")!.id], ["c22", "b"], ["zz", "b"]]) refuses("gone", () => run(s, "showUp", { spot, id }, T));
  assert.ok(!forLoft("bay") && !forLoft("carwash") && forLoft("cone"));
  // Growing keeps every place, and every place is inside and apart from the others.
  const big = run(run(s, "buildLoft", { to: 2 }, T).state, "buildLoft", { to: 3 }, T).state; assert.deepEqual(big.loft.spots, s.loft.spots); assert.deepEqual([1, 2, 3].map((k) => spotsOf(k).filter((x) => x.kind === "car").length), [4, 9, 16]);
  for (const k of [1, 2, 3, 4]) { const all = spotsOf(k), n = lofts[k - 1].n; assert.equal(new Set(all.map((x) => x.id)).size, all.length); for (const x of all) { assert.ok(x.x + 1.8 <= n && x.y + 1.8 <= n); for (const y of all) if (x !== y) assert.ok(Math.hypot(x.x - y.x, x.y - y.y) >= 3.9); } if (k < 4) for (const x of all) { const y = spotsOf(k + 1).find((z) => z.id === x.id)!; assert.deepEqual([x.x, x.y], [y.x, y.y]); } }
  // Selling it, or carrying it down with Edit, clears the place by itself.
  assert.deepEqual(Object.keys(run(s, "sellCar", { car: a }, T).state.loft.spots), ["y0"]); const back = run(s, "saveLayout", { places: { [a]: { x: 5, y: 7, turn: 0 } } }, T).state; assert.ok(!upstairs(back, a) && back.cars[0].place);
  const away = structuredClone(back); away.trips.push({ id: "x", delivery: cat.deliveries[0].id, car: a, startedAt: T, endsAt: T + 1e6, coins: 1, xp: 1 }); refuses("busy", () => run(away, "showUp", { spot: "c00", id: a }, T));
  // Friends, backups and old saves.
  const file = readBackup(makeBackup(s, T), T); assert.deepEqual(file?.state.loft, s.loft); const bad = structuredClone(s); bad.loft.size = 9; assert.equal(readBackup(makeBackup(bad, T), T), null);
  const old = structuredClone(s) as Partial<State>; delete old.loft; assert.deepEqual(upgradeSave(old as State, T).loft, { size: 0, spots: {}, room: cat.DEFAULT_ROOM });
  const look = run(s, "decorateLoft", { room: { floor: "concrete", wall: "brick" } }, T).state; assert.equal(look.room.floor, s.room.floor); assert.equal(look.loft.room.floor, "concrete"); assert.equal(look.coins, s.coins - 500); assert.equal(run(look, "decorate", { room: { floor: "concrete", wall: "brick" } }, T).state.coins, look.coins, "bought once, good for both");
});

test("a hundred levels: old saves go on where they stopped, seven levels give a car, and something opens on the way", () => {
  assert.equal(cat.MAX_LEVEL, 100); const pay = (l: number) => cat.levelReward(l).coins; for (let l = 2; l <= 100; l++) { assert.ok(pay(l) > pay(l - 1)); assert.ok(cat.xpFor(l + 1) - cat.xpFor(l) > cat.xpFor(l) - cat.xpFor(l - 1), `level ${l} asks for more than the one before`); } assert.deepEqual([1, 25, 30, 34, 35, 45, 50, 60, 80, 100].map(cat.workersAt), [2, 8, 8, 8, 9, 10, 10, 11, 12, 12]);
  // Someone who was stuck at 30 with experience to spare gets all of it at the next XP.
  const job = cat.job("rinse"), work = (s: State, id = `r${s.level}`) => run({ ...s, runs: [{ id, job: "rinse", bay: "b", startedAt: T, endsAt: T, expiresAt: T + 9, coins: job.coins, xp: job.xp }] }, "collect", { run: id }, T);
  const stuck = game({ level: 30, xp: cat.xpFor(41), coins: 0, credits: 0 }), a = work(stuck); assert.deepEqual(a.reward?.levels, [31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41]); assert.equal(a.state.level, 41); assert.equal(a.state.credits, 10);
  assert.equal(a.state.coins, job.coins + QUICK + a.reward!.levels.reduce((n, l) => n + pay(l), 0)); assert.equal(a.state.cars.length, stuck.cars.length + 1); assert.equal(a.state.cars.at(-1)!.id, "level-40"); assert.equal(a.state.cars.at(-1)!.model, "honda-nsx-2003"); assert.ok(readBackup(makeBackup(a.state, T), T));
  const last = work({ ...a.state, level: 49, xp: cat.xpFor(50) - 1 }); assert.equal(last.state.level, 50); assert.equal(last.state.cars.at(-1)!.model, "ferrari-laferrari-2013"); assert.equal(cat.xpFor(50), 122500, "nobody at 50 loses anything");
  const over = work({ ...last.state, credits: 0, xp: 9e6 }); assert.equal(over.state.level, 100); assert.equal(over.state.credits, 100); assert.deepEqual(over.state.cars.slice(last.state.cars.length).map((c) => c.id), ["level-60", "level-70", "level-80", "level-90", "level-100"]); assert.equal(new Set(over.state.cars.slice(-7).map((c) => c.model)).size, 7, "seven different cars"); assert.equal(over.state.cars.at(-1)!.paint, "#e3a81c", "the last one is gold");
  assert.ok(readBackup(makeBackup(over.state, T), T)); const again = work(over.state, "again"); assert.equal(again.state.level, 100); assert.equal(again.state.cars.length, over.state.cars.length, "the last car comes once");
  assert.equal(cat.levelCar(40, [{ model: "honda-nsx-2003" }]), "lamborghini-countach-1985"); assert.equal(cat.levelCar(40, cat.allCars.map((c) => ({ model: c.id }))), "honda-nsx-2003"); assert.equal(cat.levelCar(41, []), undefined); for (const id of Object.values(cat.levelCars).flat()) cat.carModel(id);
  // The list of levels.
  assert.equal(ranks[0].from, 1); ranks.forEach((r, i) => assert.equal(r.to + 1, ranks[i + 1]?.from ?? cat.MAX_LEVEL + 1)); assert.equal(rankOf(10), ranks[0]); assert.equal(rankOf(11), ranks[1]); assert.equal(rankOf(50), ranks[4]); assert.equal(rankOf(51), ranks[5]); assert.equal(rankOf(100), ranks[9]);
  const all = Array.from({ length: 100 }, (_, i) => opensAt(i + 1)), shown = all.flatMap((x) => x.shown), empty = all.map((x, i) => (x.shown.length || x.other.length || cat.levelCars[i + 1] ? 0 : 1)); assert.equal(shown.length, cat.cars.length + cat.dealerCars.length + cat.items.filter((x) => !x.gift).length + cat.roomStyles.filter((x) => x.price).length);
  assert.ok(!empty.join("").includes("111"), "never three levels in a row with coins only"); assert.ok(opensAt(35).other.some((x) => x.names.some((n) => n[1] === "up to 25 cars"))); assert.ok(opensAt(22).other.some((x) => x.what[1] === "Land"));
});
test("drawing order: parts that never touch on the screen cannot lock each other, and 0.1 + 1.6 is 1.7", () => {
  const part = (id: string, x: number, y: number, z: number, w: number, d: number, h: number) => ({ id, x, y, z, w, d, h }), order = (...list: ReturnType<typeof part>[]) => depthSort(list).map((p) => p.id);
  // A screen behind a chair, and popcorn beside the chair that is lower than the screen: this used to go round in a circle and hide the picture on the screen.
  const o = order(part("screen", 0.2, 0.24, 0.6, 1.6, 0.01, 1), part("picture", 0.42, 0.36, 0.84, 0.8, 0.01, 0.2), part("chair", 1.36, 1.8, 0.06, 0.4, 0.1, 0.56), part("popcorn", 1.8, 1.7, 0.36, 0.14, 0.2, 0.1));
  assert.ok(o.indexOf("screen") < o.indexOf("picture")); assert.ok(o.indexOf("chair") < o.indexOf("popcorn"));
  assert.deepEqual(order(part("roof", 0.05, 0.03, 1.7, 0.9, 0.8, 0.3), part("body", 0.1, 0.18, 0.1, 0.8, 0.7, 1.6)), ["body", "roof"]);
});
test("junkyard: chances add up, and what the page says is what comes out", () => {
  assert.equal(finds.reduce((a, f) => a + f.chance, 0), 100); const seen: Record<string, number> = {}, N = 40000;
  for (let i = 0; i < N; i++) { const d = dig(i * 7919 + 1); seen[d.id] = (seen[d.id] ?? 0) + 1; if (d.kind) seen[d.kind] = (seen[d.kind] ?? 0) + 1; assert.equal(!!d.item, d.id === "item"); }
  for (const f of finds) assert.ok(Math.abs((seen[f.id] / N) * 100 - f.chance) < 0.8, `${f.id} ${seen[f.id]}`);
  for (const k of kinds) assert.ok(Math.abs((seen[k.id] / N) * 100 - 80 / 6) < 0.8, `${k.id} ${seen[k.id]}`);
});
test("junkyard: five free searches a day, five for coins, one click counts once", () => {
  refuses("level", () => run(game({ level: 5 }), "junkDig", { id: "a", seed: 1, free: true }, T)); refuses("tutorial", () => run(game({ level: 6, tutorial: 0 }), "junkDig", { id: "a", seed: 1, free: true }, T));
  let s = game({ level: 6, coins: 10000 }); const paid: number[] = [];
  for (let i = 0; i < 10; i++) { const free = i < 5, before = s, o = run(s, "junkDig", { id: `d${i}`, seed: 100 + i, free }, T); s = o.state; paid.push(before.coins + (o.reward?.coins ?? 0) - s.coins); assert.equal(run(s, "junkDig", { id: `d${i}`, seed: 5, free }, T).state.junk.n, s.junk.n); }
  assert.deepEqual(paid, [0, 0, 0, 0, 0, 400, 400, 400, 400, 400]); refuses("claimed", () => run(s, "junkDig", { id: "x", seed: 1, free: false }, T));
  assert.equal(searches(s, T + 86_400_000).free, 5); const poor = { ...s, coins: 0, junk: { ...s.junk, n: 5 } }; refuses("claimed", () => run(poor, "junkDig", { id: "y", seed: 1, free: true }, T)); refuses("coins", () => run(poor, "junkDig", { id: "y", seed: 1, free: false }, T));
});
test("junkyard: wrecks change every three days, and every one can be finished", () => {
  const models = new Set<string>();
  for (let turn = 0; turn < 60; turn++) for (let k = 0; k < SLOTS; k++) {
    const w = wreckAt(turn, k), m = cat.carModel(w.model), all = kinds.reduce((a, x) => a + (w.need[x.id] ?? 0), 0); models.add(w.model); assert.equal(all, partsFor(m.price)); assert.ok(kinds.every((x) => (w.need[x.id] ?? 0) <= x.most) && Object.keys(w.need).length === Math.min(all, kinds.length)); assert.notEqual(w.model, wreckAt(turn + 1, k).model); assert.ok(w.price < m.price / 3 && w.level >= JUNK.level);
    // Selling the finished car pays more than the wreck did, but far from the price of a new one.
    assert.ok(cat.carModel(w.model).price / 2 > w.price);
  }
  assert.equal(models.size, cat.cars.length); const s = game(); assert.equal(yardNow(s, T).ends - T <= 3 * 86_400_000, true);
  const room = yardRoom({ junk: { ...s.junk, cars: [0, 1].map((i) => ({ id: `p${i}`, model: cat.cars[i].id, need: { engine: 1 }, got: {} })) } }, yardNow(s, T).wrecks); assert.equal(room.cars.length, 5); assert.equal(conflicts({ ...s, lot: room.lot, items: room.items, cars: room.cars }).size, 0, "nothing in the yard overlaps");
});
test("junkyard: from a wreck to a car of your own", () => {
  let s = game({ level: 30, coins: 50000 }); const [c, a, b] = yardNow(s, T).wrecks, start = s.cars.length;
  s = run(s, "junkBuy", { id: "w1", wreck: a.id }, T).state; assert.equal(s.coins, 50000 - a.price); assert.equal(run(s, "junkBuy", { id: "w1", wreck: a.id }, T).state.coins, s.coins); refuses("yard", () => run(s, "junkBuy", { id: "w2", wreck: a.id }, T)); refuses("yard", () => run(s, "junkBuy", { id: "w2", wreck: b.id }, T + 4 * 86_400_000));
  s = run(s, "junkBuy", { id: "w2", wreck: b.id }, T).state; refuses("projects", () => run(s, "junkBuy", { id: "w3", wreck: c.id }, T)); assert.equal(s.cars.length, start, "a wreck is not a car yet");
  refuses("parts", () => run(s, "junkFit", { car: "w1" }, T)); refuses("parts", () => run(s, "junkDone", { car: "w1", paint: "#ff0000" }, T));
  s.junk.parts = { engine: 1, wheel: 9 }; const o = run(s, "junkFit", { car: "w1", kind: "wheel" }, T); s = o.state; const wheels = a.need.wheel!; assert.equal(o.reward?.xp, wheels * JUNK.fitXp); assert.deepEqual([s.junk.cars[0].got.wheel, s.junk.parts.wheel], [wheels, 9 - wheels]); assert.equal(run(s, "junkFit", { car: "w1", kind: "wheel" }, T).state.junk.parts.wheel, 9 - wheels);
  // Two spare wheels for one seat. What the other wreck needs is not touched.
  const spare = spares(s).wheel; assert.equal(spare, 9 - wheels - b.need.wheel!); s = run(s, "junkSwap", { kind: "seat", have: 0 }, T).state; assert.deepEqual([s.junk.parts.seat, spares(s).wheel], [1, spare - 2]); assert.equal(run(s, "junkSwap", { kind: "seat", have: 0 }, T).state.junk.parts.seat, 1, "a second click does nothing");
  const left = spareCount(s), sold = run(s, "junkSell", {}, T); assert.equal(sold.reward?.coins, left * JUNK.sell || undefined); assert.equal(spareCount(sold.state), 0); assert.equal(sold.state.junk.parts.wheel, b.need.wheel);
  s.junk.parts = Object.fromEntries(kinds.map((k) => [k.id, 9])); s = run(s, "junkFit", { car: "w1" }, T).state; assert.ok(progress(s.junk.cars[0]).done); refuses("color", () => run(s, "junkDone", { car: "w1", paint: "red" }, T));
  const done = run(s, "junkDone", { car: "w1", paint: "#2456a8" }, T); s = done.state; assert.deepEqual([s.cars.at(-1)!.id, s.cars.at(-1)!.model, s.cars.at(-1)!.paint, s.junk.cars.length, s.counts.car_restored], ["w1", a.model, "#2456a8", 1, 1]); assert.equal(run(s, "junkDone", { car: "w1", paint: "#2456a8" }, T).state.cars.length, start + 1); assert.ok(s.known.includes(a.model));
  assert.deepEqual(readBackup(makeBackup(s, T), T)!.state.junk, s.junk); const broken = structuredClone(s); broken.junk.cars[0].got.engine = 99; assert.equal(readBackup(makeBackup(broken, T), T), null); const crane = structuredClone(s); crane.items.push({ id: "zz", item: "crane", place: null }); assert.equal(readBackup(makeBackup(crane, T), T), null);
  const old = structuredClone(s) as Partial<State>; delete old.junk; assert.deepEqual(readBackup(makeBackup(old as State, T), T)!.state.junk.cars, [], "a save from before the junkyard opens");
});
test("junkyard: a wreck looks better with every step", () => {
  const w = wreckAt(3, 1), all = kinds.flatMap((k) => Array.from({ length: w.need[k.id]! }, () => k.id)), got: Record<string, number> = {}, looks = [wreckLook({ ...w, got })];
  for (const k of all) { got[k] = (got[k] ?? 0) + 1; looks.push(wreckLook({ ...w, got })); }
  assert.deepEqual([...new Set(looks.map((l) => l.fit.livery))], ["rust-3", "rust-2", "rust-1", "rust-0"]); assert.deepEqual([looks[0].fit.glass, looks[0].fit.suspension, looks.at(-1)!.fit.glass, looks.at(-1)!.fit.suspension], ["dirt", "flat", undefined, undefined]); assert.equal(looks.at(-1)!.paint, cat.carModel(w.model).paint);
});

test("the auction hall: four cars every four hours, the same for everybody, at a fair price", () => {
  const first = sessionOf(T), models = new Set<string>(); assert.equal(LOTS, 4);
  for (let n = first; n < first + 120; n++) for (let k = 0; k < LOTS; k++) {
    const l = lotAt(n, k), m = cat.carModel(l.model); models.add(l.model); assert.ok(cat.cars.includes(m), "nothing that only the gacha or the dealer has"); assert.equal(l.level, Math.max(AUCTION.level, m.level - 2)); assert.equal(levelFor(l.model), l.level);
    assert.deepEqual(readLot(l.id), l); assert.equal(new Set(l.rivals.map((r) => r.who)).size, l.rivals.length); assert.ok(l.rivals.length >= 4 && l.rivals.length <= 6); assert.ok(l.start < l.value / 2 && l.value <= l.fresh && l.start % l.step === 0);
    const c = carWorth({ id: "x", place: null, ...lotCar(l) }); assert.equal(c, l.fresh, "the price for new is what the car would be worth");
    // Without you the hammer falls within two minutes, every bid is higher than the last one, and nobody goes over a limit or bids against themselves.
    const { bids, endsAt } = bidding(l, 0); assert.ok(bids.length > 1 && endsAt < 120_000, `${endsAt}`);
    bids.forEach((b, i) => { const was = bids[i - 1]; assert.ok(b.amount >= (was ? was.amount + l.step : l.start) && b.at > (was?.at ?? 0) && b.at - (was?.at ?? 0) < AUCTION.sold && b.who !== was?.who); assert.ok(l.rivals.find((r) => r.who === b.who)!.limit >= b.amount); });
  }
  assert.equal(models.size, cat.cars.length, "every car of the shop comes by"); for (const bad of ["", "1", "1-9", "x-1", "1-1-1", "-1-1"]) assert.equal(readLot(bad), null, bad);
  const room = hallRoom({ auction: { done: [], live: null, mine: { car: { id: "own", model: cat.STARTER_CAR, paint: "#ffffff", place: null }, seed: 1, value: 900, start: "low", span: "flash", at: T }, day: "", n: 0 } }, first); assert.equal(conflicts({ ...game(), lot: room.lot, items: room.items, cars: room.cars }).size, 0, "nothing in the hall overlaps");
});
/** Bids one step more as soon as somebody else is on top, up to a limit. Returns the state after the last bid and the time. */
function bidUp(s: State, lot: string, now: number, limit: number) {
  for (let i = 0; i < 400; i++) { now += 400; const x = liveNow(s.auction.live!, now); if (x.stage === "over") break; if (x.top && x.top.who !== YOU && x.next <= limit) s = run(s, "auctionBid", { lot, amount: x.next }, now).state; } return { s, now };
}
test("bidding: coins are held, a loser gets them all back, and a winner pays the last bid once", () => {
  const l = lotAt(sessionOf(T), 0), s0 = { ...game(), level: 20, xp: cat.xpFor(20), coins: 100_000 }, go = { lot: l.id };
  refuses("tutorial", () => run({ ...s0, tutorial: 1 }, "auctionJoin", go, T)); refuses("level", () => run({ ...s0, level: AUCTION.level - 1 }, "auctionJoin", go, T)); refuses("coins", () => run({ ...s0, coins: l.start - 1 }, "auctionJoin", go, T)); refuses("ended", () => run(s0, "auctionJoin", go, T + AUCTION.every)); refuses("ended", () => run(s0, "auctionJoin", { lot: "9" }, T));
  const s1 = run(s0, "auctionJoin", go, T).state; assert.equal(run(s1, "auctionJoin", go, T + 5000).state.auction.live!.at, T, "a second click does not start it again"); assert.equal(s1.coins, s0.coins, "a seat is free"); refuses("sale", () => run(s1, "auctionJoin", { lot: lotAt(sessionOf(T), 1).id }, T + 100)); refuses("not_ready", () => run(s1, "auctionEnd", go, T + 100));
  refuses("outbid", () => run(s1, "auctionBid", { ...go, amount: l.start - l.step }, T + 100)); refuses("price", () => run(s1, "auctionBid", { ...go, amount: l.start + 1 }, T + 100)); refuses("price", () => run(s1, "auctionBid", { ...go, amount: l.start + l.step * (AUCTION.jump + 1) }, T + 100)); refuses("coins", () => run({ ...s1, coins: l.start - 1 }, "auctionBid", { ...go, amount: l.start }, T + 100));
  const s2 = run(s1, "auctionBid", { ...go, amount: l.start }, T + 100).state; assert.equal(s2.coins, s0.coins - l.start); assert.equal(run(s2, "auctionBid", { ...go, amount: l.start + l.step }, T + 200).state.coins, s2.coins, "nobody bids against themselves"); assert.equal(liveNow(s2.auction.live!, T + 200).top?.who, YOU);
  // One bid and then silence: somebody else gets it, and everything comes back.
  const end = liveNow(s2.auction.live!, T + 200).endsAt, lost = run(s2, "auctionEnd", go, end); assert.equal(lost.sale?.won, false); assert.equal(lost.state.coins, s0.coins); assert.equal(lost.state.cars.length, s0.cars.length); assert.equal(lost.state.auction.live, null); assert.deepEqual(run(lost.state, "auctionEnd", go, end + 5).state, lost.state); refuses("ended", () => run(lost.state, "auctionJoin", go, end));
  assert.ok(!hallCalls(s2, end - 1) && hallCalls(s2, end) && !hallCalls(s1, T + 900_000), "only a sale with your coins in it calls");
  // To the end: the car costs exactly the last bid, a little more than the highest limit of the others.
  const { s, now } = bidUp(s1, l.id, T, 1e9), top = liveNow(s.auction.live!, now).top!, won = run(s, "auctionEnd", go, now), max = Math.max(...l.rivals.map((r) => r.limit)); assert.equal(top.who, YOU); assert.ok(top.amount > max - l.step && top.amount <= max + l.step * 2);
  assert.deepEqual([won.sale, won.state.coins, won.state.cars.at(-1)!.id, won.state.cars.at(-1)!.paint, won.state.counts.auction_won, won.reward?.xp], [{ won: true, price: top.amount, stored: won.sale!.stored }, s0.coins - top.amount, `lot-${l.id}`, l.paint, 1, AUCTION.xp]);
  assert.deepEqual(run(won.state, "auctionEnd", go, now).state, won.state); refuses("ended", () => run(s, "auctionBid", { ...go, amount: top.amount + l.step }, now)); assert.equal(run(won.state, "sellCar", { car: `lot-${l.id}` }, now).state.cars.length, s0.cars.length, "it is a car like any other");
  const watched = run(s1, "auctionJoin", { lot: lotAt(sessionOf(T), 1).id }, T + 900_000).state; assert.deepEqual(watched.auction.done.length, 2, "a sale you only watched does not hold up the next one");
  // A backup in the middle of it, one that lies about the coins, and an old save.
  assert.deepEqual(readBackup(makeBackup(s2, T), T)!.state.auction, s2.auction); const lie = structuredClone(s2); lie.auction.live!.held = 9e6; assert.equal(readBackup(makeBackup(lie, T), T), null); const old = structuredClone(s0) as Partial<State>; delete old.auction; assert.deepEqual(readBackup(makeBackup(old as State, T), T)!.state.auction, { done: [], live: null, mine: null, day: "", n: 0 });
});
test("the bids do not depend on when you look, and your bid changes only what comes after it", () => {
  for (let k = 0; k < 40; k++) { const l = lotAt(9000 + k, k % 4), all = bidding(l, T), third = all.bids[2], at = third.at + 300, mine = [{ amount: third.amount + l.step, at }], mixed = bidding(l, T, mine); assert.deepEqual(mixed.bids.slice(0, 3), all.bids.slice(0, 3)); assert.deepEqual(mixed.bids[3], { who: YOU, amount: third.amount + l.step, at }); assert.deepEqual(bidding(l, T, mine), mixed); }
});
test("your own car at the auction: it is away, sells for less than new, or comes home for free", () => {
  const s0 = { ...game(), level: 20, xp: cat.xpFor(20), coins: 0 }; s0.cars.push({ id: "own", model: "bmw-m3-e30", paint: "#c33a28", rim: "star", rims: ["star"], place: null }); const ask = { car: "own", start: "low", span: "short", seed: 7 } as const;
  refuses("level", () => run({ ...s0, level: 4 }, "auctionSell", ask, T)); refuses("gone", () => run(s0, "auctionSell", { ...ask, car: "zz" }, T)); refuses("gone", () => run(s0, "auctionSell", { ...ask, span: "week" as "long" }, T)); refuses("last_car", () => run({ ...s0, cars: [s0.cars.at(-1)!] }, "auctionSell", ask, T));
  const s1 = run(s0, "auctionSell", ask, T).state, mine = s1.auction.mine!, ends = T + 2 * 3_600_000; assert.ok(!s1.cars.some((c) => c.id === "own")); assert.equal(mine.car.rim, "star"); assert.equal(slotsLeft(s1, T), AUCTION.perDay - 1); assert.equal(run(s1, "auctionSell", ask, T + 5).state.auction.n, 1); refuses("sale", () => run(s1, "auctionSell", { ...ask, car: s1.cars[0].id }, T)); refuses("not_ready", () => run(s1, "auctionCollect", { car: "own" }, ends - 1));
  const half = mineNow(mine, T + 3_600_000), full = mineNow(mine, ends); assert.equal(half.stage, "open"); assert.ok(half.bids.length > 0 && half.bids.length < full.bids.length && full.bids.every((b) => b.at < ends)); assert.ok(!hallCalls(s1, ends - 1) && hallCalls(s1, ends));
  const paid = run(s1, "auctionCollect", { car: "own" }, ends), price = full.top!.amount; assert.deepEqual([paid.reward?.coins, paid.sale, paid.state.coins, paid.state.auction.mine, paid.state.counts.auction_sold], [yours(price), { won: true, price }, yours(price), null, 1]); assert.deepEqual(run(paid.state, "auctionCollect", { car: "own" }, ends).state, paid.state);
  // Look for one that nobody wants.
  const none = Array.from({ length: 200 }, (_, seed) => run(s0, "auctionSell", { ...ask, start: "high", span: "flash", seed }, T).state).find((x) => !mineNow(x.auction.mine!, T + 1e6).top)!, home = run(none, "auctionCollect", { car: "own" }, T + 1e6); assert.equal(home.sale?.won, false); assert.equal(home.state.coins, 0); assert.deepEqual([home.state.cars.at(-1)!.id, home.state.cars.at(-1)!.rims], ["own", ["star"]]);
  const spent = { ...home.state, auction: { ...home.state.auction, n: AUCTION.perDay } }; refuses("sales", () => run(spent, "auctionSell", ask, T)); assert.equal(slotsLeft(spent, T + 86_400_000), AUCTION.perDay);
  assert.deepEqual(readBackup(makeBackup(s1, T), T)!.state.auction.mine!.car.rims, ["star"]); const twice = structuredClone(s1); twice.cars.push({ ...twice.auction.mine!.car }); assert.equal(readBackup(makeBackup(twice, T), T), null, "the same car cannot be in two places");
});
test("the auction is no money machine: never more than new, and the forecast keeps its word", () => {
  for (const m of cat.cars) for (const d of [0.65, 1, 1.35]) for (const span of spans) for (const start of starts) { const v = valueOf(m.id, 0, d), f = forecast(m.id, v, start.id, span.id); assert.ok(f.high < m.price, `${m.id} ${d}`); assert.ok(f.chance > 30 && f.low <= f.high); assert.ok(openingBid(v, start.id) > 0); assert.ok(comers(start.id, span.id) <= bidders.length); }
  for (let seed = 0; seed < 3000; seed++) { const m = cat.cars[seed % cat.cars.length], st = mineNow({ car: { id: "a", model: m.id, paint: m.paint, place: null }, seed, value: valueOf(m.id, 0, 1.35), start: "low", span: "long", at: 0 }, 1e9); assert.ok(yours(st.top!.amount) < m.price, "buy in the shop and sell here: always a loss"); }
});

test("the quick bonus: a tenth more for whoever collects soon, by the length of the job", () => {
  assert.deepEqual([60_000, 15 * 60_000, 3_600_000, 4 * 3_600_000, 86_400_000].map((ms) => cat.quickFor(ms) / 60_000), [2, 2, 6, 24, 30]);
  for (const j of cat.jobs) { assert.ok(cat.quickFor(j.ms) < cat.graceFor(j.ms), j.id); assert.ok(cat.quickPay(j.coins) >= 1); }
  const s0 = game({ level: 5, coins: 1000 }), s = run(s0, "startJob", { id: "r", job: "tune", bay: bay(s0) }, T).state, r = s.runs[0], j = cat.job("tune"), last = r.endsAt + cat.quickFor(j.ms);
  assert.equal(quickBonus(r, r.endsAt - 1), null); assert.deepEqual(quickBonus(r, r.endsAt), { coins: 120, until: last }); assert.equal(quickBonus(r, last), null);
  const at = (now: number) => run(s, "collect", { run: "r" }, now), quick = at(last - 1), slow = at(last);
  assert.equal(quick.quick, 120); assert.equal(quick.reward?.coins, r.coins + 120); assert.equal(quick.reward?.xp, r.xp, "no extra XP"); assert.equal(quick.state.counts.quick_collected, 1);
  assert.equal(slow.quick, undefined); assert.equal(slow.reward?.coins, r.coins); assert.equal(slow.state.counts.quick_collected, undefined); assert.deepEqual(run(quick.state, "collect", { run: "r" }, last - 1).state, quick.state);
  const rushed = run({ ...s, credits: 9 }, "finishNow", { run: "r" }, T + 5).state; assert.equal(run(rushed, "collect", { run: "r" }, T + 6).quick, 120, "work that was rushed counts too");
});
test("number plates: free letters, a look is paid once, and nothing else gets on a car", () => {
  assert.equal(new Set(plates.map((p) => p.id)).size, plates.length); assert.ok(plates.every((p, i) => (i === 0) === (!p.coins && !p.credits) && !(p.coins && p.credits)));
  assert.equal(tidyPlate(" b  1234 gg!"), "B 1234 GG"); assert.equal(tidyPlate("b 12"), "B 12"); assert.equal(tidyPlate("b "), "B "); assert.equal(tidyPlate("ABCDEFGHIJKLM").length, 10);
  for (const x of ["", " ", "b 1", "B  1", " B1", "B1 ", "ABCDEFGHIJK", "É1", "<b>", null]) assert.ok(!isPlateText(x), String(x)); assert.ok(isPlateText("GG"));
  assert.equal(regionOf("B 1234 GG"), "Jakarta"); assert.equal(regionOf("DK8"), "Bali"); assert.equal(regionOf("GARASI"), null); assert.equal(regionOf("X 1"), null);
  let seed = 1; const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 500; i++) { const x = anyPlate(roll); assert.ok(isPlateText(x) && regionOf(x)! in Object.fromEntries(Object.values(regions).map((r) => [r, 1])), x); }
  const base = game({ level: 5, coins: 5000, credits: 9 }), s = { ...base, cars: [...base.cars, { ...structuredClone(base.cars[0]), id: "second", place: null }] } as State, car = s.cars[0].id, on = (st: State, plate: string, c = car) => run(st, "fitPlate", { car: c, plate }, T).state;
  const a = on(s, "white:B 1 GG"); assert.deepEqual([a.coins, a.credits, a.plates, a.cars[0].fit?.plate, a.counts.plate_on], [s.coins, s.credits, [], "white:B 1 GG", 1]); assert.deepEqual(on(a, "white:B 1 GG"), a);
  const b = on(a, "black:B 1 GG"); assert.equal(b.coins, a.coins - 400); assert.deepEqual(b.plates, ["black"]); assert.equal(on(b, "black:L 7 UV", "second").coins, b.coins, "the second car gets the look for free"); assert.equal(on(b, "black:NEW").coins, b.coins);
  const g = on(b, "kawung:B 1 GG"); assert.deepEqual([g.credits, g.coins], [4, b.coins]); const off = on(g, "standard"); assert.equal(off.cars[0].fit?.plate, undefined); assert.deepEqual(off.plates, ["black", "kawung"]);
  refuses("level", () => on(s, "gold:GG")); refuses("coins", () => on({ ...s, coins: 100 }, "black:GG")); refuses("credits", () => on({ ...s, credits: 1 }, "kawung:GG")); for (const bad of ["nope:GG", "white:", "white:gg", "white", "GG", "white:<b>"]) assert.throws(() => on(s, bad), bad);
  assert.equal(plateWord(FREE_PLATE, "GG"), "white:GG"); assert.equal(readPlate("neon:A 1").text, "A 1");
  assert.deepEqual(readBackup(makeBackup(g, T), T)?.state.cars[0].fit, g.cars[0].fit); for (const fit of [{ plate: "nope:GG" }, { plate: "white:gg" }, { plate: 5 }]) assert.equal(readBackup(makeBackup({ ...a, cars: [{ ...a.cars[0], fit: fit as never }] }, T), T), null); for (const list of [["nope"], ["white"], ["black", "black"]]) assert.equal(readBackup(makeBackup({ ...a, plates: list }, T), T), null);
  const old = JSON.parse(JSON.stringify(s)); delete old.plates; assert.deepEqual(upgradeSave(old, T).plates, []);
  const seen = readVisit(makeVisit({ ...g, card: "card-1234" }, T)); assert.ok(seen && seen !== "backup"); assert.equal(seen.cars[0].fit?.plate, "kawung:B 1 GG"); assert.equal(carWorth(g.cars[0]), carWorth(s.cars[0]), "a plate adds nothing to the price");
});

test("washing: driving makes a car dirty, more so in wet weather, and a wash pays once", () => {
  const dry = Date.UTC(2026, 11, 29, 12), rain = Date.UTC(2026, 11, 26, 12); assert.ok(!isWet(dry) && isWet(rain));
  const s = game({ level: 5, coins: 1000 }), car = s.cars[0].id, go = (st: State, now: number) => run(st, "startDelivery", { id: `d${now}`, delivery: "cake", car }, now).state;
  assert.equal(s.cars[0].dirt, 0); assert.equal(go(s, dry).cars[0].dirt, 2 * WASH.perFuel); assert.equal(go(s, rain).cars[0].dirt, 2 * WASH.wet);
  const race = (practice: boolean) => run(s, "openRace", { id: "x", car, rival: cat.rivals[0].id, practice, seed: 1 }, dry).state.cars[0].dirt; assert.equal(race(false), 10); assert.equal(race(true), 0, "practice leaves no dirt");
  const as = (dirt: number, more = {}): State => ({ ...s, cars: [{ ...s.cars[0], dirt, ...more }] }); assert.equal(go(as(98), rain).cars[0].dirt, 100, "it never gets worse than that");
  assert.deepEqual([0, 19, 20, 44, 45, 74, 75, 100].map((dirt) => dirtLevel({ dirt })), [0, 0, 1, 1, 2, 2, 3, 3]); assert.ok(!canWash({}));
  const was = as(60), p = washPay(was.cars[0], 5), out = run(was, "washCar", { car }, dry); assert.deepEqual(p, { coins: 105, xp: 15 }); assert.equal(out.reward?.coins, 105); assert.equal(out.state.coins, 1105); assert.equal(out.state.xp, was.xp + 15); assert.equal(out.state.cars[0].dirt, 0); assert.equal(out.state.counts.car_washed, 1);
  assert.deepEqual(run(out.state, "washCar", { car }, dry).state, out.state, "a clean car pays nothing"); assert.equal(run(as(19), "washCar", { car }, dry).reward, undefined); assert.equal(was.cars[0].dirt, 60, "the original state is never changed");
  refuses("busy", () => run({ ...go(was, dry) }, "washCar", { car }, dry + 1)); refuses("gone", () => run(was, "washCar", { car: "nope" }, dry)); refuses("shop", () => run(as(60, { fuel: 1, shop: { what: "fuel", startedAt: dry, endsAt: dry + 9 } }), "washCar", { car }, dry));
  assert.ok(washPay({ dirt: 100 }, 100).coins <= 650); assert.equal(carWorth(was.cars[0]), carWorth(s.cars[0]), "dirt does not change the price");
  for (const dirt of [-1, 101, 1.5, "60", null]) assert.equal(readBackup(makeBackup(as(dirt as number), dry), dry), null, String(dirt)); assert.equal(readBackup(makeBackup(was, dry), dry)?.state.cars[0].dirt, 60);
  const old = JSON.parse(JSON.stringify(s)); old.cars.push({ ...old.cars[0], id: "b" }); for (const c of old.cars) delete c.dirt; const up = upgradeSave(old, dry); assert.deepEqual(up.cars.map((c) => c.dirt), [60, undefined]); assert.deepEqual(upgradeSave(structuredClone(up), dry).cars, up.cars, "only once"); assert.ok(!makeVisit({ ...was, card: "card-1234" }, dry).includes("dirt"));
});
test("VIP: only what is spent counts, and every gift comes once", () => {
  assert.equal(MAX_VIP, 10); vips.forEach((v, i) => { const b = vips[i - 1]; assert.ok(!b || (v.at > b.at && v.gift.coins > b.gift.coins && v.daily.coins > b.daily.coins && v.job > b.job)); const worth = v.gift.coins + (v.gift.credits ?? 0) * cat.GEMS.coins; assert.ok(worth < (v.at - (b?.at ?? 0)) / 4, `the gift of level ${v.level} is far below what it takes`); });
  assert.equal(vipLevel(0), 0); assert.equal(vipLevel(vips[0].at - 1), 0); assert.equal(vipLevel(vips[0].at), 1); assert.equal(vipLevel(9e9), 10); assert.equal(vipNow({ spent: 9e9, day: "", taken: [] }).share, 1); assert.equal(spentOn({ coins: 50, credits: 3 }), 0); assert.equal(spentOn({ coins: -50, credits: -3 }), 50 + 3 * VIP.gem);
  const g = game({ coins: 90000, credits: 9, level: 30, xp: 5e4 }); assert.equal(g.vip.spent, 0);
  // Swapping gems, holding coins in the auction and getting them back are not spending. A refused purchase is nothing.
  assert.equal(run(g, "swapGems", { have: 9 }, T).state.vip.spent, 0); const lot = lotAt(sessionOf(T), 0); let a = run(run(g, "auctionJoin", { lot: lot.id }, T).state, "auctionBid", { lot: lot.id, amount: lot.start }, T + 100).state; assert.ok(a.coins < g.coins); assert.equal(a.vip.spent, 0);
  const end = run(a, "auctionEnd", { lot: lot.id }, T + 9e5); assert.equal(end.state.vip.spent, end.sale!.won ? end.sale!.price : 0); refuses("coins", () => run({ ...g, coins: 1 }, "buyCar", { id: "c", model: cat.cars[3].id }, T));
  const m = cat.cars[3], s = run({ ...g, coins: 900000 }, "buyCar", { id: "c", model: m.id }, T).state; assert.equal(s.vip.spent, m.price);
  // Gifts.
  const v3 = { ...g, vip: { spent: vips[2].at, day: "", taken: [1] } }; assert.deepEqual(vipGifts(v3.vip, dayOf(T)).levels.map((x) => x.level), [2, 3]);
  const d = run(v3, "vipGift", {}, T); assert.equal(d.reward?.coins, vips[2].daily.coins); assert.equal(run(d.state, "vipGift", {}, T).state.coins, d.state.coins); assert.equal(run(d.state, "vipGift", {}, T + 86_400_000).reward?.coins, vips[2].daily.coins);
  const l = run(v3, "vipGift", { level: 3 }, T); assert.equal(l.state.credits, 9 + vips[2].gift.credits!); assert.deepEqual(run(l.state, "vipGift", { level: 3 }, T).state, l.state); for (const level of [1, 4, 99]) { const x = run(v3, "vipGift", { level }, T); assert.equal(x.reward, undefined); assert.deepEqual([x.state.coins, x.state.vip], [v3.coins, v3.vip]); } assert.deepEqual(run(g, "vipGift", {}, T).state.coins, g.coins, "no gift without a level");
  // Jobs pay a little more.
  const job = (x: State) => run(run(x, "startJob", { id: "r", job: "polish", bay: bay(x) }, T).state, "collect", { run: "r" }, T + cat.job("polish").ms).reward?.coins ?? 0, plain = job(g), top = job({ ...g, vip: { ...g.vip, spent: 9e6 } }); assert.ok(plain > 0); assert.equal(top - plain, vipPay({ ...g.vip, spent: 9e6 }, cat.job("polish").coins)); assert.ok(top > plain);
  // Old garages start with what they own, but not at the top.
  const { vip: _, profile: __, ...old } = { ...g, cars: Array.from({ length: 9 }, (_, i) => ({ ...g.cars[0], id: `x${i}`, model: cat.cars.at(-1)!.id })) }; const up = upgradeSave(structuredClone(old) as unknown as State, T); assert.equal(up.vip.spent, VIP.old); assert.equal(vipLevel(VIP.old), 3); assert.equal(up.profile.photo, "me");
});
test("the profile: frames are bought once, titles are earned, and a name follows the rules", () => {
  assert.equal(new Set(frames.map((f) => f.id)).size, frames.length); assert.equal(new Set(titles.map((x) => x.id)).size, titles.length); assert.equal(new Set(titles.map((x) => x.name[0])).size, titles.length); assert.ok(titles.length >= 30); for (const x of [...frames, ...titles]) assert.ok(x.name[0] && x.name[1]);
  const g = game({ coins: 20000, credits: 40, level: 20, xp: 2e4 }), F = (id: string) => frames.find((f) => f.id === id)!; assert.deepEqual(frames.filter((f) => hasFrame(g, f)).map((f) => f.id), ["blue", "tire"]);
  const c = run(g, "wearFrame", { frame: "chrome" }, T).state; assert.equal(c.coins, 20000 - F("chrome").coins!); assert.equal(c.profile.frame, "chrome"); assert.equal(run(c, "wearFrame", { frame: "chrome" }, T).state.coins, c.coins, "paid once"); const back = run(run(c, "wearFrame", { frame: "tire" }, T).state, "wearFrame", { frame: "chrome" }, T).state; assert.equal(back.coins, c.coins);
  for (const id of ["neon", "wings", "vip1", "legend"]) refuses("level", () => run(g, "wearFrame", { frame: id }, T)); refuses("credits", () => run({ ...g, credits: 1 }, "wearFrame", { frame: "flame" }, T)); assert.throws(() => run(g, "wearFrame", { frame: "x" }, T)); assert.equal(run({ ...g, vip: { ...g.vip, spent: vips[0].at } }, "wearFrame", { frame: "vip1" }, T).state.coins, g.coins);
  // Photos.
  for (const photo of ["own", "car:x", `car:${cat.cars.at(-1)!.id}`, "art:x", ""]) refuses("gone", () => run(g, "setProfile", { photo }, T)); assert.equal(run(g, "setProfile", { photo: `car:${cat.STARTER_CAR}` }, T).state.profile.photo, `car:${cat.STARTER_CAR}`); for (const a of arts) assert.ok(readPhoto(g, `art:${a.id}`));
  refuses("gone", () => run(g, "ownPhoto", { picture: "../x" }, T)); const own = run(g, "ownPhoto", { picture: "face-1234567" }, T).state; assert.equal(own.profile.photo, "own"); assert.deepEqual(pictureIds(own), ["face-1234567"]); assert.deepEqual(pictureIds(run(own, "setProfile", { photo: "me" }, T).state), ["face-1234567"], "it can be picked again later");
  const data = "data:image/jpeg;base64,AAAA", file = readBackup(makeBackup(own, T, { "face-1234567": data }), T); assert.deepEqual(file?.pictures, { "face-1234567": data }); assert.deepEqual(file?.state.profile, own.profile);
  // Titles.
  assert.deepEqual(myTitles(game()).map((x) => x.id), ["newcomer"]); refuses("not_ready", () => run(g, "setProfile", { title: "drag" }, T)); const w = { ...g, counts: { race_won: 60 } }; assert.deepEqual(newTitles(w).map((x) => x.id), ["rookie", "asphalt", "boss"]); const seen = run(w, "seeTitles", {}, T).state; assert.equal(newTitles(seen).length, 0); assert.equal(run(seen, "setProfile", { title: "asphalt" }, T).state.profile.title, "asphalt"); assert.equal(run(seen, "setProfile", { title: "" }, T).state.profile.title, "");
  const all = { ...g, insure: { ...g.insure, claims: 5, n: 5 }, fleet: { ...g.fleet, rentals: 99, cars: Array.from({ length: 20 }, (_, i) => ({ id: i + 1, kind: "ud", body: "bed" })) }, aid: { ...g.aid, rentals: 99, cars: [{ id: 1, kind: "alphard" }] }, travel: { ...g.travel, riders: 9999, vans: tv.spots.map((_, i) => ({ id: i + 1, kind: "hiace", at: "jakarta" })) }, taxi: { ...g.taxi, rides: 200, good: 200 }, school: { ...sc.NO_SCHOOL, best: Object.fromEntries(sc.lessons.map((l) => [l.id, 100])) }, dyno: { ...dy.NO_DYNO, top: 1000 }, level: 100, items: specials.map((b) => ({ id: b.id, item: b.id, place: null })), stats: { ...ss.NO_STATS, played: 99, best: { streak: { v: 99, d: 1 } } }, gifts: { ...gf.NO_GIFTS, points: Object.fromEntries(neighbors.map((n) => [n.id, 999])) }, drift: { ...df.NO_DRIFT, stars: Object.fromEntries(df.tracks.map((x) => [x.id, 3])) }, oval: { ...ov.NO_OVALS, best: Object.fromEntries(ov.ovals.map((x) => [x.id, 1])) }, strip: { ...sr.NO_STRIPS, won: Object.fromEntries(sr.strips.map((x) => [x.id, 3])) }, quiz: { ...qz.NO_QUIZ, known: cat.allCars.map((c) => c.id) }, cinema: { ...cin.NO_CINEMA, best: Object.fromEntries(cin.films.map((f) => [f.id, 3])) }, sponsor: { ...sp.NO_SPONSORS, trust: Object.fromEntries(sp.brands.map((b) => [b.id, 5])) }, stickers: { own: st.stickers.map((x) => x.id), door: [], box: [] }, sets: carSets.map((x) => x.id), tires: { ...NO_TIRES, gold: tireClasses.map((c) => c.id) }, daily: { day: "", days: 99 }, champ: { runs: {}, medals: Object.fromEntries(leagues.map((l) => [l.id, [1, 0, 0]])) }, vip: { ...g.vip, spent: 9e9 }, kopdar: { ...g.kopdar, fame: 5000, friends: Object.fromEntries(members.map((m) => [m.id, 9])) }, known: cat.allCars.map((c) => c.id), album: { ...NO_ALBUM, done: pages.map((p) => p.id) }, dream: { ...g.dream, wall: Object.fromEntries(dr.dreams.map((d) => [d.id, { stars: 3, n: 1, at: 1 }])) }, celeb: { ...g.celeb, book: Object.fromEntries(celeb.celebs.map((c) => [c.id, { hearts: 15, rides: 5, best: 3, at: 1, car: { model: "vw-beetle-1967", paint: "#ffffff" } }])) }, business: { rows: 3, done: [], plots: Object.fromEntries(biz.kinds.map((k, i) => [`p${i}`, { id: k.id, at: 0, level: 5 }])) }, passport: { ...NO_PASSPORT, stamps: Object.fromEntries(places2.map((p) => [p.id, 1])) }, hood: { ...g.hood, friends: Object.fromEntries(neighbors.map((n) => [n.id, 99])) }, counts: new Proxy({}, { get: () => 9999 }), nascar: { ...nc.NO_NASCAR, career: Object.fromEntries(nc.diffs.map((x) => [x.id, { ...nc.NO_NASCAR.career.easy, season: 2, crowns: ["me"] }])) }, f1: { ...fo.newF1(), career: Object.fromEntries(fo.f1Diffs.map((x) => [x.id, { ...fo.newF1().career.easy, season: 2, crowns: ["me"] }])) } } as unknown as State; for (const x of titles) assert.ok(hasTitle(all, x), `${x.id} can be reached`);
  // The car on the page, also after it is sold.
  const two = run({ ...g, coins: 900000 }, "buyCar", { id: "b", model: "ford-mustang-1967" }, T).state; assert.equal(mainCar(two).id, "b", "the strongest one"); const set = run(two, "setProfile", { car: two.cars[0].id }, T).state; assert.equal(mainCar(set).id, two.cars[0].id); assert.equal(mainCar(run(set, "sellCar", { car: two.cars[0].id }, T).state).id, "b"); refuses("gone", () => run(g, "setProfile", { car: "x" }, T));
  // A new name.
  assert.equal(renameCost(g), 0); const r = run(g, "rename", { name: " Rizky_21 ", cost: 0 }, T).state; assert.equal(r.name, "Rizky_21"); assert.equal(r.credits, 40); assert.equal(renameCost(r), RENAME); assert.deepEqual(run(r, "rename", { name: "Rizky_21", cost: 0 }, T).state, r, "a double click pays nothing"); refuses("price", () => run(r, "rename", { name: "Budi", cost: 0 }, T)); assert.equal(run(r, "rename", { name: "Budi", cost: RENAME }, T).state.credits, 40 - RENAME); for (const name of ["ab", "a b c", "<b>", "x".repeat(21)]) refuses("name", () => run(g, "rename", { name, cost: 0 }, T));
  assert.equal(renameCost({ ...r, vip: { ...r.vip, spent: vips[VIP.rename - 1].at } }), 0); assert.match(playerNumber(g), /^\d{8}$/); assert.equal(playerNumber(g), playerNumber(r));
  // Backups that were tampered with.
  for (const change of [(s: any) => { s.profile.frame = "x"; }, (s: any) => { s.profile.title = "x"; }, (s: any) => { s.profile.face = "../"; }, (s: any) => { s.profile.seen = 3; }, (s: any) => { s.vip.spent = -1; }, (s: any) => { s.vip.taken = [11]; }, (s: any) => { s.vip.taken = [1, 1]; }]) { const s = structuredClone(g); change(s); assert.equal(readBackup(makeBackup(s, T), T), null); }
  const odd = structuredClone(g); odd.profile.photo = "car:nope"; assert.equal(readBackup(makeBackup(odd, T), T)?.state.profile.photo, "me");
});

/** Midday of a Saturday and a Sunday. */
const SAT = Date.UTC(2027, 1, 6, 12), SUN = SAT + 86_400_000;
test("car meets: three a week, and everybody there is known to the game", () => {
  assert.equal(weekday(dayNumber(SAT)), 6); assert.equal(meetNow(SAT)?.kind, "kopdar"); assert.equal(meetNow(SUN)?.kind, "sunmori"); assert.ok(meetNow(SUN)?.route); const days = new Set<number>(), monday = dayNumber(SAT) - 5; assert.equal(weekday(monday), 1);
  for (let w = 0; w < 60; w++) { const week = Array.from({ length: 7 }, (_, i) => meetOn(monday + w * 7 + i)), on = week.flatMap((x, i) => (x ? [i] : [])); assert.equal(on.length, 3); assert.deepEqual(on.slice(1), [5, 6]); assert.ok(on[0] < 5); assert.equal(on[0] + 1, weekday(week[on[0]]!.n)); days.add(on[0]); assert.notEqual(week[on[0]]!.theme!.id, week[5]!.theme!.id); }
  assert.equal(days.size, 5, "every weekday gets its turn"); assert.deepEqual(nextMeets(SAT, 3).map((x) => x.n).slice(0, 1), [dayNumber(SUN)]); assert.ok(nextMeets(SAT).every((x) => x.n > dayNumber(SAT)));
  assert.equal(new Set(members.map((m) => m.id)).size, 20); assert.equal(new Set(members.map((m) => m.name)).size, 20); const seen = new Set<string>();
  for (const m of members) { look(m.car); assert.ok(cat.validLook(m.look), m.id); assert.equal(m.hello.length, 2); assert.notEqual(m.hello[0].topic, m.hello[1].topic); for (const x of m.hello) assert.ok(topics.some((y) => y.id === x.topic) && x.line[0] && x.line[1]); }
  for (let i = 0; i < 90; i++) { const x = nextMeets(SAT, 90)[i], list = guestsAt(x); assert.equal(new Set(list.map((g) => g.m.id)).size, KOPDAR.people); if (x.theme) assert.ok(list.filter((g) => cat.carModel(g.m.car.model).class === x.theme!.id).length >= 2, `${x.theme.id}`); for (const g of list) { seen.add(g.m.id); assert.equal(new Set(g.choices).size, 3); assert.ok(g.choices.includes(g.topic)); } }
  assert.equal(seen.size, 20, "you can get to know everybody"); assert.deepEqual(guestsAt(meetNow(SAT)!), guestsAt(meetNow(SAT)!));
  const room = cafeRoom(meetNow(SAT), members[0].car); assert.equal(conflicts(room).size, 0); assert.equal(room.cars.length, 7); assert.equal(cafeRoom(null).cars.length, 0);
});
const look = (c: { model: string; rim?: string; fit?: cat.Fit }) => { cat.carModel(c.model); if (c.rim) cat.rim(c.rim); for (const [slot, p] of Object.entries(c.fit ?? {})) if (slot === "livery") livery(p); else assert.equal(cat.part(p).slot, slot); };
test("joining a meet: fuel goes out, fame and friends come in, and every talk counts once", () => {
  const n = dayNumber(SAT), g = game({ level: 5, xp: cat.xpFor(5) }), car = g.cars[0].id; assert.equal(meetCall(g, SAT)?.n, n); assert.equal(meetCall({ ...g, level: 2 }, SAT), null); assert.equal(cafeCalls(g, SAT), true);
  refuses("level", () => run({ ...g, level: 2 }, "joinMeet", { n, car }, SAT)); refuses("ended", () => run(g, "joinMeet", { n, car }, SUN)); refuses("meet", () => run(g, "talk", { who: "nino", topic: "road" }, SAT)); refuses("fuel", () => run({ ...g, cars: [{ ...g.cars[0], fuel: 0 }] }, "joinMeet", { n, car }, SAT));
  const no = run(g, "refuseMeet", { n }, SAT).state; assert.equal(meetCall(no, SAT), null); assert.equal(meetCall(no, SUN)?.n, n + 1, "the next one asks again");
  const j = run(no, "joinMeet", { n, car }, SAT), x = meetNow(SAT)!, base = arrival(x, g.cars[0]); assert.equal(j.state.kopdar.fame, base.total); assert.equal(fuelOf(j.state, 0), fuelOf(g, 0) - KOPDAR.fuel.kopdar); assert.equal(j.reward?.xp, KOPDAR.xp.join); assert.deepEqual(run(j.state, "joinMeet", { n, car }, SAT).state, j.state);
  assert.equal(base.theme, x.theme!.id === cat.carModel(cat.STARTER_CAR).class ? 5 : 0); const full = { ...members[0].car, rim: "star", fit: { body: "lip", lights: "led", tires: "mud", suspension: "low", glass: "smoke", livery: "stripes" } }; assert.equal(arrival(x, full).parts, 6, "a livery is paint, not a part");
  let s = j.state; const list = guestsAt(x); refuses("gone", () => run(s, "talk", { who: members.find((m) => !list.some((y) => y.m === m))!.id, topic: "road" }, SAT)); refuses("gone", () => run(s, "talk", { who: list[0].m.id, topic: topics.find((t) => !list[0].choices.includes(t.id))!.id }, SAT));
  list.forEach((y, i) => { const good = i % 2 === 0, before = s, out = run(s, "talk", { who: y.m.id, topic: good ? y.topic : y.choices.find((c) => c !== y.topic)! }, SAT); s = out.state; assert.deepEqual([out.talk?.good, out.talk?.fresh, s.kopdar.friends[y.m.id], out.talk?.bond], [good, true, good ? 2 : 1, good ? 2 : 1]); assert.equal(s.kopdar.fame - before.kopdar.fame, out.talk!.fame); assert.equal(!!out.talk?.all, i === 5); assert.deepEqual(run(s, "talk", { who: y.m.id, topic: y.topic }, SAT).state, s, "one talk each"); });
  assert.equal(s.coins, g.coins + KOPDAR.all); assert.equal(cafeCalls(s, SAT), false); assert.equal(contacts(s).length, 6); assert.deepEqual([s.counts.meet_joined, s.counts.friend_made], [1, 6]); assert.ok(entryAt(s, x)); assert.equal(entryAt(s, meetNow(SUN)), null); refuses("meet", () => run(s, "talk", { who: list[0].m.id, topic: list[0].topic }, SUN));
  assert.ok(s.mail.list.some((l) => l.id === "circle-5")); assert.ok(readBackup(makeBackup(s, SAT), SAT)); assert.equal(run(s, "joinMeet", { n: n + 1, car }, SUN).state.cars[0].fuel, fuelOf(s, 0) - KOPDAR.fuel.sunmori);
  assert.deepEqual([0, 1, 2, 4, 5, 8, 99].map((p) => bondOf(p)), [0, 1, 2, 2, 3, 4, 4]); assert.equal(bonds.length, 4); assert.deepEqual([0, 39, 40, 2299, 2300, 9e5].map(fameRank), [0, 0, 1, 6, 7, 7]);
  // Somebody known enough climbs two ranks at once and gets both letters.
  const jump = run({ ...g, kopdar: { said: -1, entry: null, fame: 39, friends: {} } }, "joinMeet", { n, car }, SAT).state; assert.ok(jump.mail.list.some((l) => l.id === "rank-1")); assert.equal(jump.coins, 1200, "a gift waits in its letter");
});
const fuelOf = (s: State, i: number) => tank(s.cars[i]).amount;
test("the team Grand Prix: every week has fair teams, and the push decides an even race", () => {
  assert.equal(new Set(teams.map((x) => x.id)).size, 12); for (const x of teams) { assert.ok(cat.validLook(x.look), x.id); assert.ok(/^#[0-9a-f]{6}$/.test(x.paint)); cat.rim(x.rim); assert.ok(x.says.length === 3 && x.says.flat().every(Boolean)); }
  assert.deepEqual(cups.map((c) => c.cars), [2, 3, 3, 4, 5, 6]); assert.ok(cups.every((c, i) => !i || (c.level > cups[i - 1].level && c.bonus > cups[i - 1].bonus && c.power > cups[i - 1].power))); assert.throws(() => cup("x"));
  for (const c of cups) for (let w = 2900; w < 2940; w++) {
    const three = [0, 1, 2].map((k) => rivalAt(c.id, w, k)), track = trackFor(c.id, w); assert.equal(new Set(three.map((r) => r.team.id)).size, 3); assert.deepEqual(rivalAt(c.id, w, 1), three[1]);
    three.forEach((r, k) => { const each = r.strength / c.cars / c.power; assert.ok(each > [0.85, 0.92, 1][k] && each < [1.03, 1.1, 1.18][k], `${c.id} ${w} ${k} ${each}`); assert.equal(r.cars.length, c.cars); assert.equal(new Set(r.cars.map((x) => x.model)).size, c.cars); assert.equal(r.strength, r.cars.reduce((n, x) => n + worthOf(x.model, cat.powerAt(x.model, x.engine), track), 0)); });
  }
  assert.equal(worthOf(cat.STARTER_CAR, 100, cat.carModel(cat.STARTER_CAR).class), 110); assert.deepEqual([needleAt(0, 0), needleAt(0, 1700), needleAt(0, 3400)], [0, 1, 0]);
  const zoneAt = (seed: number, k: number, off = 0) => (plan(seed)[k].zone + off) * [1700, 1450, 1200][k]; assert.equal(pushFor(0.5, 0, null), "none"); assert.equal(pushFor(0.5, 0, 850), "perfect"); assert.equal(pushFor(0.5, 0, 850 + 1700 * (ZONE.perfect + 0.02)), "good"); assert.equal(pushFor(0.5, 0, 850 + 1700 * (ZONE.perfect + 0.02), 0.6), "perfect", "the crew widens it"); assert.equal(pushFor(0.5, 0, 10), "miss");
  const rate = (ratio: number, how: "none" | "good" | "perfect") => { let won = 0; for (let k = 0; k < 600; k++) { const seed = k * 7919 + 1; if (judgePrix({ seed, power: 900 * ratio, foe: 900, cars: Array(3).fill({ model: "toyota-ae86", paint: "#ffffff" }) }, [0, 1, 2].map((l) => (how === "none" ? null : zoneAt(seed, l, how === "good" ? 0.09 : 0)))).won) won++; } return won / 600; };
  assert.ok(rate(1, "none") < 0.25); assert.ok(rate(1, "good") > 0.6); assert.ok(rate(1, "perfect") > 0.97); assert.ok(rate(0.95, "perfect") > 0.4); assert.ok(rate(0.88, "perfect") < 0.05, "power still matters"); assert.ok(rate(1.1, "none") > 0.97);
});
test("a Grand Prix cup: fuel once per car, three teams, one cup a week, and a race that was cut off goes on", () => {
  const strong = (id: string) => ({ id, model: "nissan-skyline-r34", paint: "#2456a8", place: null, care: structuredClone(game().cars[0].care) }), g = game({ level: 7, xp: cat.xpFor(7), cars: [strong("a"), strong("b"), strong("c")] }), W = weekOf(SAT), none = [null, null, null], start = (s: State, id: string, cars = ["a", "b"], c = "village", now = SAT) => run(s, "startPrix", { id, cup: c, cars, seed: 5 }, now).state;
  refuses("team", () => start(g, "x", ["a"])); refuses("team", () => start(g, "x", ["a", "a"])); refuses("gone", () => start(g, "x", ["a", "z"])); refuses("level", () => start(g, "x", ["a", "b", "c"], "coast")); refuses("tutorial", () => start({ ...g, tutorial: 0 }, "x")); refuses("fuel", () => start({ ...g, cars: g.cars.map((c, i) => (i ? c : { ...c, fuel: 1 })) }, "x"));
  let s = start(g, "r1"); assert.deepEqual([0, 1, 2].map((i) => fuelOf(g, i) - fuelOf(s, i)), [cat.FUEL.perRace, cat.FUEL.perRace, 0]); const o = s.prix.open!; assert.equal(o.power, 2 * worthOf("nissan-skyline-r34", 520, trackFor("village", W))); assert.equal(o.foe, rivalAt("village", W, 0).strength);
  assert.deepEqual(start(s, "r1"), s, "a double click starts one race"); refuses("race", () => start(s, "r2")); refuses("race", () => run(s, "finishPrix", { id: "zz", pushes: none }, SAT)); refuses("race", () => run(s, "finishPrix", { id: "r1", pushes: [null, null] }, SAT)); refuses("race", () => run(s, "finishPrix", { id: "r1", pushes: [null, NaN, null] }, SAT)); refuses("race", () => run(s, "finishPrix", { id: "r1", pushes: [null, 9e9, null] }, SAT));
  // The race is on file, so it can go on after a break, also from a backup, and the cars are free meanwhile.
  assert.deepEqual(readBackup(makeBackup(s, SAT), SAT)!.state.prix, s.prix); assert.equal(carStop(s, s.cars[0], SAT), null); const bad = structuredClone(s); bad.prix.open!.cars.pop(); assert.equal(readBackup(makeBackup(bad, SAT), SAT), null); assert.equal(readBackup(makeBackup({ ...s, prix: { ...s.prix, won: { village: 9 } } }, SAT), SAT), null);
  const c = cup("village"), one = run(s, "finishPrix", { id: "r1", pushes: none }, SAT); assert.ok(one.prix?.won && !one.prix.cup); assert.deepEqual([one.reward?.coins, one.reward?.xp], [prixPay(c, 0), c.xp]); refuses("race", () => run(one.state, "finishPrix", { id: "r1", pushes: none }, SAT)); assert.deepEqual([one.state.counts.race_run, one.state.counts.race_won, one.state.counts.prix_won], [1, 1, 1]);
  s = run(start(one.state, "r2"), "finishPrix", { id: "r2", pushes: none }, SAT).state; const last = run(start(s, "r3"), "finishPrix", { id: "r3", pushes: none }, SAT); s = last.state; assert.ok(last.prix?.cup && last.prix.first); assert.deepEqual([last.reward?.coins, last.reward?.credits, last.reward?.xp], [prixPay(c, 2) + c.bonus, c.credits, c.xp * 2]); assert.deepEqual([s.prix.won.village, s.prix.cups.village, s.counts.prix_cup], [3, 1, 1]); refuses("claimed", () => start(s, "r4"));
  // Every car of the team advertises, and only for races and wins.
  const ad = structuredClone(g); ad.cars[1].fit = { sponsor: "tire" }; ad.sponsor = { ...sp.NO_SPONSORS, deals: [{ id: `tire-${W}`, brand: "tire", size: "small", goal: "run", level: 7, stars: 0, at: SAT, week: 0, n: 0, got: false, paid: 0 }] }; const shown = run(start(ad, "ad"), "finishPrix", { id: "ad", pushes: none }, SAT); assert.deepEqual(shown.ads, [{ deal: `tire-${W}`, add: 1, full: false }]); assert.equal(run(start(ad, "ad", ["a", "c"]), "finishPrix", { id: "ad", pushes: none }, SAT).ads, undefined);
  // Monday: the cup is up again, without gems this time.
  const next = SAT + 7 * 86_400_000, full = (x: State): State => ({ ...x, cars: x.cars.map((y) => ({ ...y, fuel: undefined })) }); assert.deepEqual(prixNow(s.prix, next).won, {}); let n = full(s); for (const id of ["n1", "n2", "n3"]) { const out = run(start(n, id, ["a", "b"], "village", next), "finishPrix", { id, pushes: none }, next); n = out.state; if (id === "n3") { assert.equal(out.reward?.credits, undefined); assert.ok(out.prix?.cup && !out.prix.first); } } assert.equal(n.prix.cups.village, 2);
  // A race from last week still pays, but wins nothing in the new week.
  const late = run(start(one.state, "l"), "finishPrix", { id: "l", pushes: none }, next); assert.ok(late.prix?.won); assert.equal(late.reward?.coins, prixPay(c, 1)); assert.deepEqual(late.state.prix, { ...NO_PRIX, week: weekOf(next) });
  // Losing costs the fuel and nothing else.
  const weak = game({ level: 7, xp: cat.xpFor(7), cars: ["a", "b"].map((id) => ({ ...strong(id), model: "vw-beetle-1967" })) }), lost = run(start({ ...weak, prix: { week: W, won: { village: 2 }, cups: {}, open: null } }, "w"), "finishPrix", { id: "w", pushes: none }, SAT); assert.equal(lost.prix?.won, false); assert.equal(lost.state.coins, weak.coins); assert.equal(lost.reward?.xp, cat.lossXp(c.xp)); assert.equal(lost.state.prix.won.village, 2); assert.equal(PRIX.races, 3);
  assert.deepEqual(upgradeSave({ ...weak, prix: undefined } as unknown as State, SAT).prix, NO_PRIX);
});
test("championships: seven known drivers under the limit, five towns, and points by the clock", () => {
  assert.deepEqual(leagues.map((l) => l.max), [250, 400, 600, 900]);
  for (const l of leagues) { const seen = new Set<string>(); for (let w = 2900; w < 2950; w++) {
    const { drivers, stops } = champSeason(l.id, w); assert.equal(new Set(drivers.map((d) => d.m.id)).size, 7); assert.equal(new Set(drivers.map((d) => d.car)).size, 7); assert.equal(new Set(stops).size, CHAMP.rounds);
    for (const d of drivers) { seen.add(d.m.id); assert.equal(d.power, cat.powerAt(d.car, d.engine)); assert.ok(d.power <= l.max && d.power > l.max * 0.75, `${l.id} ${d.car} ${d.power}`); }
    const run: Run = { week: w, rounds: [] }, first = sideOf(l.id, run); assert.equal(first, drivers[0], "the favorite first"); const x = champRace(champId(l.id, run))!; assert.equal(x.driver, first); assert.deepEqual([x.league.id, x.week, x.round, x.rival.car], [l.id, w, 0, first.car]);
    for (let k = 0; k < 5; k++) { const side = sideOf(l.id, run); run.rounds.push({ score: k === 3 ? null : 700 + k * 40, side: side.m.id, sideScore: 720 }); const o = orderOf(l.id, run, k), me = o[placeOf(o)]; assert.equal(o.length, 8); assert.equal(o.reduce((n, y) => n + y.points, 0), k === 3 ? 38 : 39); if (k === 3) assert.deepEqual([placeOf(o), me.points], [7, 0]); else assert.equal(me.points, CHAMP.points[placeOf(o)]); assert.ok(o.every((y, i) => !i || (o[i - 1].score ?? -1) >= (y.score ?? -1))); }
    const table = tableOf(l.id, run); assert.equal(table.reduce((n, p) => n + p.points, 0), 39 * 4 + 38); assert.ok(table.every((p, i) => !i || table[i - 1].points >= p.points)); assert.ok(over(run));
  } assert.equal(seen.size, 20); }
  // A better driver ends higher, and the higher classes are harder.
  const end = (id: string, score: number) => { let n = 0; for (let w = 2900; w < 2940; w++) { const run: Run = { week: w, rounds: [] }; for (let k = 0; k < 5; k++) { const d = sideOf(id, run); run.rounds.push({ score, side: d.m.id, sideScore: Math.round(d.skill * 850 + 150) }); } n += placeOf(tableOf(id, run)); } return n / 40; };
  assert.ok(leagues.every((l) => end(l.id, 600) > end(l.id, 800) && end(l.id, 1000) < 0.6)); assert.ok(end("small", 780) < 1.5 && end("master", 780) > 3);
  for (const id of ["champ:x:1:0:nino", "champ:small:1:9:nino", "champ:small:-1:0:nino", "champ:small:1:0:nobody", "sari"]) assert.equal(champRace(id), null); assert.ok(roundPay(leagues[0], 0).xp >= 4 * roundPay(leagues[0], 7).xp); assert.equal(roundPay(leagues[0], 3).coins, 0);
});
test("a championship season: the limit holds, every race counts once, and the last one gives the medal", () => {
  const mk = (id: string, model: string) => ({ id, model, paint: "#2456a8", place: null, care: structuredClone(game().cars[0].care) }), g = game({ level: 5, xp: cat.xpFor(5) + 5, cars: [mk("a", "suzuki-jimny-2018"), mk("b", "toyota-ae86")] }), W = weekOf(SAT), l = leagues[0], at = (s: State, now = SAT) => champId("small", runNow(s, "small", now));
  const open = (s: State, id: string, car = "a", rival = at(s), now = SAT) => run(s, "openRace", { id, car, rival, practice: false, seed: 7 }, now).state, fresh = (s: State): State => ({ ...s, cars: s.cars.map((c) => ({ ...c, fuel: undefined, care: structuredClone(g.cars[0].care) })) });
  refuses("power", () => open(g, "x", "b")); refuses("level", () => open({ ...g, level: 3 }, "x")); refuses("tutorial", () => open({ ...g, tutorial: 0 }, "x")); refuses("ended", () => open(g, "x", "a", at(g).replace(":0:", ":1:"))); refuses("ended", () => open(g, "x", "a", at(g), SAT + 7 * 86_400_000)); refuses("ended", () => run(g, "openRace", { id: "x", car: "a", rival: at(g), practice: true, seed: 7 }, SAT));
  let s = g; for (let k = 0; k < 5; k++) {
    const rival = at(s), o = open(fresh(s), `r${k}`), out = run(o, "finishRace", { id: `r${k}`, inputs: perfectRun(7, 245) }, SAT); assert.equal(fuelOf(fresh(s), 0) - fuelOf(o, 0), cat.FUEL.perRace); refuses("race", () => run(out.state, "finishRace", { id: `r${k}`, inputs: perfectRun(7, 245) }, SAT)); refuses("ended", () => open(fresh(out.state), "again", "a", rival));
    assert.equal(out.champ!.place, 0); assert.equal(out.state.champ.runs.small.rounds.length, k + 1); assert.equal(!!out.champ!.end, k === 4); assert.equal(out.reward?.coins, l.round[0] + (k === 4 ? l.prize[0] : 0)); assert.equal(out.reward?.credits, k === 4 ? l.credits : undefined); s = out.state; assert.ok(readBackup(makeBackup(s, SAT), SAT));
  }
  assert.deepEqual([s.champ.medals.small, s.counts.champ_won, s.counts.champ_podium, s.counts.champ_race], [[1, 0, 0], 1, 1, 5]); refuses("ended", () => open(fresh(s), "six")); assert.equal(runNow(s, "small", SAT + 7 * 86_400_000).rounds.length, 0);
  // A season that has begun goes on after Monday, and a jumped start is last without points or coins.
  const early = run(open(g, "e"), "finishRace", { id: "e", inputs: { launch: 5, shifts: [] } }, SAT); assert.deepEqual([early.champ!.place, early.reward?.coins, early.state.champ.runs.small.rounds[0].score], [7, undefined, null]); assert.equal(early.state.coins, g.coins); const later = SAT + 9 * 86_400_000; assert.equal(runNow(early.state, "small", later).week, W); assert.ok(open(fresh(early.state), "f", "a", at(early.state, later), later).race);
  const bad = structuredClone(s); bad.champ.runs.small.rounds[0].side = "nobody"; assert.equal(readBackup(makeBackup(bad, SAT), SAT), null); assert.equal(readBackup(makeBackup({ ...s, champ: { runs: {}, medals: { x: [1, 0, 0] } } }, SAT), SAT), null); assert.deepEqual(upgradeSave({ ...g, champ: undefined } as unknown as State, SAT).champ, NO_CHAMP);
});
test("coin races: known faces, cars matched to yours, and a pot of four entries", () => {
  assert.ok(tables.every((x, i) => !i || (x.level > tables[i - 1].level && x.entry > tables[i - 1].entry && x.skill[0] > tables[i - 1].skill[0] && x.skill[1] > tables[i - 1].skill[1])));
  for (const x of tables) for (let day = 20000; day < 20040; day++) { const spot = { table: x.id, day, n: day % 3 }, f = field(spot); assert.equal(new Set([f.first, f.last, f.out]).size, 3); assert.equal(takerOf(spot, 1), f.last); assert.ok([f.first, f.last].includes(takerOf(spot, 0))); assert.equal(potOf(x), 4 * x.entry);
    for (const stage of [0, 1] as const) for (const power of [185, 245, 395, 520, 700, 950]) { const r = potRace(potId(spot, stage, power))!; assert.equal(r.person, stage ? f.last : f.first); assert.equal(r.rival.skill, x.skill[stage]); const theirs = cat.powerAt(r.rival.car, r.rival.engine); assert.ok(Math.abs(theirs / power - 1) < 0.16, `${theirs} against ${power}`); cat.rim(r.rival.rim!); } }
  for (const id of ["pot:x:1:0:0:200", "pot:tea:1:0:2:200", "pot:tea:-1:0:0:200", "pot:tea:1:0:0:0", "pot:tea:1:0:0", "pot:tea:1:0:0:200:9", "sari"]) assert.equal(potRace(id), null, id);
});
test("a coin race: paid once, two wins for the pot, one loss ends it, and three a day", () => {
  const g = game({ level: 5, xp: cat.xpFor(5) + 5, coins: 1000, cars: [{ id: "a", model: "suzuki-jimny-2018", paint: "#2456a8", place: null, care: structuredClone(game().cars[0].care) }] }), pw = carPower(g.cars[0]), D = 86_400_000, fresh = (s: State): State => ({ ...s, cars: s.cars.map((c) => ({ ...c, fuel: undefined, care: structuredClone(g.cars[0].care) })) });
  const enter = (s: State, id: string, table = "tea", now = SAT) => run(fresh(s), "openPot", { id, table, car: "a", seed: 7 }, now).state, end = (s: State, id: string, inputs = perfectRun(7, pw), now = SAT) => run(s, "finishRace", { id, inputs }, now), early = { launch: 5, shifts: [] };
  refuses("level", () => enter(g, "x", "bridge")); refuses("tutorial", () => enter({ ...g, tutorial: 0 }, "x")); refuses("coins", () => enter({ ...g, coins: 99 }, "x")); refuses("ended", () => run(g, "openRace", { id: "x", car: "a", rival: potId({ table: "tea", day: potDay(SAT), n: 0 }, 0, pw), practice: false, seed: 7 }, SAT)); refuses("ended", () => run(g, "openRace", { id: "x", car: "a", rival: "pot:nope", practice: true, seed: 7 }, SAT));
  let s = enter(g, "p1"); assert.equal(s.coins, 900); assert.equal(run(s, "openPot", { id: "p1", table: "tea", car: "a", seed: 7 }, SAT).state.coins, 900, "a repeat pays nothing"); refuses("pot_open", () => enter({ ...s, race: null }, "p2")); refuses("race", () => run({ ...s, race: null }, "racePot", { id: "p2", car: "a", seed: 7 }, SAT)); assert.ok(readBackup(makeBackup(s, SAT), SAT));
  const semi = end(s, "p1"); assert.deepEqual([semi.pot!.won, semi.pot!.stage, semi.pot!.coins, semi.reward?.coins, semi.state.pot.open?.stage, semi.state.pot.open?.run], [true, 0, undefined, undefined, 1, null]); refuses("race", () => end(semi.state, "p1")); assert.ok(readBackup(makeBackup(semi.state, SAT), SAT));
  s = run(fresh(semi.state), "racePot", { id: "f1", car: "a", seed: 7 }, SAT).state; assert.equal(s.coins, 900, "the final is paid for"); const fin = end(s, "f1"); assert.deepEqual([fin.pot!.coins, fin.reward?.coins, fin.state.coins, fin.state.pot.open, fin.state.counts.pot_won, fin.state.counts.pot_entered], [400, 400, 1300, null, 1, 1]); refuses("race", () => end(fin.state, "f1"));
  // A loss costs the entry and still pays a little XP. The crew adds nothing to a pot.
  const lost = end(enter(fin.state, "p2"), "p2", early); assert.deepEqual([lost.pot!.won, lost.state.coins, lost.state.pot.open, lost.reward?.xp], [false, 1200, null, cat.lossXp(tables[0].xp)]);
  const third = end(enter(lost.state, "p3"), "p3", early).state; assert.equal(usedOn(third, SAT), POT.perDay); refuses("pot_day", () => enter(third, "p4")); refuses("pot_day", () => enter(third, "p4", "tea", SAT - 2 * D)); assert.equal(usedOn(third, SAT + D), 0); assert.ok(enter(third, "p4", "tea", SAT + D).race);
  // Cut off: once more with the same luck and no new fuel, and then only a loss is left.
  const cut = { ...enter(g, "c"), race: null }, again = run(cut, "resumePot", { id: "c" }, SAT).state; assert.deepEqual([again.race!.seed, again.race!.power, again.coins, fuelOf(again, 0)], [7, pw, 900, fuelOf(cut, 0)]); refuses("claimed", () => run({ ...again, race: null }, "resumePot", { id: "c" }, SAT)); assert.ok(end(again, "c").pot!.won); const left = run(again, "leavePot", {}, SAT).state; assert.deepEqual([left.pot.open, left.race, left.coins], [null, null, 900]); refuses("gone", () => run(left, "leavePot", {}, SAT)); refuses("gone", () => run({ ...cut, cars: [{ ...g.cars[0], id: "b" }] }, "resumePot", { id: "c" }, SAT));
  for (const bad of [{ used: 9 }, { open: { table: "x", day: 1, n: 0, stage: 0, run: null } }, { open: { table: "tea", day: 1, n: 0, stage: 2, run: null } }, { open: { table: "tea", day: 1, n: 0, stage: 0, run: { id: "r", car: "a", seed: 1, power: -1, again: false } } }]) assert.equal(readBackup(makeBackup({ ...g, pot: { ...NO_POT, ...bad } } as State, SAT), SAT), null); assert.deepEqual(upgradeSave({ ...g, pot: undefined } as unknown as State, SAT).pot, NO_POT);
});
test("the mailbox: letters come by day, gifts are taken once, and a full box makes room", () => {
  const g = game({ mail: structuredClone(NO_MAIL), level: 5, xp: cat.xpFor(5) }), box = mailbox(g, SAT); assert.deepEqual(box.map((l) => l.kind), ["meet", "expo", "welcome"], "the welcome lies at the bottom"); assert.equal(waiting(box), 3); assert.deepEqual(due({ ...g, level: 1 }, SAT).map((l) => l.kind), ["welcome"]); assert.deepEqual(run({ ...g, tutorial: 0 }, "refuseMeet", { n: 0 }, SAT).state.mail, NO_MAIL, "not while learning");
  const read = run(g, "readLetter", { id: "welcome" }, SAT).state; assert.equal(waiting(read.mail.list), 3, "read, but the gift is still in it"); const got = run(read, "takeMail", { id: "welcome" }, SAT); assert.equal(got.state.coins, g.coins + MAIL.welcome); assert.deepEqual(run(got.state, "takeMail", { id: "welcome" }, SAT).state, got.state); assert.equal(waiting(got.state.mail.list), 2); refuses("gone", () => run(got.state, "takeMail", { id: "x" }, SAT)); assert.equal(got.state.vip.spent, g.vip.spent);
  assert.equal(due(got.state, SAT).length, 0, "once a day"); const kept = run(read, "dropMail", { id: "welcome" }, SAT).state; assert.ok(kept.mail.list.some((l) => l.id === "welcome"), "a gift is never thrown away"); assert.equal(run(got.state, "dropMail", {}, SAT).state.mail.list.length, 2);
  // Known people write, the better known you are the more a sponsor pays, and staying away brings no pile.
  const club = { said: 9e5, entry: null, fame: 600, friends: Object.fromEntries(members.map((m) => [m.id, 8])) }, star = game({ level: 5, xp: cat.xpFor(5), kopdar: club, mail: { day: dayNumber(SAT), list: [] } }); let coins = 0, gems = 0, fuel = 0, s = star; assert.equal(writeChance(20), 1); assert.equal(writeChance(0), 0);
  for (let d = 1; d <= 70; d++) { const now = SAT + d * 86_400_000, out = run(s, "takeMail", {}, now); s = out.state; coins += out.reward?.coins ?? 0; gems += out.reward?.credits ?? 0; assert.equal(s.mail.list.filter((l) => l.kind === "friend" && l.n === dayNumber(now)).length, 1); assert.ok(s.mail.list.length <= MAIL.size); } fuel = s.can;
  assert.equal(gems, 10); assert.ok(fuel > 100 && fuel <= 280, `${fuel}`); assert.ok(coins > 70 * 200 && coins < 70 * 450, `${coins}`); const back = due(star, SAT + 40 * 86_400_000); assert.equal(back.filter((l) => l.kind === "friend").length, 1); assert.equal(back.filter((l) => l.kind === "sponsor").length, 1); assert.equal(back.find((l) => l.kind === "sponsor")!.gift!.coins, fameRanks[4].week);
  const few = Array.from({ length: 200 }, (_, d) => due({ ...star, kopdar: { ...club, friends: { nino: 1 } } }, SAT + d * 7 * 86_400_000 + 86_400_000).filter((l) => l.kind === "friend").length).reduce((a, b) => a + b, 0); assert.ok(few > 50 && few < 110, `${few}`);
  // An exhibition writes once.
  const start = (() => { let t = SAT; while (!expoNow(t) || dayNumber(expoNow(t)!.start) !== dayNumber(t)) t += 86_400_000; return t; })(), before = game({ level: 5, mail: { day: dayNumber(start) - 1, list: [] } }); assert.ok(due(before, start).some((l) => l.kind === "expo")); assert.ok(!due({ ...before, mail: { day: dayNumber(start), list: [] } }, start + 86_400_000).some((l) => l.kind === "expo"));
  // A full box: what is done goes first, and gifts stay.
  const old = Array.from({ length: MAIL.size }, (_, i): Letter => ({ id: `rank-${i}x`, kind: "welcome", at: 1, n: 0, ...(i === 20 ? { read: true } : { gift: { coins: 1 } }) })), fullBox = mailbox({ ...star, mail: { day: dayNumber(SAT), list: old } }, SAT + 86_400_000); assert.equal(fullBox.length, MAIL.size); assert.ok(!fullBox.some((l) => l.id === "rank-20x"));
  // Every letter can be written in both languages, and nothing odd gets into a backup.
  const all: Letter[] = [...s.mail.list, ...Array.from({ length: 7 }, (_, i): Letter => ({ id: `rank-${i + 1}`, kind: "rank", at: 1, n: i + 1 })), ...box, { id: "circle-5", kind: "circle", at: 1, n: 5 }, { id: "expo-3", kind: "expo", at: 1, n: 3 }]; for (const l of all) { const w = written(l); assert.ok(w.from && w.title[0] && w.title[1] && w.body[0] && w.body[1]); assert.ok(isLetter(l)); }
  assert.ok(readBackup(makeBackup(s, SAT), SAT)); for (const change of [(x: any) => { x.mail.list = [{ id: "a", kind: "x", at: 1, n: 0 }]; }, (x: any) => { x.mail.list = [{ id: "a", kind: "welcome", at: 1, n: 0, gift: { coins: 1e8 } }]; }, (x: any) => { x.mail.list = [{ id: "a", kind: "friend", at: 1, n: 0, who: "zz" }]; }, (x: any) => { x.mail.list = [x.mail.list[0], x.mail.list[0]]; }, (x: any) => { x.kopdar.friends.zz = 1; }, (x: any) => { x.kopdar.fame = -1; }, (x: any) => { x.kopdar.entry = { n: 1, car: members[0].car, talked: ["zz"] }; }]) { const x = structuredClone(s); change(x); assert.equal(readBackup(makeBackup(x, SAT), SAT), null); }
  const { kopdar: _, mail: __, ...before155 } = g; const up = upgradeSave(structuredClone(before155) as unknown as State, SAT); assert.deepEqual([up.kopdar.fame, up.mail], [0, NO_MAIL]); assert.equal(holds({ id: "", kind: "welcome", at: 0, n: 0 }), false);
});
test("drive-in cinema: everybody can always see, wishes can always come true, and a show pays once", () => {
  const day = dayOf(T), DAY = 86_400_000, g: State = { ...game({ level: 30, coins: 100_000 }), tutorial: TUTORIAL_DONE }, start = (s: State, film = "flat", id = "a", now = T) => run(s, "startShow", { id, film, seed: 77 }, now), low = { ...g, level: 7 };
  assert.equal(new Set(cin.people.map((p) => p.id)).size, cin.people.length); assert.ok(cin.genres.every((x) => cin.people.some((p) => cin.loves(p.id) === x.id)), "every kind of film has a fan"); assert.ok(cat.allCars.every((c) => [0, 1, 2].includes(cin.heightOf(c.id)))); assert.deepEqual([cin.heightOf("honda-mobilio-rs-2017"), cin.heightOf("vw-kombi-1965"), cin.heightOf("ferrari-f40-1987")], [1, 2, 0]);
  // Whatever the seed: the parking man lets everybody see, and there is a way that also grants every wish.
  for (let seed = 0; seed < 60; seed++) for (const [cols, guests] of [[3, 9], [3, 5], [4, 12], [4, 10]]) {
    const list = cin.guestsOf({ seed, cols, guests }), man = cin.parkRest(list, cols, Array(guests).fill(null)); assert.equal(new Set(man).size, guests); assert.ok(cin.seatsOf(list, cols, man).every((x) => x.see), `seed ${seed}`);
    assert.ok(list.some((x) => x.wish) && list.filter((x) => x.wish).length <= Math.ceil(guests / 2)); const orders = cin.ordersOf({ id: "", film: "flat", seed, cols, guests, stand: 0 }); assert.equal(new Set(orders.map((o) => o.guest)).size, guests); assert.ok(orders.every((o) => cin.snack(o.item).stand === 0));
  }
  // By trying: with nine cars the wishes and the view go together.
  const solve = (list: cin.Guest[], cols: number) => { const spots: (number | null)[] = Array(list.length).fill(null), total = cols * 3, go = (n: number): boolean => { if (n === list.length) return cin.seatsOf(list, cols, spots).every((x, i) => x.see && (x.wish || !list[i].wish)); for (let at = 0; at < total; at++) { if (spots.includes(at)) continue; spots[n] = at; const w = list[n].wish, row = Math.floor(at / cols), fine = (!w || w.kind === "friend" || (w.kind === "front" ? row === 0 : w.kind === "back" ? row === 2 : at % cols === cols - 1)) && spots.every((x, i) => { if (x === null) return true; const o = list[i].wish; return cin.seatsOf(list, cols, spots)[i].see && (o?.kind !== "friend" || spots[o.who] === null || cin.seatsOf(list, cols, spots)[i].wish); }); if (fine && go(n + 1)) return true; spots[n] = null; } return false; }; return go(0) ? (spots as number[]) : null; };
  for (const seed of [1, 2, 3, 77]) assert.ok(solve(cin.guestsOf({ seed, cols: 3, guests: 9 }), 3), `seed ${seed} can be solved`);
  // A taller car in front hides the screen, a lower one does not.
  const p = cin.people[0], two = [{ p, height: 2 as const }, { p, height: 0 as const }]; assert.deepEqual(cin.seatsOf(two, 3, [0, 3]).map((x) => x.see), [true, false]); assert.deepEqual(cin.seatsOf(two, 3, [3, 0]).map((x) => x.see), [true, true]); assert.deepEqual(cin.seatsOf(two, 3, [0, 4]).map((x) => x.see), [true, true]); assert.deepEqual(cin.seatsOf([{ p, height: 0, wish: { kind: "friend", who: 1 } }, two[0]], 3, [2, 3])[0], { see: true, wish: false }, "the next row is not beside");
  refuses("level", () => start({ ...g, level: 6 })); refuses("level", () => start(low, "dragon")); refuses("tutorial", () => start({ ...g, tutorial: 1 })); refuses("coins", () => start({ ...g, coins: 10 }, "trunk"));
  const on = start(low, "trunk").state; assert.deepEqual([on.coins, on.cinema.used, on.cinema.open?.guests], [100_000 - 40, 1, 9], "a new film fills the lot"); assert.deepEqual(start(on, "trunk").state, on, "a second click starts nothing"); refuses("cinema_open", () => start(on, "flat", "b")); refuses("cinema_open", () => run(on, "growCinema", { id: "lot", to: 1 }, T));
  const list = cin.guestsOf(on.cinema.open!), best = solve(list, 3)!, all = list.map((_, i) => i), end = (spots: number[], served: number[], s = on) => run(s, "endShow", { id: "a", spots, served }, T); for (const bad of [[best.slice(1), all], [best.map(() => 0), all], [best, [0, 0]], [best, [9]], [best.map((x) => x + 1), all]]) refuses("layout", () => end(bad[0], bad[1]));
  const fine = end(best, all), b = fine.show!; assert.deepEqual([b.stars, b.see, b.wishes, b.served, b.first, fine.reward?.credits], [3, 9, b.wished, 9, true, 1]); assert.equal(fine.reward?.coins, b.tickets + b.tips + b.snacks); assert.equal(fine.state.cinema.open, null); assert.equal(end(best, all, fine.state).reward, undefined, "it pays once"); assert.equal(fine.state.counts.snack_sold, 9);
  const poor = end(cin.parkRest(list, 3, Array(9).fill(null)).reverse(), []).show!; assert.ok(poor.coins < b.coins && poor.stars === 1 && !poor.first);
  // Four shows a day, fewer cars for the same film, and never below five.
  let s = fine.state; for (const id of ["b", "c", "d"]) { s = start(s, "trunk", id).state; s = run(s, "endShow", { id, spots: cin.guestsOf(s.cinema.open!).map((_, i) => i), served: [] }, T).state; } assert.equal(cin.showsLeft(s, day), 0); refuses("cinema_day", () => start(s, "flat", "e")); assert.equal(start(s, "flat", "e", T + DAY).state.cinema.used, 1);
  const hot = cin.hotToday(7, T), other = cin.films.find((f) => f.genre !== hot && f.level <= 9)!; assert.ok(cin.films.some((f) => f.genre === hot && f.level <= 7)); assert.equal(cin.crowdOf({ cinema: { ...cin.NO_CINEMA, best: { [other.id]: 1 } } }, other, hot, day), 7); assert.equal(cin.crowdOf({ cinema: { ...cin.NO_CINEMA, best: { [other.id]: 1 }, day, ran: [other.id] } }, other, hot, day), 5);
  // Building: the lot, the screen and the stand, and the drive-in of the business town helps.
  let up = run(g, "growCinema", { id: "lot", to: 1 }, T).state; assert.deepEqual([up.coins, cin.colsOf(up)], [92_000, 4]); assert.deepEqual(run(up, "growCinema", { id: "lot", to: 1 }, T).state, up); refuses("gone", () => run(up, "growCinema", { id: "lot", to: 2 }, T)); refuses("gone", () => run(up, "growCinema", { id: "screen", to: 2 }, T)); refuses("level", () => run(low, "growCinema", { id: "screen", to: 1 }, T));
  up = run(up, "growCinema", { id: "screen", to: 1 }, T).state; assert.equal(cin.moreFor(up, T), 1.12); assert.ok(cin.moreFor({ ...up, business: { rows: 1, plots: { p0: { id: "drive", at: 0, level: 2 } }, done: [] } }, T) > 1.19);
  assert.equal(cin.cinemaCalls({ ...g, level: 6 }, day), false); assert.equal(cin.cinemaCalls(g, day), true); assert.equal(cin.cinemaCalls(fine.state, day), false); assert.equal(cin.cinemaCalls(on, day), true);
  const { cinema: _, ...old } = structuredClone(g); assert.deepEqual(upgradeSave(old as unknown as State, T).cinema, cin.NO_CINEMA); assert.deepEqual(readBackup(makeBackup(on, T), T)?.state.cinema, on.cinema);
  for (const bad of [{ used: 5 }, { best: { x: 1 } }, { best: { flat: 4 } }, { ran: ["x"] }, { up: { lot: 2, screen: 0, stand: 0 } }, { open: { ...on.cinema.open!, guests: 13 } }, { open: { ...on.cinema.open!, film: "x" } }]) assert.equal(readBackup(makeBackup({ ...on, cinema: { ...on.cinema, ...bad } as State["cinema"] }, T), T), null, JSON.stringify(bad));
});
test("the car quiz: fair questions, one answer each, and it pays once", () => {
  const day = dayOf(T), DAY = 86_400_000, g: State = { ...game({ level: 5, coins: 0 }), tutorial: TUTORIAL_DONE }, seen = new Map<string, number>(), asked = new Set<string>();
  for (let seed = 0; seed < 400; seed++) for (const sound of [true, false]) {
    const list = qz.questionsOf({ seed, sound }), at = `seed ${seed}`; assert.equal(list.length, 10); assert.equal(new Set(list.map((q) => q.car)).size, 10, `${at}: every car once`); assert.equal(list.some((q) => q.kind === "sound"), sound); assert.deepEqual(qz.questionsOf({ seed, sound }), list);
    list.forEach((q, n) => {
      seen.set(q.kind, (seen.get(q.kind) ?? 0) + 1); asked.add(q.car); assert.equal(q.options.length, 4, `${at}: four answers`); const texts = q.options.map((o) => ("car" in o ? cat.carModel(o.car).name : o.text[0])); assert.equal(new Set(texts).size, 4, `${at}: ${q.kind} ${texts}`);
      const cars = q.options.flatMap((o) => ("car" in o ? [cat.carModel(o.car)] : [])), me = cat.carModel(q.car); if (cars.length) assert.equal(cars[q.right].id, q.car);
      if (q.kind === "oldest") assert.ok(cars.every((c) => c.id === q.car || c.year >= me.year + 4)); if (q.kind === "fastest") assert.ok(cars.every((c) => c.id === q.car || c.top <= me.top - 15)); if (q.kind === "sound") assert.equal(new Set(cars.map((c) => qz.voice(c.id))).size, 4); if (q.kind === "story") assert.ok(qz.tellable(me));
      const gone = qz.halfOf(seed, n, q); assert.ok(gone.length === 2 && !gone.includes(q.right)); const f = qz.friendOf(seed, n, q, gone); assert.ok(!gone.includes(f.pick) && f.pick >= 0 && f.pick < 4);
    });
  }
  assert.equal(asked.size, cat.allCars.length, "every car comes up"); assert.equal(seen.size, 9); let sure = 0; for (let i = 0; i < 1000; i++) { const q = qz.questionsOf({ seed: i % 50, sound: false })[i % 10]; if (qz.friendOf(i, i % 10, q, []).pick === q.right) sure++; } assert.ok(sure > 740 && sure < 860, `friends are right ${sure} times in 1000`);
  const start = (s: State, id = "a", now = T, seed = 5) => run(s, "startQuiz", { id, seed, sound: true }, now).state, answer = (s: State, n: number, pick: number, now = T, id = "a") => run(s, "answerQuiz", { id, n, pick }, now), play = (s: State, ok: (n: number) => boolean, now = T) => { let out = { state: s } as ReturnType<typeof answer>; const o = s.quiz.open!, list = qz.questionsOf(o); for (let n = o.given.length; n < 10; n++) out = answer(out.state, n, ok(n) ? list[n].right : (list[n].right + 1) % 4, now, o.id); return out; };
  refuses("level", () => start({ ...g, level: 2 })); refuses("tutorial", () => start({ ...g, tutorial: 1 })); const on = start(g); assert.deepEqual(start(on), on, "a second click starts nothing"); refuses("quiz_open", () => start(on, "b")); assert.equal(on.quiz.used, 1);
  for (const pick of [4, -2, 0.5]) refuses("gone", () => answer(on, 0, pick)); refuses("gone", () => answer(on, 1, 0)); const one = answer(on, 0, -1).state; assert.deepEqual(answer(one, 0, 2).state, one, "one answer for a question"); assert.deepEqual([one.quiz.open?.given, one.quiz.known], [[-1], []]);
  const help = run(one, "helpQuiz", { id: "a", help: "half" }, T).state; assert.deepEqual(help.quiz.open?.helps, { half: 1 }); assert.deepEqual(run(answer(help, 1, 0).state, "helpQuiz", { id: "a", help: "half" }, T).state.quiz.open?.helps, { half: 1 }, "each help once");
  const ten = play(on, () => true), pay = qz.quizPay(5, Array(10).fill(true)); assert.deepEqual(ten.quiz, { right: 10, perfect: true, record: true, paid: true, fresh: ten.state.quiz.known, gift: 1 }); assert.deepEqual([ten.reward?.coins, ten.reward?.credits, ten.state.quiz.known.length, ten.state.quiz.gifts, ten.state.quiz.open], [pay.coins, 2, 10, 1, null], "a gem for ten out of ten and one for ten cars"); assert.equal(answer(ten.state, 9, 0).reward, undefined); assert.deepEqual([ten.state.counts.quiz_right, ten.state.counts.quiz_done, ten.state.counts.quiz_perfect], [10, 1, 1]);
  const again = play(start(ten.state, "b"), () => true); assert.deepEqual([again.reward?.credits, again.quiz?.fresh, again.quiz?.record], [undefined, [], false], "one gem a day, and nothing new to know"); const half = play(start(again.state, "c"), (n) => n < 5); assert.equal(half.reward?.coins, qz.quizPay(5, Array.from({ length: 10 }, (_, n) => n < 5)).coins); assert.equal(qz.quizLeft(half.state, day), 0);
  const free = play(start(half.state, "d"), () => true); assert.deepEqual([free.reward, free.quiz?.paid, free.state.counts.quiz_done], [undefined, false, 3], "practice does not pay"); assert.equal(start(free.state, "e", T + DAY).quiz.used, 1); assert.ok(play(start(free.state, "e", T + DAY), () => true, T + DAY).reward?.credits, "a new day, a new gem");
  const none = play(start(g), () => false); assert.deepEqual([none.quiz?.right, none.reward?.coins ?? 0], [0, 0]);
  const { quiz: _, ...old } = structuredClone(g); assert.deepEqual(upgradeSave(old as unknown as State, T).quiz, qz.NO_QUIZ); assert.deepEqual(readBackup(makeBackup(help, T), T)?.state.quiz, help.quiz);
  for (const bad of [{ used: 4 }, { best: 11 }, { known: ["x"] }, { known: ["fiat-500-1957", "fiat-500-1957"] }, { gifts: 5 }, { open: { ...on.quiz.open!, given: Array(10).fill(0) } }, { open: { ...on.quiz.open!, given: [7] } }, { open: { ...on.quiz.open!, helps: { x: 1 } } }]) assert.equal(readBackup(makeBackup({ ...on, quiz: { ...on.quiz, ...bad } as State["quiz"] }, T), T), null, JSON.stringify(bad));
});
test("oval races: closed rings, better drivers win, one stop at the pits, and it pays once", () => {
  const day = dayOf(T), DAY = 86_400_000, ride: ov.Ride = { power: 240, crew: 0 }, g: State = { ...game({ level: 50, coins: 0 }), tutorial: TUTORIAL_DONE, cars: [{ id: "c", model: "nissan-240sx-1995", paint: "#1f8fe0", place: null }] } as State;
  for (const x of ov.ovals) {
    const c = ov.ringOf(x.id), end = c.line.at(-1)!, skills = Array.from({ length: 7 }, (_, i) => x.skill[0] + ((x.skill[1] - x.skill[0]) * i) / 6); assert.ok(Math.hypot(end.x - c.line[0].x, end.y - c.line[0].y) < 1, `${x.id} is closed`); assert.ok(Math.min(x.r1, x.r2) > -ov.OVAL.box + 2, "the pits fit inside"); assert.ok(ov.boxOf(c, 0) > c.pit.from + 9 && ov.boxOf(c, 7) < c.pit.to - 8 && ov.boxOf(c, 1) - ov.boxOf(c, 0) > 5); assert.ok((x.laps - 1) / x.laps < ov.OVAL.tank && ov.OVAL.tank < 1, "a tank lasts up to the last stop, and never to the finish");
    const at = (skill: number) => { let sum = 0; for (let i = 0; i < 6; i++) sum += ov.driveRace(x.id, ride, skills, i * 7 + 1, ov.botMoves(x.id, ride, skills, i * 7 + 1, skill)).place; return sum / 6; }, [bad, fair, best] = [at(0), at(0.5), at(1)]; assert.ok(bad > fair && fair >= best && best < 2 && bad > 4, `${x.id}: better drivers win: ${bad} ${fair} ${best}`);
    const none = ov.driveRace(x.id, ride, skills, 5, []), held = ov.driveRace(x.id, ride, skills, 5, [0, ov.GAS_ON]), good = ov.driveRace(x.id, ride, skills, 5, ov.botMoves(x.id, ride, skills, 5, 1)); assert.equal(none.place, 8); assert.ok(held.place > 5 && held.cars[ov.ME].fuel === 0 && held.cars[ov.ME].stops === 0, `${x.id}: without a stop the fuel runs out`); assert.deepEqual([good.cars[ov.ME].stops, good.cars[ov.ME].laps, good.walls], [1, x.laps, 0]); assert.ok(good.tick < 100 * ov.OVAL.hz && none.tick < 130 * ov.OVAL.hz); assert.ok(good.cars.every((q) => q.stops === 1), "everybody stops once");
  }
  // In the box: the middle is perfect, a helper widens the zone, and doing nothing takes longer.
  const x = ov.ringOf("square"), box = (crew: number, mark: number) => { const r = ov.newRace(x, [0.5], 1), c = r.cars[ov.ME]; c.pit = 2; c.swing = Math.round((mark * ov.OVAL.swing) / 2); ov.press(x, { power: 240, crew }, r, ov.ME, ov.GAS_ON); return c.wheels[0]; }; assert.deepEqual([box(0, 0.5), box(0, 0.39), box(0, 0.1), box(0, 0.25), box(3, 0.25)], ["perfect", "good", "slow", "slow", "good"]);
  // Nobody moves into a car beside them, and the outer lane holds more speed but takes longer.
  { const r = ov.newRace(x, [0.5], 1), [me, foe] = r.cars; Object.assign(me, { s: 20, lane: 0, off: ov.laneAt(0) }); Object.assign(foe, { s: 22, lane: 1, off: ov.laneAt(1) }); ov.press(x, ride, r, ov.ME, ov.OUTER); assert.equal(me.lane, 0); foe.s = 40; ov.press(x, ride, r, ov.ME, ov.OUTER); assert.equal(me.lane, 1); ov.press(x, ride, r, ov.ME, ov.OUTER); ov.press(x, ride, r, ov.ME, ov.OUTER); assert.equal(me.lane, 2); const [a, b] = [0, 2].map((l) => ov.holds(x, 25, ov.laneAt(l), 0)); assert.ok(b > a && b / (25 + ov.laneAt(2)) < a / (25 + ov.laneAt(0))); assert.ok(ov.holds(x, 25, 0, 1) < ov.holds(x, 25, 0, 0)); }
  for (const [l, ok] of [[[], true], [[0, 1, 0, 0, 9, 4], true], [[0], false], [[5, 1, 4, 0], false], [[0, 5], false], [[-1, 1], false], [["x", 1], false], [Array(8002).fill(1), false]] as const) assert.equal(ov.areMoves(l), ok);
  // Friends first, then drivers from town, all different.
  const alone = ov.pickFoes({ level: 1, kopdar: g.kopdar, phone: g.phone }, 5), crowd = ov.pickFoes({ level: 50, phone: g.phone, kopdar: { ...g.kopdar, friends: Object.fromEntries(members.map((m) => [m.id, 1])) } }, 5); assert.ok(alone.includes("sari") && alone.filter((id) => /^c\d/.test(id)).length === 6); assert.ok(crowd.every((id) => du.isBuddy(id))); for (const foes of [alone, crowd]) { assert.equal(new Set(foes).size, 7); const f = ov.fieldOf({ oval: "egg", seed: 5, power: 240, foes }); assert.equal(new Set(f.map((y) => y.name)).size, 7); f.forEach((y) => cat.carModel(y.car)); assert.deepEqual([Math.min(...f.map((y) => y.skill)), Math.max(...f.map((y) => y.skill))], ov.oval("egg").skill); }
  const start = (s: State, id = "a", now = T, t = "square") => run(s, "startOval", { id, oval: t, car: "c", seed: 5 }, now).state, end = (s: State, moves: number[], id = "a", now = T) => run(s, "finishOval", { id, moves }, now), moves = (s: State, skill = 1) => { const o = s.oval.open!; return ov.botMoves(o.oval, o, ov.fieldOf(o).map((f) => f.skill), o.seed, skill); };
  refuses("tutorial", () => start({ ...g, tutorial: 1 })); refuses("level", () => start({ ...g, level: 5 })); const on = start(g); assert.deepEqual([on.oval.open?.power, on.oval.open?.crew, on.oval.open?.foes.length], [carPower(g.cars[0]), 0, 7]); assert.deepEqual(start(on), on, "a second click starts nothing"); refuses("race", () => end(on, [1])); assert.equal(end(on, [], "other").oval, undefined);
  const o0 = ov.ovals[0], won = end(on, moves(on)); assert.deepEqual([won.oval?.place, won.oval?.first, won.oval?.record, won.oval?.paid, won.reward?.coins, won.reward?.credits, won.reward?.xp], [0, true, true, true, o0.coins, o0.gems, o0.xp]); assert.deepEqual([won.oval?.order.length, won.oval?.order[0], won.oval?.stops], [8, { who: -1, gap: 0 }, 1]); assert.deepEqual([won.state.oval.open, won.state.oval.used, won.state.oval.best.square, won.state.counts.oval_run, won.state.counts.oval_won, won.state.counts.oval_podium, won.state.counts.race_won, won.state.counts.pit_perfect], [null, 1, 1, 1, 1, 1, 1, 1]); assert.ok(won.state.oval.lap.square > 600); assert.equal(end(won.state, []).reward, undefined, "it pays once");
  const full = (s: State): State => ({ ...s, cars: s.cars.map((c) => ({ ...c, fuel: 30 })) }), lost = end(start(full(won.state), "b"), [], "b"); assert.deepEqual([lost.oval?.place, lost.reward?.coins, lost.reward?.xp, lost.state.oval.best.square], [7, undefined, Math.round(o0.xp * 0.3), 1], "the last place still learns something"); const s3 = start(full(lost.state), "c"), again = end(s3, moves(s3), "c"); assert.deepEqual([again.oval?.first, again.reward?.credits], [false, undefined], "one time gems");
  const s4 = start({ ...full(again.state), oval: { ...again.state.oval, used: ov.OVAL.perDay } }, "d"), free = end(s4, moves(s4), "d"); assert.deepEqual([free.oval?.paid, free.reward?.coins, free.reward?.xp, ov.ovalsLeft(free.state, day), ov.ovalsLeft(free.state, dayOf(T + DAY))], [false, undefined, o0.xp, 0, ov.OVAL.perDay]);
  const { oval: _, ...old } = structuredClone(g); assert.deepEqual(upgradeSave(old as unknown as State, T).oval, ov.NO_OVALS); const kept = readBackup(makeBackup(start(full(won.state), "f"), T), T)?.state.oval; assert.deepEqual([kept?.open, kept?.best], [null, { square: 1 }], "a race is not finished on another device");
  for (const bad of [{ used: 9 }, { best: { x: 1 } }, { best: { square: 9 } }, { best: { square: 0 } }, { lap: [] }, { n: -1 }, { open: { ...on.oval.open!, oval: "x" } }, { open: { ...on.oval.open!, crew: 4 } }, { open: { ...on.oval.open!, foes: ["sari"] } }, { open: { ...on.oval.open!, foes: Array(7).fill("nobody") } }]) assert.equal(readBackup(makeBackup({ ...on, oval: { ...on.oval, ...bad } as State["oval"] }, T), T), null, JSON.stringify(bad));
});

test("drift races: courses that never cross, one pedal, fair rivals, and it pays once", () => {
  const day = dayOf(T), DAY = 86_400_000, ride: df.Ride = { power: 240, drive: "rear" }, g: State = { ...game({ level: 50, coins: 0 }), tutorial: TUTORIAL_DONE, cars: [{ id: "c", model: "nissan-240sx-1995", paint: "#1f8fe0", place: null }] } as State;
  for (const x of df.tracks) {
    const c = df.courseOf(x.id); assert.ok(c.length > 400 && c.length < 700 && c.corners.length >= 7, x.id); assert.ok(c.corners.every((k, i) => k.to > k.from && k.from - (c.corners[i - 1]?.to ?? 0) >= 0));
    // Parts of the road that are not next to each other keep a whole road between them.
    let near = 99; for (let i = 0; i < c.line.length; i += 4) for (let j = i + 80; j < c.line.length; j += 4) near = Math.min(near, Math.hypot(c.line[i].x - c.line[j].x, c.line[i].y - c.line[j].y)); assert.ok(near > df.DRIFT.width + 4, `${x.id}: ${near.toFixed(1)} m apart`);
    const at = (skill: number, r = ride) => { let sum = 0; for (let i = 0; i < 12; i++) sum += df.driveRun(x.id, r, df.botMoves(x.id, r, skill, i * 7 + 1)).points; return sum / 12; }; assert.ok(at(0.2) < at(0.6) && at(0.6) < at(1), `${x.id}: better drivers score more`);
    const lines = df.starLines(x.id); assert.ok(0 < lines[0] && lines[0] < lines[1] && lines[1] < lines[2] && lines[2] < df.parOf(x.id)); assert.equal(df.starsFor(x.id, lines[1]), 2);
    const nothing = df.driveRun(x.id, ride, []), held = df.driveRun(x.id, ride, [0]); assert.deepEqual([nothing.points, nothing.spins], [0, 0], "driving straight scores nothing"); assert.ok(held.spins >= 5 && held.points < lines[0], `${x.id}: holding on spins ${held.spins} times for ${held.points} points`); assert.ok(nothing.tick < 60 * df.DRIFT.hz, "under a minute"); assert.equal(nothing.grades.length, c.corners.length);
    const field = df.fieldOf({ track: x.id, seed: 9, power: 240 }); assert.equal(field.length, 3); assert.deepEqual([new Set(field.map((f) => f.who.name)).size, new Set(field.map((f) => f.car)).size], [3, 3]); assert.ok(field[0].points >= field[1].points && field[1].points >= field[2].points);
  }
  const c0 = df.tracks[0]; assert.ok(df.halfFor(c0, "rear") > df.halfFor(c0, "all") && df.halfFor(c0, "all") > df.halfFor(c0, "front")); assert.equal(df.driveOf("honda-brio-2019"), "front"); assert.equal(df.driveOf("nissan-240sx-1995"), "rear");
  for (const [l, ok] of [[[], true], [[0, 0, 5], true], [[5, 4], false], [[-1], false], [[0.5], false], ["x", false], [Array(4001).fill(1), false]] as const) assert.equal(df.areMoves(l), ok);
  const start = (s: State, id = "a", now = T, t = "mall") => run(s, "startDrift", { id, track: t, car: "c", seed: 5 }, now).state, good = df.botMoves("mall", { power: carPower(g.cars[0]), drive: "rear" }, 1, 1), end = (s: State, moves = good, id = "a", now = T) => run(s, "finishDrift", { id, moves }, now);
  refuses("tutorial", () => start({ ...g, tutorial: 1 })); refuses("level", () => start({ ...g, level: 3 })); refuses("level", () => start({ ...g, level: 41 }, "a", T, "stadium")); const on = start(g); assert.deepEqual(start(on), on, "a second click burns no more fuel"); assert.equal(on.drift.open?.track, "mall"); assert.equal(end(on, good, "z").drift, undefined); refuses("race", () => end(on, [9, 3]));
  const won = end(on), x = c0; assert.deepEqual([won.drift?.place, won.drift?.stars, won.drift?.first, won.drift?.record, won.drift?.paid, won.reward?.coins, won.reward?.credits, won.reward?.xp], [0, 3, true, true, true, x.coins, x.gems, x.xp]); assert.deepEqual([won.state.drift.open, won.state.drift.used, won.state.counts.drift_run, won.state.counts.drift_won, won.state.counts.race_won], [null, 1, 1, 1, 1]); assert.equal(won.state.drift.best.mall, won.drift?.run.points); assert.equal(end(won.state).reward, undefined, "it pays once"); assert.equal(won.drift?.run.points, df.driveRun("mall", { power: on.drift.open!.power, drive: "rear" }, good).points);
  const full = (s: State): State => ({ ...s, cars: s.cars.map((c) => ({ ...c, fuel: 30 })) }), lost = end(start(full(won.state), "b"), [], "b"); assert.deepEqual([lost.drift?.place, lost.reward?.coins, lost.reward?.xp, lost.drift?.record, lost.state.drift.stars.mall], [3, undefined, Math.round(x.xp * 0.25), false, 3], "the last place still learns something, and stars stay"); const again = end(start(full(lost.state), "c"), good, "c"); assert.deepEqual([again.drift?.first, again.reward?.credits], [false, undefined], "one time gems");
  const spent = { ...full(again.state), drift: { ...again.state.drift, used: 5 } }, free = end(start(spent, "d"), good, "d"); assert.deepEqual([free.drift?.paid, free.reward?.coins, free.reward?.xp, df.driftLeft(free.state, day)], [false, undefined, x.xp, 0], "after five there is only XP"); assert.equal(end(start(full(free.state), "e", T + DAY), good, "e", T + DAY).reward?.coins, x.coins);
  const { drift: _, ...old } = structuredClone(g); assert.deepEqual(upgradeSave(old as unknown as State, T).drift, df.NO_DRIFT); const kept = readBackup(makeBackup(start(full(won.state), "f"), T), T)?.state.drift; assert.deepEqual([kept?.open, kept?.best], [null, won.state.drift.best], "a run is not finished on another device");
  for (const bad of [{ used: 6 }, { best: { x: 1 } }, { stars: { mall: 4 } }, { best: [] }, { n: -1 }, { open: { ...on.drift.open!, track: "x" } }, { open: { ...on.drift.open!, power: 0 } }]) assert.equal(readBackup(makeBackup({ ...on, drift: { ...on.drift, ...bad } as State["drift"] }, T), T), null, JSON.stringify(bad));
});
test("gifts: every neighbor has a taste, the postman brings something back, and bows come once", () => {
  const DAY = 86_400_000, day = (() => { let d = gf.dayAt(T); while (gf.partyOn({ level: 30 }, d) || gf.partyOn({ level: 30 }, d + 1)) d++; return d; })(), at = day * DAY + 5e7, g = game({ level: 30, xp: cat.xpFor(30), coins: 50_000 }), send = (s: State, who: string, what: string, paper: gf.PaperId = "dots", now = at) => run(s, "sendGift", { id: `g-${who}-${now}`, who, gift: what, paper, ribbon: "gold" }, now);
  for (const n of neighbors) { const x = gf.tastes[n.id], all = [...x.love, ...x.like, ...x.odd]; assert.equal(new Set(all).size, 8, n.id); assert.ok(all.every((id) => gf.gift(id)) && cat.item(x.keepsake).gift === "neighbor"); assert.ok(x.love.some((id) => gf.gift(id).level <= Math.max(6, n.level)), `${n.id} can be made happy early`); }
  assert.deepEqual([new Set(neighbors.map((n) => gf.tastes[n.id].paper)).size, new Set(neighbors.map((n) => gf.tastes[n.id].keepsake)).size, cat.items.filter((i) => i.gift === "neighbor").length], [6, 6, 6]);
  const one = send(g, "sari", "flowers"); assert.deepEqual([one.given?.like, one.given?.points, one.given?.bows, one.state.coins, one.reward?.xp], [3, 7, [], 50_000 - 90, 12], "their favorite paper adds a point"); refuses("claimed", () => send(one.state, "sari", "coffee")); refuses("level", () => send({ ...g, level: 2 }, "sari", "flowers")); refuses("level", () => send({ ...g, level: 5 }, "wayan", "flowers")); refuses("level", () => send({ ...g, level: 5 }, "sari", "watch")); refuses("coins", () => send({ ...g, coins: 50 }, "sari", "flowers")); refuses("gone", () => send(g, "nobody", "flowers")); refuses("gone", () => send(g, "sari", "flowers", "x" as gf.PaperId));
  const three = send(send(one.state, "bagas", "flowers").state, "rina", "wax").state; assert.deepEqual([three.gifts.tried, gf.giftsLeft(three, day)], [{ sari: { flowers: 3 }, bagas: { flowers: 0 }, rina: { wax: 1 } }, 0]); refuses("claimed", () => send(three, "mei", "comic"));
  // The next day everybody writes back, once.
  const settle = (s: State, now: number) => run(s, "junkSell", {}, now).state;
  assert.equal(gf.thanksDue(three, day).length, 0); const next = settle(structuredClone(three), at + DAY), letters = next.mail.list.filter((l) => l.kind === "thanks"); assert.deepEqual([letters.length, letters.find((l) => l.who === "sari")?.gift?.coins, letters.find((l) => l.who === "bagas")?.gift?.coins, next.gifts.sent.length], [3, 140, 50, 0]); assert.ok(letters.every((l) => isLetter(l) && written(l).body.every(Boolean))); assert.equal(settle(structuredClone(next), at + 2 * DAY).mail.list.filter((l) => l.kind === "thanks").length, 3);
  for (const x of gf.gifts) for (const like of [0, 1, 2, 3]) for (const party of [true, false]) assert.ok(isLetter({ id: "x", kind: "thanks", at, n: gf.gifts.indexOf(x) * 4 + like, who: "sari", gift: gf.backFor({ gift: x.id, like, party, day }) }), x.id);
  const again = send(next, "sari", "flowers", "leaves", at + DAY); assert.deepEqual([again.given?.again, again.given?.like, again.given?.points, again.given?.bows, again.reward?.coins, again.state.gifts.tried.sari.flowers], [true, 2, 4, [0], 300, 3], "the same twice is worth less, but what you know about it stays");
  // A happy day counts double and a loved gift brings a gem.
  const fest = (() => { let d = day; while (gf.partyOn({ level: 30 }, d) !== "mei") d++; return d; })(), glad = send(g, "mei", "comic", "stars", fest * DAY + 5e7); assert.deepEqual([glad.given?.party, glad.given?.points, gf.backFor(glad.state.gifts.sent[0]).credits, gf.giftCalls(g, fest), gf.giftCalls(glad.state, fest)], [true, 14, 1, true, false]);
  const share = Array.from({ length: 2000 }, (_, d) => gf.partyOn({ level: 30 }, d)).filter(Boolean).length / 2000; assert.ok(Math.abs(share - gf.GIFT.partyChance) < 0.05, String(share)); assert.equal(Array.from({ length: 300 }, (_, d) => gf.partyOn({ level: 3 }, d)).some((w) => w && neighbor(w).level > 3), false, "only people you know");
  // The third bow is a thing for the garage, and all five are paid once.
  let s: State = { ...g, gifts: { ...structuredClone(gf.NO_GIFTS), points: { tigor: 54 } } }; const keep = send(s, "tigor", "watch", "checks"); assert.deepEqual([keep.given?.bows, keep.given?.keepsake, keep.state.items.at(-1)?.item, keep.reward?.coins], [[2], "chromeengine", "chromeengine", undefined]); s = keep.state; let bows = 0; for (let d = 1; d < 40; d++) { const out = send(s, "tigor", d % 2 ? "wrenches" : "watch", "checks", at + d * DAY); s = out.state; bows += out.given!.bows.length; } assert.deepEqual([bows, gf.bowsFor(gf.pointsOf(s, "tigor")), s.items.filter((i) => i.item === "chromeengine").length], [2, 5, 1]);
  const { gifts: _, ...old } = structuredClone(g); assert.deepEqual(upgradeSave(old as unknown as State, T).gifts, gf.NO_GIFTS); assert.deepEqual(readBackup(makeBackup(three, at), at)?.state.gifts, three.gifts);
  for (const bad of [{ done: ["sari", "sari"] }, { points: { x: 1 } }, { points: { sari: -1 } }, { tried: { sari: { flowers: 4 } } }, { last: { sari: "x" } }, { sent: [{ ...three.gifts.sent[0], paper: "x" }] }, { day: 1.5 }]) assert.equal(readBackup(makeBackup({ ...three, gifts: { ...three.gifts, ...bad } as State["gifts"] }, at), at), null, JSON.stringify(bad));
});
test("statistics: money, days, cars and records are written down, and an old garage starts clean", () => {
  const DAY = 86_400_000, day = gf.dayAt(T), seed = 7, power = cat.carModel(cat.STARTER_CAR).power, g = game({ level: 5, xp: cat.xpFor(5), coins: 5000, credits: 5 }), car = g.cars[0], full = (s: State): State => ({ ...s, cars: s.cars.map((c) => ({ ...c, fuel: undefined })) });
  const race = (s: State, id: string, how: "win" | "lose" | "early" | "slow", now = T, practice = false) => { const on = run(full(s), "openRace", { id, seed, car: car.id, rival: cat.rivals[0].id, practice }, now).state, best = perfectRun(seed, power), inputs = how === "early" ? { launch: 1, shifts: [] } : how === "slow" ? { launch: best.launch + 40, shifts: best.shifts.map((x) => x + 60) } : how === "lose" ? { launch: best.launch + 900, shifts: best.shifts.map((x, i) => x + 900 + 500 * (i + 1)) } : best; return run(on, "finishRace", { id, inputs }, now); };
  assert.deepEqual([g.stats, isStatsOk(g)], [ss.NO_STATS, true]); function isStatsOk(s: State) { return ss.isStats(s.stats); }
  const first = race(g, "a", "slow"), x = first.state.stats; assert.equal(first.verdict?.won, true); assert.equal(first.records, undefined, "a first record is not news"); assert.deepEqual([x.since, x.played, x.streak, x.cars[car.model], x.money.in, x.days.at(-1)?.wins], [day, 1, 1, { races: 1, wins: 1, trips: 0 }, first.reward!.coins, 1]);
  assert.ok(x.best.time!.v > 9000 && x.best.time!.v < 15_500 && x.best.speed!.v <= cat.topAt(car.model) && x.best.speed!.v > cat.topAt(car.model) * 0.7 && x.best.react!.v === 160 && x.best.margin!.v > 0 && x.best.time!.model === car.model);
  const faster = race(first.state, "b", "win"); assert.ok(faster.records?.includes("time") && faster.records.includes("react") && faster.state.stats.best.react!.v === 120); assert.equal(faster.state.stats.streak, 2);
  const lost = race(faster.state, "c", "lose"), early = race(lost.state, "d", "early"); assert.deepEqual([lost.verdict?.won, lost.state.stats.streak, lost.state.stats.best.streak?.v, lost.state.stats.cars[car.model]], [false, 0, 2, { races: 3, wins: 2, trips: 0 }]); assert.deepEqual(early.state.stats.best, { ...lost.state.stats.best, races: { v: 4, d: day } }, "a jumped start is no record");
  assert.equal(race(faster.state, "e", "lose", T, true).state.stats.streak, 2, "practice does not end a run of wins");
  // Money goes in and out, and what was swapped or held is told apart.
  const buy = run(g, "buyItem", { id: "p", item: "plant" }, T).state, price = cat.item("plant").price; assert.deepEqual(buy.stats.money, { in: 0, out: price, gemsIn: 0, gemsOut: 0 }); const swap = run(g, "swapGems", { have: 5 }, T).state; assert.deepEqual(swap.stats.money, { in: cat.GEMS.coins, out: 0, gemsIn: 0, gemsOut: 1 });
  const hall = game({ level: 30, xp: cat.xpFor(30), coins: 900_000 }), l = lotAt(sessionOf(T), 0), go = { lot: l.id }, bid = run(run(hall, "auctionJoin", go, T).state, "auctionBid", { ...go, amount: l.start }, T + 100).state; assert.deepEqual(bid.stats.money, ss.NO_STATS.money, "coins that are held are not spent"); const gone = run(bid, "auctionEnd", go, T + 600_000); assert.equal(gone.state.stats.money.out, gone.sale?.won ? gone.sale.price : 0); assert.equal(gone.state.coins, hall.coins - gone.state.stats.money.out);
  // An errand counts for the car once it is collected.
  const trip = run(run(g, "startDelivery", { id: "t", car: car.id, delivery: "pizza" }, T).state, "collectDelivery", { trip: "t" }, T + cat.delivery("pizza").ms).state; assert.equal(trip.stats.cars[car.model].trips, 1);
  // Days: a row grows, breaks, and the list keeps the last 30.
  let s = g; for (let d = 0; d < 40; d++) s = race(s, `r${d}`, "win", T + d * DAY).state; assert.deepEqual([s.stats.days.length, s.stats.played, s.stats.row, s.stats.bestRow, s.stats.days[0].d], [ss.STATS.days, 40, 40, 40, day + 10]); const back = race(s, "later", "win", T + 45 * DAY).state; assert.deepEqual([back.stats.row, back.stats.bestRow, back.stats.played], [1, 40, 41]);
  assert.deepEqual([ss.compare(s.stats, day + 39, 7, "races"), ss.compare({ ...s.stats, since: day + 35 }, day + 39, 7, "races").was], [{ is: 7, was: 7 }, null], "no comparison with days nobody wrote down"); assert.deepEqual(ss.lastDays({ ...s.stats, since: day + 38 }, day + 40, 4).map((y) => y.day?.races ?? null), [null, 1, 1, 0]);
  assert.equal(race(s, "clock", "win", T + 20 * DAY).state.stats.days.length, ss.STATS.days, "a clock that was turned back breaks nothing");
  // What you do most: every event in it exists once.
  const events = ss.habits.flatMap((h) => h.events); assert.equal(new Set(events).size, events.length); assert.equal(ss.habitsOf({ counts: { job_collected: 3, biz_collected: 2, race_run: 4 } })[0].h.id, "work"); assert.ok(ss.habits.every((h) => [h.name, h.type, h.says].every((x) => x[0] && x[1])));
  const { stats: _, ...old } = structuredClone({ ...g, daily: { day: "2026-01-01", days: 12 } }); assert.deepEqual(upgradeSave(old as unknown as State, T).stats, { ...ss.NO_STATS, played: 11 }); assert.deepEqual(readBackup(makeBackup(s, T), T)?.state.stats, s.stats);
  for (const bad of [{ since: -1 }, { days: [{ d: 1 }] }, { days: [...s.stats.days].reverse() }, { cars: { nocar: { races: 1, wins: 0, trips: 0 } } }, { cars: { [car.model]: { races: 1, wins: 2, trips: 0 } } }, { best: { x: { v: 1, d: 1 } } }, { best: { time: { v: 0, d: 1 } } }, { money: { in: 0.5, out: 0, gemsIn: 0, gemsOut: 0 } }]) assert.equal(readBackup(makeBackup({ ...s, stats: { ...s.stats, ...bad } as State["stats"] }, T), T), null, JSON.stringify(bad));
});

test("special bays: every job has one, only the time changes, and a bay is changed on the spot", () => {
  for (const j of cat.jobs) assert.equal(specials.filter((b) => b.jobs.includes(j.id)).length, 1, j.id);
  for (const b of specials) { const m = cat.item(b.id); assert.equal(m.kind, "bay"); assert.deepEqual([m.w, m.d], [4, 3]); assert.ok(b.jobs.some((id) => cat.job(id).level <= m.level), b.id); }
  let s = game({ level: 12, coins: 20000 }); const b = bay(s), place = s.items[0].place, polish = cat.job("polish"), plain = run(s, "startJob", { id: "p", job: "polish", bay: b }, T).state.runs[0];
  refuses("level", () => run({ ...s, level: 6 }, "refitBay", { bay: b, to: "bay_paint" }, T)); refuses("coins", () => run({ ...s, coins: 4599 }, "refitBay", { bay: b, to: "bay_paint" }, T));
  refuses("bay_busy", () => run(run(s, "startJob", { id: "p", job: "polish", bay: b }, T).state, "refitBay", { bay: b, to: "bay_paint" }, T));
  for (const to of ["sofa", "carwash"]) refuses("gone", () => run(s, "refitBay", { bay: b, to }, T)); refuses("no_bay", () => run(s, "refitBay", { bay: s.items[1].id, to: "bay_tire" }, T));
  s = run(s, "refitBay", { bay: b, to: "bay_paint" }, T).state; assert.equal(s.coins, 20000 - 4600); assert.deepEqual([s.items[0].id, s.items[0].item, s.items[0].place], [b, "bay_paint", place]);
  assert.equal(run(s, "refitBay", { bay: b, to: "bay_paint" }, T).state.coins, s.coins);
  const fast = run(s, "startJob", { id: "p", job: "polish", bay: b }, T).state, r = fast.runs[0]; assert.equal(r.endsAt - T, polish.ms * 0.75); assert.deepEqual([r.coins, r.xp, r.expiresAt - r.endsAt], [plain.coins, plain.xp, plain.expiresAt - plain.endsAt]);
  assert.equal(run(s, "startJob", { id: "o", job: "oil", bay: b }, T).state.runs[0].endsAt - T, cat.job("oil").ms);
  const crewed = run({ ...s, crew: { agus: 0 } }, "startJob", { id: "p", job: "polish", bay: b, crew: "agus" }, T).state.runs[0]; assert.ok(crewed.endsAt - T <= polish.ms * 0.75);
  const paid = run(fast, "collect", { run: "p" }, r.endsAt).state; assert.equal(paid.counts.special_job, 1); assert.equal(paid.counts.bay_special, 1);
  assert.ok(refitPrice("bay_seat", "bay_tire") === 0 && refitPrice("bay", "bay_tire") === 2000);
});

test("the big mission pool: fifteen a day, nothing twice, nothing closed, and everything claimed in one go", () => {
  const D = 86_400_000, all = [...dayTasks.flat(), ...weekTasks.flat()], old = [...cat.dailyPool, ...cat.dailyMore, ...weeklyPool]; assert.equal(new Set([...all, ...old].map((m) => m.id)).size, all.length + old.length); assert.ok(dayTasks.flat().length + 10 > 100 && weekTasks.flat().length > 90);
  for (const m of all) { assert.ok(m.title[0] !== m.title[1] && !/undefined|NaN/.test(m.title.join()) && m.coins > 0 && m.target > 0, m.id); }
  for (const sizes of [...dayTasks, ...weekTasks]) for (let k = 1; k < sizes.length; k++) assert.ok(sizes[k].target > sizes[k - 1].target && sizes[k].coins > sizes[k - 1].coins && sizes[k].level >= sizes[k - 1].level, sizes[k].id);
  const seen = new Set<string>(); for (let d = 0; d < 700; d++) { const day = dayOf(T + d * D); for (const level of [1, 3, 8, 30]) { const l = tasksOn(day, level); assert.equal(l.length, TASKS); assert.equal(new Set(l.map((m) => m.event)).size, TASKS); assert.deepEqual(l.slice(0, 5), cat.missionsOn(day)); for (const m of l.slice(5) as Task[]) { assert.ok(m.level <= level, m.id); seen.add(m.id); } } }
  for (let w = 0; w < 700; w++) for (const q of questsOn(2000 + w, 30).slice(5)) seen.add(q.id); assert.equal(seen.size, all.length, "each one comes up");
  // The level the day began with counts, so a level gained at noon changes nothing
  const day = dayOf(T), list = tasksOn(day, 4), counts = Object.fromEntries(list.map((m) => [m.event, m.target])), s = game({ level: 9, coins: 0, credits: 0, today: { day, level: 4, counts, claimed: [list[0].id] } }); assert.deepEqual(dailyMissions(s, T).list.map((x) => x.m.id), list.map((m) => m.id));
  const a = run(s, "claimAllToday", {}, T); assert.equal(a.state.coins, list.slice(1).reduce((n, m) => n + cat.dailyMissionCoins(m, 9), 0) + 200 + 300 + 600 + 1200); assert.equal(a.state.credits, 2); assert.equal(a.state.counts.daily_done, 14); assert.equal(a.state.today.claimed.length, 19); refuses("claimed", () => run(a.state, "claimAllToday", {}, T)); refuses("claimed", () => run(a.state, "claimToday", { mission: "eight" }, T));
  assert.equal(run(game({ level: 7 }), "openChest", { id: "c", seed: 1 }, T).state.today.level, 7);
  const week = weekOf(T), q = questsOn(week, 4), w = game({ level: 4, coins: 0, credits: 0, quest: { week, level: 4, counts: Object.fromEntries(q.map((m) => [m.event, m.target])), claimed: [], left: { coins: 0, credits: 0 } } }); refuses("ended", () => run(w, "claimAllWeek", { week: week - 1 }, T));
  const b = run(w, "claimAllWeek", { week }, T); assert.equal(b.state.credits, 7); assert.equal(questsWait(b.state, T), 0); assert.equal(b.state.coins, weekly(w, T).wait.reduce((n, x) => n + x.pay.coins, 0)); refuses("claimed", () => run(b.state, "claimAllWeek", { week }, T));
  // One chore counts right away, a house only when it is finished
  const h = game({ level: 1 }), chores = choresOn(neighbors[0], day); let x = run(h, "help", { neighbor: neighbors[0].id, chore: chores[0].id }, T).state; assert.deepEqual([x.counts.chore_done, x.counts.neighbor_helped ?? 0], [1, 0]); for (const c of chores.slice(1)) x = run(x, "help", { neighbor: neighbors[0].id, chore: c.id }, T).state; assert.deepEqual([x.counts.chore_done, x.counts.neighbor_helped], [chores.length, 1]);
  assert.equal(readBackup(makeBackup(a.state, T), T)?.state.today.level, 4);
});

test("day and night: every hour has its part, and a choice is kept without a browser too", () => {
  assert.deepEqual(Array.from({ length: 24 }, (_, h) => partAt(h)[1]).join(""), "iiiii" + "aa" + "a".repeat(10) + "uu" + "iiiii"); assert.deepEqual([4, 5, 6, 7, 16, 17, 18, 19, 23, 0].map(partAt), ["night", "dawn", "dawn", "day", "day", "dusk", "dusk", "night", "night", "night"]);
  assert.deepEqual(dayParts.map((p) => lightOf(p.id)), ["dusk", "day", "dusk", "night"]); assert.equal(skyChoice(), "auto"); chooseSky("night"); assert.equal(skyChoice(), "night"); chooseSky("auto");
});

test("renting out: any car can go, the pay is what was shown, and it always comes back", () => {
  // Four different people with four wishes and four lengths, and everything comes by
  const seen = new Set<string>(); for (let k = 0; k < 400; k++) { const l = asksAt(boardAt(T) + k); assert.equal(l.length, RENT.people); for (const f of [(a: Ask) => a.who, (a: Ask) => a.wish.id, (a: Ask) => String(a.term.hours)]) assert.equal(new Set(l.map(f)).size, l.length); l.forEach((a) => seen.add(a.wish.id).add(a.who)); } assert.equal(seen.size, wishes.length + 20);
  for (const w of wishes) assert.ok(cat.cars.some((c) => w.fits(c.id)), w.id); assert.deepEqual([1, 4, 8, 28].map(rentSlots), [0, 1, 2, 5]); assert.ok(terms.every((x, i) => !i || (x.times > terms[i - 1].times && x.times / x.hours < terms[i - 1].times / terms[i - 1].hours)));
  const base = game({ level: 8, coins: 0, tutorial: TUTORIAL_DONE }), car = (id: string, model: string, dirt = 0) => ({ ...base.cars[0], id, model, dirt, place: null, fuel: undefined, care: undefined }), g = { ...base, cars: [base.cars[0], car("b", "honda-brio-2019"), car("c", "toyota-ae86", 60)] } as State;
  const ask = asksAt(boardAt(T))[0], q = quote(g, ask, g.cars[1]), go = (s: State, i: Partial<{ id: string; ask: string; car: string; coins: number }> = {}, at = T) => run(s, "rentOut", { id: "r1", ask: ask.key, car: "b", coins: q.coins, ...i }, at).state;
  assert.ok(quote(g, ask, { ...g.cars[1], dirt: 90 }).coins < q.coins && quote(g, ask, { ...g.cars[1], dirt: 90 }).stars === q.stars - 1);
  refuses("level", () => go({ ...g, level: 3 })); refuses("tutorial", () => go({ ...g, tutorial: 1 })); refuses("price", () => go(g, { coins: q.coins + 5 })); refuses("ended", () => go(g, {}, T + RENT.tick)); refuses("gone", () => go(g, { car: "nope" }));
  const s = go(g), x = rentals(s)[0]; assert.equal(s.coins, 0); assert.deepEqual([x.car, x.delivery, x.endsAt - T, x.rent.stars], ["b", "rent", ask.term.hours * HOUR, q.stars]); assert.equal(tank(s.cars[1]).amount, tank(g.cars[1]).amount - ask.term.fuel); assert.ok((s.cars[1].dirt ?? 0) > 0); assert.deepEqual(go(s), s, "a second press changes nothing");
  // Away is away: no race, no sale, no second customer
  refuses("claimed", () => go(s, { id: "r2", car: "c" })); refuses("busy", () => run(s, "sellCar", { car: "b" }, T)); const next = asksAt(boardAt(T))[1], other = (y: State, id: string, c: number) => run(y, "rentOut", { id, ask: next.key, car: y.cars[c].id, coins: quote(y, next, y.cars[c]).coins }, T).state;
  refuses("busy", () => other(s, "r2", 1)); refuses("max", () => other({ ...s, level: 4 }, "r2", 2)); assert.equal(rentals(other(s, "r2", 2)).length, 2);
  refuses("not_ready", () => run(s, "collectDelivery", { trip: "r1" }, x.endsAt - 1)); assert.deepEqual([rentBack(s, x.endsAt - 1), rentBack(s, x.endsAt)], [0, 1]);
  // The pay waits for weeks, and the stars make the rental better known
  const end = run({ ...s, rent: { ...s.rent, stars: fame[1].at - 1 } }, "collectDelivery", { trip: "r1" }, x.endsAt + 30 * 86_400_000); assert.equal(end.reward?.coins, q.coins); assert.deepEqual([end.rent?.who, end.rent?.stars, end.rent?.fame], [ask.who, q.stars, 1]); assert.deepEqual([end.state.counts.car_rented, end.state.counts.delivery_done ?? 0, end.state.trips.length, end.state.rent.n], [1, 0, 0, 1]);
  assert.equal(fameOf(end.state.rent.stars), 1); assert.ok(quote(end.state, ask, g.cars[1]).coins > q.coins); assert.ok(run(end.state, "sellCar", { car: "b" }, x.endsAt + 30 * 86_400_000).state.cars.length === 2);
  // Saves: kept, repaired when old, refused when made up
  assert.deepEqual(readBackup(makeBackup(s, T), T)?.state.trips, s.trips); const old = structuredClone(g) as Partial<State>; delete old.rent; assert.deepEqual(readBackup(makeBackup(old as State, T), T)?.state.rent, { stars: 0, n: 0, done: [] });
  for (const bad of [{ ...x, rent: { ...x.rent, stars: 9 } }, { ...x, rent: { ...x.rent, who: "nobody" } }, { ...x, rent: undefined }, { ...x, delivery: "pizza" }]) assert.equal(readBackup(makeBackup({ ...s, trips: [bad] } as State, T), T), null); assert.equal(isLease(x.rent), true);
});

test("tow truck: every map can be driven, the engine judges the way, and calls come one by one", () => {
  for (let n = 0; n < 600; n++) { const c = cityFor(n * 31 + 1), a = minutes(c, c.out, "out"), b = minutes(c, c.home, "home"); assert.deepEqual([a, b], c.best); assert.equal(c.out[0], c.base); assert.equal(c.out.at(-1), c.car); assert.equal(c.home[0], c.car); assert.equal(c.home.at(-1), c.base); assert.equal(new Set(c.out).size, c.out.length); assert.ok(b! - a! >= 3, "the way home is another one"); assert.equal(c.streets.length, 40); }
  const g = game({ level: 5, coins: 2000, credits: 0, tutorial: TUTORIAL_DONE }); assert.equal(g.tow.truck, 0); assert.equal(callNow(g, T), null); assert.equal(towCalls(g, T), false); refuses("level", () => run({ ...g, level: 4 }, "buyTow", { to: 1 }, T)); refuses("coins", () => run({ ...g, coins: 1499 }, "buyTow", { to: 1 }, T)); refuses("gone", () => run(g, "buyTow", { to: 2 }, T));
  const s = run(g, "buyTow", { to: 1 }, T).state; assert.deepEqual([s.coins, s.tow.truck], [500, 1]); assert.deepEqual(run(s, "buyTow", { to: 1 }, T).state, s, "a second press buys nothing"); refuses("level", () => run({ ...s, coins: 1e6 }, "buyTow", { to: 2 }, T));
  const call = callNow(s, T)!; assert.deepEqual(call, callOf(s.tow)); const at = (green: number, i: 0 | 1) => { for (let ms = 0; ms < 3000; ms++) if (hooked(ms, i, green, 1)) return ms; throw new Error("never"); }, hits = [at(call.green[0], 0), at(call.green[1], 1)], miss = [0, 0], good = { n: call.n, out: call.city.out, home: call.city.home, hits };
  const end = run(s, "finishTow", good, T); assert.deepEqual([end.tow?.stars, end.tow?.quick, end.tow?.firm, end.tow?.mine === end.tow?.best], [3, true, true, true]); assert.equal(end.reward?.coins, towPay(s, 3).coins); assert.deepEqual([end.state.counts.tow_done, end.state.counts.tow_perfect, end.state.tow.jobs, end.state.tow.stars], [1, 1, 1, 3]); assert.equal(callNow(end.state, T), null); assert.equal(callNow(end.state, T + TOW.next)?.n, call.n + 1); assert.deepEqual(run(end.state, "finishTow", good, T).state, end.state, "it pays once");
  assert.equal(judgeTow(call, 1, { ...good, hits: miss })?.stars, 2); assert.ok(towPay(s, 1).coins < towPay(s, 2).coins && towPay({ ...s, tow: { ...s.tow, truck: 3 } }, 1).coins > towPay(s, 1).coins);
  // No jumping over blocks, no closed street, no alley with a car behind, and really there and back
  const { city } = call, shut = city.streets.find((x) => x.kind === "closed")!, alley = city.streets.find((x) => x.kind === "alley")!; assert.equal(minutes(city, [shut.a, shut.b], "out"), null); assert.equal(minutes(city, [alley.a, alley.b], "out"), alley.min); assert.equal(minutes(city, [alley.b, alley.a], "home"), null); assert.equal(minutes(city, [city.base, city.car], "out"), null);
  for (const bad of [{ out: [city.base] }, { home: city.out }, { out: city.home }, { hits: [1] }, { home: [...city.home].reverse() }]) refuses("race", () => run(s, "finishTow", { ...good, ...bad }, T)); refuses("ended", () => run(s, "finishTow", { ...good, n: call.n + 1 }, T));
  // Saying no costs nothing, a day has an end, and a new title pays once
  const no = run(s, "skipTow", { n: call.n }, T).state; assert.deepEqual([no.tow.n, no.tow.at - T, no.tow.stars], [call.n + 1, TOW.away, 0]);
  const last = run({ ...s, tow: { ...s.tow, day: dayOf(T), done: TOW.perDay - 1, stars: towRanks[1].at - 1, jobs: 6 } }, "finishTow", good, T); assert.equal(callNow(last.state, T + TOW.next), null); assert.ok(callNow(last.state, last.state.tow.at) && dayOf(last.state.tow.at) !== dayOf(T)); assert.equal(last.tow?.rank, 1); assert.equal(last.reward?.credits, towRanks[1].credits);
  assert.ok(trucks.every((x, i) => !i || (x.price > trucks[i - 1].price && x.pay > trucks[i - 1].pay && x.wide > trucks[i - 1].wide && x.level > trucks[i - 1].level)));
  assert.deepEqual(readBackup(makeBackup(end.state, T), T)?.state.tow, end.state.tow); const old = structuredClone(g) as Partial<State>; delete old.tow; assert.equal(readBackup(makeBackup(old as State, T), T)?.state.tow.truck, 0); for (const bad of [{ truck: 9 }, { stars: 50 }, { seed: 0 }]) assert.equal(readBackup(makeBackup({ ...s, tow: { ...s.tow, ...bad } }, T), T), null);
});

test("the engine bench: parts that need each other, wrong ones, steady hands, titles and pay", () => {
  // Every engine can be built, whichever part that fits is taken next, and every wrong pick has a reason.
  for (let k = 0; k < 40; k++) { const r = random(k * 97 + 5), on: string[] = []; while (on.length < bench.parts.length) { const can = bench.parts.filter((p) => bench.fits(p.id, on)); assert.ok(can.length); on.push(can[Math.floor(r() * can.length)].id); } assert.deepEqual(bench.assemble(on), { on, slips: 0, whole: true }); }
  assert.ok(bench.parts.every((p) => !p.needs.length || (p.why[0] && p.why[1]))); assert.ok(bench.engines.every((e) => cat.carModel(e.sound) && motors[e.sound])); assert.deepEqual(bench.assemble(["pistons", "duck", bench.HINT, "crank", "crank", "pistons"]), { on: ["crank", "pistons"], slips: 4, whole: false });
  const at = (level: number, more: Partial<bench.Bench> = {}) => game({ level, xp: cat.xpFor(level), coins: 0, credits: 0, bench: { ...bench.newBench(77), ...more } });
  assert.equal(bench.benchNow(at(5), T), null); assert.equal(bench.benchNow(at(6, { at: T + 1 }), T), null);
  // The box holds every part and two strays, the green spots stay on the bar, and only open engines come.
  for (let n = 0; n < 300; n++) { const b = bench.buildOf(at(13, { n, best: { i4: 1, b4: 1, v6: 1 } })); assert.equal(b.box.length, 13); assert.equal(new Set(b.box).size, 13); assert.ok(bench.parts.every((p) => b.box.includes(p.id))); assert.ok(b.green.every((g) => g >= 0.3 && g <= 0.8)); assert.ok(["i4", "b4", "v6"].includes(b.kind)); }
  assert.equal(bench.buildOf(at(9, { n: 4, best: { i4: 3 } })).kind, "b4", "a new engine comes first");
  const order = bench.parts.map((p) => p.id as string), press = (b: Pick<bench.Build, "green">) => { const find = (ok: (ms: number) => boolean) => { for (let ms = 0; ms < 5000; ms += 10) if (ok(ms)) return ms; throw new Error("no green"); }; return [find((ms) => bench.firmAt(ms, b.green[0])), find((ms) => bench.timedAt(ms, b.green[1]))]; }, miss = (b: Pick<bench.Build, "green">) => { let ms = 0; while (bench.firmAt(ms, b.green[0])) ms += 10; return [ms, press(b)[1]]; };
  const s = at(6, { stars: 8, jobs: 4, best: { b4: 1 } }), b = bench.benchNow(s, T)!, build = (st: State, picks: string[], hits: number[], now = T) => run(st, "finishBuild", { n: st.bench.n, picks, hits }, now);
  const good = build(s, order, press(b)); assert.equal(b.kind, "i4"); assert.deepEqual([good.bench!.stars, good.bench!.first, good.bench!.rank], [3, true, 1]); const pay = bench.benchPay(s, "i4", 3); assert.equal(good.state.coins, pay.coins + bench.BENCH.first.coins + bench.benchRanks[1].coins); assert.equal(good.state.credits, 2); assert.equal(good.state.bench.best.i4, 3); assert.equal(good.state.bench.at, T + bench.BENCH.next);
  assert.equal(build(s, ["duck", ...order], press(b)).bench!.stars, 3, "one slip is fine"); assert.equal(build(s, ["duck", "mug", ...order], press(b)).bench!.stars, 2); assert.equal(build(s, ["duck", "mug", ...order], miss(b)).bench!.stars, 1);
  // Sent twice pays once. Half an engine, one press or nonsense is refused, and nothing comes before its time.
  assert.equal(run(good.state, "finishBuild", { n: 0, picks: order, hits: press(b) }, T).state.coins, good.state.coins); refuses("race", () => build(s, order.slice(1), press(b))); refuses("race", () => build(s, order, [100])); refuses("race", () => build(s, order, [100, NaN])); refuses("ended", () => build(good.state, order, press(b)));
  // After the last one of the day the bench is empty until tomorrow, and a skipped one costs nothing.
  const last = build(at(6, { day: new Date(T).toISOString().slice(0, 10), done: bench.BENCH.perDay - 1 }), order, press(b)).state; assert.equal(last.bench.at, (Math.floor(T / 86_400_000) + 1) * 86_400_000); const skip = run(s, "skipBuild", { n: 0 }, T).state; assert.deepEqual([skip.bench.n, skip.bench.at, skip.coins], [1, T + bench.BENCH.away, 0]);
  const old = structuredClone(good.state) as Partial<State>; delete old.bench; assert.equal(upgradeSave(old as State, T).bench.stars, 0);
});

test("the New Year party: a road of big prizes, the gift of midnight, and a show of fireworks a day", () => {
  const D = 86_400_000, day = Date.parse("2026-12-28T10:00:00Z"), at = (season: Partial<State["season"]>, now = day, more: Partial<State> = {}) => game({ level: 6, xp: cat.xpFor(6), coins: 0, credits: 0, ...more, season: { ...seasonNow(game(), now), ...season } });
  assert.equal(party.yearOf(seasonOn(day)), 2027); assert.equal(party.yearOf(seasonOn(Date.parse("2027-01-03"))), 2027); assert.equal(party.yearOf(seasonOn(Date.parse("2027-08-10"))), null); assert.ok(party.goldCars.every((c) => cat.carModel(c).price >= 25000)); assert.ok(party.road.every((p, i) => !i || p.at > party.road[i - 1].at));
  // A normal player gets the car: the daily limit, the gift, two stars and the tasks add up to more than the road well before the end.
  assert.ok(8 * (SEASON.perDay + SEASON.gift + party.SHOW.tokens[1]) + 3 * SEASON.task > party.road.at(-1)!.at * 1.5);
  // Collected fireworks count for the road also after they are traded.
  let s = run(at({}), "seasonGift", {}, day).state; assert.deepEqual([s.season.tokens, s.season.sum], [10, 10]); s = at({ tokens: 45, sum: 45 }); s = run(s, "seasonItem", { id: "l", item: "launcher" }, day).state; assert.deepEqual([s.season.tokens, s.season.sum], [5, 45]);
  const prize = (from: State, n: number, now = day, car?: string, id = `p${n}`) => run(from, "partyPrize", { at: n, id, ...(car && { car }) }, now); refuses("not_ready", () => prize(s, 50)); refuses("ended", () => prize(s, 21)); refuses("ended", () => prize(game(), 20, Date.parse("2027-06-01"))); s = prize(s, 20).state; assert.equal(s.coins, 2027); refuses("claimed", () => prize(s, 20));
  const full = at({ sum: 300 }), clock = prize(full, 130).state; assert.equal(clock.items.at(-1)!.item, "newyearclock"); assert.equal(prize(full, 50).state.credits, 3); refuses("gone", () => prize(full, 300)); refuses("gone", () => prize(full, 300, day, "ferrari-enzo-2002")); const won = prize(full, 300, day, "nissan-skyline-r34"); assert.deepEqual([won.state.cars.at(-1)!.model, won.state.cars.at(-1)!.paint, won.cars!.length], ["nissan-skyline-r34", party.GOLD, 1]); assert.equal(prize(won.state, 300, day, "nissan-skyline-r34").state.cars.length, won.state.cars.length, "a second click gives nothing"); refuses("claimed", () => prize(won.state, 300, day, "toyota-supra-1994", "other"));
  // What was reached stays, also after the event and through the next one, until it is taken.
  const later = Date.parse("2027-02-06"), eid = Date.parse("2027-03-08"); let old = at({ sum: 55, road: [20] }); assert.equal(party.partyWaits(old, seasonNow(old, later), later), 1); assert.equal(seasonNow(old, eid).late?.sum, 55); old = prize(run(old, "seasonGift", {}, eid).state, 50, eid).state; assert.equal(old.credits, 3); assert.equal(old.season.late, undefined); refuses("ended", () => prize(old, 90, eid));
  // Midnight comes first in the far east, and once.
  const gift = (from: State, now: number) => run(from, "partyMidnight", {}, now); refuses("not_ready", () => gift(at({}), Date.UTC(2026, 11, 31, 9, 59))); const rich = gift(at({}), Date.UTC(2026, 11, 31, 10)).state; assert.deepEqual([rich.coins, rich.credits], [20270, 10]); refuses("claimed", () => gift(rich, Date.UTC(2027, 0, 1, 5))); refuses("ended", () => gift(at({}), Date.parse("2027-01-06")));
  // The show: ten rockets that pass their ring in time, judged by the rules, paid once a day.
  for (let k = 1; k < 200; k++) for (const [i, r] of party.rocketsOf(k * 31).entries()) { assert.ok(r.x > 0.1 && r.x < 0.9 && r.ring >= 850 && r.ring + party.SHOW.good < party.SHOW.rise && r.color < 6); assert.equal(r.at, party.SHOW.first + i * party.SHOW.gap); } assert.ok(party.SHOW.rise < party.SHOW.gap);
  const today = "2026-12-28", ok = party.rocketsOf(party.showSeed(day)).map((r) => r.ring), show = (from: State, presses: (number | null)[], now = day) => run(from, "partyShow", { day: new Date(now).toISOString().slice(0, 10), presses }, now), best = show(at({}), ok);
  assert.deepEqual(best.fireworks, { points: 30, perfect: 10, stars: 3 }); assert.equal(best.state.coins, 1800); assert.deepEqual([best.state.season.tokens, best.state.season.sum, best.state.season.show], [20, 20, today]); assert.equal(show(best.state, ok).state.coins, 1800, "once a day"); assert.equal(show(best.state, ok, day + D).fireworks!.stars < 3, true, "another show tomorrow");
  assert.equal(show(at({}), ok.map(() => null)).fireworks!.stars, 1); assert.equal(show(at({}), ok.map((x) => x + 150)).fireworks!.stars, 2); refuses("race", () => show(at({}), ok.slice(1))); refuses("race", () => show(at({}), ok.map(() => 99999))); refuses("ended", () => run(at({}), "partyShow", { day: "2026-12-27", presses: ok }, day)); refuses("ended", () => show(game(), ok, later));
  // Saves of before the party keep what they collected.
  const plain = structuredClone(at({ tokens: 25 })) as { season: Partial<State["season"]> }; for (const k of ["sum", "road", "bell", "show"] as const) delete plain.season[k]; const up = upgradeSave(plain as State, day); assert.deepEqual([up.season.sum, up.season.road, up.season.bell], [25, [], false]); assert.ok(readBackup(makeBackup(won.state, day), day));
});

test("drag races over a distance: the meters count, every car can win, and it pays once", () => {
  assert.deepEqual(sr.strips.map((x) => x.meters), [500, 750, 1000, 1250, 1500, 1750, 2000]);
  const car = (model: string, engine = 0): sr.Machine => ({ power: cat.powerAt(model, engine), top: cat.topAt(model, engine), drive: df.driveOf(model) }), weak = car("vw-beetle-1967"), mid = car("mazda-rx7-1993"), strong = car("ferrari-f40-1987");
  // Longer takes longer, more power is faster, and a long race ends faster than a short one.
  for (const m of [weak, mid, strong]) { const times = sr.strips.map((x) => sr.ideal(m, x)); assert.ok(times.every((n, i) => !i || n > times[i - 1])); } for (const x of sr.strips) assert.ok(sr.ideal(weak, x) > sr.ideal(mid, x) && sr.ideal(mid, x) > sr.ideal(strong, x));
  const fast = (x: sr.Strip) => sr.botMoves(mid, x, 7, 1).run.fast; assert.ok(fast(sr.strips[6]) > fast(sr.strips[0]) * 1.1); assert.ok(sr.ideal(mid, sr.strips[0]) / 60 > 10 && sr.ideal(weak, sr.strips[6]) / 60 < 75);
  // Nitro helps, a good shift helps, and wheelspin hurts.
  const x0 = sr.strips[0], drive = (how: { hold?: number; shift?: number; nitro?: boolean; late?: number }) => { const r = sr.newRun(7, x0); while (r.end === null) { if (r.launch === null && r.tick >= r.green + (how.late ?? 12)) sr.press(mid, r, sr.GAS); else if (r.held && r.rpm >= (how.hold ?? r.biteAt)) sr.press(mid, r, sr.LIFT); else if (!r.held && r.launch !== null && !r.rest && r.rpm >= (how.shift ?? sr.LINE)) sr.press(mid, r, sr.GAS); else if (how.nitro !== false && r.gear > 2) sr.press(mid, r, sr.BOOST); sr.step(mid, r, x0.meters); } return r; }, best = drive({});
  assert.equal(best.start, "bite"); assert.ok(best.calls.length > 2 && best.calls.every((c) => c === "Perfect")); for (const worse of [{ nitro: false }, { hold: 0.8 }, { hold: 0.2 }, { shift: 0.6 }, { shift: 0.9999 }, { late: 40 }]) assert.ok(drive(worse).end! > best.end! + 1, JSON.stringify(worse)); assert.equal(drive({ hold: 0.8 }).start, "slip");
  // Whatever you drive, a good driver beats the last rival more often than not, and a poor one does not.
  for (const [model, engine] of [["vw-beetle-1967", 0], ["suzuki-jimny-2018", 1], ["mazda-rx7-1993", 0], ["lamborghini-countach-1985", 8]] as const) for (const x of [sr.strips[0], sr.strips[6]]) { const m = car(model, engine), wins = (rung: number, skill: number) => Array.from({ length: 24 }, (_, i) => { const o: sr.OpenStrip = { id: "x", strip: x.id, rung, car: "c", model, seed: 1 + i * 7919, power: m.power, top: m.top, help: { start: 0, shift: 0 } }; return sr.botMoves(m, x, o.seed, skill, i * 31 + 5).run.end! < sr.foeOf(o).run.end!; }).filter(Boolean).length; assert.ok(wins(0, 0.55) >= 18 && wins(2, 0.97) >= 14 && wins(2, 0.4) <= 9, `${model} ${x.id}: ${wins(0, 0.55)} ${wins(2, 0.97)} ${wins(2, 0.4)}`); }

  const day = dayOf(T), g = game({ level: 20, coins: 0, credits: 0, cars: [{ id: "c", model: "mazda-rx7-1993", paint: "#1f8fe0", place: null, fuel: 30 }] }), full = (s: State): State => ({ ...s, cars: s.cars.map((c) => ({ ...c, fuel: 30 })) }), start = (s: State, id = "a", now = T, t = "d500") => run(s, "startStrip", { id, strip: t, car: "c", seed: 5 }, now).state, end = (s: State, moves: number[], id = "a", now = T) => run(s, "finishStrip", { id, moves }, now), moves = (s: State) => { const o = s.strip.open!; return sr.botMoves(sr.machineOf(o), sr.strip(o.strip), o.seed, 1).moves; };
  refuses("tutorial", () => start({ ...g, tutorial: 1 })); refuses("level", () => start({ ...g, level: 2 })); const on = start(g); assert.deepEqual([on.strip.open?.rung, on.strip.open?.power, on.cars[0].fuel! < 30], [0, carPower(g.cars[0]), true]); assert.deepEqual(start(on), on, "a second click starts nothing");
  for (const bad of [[1], [5, 9], [9, 0, 3, 0], [1.5, 0], [-1, 0]]) refuses("race", () => end(on, bad)); assert.equal(end(on, [], "other").strip, undefined);
  const a = end(on, moves(on)); assert.deepEqual([a.strip?.won, a.strip?.first, a.strip?.cleared, a.strip?.record, a.reward?.coins, a.state.strip.won.d500, a.state.strip.used, a.state.strip.open, a.state.counts.strip_won, a.state.counts.race_won], [true, true, false, true, 300, 1, 0, null, 1, 1]); assert.equal(end(a.state, moves(on)).strip, undefined, "it pays once");
  assert.equal(a.strip!.ms, sr.msOf(sr.driveStrip(on.strip.open!, moves(on)))); assert.equal(a.state.strip.best.d500, a.strip!.ms);
  // A jumped start and a car that never leaves both lose.
  const early = end(on, [3, 0]); assert.deepEqual([early.strip?.early, early.strip?.won, early.strip?.ms, early.reward?.coins], [true, false, null, undefined]); const idle = end(on, []); assert.deepEqual([idle.strip?.won, idle.strip?.ms, idle.state.strip.best.d500], [false, null, undefined]);
  // The second and the third rival, the gems, and rematches that pay less and only a few times a day.
  let s = a.state; const play = (id: string, t = "d500", now = T) => { const o = start(full(s), id, now, t), r = end(o, moves(o), id, now); s = r.state; return r; }; const b = play("b"), c = play("c"); assert.deepEqual([b.strip?.rung, b.reward?.coins, c.strip?.rung], [1, 450, 2]); if (c.strip!.won) assert.deepEqual([c.reward?.coins, c.reward?.credits, c.strip!.cleared], [600, x0.gems, true]);
  s = { ...s, strip: { ...s.strip, won: { d500: 3 } } }; let paid = 0; for (let i = 0; i < 9; i++) { const r = play(`r${i}`); assert.ok(!r.strip!.first); if (r.reward?.coins) { paid++; assert.equal(r.reward.coins, 210); } } assert.ok(paid <= sr.STRIP.perDay && s.strip.used === paid); assert.equal(sr.stripsLeft(s, dayOf(T + 86_400_000)), sr.STRIP.perDay);
  // The trophy comes with the last star of all.
  const almost = { ...full(g), strip: { ...sr.NO_STRIPS, won: { ...Object.fromEntries(sr.strips.map((x) => [x.id, 3])), d500: 2 } } }; let cup: ReturnType<typeof end> | null = null; for (let seed = 1; seed < 40 && !cup?.strip?.won; seed++) { const o = run(almost, "startStrip", { id: "t", strip: "d500", car: "c", seed }, T).state; cup = end(o, moves(o), "t"); } assert.ok(cup!.strip!.trophy); assert.equal(cup!.state.items.at(-1)!.item, sr.STRIP.trophy);
  const { strip: _, ...old } = structuredClone(g); assert.deepEqual(upgradeSave(old as unknown as State, T).strip, sr.NO_STRIPS); const kept = readBackup(makeBackup(start(full(a.state), "f"), T), T)?.state.strip; assert.deepEqual([kept?.open, kept?.won], [null, { d500: 1 }]);
  for (const bad of [{ used: 9 }, { won: { x: 1 } }, { won: { d500: 4 } }, { best: [] }, { n: -1 }, { open: { ...on.strip.open!, strip: "x" } }, { open: { ...on.strip.open!, rung: 3 } }, { open: { ...on.strip.open!, model: "x" } }]) assert.equal(readBackup(makeBackup({ ...on, strip: { ...on.strip, ...bad } as State["strip"] }, T), T), null, JSON.stringify(bad)); assert.equal(day.length, 10);
});

test("wheels turn with the car, and never so fast that they seem to run backwards", () => {
  assert.equal(seen(0), 0); assert.equal(blur(0), 0); assert.ok(Math.abs(seen(3) - 3) < 0.1, "a slow wheel turns as fast as it really does");
  for (let w = 1; w < 400; w++) { assert.ok(seen(w) > seen(w - 1) || seen(w) > 16.9); assert.ok(blur(w) >= blur(w - 1)); assert.ok(seen(w) / 60 < Math.PI / 10, "less than half of the space between ten spokes in one picture"); }
  assert.ok(blur(120) < 1 && blur(120) > 0.8); assert.equal(seen(-5), -seen(5));
  const wheels = JSON.parse(readFileSync(new URL("../components/ui/car-wheels.json", import.meta.url), "utf8")); for (const c of cat.cars) { const at = (wheels as Record<string, Record<string, number[]>>)[c.id]; assert.ok(at?.side && at.front && at.rear, c.id); assert.ok(at.side[0] < at.side[2] && Math.abs(at.side[5]) < 0.1, "the nose is on the right"); }
});

test("the dyno: it shows the true power, pays for a steady foot and for new marks, and never twice", () => {
  for (const c of cat.cars) for (const stage of [0, 8]) { const power = cat.powerAt(c.id, stage), s = dy.shapeOf(c.id); assert.ok(Math.abs(dy.hpAt(c.id, power, s.peak) - power) < 0.01); assert.ok(s.peak > 0.65 && s.peak < dy.DYNO.green[0], c.id);
    const p = dy.newPull(); let from = 0, to = 0; while (!p.done) { dy.pullStep(c.id, power, p); if (!from && p.u >= dy.DYNO.green[0]) from = p.tick; if (from && !to && p.u > dy.DYNO.green[1]) to = p.tick; assert.ok(p.tick < dy.DYNO.most); } assert.ok(from > 200 && from < 560 && to - from > 18 && to - from < 90, `${c.id} ${from} ${to}`); assert.equal(Math.round(p.hp), power, "even a bad pull past the top shows all of it"); }
  const held = (model: string, power: number, want: number) => { const p = dy.newPull(); while (p.u < want && !p.done) dy.pullStep(model, power, p); return p.tick; }, g = game({ level: 20, coins: 0, credits: 0, cars: [{ id: "c", model: "mazda-rx7-1993", paint: "#1f8fe0", place: null }, { id: "d", model: "ferrari-f40-1987", paint: "#e02d2d", place: null }] }), rx = carPower(g.cars[0]), go = (s: State, h: number, car = "c", n = s.dyno.n, now = T) => run(s, "finishDyno", { n, car, held: h }, now), good = held("mazda-rx7-1993", rx, 0.95);
  refuses("tutorial", () => go({ ...g, tutorial: 1 }, good)); refuses("level", () => go({ ...g, level: 4 }, good)); for (const bad of [0, 1.5, -3, 9999, 40]) refuses("race", () => go(g, bad)); refuses("gone", () => go(g, good, "x"));
  const a = go(g, good), first = dy.marks.filter((m) => m.hp <= rx); assert.deepEqual([a.dyno!.hp, a.dyno!.stars, a.dyno!.how, a.dyno!.record, a.dyno!.marks.length, a.state.dyno.top], [rx, 3, "clean", true, first.length, rx]); assert.equal(a.reward!.coins, first.reduce((n, m) => n + m.coins, 0) + dy.dynoCoins(20, 3)); assert.deepEqual([a.state.counts.dyno_run, a.state.counts.dyno_perfect], [1, 1]); assert.equal(go(a.state, good, "c", 0).dyno, undefined, "it pays once");
  // Too soon, at the edge, on the limiter, and too soon to see the best of the engine.
  const how = (u: number) => { const r = go(a.state, held("mazda-rx7-1993", rx, u)).dyno!; return [r.how, r.stars, r.hp < rx]; }; assert.deepEqual([how(0.6), how(0.9), how(0.99), how(2)], [["early", 1, true], ["soon", 2, false], ["late", 2, false], ["hot", 1, false]]);
  // Three good tests a day pay, a bad one does not use one up.
  let s = go(a.state, held("mazda-rx7-1993", rx, 0.6)).state; assert.equal(dy.dynoLeft(s, dayOf(T)), 2); const paid = [1, 2, 3].map(() => { const r = go(s, good); s = r.state; return r.dyno!.paid; }); assert.deepEqual(paid, [true, true, false]); assert.equal(dy.dynoLeft(s, dayOf(T + 86_400_000)), 3);
  // A better engine shows what it brought, and a stronger car reaches the next mark. Sheets of cars that are gone go too.
  s = { ...s, cars: s.cars.map((c) => (c.id === "c" ? { ...c, engine: 2 } : c)) }; const up = go(s, held("mazda-rx7-1993", carPower(s.cars[0]), 0.95)); assert.deepEqual(up.dyno!.was, { hp: rx, stage: 0 }); assert.ok(up.dyno!.hp > rx * 1.15); const again = go(up.state, held("mazda-rx7-1993", carPower(s.cars[0]), 0.95)); assert.deepEqual(again.dyno!.was, up.dyno!.was, "another test of the same engine still compares with the old one");
  const other = go(again.state, held("ferrari-f40-1987", carPower(s.cars[1]), 0.95), "d"); assert.deepEqual([other.state.dyno.models.length, Object.keys(other.state.dyno.sheets).length], [2, 2]); assert.equal(Object.keys(go({ ...other.state, cars: other.state.cars.slice(1) }, 400, "d").state.dyno.sheets).join(), "d");
  const { dyno: _, ...old } = structuredClone(g); assert.deepEqual(upgradeSave(old as unknown as State, T).dyno, dy.NO_DYNO); assert.deepEqual(readBackup(makeBackup(other.state, T), T)?.state.dyno, other.state.dyno);
  for (const bad of [{ used: 9 }, { marks: 99 }, { top: -1 }, { models: ["x"] }, { topCar: "x" }, { sheets: { c: { hp: 1 } } }]) assert.equal(readBackup(makeBackup({ ...g, dyno: { ...g.dyno, ...bad } as State["dyno"] }, T), T), null, JSON.stringify(bad));
});

test("the driving school: every lesson can be done without a mistake, and mistakes cost what they should", () => {
  assert.equal(new Set(sc.lessons.map((l) => l.id)).size, 12); for (const l of sc.licenses) assert.equal(sc.lessonsOf(l.id).length, 4);
  for (const x of sc.lessons) { const { run: r, moves } = sc.showRun(x); assert.deepEqual([r.over, sc.pointsOf(x, r), r.step], ["done", 100, x.steps.length], x.id); assert.ok(r.tick / 60 < x.par * 0.95, `${x.id} leaves time for a person`); assert.deepEqual(sc.replay(x, moves), r, `${x.id} is the same when driven again`); assert.ok(moves.length < 6000); }
  // Nobody at the wheel ends too, and nonsense is no lesson.
  assert.equal(sc.replay(sc.lessons[0], [])!.over, "time"); for (const bad of [null, [1], [5, 1, 3, 2], [0, 16], [-1, 1], [0.5, 1], Array(7000).fill(0)]) assert.equal(sc.replay(sc.lessons[0], bad), null);
  const drive = (id: string, moves: number[]) => sc.replay(sc.lesson(id), moves)!, faults = (id: string, moves: number[]) => drive(id, moves).faults.map((f) => f.id);
  assert.ok(faults("slalom", [0, sc.GAS]).filter((f) => f === "cone").length >= 5, "straight through the slalom hits the cones"); assert.equal(drive("slalom", [0, sc.GAS]).over, "points");
  assert.deepEqual(faults("lights", [0, sc.GAS, 220, 0]).slice(0, 1), ["nostop"], "past the stop sign"); assert.equal(faults("park", [0, sc.GAS, 130, sc.GAS | sc.RIGHT])[0], "crash", "into a parked car");
  assert.equal(faults("brake", [0, sc.GAS, 60, 0, 90, sc.GAS, 100, 0, 150, sc.GAS, 156, 0, 260, sc.GAS, 266, 0, 400, sc.GAS, 420, 0, 520, sc.GAS, 540, 0, 640, sc.GAS, 660, 0, 760, sc.GAS, 780, 0, 860, sc.GAS, 880, 0])[0], "slow", "too slow at the yellow line"); assert.equal(faults("brake", [0, sc.GAS, 1200, sc.BRAKE])[0], "far", "never braked");
  // The brake stops the car first. It has to be pressed again to go backwards.
  const r = sc.newRun(sc.lessons[0]), go = (keys: number, n: number) => { sc.press(r, keys); for (let i = 0; i < n; i++) sc.step(sc.lessons[0], r); }; go(sc.GAS, 60); go(sc.BRAKE, 200); assert.equal(r.v, 0); go(0, 5); go(sc.BRAKE, 60); assert.ok(r.v < -1); go(sc.GAS, 90); assert.ok(r.v > 0);
  assert.deepEqual([59, 60, 79, 80, 94, 95, 100].map(sc.starsFor), [0, 1, 1, 2, 2, 3, 3]); const x = sc.lessons[0]; assert.deepEqual([x.par * 60, (x.par + 5) * 60, 9000].map((tick) => sc.lateOf(x, tick)), [0, 5, 30]);
});

test("the driving school pays for new stars, for licenses once, and for three repeats a day", () => {
  const show = Object.fromEntries(sc.lessons.map((l) => [l.id, sc.showRun(l).moves])), g = game({ level: 20, coins: 0, credits: 0 }), go = (s: State, id: string, moves = show[id], now = T) => run(s, "finishLesson", { n: s.school.n, lesson: id, moves }, now);
  refuses("tutorial", () => go({ ...g, tutorial: 1 }, "straight")); refuses("level", () => go({ ...g, level: 1 }, "straight")); refuses("level", () => go(g, "park")); refuses("gone", () => go(g, "x", [])); refuses("race", () => go(g, "straight", [])); refuses("race", () => go(g, "straight", [3, 1, 2, 0]));
  const a = go(g, "straight"); assert.deepEqual([a.lesson!.points, a.lesson!.stars, a.lesson!.more, a.lesson!.paid, a.lesson!.license], [100, 3, 3, false, undefined]); assert.equal(a.reward!.coins, 450); assert.equal(run(a.state, "finishLesson", { n: 0, lesson: "straight", moves: show.straight }, T).lesson, undefined, "it pays once");
  // Late by a while: fewer stars first, and only the missing ones later.
  const slow = [0, 0, 60 * 14, 0, ...show.straight.map((v, i) => (i % 2 ? v : v + 60 * 14))], b = go(g, "straight", slow); assert.ok(b.lesson!.late > 5 && b.lesson!.stars === 2, `${b.lesson!.late}`); const c = go(b.state, "straight"); assert.deepEqual([b.reward!.coins, c.reward!.coins, c.lesson!.record], [300, 150, true]);
  let s = a.state; for (const id of ["bend", "slalom"]) s = go(s, id).state; const last = go(s, "brake"); assert.equal(last.lesson!.license, "bronze"); assert.deepEqual([last.reward!.coins, last.reward!.credits], [1450, 1]); assert.equal(sc.licensesOf(last.state), 1);
  assert.deepEqual(sc.closed({ ...last.state, level: 5 }, "silver"), { level: 6 }); assert.equal(sc.closed(last.state, "silver"), null); assert.ok("needs" in sc.closed(last.state, "gold")!);
  s = last.state; const paid = [1, 2, 3, 4].map(() => { const q = go(s, "brake"); s = q.state; assert.equal(q.lesson!.license, undefined); return q.lesson!.paid; }); assert.deepEqual(paid, [true, true, true, false]); assert.equal(sc.lessonsLeft(s, dayOf(T + 86_400_000)), 3);
  for (const l of sc.lessons.slice(4)) s = go(s, l.id).state; assert.deepEqual([sc.licensesOf(s), s.counts.license_earned, sc.nextLesson(s), sc.schoolCalls(s)], [3, 3, null, false]);
  const { school: _, ...old } = structuredClone(g); assert.deepEqual(upgradeSave(old as unknown as State, T).school, sc.NO_SCHOOL); assert.deepEqual(readBackup(makeBackup(s, T), T)?.state.school, s.school);
  for (const bad of [{ used: 9 }, { n: -1 }, { best: { x: 90 } }, { best: { bend: 40 } }, { best: { bend: 101 } }, { day: 3 }]) assert.equal(readBackup(makeBackup({ ...g, school: { ...g.school, ...bad } as State["school"] }, T), T), null, JSON.stringify(bad));
});

test("the online taxi: there is always an order, and every one can be driven without a mistake", () => {
  assert.equal(new Set(tx.places.map((p) => p.id)).size, tx.places.length); for (const p of tx.places) { const at = tx.placeAt(p); assert.ok(tx.offRoad(at.x, at.z) < 0.01 && tx.offRoad(...at.door) > tx.TAXI.road, p.id); }
  let perfect = 0, count = 0; for (let i = 0; i < 36; i++) {
    const t = { seed: 1000 + i * 77, n: i, at: i % tx.places.length }, orders = tx.ordersOf(t); assert.deepEqual(orders, tx.ordersOf(t)); assert.equal(orders.length, 3); assert.equal(new Set(orders.map((o) => o.rider)).size, 3);
    for (const o of orders) { count++; assert.ok(o.from !== t.at && o.from !== o.to && o.far > 0 && o.all > o.far); const { ride, moves } = tx.showRide(o, t); assert.equal(ride.over, "done", `${t.seed} ${o.from} to ${o.to}`); assert.ok(moves.length < 12_000); if (tx.ratingOf(o, ride) === 50) perfect++; if (i < 4) assert.deepEqual(tx.replay(o, t, moves), ride, "the same when driven again"); }
  } assert.ok(perfect >= count - 2, `${perfect} of ${count} without a mistake`);
  const t = { seed: 77, n: 3, at: 0 }, [o] = tx.ordersOf(t); for (const bad of [null, [1], [5, 1, 3, 2], [0, 16], [-1, 1], [0.5, 1], Array(13_000).fill(0)]) assert.equal(tx.replay(o, t, bad), null);
  assert.equal(tx.replay(o, t, [])!.over, "time"); const wild = tx.replay(o, t, [0, sc.GAS, 100, sc.GAS | sc.LEFT, 400, sc.GAS, 500, sc.BRAKE, 501, 0, 502, sc.BRAKE, 700, sc.GAS, 900, 0, 901, sc.BRAKE, 1100, sc.GAS, 1300, 0, 1301, sc.BRAKE, 1500, sc.GAS, 1700, 0, 1701, sc.BRAKE, 1900, sc.GAS])!; assert.ok(wild.faults.some((f) => f.id === "crash") && wild.faults.some((f) => f.id === "curb"), wild.faults.map((f) => f.id).join());
  // Both ways of a junction are never green at once, and red is what costs.
  for (const l of tx.lights) for (let tick = 0; tick < 2000; tick += 7) assert.ok(tx.signal(l, tick, true) === "red" || tx.signal(l, tick, false) === "red");
  assert.deepEqual([5, 7, 12, 17, 19, 23, 2].map(tx.surgeAt), [1, 1.5, 1, 1.5, 1, 1.25, 1.25]);
});

test("the online taxi pays for every ride, and the rating, the rank and the day pay on top", () => {
  const g = game({ level: 10, coins: 0, credits: 0 }), go = (s: State, pick = 0, moves = tx.showRide(tx.ordersOf(s.taxi)[pick], s.taxi).moves, now = T) => run(s, "finishTaxi", { n: s.taxi.n, pick, moves }, now), sum = (a: Outcome) => a.reward!.coins;
  refuses("tutorial", () => go({ ...g, tutorial: 1 })); refuses("level", () => go({ ...g, level: 2 })); refuses("gone", () => go(g, 7, [])); refuses("race", () => go(g, 0, [])); refuses("race", () => go(g, 0, [3, 1, 2, 0]));
  const o = tx.ordersOf(g.taxi)[0], moves = tx.showRide(o, g.taxi).moves, a = go(g), d = a.taxi!; assert.deepEqual([d.rating, d.order, a.state.taxi.at, a.state.taxi.rides, a.state.taxi.last], [50, o, o.to, 1, [50]]); assert.equal(sum(a), d.fare + d.tip); assert.ok(d.tip > 0 && a.state.taxi.earned === sum(a)); assert.equal(run(a.state, "finishTaxi", { n: g.taxi.n, pick: 0, moves }, T).taxi, undefined, "it pays once"); assert.notDeepEqual(tx.ordersOf(a.state.taxi), tx.ordersOf(g.taxi));
  assert.deepEqual([50, 45, 44].map((r) => tx.tipOf({ ...o, mood: "plain" }, 400, r)), [100, 40, 0]); assert.equal(tx.tipOf({ ...o, mood: "hurry" }, 400, 50), 200); assert.equal(tx.fareOf(g, o, 1.5) > tx.fareOf(g, o, 1), true);
  const other = run(g, "passTaxi", { n: 0 }, T).state; assert.equal(other.taxi.n, 1); assert.equal(run(other, "passTaxi", { n: 0 }, T).state.taxi.n, 1, "a double click looks once"); assert.equal(other.coins, 0);
  // No limit: twelve on one day, with prizes at 3, 6 and 10 rides, and a new rank at 8.
  let s = g; const got: Outcome[] = []; for (let i = 0; i < 12; i++) { const x = go(s); got.push(x); s = x.state; } assert.deepEqual(got.flatMap((x, i) => (x.taxi!.goal ? [i + 1] : [])), [3, 6, 10]); const up = got.findIndex((x) => x.taxi!.rank === 1); assert.ok(up >= 7 && up <= 9); assert.equal(got[9].reward!.credits, 1 + (up === 9 ? 1 : 0)); assert.equal(s.taxi.used, 12); assert.equal(s.counts.taxi_ride, 12); assert.equal(go(s, 0, undefined, T + 86_400_000).state.taxi.used, 1, "a new day starts again");
  const { taxi: _, ...old } = structuredClone(g); assert.deepEqual(upgradeSave(old as unknown as State, T).taxi, { ...tx.newTaxi(g.dare.seed) }); assert.deepEqual(readBackup(makeBackup(s, T), T)?.state.taxi, s.taxi);
  for (const bad of [{ at: 99 }, { n: -1 }, { last: [90] }, { last: Array(30).fill(50) }, { good: 5, rides: 2 }, { day: 3 }]) assert.equal(readBackup(makeBackup({ ...g, taxi: { ...g.taxi, ...bad } as State["taxi"] }, T), T), null, JSON.stringify(bad));
});

test("travel: seats cost more on weekends and holidays, and promos come on random days with random discounts", () => {
  assert.equal(tv.wib(Date.parse("2027-02-07T16:59:00Z")), "2027-02-07"); assert.equal(tv.wib(Date.parse("2027-02-07T17:00:00Z")), "2027-02-08", "the day starts at midnight in Jakarta");
  assert.deepEqual([2024, 2025, 2026, 2027, 2038].map(tv.easter), ["2024-03-31", "2025-04-20", "2026-04-05", "2027-03-28", "2038-04-25"]);
  for (const [day, name] of [["2027-01-01", "Tahun Baru"], ["2027-08-17", "Hari Kemerdekaan"], ["2027-12-25", "Hari Natal"], ["2027-03-26", "Jumat Agung"], ["2027-05-06", "Kenaikan Yesus Kristus"], ["2027-02-06", "Tahun Baru Imlek"], ["2030-02-03", "Tahun Baru Imlek"], ["2027-03-08", "Hari Suci Nyepi"], ["2027-03-10", "Idulfitri"], ["2027-03-11", "Idulfitri"], ["2027-05-17", "Iduladha"], ["2027-05-20", "Hari Raya Waisak"], ["2027-06-06", "Tahun Baru Islam"], ["2027-08-15", "Maulid Nabi"], ["2036-03-28", "Hari Suci Nyepi"], ["2036-05-10", "Hari Raya Waisak"], ["2026-12-29", "Libur akhir tahun"]] as const) assert.equal(tv.holidayOn(day)?.[0], name);
  for (let y = 2027; y <= 2036; y++) { const all = Array.from({ length: 366 }, (_, i) => tv.holidayOn(new Date(Date.UTC(y, 0, 1 + i)).toISOString().slice(0, 10))?.[0]); for (const n of ["Hari Suci Nyepi", "Hari Raya Waisak", "Tahun Baru Imlek", "Iduladha"]) assert.equal(all.filter((x) => x === n).length, 1, `${n} ${y}`); }
  const kind = (d: string) => tv.dayInfo(5, d).kind; assert.deepEqual(["2027-02-08", "2027-02-12", "2027-02-13", "2027-02-14", "2027-08-17"].map(kind), ["work", "work", "weekend", "weekend", "holiday"]);
  for (const van of ["elf", "hiace"] as const) { const [a, b, c] = ["2027-02-08", "2027-02-13", "2027-08-17"].map((d) => tv.fareOf({ seed: 1, riders: 0 }, van, { ...tv.dayInfo(1, d), promo: null }).now); assert.ok(a < b && b < c && b >= a * 1.5); }
  assert.ok(Math.abs(tv.cuts.reduce((n, c) => n + c.chance, 0) - 1) < 1e-9);
  const offs = new Map<number, number>(); let hits = 0; for (let seed = 1; seed <= 40; seed++) for (const d of tv.calendar(seed * 9973, T, 365)) if (d.promo) { hits++; offs.set(d.promo.off, (offs.get(d.promo.off) ?? 0) + 1); }
  assert.ok(Math.abs(hits / (40 * 365) - tv.PROMO_DAYS) < 0.02, `${hits} promos`); for (const c of tv.cuts) assert.ok(Math.abs((offs.get(c.off) ?? 0) / hits - c.chance) < 0.025, `${c.off} comes up as often as the guide says`);
  assert.notDeepEqual(tv.calendar(1, T, 60).map((d) => !!d.promo), tv.calendar(2, T, 60).map((d) => !!d.promo)); assert.deepEqual(tv.calendar(7, T), tv.calendar(7, T), "a promo does not change when you look again");
  // Whatever the day, the promo and the rank: a van that may leave never loses money.
  for (let seed = 1; seed < 30; seed++) for (const d of tv.calendar(seed, T, 60)) for (const van of ["elf", "hiace"] as const) { const f = tv.fareOf({ seed, riders: 0 }, van, d).now, few = tv.fewest(f, van); assert.ok(few <= tv.kinds[van].seats && few * f >= tv.costOf(van), `${d.day} ${van} ${f}`); }
});

test("travel: the office starts with an Elf, and the profit opens more vans and the Hiace", () => {
  const M = 60_000, g = game({ level: 10, coins: 0, credits: 0 }); g.travel = { ...tv.newTravel(3), queue: { jakarta: { n: 40, at: T }, bandung: { n: 2, at: T } } };
  assert.deepEqual(tv.newTravel(3).vans, [{ id: 1, kind: "elf", at: "jakarta" }]); refuses("level", () => run({ ...g, level: 3 }, "departVan", { van: 1 }, T)); refuses("tutorial", () => run({ ...g, tutorial: 1 }, "departVan", { van: 1 }, T)); refuses("gone", () => run(g, "departVan", { van: 2 }, T));
  refuses("travel_few", () => run({ ...g, travel: { ...g.travel, vans: [{ id: 1, kind: "elf", at: "bandung" }] } }, "departVan", { van: 1 }, T));
  const a = run(g, "departVan", { van: 1 }, T).state, trip = a.travel.vans[0].trip!; assert.deepEqual([trip.riders, trip.end - T, a.travel.queue.jakarta.n, a.coins], [14, 12 * M, 26, 0]); assert.deepEqual(run(a, "departVan", { van: 1 }, T).state.travel, a.travel, "a double click sends it once");
  assert.equal(run(a, "collectVans", {}, T + 12 * M - 1).travel, undefined, "nothing before it is there"); const b = run(a, "collectVans", {}, T + 12 * M); assert.equal(b.state.coins, tv.profitOf(trip)); assert.ok(b.state.coins > 0); assert.deepEqual([b.state.travel.vans[0], b.state.travel.riders, b.state.travel.profit], [{ id: 1, kind: "elf", at: "bandung" }, 14, tv.profitOf(trip)]);
  assert.equal(run(b.state, "collectVans", {}, T + 12 * M).state.coins, b.state.coins, "paid once");
  assert.equal(tv.waiting(g.travel, "jakarta", T + 9 * 86_400_000), tv.TRAVEL.queue, "the queue has an end"); assert.ok(tv.waiting(g.travel, "bandung", T + 3_600_000) >= 40);
  const rich = (profit: number, coins = 1e6): State => ({ ...g, coins, travel: { ...structuredClone(g.travel), profit } });
  refuses("travel_profit", () => run(rich(799), "buyVan", { to: 2 }, T)); refuses("coins", () => run(rich(800, 3499), "buyVan", { to: 2 }, T)); const two = run(rich(800), "buyVan", { to: 2 }, T).state; assert.deepEqual([two.coins, two.travel.vans.length], [1e6 - 3500, 2]); assert.equal(run(two, "buyVan", { to: 2 }, T).state.coins, two.coins, "a double click buys one"); refuses("gone", () => run(two, "buyVan", { to: 4 }, T));
  let all = rich(1e6); for (let to = 2; to <= tv.spots.length; to++) all = run(all, "buyVan", { to }, T).state; assert.equal(all.travel.vans.length, 5); refuses("gone", () => run(all, "buyVan", { to: 6 }, T));
  refuses("travel_profit", () => run(rich(1999), "upgradeVan", { van: 1 }, T)); const up = run(rich(2000), "upgradeVan", { van: 1 }, T).state; assert.deepEqual([up.coins, up.travel.vans[0].kind], [1e6 - 8000, "hiace"]); assert.equal(run(up, "upgradeVan", { van: 1 }, T).state.coins, up.coins); refuses("busy", () => run({ ...a, coins: 1e6, travel: { ...a.travel, profit: 5000 } }, "upgradeVan", { van: 1 }, T));
  const near = structuredClone(a); near.travel.riders = 140; const rank = run(near, "collectVans", {}, T + 12 * M); assert.equal(rank.travel!.rank, 1); assert.equal(rank.state.credits, tv.ranks[1].credits);
  const { travel: _, ...old } = structuredClone(g); assert.ok(tv.isTravel(upgradeSave(old as unknown as State, T).travel)); assert.deepEqual(readBackup(makeBackup(a, T), T)?.state?.travel, a.travel);
  for (const bad of [{ vans: [] }, { profit: -1 }, { vans: [{ id: 1, kind: "bus", at: "jakarta" }] }, { vans: [{ id: 2, kind: "elf", at: "jakarta" }] }, { queue: { jakarta: { n: 999, at: 0 }, bandung: { n: 0, at: 0 } } }, { vans: [{ id: 1, kind: "elf", at: "jakarta", trip: { ...trip, fare: 9999 } }] }]) assert.equal(tv.isTravel({ ...g.travel, ...bad }), false);
});

test("land: bought in the shop, a random free spot, some time to build, and free for whoever already ran the business", () => {
  assert.deepEqual(newGame("Baru", id).land, []); const g = game({ level: 10, coins: 50_000, credits: 0, land: [] });
  const works: Record<ld.LandId, (s: State, now: number) => unknown> = { taxi: (s, n) => run(s, "passTaxi", { n: s.taxi.n }, n), travel: (s, n) => run({ ...s, travel: { ...s.travel, queue: { ...s.travel.queue, jakarta: { n: 60, at: n } } } }, "departVan", { van: 1 }, n), tow: (s, n) => run(s, "buyTow", { to: 1 }, n), hospital: (s, n) => run(s, "buyAmbulance", { to: 1 }, n), truck: (s, n) => run(s, "buyTruck", { to: 2 }, n), angkot: (s, n) => run(s, "buyAngkot", { to: 2, kind: "oplet" }, n), bus: (s, n) => run(s, "departBuses", { line: "bandung", buses: [1] }, n), wash: (s, n) => run(s, "startWash", { ids: [cw.queueOf(s.carwash, n)[0].id], crew: 1 }, n) };
  assert.ok(run(g, "buildBiz", { plot: "p0", id: "wash" }, T)); assert.ok(run(g, "startShow", { id: "a", film: "flat", seed: 1 }, T), "the others need no land");
  for (const l of ld.lands) {
    const buy = (s: State, seed = 4) => run(s, "buyLand", { id: l.id, seed }, T).state; refuses("land", () => works[l.id](g, T));
    refuses("tutorial", () => buy({ ...g, tutorial: 1 })); refuses("level", () => buy({ ...g, level: l.level - 1 })); refuses("coins", () => buy({ ...g, coins: l.price - 1 })); refuses("gone", () => buy(g, -1)); refuses("gone", () => buy(g, 0.5));
    const a = buy(g); assert.deepEqual([a.coins, a.land], [g.coins - l.price, [{ id: l.id, spot: 4, ready: T + l.ms }]]); const b = buy(a, 1); assert.deepEqual([b.coins, b.land], [a.coins, a.land], "a double click pays once and does not move it");
    refuses("building", () => works[l.id](a, T + l.ms - 1)); assert.equal(ld.standing(a, l.id, T + l.ms - 1), false); assert.ok(works[l.id](a, T + l.ms)); assert.ok(ld.standing(a, l.id, T + l.ms));
    const gems = (n: number, credits = 20) => { const r = run({ ...a, credits }, "rushLand", { id: l.id }, n).state; assert.equal(ld.standing(r, l.id, n), true); assert.equal(r.land[0].spot, 4); assert.equal(run(r, "rushLand", { id: l.id }, n).state.credits, r.credits, "a double click pays once"); return credits - r.credits; };
    assert.deepEqual([T, T + 1, T + l.ms / 2, T + l.ms - 1, T + l.ms, T + l.ms * 9].map((n) => gems(n)), [l.ms / 36e5, l.ms / 36e5, Math.ceil(l.ms / 72e5), 1, 0, 0]); refuses("credits", () => gems(T, l.ms / 36e5 - 1)); refuses("gone", () => run(g, "rushLand", { id: l.id }, T));
    assert.deepEqual([T - 9, T, T + l.ms / 2, T + l.ms * 2].map((n) => ld.built(a.land[0], n)), [0, 0, 0.5, 1]);
  }
  const seen = new Set<string>(); for (let seed = 0; seed < 300; seed++) { let s = g; for (const l of ld.lands) s = run(s, "buyLand", { id: l.id, seed: Math.floor(((Math.sin(seed * 12.9 + l.level * 78.2) * 43758.5) % 1 + 1) * 1e6) }, T).state; const at = s.land.map((p) => p.spot); assert.equal(new Set(at).size, ld.lands.length, "never two on one spot"); assert.ok(ld.isLand(s.land)); at.forEach((x, i) => seen.add(`${i}${x}`)); }
  assert.equal(seen.size, ld.lands.length * ld.SPOTS, "every business can end up everywhere");
  refuses("gone", () => run(g, "buyLand", { id: "moon" as ld.LandId, seed: 1 }, T));
  const older = (more: Partial<State>) => { const { land: _, ...old } = structuredClone({ ...g, ...more }); return upgradeSave(old as unknown as State, T).land; };
  assert.deepEqual(older({}), []); assert.deepEqual(older({ taxi: { ...g.taxi, rides: 3 }, travel: { ...g.travel, trips: 1 } }), [{ id: "taxi", spot: 0, ready: 0 }, { id: "travel", spot: 1, ready: 0 }]); assert.deepEqual(older({ tow: { ...g.tow, truck: 1 } }), [{ id: "tow", spot: 2, ready: 0 }]);
  const mine = run(g, "buyLand", { id: "tow", seed: 3 }, T).state; assert.deepEqual(readBackup(makeBackup(mine, T), T)?.state?.land, mine.land);
  const p = { id: "taxi", spot: 1, ready: 0 }; for (const bad of [null, "taxi", ["taxi"], [null], [{ ...p, id: "moon" }], [{ ...p, spot: 8 }], [{ ...p, ready: -1 }], [p, { ...p, spot: 2 }], [p, { ...p, id: "tow" }]]) assert.equal(ld.isLand(bad), false);
});

test("ambulances: money for the first Colt L300, rentals of every size, and the ladder up to the Alphard", () => {
  assert.deepEqual(am.aidKinds.map((k) => k.id), ["l300", "apv", "granmax", "starex", "hiace", "alphard"]); for (let i = 1; i < 6; i++) { const [a, b] = [am.aidKinds[i - 1], am.aidKinds[i]]; assert.ok(b.price > a.price && b.pay > a.pay && b.rentals > a.rentals); }
  const M = 60_000, g = game({ level: 10, coins: 4500, credits: 0 }); assert.deepEqual(g.aid.cars, [], "the yard starts empty"); assert.equal(am.aidCalls(g, T), true);
  refuses("level", () => run({ ...g, level: 5 }, "buyAmbulance", { to: 1 }, T)); refuses("tutorial", () => run({ ...g, tutorial: 1 }, "buyAmbulance", { to: 1 }, T)); refuses("coins", () => run({ ...g, coins: 4499 }, "buyAmbulance", { to: 1 }, T)); refuses("gone", () => run(g, "buyAmbulance", { to: 2 }, T)); refuses("gone", () => run(g, "rentAmbulance", { n: 0, pick: 0, car: 1 }, T));
  const a = run(g, "buyAmbulance", { to: 1 }, T).state; assert.deepEqual([a.coins, a.aid.cars], [0, [{ id: 1, kind: "l300" }]]); assert.equal(run(a, "buyAmbulance", { to: 1 }, T).state.aid.cars.length, 1, "a double click buys one"); assert.equal(am.aidCalls(a, T), false);
  const first = am.aidOrders(a.aid)[0], j = am.aidJob(first.job), out = run(a, "rentAmbulance", { n: 0, pick: 0, car: 1 }, T).state, x = out.aid.cars[0].job!; assert.deepEqual([x.job, x.end - x.start, x.pay, x.cost, out.coins, out.aid.n], [first.job, j.min * M, first.pay, j.cost, 0, 1]);
  assert.deepEqual(run(out, "rentAmbulance", { n: 0, pick: 0, car: 1 }, T).state.aid, out.aid, "a double click sends it once"); refuses("busy", () => run(out, "rentAmbulance", { n: 1, pick: 0, car: 1 }, T));
  assert.equal(run(out, "collectAmbulances", {}, x.end - 1).aid, undefined); const back = run(out, "collectAmbulances", {}, x.end); assert.deepEqual([back.state.coins, back.state.aid.rentals, back.state.aid.profit, back.state.aid.cars], [am.rentalProfit(x), 1, am.rentalProfit(x), [{ id: 1, kind: "l300" }]]); assert.ok(am.rentalProfit(x) > 0); assert.equal(run(back.state, "collectAmbulances", {}, x.end).state.coins, back.state.coins, "paid once");
  // The requests: three different ones, one for any car, never more than one step above the best, and worth the trip for everybody.
  const seen = new Set<string>(); for (let n = 0; n < 4000; n++) { const best = n % 6, l = am.aidOrders({ seed: 5, n, top: best }); assert.equal(new Set(l.map((o) => o.job)).size, 3); assert.equal(am.aidJob(l[0].job).need, 0); for (const o of l) { seen.add(o.job); assert.ok(am.aidJob(o.job).need <= best + 1); assert.ok(am.aidOffer({ rentals: 0 }, { kind: "l300" }, o).profit > 50); } }
  assert.equal(seen.size, am.aidJobs.length, "every request turns up"); const passed = run(a, "passAid", { n: 0 }, T).state; assert.equal(passed.aid.n, 1); assert.equal(run(passed, "passAid", { n: 0 }, T).state.aid.n, 1);
  const hard = [...Array(500).keys()].find((n) => am.aidJob(am.aidOrders({ ...a.aid, n })[2].job).need === 1)!; refuses("aid_need", () => run({ ...a, aid: { ...a.aid, n: hard } }, "rentAmbulance", { n: hard, pick: 2, car: 1 }, T)); assert.ok(run({ ...a, aid: { ...a.aid, n: hard, cars: [{ id: 1, kind: "apv" }] } }, "rentAmbulance", { n: hard, pick: 2, car: 1 }, T).state.aid.cars[0].job);
  // One step at a time, each after enough rentals.
  let up: State = { ...a, coins: 1e6, aid: { ...a.aid, rentals: 0 } }; refuses("gone", () => run(up, "upgradeAmbulance", { car: 1, to: "alphard" }, T)); refuses("busy", () => run({ ...out, coins: 1e6, aid: { ...out.aid, rentals: 90 } }, "upgradeAmbulance", { car: 1, to: "apv" }, T));
  for (const k of am.aidKinds.slice(1)) { refuses("aid_rentals", () => run({ ...up, aid: { ...up.aid, rentals: k.rentals - 1 } }, "upgradeAmbulance", { car: 1, to: k.id }, T)); up = { ...up, aid: { ...up.aid, rentals: k.rentals } }; refuses("coins", () => run({ ...up, coins: k.price - 1 }, "upgradeAmbulance", { car: 1, to: k.id }, T)); const had = up.coins; up = run(up, "upgradeAmbulance", { car: 1, to: k.id }, T).state; assert.deepEqual([had - up.coins, up.aid.cars[0].kind], [k.price, k.id]); assert.equal(run(up, "upgradeAmbulance", { car: 1, to: k.id }, T).state.coins, up.coins, "a double click pays once"); }
  refuses("aid_rentals", () => run({ ...a, coins: 1e6, aid: { ...a.aid, rentals: 7 } }, "buyAmbulance", { to: 2 }, T)); let all = up; for (const to of [2, 3]) all = run(all, "buyAmbulance", { to }, T).state; assert.deepEqual(all.aid.cars.map((c) => c.kind), ["alphard", "l300", "l300"]); refuses("gone", () => run(all, "buyAmbulance", { to: 4 }, T));
  const near = structuredClone(out); near.aid.rentals = 9; const rank = run(near, "collectAmbulances", {}, x.end); assert.equal(rank.aid!.rank, 1); assert.equal(rank.state.credits, am.aidRanks[1].credits);
  const { aid: _, ...old } = structuredClone(g); const saved = upgradeSave(old as unknown as State, T); assert.ok(am.isAid(saved.aid)); assert.deepEqual(readBackup(makeBackup(out, T), T)?.state?.aid, out.aid); for (const job of am.aidJobs) for (const k of am.aidKinds) { const c: am.Ambulance = { id: 1, kind: k.id }, s: am.Aid = { ...am.newAid(3), rentals: 250, cars: [c] }; am.rentOut(s, c, { job: job.id, pay: Math.round(job.pay * 1.15) }, T); assert.ok(am.isAid(s), `${job.id} ${k.id}`); }
  for (const bad of [{ rentals: -1 }, { profit: 0.5 }, { cars: [{ id: 1, kind: "bus" }] }, { cars: [{ id: 2, kind: "l300" }] }, { cars: [{ id: 1, kind: "l300", job: { ...x, pay: 1e6 } }] }, { cars: [{ id: 1, kind: "l300", job: { ...x, end: x.end + 1 } }] }]) assert.equal(am.isAid({ ...a.aid, ...bad }), false);
});

test("Nadh Truck: one Colt L300 to start with, a body for every load, food trucks, and the ladder up to the UD", () => {
  assert.deepEqual(tk.truckKinds.map((k) => k.id), ["l300", "rangga", "dyna", "giga", "dutro", "fuso", "ud"]); for (let i = 1; i < 7; i++) { const [a, b] = [tk.truckKinds[i - 1], tk.truckKinds[i]]; assert.ok(b.price > a.price && b.pay > a.pay); }
  assert.deepEqual([...new Set(tk.truckJobs.map((j) => j.body))].sort(), tk.bodies.filter((b) => b !== "bed").sort(), "there is work for every body");
  const M = 60_000, a = game({ level: 10, coins: 0, credits: 0 }); assert.deepEqual(a.fleet.cars, [{ id: 1, kind: "l300", body: "bed" }], "the business starts with one Colt L300"); assert.equal(tk.truckCalls(a, T), true, "it waits for its first job");
  refuses("level", () => run({ ...a, level: 6 }, "rentTruck", { n: 0, pick: 0, car: 1 }, T)); refuses("gone", () => run(a, "rentTruck", { n: 0, pick: 0, car: 2 }, T)); assert.deepEqual(run(a, "buyTruck", { to: 1 }, T).state.fleet, a.fleet, "the first one is free and there already"); refuses("coins", () => run({ ...a, coins: 6999 }, "buyTruck", { to: 2 }, T)); refuses("gone", () => run({ ...a, coins: 1e6 }, "buyTruck", { to: 3 }, T));
  for (const pick of [0, 1]) {
    const o = tk.truckOrders(a.fleet)[pick], j = tk.truckJob(o.job), out = run(a, "rentTruck", { n: 0, pick, car: 1 }, T).state, x = out.fleet.cars[0].job!; assert.deepEqual([x.job, x.end - x.start, x.pay, x.cost, out.coins, out.fleet.n, out.fleet.cars[0].body], [o.job, j.min * M, o.pay, j.cost, 0, 1, j.body]);
    assert.equal(tk.isFood(j.body), pick === 1, "the second request is for a food truck"); assert.equal(!!tk.truckStories[x.story].food, pick === 1); assert.equal(out.counts.food_truck ?? 0, pick); assert.deepEqual(run(out, "rentTruck", { n: 0, pick, car: 1 }, T).state.fleet, out.fleet, "a double click sends it once"); refuses("busy", () => run(out, "rentTruck", { n: 1, pick: 0, car: 1 }, T));
    assert.deepEqual(run(out, "collectTrucks", {}, x.end - 1).state, out, "not back yet"); assert.equal(tk.truckCalls(out, x.end), true); const back = run(out, "collectTrucks", {}, x.end), got = tk.haulProfit(x); assert.deepEqual([back.state.coins, back.state.fleet.rentals, back.state.fleet.profit, back.state.fleet.cars[0].job, back.fleet?.profit], [got, 1, got, undefined, got]); assert.equal(run(back.state, "collectTrucks", {}, x.end).state.coins, got, "paid once"); assert.ok(tk.isFleet(back.state.fleet) && tk.isFleet(out.fleet));
  }
  const seen = new Set<string>(); for (let n = 0; n < 6000; n++) { const best = n % 7, l = tk.truckOrders({ seed: 5, n, top: best }); assert.equal(new Set(l.map((o) => o.job)).size, 4); assert.equal(tk.truckJob(l[0].job).need, 0); assert.ok(tk.isFood(tk.truckJob(l[1].job).body)); for (const o of l) { seen.add(o.job); assert.ok(tk.truckJob(o.job).need <= best + 1); assert.ok(tk.truckOffer({ rentals: 0 }, { kind: "l300" }, o).profit > 50); } }
  assert.equal(seen.size, tk.truckJobs.length, "every request turns up"); const passed = run(a, "passTrucks", { n: 0 }, T).state; assert.equal(passed.fleet.n, 1); assert.equal(run(passed, "passTrucks", { n: 0 }, T).state.fleet.n, 1);
  const hard = [...Array(500).keys()].find((n) => tk.truckJob(tk.truckOrders({ ...a.fleet, n })[3].job).need === 1)!; refuses("truck_need", () => run({ ...a, fleet: { ...a.fleet, n: hard } }, "rentTruck", { n: hard, pick: 3, car: 1 }, T));
  let up: State = { ...a, coins: 1e6 }; refuses("gone", () => run(up, "upgradeTruck", { car: 1, to: "ud" }, T)); for (const k of tk.truckKinds.slice(1)) { refuses("coins", () => run({ ...up, coins: k.price - 1 }, "upgradeTruck", { car: 1, to: k.id }, T)); const had = up.coins; up = run(up, "upgradeTruck", { car: 1, to: k.id }, T).state; assert.deepEqual([had - up.coins, up.fleet.cars[0].kind], [k.price, k.id]); assert.equal(run(up, "upgradeTruck", { car: 1, to: k.id }, T).state.coins, up.coins, "a double click pays once"); }
  let all = up; for (let to = 2; to <= 20; to++) all = run(all, "buyTruck", { to }, T).state; assert.equal(all.fleet.cars.length, 20); refuses("gone", () => run(all, "buyTruck", { to: 21 }, T)); assert.ok(tk.truckBays.every((p, i) => !i || p > tk.truckBays[i - 1]));
  { const rich = { ...a, coins: 0, credits: tk.inGems(7000) + tk.inGems(6000) }, two = run(rich, "buyTruck", { to: 2, gems: true }, T).state; assert.deepEqual([two.coins, two.credits, two.fleet.cars.length], [0, tk.inGems(6000), 2]); const traded = run(two, "upgradeTruck", { car: 1, to: "rangga", gems: true }, T).state; assert.deepEqual([traded.coins, traded.credits, traded.fleet.cars[0].kind], [0, 0, "rangga"]); refuses("credits", () => run(traded, "buyTruck", { to: 3, gems: true }, T)); assert.ok([...tk.truckBays, ...tk.truckKinds.map((k) => k.price)].every((c) => tk.inGems(c) * cat.GEMS.coins >= c), "gems are never cheaper than swapping them for coins"); }
  { let sent = all; for (let k = 1; k <= 20; k++) { const n = sent.fleet.n, o = tk.truckOrders(sent.fleet), car = sent.fleet.cars.find((c) => !c.job)!; sent = run(sent, "rentTruck", { n, pick: 0, car: car.id }, T).state; assert.equal(sent.fleet.cars.filter((c) => c.job).length, k, "one renter, one truck"); assert.equal(tk.truckOrders(sent.fleet).length, o.length, "new renters turn up"); assert.equal(sent.fleet.n, n + 1); } assert.ok(tk.isFleet(sent.fleet)); refuses("busy", () => run(sent, "rentTruck", { n: sent.fleet.n, pick: 0, car: 1 }, T)); const end = Math.max(...sent.fleet.cars.map((c) => c.job!.end)), back = run(sent, "collectTrucks", {}, end); assert.equal(back.fleet!.rentals.length, 20); assert.equal(back.state.fleet.rentals, 20); }
  assert.ok(!tk.isFleet({ ...a.fleet, cars: [] })); for (const bad of [{ body: "boat" }, { kind: "tank" }, { id: 9 }]) assert.ok(!tk.isFleet({ ...a.fleet, cars: [{ ...a.fleet.cars[0], ...bad }] })); const old = structuredClone(a) as Partial<State>; delete old.fleet; assert.deepEqual(upgradeSave(old as State, T).fleet.cars, a.fleet.cars, "an old save gets its first truck too");
  const sent = run(a, "rentTruck", { n: 0, pick: 1, car: 1 }, T).state; assert.deepEqual(readBackup(makeBackup(sent, T), T)?.state?.fleet, sent.fleet);
  for (const job of tk.truckJobs) for (const k of tk.truckKinds) { const c: tk.Truck = { id: 1, kind: k.id, body: "bed" }, f: tk.Fleet = { ...tk.newFleet(3), rentals: 250, cars: [c] }; tk.truckOut(f, c, { job: job.id, pay: Math.round(job.pay * 1.15) }, T); assert.ok(tk.isFleet(f), `${job.id} ${k.id}`); }
});

test("insurance: accidents on the road, six companies, claims, and always a free way out", () => {
  const D = 86_400_000, two: State["cars"] = [{ id: "a", model: "vw-beetle-1967", paint: "#24292b", engine: 0, place: null }, { id: "b", model: "lamborghini-countach-1985", paint: "#24292b", engine: 0, place: null }], g = game({ level: 10, coins: 50_000, cars: two }); two[0].place = newGame("tester", id).cars[0].place;
  assert.equal(ins.companies.length, 6); for (const h of ins.hits) assert.ok(ins.companies.filter((c) => c.covers.includes(h.id)).length >= 3, h.id); for (const c of ins.companies) assert.ok(ins.premium(two[1], c, 30) < ins.premium(two[1], c, 7) * (30 / 7), "a month is cheaper by the day");
  // The countdown: only on the road, with two cars, from level 5.
  const one = (left: number, more: Partial<State> = {}, race = false) => { const s = structuredClone({ ...g, insure: { ...g.insure, left }, ...more }); return { s, hit: ins.outing(s, s.cars[0], T, race) }; };
  assert.equal(one(2).hit, null); assert.equal(one(2).s.insure.left, 1); assert.ok(one(1).hit); assert.equal(one(1, { level: 4 }).hit, null); assert.equal(one(1, { level: 4 }).s.insure.left, 1); assert.equal(one(1, { cars: two.slice(0, 1) }).hit, null);
  const seen = new Set<string>(); let n = 0, drives = 0; { const s = structuredClone(g); s.insure.left = 1; while (n < 400) { drives++; const h = ins.outing(s, s.cars[0], T, n % 2 === 1); if (h) { n++; seen.add(h.id); delete s.cars[0].hit; assert.ok(s.insure.left >= ins.INSURE.every[0] && s.insure.left <= ins.INSURE.every[1]); if (n % 2 === 0) assert.ok(ins.hitOf(h.id).road, "a race knows no floods"); } } } assert.equal(seen.size, ins.hits.length, "everything happens some day"); assert.ok(drives / n > 10 && drives / n < 13, `${drives / n}`);
  // Buying it.
  refuses("level", () => run({ ...g, level: 9 }, "insureCar", { car: "a", co: "sultan", days: 7 }, T)); refuses("coins", () => run({ ...g, coins: 1 }, "insureCar", { car: "a", co: "gembul", days: 7 }, T)); refuses("gone", () => run(g, "insureCar", { car: "x", co: "gembul", days: 7 }, T)); refuses("gone", () => run(g, "insureCar", { car: "a", co: "gembul", days: 8 as 7 }, T));
  const price = ins.premium(two[0], ins.company("gembul"), 7), safe = run(g, "insureCar", { car: "a", co: "gembul", days: 7 }, T).state; assert.equal(safe.coins, g.coins - price); assert.deepEqual(safe.cars[0].policy, { co: "gembul", from: T, until: T + 7 * D, claims: 0, calm: 0 }); refuses("insured", () => run(safe, "insureCar", { car: "a", co: "kilat", days: 7 }, T + D));
  const again = run(safe, "insureCar", { car: "a", co: "gembul", days: 7 }, T + 6 * D).state; assert.equal(again.cars[0].policy!.until, T + 14 * D, "renewing adds to the days that are left"); assert.equal(again.cars[0].policy!.calm, 1); assert.ok(ins.premium(safe.cars[0], ins.company("gembul"), 7) < price, "a quiet week makes the next one cheaper"); let calm = again; for (let k = 2; k < 7; k++) calm = run(calm, "insureCar", { car: "a", co: "gembul", days: 7 }, T + (7 * k - 1) * D).state; assert.equal(calm.cars[0].policy!.calm, 3, "at most 30% off");
  // A delivery brings the damage home, and the insurance pays.
  const crash = (s: State, hit: ins.Hit): State => ({ ...s, insure: { ...s.insure, n: 1 }, cars: s.cars.map((c) => (c.id === "a" ? { ...c, hit } : c)) }), hurt = crash(safe, { id: "flood", at: T, co: "gembul" }), bill = ins.billFor(two[0], "flood"); assert.equal(carStop(hurt, hurt.cars[0], T), "hit"); refuses("damaged", () => run(hurt, "sellCar", { car: "a" }, T)); refuses("damaged", () => run({ ...hurt, cars: hurt.cars.map(({ policy: _, ...c }) => c) }, "insureCar", { car: "a", co: "gembul", days: 7 }, T));
  const claimed = run(hurt, "fixCar", { car: "a", by: "claim" }, T).state, c = claimed.cars[0]; assert.equal(claimed.coins, hurt.coins - Math.round(bill * 0.1)); assert.deepEqual([c.hit, c.policy!.claims, c.shop!.what, c.shop!.endsAt], [undefined, 1, "fix", T + 15 * 60_000]); assert.deepEqual([claimed.insure.claims, claimed.insure.got], [1, bill - Math.round(bill * 0.1)]); assert.equal(run(claimed, "fixCar", { car: "a", by: "claim" }, T + 1).state.coins, claimed.coins, "a double click claims once"); assert.equal(carStop(claimed, c, T + 15 * 60_000), null); assert.equal(ins.calmNext(c), 0, "a claim ends the bonus");
  const shop = run(hurt, "fixCar", { car: "a", by: "shop" }, T).state; assert.equal(shop.coins, hurt.coins - bill); assert.equal(shop.cars[0].policy!.claims, 0); const home = run({ ...hurt, coins: 0 }, "fixCar", { car: "a", by: "home" }, T).state; assert.equal(home.coins, 0); assert.equal(home.cars[0].shop!.endsAt, T + 4 * 3_600_000, "without any money the car still gets fixed");
  refuses("not_covered", () => run(crash(g, { id: "flood", at: T }), "fixCar", { car: "a", by: "claim" }, T)); const rich = run(crash(run(g, "insureCar", { car: "a", co: "sultan", days: 7 }, T).state, { id: "flood", at: T, co: "sultan" }), "fixCar", { car: "a", by: "claim" }, T); assert.equal(rich.reward?.coins, Math.round(bill * 0.2), "Sultan pays pocket money");
  // Whoever covers it is settled at the moment of the accident, and used-up claims cover nothing.
  const mild = structuredClone({ ...safe, insure: { ...g.insure, left: 1 } }); mild.cars[0].policy!.claims = 3; assert.equal(ins.outing(mild, mild.cars[0], T)!.co, undefined); const late = structuredClone({ ...safe, insure: { ...g.insure, left: 1 } }); assert.equal(ins.outing(late, late.cars[0], T + 7 * D)!.co, undefined, "an expired policy covers nothing");
  // By way of a real delivery and a race. A car that is rented out stays whole.
  { const first = cat.deliveries.find((d) => d.level <= 10)!, s = { ...safe, insure: { ...g.insure, left: 1 } }, sent = run(s, "startDelivery", { id: "t1", car: "a", delivery: first.id }, T).state, out = run(sent, "collectDelivery", { trip: "t1" }, sent.trips[0].endsAt); assert.equal(out.hit?.car, "a"); assert.equal(out.hit?.co, "gembul"); assert.ok(out.reward?.coins, "the delivery still pays"); assert.equal(run(sent, "collectDelivery", { trip: "t1" }, sent.trips[0].endsAt).state.cars[0].hit!.id, out.hit!.id, "drawn from the save, not from the moment"); refuses("damaged", () => run(out.state, "startDelivery", { id: "t2", car: "a", delivery: first.id }, sent.trips[0].endsAt)); }
  // Saves.
  const old = structuredClone(g) as Partial<State>; delete old.insure; assert.ok(ins.isInsure(upgradeSave(old as State, T).insure)); assert.equal(upgradeSave(structuredClone(old) as State, T).insure.left, ins.INSURE.first); for (const s of [hurt, claimed, safe]) assert.deepEqual(readBackup(makeBackup(s, T), T)?.state?.cars.map((c) => [c.hit, c.policy, c.shop]), s.cars.map((c) => [c.hit, c.policy, c.shop]));
  for (const bad of [{ co: "bank" }, { claims: 9 }, { calm: 4 }, { until: 0 }]) assert.equal(ins.isPolicy({ ...safe.cars[0].policy, ...bad }), false); assert.equal(ins.isHit({ id: "ufo", at: T }), false);
});

test("the Angkot Garage: 19 models, gasoline or electric, routes in Jakarta and Tangerang, up to 20 at once", () => {
  assert.equal(ak.angkotKinds.length, 19); assert.equal(new Set(ak.angkotKinds.map((k) => k.id)).size, 19); assert.deepEqual(ak.angkotKinds.filter((k) => k.fuel === "ev").map((k) => k.id), ["etruckmate", "mitra", "gelora", "mab"]); assert.deepEqual(JSON.parse(readFileSync(new URL("../components/ui/angkot-sheet.json", import.meta.url), "utf8")).cars.ids, ak.angkotKinds.map((k) => k.id), "the pictures stand in the same order");
  for (let i = 1; i < 19; i++) { const [a, b] = [ak.angkotKinds[i - 1], ak.angkotKinds[i]]; assert.ok(b.price > a.price && b.tier >= a.tier && (b.fuel !== a.fuel || b.pay > a.pay), b.name); } assert.deepEqual([...new Set(ak.angkotKinds.map((k) => k.tier))], [1, 2, 3, 4, 5]);
  assert.equal(ak.angkotKinds.filter((k) => k.fuel === "bensin").sort((x, y) => y.pay - x.pay)[0].id, "hiace"); assert.deepEqual([...new Set(ak.angkotRoutes.map((r) => r.area))].sort(), ["both", "jakarta", "tangerang"]); assert.equal(new Set(ak.angkotRoutes.map((r) => r.id)).size, ak.angkotRoutes.length);
  // Every request has routes, and earns something with every angkot that may do it. Electric ones pay less for the way and bring more home.
  for (const j of ak.angkotJobs) { const l = ak.routesFor(j); assert.ok(l.length > 1, j.id); for (const r of l) for (const k of ak.angkotKinds) { const f = ak.angkotOffer({ rentals: 0 }, k.id, { job: j.id, route: r.id, pay: Math.round(j.pay * 0.9) }); if (f.able) assert.ok(f.profit > 30, `${j.id} ${r.id} ${k.id} ${f.profit}`); if (j.ev) assert.equal(f.able, k.fuel === "ev"); } assert.ok(ak.angkotKinds.some((k) => ak.angkotOffer({ rentals: 0 }, k.id, { job: j.id, route: l[0].id, pay: j.pay }).able)); }
  assert.ok(ak.wayCost(40, "ev").cost < ak.wayCost(40, "bensin").cost / 2); { const o = { job: "airport", route: "poris-soetta", pay: 800 } as const; assert.ok(ak.angkotOffer({ rentals: 0 }, "gelora", o).profit > ak.angkotOffer({ rentals: 0 }, "hiace", o).profit); }
  const seen = new Set<string>(); for (let n = 0; n < 600; n++) { const l = ak.angkotOrders({ seed: 5, n, top: 1 + (n % 5) }); assert.equal(new Set(l.map((o) => o.job)).size, 4); assert.ok(ak.angkotOffer({ rentals: 0 }, "oplet", l[0]).able, "there is always one for the oplet"); assert.deepEqual(l.map((o) => !!ak.angkotJob(o.job).ev), [false, false, false, true]); l.forEach((o) => { seen.add(o.job); seen.add(o.route); }); } assert.equal(seen.size, ak.angkotJobs.length + ak.angkotRoutes.length, "every request and every route turns up");
  // The land, the first one, and more of them for coins or for gems.
  const l = ld.landOf("angkot"); assert.ok(l.level >= 4 && l.level <= 5 && l.ms >= 6 * 3_600_000 && l.ms <= 8 * 3_600_000); assert.equal(ld.lands.length, ld.SPOTS);
  const a = game({ level: 10, coins: 0, credits: 0 }); assert.deepEqual(a.angkot.cars, [{ id: 1, kind: "oplet" }]); assert.ok(ak.angkotCalls(a, T)); refuses("land", () => run({ ...a, land: [] }, "rentAngkot", { n: 0, pick: 0, car: 1 }, T)); refuses("level", () => run({ ...a, level: 4 }, "rentAngkot", { n: 0, pick: 0, car: 1 }, T)); refuses("angkot_need", () => run(a, "rentAngkot", { n: 0, pick: 3, car: 1 }, T));
  const x = ak.newAngkotPrice(1, "carry"); refuses("coins", () => run({ ...a, coins: x - 1 }, "buyAngkot", { to: 2, kind: "carry" }, T)); refuses("gone", () => run({ ...a, coins: 1e6 }, "buyAngkot", { to: 3, kind: "carry" }, T)); const b = run({ ...a, coins: x }, "buyAngkot", { to: 2, kind: "carry" }, T).state; assert.equal(b.coins, 0); assert.equal(run(b, "buyAngkot", { to: 2, kind: "carry" }, T).state.angkot.cars.length, 2, "a second click buys nothing"); const gm = run({ ...a, credits: tk.inGems(x) }, "buyAngkot", { to: 2, kind: "carry", gems: true }, T).state; assert.equal(gm.credits, 0); assert.equal(gm.coins, 0);
  const d = ak.tradePrice("oplet", "mab"), up = run({ ...b, coins: d }, "upgradeAngkot", { car: 1, from: "oplet", to: "mab" }, T).state; assert.equal(up.coins, 0); assert.equal(up.angkot.cars[0].kind, "mab"); assert.equal(run(up, "upgradeAngkot", { car: 1, from: "oplet", to: "mab" }, T).state.coins, 0); refuses("gone", () => run({ ...up, coins: 1e6 }, "upgradeAngkot", { car: 1, from: "mab", to: "carry" }, T));
  // Gallery and garage: what was yours stays open, a model you never had stays locked, and a rented one is still yours.
  assert.deepEqual([...wk.knownWorks(up, T)].filter((w) => w.startsWith("angkot")).sort(), ["angkot-carry", "angkot-mab", "angkot-oplet"]); const gone = run(up, "rentAngkot", { n: 0, pick: 3, car: 1 }, T).state, mine = wk.fleetOf(gone, T).filter((o) => o.work.type === "angkot"); assert.deepEqual(mine.map((o) => [o.work.id, wk.whereIs(o, T)]), [["angkot-mab", "out"], ["angkot-carry", "home"]]); refuses("busy", () => run({ ...gone, coins: 1e6 }, "rentAngkot", { n: 1, pick: 0, car: 1 }, T));
  // Twenty at once, and all of them come back together.
  let s = { ...a, coins: 1e7 } as State; for (let i = 2; i <= 20; i++) s = run(s, "buyAngkot", { to: i, kind: "hiace" }, T).state; refuses("gone", () => run(s, "buyAngkot", { to: 21, kind: "hiace" }, T)); for (let i = 1; i <= 20; i++) s = run(s, "rentAngkot", { n: s.angkot.n, pick: 0, car: i }, T).state; assert.ok(s.angkot.cars.every((c) => c.job)); assert.deepEqual(readBackup(makeBackup(s, T), T)?.state?.angkot, s.angkot);
  const end = Math.max(...s.angkot.cars.map((c) => c.job!.end)), sum = s.angkot.cars.reduce((n, c) => n + ak.runProfit(c.job!), 0), done = run(s, "collectAngkots", {}, end); assert.equal(done.angkot!.rentals.length, 20); assert.equal(done.angkot!.profit, sum); assert.equal(done.state.coins, s.coins + sum + ak.angkotRanks[1].coins); assert.equal(done.angkot!.rank, 1); assert.equal(run(done.state, "collectAngkots", {}, end).reward, undefined);
  // Saves.
  const old = structuredClone(a) as Partial<State>; delete old.angkot; assert.ok(ak.isAngkots(upgradeSave(old as State, T).angkot)); for (const bad of [{ cars: [] }, { top: 6 }, { had: [] }, { cars: [{ id: 1, kind: "bajaj" }] }, { cars: [{ id: 1, kind: "oplet", job: { ...gone.angkot.cars[0].job!, route: "mars" } }] }]) assert.equal(ak.isAngkots({ ...a.angkot, ...bad }), false);
});

test("the car wash: ten bays, prices by size and package, one to ten cars at once, and soap, wages and power to pay", () => {
  const M = 60_000, l = ld.landOf("wash"); assert.ok(l.level === cw.CARWASH.level && l.ms >= 12 * 3_600_000); assert.deepEqual(["fiat-500-1957", "toyota-ae86", "toyota-kijang-1992", "toyota-alphard-2026"].map(cw.carSize), ["s", "m", "l", "xl"]); for (const z of cw.sizes) assert.ok(cat.allCars.some((c) => cw.carSize(c.id) === z.id), z.id);
  // A bigger car and a better package cost more and take longer, more hands are faster, and nothing ever loses money.
  const like = ["fiat-500-1957", "toyota-ae86", "toyota-kijang-1992", "toyota-alphard-2026"]; for (const w of cw.washRanks) for (const p of cw.packs) for (const [i, m] of like.entries()) for (const k of cw.crews) {
    const q = cw.quote(w.at, m, p.id, k.n); assert.ok(q.profit > 15 && q.profit < q.price, `${m} ${p.id} ${k.n}: ${q.profit}`); assert.ok(q.soap > 0 && q.wage > 0 && q.kwh > 0);
    if (i) { const s = cw.quote(w.at, like[i - 1], p.id, k.n); assert.ok(q.price > s.price && q.ms > s.ms); } if (k.n > 1) { const f = cw.quote(w.at, m, p.id, (k.n - 1) as cw.Crew); assert.ok(q.ms < f.ms && q.wage >= f.wage); }
  }
  // The crowd follows the clock. Everybody waits half an hour, and there is always somebody.
  const day = (h: number, d = 3) => new Date(2027, 1, d, h, 10).getTime(); assert.ok(cw.crowdAt(day(3)) < cw.crowdAt(day(17))); let quiet = 0, busy = 0; for (let seed = 1; seed < 400; seed++) { const a = cw.queueOf({ seed, served: [] }, day(3)), b = cw.queueOf({ seed, served: [] }, day(17)); quiet += a.length; busy += b.length; for (const q of [a, b]) { assert.ok(q.length >= 1 && q.length <= cw.CARWASH.bays); assert.equal(new Set(q.map((c) => c.id)).size, q.length); } } assert.ok(busy > quiet * 2, `${busy} ${quiet}`);
  const seen = new Set<string>(); for (let m = 0; m < 20_000; m++) { const c = cw.comer(5, 30_000_000 + m); if (c) { seen.add(c.model); seen.add(c.pack); } } assert.equal(seen.size, cat.allCars.length + cw.packs.length);
  // One car, one worker. A double click starts it once, and nothing is paid before it is clean.
  const g = game({ level: 10, coins: 0, credits: 0 }), full = Array.from({ length: 500 }, (_, i) => i + 1).find((seed) => cw.queueOf({ seed, served: [] }, T).length === 10)!; const a = { ...g, carwash: cw.newCarWash(full) }, ids = cw.queueOf(a.carwash, T).map((c) => c.id); assert.ok(cw.washCalls(a, T));
  refuses("land", () => run({ ...a, land: [] }, "startWash", { ids: [ids[0]], crew: 1 }, T)); refuses("level", () => run({ ...a, level: 3 }, "startWash", { ids: [ids[0]], crew: 1 }, T)); refuses("gone", () => run(a, "startWash", { ids: [], crew: 1 }, T)); refuses("gone", () => run(a, "startWash", { ids: [ids[0]], crew: 4 as cw.Crew }, T)); refuses("wash_gone", () => run(a, "startWash", { ids: [ids[0] - 40], crew: 1 }, T));
  const first = cw.queueOf(a.carwash, T)[0], q = cw.quote(0, first.model, first.pack, 1), b = run(a, "startWash", { ids: [ids[0], ids[0]], crew: 1 }, T).state, x = b.carwash.cars[0]; assert.deepEqual([b.carwash.cars.length, x.bay, x.end - T, x.price, b.carwash.meter, b.coins], [1, 1, q.ms, q.price, q.kwh, 0]); assert.deepEqual(run(b, "startWash", { ids: [ids[0]], crew: 1 }, T).state.carwash, b.carwash); assert.ok(!cw.queueOf(b.carwash, T).some((c) => c.id === ids[0]));
  assert.equal(run(b, "collectWash", {}, x.end - 1).wash, undefined); const c = run(b, "collectWash", {}, x.end); assert.equal(c.state.coins, x.price + x.tip - x.soap - x.wage); assert.deepEqual([c.wash!.cars.length, c.state.carwash.cars.length, c.state.carwash.washes, c.state.counts.carwash_done], [1, 0, 1, 1]); assert.equal(run(c.state, "collectWash", {}, x.end).state.coins, c.state.coins);
  // Ten at once with one worker each, five with two, three with three.
  const ten = run(a, "startWash", { ids, crew: 1 }, T).state; assert.deepEqual(ten.carwash.cars.map((k) => k.bay), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); assert.equal(cw.roomFor(ten.carwash, 1, T), 0); refuses("wash_full", () => run(a, "startWash", { ids: ids.slice(0, 6), crew: 2 }, T)); refuses("wash_full", () => run(a, "startWash", { ids: ids.slice(0, 4), crew: 3 }, T)); const three = run(a, "startWash", { ids: ids.slice(0, 3), crew: 3 }, T).state; assert.equal(cw.freeWorkers(three.carwash, T), 1); assert.equal(cw.roomFor(three.carwash, 1, T), 1);
  assert.deepEqual(readBackup(makeBackup(ten, T), T)?.state?.carwash, ten.carwash); const end = Math.max(...ten.carwash.cars.map((k) => k.end)), all = run(ten, "collectWash", {}, end); assert.equal(all.state.coins, ten.carwash.cars.reduce((n, k) => n + cw.takings(k), 0)); { const near = structuredClone(ten); near.carwash.washes = 15; const up = run(near, "collectWash", {}, end); assert.equal(up.wash!.rank, 1); assert.equal(up.state.credits, cw.washRanks[1].credits); }
  // The bill: at the limit the power goes off, and a player without enough coins can always pay a part.
  const dark = { ...a, coins: 5000, carwash: { ...a.carwash, meter: cw.CARWASH.meter } }; assert.equal(cw.roomFor(dark.carwash, 1, T), 0); assert.ok(cw.washCalls(dark, T)); refuses("wash_power", () => run(dark, "startWash", { ids: [ids[0]], crew: 1 }, T)); const paid = run(dark, "payWashBill", { meter: dark.carwash.meter }, T); assert.deepEqual([paid.state.carwash.meter, 5000 - paid.state.coins], [0, cw.billOf(dark.carwash).all]); assert.equal(run(paid.state, "payWashBill", { meter: dark.carwash.meter }, T).state.coins, paid.state.coins, "a double click pays once");
  const poor = run({ ...dark, coins: 100 }, "payWashBill", { meter: dark.carwash.meter }, T).state; assert.ok(poor.coins >= 0 && poor.coins < 10 && poor.carwash.meter < cw.CARWASH.meter && !cw.powerOff(poor.carwash)); refuses("coins", () => run({ ...dark, coins: 0 }, "payWashBill", { meter: dark.carwash.meter }, T));
  // Saves.
  const old = structuredClone(g) as Partial<State>; delete old.carwash; assert.ok(cw.isCarWash(upgradeSave(old as State, T).carwash)); const k0 = ten.carwash.cars[0]; for (const bad of [{ cars: null }, { meter: -1 }, { served: ["x"] }, { cars: [k0, k0] }, { cars: [{ ...k0, bay: 11 }] }, { cars: [{ ...k0, price: 99999 }] }, { cars: [{ ...k0, model: "moon" }] }, { cars: [{ ...k0, end: k0.end + 1e9 }] }]) assert.equal(cw.isCarWash({ ...ten.carwash, ...bad }), false);
});

test("the bus terminal: ninety coaches, lines both ways, one or twenty at once, and all of them come in once", () => {
  const M = 60_000, of = (c: bu.BusClass) => bu.busKinds.filter((k) => k.type === c), land = ld.landOf("bus"); assert.ok(land.ms >= 12 * 3_600_000 && land.level === bu.BUS.level);
  assert.deepEqual(bu.busClasses.map((c) => of(c.id).length), [24, 6, 30, 15, 15]); assert.equal(new Set(bu.busKinds.map((k) => k.id)).size, 90); assert.equal(new Set(bu.busKinds.map((k) => k.name)).size, 90); assert.deepEqual(bu.fleets.map((f) => bu.busKinds.filter((k) => k.fuel === f.id).length), [50, 40]); assert.ok(bu.busKinds.every((k) => busModels.electric.includes(k.frame) === (k.fuel === "ev")), "the drawing knows which ones are electric");
  // Every body has a shape and a picture, and the shape is that of its class: three axles and two floors where they belong.
  for (const k of bu.busKinds) { const b = busModels.bodies[k.body]; assert.ok(b && busSheet.cars.ids.includes(k.body), k.id); assert.equal(b.axles, k.axles, k.id); assert.equal(b.glass === "deck", k.type === "sdd", k.id); assert.ok(k.price > 0 && k.pay > 0 && k.says[0] && k.says[1]); } const tall = (c: bu.BusClass) => of(c).map((k) => busModels.bodies[k.body].high); assert.ok(Math.min(...tall("sdd")) > Math.max(...tall("uhd")) && Math.min(...tall("uhd")) > Math.max(...tall("shd")) && Math.min(...tall("shd")) > Math.max(...tall("mhd")));
  assert.equal(busModels.bodies.jb5shd.glass, "single"); assert.equal(busModels.bodies.jb5shddg.glass, "double"); assert.deepEqual(bu.skins.map((k) => k.id), Object.keys(busModels.liveries)); for (const k of bu.skins) for (const ev of ["", "-ev"]) assert.ok(readFileSync(new URL(`../../public/bus/${k.id}${ev}.webp`, import.meta.url)).length > 1000);
  assert.ok(new Set(telolets.map((x) => JSON.stringify(x.notes))).size === telolets.length && telolets.every((x, i) => x.notes.length >= 6 && teloletLength(i) > 1 && teloletLength(i) < 4), "tunes of many notes");
  // The first one is an ordinary coach in Jakarta. Its first line is open, the others wait.
  const g = game({ level: 10, coins: 0, credits: 0 }), go = (s: State, buses: number[], line: bu.LineId = "bandung", now = T) => run(s, "departBuses", { line, buses }, now).state; assert.equal(bu.busModel(g.bus.buses[0].kind).type, "mhd"); assert.ok(bu.busCalls(g, T)); refuses("land", () => go({ ...g, land: [] }, [1])); refuses("level", () => go({ ...g, level: 6 }, [1])); refuses("bus_line", () => go(g, [1], "cirebon")); refuses("gone", () => go(g, [3])); refuses("gone", () => go(g, [])); refuses("gone", () => go(g, [1, 1])); refuses("gone", () => go(g, [1], "medan" as bu.LineId));
  const [o] = bu.busPlan(g.bus, "bandung", [1], T), a = go(g, [1]), trip = a.bus.buses[0].trip!; assert.deepEqual([trip.from, trip.to, trip.riders, trip.fare, trip.cost, trip.end], ["jakarta", "bandung", o.riders, o.fare, o.cost, T + o.min * M], "what the button says is what happens"); assert.ok(o.profit > 0 && o.riders <= o.seats); refuses("busy", () => go(a, [1])); assert.equal(run(a, "collectBuses", {}, trip.end - 1).reward, undefined);
  const b = run(a, "collectBuses", {}, trip.end), gain = bu.busProfit(trip); assert.equal(b.state.coins, gain); assert.equal(b.state.bus.buses[0].at, "bandung"); assert.deepEqual([b.state.bus.trips, b.state.bus.riders, b.state.bus.profit], [1, trip.riders, gain]); assert.equal(run(b.state, "collectBuses", {}, trip.end).state.coins, gain, "paid once"); const home = go(b.state, [1], "bandung", trip.end); assert.deepEqual([home.bus.buses[0].trip!.from, home.bus.buses[0].trip!.to], ["bandung", "jakarta"]);
  refuses("bus_place", () => go({ ...b.state, bus: { ...b.state.bus, trips: 10 } }, [1], "cirebon"));
  // Nobody ever drives at a loss: any coach, any line, any kind of day, with nineteen of yours in front.
  for (const k of bu.busKinds) for (const l of bu.lines) { const full = { ...g.bus, trips: 0, buses: Array.from({ length: 20 }, (_, i) => ({ id: i + 1, kind: k.id, skin: k.skin, at: "jakarta" as const })) }, plan = bu.busPlan(full, l.id, full.buses.map((x) => x.id), Date.parse("2027-01-12T05:00:00Z")); assert.ok(plan.every((x) => x.profit > 0 && x.riders >= 1 && x.riders <= x.seats), `${k.id} to ${l.id}`); }
  // Buying, trading up and painting.
  const x = bu.newBusPrice(1, "jb5sdd-b11r"), buy = { to: 3, kind: "jb5sdd-b11r" }; refuses("coins", () => run({ ...g, coins: x - 1 }, "buyBus", buy, T)); refuses("gone", () => run({ ...g, coins: 1e6 }, "buyBus", { ...buy, to: 4 }, T)); refuses("gone", () => run({ ...g, coins: 1e6 }, "buyBus", { to: 3, kind: "jb5sdd-ak240" }, T)); const two = run({ ...g, coins: x }, "buyBus", buy, T).state; assert.equal(two.coins, 0); assert.equal(run({ ...two, coins: x }, "buyBus", buy, T).state.coins, x, "a second click buys nothing"); assert.equal(run({ ...g, credits: tk.inGems(x) }, "buyBus", { ...buy, gems: true }, T).state.credits, 0);
  const d = bu.busTrade(bu.FIRST, "dcxl-b11r"), up = run({ ...two, coins: d }, "upgradeBus", { bus: 1, from: bu.FIRST, to: "dcxl-b11r" }, T).state; assert.deepEqual([up.coins, up.bus.buses[0].kind], [0, "dcxl-b11r"]); refuses("gone", () => run({ ...up, coins: 1e6 }, "upgradeBus", { bus: 1, from: "dcxl-b11r", to: bu.FIRST }, T)); refuses("busy", () => run({ ...a, coins: 1e6 }, "upgradeBus", { bus: 1, from: bu.FIRST, to: "dcxl-b11r" }, T));
  assert.equal(run(up, "paintBus", { bus: 1, skin: "elang" }, T).state.bus.buses[0].skin, "elang"); refuses("gone", () => run(up, "paintBus", { bus: 1, skin: "pink" as bu.SkinId }, T)); refuses("busy", () => run(a, "paintBus", { bus: 1, skin: "elang" }, T));
  // The gallery keeps what was yours. On the road a coach leaves the hall, and it is back once it has arrived.
  assert.deepEqual([...wk.knownWorks(up, T)].filter((w) => w.startsWith("bus")).sort(), ["bus-dcxl-b11r", "bus-jb5sdd-b11r", `bus-${bu.FIRST}`, `bus-${bu.FIRST_EV}`]); const off = go(up, [3]), mine = (now: number) => wk.fleetOf(off, now).filter((w) => w.work.type === "bus"), end = off.bus.buses[2].trip!.end; assert.deepEqual(mine(T).map((w) => [w.n, wk.whereIs(w, T), wk.inHall(w, T), w.full]), [[1, "home", true, 1], [2, "home", true, 1], [3, "out", false, 1 - 150 / 1200]]); assert.ok(mine(end).every((w) => wk.inHall(w, end)));
  // Three and three from both ends, then all twenty at once.
  let s = { ...g, coins: 1e8 } as State; for (let i = 3; i <= 21; i++) s = run(s, "buyBus", { to: i, kind: "jb5shd-k360" }, T).state; refuses("gone", () => run(s, "buyBus", { to: 22, kind: "jb5shd-k360" }, T)); s = { ...s, bus: { ...s.bus, buses: s.bus.buses.filter((c) => c.id !== 2).map((c, i) => ({ ...c, id: i + 1 })) } }; s = { ...s, bus: { ...s.bus, trips: 15, buses: s.bus.buses.map((c) => (c.id > 10 ? { ...c, at: "bandung" as const } : c)) } }; const three = go(s, [1, 2, 3, 11, 12, 13]); assert.deepEqual(three.bus.buses.filter((c) => c.trip).map((c) => c.trip!.to), ["bandung", "bandung", "bandung", "jakarta", "jakarta", "jakarta"]); const all = go(three, s.bus.buses.map((c) => c.id).filter((id) => ![1, 2, 3, 11, 12, 13].includes(id))); assert.ok(all.bus.buses.every((c) => c.trip)); assert.equal(all.counts.bus_trip, 20);
  const last = Math.max(...all.bus.buses.map((c) => c.trip!.end)), sum = all.bus.buses.reduce((n, c) => n + bu.busProfit(c.trip!), 0), done = run(all, "collectBuses", {}, last); assert.equal(done.bus!.trips.length, 20); assert.equal(done.bus!.rank, 1); assert.equal(done.state.coins, all.coins + sum + bu.busRanks[1].coins); assert.equal(done.state.bus.trips, 35); assert.ok(go(done.state, [11], "cirebon", last));
  // Saves.
  const old = structuredClone(g) as Partial<State>; delete old.bus; assert.ok(bu.isBuses(upgradeSave(old as State, T).bus)); for (const bad of [{ buses: [] }, { trips: -1 }, { had: [] }, { buses: [{ ...g.bus.buses[0], kind: "bajaj" }] }, { buses: [{ ...g.bus.buses[0], skin: "pink" }] }, { buses: [{ ...g.bus.buses[0], at: "medan" }] }, { buses: [{ ...a.bus.buses[0], trip: { ...trip, to: "jakarta" } }] }, { buses: [{ ...a.bus.buses[0], trip: { ...trip, fare: 9999 } }] }]) assert.equal(bu.isBuses({ ...g.bus, ...bad }), false);
});

test("electric coaches: a fleet of their own, that runs empty, is cheaper to fill and to run, and dearer to buy", () => {
  const g = game({ level: 10, coins: 0, credits: 0 }), D = 40_000_000, ev = bu.busKinds.filter((k) => k.fuel === "ev"), petrol = bu.busKinds.filter((k) => k.fuel === "bensin"), go = (s: State, buses: number[], line: bu.LineId, now = T) => run(s, "departBuses", { line, buses }, now).state;
  // The start: one ordinary coach in each fleet, both with one floor on two axles.
  assert.deepEqual(g.bus.buses.map((x) => x.kind), [bu.FIRST, bu.FIRST_EV]); const one = bu.busModel(bu.FIRST_EV); assert.deepEqual([one.fuel, one.type, one.axles], ["ev", "mhd", 2]);
  // Another price, never the same as a gasoline one on that body. The same road costs less to fill and less to run.
  for (const k of ev) { const sisters = petrol.filter((x) => x.body === k.body); assert.ok(sisters.length && sisters.every((x) => x.price !== k.price), k.id); for (const x of sisters) { assert.ok(bu.energyCost(k.id, 500) < bu.energyCost(x.id, 500)); for (const l of bu.lines) assert.ok(bu.busCost(l, k.axles, "ev") < bu.busCost(l, x.axles, "bensin")); } }
  // The longest line fits in a full tank and in a full battery, and no trip loses money, also after the fill.
  for (const f of bu.fleets) assert.ok(bu.BUS.range[f.id] >= Math.max(...bu.lines.map((l) => l.km)));
  for (const k of bu.busKinds) for (const l of bu.lines) { const full = { ...g.bus, buses: Array.from({ length: 20 }, (_, i) => ({ id: i + 1, kind: k.id, skin: k.skin, at: "jakarta" as const })) }; assert.ok(bu.busPlan(full, l.id, full.buses.map((x) => x.id), Date.parse("2027-01-12T05:00:00Z")).every((o) => o.profit > o.energy), `${k.id} to ${l.id}`); }
  // Both run empty after enough trips, and leave again after a fill.
  for (const [id, trips] of [[1, 8], [2, 6]]) { let s = g; for (let i = 0; i < trips; i++) { s = go(s, [id], "bandung", T + i * D); s = run(s, "collectBuses", {}, T + (i + 0.5) * D).state; } const x = s.bus.buses[id - 1], at = T + trips * D; assert.equal(bu.busLeft(x), 0); refuses("bus_empty", () => go(s, [id], "bandung", at)); const price = bu.fillPrice([x]); assert.equal(price, bu.energyCost(x.kind, trips * 150)); refuses("coins", () => run({ ...s, coins: price - 1 }, "fillBuses", { buses: [id] }, at)); const full = run({ ...s, coins: price }, "fillBuses", { buses: [id] }, at).state; assert.deepEqual([full.coins, bu.busShare(full.bus.buses[id - 1])], [0, 1]); assert.equal(run({ ...full, coins: 9 }, "fillBuses", { buses: [id] }, at).state.coins, 9, "full costs nothing"); assert.ok(go(full, [id], "bandung", at).bus.buses[id - 1].trip); }
  const out = go(g, [2], "bandung"); refuses("busy", () => run({ ...out, coins: 9e5 }, "fillBuses", { buses: [2] }, T)); refuses("gone", () => run(g, "fillBuses", { buses: [] }, T)); refuses("land", () => run({ ...g, land: [] }, "fillBuses", { buses: [1] }, T));
  // Twenty of each, all forty on the road, and every fleet comes in on its own.
  let s = { ...g, coins: 1e8 } as State; for (let i = 3; i <= 40; i++) s = run(s, "buyBus", { to: i, kind: i % 2 ? "jb5shd-k360" : "jb5shd-bzr" }, T).state; assert.deepEqual(bu.fleets.map((f) => bu.fleet(s.bus, f.id).length), [20, 20]); for (const kind of ["jb5shd-k360", "jb5shd-bzr"]) refuses("gone", () => run(s, "buyBus", { to: 41, kind }, T)); const next = g.coins; assert.equal(next, 0); assert.equal(run({ ...g, coins: bu.newBusPrice(1, "jb5shd-bzr") }, "buyBus", { to: 3, kind: "jb5shd-bzr" }, T).state.coins, 0, "the second electric one takes the second place");
  const alone = bu.busPlan(s.bus, "bandung", [2, 4, 6], T), ids = (f: ak.Fuel) => bu.fleet(s.bus, f).map((x) => x.id), half = go(s, ids("bensin"), "bandung"); assert.deepEqual(bu.busPlan({ ...half.bus, n: s.bus.n }, "bandung", [2, 4, 6], T), alone, "one fleet takes no riders from the other"); const all = go(half, ids("ev"), "bandung"), end = Math.max(...all.bus.buses.map((x) => x.trip!.end)); assert.ok(all.bus.buses.every((x) => x.trip)); assert.deepEqual(readBackup(makeBackup(all, T), T)?.state?.bus, all.bus); const some = run(all, "collectBuses", { fuel: "ev" }, end); assert.equal(some.bus!.trips.length, 20); assert.deepEqual([bu.fleet(some.state.bus, "ev").some((x) => x.trip), bu.fleet(some.state.bus, "bensin").every((x) => x.trip)], [false, true]);
  // Trading up stays inside a fleet.
  refuses("gone", () => run(s, "upgradeBus", { bus: 1, from: bu.FIRST, to: "jb5sdd-bzr6" }, T)); assert.equal(run(s, "upgradeBus", { bus: 2, from: bu.FIRST_EV, to: "jb5sdd-bzr6" }, T).state.bus.buses[1].kind, "jb5sdd-bzr6");
  // A save of 2.09: models that are gone become a sister that is worth as much, the trip goes on, and the electric one arrives once.
  const old = structuredClone(g); old.bus = { ...old.bus, buses: [{ ...old.bus.buses[0], kind: "jb5sdd-rf2542" }, { id: 2, kind: "jb5shd-oh1626", skin: "mega", at: "bandung", trip: { from: "bandung", to: "jakarta", start: T, end: T + 30 * 60_000, riders: 30, fare: 18, cost: 150, tip: 0, story: 0, kind: "work" } }], had: [bu.FIRST, "jb5sdd-rf2542", "jb5shd-oh1626", "dcxl-rs1836", "dcxl-k360"] }; const now = upgradeSave(old, T).bus; assert.ok(bu.isBuses(now)); assert.deepEqual(now.buses.map((x) => x.kind), ["jb5sdd-rsd2445", "jb5shd-rs1836", bu.FIRST_EV]); assert.deepEqual(now.had, [bu.FIRST, "jb5sdd-rsd2445", "jb5shd-rs1836", "dcxl-b11r", bu.FIRST_EV]); assert.equal(upgradeSave({ ...g, bus: structuredClone(now) }, T).bus.buses.length, 3);
  for (const x of [{ ...g.bus.buses[0], used: 1201 }, { ...g.bus.buses[0], used: -1 }, { ...g.bus.buses[0], kind: bu.FIRST_EV, used: 901 }]) assert.equal(bu.isBuses({ ...g.bus, buses: [x] }), false);
});

test("the business garage: every vehicle of a business is yours, also while it is rented out", () => {
  assert.equal(wk.works.length, 127); assert.equal(new Set(wk.works.map((w) => w.id)).size, 127); assert.deepEqual(wk.workTypes.map((t) => wk.works.filter((w) => w.type === t.id).length), [2, 6, 7, 19, 90, 3]); for (const w of wk.works) assert.ok(w.name[0] && w.name[1] && w.says[0] && w.says[1] && w.pay > 0, w.id);
  const base = game({ level: 20 }), bare = { ...base, land: [] as State["land"], fleet: { ...base.fleet, cars: [{ id: 1, kind: "l300" as const, body: "bed" as const }] } }, plots = (at: number, ...ids: ld.LandId[]) => ids.map((id) => ({ ...base.land[0], id, ready: at })) as State["land"];
  assert.deepEqual(wk.fleetOf(bare, T), [], "no land, no vehicles, not even the free truck"); assert.deepEqual(wk.fleetOf({ ...bare, land: plots(T + 5, "truck") }, T), [], "nor while it is being built"); assert.equal(wk.fleetOf({ ...bare, land: plots(T + 5, "truck") }, T + 5).length, 1); assert.equal(wk.knownWorks(bare, T).size, 0);
  const job = { job: "veg", start: T, end: T + 1000, pay: 1, cost: 0, tip: 0, story: 0 }, all = { ...bare, land: plots(0, "taxi", "travel", "tow", "hospital", "truck"), travel: { ...base.travel, vans: [{ id: 1, kind: "elf", at: "jakarta" }, { id: 2, kind: "hiace", at: "jakarta" }] }, aid: { ...base.aid, cars: [{ id: 1, kind: "granmax" }] }, tow: { ...base.tow, truck: 2 }, fleet: { ...base.fleet, cars: [{ id: 1, kind: "dyna", body: "goods", job }, { id: 2, kind: "l300", body: "bed" }] } } as unknown as State;
  const list = wk.fleetOf(all, T); assert.deepEqual(list.map((o) => o.work.id), ["travel-elf", "travel-hiace", "ambulance-granmax", "truck-dyna", "truck-l300", "tow-2"]); assert.equal(new Set(list.map((o) => o.key)).size, 6);
  assert.deepEqual([T, T + 999, T + 1000].map((at) => wk.whereIs(list[3], at)), ["out", "out", "back"]); assert.equal(wk.whereIs(list[4], T), "home"); assert.equal(list[3].body, "goods");
  assert.deepEqual([...wk.knownWorks(all, T)].sort(), ["ambulance-apv", "ambulance-granmax", "ambulance-l300", "tow-1", "tow-2", "travel-elf", "travel-hiace", "truck-dyna", "truck-l300", "truck-rangga"].sort(), "what you traded up from was yours too");
});

test("36 electric brands, one dealer each, with 1 to 3 cars a day", () => {
  assert.equal(ev.brands.length, 36); assert.equal(new Set(ev.brands.map((b) => b.id)).size, 36); assert.equal(new Set(ev.evCars.map((c) => c.id)).size, ev.evCars.length); assert.equal(new Set(ev.evCars.map((c) => c.name)).size, ev.evCars.length);
  assert.deepEqual(ev.brands.flatMap((b) => b.models), ev.evCars.map((c) => c.id)); for (const c of ev.evCars) { assert.ok(c.isElectric && cat.carModel(c.id) === c && !cat.allCars.includes(c), c.id); assert.ok(c.price >= 3000 && c.price <= 65_000 && c.level >= 2 && c.level <= 17 && Number.isInteger(c.power), c.name); assert.match(c.paint, /^#[0-9a-f]{6}$/); assert.ok(asks(c.id, 5) > 0 && carFacts[c.id].story[0].length > 20); }
  const cheap = (l: string) => Math.min(...ev.evCars.filter((c) => c.shape === l).map((c) => c.price)); assert.ok(cheap("H") < cheap("S") && cheap("D") < cheap("C"));
  for (const b of ev.brands) { const seen = new Set<string>(); for (let d = 0; d < 120; d++) { const day = dayOf(T + d * 86_400_000), l = ev.evToday(b.id, day); assert.deepEqual(ev.evToday(b.id, day), l); assert.ok(l.length >= 1 && l.length <= 3 && new Set(l).size === l.length && l.every((x) => b.models.includes(x))); l.forEach((x) => seen.add(x)); } assert.equal(seen.size, b.models.length, `${b.name} shows all of its cars`); }
  // Its body follows from its id: a car on its wheels, no longer than the ground tile, and never the same twice.
  const shapes = new Set<string>(); for (const c of ev.evCars) { const n = evNumbers(c.id), body = bodyOf(c.id); shapes.add(JSON.stringify(n)); assert.ok(body.ends[1] - body.ends[0] < 3.3 && body.wheels.length === 2 && body.wheels[0] > body.ends[0] && body.wheels[1] < body.ends[1], c.id); assert.ok(lookOf(c.id), `${c.id} has a face of its own`); assert.ok([...body.top, ...body.cabin.roof].flat().every(Number.isFinite), c.id); } assert.ok(shapes.size > 85, "variants may share a body, models do not"); assert.equal(readFileSync(new URL("../../public/cars/ev.webp", import.meta.url)).subarray(8, 12).toString(), "WEBP");
  const today = ev.evToday("byd", dayOf(T)), m = ev.evModel(today[0])!, rich = { ...game(), level: 20, xp: cat.xpFor(20), coins: m.price + 5 }, ask = { id: "e1", model: m.id }, out = run(rich, "evBuy", ask, T); assert.equal(out.state.coins, 5); assert.ok(out.state.known.includes(m.id) && out.state.cars.some((c) => c.id === "e1" && c.model === m.id)); assert.ok(readBackup(makeBackup(out.state, T), T));
  assert.equal(run({ ...out.state, coins: 1e6 }, "evBuy", ask, T).state.coins, 1e6, "asked twice, paid once");
  refuses("level", () => run({ ...rich, level: 1 }, "evBuy", ask, T)); refuses("coins", () => run({ ...rich, coins: m.price - 1 }, "evBuy", ask, T)); const away = ev.brandOf("byd").models.find((x) => !today.includes(x))!; refuses("dealer", () => run({ ...rich, coins: 1e6 }, "evBuy", { id: "e2", model: away }, T)); refuses("dealer", () => run(rich, "evBuy", { id: "e3", model: "toyota-supra-1994" }, T));
  refuses("ev_livery", () => run(out.state, "fitLivery", { car: "e1", livery: "stripes" }, T));
});

test("electric cars charge at the station for coins or gems, at home on tokens, and for free at their dealer", () => {
  const m = ev.evCars[0], base = game({ coins: 1000, credits: 10 }), spot = base.cars[0]; let s: State = { ...base, power: { ...NEW_POWER, kwh: 60 }, can: 9, cars: [...base.cars, { ...spot, id: "e1", model: m.id, place: null, fuel: 1 }, { ...spot, id: "e2", model: m.id, place: null, fuel: m.tank - 2 }] };
  const charge = (st: State, car: string, from: "spklu" | "home" | "dealer" | "pump" | "can", more = {}, now = T) => run(st, "refuel", { car, from, ...more }, now).state, of = (st: State, car: string) => st.cars.find((c) => c.id === car)!, n = m.tank - 1;
  assert.equal(carStop(s, of(s, "e1"), T), "fuel"); refuses("ev_fuel", () => charge(s, "e1", "pump")); refuses("ev_fuel", () => charge(s, "e1", "can")); const dry = { ...s, cars: s.cars.map((c) => (c.id === spot.id ? { ...c, fuel: 1 } : c)) }; refuses("ev_fuel", () => charge(dry, spot.id, "spklu")); refuses("ev_fuel", () => charge(dry, spot.id, "home"));
  // The station: coins, quick, as much as the coins allow, and paid once.
  const at = charge(s, "e1", "spklu"), ends = T + n * speeds[0].ms; assert.equal(at.coins, 1000 - n * speeds[0].price); assert.equal(at.can, 9); assert.equal(carStop(at, of(at, "e1"), ends - 1), "pump"); assert.equal(carStop(at, of(at, "e1"), ends), null); assert.equal(tank(of(at, "e1")).missing, 0); assert.deepEqual(charge(at, "e1", "spklu"), at, "a double click pays once"); assert.equal(chargingAt(at, "spklu", T).length, 1); assert.equal(chargingAt(at, "spklu", ends).length, 0); assert.equal(at.counts.ev_charged, 1);
  const poor = charge({ ...s, coins: 45 }, "e1", "spklu"); assert.equal(poor.coins, 5); assert.equal(of(poor, "e1").fuel, 3); refuses("coins", () => charge({ ...s, coins: 19 }, "e1", "spklu"));
  // The quicker, the more it costs, for either money. The speed is bought up front, so there is no finishing it with gems.
  speeds.forEach((v, k) => { const c = charge({ ...s, coins: 1e5 }, "e1", "spklu", { speed: v.id }), g = charge(s, "e1", "spklu", { speed: v.id, gems: true }); assert.equal(c.coins, 1e5 - n * v.price); assert.equal(of(c, "e1").shop!.endsAt, T + n * v.ms); assert.deepEqual([g.coins, g.credits, of(g, "e1").shop!.endsAt], [1000, 10 - stationGems(n, v.id), T + n * v.ms]); if (k) assert.ok(v.price > speeds[k - 1].price && v.ms < speeds[k - 1].ms && stationGems(20, v.id) > stationGems(20, speeds[k - 1].id)); });
  refuses("credits", () => charge({ ...s, credits: 0 }, "e1", "spklu", { gems: true })); refuses("shop", () => run(at, "rushCar", { car: "e1" }, T));
  // Its own dealer: free and quick.
  const free = charge({ ...s, coins: 0, credits: 0 }, "e1", "dealer"); assert.deepEqual([free.coins, free.credits, free.power.kwh], [0, 0, 60]); assert.equal(of(free, "e1").shop!.endsAt, T + n * DEALER_CHARGE.ms); assert.ok(DEALER_CHARGE.ms < speeds[0].ms); for (const c of ev.evCars) assert.ok(homeDealer(c.id), c.id); refuses("ev_fuel", () => charge(dry, spot.id, "dealer"));
  // Home: first the charger, for coins or for gems.
  refuses("no_charger", () => charge(s, "e1", "home")); const w = cat.item(WALLBOX), rich = { ...s, coins: w.price, credits: w.either! }, coin = run(rich, "buyItem", { id: "w1", item: WALLBOX }, T).state, gem = run(rich, "buyItem", { id: "w1", item: WALLBOX, gems: true }, T).state;
  assert.deepEqual([coin.coins, coin.credits, plugsIn(coin)], [0, w.either, 1]); assert.deepEqual([gem.coins, gem.credits, plugsIn(gem)], [w.price, 0, 1]); assert.equal(run(gem, "buyItem", { id: "w1", item: WALLBOX, gems: true }, T).state.credits, 0, "asked twice, paid once");
  refuses("coins", () => run({ ...rich, coins: w.price - 1 }, "buyItem", { id: "w", item: WALLBOX }, T)); refuses("credits", () => run({ ...rich, credits: w.either! - 1 }, "buyItem", { id: "w", item: WALLBOX, gems: true }, T)); refuses("gone", () => run({ ...rich, credits: 99, coins: 1e6 }, "buyItem", { id: "w", item: "cone", gems: true }, T));
  assert.ok(w.price / 2 < w.either! * cat.GEMS.coins, "nobody gets rich by selling one that was bought with gems");
  // On the meter, slow, and one car at a time. A charger in storage does nothing, and a second one takes a second car.
  const home = charge(gem, "e1", "home"); assert.equal(home.coins, gem.coins); assert.deepEqual(home.power, { kwh: 60 - n, used: n, last: "" }); assert.equal(of(home, "e1").shop!.endsAt, T + n * HOME.ms); assert.equal(freePlugs(home, T), 0); refuses("plugs", () => charge(home, "e2", "home")); assert.ok(charge(home, "e2", "spklu")); assert.equal(freePlugs(home, T + n * HOME.ms), 1); assert.deepEqual(charge(home, "e1", "home"), home);
  const two = run({ ...home, coins: w.price }, "buyItem", { id: "w2", item: WALLBOX }, T).state; assert.equal(chargingAt(charge(two, "e2", "home"), "home", T).length, 2); refuses("no_charger", () => charge({ ...gem, items: gem.items.map((i) => (i.id === "w1" ? { ...i, place: null } : i)) }, "e1", "home"));
  const quick = run({ ...home, credits: 5 }, "rushCar", { car: "e1" }, T).state; assert.equal(carStop(quick, of(quick, "e1"), T), null); assert.equal(freePlugs(quick, T), 1);
  // The meter: tokens are paid once, an empty one charges nothing, and a low one gives what it has.
  const flat = { ...home, coins: 1000, power: { kwh: 0, used: 5, last: "" }, cars: home.cars.map((c) => (c.id === "e1" ? { ...c, fuel: 1, shop: undefined } : c)) }; refuses("token", () => charge(flat, "e1", "home")); const some = charge({ ...flat, power: { ...flat.power, kwh: 3 } }, "e1", "home"); assert.deepEqual([of(some, "e1").fuel, some.power.kwh, some.power.used], [4, 0, 8]);
  for (const k of tokens) { const b = run(flat, "buyToken", { id: "t1", kwh: k.kwh }, T).state; assert.deepEqual([b.coins, b.power.kwh, b.power.last], [1000 - k.price, k.kwh, "t1"]); assert.equal(run(b, "buyToken", { id: "t1", kwh: k.kwh }, T).state.coins, b.coins, "asked twice, paid once"); refuses("coins", () => run({ ...flat, coins: k.price - 1 }, "buyToken", { id: "t", kwh: k.kwh }, T)); assert.ok(k.price / k.kwh < speeds[0].price, "cheaper than the station"); }
  refuses("gone", () => run(flat, "buyToken", { id: "t", kwh: 7 }, T)); assert.match(tokenDigits("t1"), /^(\d{4} ){4}\d{4}$/); assert.equal(tokenDigits("t1"), tokenDigits("t1")); assert.notEqual(tokenDigits("t1"), tokenDigits("t2")); assert.equal(newGame("tester", id).power.kwh, 20);
  // The save: a car that charges can be kept, one from before v2.04 too, and nonsense is refused.
  for (const st of [home, at, free]) assert.ok(readBackup(makeBackup(st, T), T)); const old = JSON.parse(makeBackup(at, T)); delete old.save.cars[1].shop.at; delete old.save.power; assert.ok(readBackup(JSON.stringify(old), T)); old.save.cars[1].shop.at = "moon"; assert.equal(readBackup(JSON.stringify(old), T), null); assert.ok(!forLoft(WALLBOX) && !forLoft("charger"));
});

test("electric cars have a battery and coolant to look at, not oil and plugs", () => {
  const day = 86_400_000, late = T + cat.WEAR.days * day, g = game({ coins: 5000 }), ev1 = { ...g.cars[0], id: "e1", model: ev.evCars[0].id, place: null }, s = upgradeSave({ ...g, level: 14, cars: [...g.cars, ev1] }, T), of = (st: State) => st.cars.find((c) => c.id === "e1")!;
  const names = (c: { model: string }) => careFor(c).map((k) => k.name[0]); assert.deepEqual(names(ev1), ["Cek baterai", "Cek pendingin", "Kampas rem", "Saringan kabin", "Rotasi ban", "Software BMS", "Motor dan port cas"]); assert.deepEqual(names(s.cars[0]), cat.care.map((k) => k.name[0])); assert.equal(cat.care[0].name[0], "Oli mesin");
  // Only the words differ: ids, prices, times and races stay, so old saves keep what they know.
  assert.deepEqual(careFor(ev1).map(({ name: _, ...k }) => k), cat.care.map(({ name: _, ...k }) => k)); assert.deepEqual(careDue(of(s), late).map((x) => x.k.name[1]), ["Battery check", "Coolant check", "Brake pads", "Cabin filter", "Tire rotation", "BMS software", "Motor and charging port"]);
  const done = run(s, "service", { car: "e1", parts: ["oil", "plugs"] }, late).state; assert.equal(done.coins, 5000 - 200); assert.deepEqual(careDue(of(done), late).map((x) => x.k.id), ["brakes", "filter", "align", "aki", "gear"]);
  // A hard race says which parts wore.
  const slow = { launch: 9000, shifts: [9001, 9002, 9003] }, boss = cat.evRivals.toSorted((a, b) => cat.powerAt(b.car, b.engine) - cat.powerAt(a.car, a.engine)).find((r) => r.level <= 14)!, weak = ev.evCars.toSorted((a, b) => a.power - b.power)[0].id, st = { ...s, cars: s.cars.map((c) => (c.id === "e1" ? { ...c, model: weak } : c)) };
  const out = run(run(st, "openRace", { id: "r", car: "e1", rival: boss.id, practice: false, seed: 7 }, T).state, "finishRace", { id: "r", inputs: slow }, T); assert.deepEqual(out.strain, { hard: true, tight: false, electric: true });
});
test("electric cars race apart from the others, in every kind of race", () => {
  const strong = "nissan-skyline-r34", mustang = ev.evCars.find((c) => c.power > 520)!.id, own = (id: string, model: string) => ({ id, model, paint: "#2456a8", place: null, care: structuredClone(game().cars[0].care) });
  const g = game({ level: 40, xp: cat.xpFor(40), coins: 100_000, cars: [...["g1", "g2", "g3"].map((id) => own(id, strong)), ...["e1", "e2", "e3"].map((id) => own(id, mustang))], story: { seed: 77, done: { easy: 0, medium: 0, hard: 0 } }, dare: { seed: 9, n: 0, at: T - 1, day: "", done: 0 } });
  const bad = (f: (s: State) => unknown) => refuses("kind", () => f(g)), P = (id: string) => carPower(g.cars.find((c) => c.id === id)!), W = weekOf(T), isE = (m: string) => ev.isEv(m), pal = du.friendsNow(g)[0].id;
  const race = (rival: string, car: string, practice = false) => run(g, "openRace", { id: "r", car, rival, practice, seed: 7 }, T).state;
  // Every pair is the same race for the two kinds: the first for a car with a tank, the second for one with a battery.
  const pairs = [["sari", "ev-sari"], ["dodi", "ev-dodi"], ["story:easy:0", "ev-story:easy:0"], ...[false, true].map((x) => du.duelId(pal, 0, "real", P(x ? "e1" : "g1"), x)).reduce<string[][]>((l, x, i) => (i ? [[l[0][0], x]] : [[x]]), []), [dareId(0, "medium", P("g1")), dareId(0, "medium", P("e1"), true)]];
  for (const [a, b] of pairs) {
    assert.ok(!cat.isEvRace(a) && cat.isEvRace(b)); bad(() => race(a, "e1")); bad(() => race(b, "g1")); const x = racerOf(g, race(a, "g1").race!.rival), y = racerOf(g, race(b, "e1").race!.rival);
    assert.ok(!isE(x.car) && isE(y.car), `${a}: ${x.car}, ${y.car}`); assert.deepEqual([x.name, x.skill], [y.name, y.skill]); assert.equal(y.id, b);
  }
  bad(() => race("sari", "e1", true)); assert.ok(race("ev-sari", "e1", true).race!.practice);
  const l = ch("master"), e = ch("ev-pro"); function ch(id: string) { return champId(id, runNow(g, id, T)); } bad(() => race(l, "e1")); bad(() => race(e, "g1")); race(l, "g1"); race(e, "e1");
  for (const [a, b, go] of [["d500", "ev-d500", "strip"], ["mall", "ev-mall", "drift"], ["square", "ev-square", "oval"]] as const) {
    const start = (id: string, car: string) => (go === "strip" ? run(g, "startStrip", { id: "x", strip: id, car, seed: 5 }, T) : go === "drift" ? run(g, "startDrift", { id: "x", track: id, car, seed: 5 }, T) : run(g, "startOval", { id: "x", oval: id, car, seed: 5 }, T)).state;
    bad(() => start(a, "e1")); bad(() => start(b, "g1")); const foes = (s: State) => (go === "strip" ? [sr.foeOf(s.strip.open!).car] : go === "drift" ? df.fieldOf(s.drift.open!).map((f) => f.car) : ov.fieldOf(s.oval.open!).map((f) => f.car));
    assert.ok(foes(start(a, "g1")).every((m) => !isE(m)) && foes(start(b, "e1")).every(isE), a); assert.equal(readBackup(makeBackup(start(b, "e1"), T), T)?.state.cars.length, 6);
  }
  const pot = (table: string, car: string) => run(g, "openPot", { id: "p", table, car, seed: 7 }, T).state; bad(() => pot("tea", "e1")); bad(() => pot("ev-tea", "g1")); assert.ok(!isE(racerOf(g, pot("tea", "g1").race!.rival).car) && isE(racerOf(g, pot("ev-tea", "e1").race!.rival).car));
  const team = (c: string, cars: string[]) => run(g, "startPrix", { id: "x", cup: c, cars, seed: 5 }, T).state; bad(() => team("village", ["g1", "e1"])); bad(() => team("ev-village", ["g1", "e1"])); team("village", ["g1", "g2"]); team("ev-village", ["e1", "e2"]);
  for (const c of cups) for (let s = 0; s < 3; s++) { assert.ok(rivalAt(c.id, W, s).cars.every((x) => !isE(x.model))); assert.ok(rivalAt(`ev-${c.id}`, W, s).cars.every((x) => isE(x.model))); const k = cup(`ev-${c.id}`), r = rivalAt(k.id, W, s); assert.ok(Math.abs(r.strength / k.cars / k.power - 1) < 0.16, `${k.id} ${s} ${r.strength / k.cars}`); }
  for (const x of leagues) { const s = champSeason(`ev-${x.id}`, W), { max } = champRace(champId(`ev-${x.id}`, { week: W, rounds: [] }))!.league; assert.ok(s.drivers.every((d) => isE(d.car) && d.power <= max)); assert.ok(ev.evCars.some((c) => c.power <= max)); assert.ok(champSeason(x.id, W).drivers.every((d) => !isE(d.car))); }
  // Who bets an electric car wants one in return, and the winner gets it.
  for (let w = W; w < W + 6; w++) { assert.ok(bettorsIn(w).every((b) => !isE(b.car)) && bettorsIn(w, true).every((b) => isE(b.car))); assert.deepEqual(bettorsIn(w, true).map((b) => b.name), bettorsIn(w).map((b) => b.name)); }
  const [cheap] = bettorsIn(W, true); refuses("kind", () => run(g, "openBet", { id: "b", car: "g1", rival: cheap.id, seed: 7 }, T)); const won = run(run(g, "openBet", { id: "b", car: "e1", rival: cheap.id, seed: 7 }, T).state, "finishRace", { id: "b", inputs: perfectRun(7, P("e1")) }, T);
  assert.equal(won.bet!.won, true); assert.equal(won.bet!.car.model, cheap.car); assert.equal(won.state.bet.done[cheap.id], "won"); assert.equal(won.state.bet.done[cheap.id.slice(3)], undefined);
});
test("electric races keep a ladder of their own, and the adventure and the story go on with either car", () => {
  const mod = ev.evCars.find((c) => c.power > 520)!.id, care = structuredClone(game().cars[0].care), g = game({ level: 40, xp: cat.xpFor(40), coins: 0, credits: 0, story: { seed: 77, done: { easy: 0, medium: 0, hard: 0 } }, cars: [{ id: "g", model: "nissan-skyline-r34", paint: "#2456a8", place: null, care }, { id: "e", model: mod, paint: "#2456a8", place: null, care }] }), P = (id: string) => carPower(g.cars.find((c) => c.id === id)!);
  const win = (s: State, car: string, rival: string) => run(run(s, "openRace", { id: `${rival}${car}`, car, rival, practice: false, seed: 7 }, T).state, "finishRace", { id: `${rival}${car}`, inputs: perfectRun(7, P(car)) }, T);
  let s = win(g, "e", "ev-dodi").state; assert.deepEqual(s.street, { "ev-coffee": 1 }); assert.equal(s.coins, 150); refuses("not_ready", () => run(s, "openRace", { id: "x", car: "g", rival: "rina", practice: false, seed: 7 }, T)); s = win(s, "g", "dodi").state; assert.deepEqual(s.street, { "ev-coffee": 1, coffee: 1 }); assert.equal(s.coins, 300);
  assert.equal(win(s, "e", "ev-story:easy:0").state.story.done.easy, 1); assert.equal(win(s, "g", "story:easy:0").state.story.done.easy, 1);
  // The trophies count one kind of car at a time, so nobody gets them for half of each.
  const rows = (list: readonly { id: string }[], n: number) => Object.fromEntries(list.map((x) => [x.id, n])), king = titles.find((x) => x.id === "dragking")!; assert.equal(king.of({ ...g, strip: { ...sr.NO_STRIPS, won: { ...rows(sr.strips, 2), ...rows(sr.evStrips, 2) } } }), sr.strips.length * 2); assert.equal(king.of({ ...g, strip: { ...sr.NO_STRIPS, won: rows(sr.evStrips, 3) } }), king.target);
  const season = seasonOf(T), stop = trailOf(season).steps[9][0].boss!, at = { ...g, trail: { season, picks: Array(9).fill(0) } }; for (const [car, id] of [["g", stop], ["e", `ev-${stop}`]]) { const x = win(at, car, id); assert.equal(trailNow(x.state, T).at, 10, id); } refuses("kind", () => win(at, "e", stop));
  // Nobody is out of reach: everybody on the town map can be beaten by a clean run with a car as strong as theirs.
  for (const r of [...cat.evRivals, ...cat.evBosses, ...cat.evSpots.flatMap((x) => x.racers)]) { const power = cat.rivalPower(r); assert.ok(ev.isEv(r.car) && judge(7, power, { power, skill: r.skill }, perfectRun(7, power)).won, r.id); }
  for (const x of cat.evSpots) assert.equal(new Set(x.racers.map((r) => r.car)).size, 3, x.id);
});

test("the town is one tidy plan: a block for every place, every lot and every dealer", () => {
  assert.equal(city.LOTS, ld.SPOTS); assert.equal(city.evBlocks.length, ev.brands.length); assert.equal(city.driverBlocks.length, nc.drivers.length); assert.equal(city.teamBlocks.length, fo.f1Drivers.length); assert.equal(city.F1_BAYS.length, fo.f1Gallery.length); const all = [...city.blocks, ...city.evBlocks, ...city.driverBlocks, ...city.teamBlocks, city.myF1Block!]; for (const b of [...city.teamBlocks, city.myF1Block!]) assert.ok(Math.max(Math.abs(b.x - city.f1Arena.x), Math.abs(b.y - city.f1Arena.y)) > city.f1Arena.half + city.BLOCK / 2, "a street around the formula arena"); for (const b of city.driverBlocks) assert.ok(Math.max(Math.abs(b.x - city.arena.x), Math.abs(b.y - city.arena.y)) > city.arena.half, "a street around the arena");
  assert.equal(new Set(all.map((b) => `${b.x},${b.y}`)).size, all.length, "no two on one block"); assert.equal(new Set(city.blocks.map((b) => b.id)).size, city.blocks.length);
  for (const a of all) for (const b of all) if (a !== b) assert.ok(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) >= city.PITCH - 1e-9, "a street in between");
  const { VIEW: V, PICTURE: P } = city; for (const b of all) { const x = (b.x - b.y) * 32, y = (b.x + b.y) * 16; assert.ok(x > V.x + 180 && x < V.x + V.w - 180 && y > V.y + 90 && y < V.y + V.h - 90, "whole on the map"); } assert.ok(P.x < V.x && P.y < V.y && P.x + P.w > V.x + V.w && P.y + P.h > V.y + V.h);
});
/** One petrol and one electric car, with everything open. */
const pair = (more: Partial<State> = {}) => { const g = game({ level: 30, coins: 100000, credits: 500, ...more }), ev1 = ev.evCars.find((c) => c.price > 8000)!; g.cars[0].id = "g1"; g.cars.push({ id: "e1", model: ev1.id, paint: "#ffffff", place: null, care: structuredClone(g.cars[0].care) }); return g; };
test("tires: electric cars take EV tires, petrol cars petrol tires, and nobody races on the wrong ones", () => {
  const s = pair(), gas = cat.shelf("tires").filter((p) => !p.ev), el = cat.evTires, fit = (st: State, car: string, part: string) => run(st, "fitPart", { car, slot: "tires", part }, T).state; assert.equal(gas.length, 6); assert.ok(el.length >= 5);
  for (const p of gas) { assert.equal(fit(s, "g1", p.id).cars[0].fit!.tires, p.id); refuses("gas_tires", () => fit(s, "e1", p.id)); }
  for (const p of el) { const st = fit(s, "e1", p.id); assert.equal(st.cars[1].fit!.tires, p.id); assert.equal(st.coins, s.coins - p.price); assert.ok(readBackup(makeBackup(st, T), T)); refuses("ev_tires", () => fit(s, "g1", p.id)); assert.ok(p.ev!.saves > 0 && p.ev!.saves < 100 && p.ev!.note.every(Boolean)); }
  assert.ok(cat.parts.filter((p) => p.slot !== "tires").every((p) => cat.suits(s.cars[0].model, p) && cat.suits(s.cars[1].model, p)), "other parts fit both");
  for (const r of [...cat.evRivals, ...cat.evBosses, ...cat.evBettors, ...cat.evSpots.flatMap((x) => x.racers)]) if (r.fit?.tires) assert.ok(cat.suits(r.car, cat.part(r.fit.tires)), r.id);
  const bad = structuredClone(s); bad.cars[0].fit = { tires: "evlong" }; assert.equal(readBackup(makeBackup(bad, T), T)?.state.cars[0].fit?.tires, undefined, "an old mistake is put right");
});
test("tires: low rolling resistance saves the battery, and grip saves the brakes", () => {
  const use = (tires?: string) => { let s = pair(); s.cars[1].place = null; if (tires) s = run(s, "fitPart", { car: "e1", slot: "tires", part: tires }, T).state; let used = 0; for (let i = 0; i < 25; i++) { s.cars[1].fuel = 60; s = run(s, "openRace", { id: `r${i}`, car: "e1", rival: "ev-sari", practice: false, seed: i }, T).state; used += 60 - s.cars[1].fuel!; s.race = null; } return used; };
  const plain = use(); assert.equal(plain, 25 * cat.FUEL.perRace); for (const p of cat.evTires) assert.equal(use(p.id), Math.ceil(plain * (1 - p.ev!.saves / 100)), p.id);
  const brakes = (tires?: string) => careOf({ model: ev.evCars[0].id, care: { brakes: { at: T, races: 12 } }, ...(tires && { fit: { tires } }) }, T).find((x) => x.k.id === "brakes")!; assert.ok(brakes().due); assert.ok(!brakes("evgrip").due); assert.equal(brakes("evgrip").races, 6);
});
test("an electric car from before version 2.12 gives its petrol tires back for the full price", () => {
  const s = pair({ coins: 0, card: "abcd-1234-efgh" }); s.cars[1].parts = ["lip", "mud", "slick"]; s.cars[1].fit = { body: "lip", tires: "slick" }; s.cars[0].parts = ["mud"]; s.cars[0].fit = { tires: "mud" };
  const up = upgradeSave(structuredClone(s), T); assert.equal(up.coins, 4000); assert.deepEqual(up.cars[1].parts, ["lip"]); assert.deepEqual(up.cars[1].fit, { body: "lip" }); assert.deepEqual(up.cars[0].fit, { tires: "mud" }); assert.equal(upgradeSave(structuredClone(up), T).coins, 4000, "once");
  const pal = JSON.parse(makeVisit({ ...s, cars: [s.cars[0]] } as State, T)).garage; pal.cars[0].model = s.cars[1].model; pal.cars[0].fit = { tires: "slick" }; assert.equal((readVisit(JSON.stringify({ ...JSON.parse(makeVisit(s, T)), garage: pal })) as Exclude<ReturnType<typeof readVisit>, "backup" | null>).cars[0].fit, undefined);
});
test("rims fit every car, and exclusive ones cost gems and nothing else", () => {
  const s = pair(); assert.equal(cat.allRims.length, 21); assert.equal(new Set(cat.allRims.map((r) => r.id)).size, 21); assert.ok(cat.rims.concat(cat.moreRims).every((r) => !r.gems)); assert.deepEqual(cat.gemRims.map((r) => r.gems), [30, 35, 45, 60, 80]);
  for (const r of cat.allRims) for (const car of ["g1", "e1"]) { const out = run(s, "fitRim", { car, rim: r.id }, T).state; assert.equal(out.coins, s.coins - (r.gems ? 0 : r.price), r.id); assert.equal(out.credits, s.credits - (r.gems ?? 0), r.id); assert.equal(out.cars.find((c) => c.id === car)!.rim, r.id); const again = run(run(out, "fitRim", { car, rim: "standard" }, T).state, "fitRim", { car, rim: r.id }, T).state; assert.equal(again.credits, out.credits, "paid once"); assert.equal(readBackup(makeBackup(out, T), T)!.state.cars.find((c) => c.id === car)!.rim, r.id); }
  const g = cat.gemRims[0]; refuses("credits", () => run({ ...s, coins: 1e9, credits: g.gems! - 1 }, "fitRim", { car: "g1", rim: g.id }, T)); refuses("level", () => run({ ...s, level: g.level - 1 }, "fitRim", { car: "g1", rim: g.id }, T));
});

/* ---------- v2.14, what the dealers do besides selling ---------- */
const WEEKLY = 7 * 86_400_000, worn = (s: State, id: string, races = 3) => ({ ...s, cars: s.cars.map((c) => (c.id === id ? { ...c, care: Object.fromEntries(cat.care.map((k) => [k.id, { at: T, races }])) } : c)) }) as State;
/** A week in which this dealer has this kind of promotion. */
const weekWith = (id: string, kind: ds.Promo["kind"]) => { for (let w = 0; w < 5; w++) if (ds.promoOf(id, T + w * WEEKLY).kind === kind) return T + w * WEEKLY; throw new Error(kind); };

test("dealers: 37 of them, each with a rate and a trade-in policy of its own", () => {
  assert.equal(ds.dealers.length, 37); assert.equal(new Set(ds.dealers.map((d) => d.rate)).size, 37); assert.equal(new Set(ds.dealers.map((d) => `${d.own} ${d.other}`)).size, 37);
  const daily = ds.dealers.filter((d) => !d.luxury), posh = ds.dealers.filter((d) => d.luxury); assert.ok(Math.max(...daily.map((d) => d.rate)) < Math.min(...posh.map((d) => d.rate)), "luxury is dearer"); assert.ok(ds.dealers.every((d) => d.own > d.other && d.own + 5 < 100)); assert.ok(Math.min(...daily.map((d) => d.rate)) > 1, "the workshop, where you wait, stays cheaper"); assert.equal(ds.dealerOf("ferrari").rate, Math.max(...ds.dealers.map((d) => d.rate)));
  const f = ds.dealerOf("ferrari"), bmw = ds.dealerOf("bmw"), byd = ds.dealerOf("byd"); assert.ok(ds.servesHere(f, "toyota-supra-1994") && !ds.servesHere(f, ev.evCars[0].id) && ds.servesHere(byd, ev.evCars.at(-1)!.id) && !ds.servesHere(byd, "bmw-m3-e30") && ds.servesHere(bmw, "bmw-m3-e30"));
});
test("dealer service: petrol and electric work, priced by the brand, done at once and paid once", () => {
  const g = upgradeSave({ ...game({ coins: 9000, level: 14 }), cars: [{ id: "p", model: "toyota-supra-1994", paint: "#ffffff", place: null }, { id: "e", model: ev.evCars[0].id, paint: "#ffffff", place: null }] }, T), s = worn(worn(g, "p"), "e"), all = cat.care.map((k) => k.id), now = weekWith("ferrari", "trade"), f = ds.dealerOf("ferrari");
  assert.equal(ds.serviceName("toyota-supra-1994", "oil")[0], "Ganti oli mesin"); assert.equal(ds.serviceName(ev.evCars[0].id, "aki")[0], "Update software dan BMS"); for (const k of all) assert.notDeepEqual(k === "brakes" ? 0 : ds.serviceName("toyota-supra-1994", k), ds.serviceName(ev.evCars[0].id, k));
  const bill = ds.serviceBill(f, s.cars[0], all, now); assert.deepEqual(bill.lines.map((l) => l.price), cat.care.map((k) => Math.round(k.price * f.rate))); assert.equal(new Set(bill.lines.map((l) => l.price)).size, all.length, "every kind of work has a price of its own");
  const when = T + 86_400_000 * 3, totals = ds.dealers.filter((d) => d.electric).map((d) => ds.serviceBill(d, s.cars[1], all, when).lines.reduce((n, l) => n + l.full, 0)); assert.ok(new Set(totals).size >= 35, "36 electric brands, other prices");
  const two = ds.serviceBill(f, s.cars[0], ["oil", "brakes"], now), done = run(s, "dealerService", { dealer: "ferrari", car: "p", parts: ["oil", "brakes"], total: two.total }, now); assert.equal(done.state.coins, 9000 - two.total); assert.deepEqual([done.state.cars[0].care!.oil!.races, done.state.cars[0].care!.brakes!.races, done.state.cars[0].care!.plugs!.races], [0, 0, 3]); assert.equal(done.state.cars[0].shop, undefined, "the car can go right away"); assert.equal(done.state.counts.dealer_served, 1);
  assert.equal(run(done.state, "dealerService", { dealer: "ferrari", car: "p", parts: ["oil", "brakes"], total: two.total }, now).state.coins, done.state.coins, "a second press pays nothing");
  refuses("price", () => run(s, "dealerService", { dealer: "ferrari", car: "p", parts: ["oil"], total: 1 }, now)); refuses("not_here", () => run(s, "dealerService", { dealer: "byd", car: "p", parts: ["oil"], total: 80 }, now)); refuses("coins", () => run({ ...s, coins: 5 }, "dealerService", { dealer: "ferrari", car: "p", parts: ["oil", "brakes"], total: two.total }, now)); refuses("dealer", () => run(s, "dealerService", { dealer: "moon", car: "p", parts: ["oil"], total: 80 }, now));
  // The promotions on service: one kind of work, everything, or something for nothing.
  for (const kind of ["part", "all", "bonus"] as const) { const at = weekWith("byd", kind), p = ds.promoOf("byd", at), b = ds.serviceBill(ds.dealerOf("byd"), s.cars[1], p.kind === "bonus" ? [p.part] : all, at); for (const l of b.lines) assert.equal(l.price, p.kind === "all" || (p.kind === "part" && p.part === l.id) ? Math.round((l.full * (100 - p.off)) / 100) : l.gift ? 0 : l.full); if (p.kind === "bonus") assert.deepEqual(b.lines.filter((l) => l.gift).map((l) => l.id), [p.gift]); }
});
test("dealer promotions: the same all week for everybody, another one next week", () => {
  const monday = ds.promoOf("byd", T).ends; for (const d of ds.dealers) { const a = ds.promoOf(d.id, monday); assert.deepEqual(ds.promoOf(d.id, monday + WEEKLY - 1), a); for (let w = 0; w < 60; w++) { const x = ds.promoOf(d.id, monday + w * WEEKLY), y = ds.promoOf(d.id, monday + (w + 1) * WEEKLY); assert.notEqual(x.kind, y.kind); assert.equal(x.ends, monday + (w + 1) * WEEKLY); if (x.kind === "bonus") assert.notEqual(x.part, x.gift); if (x.kind === "part") assert.ok(x.off >= 30 && x.off <= 50); if (x.kind === "cash") assert.ok(x.off >= 3 && x.off <= 8); if (x.kind === "trade") assert.ok(x.plus >= 3 && x.plus <= 5); } }
  assert.ok(new Set(ds.dealers.map((d) => { const { week: _, ends: __, ...p } = ds.promoOf(d.id, T); return JSON.stringify(p); })).size > 20, "brands differ in the same week");
});
test("trade-in: the sum adds up, the own brand pays more, and the new car takes the place of the old one", () => {
  const brand = ev.brands.find((b) => b.id === "porsche")!, d = ds.dealerOf("porsche"), now = weekWith("porsche", "all"), x = ds.stockOf("porsche", now)[0], place = { x: 2, y: 2, turn: 0 as const };
  const g = upgradeSave({ ...game({ coins: 100_000, level: 30 }), cars: [{ id: "old", model: "toyota-ae86", paint: "#ffffff", place, engine: 1 }] }, T), extras = carWorth(g.cars[0]) - cat.carModel("toyota-ae86").price, q = ds.tradeIn(d, g.cars[0], extras, x.model, g.market, now);
  assert.ok(extras > 0); assert.equal(q.value, Math.floor((q.market * d.other) / 100) + Math.floor(extras / 2)); assert.equal(q.pay, q.price - q.value); assert.equal(q.off, 0); assert.equal(ds.tradeIn(d, { model: brand.models[0] }, 0, x.model, g.market, now).share, d.own);
  const go = { id: "new", dealer: "porsche", car: "old", model: x.model, paint: x.paint, pay: q.pay }, out = run(g, "dealerTrade", go, now); assert.equal(out.state.coins, 100_000 - q.pay); assert.deepEqual(out.state.cars.map((c) => [c.id, c.model, c.place]), [["new", x.model, place]], "even the last car"); assert.equal(out.state.counts.car_traded, 1); assert.equal(run(out.state, "dealerTrade", go, now).state.coins, out.state.coins, "a double click trades once"); assert.ok(readBackup(makeBackup(out.state, now), now));
  refuses("price", () => run(g, "dealerTrade", { ...go, pay: q.pay - 1 }, now)); refuses("coins", () => run({ ...g, coins: q.pay - 1 }, "dealerTrade", go, now)); refuses("level", () => run({ ...g, level: 1 }, "dealerTrade", go, now)); refuses("dealer", () => run(g, "dealerTrade", { ...go, model: "ferrari-f40-1987" }, now));
  const rich = { ...g, cars: [{ ...g.cars[0], model: "ferrari-laferrari-2013" }] }, low = ds.stockOf("wuling", now)[0]; refuses("trade_up", () => run(rich, "dealerTrade", { ...go, dealer: "wuling", ...low, pay: 0 }, now));
  // The promotions: more for your car, or money off the new one. And no way to earn by buying on the market and bringing it here.
  const t = weekWith("porsche", "trade"), c = weekWith("porsche", "cash"), p = ds.promoOf("porsche", c); assert.ok(ds.tradeIn(d, g.cars[0], 0, x.model, g.market, t).share > d.other); assert.equal(ds.tradeIn(d, g.cars[0], 0, x.model, g.market, c).off, Math.round((cat.carModel(x.model).price * (p as { off: number }).off) / 100));
  for (let k = 0; k < 60; k++) for (const y of ds.dealers) { const at = t + k * WEEKLY / 7, m = "toyota-supra-1994"; assert.ok(ds.tradeIn(y, { model: m }, 0, x.model, g.market, at).value < asks(m, demand(g.market, m, tickOf(at)))); }
  // A car placed nowhere goes to a free spot or to storage, and Ferrari gives its rims along.
  const fe = ds.stockOf("ferrari", now).find((o) => o.rim)!, fq = ds.tradeIn(ds.dealerOf("ferrari"), g.cars[0], extras, fe.model, g.market, now), got = run(g, "dealerTrade", { ...go, dealer: "ferrari", model: fe.model, paint: fe.paint, pay: fq.pay }, now).state.cars[0]; assert.deepEqual([got.rim, got.rims], [fe.rim, [fe.rim]]);
});
test("test drive: every car of every dealer can make a lap in time, and the building and the fence hold", () => {
  const lap = (model: string) => { const t = td.newTest(), f = td.feel(model); while (!t.over && !t.laps) { const { x, z } = t, a = Math.atan2(z / td.TRACK.z, x / td.TRACK.x) - 0.32, ex = td.TRACK.x - 1, ez = td.TRACK.z - 1, k = 1 / Math.max(Math.abs(Math.cos(a)) / ex, Math.abs(Math.sin(a)) / ez), s = Math.min(1, 0.86 + 0.14 * Math.abs(Math.cos(2 * a))), want = Math.atan2(Math.sin(a) * k * s - z, Math.cos(a) * k * s - x), d = Math.atan2(Math.sin(want - t.h), Math.cos(want - t.h)); td.pressTest(t, (Math.abs(t.v) < (Math.abs(d) > 0.35 ? 5 : 9) ? GAS : 0) | (d > 0.06 ? RIGHT : d < -0.06 ? LEFT : 0)); td.stepTest(t, f); } return t; };
  for (const model of ["vw-beetle-1967", "ferrari-laferrari-2013", ...ev.brands.map((b) => b.models[0])]) { const t = lap(model); assert.equal(t.laps, 1, model); assert.ok(t.best > 20); }
  for (const keys of [GAS, GAS | LEFT, GAS | RIGHT]) { const t = td.newTest(), f = td.feel("ferrari-laferrari-2013"); t.h = -Math.PI / 2; td.pressTest(t, keys); while (!t.over) { td.stepTest(t, f); assert.ok(Math.abs(t.x) <= td.TRACK.wall.x && Math.abs(t.z) <= td.TRACK.wall.z); const h = td.TRACK.house; assert.ok(!(t.x > h.x0 && t.x < h.x1 && t.z > h.z0 && t.z < h.z1)); } assert.equal(t.tick, td.TEST.secs * td.TEST.hz); }
});

test("a backup from before 2.14, with four parts to service, still opens and keeps its wear", () => {
  const s = game(), old = JSON.parse(makeBackup(s, T)), worn = { at: T - 20 * 86_400_000, races: 2 };
  for (const c of old.save.cars) c.care = { oil: worn, plugs: worn, brakes: worn, filter: worn };
  const back = readBackup(JSON.stringify(old), T); assert.ok(back);
  for (const c of back.state.cars) { assert.deepEqual(c.care?.oil, worn); assert.deepEqual(c.care?.gear, { at: T, races: 0 }); assert.equal(Object.keys(c.care ?? {}).length, cat.care.length); }
  assert.equal(back.state.coins, s.coins); assert.equal(back.state.cars.length, s.cars.length);
});

/* ---------- the motor show ---------- */
const OPEN = Date.UTC(2026, 11, 28, 5), CLOSED = Date.UTC(2027, 5, 1);
test("the motor show: once a year, a booth for every brand, and every car on one booth", () => {
  assert.equal(fr.fairAt(OPEN).open, true); assert.equal(fr.fairAt(CLOSED).open, false); assert.equal(fr.fairAt(CLOSED).start, Date.UTC(2027, 11, 26)); assert.equal(fr.fairAt(Date.UTC(2027, 0, 25, 23)).key, "2026"); assert.equal(fr.fairAt(Date.UTC(2027, 0, 26)).open, false);
  assert.equal(fr.booths.length, 49); assert.equal(new Set(fr.booths.map((b) => b.id)).size, 49); assert.ok(fr.booths.every((b) => b.models.length && /^#[0-9a-f]{6}$/i.test(b.color)));
  for (const m of [...cat.allCars, ...ev.evCars]) assert.equal(fr.booths.filter((b) => b.models.includes(m.id)).length, 1, m.id);
  const seen = new Set<string>(); for (let d = 0; d < fr.FAIR.days; d++) for (const b of fr.booths) { const l = fr.lineupOf(b.id, fr.fairAt(OPEN).start + d * 86_400_000); assert.equal(l[0], b.models[0], "the flagship is always there"); assert.ok(l.length <= fr.FAIR.cars && new Set(l).size === l.length); l.forEach((m) => seen.add(m)); } assert.equal(seen.size, cat.allCars.length + ev.evCars.length, "in one show every car has its turn");
});
test("the motor show: the price war beats the rival, stays clear, and never gets silly", () => {
  let fights = 0; for (let d = 0; d < fr.FAIR.days; d++) { const now = fr.fairAt(OPEN).start + d * 86_400_000; for (const b of fr.booths) {
    const o = fr.offerOf(b.id, now); assert.ok(o.off >= 10 && o.off + o.more <= fr.FAIR.max, `${o.off}`); assert.notEqual(fr.rivalOf(b.id, now).id, b.id); if (o.beats) fights++;
    for (const m of fr.lineupOf(b.id, now)) { const x = fr.dealOf(b.id, m, now); assert.ok(x.price < x.full && Math.abs(x.price - (x.full * (100 - x.off)) / 100) <= 5); assert.equal(x.off, o.off + (o.flash === m ? o.more : 0)); } } }
  assert.ok(fights > 31 * 49 * 0.25, "brands really answer each other");
});
/** A player with a ticket for the day of the tests. */
const inside = (more: Partial<State>): State => { const s = game(more); return { ...s, fair: { ...s.fair, ticket: new Date(OPEN).toISOString().slice(0, 10) } }; };
test("the motor show: a ticket for one day, cheap in the week and dearer at the weekend", () => {
  const DAY = 86_400_000, prices = Array.from({ length: 7 }, (_, d) => fr.ticketPrice(OPEN + d * DAY)); assert.deepEqual(prices, [150, 150, 150, 150, 150, 500, 500], "Monday to Sunday");
  const s = game({ coins: 1000 }), sat = OPEN + 5 * DAY; for (const [a, i] of [["fairJoin", {}], ["fairBuy", { id: "x", booth: "toyota", model: fr.lineupOf("toyota", OPEN)[0], price: 1 }], ["fairTrade", { id: "x", booth: "toyota", car: s.cars[0].id, model: fr.lineupOf("toyota", OPEN)[0], pay: 1 }]] as const) refuses("fair_ticket", () => run(s, a, i as never, OPEN));
  refuses("fair_closed", () => run(s, "fairTicket", { price: 150 }, CLOSED)); refuses("price", () => run(s, "fairTicket", { price: 150 }, sat)); refuses("coins", () => run({ ...s, coins: 149 }, "fairTicket", { price: 150 }, OPEN));
  const paid = run(s, "fairTicket", { price: 150 }, OPEN).state; assert.equal(paid.coins, 850); assert.equal(run(paid, "fairTicket", { price: 150 }, OPEN + 3_600_000).state.coins, 850, "one ticket a day"); assert.ok(fr.hasTicket(paid, OPEN) && !fr.hasTicket(paid, OPEN + DAY)); assert.equal(run(paid, "fairTicket", { price: 500 }, sat).state.coins, 350); assert.ok(readBackup(makeBackup(paid, OPEN), OPEN));
  const hired = run(paid, "fairJoin", {}, OPEN).state; refuses("fair_ticket", () => run(hired, "fairShift", { id: "a", seed: 7 }, OPEN + DAY)); const on = run(hired, "fairShift", { id: "a", seed: 7 }, OPEN).state; assert.ok(run(on, "fairPay", { id: "a", picks: fr.guestsOf(7, OPEN).map((g) => g.right) }, OPEN + DAY).shift, "a shift that began can always be finished");
});
test("the motor show: buying pays the shown price once and brings a souvenir", () => {
  const b = "toyota", m = fr.lineupOf(b, OPEN).find((x) => cat.carModel(x).level <= 30)!, x = fr.dealOf(b, m, OPEN), g = inside({ level: 30, xp: 43_600, coins: 500_000 }), buy = { id: "new", booth: b, model: m, price: x.price };
  refuses("fair_closed", () => run(g, "fairBuy", buy, CLOSED)); refuses("price", () => run(g, "fairBuy", { ...buy, price: x.price - 10 }, OPEN)); refuses("fair_booth", () => run(g, "fairBuy", { ...buy, booth: "byd" }, OPEN)); refuses("coins", () => run({ ...g, coins: 10 }, "fairBuy", buy, OPEN));
  const out = run(g, "fairBuy", buy, OPEN), c = out.state.cars.at(-1)!; assert.equal(out.state.coins, g.coins - x.price); assert.equal(c.promo, x.off); assert.deepEqual(out.gift, { sticker: st.merch[0].id }); assert.deepEqual(out.state.stickers.own, [st.merch[0].id]);
  assert.equal(run(out.state, "fairBuy", buy, OPEN).state.coins, out.state.coins, "a second click changes nothing"); assert.deepEqual(readBackup(makeBackup(out.state, OPEN), OPEN)!.state.cars.at(-1)!.promo, x.off);
  // Twelve cars, twelve different souvenirs. After that a jerrycan, never gems.
  let s = out.state; for (let i = 1; i < 12; i++) s = run({ ...s, coins: 500_000 }, "fairBuy", { ...buy, id: `n${i}` }, OPEN).state; assert.equal(new Set(s.stickers.own).size, 12); const more = run(s, "fairBuy", { ...buy, id: "last" }, OPEN); assert.deepEqual(more.gift, { fuel: 20 }); assert.equal(more.state.can, s.can + 20); assert.equal(more.state.credits, s.credits);
  refuses("gone", () => run(g, "buySticker", { id: st.merch[0].id }, OPEN));
});
test("the motor show: a cheap car cannot be sold on for a profit", () => {
  for (const b of fr.booths) for (const m of fr.lineupOf(b.id, OPEN)) { const x = fr.dealOf(b.id, m, OPEN), c: OwnedCar = { id: "c", model: m, paint: "#ffffff", place: null, promo: x.off }; for (let k = 0; k < 40; k++) { const now = OPEN + k * 3 * 3_600_000, market = { [m]: { by: 40, tick: Math.floor(now / (3 * 3_600_000)) } }; const least = x.price + 5; assert.ok(marketPays({ market }, c, now).coins <= least && auctionValue({ market }, c, now) <= least && sellsFor(c) <= least, `${m} ${auctionValue({ market }, c, now)} ${x.price}`); } for (const d of ds.dealers) assert.ok(ds.tradeIn(d, c, 0, m, {}, OPEN).value < x.price); }
});
test("the motor show: trade-in like at a dealer, with a little more for the same brand", () => {
  const b = "toyota", m = fr.lineupOf(b, OPEN)[0], g = inside({ level: 40, xp: 90_000, coins: 900_000 }), car = (model: string) => ({ ...g.cars[0], id: "old", model }), d = fr.boothOf(b), same = fr.fairSwap(b, car("toyota-ae86"), 0, m, {}, OPEN), other = fr.fairSwap(b, car(cat.allCars.find((c) => c.name.startsWith("Honda"))!.id), 0, m, {}, OPEN);
  assert.equal(same.share, d.own + fr.FAIR.loyal); assert.equal(other.share, d.other); assert.equal(same.ask, fr.dealOf(b, m, OPEN).price);
  const s = { ...g, cars: [car("toyota-ae86")] }, now = OPEN, q = fr.fairSwap(b, s.cars[0], 0, m, s.market, now), out = run(s, "fairTrade", { id: "n", booth: b, car: "old", model: m, pay: q.pay }, now); assert.equal(out.state.coins, 900_000 - q.pay); assert.deepEqual(out.state.cars.map((c) => c.model), [m]); assert.ok(out.gift); refuses("price", () => run(s, "fairTrade", { id: "n", booth: b, car: "old", model: m, pay: q.pay - 1 }, now));
});
test("the motor show: the crew is paid for every happy visitor, three shifts a day", () => {
  for (let seed = 0; seed < 400; seed++) for (const g of fr.guestsOf(seed, OPEN + (seed % 28) * 86_400_000)) { assert.equal(new Set(g.booths).size, 3); assert.ok(g.booths.every(fr.isBooth)); const now = OPEN + (seed % 28) * 86_400_000, fits = g.booths.map((id) => { const b = fr.boothOf(id); return g.ask === "ev" ? b.models.some((m) => m.startsWith("ev-")) : g.ask === "petrol" ? b.models.some((m) => !m.startsWith("ev-")) : g.ask === "from" ? b.from[0] === g.from![0] : g.ask === "model" ? b.models.includes(g.model!) : g.ask === "budget" ? fr.cheapestAt(id, now) <= g.coins! : fr.offerOf(id, now).off === Math.max(...g.booths.map((x) => fr.offerOf(x, now).off)); }); assert.deepEqual(fits, [0, 1, 2].map((i) => i === g.right), `${g.ask} ${seed}`); }
  let s = inside({ coins: 0 }); refuses("fair_closed", () => run(s, "fairShift", { id: "a", seed: 7 }, OPEN)); refuses("fair_closed", () => run(s, "fairJoin", {}, CLOSED)); s = run(s, "fairJoin", {}, OPEN).state;
  const right = (seed: number) => fr.guestsOf(seed, OPEN).map((g) => g.right), full = fr.wage(6); s = run(s, "fairShift", { id: "a", seed: 7 }, OPEN).state; assert.equal(run(s, "fairShift", { id: "b", seed: 9 }, OPEN).state.fair.open!.seed, 7, "a shift cannot be drawn again");
  const out = run(s, "fairPay", { id: "a", picks: right(7) }, OPEN + 86_400_000); assert.equal(out.state.coins, full); assert.deepEqual(out.shift, { happy: 6, coins: full }); assert.equal(run(out.state, "fairPay", { id: "a", picks: right(7) }, OPEN).state.coins, full, "paid once");
  s = run(run(out.state, "fairShift", { id: "c", seed: 8 }, OPEN).state, "fairPay", { id: "c", picks: right(8).map((x) => (x + 1) % 3) }, OPEN).state; assert.equal(s.coins, full + fr.FAIR.crew.base, "the wage without a happy visitor");
  s = run(run(s, "fairShift", { id: "d", seed: 1 }, OPEN).state, "fairPay", { id: "d", picks: right(1) }, OPEN).state; refuses("claimed", () => run(s, "fairShift", { id: "e", seed: 2 }, OPEN)); assert.equal(fr.shiftsLeft(s, OPEN + 86_400_000), 3); assert.ok(readBackup(makeBackup(s, OPEN), OPEN));
  const old = structuredClone(s) as Partial<State>; delete old.fair; assert.deepEqual(upgradeSave(old as State, OPEN).fair, fr.NO_FAIR);
});

test("every booth has a quiz of its own with fair questions and its own prizes", () => {
  assert.equal(new Set(fr.booths.map((b) => JSON.stringify(bq.prizesOf(b.id)))).size, 49, "49 lists of prizes"); const kinds = new Set<string>(), spots = [0, 0, 0];
  for (const year of [2026, 2027, 2028]) for (const b of fr.booths) { const now = Date.UTC(year, 11, 28), list = bq.questionsAt(b.id, now); assert.equal(list.length, 3); assert.equal(bq.questionsAt(b.id, now), list);
    for (const q of list) { const said = q.options.map((o) => JSON.stringify(o)); assert.equal(said.length, 3); assert.equal(new Set(said).size, 3, `${b.id} ${q.ask[0]}`); assert.ok(q.right >= 0 && q.right < 3); spots[q.right]++; assert.ok(q.ask.every((x) => x.trim())); }
    const from = list[0].options[list[0].right]; if (list[0].ask[0].startsWith("Dari mana")) assert.deepEqual("text" in from && from.text, b.from); const m = list[1], right = m.options[m.right]; if ("car" in right) { assert.ok(b.models.includes(right.car)); if (m.ask[0].includes("mahal")) for (const o of m.options) if ("car" in o && o !== right) assert.ok(cat.carModel(o.car).price < cat.carModel(right.car).price); } }
  assert.ok(spots.every((n) => n > 100), spots.join()); for (const b of fr.booths) for (const p of bq.prizesOf(b.id)) { kinds.add(p.kind); if (p.kind === "service") assert.ok(ds.isDealer(b.id)); if (p.kind === "gems") assert.equal(p.n, 1); if (p.kind === "power") assert.ok(b.models.some((m) => ev.evModel(m))); }
  assert.equal(kinds.size, 8); assert.deepEqual(new Set(fr.booths.flatMap((b) => bq.prizesOf(b.id)).flatMap((p) => (p.kind === "sticker" ? [p.id] : []))).size, 6, "all six stickers can be won");
});
const answers = (id: string, now: number, good = 3) => bq.questionsAt(id, now).map((q, i) => (i < good ? q.right : (q.right + 1) % 3)), withPrize = (kind: string, tier = 0) => fr.booths.find((b) => bq.prizesOf(b.id)[tier].kind === kind)!.id, atShow = (now: number, more: Partial<State> = {}) => { const s = game({ coins: 900_000, level: 30, ...more }); s.fair.ticket = new Date(now).toISOString().slice(0, 10); return s; };
test("the quiz pays once for each booth, and five times a day", () => {
  let s = atShow(OPEN); refuses("fair_ticket", () => run(game(), "fairQuiz", { booth: "byd", picks: [0, 0, 0] }, OPEN)); refuses("fair_closed", () => run(s, "fairQuiz", { booth: "byd", picks: [0, 0, 0] }, CLOSED)); refuses("not_ready", () => run(s, "fairQuiz", { booth: "byd", picks: [0] }, OPEN)); refuses("fair_booth", () => run(s, "fairQuiz", { booth: "x", picks: [0, 0, 0] }, OPEN));
  for (const [i, b] of fr.booths.slice(0, 5).entries()) { const good = i % 4, before = s, out = run(s, "fairQuiz", { booth: b.id, picks: answers(b.id, OPEN, good) }, OPEN); s = out.state; assert.equal(out.booth!.right, good); const p = out.booth!.prize; assert.deepEqual(p, bq.prizeFor(b.id, good)); if (p.kind === "coins") assert.equal(s.coins, before.coins + p.n); if (p.kind === "fuel") assert.equal(s.can, before.can + p.n); if (p.kind === "power") assert.equal(s.power.kwh, before.power.kwh + p.n); assert.equal(run(s, "fairQuiz", { booth: b.id, picks: [0, 0, 0] }, OPEN).state.coins, s.coins, "once"); }
  refuses("quiz_done", () => run(s, "fairQuiz", { booth: fr.booths[6].id, picks: [0, 0, 0] }, OPEN)); const next = OPEN + 86_400_000; assert.equal(bq.boothsLeft(s, next), 5); assert.ok(bq.quizDone(s, fr.booths[0].id, next)); assert.ok(!bq.quizDone(s, fr.booths[0].id, Date.UTC(2027, 11, 28)), "again next year"); assert.ok(readBackup(makeBackup(s, OPEN), OPEN));
  // A sticker that you have becomes coins, a gem stays one gem.
  const st1 = withPrize("sticker"), won = run(atShow(OPEN), "fairQuiz", { booth: st1, picks: answers(st1, OPEN) }, OPEN), p = won.booth!.prize; assert.ok(p.kind === "sticker" && won.state.stickers.own.includes(p.id) && !won.booth!.again); const have = atShow(OPEN); if (p.kind === "sticker") have.stickers.own.push(p.id); const twice = run(have, "fairQuiz", { booth: st1, picks: answers(st1, OPEN) }, OPEN); assert.ok(twice.booth!.again); assert.equal(twice.state.coins, have.coins + bq.BOOTH_QUIZ.again); assert.equal(twice.state.stickers.own.length, have.stickers.own.length); assert.ok(readBackup(makeBackup(won.state, OPEN), OPEN));
  const g = withPrize("gems"), rich = run(atShow(OPEN), "fairQuiz", { booth: g, picks: answers(g, OPEN) }, OPEN).state; assert.equal(rich.credits, atShow(OPEN).credits + 1);
});
test("the coupons of the quiz work once and only at their own brand", () => {
  const id = withPrize("car"), s = run(atShow(OPEN), "fairQuiz", { booth: id, picks: answers(id, OPEN) }, OPEN).state, c = fr.couponFor(s, id, "car", OPEN)!, m = fr.lineupOf(id, OPEN)[0]; assert.ok(c.off >= 4 && c.off <= 5); const d = fr.dealOf(id, m, OPEN, c.off), plain = fr.dealOf(id, m, OPEN); assert.ok(d.price < plain.price && d.off === plain.off + c.off && d.off <= fr.MOST_OFF);
  refuses("price", () => run(s, "fairBuy", { id: "n", booth: id, model: m, price: plain.price }, OPEN)); const out = run(s, "fairBuy", { id: "n", booth: id, model: m, price: d.price }, OPEN).state; assert.equal(out.coins, s.coins - d.price); assert.equal(out.cars.at(-1)!.promo, d.off); assert.equal(fr.couponFor(out, id, "car", OPEN), undefined, "used"); assert.ok(readBackup(makeBackup(out, OPEN), OPEN)); assert.equal(fr.couponFor(s, id, "car", Date.UTC(2027, 11, 28)), undefined, "not next year");
  const w = withPrize("service"), v = run(atShow(OPEN), "fairQuiz", { booth: w, picks: answers(w, OPEN) }, OPEN).state, dealer = ds.dealerOf(w), own = v.cars[0]; own.model = fr.boothOf(w).models[0]; own.care = Object.fromEntries(cat.care.map((k) => [k.id, { at: OPEN, races: 9 }])) as typeof own.care; const parts = cat.care.map((k) => k.id), cut = hr.serviceCut(v, w, CLOSED); assert.ok(cut.voucher >= 40 && cut.perk === 0); const full = ds.serviceBill(dealer, own, parts, CLOSED).total, less = ds.serviceBill(dealer, own, parts, CLOSED, cut.off).total; assert.ok(less < full * 0.65);
  refuses("price", () => run(v, "dealerService", { dealer: w, car: own.id, parts, total: full }, CLOSED)); const fixed = run(v, "dealerService", { dealer: w, car: own.id, parts, total: less }, CLOSED).state; assert.equal(fixed.coins, v.coins - less); assert.equal(hr.serviceCut(fixed, w, CLOSED).voucher, 0);
  const dr = withPrize("drive", 1), t = run(atShow(OPEN), "fairQuiz", { booth: dr, picks: answers(dr, OPEN, 2) }, OPEN).state; const gone = run(t, "fairDrive", { booth: dr }, OPEN).state; refuses("gone", () => run(gone, "fairDrive", { booth: dr }, OPEN)); assert.equal(td.secsLeft(td.newTest(td.TEST.vip)), 180); assert.equal(td.secsLeft(td.newTest()), 90);
});
test("the price list has every car of a brand, dearer in the showroom than at the show", () => {
  for (const b of fr.booths) { const a = fr.priceList(b.id, OPEN), z = fr.priceList(b.id, CLOSED); assert.ok(a.open && !z.open); assert.deepEqual(a.lines.map((l) => l.model), b.models); for (const l of a.lines) { assert.equal(l.full, cat.carModel(l.model).price); assert.ok(l.price < l.full); assert.equal(l.price, fr.dealOf(b.id, l.model, OPEN).price); } assert.ok(z.lines.every((l) => !l.booth)); assert.equal(a.lines.filter((l) => l.booth).length, fr.lineupOf(b.id, OPEN).length); assert.equal(a.lines.some((l) => l.room), ds.isDealer(b.id)); }
});
test("every month somebody leaves each electric dealer and somebody applies", () => {
  const s = game(), WEEK = 7 * 86_400_000; assert.equal(hr.monthOf(hr.monthEnds(OPEN) + 1), hr.monthOf(OPEN) + 1);
  for (let w = 0; w < 30; w++) for (const b of ev.brands) { const now = OPEN + w * WEEK, x = hr.shopAt(s, b.id, now); assert.equal(x.m, hr.monthOf(now)); const out = x.log.filter((e) => e.m === x.m && e.k === "out").length; assert.ok(out >= 1 && out <= 2 && x.jobs.length === out); assert.equal(x.team.length + x.jobs.length, hr.roles.length); assert.equal(new Set([...x.team, ...x.jobs].map((p) => p.role)).size, hr.roles.length); assert.ok(x.log.length <= hr.HRD.log); for (const j of x.jobs) assert.ok(hr.affords(b.id, x, hr.usual(b.id, j.role)), `${b.id} can pay the usual wage`); assert.equal(hr.shopAt(s, b.id, now), x); }
  const r = hr.monthReport(s, OPEN); assert.ok(r.out >= 36 && r.open === r.out); assert.equal(run(s, "hrdSeen", {}, OPEN).state.hrd.seen, r.month); assert.equal(hr.shopAt(s, "byd", 0).m, 1, "a clock that is far behind is no problem");
});
test("a talk about pay: the offer decides, and nobody is paid twice", () => {
  const talk = (pct: number) => { let yes = 0, all = 0; for (let w = 0; w < 10; w++) for (const b of ev.brands) { const now = OPEN + w * 7 * 86_400_000, s = game(), x = hr.shopAt(s, b.id, now), j = x.jobs[0], pay = Math.round((hr.usual(b.id, j.role) * pct) / 1000) * 10; if (!hr.affords(b.id, x, pay)) continue; const out = run(s, "hrdOffer", { brand: b.id, who: j.who, pay, left: 3 }, now), y = out.state.hrd.shops[b.id]; all++; if (out.hr!.ok) { yes++; assert.equal(out.state.coins, s.coins + out.hr!.coins); assert.ok(out.hr!.coins >= 70 && out.hr!.coins <= 160); assert.equal(y.team.find((p) => p.who === j.who)!.pay, pay); assert.equal(hr.payroll(y), hr.payroll(x) + pay); assert.equal(y.rep, x.rep + 2); } else { assert.equal(out.state.coins, s.coins); assert.ok(y.jobs[0].left < 3); }
    assert.equal(run(out.state, "hrdOffer", { brand: b.id, who: j.who, pay, left: 3 }, now).state.coins, out.state.coins, "a second press does nothing"); assert.ok(readBackup(makeBackup(out.state, now), now)); } return yes / all; };
  const low = talk(80), mid = talk(100), high = talk(110); assert.ok(low < 0.25 && low < mid && mid < high && mid > 0.4 && high > 0.7, `${low} ${mid} ${high}`);
  const s = game(), x = hr.shopAt(s, "byd", OPEN), j = x.jobs[0]; refuses("price", () => run(s, "hrdOffer", { brand: "byd", who: j.who, pay: 1234, left: 3 }, OPEN)); refuses("dealer", () => run(s, "hrdOffer", { brand: "ferrari", who: 1, pay: 1, left: 3 }, OPEN)); refuses("price", () => run(s, "hrdRaise", { brand: "byd", who: x.team[0].who, by: 99 }, OPEN));
  // Low offers end the talk, and the office finds somebody itself next month.
  let t = s; for (let left = 3; left > 0; left = hr.shopAt(t, "byd", OPEN).jobs.find((q) => q.who === j.who)?.left ?? 0) { t = run(t, "hrdOffer", { brand: "byd", who: j.who, pay: Math.round((hr.usual("byd", j.role) * 80) / 1000) * 10, left }, OPEN).state; } const later = hr.shopAt(t, "byd", OPEN + 7 * 86_400_000); assert.equal(later.m, x.m + 1); assert.ok(later.log.some((e) => e.m === later.m && (e.k === "auto" || e.k === "in")) || later.team.some((p) => p.who === j.who)); assert.equal(later.team.length + later.jobs.length, 5);
});
test("a raise makes somebody glad, costs the dealer more, and is asked once a month", () => {
  let yes = 0; for (const b of ev.brands) { const s = game(), x = hr.shopAt(s, b.id, OPEN), p = x.team[0]; if (!hr.affords(b.id, x, hr.raised(p, 5) - p.pay)) continue; const out = run(s, "hrdRaise", { brand: b.id, who: p.who, by: 5 }, OPEN), y = out.state.hrd.shops[b.id], q = y.team.find((z) => z.who === p.who)!; assert.equal(out.state.coins, s.coins, "it is not your money"); if (out.hr!.ok) { yes++; assert.ok(q.pay > p.pay && q.mood >= Math.min(98, p.mood + 11)); } else assert.ok(q.pay === p.pay && q.mood < p.mood); refuses("hrd_talked", () => run(out.state, "hrdRaise", { brand: b.id, who: p.who, by: 5 }, OPEN)); } assert.ok(yes > 12, `${yes}`);
  const s = game(), x = hr.shopAt(s, "byd", OPEN); for (const b of ev.brands) { const y = hr.shopAt(s, b.id, OPEN); for (const p of y.team) if (!hr.affords(b.id, y, hr.raised(p, 15) - p.pay)) refuses("hrd_budget", () => run(s, "hrdRaise", { brand: b.id, who: p.who, by: 15 }, OPEN)); }
  // A good name makes the service cheaper, and a sad team loses two people.
  const good = structuredClone(x); good.rep = 85; s.hrd.shops.byd = good; assert.equal(hr.serviceCut(s, "byd", OPEN).off, 10); good.rep = 66; assert.equal(hr.serviceCut(s, "byd", OPEN).off, 5); for (const p of good.team) { p.mood = 5; p.pay = 100; } assert.equal(hr.shopAt(s, "byd", OPEN + 7 * 86_400_000).jobs.length, 2);
  assert.ok(readBackup(makeBackup(s, OPEN), OPEN)); for (const bad of [{ shops: { nobody: good }, hired: 0, paid: 0, seen: 0 }, { shops: { byd: { ...good, rep: 300 } }, hired: 0, paid: 0, seen: 0 }, { shops: { byd: { ...good, team: [...good.team, good.team[0]] } }, hired: 0, paid: 0, seen: 0 }, { shops: {}, hired: -1, paid: 0, seen: 0 }]) assert.equal(hr.isHrd(bad), false);
  const old = structuredClone(s) as Partial<State>; delete old.hrd; const f = old.fair as Partial<fr.FairWork>; delete f.quiz; delete f.coupons; const up = upgradeSave(old as State, OPEN); assert.deepEqual(up.hrd, hr.NO_HRD); assert.deepEqual(up.fair, fr.NO_FAIR);
});
test("price lists go home in the bag, one of each brand and place", () => {
  let s = atShow(OPEN); refuses("fair_ticket", () => run(game(), "takeBrochure", { brand: "byd", place: "fair" }, OPEN)); refuses("fair_closed", () => run(s, "takeBrochure", { brand: "byd", place: "fair" }, CLOSED)); refuses("dealer", () => run(s, "takeBrochure", { brand: "toyota", place: "room" }, OPEN));
  for (const b of fr.booths) s = run(s, "takeBrochure", { brand: b.id, place: "fair" }, OPEN).state; for (const d of ds.dealers) s = run(s, "takeBrochure", { brand: d.id, place: "room" }, CLOSED).state; assert.equal(s.bag.items.length, 49 + 37); assert.ok(bg.hasToday(s, "byd", "fair", OPEN) && !bg.hasToday(s, "byd", "fair", OPEN + 86_400_000)); assert.ok(readBackup(makeBackup(s, CLOSED), CLOSED));
  s.fair.ticket = "2026-12-29"; const again = run(s, "takeBrochure", { brand: "byd", place: "fair" }, OPEN + 86_400_000).state; assert.equal(again.bag.items.length, 86); assert.equal(bg.brochureOf(again, "byd", "fair")!.at, OPEN + 86_400_000); const less = run(again, "dropBrochure", { brand: "byd", place: "fair" }, OPEN).state; assert.equal(less.bag.items.length, 85); assert.ok(bg.brochureOf(less, "byd", "room"));
  for (const bad of [{}, { items: [{ kind: "brochure", brand: "x", place: "fair", at: OPEN }] }, { items: [{ kind: "brochure", brand: "byd", place: "fair", at: CLOSED }] }, { items: [s.bag.items[0], s.bag.items[0]] }]) assert.equal(bg.isBag(bad), false); const old = structuredClone(s) as Partial<State>; delete old.bag; assert.deepEqual(upgradeSave(old as State, OPEN).bag, bg.EMPTY_BAG);
});
const MONTH = 7 * 86_400_000;
test("dealer prices move every six months, each dealer by itself, and never below the motor show", () => {
  const at = (id: string, p: number) => { let now = ds.nextPrices(id, OPEN) - 1; for (let i = 0; i < p; i++) now = ds.nextPrices(id, now + 1) - 1; return now; }, base = (m: string) => cat.carModel(m).price;
  for (const d of ds.dealers) {
    const m = d.id === "ferrari" ? "ferrari-f40-1987" : ev.brandOf(d.id).models[0]; assert.equal(ds.listPrice(d.id, m, OPEN), base(m)); assert.equal(at(d.id, 1) - at(d.id, 0), 6 * MONTH); let last = 0;
    for (let p = 1; p < 12; p++) { const now = at(d.id, p), x = ds.listPrice(d.id, m, now), by = Math.round((x / base(m) - 1) * 100); assert.ok(by !== 0 && by >= -9 && by <= 10 && by !== last, `${d.id} ${by}`); last = by; assert.equal(ds.listPrice(d.id, m, now - 6 * MONTH + 1), x, "the same the whole time"); assert.notEqual(ds.listPrice(d.id, m, now + 1), x); }
  }
  const later = OPEN + 9 * MONTH, moves = new Set(ds.dealers.map((d) => { const m = d.id === "ferrari" ? "ferrari-f40-1987" : ev.brandOf(d.id).models[0]; return Math.round((ds.listPrice(d.id, m, later) / base(m) - 1) * 100); })); assert.ok(moves.size > 6 && Math.min(...moves) < 0 && Math.max(...moves) > 0, "some go up and some go down"); assert.equal(ds.listPrice("bmw", "bmw-m3-e30", later), base("bmw-m3-e30"), "the shop never moves");
  for (let y = 0; y < 4; y++) for (const b of fr.booths) { const now = Date.UTC(2027 + y, 11, 28, 12); for (const m of fr.lineupOf(b.id, now)) { const x = fr.dealOf(b.id, m, now); assert.ok(x.price < x.full && (x.promo ?? 0) <= fr.MOST_OFF); } }
});
test("a price list from a dealer holds its prices for six months, then it follows the dealer", () => {
  // A dealer that gets dearer at its first change, and one that gets cheaper.
  const cars = (id: string) => ev.brandOf(id).models[0], turn = (id: string) => ds.nextPrices(id, OPEN), moved = (id: string) => ds.listPrice(id, cars(id), turn(id)) - ds.listPrice(id, cars(id), OPEN), up = ev.brands.find((b) => moved(b.id) > 0)!.id, down = ev.brands.find((b) => moved(b.id) < 0)!.id;
  for (const [id, dearer] of [[up, true], [down, false]] as const) {
    const m = cars(id), taken = turn(id) - 3_600_000, s = run(game({ level: 50, xp: cat.xpFor(50), coins: 5e6 }), "takeBrochure", { brand: id, place: "room" }, taken).state, b = bg.brochureOf(s, id, "room")!, old = cat.carModel(m).price, soon = taken + MONTH, today = ds.listPrice(id, m, soon), end = bg.lockEnds(b);
    assert.equal(end, taken + 6 * MONTH); assert.ok(bg.isLocked(b, end - 1) && !bg.isLocked(b, end)); const ask = bg.askOf(s, id, m, soon); assert.equal(ask.price, Math.min(old, today)); assert.equal(!!ask.paper, dearer, "a list never makes a car dearer"); assert.deepEqual(bg.lineNow(b, m, soon), { price: old, was: old, today, change: Math.round(((today - old) * 100) / old) });
    const after = end + 3_600_000, now = ds.listPrice(id, m, after); assert.equal(bg.askOf(s, id, m, after).price, now); assert.equal(bg.lineNow(b, m, after).price, now); assert.notEqual(now, old);
    // Bought with the list, on a day this car is there.
    let day = taken; while (!ev.evToday(id, dayOf(day)).includes(m) || day < turn(id)) day += 86_400_000; if (day < end) { const a = bg.askOf(s, id, m, day); refuses("price", () => run(s, "evBuy", { id: "n", model: m, price: a.price + 10 }, day)); const out = run(s, "evBuy", { id: "n", model: m, price: a.price }, day).state, c = out.cars.at(-1)!; assert.equal(out.coins, 5e6 - a.price); assert.equal(c.promo ?? 0, dearer ? 0 : Math.ceil(100 - (a.price * 100) / old)); assert.ok(readBackup(makeBackup(out, day), day));
      const p = marketPays(out, c, day); assert.ok(p.coins < a.price, "no profit in selling it again"); }
  }
  const s = run(game(), "takeBrochure", { brand: "byd", place: "room" }, OPEN).state, bare = structuredClone(s); delete (bare.bag.items[0] as Partial<bg.BrochureItem>).at; assert.equal(upgradeSave(bare, OPEN + 5).bag.items[0].at, OPEN + 5, "a list without a day counts from now");
});
test("rare guests: seldom, the same however often you look, and their number stays in the contacts", () => {
  assert.equal(sec.secrets.length, 4); const all = [...sec.secrets.map((x) => x.id), ...members.map((m) => m.id)]; assert.equal(new Set(all.map(sec.numberOf)).size, all.length); for (const id of all) assert.match(sec.numberOf(id), /^GG-\d{4}-\d{4}$/);
  for (const x of sec.secrets) { assert.ok(x.chance >= 2 && x.chance <= 5 && cat.validLook(x.look)); let n = 0; for (let i = 0; i < 20_000; i++) if (sec.comes(i * 7919, `kopdar:${i % 300}`, x)) n++; assert.ok(Math.abs(n / 200 - x.chance) < 0.7, `${x.id} ${n / 200}`); const g = sec.secretGarage(x.id); assert.equal(conflicts(g).size, 0, x.id); assert.equal(g.cars.length, 4); g.cars.forEach((c) => { cat.carModel(c.model); if (c.rim) cat.rim(c.rim); }); assert.ok(g.cars.every((c) => !ev.evModel(c.model)), "the electric races have cars of their own"); }
  const SUNMORI = Date.UTC(2027, 1, 7, 12), base = game({ level: 9, xp: cat.xpFor(9), tutorial: TUTORIAL_DONE }), at = (seed: number, s = base) => { const y = structuredClone(s); y.phone.seed = seed; return y; }, n = meetNow(SUNMORI)!.n, joined = run(base, "joinMeet", { n, car: base.cars[0].id }, SUNMORI).state;
  assert.equal(sec.secretHere(base, "cafe", SUNMORI), null, "nobody before you are there"); let seed = 1; while (!sec.secretHere(at(seed, joined), "cafe", SUNMORI)) seed++; const s = at(seed, joined), here = sec.secretHere(s, "cafe", SUNMORI)!, who = here.who.id; assert.equal(here.key, `sunmori:${n}`); assert.ok(!here.talked);
  refuses("gone", () => run(s, "saveContact", { who }, SUNMORI)); refuses("gone", () => run(s, "meetSecret", { who: all.find((x) => x !== who)!, spot: "cafe" }, SUNMORI)); refuses("gone", () => run(s, "seeSecret", { who }, SUNMORI));
  const met = run(s, "meetSecret", { who, spot: "cafe" }, SUNMORI).state; assert.ok(sec.secretHere(met, "cafe", SUNMORI)!.talked); assert.ok(!du.friendsNow(met).some((b) => b.id === who)); const kept = run(met, "saveContact", { who }, SUNMORI).state; assert.deepEqual(kept.phone.list, [{ id: who, no: sec.numberOf(who), where: "sunmori", at: SUNMORI }]); assert.equal(run(kept, "saveContact", { who }, SUNMORI).state.phone.list.length, 1); assert.ok(du.friendsNow(kept).some((b) => b.id === who)); assert.equal(sec.secretHere(kept, "cafe", SUNMORI)!.who.id, who);
  const seen = run(run(kept, "seeSecret", { who }, SUNMORI).state, "seeSecret", { who }, SUNMORI).state; assert.equal(seen.phone.visits[who].n, 1); assert.equal(run(seen, "seeSecret", { who }, SUNMORI + 86_400_000).state.phone.visits[who].n, 2); const got = run(seen, "stampSecret", { who }, SUNMORI).state; assert.equal(got.coins - seen.coins, sec.STAMP.coins); assert.equal(got.credits - seen.credits, sec.STAMP.credits); assert.equal(run(got, "stampSecret", { who }, SUNMORI).state.coins, got.coins);
  assert.ok(readBackup(makeBackup(got, SUNMORI), SUNMORI)); const p = got.phone; for (const bad of [{ ...p, list: [] }, { ...p, list: [...p.list, p.list[0]] }, { ...p, list: [{ ...p.list[0], no: "0812-3456-7890" }] }, { ...p, stamps: ["x"] }, { ...p, seed: 0.5 }, { ...p, met: { key: "x", who: "x" } }]) assert.equal(sec.isPhone(bad), false);
  // Somebody from the meets, and the motor show with a ticket.
  const pal = guestsAt(meetNow(SUNMORI)!)[0].m.id; refuses("gone", () => run(joined, "saveContact", { who: pal }, SUNMORI)); const known = structuredClone(joined); known.kopdar.friends[pal] = 1; assert.equal(run(known, "saveContact", { who: pal }, SUNMORI).state.phone.list[0].where, "cafe"); known.kopdar.entry!.talked = [pal]; assert.equal(run(known, "saveContact", { who: pal }, SUNMORI).state.phone.list[0].where, "sunmori");
  let k = 1; while (!sec.secretHere(at(k, atShow(OPEN)), "fair", OPEN)) k++; const show = at(k, atShow(OPEN)), star = sec.secretHere(show, "fair", OPEN)!; assert.equal(sec.whereOf(star.key), "fair"); assert.equal(sec.secretHere({ ...show, fair: { ...show.fair, ticket: "" } }, "fair", OPEN), null);
  const old = structuredClone(got) as Partial<State>; delete old.phone; const now = upgradeSave(old as State, SUNMORI).phone; assert.deepEqual(now, sec.newPhone(now.seed));
});

/** Drives an open race with a driver of the computer in your car. */
const raceMoves = (s: State, skill: number) => { const o = s.nascar.open!, t = nc.trackOf(s.nascar.career[o.d]).id; return sim.botMoves(t, o.spec, nc.fieldOf(o.d, t, o.seed), o.seed, nc.diffOf(o.d).slot, skill); };
const rich = (): State => { const s = game(); s.lot = 2; s.coins = 5_000_000; s.credits = 500; return s; };
test("nascar: every track is a closed lap that nobody crosses, with room for fifteen boxes", () => {
  for (const t of sim.tracks) { const x = sim.loopOf(t.id), a = x.line[0], b = x.line.at(-1)!, turn = x.bends.reduce((sum, y) => sum + (y.side * (y.to - y.from)) / y.r, 0);
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 1.5, `${t.id} closes`); assert.ok(Math.abs(turn + 2 * Math.PI) < 0.06, `${t.id} goes round once, to the left`); assert.ok((x.pit.to - x.pit.from - 25) / 14 > 4.5, `${t.id} boxes`); assert.ok((t.laps - 1) / t.laps < sim.RACE.tank, `${t.id} fuel`);
    for (let i = 0; i < x.lap; i += 5) for (let k = i + 45; k < x.lap && k < i + x.lap - 45; k += 5) assert.ok(Math.hypot(x.line[i].x - x.line[k].x, x.line[i].z - x.line[k].z) > 26, `${t.id} ${i} ${k}`); }
  assert.ok(sim.loopOf("valley").bends.some((b) => b.side === 1) && sim.tracks.filter((t) => t.bump).length === 1); assert.equal(new Set(sim.tracks.map((t) => t.kind)).size, 8);
  for (let k = 1; k <= 9; k++) assert.equal(new Set(nc.calendar(k)).size, nc.ROUNDS);
});
test("nascar: a race is the same when it is driven again, and a better car or driver does better", () => {
  const me = nc.specOf(nc.NO_NASCAR, { model: "nc-camaro", up: {} }), full = nc.specOf({ crew: { tires: 3, fuel: 3, jack: 3, chief: 3 }, coach: "ines", stat: { steady: 100, draft: 100, corner: 100, nerve: 100 } }, { model: "nc-mustang", up: Object.fromEntries(nc.upgrades.map((u) => [u.id, nc.MAX_UP])) });
  const at = (d: nc.Diff, spec: sim.Spec, skill: number) => ["sun", "crater", "valley", "super"].map((t, i) => { const f = nc.fieldOf(d, t, i + 4), moves = sim.botMoves(t, spec, f, i + 4, nc.diffOf(d).slot, skill), r = sim.driveRace(t, spec, f, i + 4, nc.diffOf(d).slot, moves); assert.ok(sim.areMoves(moves) && r.over && r.tick < sim.RACE.hz * 200, t); return r.place; }).reduce((a, b) => a + b, 0) / 4;
  assert.ok(at("easy", me, 0.85) <= 3, "an easy race can be won in the first car"); const base = at("hard", me, 0.7), best = at("hard", full, 0.95); assert.ok(base >= 9, `a plain car does not win on hard: ${base}`); assert.ok(best <= 2.5, `a finished car does: ${best}`);
  let late = 0; for (let seed = 1; seed <= 400; seed++) if (sim.newRace(sim.loopOf("sun"), me, [], seed, 0).extra) late++; assert.ok(Math.abs(late / 400 - sim.RACE.overtime) < 0.07, `${late}`);
  const seed = Array.from({ length: 60 }, (_, i) => i + 1).find((k) => sim.newRace(sim.loopOf("pine"), me, [], k, 0).extra)!, f = nc.fieldOf("easy", "pine", seed), r = sim.driveRace("pine", me, f, seed, 7, sim.botMoves("pine", me, f, seed, 7, 0.8)); assert.ok(r.overtime && r.laps === sim.track("pine").laps + 1); assert.ok(r.cars.every((c) => !c.best || c.best > 10 * sim.RACE.hz), "the roll to the line after the yellow flag is no lap");
  assert.equal(sim.driveRace("crater", me, nc.fieldOf("easy", "crater", 3), 3, 7, []).place, 15); assert.ok(!sim.areMoves([5, 9]) && !sim.areMoves([5, 1, 4, 1]) && !sim.areMoves([1]));
});
test("nascar: the first car opens everything, and only once", () => {
  let s = rich(); const buy = (model: string, id = model) => run(s, "nascarBuy", { id, model }, T);
  refuses("nascar_first", () => buy("nc-mustang")); refuses("nascar_first", () => run(s, "nascarHire", { role: "tires", to: 1 }, T)); refuses("nascar_first", () => run(s, "nascarCoach", { id: "walt" }, T)); refuses("nascar_first", () => run(s, "nascarStart", { id: "r", d: "easy", car: "x", seed: 1 }, T)); refuses("gone", () => buy("nc-camaro-gold")); refuses("gone", () => buy("nc-d-colt"));
  assert.equal(Math.min(...nc.stockCars.map((c) => c.price)), nc.kindOf(nc.FIRST).price); assert.equal(nc.gallery.length, 8);
  const coins = s.coins; s = buy("nc-camaro").state; assert.equal(coins - s.coins, 5_000); assert.equal(buy("nc-camaro", "again").state.nascar.cars.length, 1); s = buy("nc-ram").state;
  // They stand in the garage, and take room like every other car.
  assert.ok(s.nascar.cars.some((c) => c.place) && conflicts(s).size === 0); const spot = s.nascar.cars[0].place!; refuses("layout", () => run(s, "saveLayout", { places: { [s.cars[0].id]: spot } }, T)); assert.equal(run(s, "saveLayout", { places: { "nc-camaro": null } }, T).state.nascar.cars[0].place, null);
  // Upgrades go one by one, and each one helps.
  for (const u of nc.upgrades) for (let to = 1; to <= nc.MAX_UP; to++) { const was = nc.specOf(s.nascar, s.nascar.cars[0]), price = nc.upPrice("camaro", u.id, to - 1)!, had = s.coins; s = run(s, "nascarUp", { car: "nc-camaro", part: u.id, to }, T).state; assert.equal(had - s.coins, price); assert.notDeepEqual(nc.specOf(s.nascar, s.nascar.cars[0]), was); assert.equal(run(s, "nascarUp", { car: "nc-camaro", part: u.id, to }, T).state.coins, s.coins); }
  assert.equal(nc.rating(s.nascar.cars[0]), 98); refuses("max", () => run(s, "nascarUp", { car: "nc-camaro", part: "engine", to: 6 }, T)); refuses("max", () => run(s, "nascarUp", { car: "nc-ram", part: "engine", to: 2 }, T));
  for (const r of nc.roles) s = run(s, "nascarHire", { role: r.id, to: 1 }, T).state; refuses("max", () => run(s, "nascarHire", { role: "chief", to: 3 }, T)); const plain = nc.costOf({ crew: {}, coach: "" }, "easy", "sun").total; s = run(s, "nascarCoach", { id: "ines" }, T).state; assert.equal(nc.statNow(s.nascar, "corner"), 25); assert.ok(nc.costOf(s.nascar, "easy", "sun").total > plain);
  assert.ok(readBackup(makeBackup(s, T), T)); for (const spoil of [(x: State) => { x.nascar.cars.shift(); }, (x: State) => { x.nascar.crew.tires = 9; }, (x: State) => { x.nascar.cups["easy:sun:4"] = 1; }, (x: State) => { x.nascar.career.easy.crowns.push("me"); }, (x: State) => { x.nascar.coach = "nobody"; }]) { const bad = structuredClone(s); spoil(bad); assert.equal(readBackup(makeBackup(bad, T), T), null); }
});
test("nascar: prizes and costs go up with place, track and difficulty", () => {
  for (const t of sim.tracks) nc.diffs.forEach((x, i) => { const p = Array.from({ length: 15 }, (_, k) => nc.prizeOf(x.id, t.id, k)); for (const [a, b] of [[0, 1], [1, 2], [2, 3]]) assert.ok(p[a].coins > p[b].coins && p[a].credits > p[b].credits && p[a].xp > p[b].xp && p[a].bonus > p[b].bonus); const low = nc.diffs[i - 1]; if (low) { const q = nc.prizeOf(low.id, t.id, 0); assert.ok(p[0].coins > q.coins && p[0].credits > q.credits && p[0].xp > q.xp && nc.costOf(nc.NO_NASCAR, x.id, t.id).total > nc.costOf(nc.NO_NASCAR, low.id, t.id).total && x.title.coins > low.title.coins); } assert.ok(p[2].coins + p[2].bonus > nc.costOf({ crew: { tires: 3, fuel: 3, jack: 3, chief: 3 }, coach: "guntur" }, x.id, t.id).total, `${x.id} ${t.id}: the podium pays for the race`); });
});
test("nascar: a season for every difficulty, a trophy for every podium, and a gold car for the champion", () => {
  let s = run(rich(), "nascarBuy", { id: "car", model: "nc-camaro" }, T).state; const start = (d: nc.Diff, id: string, seed: number) => run(s, "nascarStart", { id, d, car: "car", seed }, T);
  const cost = nc.costOf(s.nascar, "easy", nc.calendar(1)[0]).total, before = s.coins; s = start("easy", "r0", 1).state; assert.equal(before - s.coins, cost); refuses("nascar_open", () => start("hard", "h0", 1)); assert.equal(start("easy", "r0", 1).state.coins, s.coins, "a race is paid once");
  // The champion is worked out from real races; a very good car keeps this short.
  for (const u of nc.upgrades) s.nascar.cars[0].up[u.id] = 5; let last: ReturnType<typeof run> | undefined;
  for (let i = 0; i < nc.ROUNDS; i++) { if (i) s = start("easy", `r${i}`, i * 7 + 1).state; const o = s.nascar.open!; s.nascar.open!.spec = nc.specOf(s.nascar, s.nascar.cars[0]); last = run(s, "nascarFinish", { id: o.id, moves: raceMoves(s, 0.95) }, T); const x = last.nascar!; assert.equal(x.round, i); assert.equal(last.state.coins - s.coins >= x.prize.coins + x.prize.bonus, true); assert.equal(run(last.state, "nascarFinish", { id: o.id, moves: [] }, T).state.coins, last.state.coins, "and pays once"); s = last.state; }
  const n = s.nascar, end = last!.nascar!; assert.equal(end.final?.champion, "me"); assert.equal(end.final?.car, "nc-camaro-gold"); assert.ok(nc.ownsStock(n, "nc-camaro-gold")); assert.deepEqual([n.career.easy.season, n.career.easy.round, n.career.easy.runs, n.career.easy.log.length], [2, 0, 8, 8]); assert.deepEqual([n.career.hard.runs, n.career.medium.runs, n.career.hard.season], [0, 0, 1]);
  assert.equal(nc.titlesOf(n, "easy"), 1); assert.ok(hasTitle(s, titles.find((x) => x.id === "nascar-easy")!) && !hasTitle(s, titles.find((x) => x.id === "nascar-hard")!)); const mine = nc.myTrophies(n); assert.equal(mine[0].metal, "world"); assert.equal(mine.reduce((k, x) => k + (x.metal === "world" ? 0 : x.n), 0) + nc.drivers.reduce((k, x) => k + Object.values(n.career.easy.foes[x.id] ?? {}).reduce((a, b) => a + b, 0), 0), 24, "three trophies for every race");
  assert.equal(nc.goldFor({ cars: nc.gallery.filter((m) => nc.isGold(m)).map((model) => ({ id: model, model, place: null, up: {} })) }, "nc-ram"), null); assert.equal(nc.goldFor(n, "nc-camaro"), "nc-mustang-gold");
  const back = readBackup(makeBackup(s, T), T)!.state; assert.deepEqual(back.nascar, s.nascar); const old = structuredClone(s) as Partial<State>; delete old.nascar; assert.deepEqual(upgradeSave(old as State, T).nascar, nc.NO_NASCAR);
  const colt = nc.driver("colt"), r = nc.recordOf(nc.NO_NASCAR, "colt"); assert.deepEqual([r.starts, r.first, r.second, r.third, r.titles], [colt.starts, ...colt.won, colt.titles]); assert.equal(new Set(nc.drivers.map((x) => x.livery.no)).size, 14); assert.equal(nc.stockModels.length, 22);
});

const f1Moves = (s: State, skill: number) => { const o = s.f1.open!, t = fo.f1TrackOf(s.f1.career[o.d]).id; return sim.botMoves(t, o.spec, fo.f1Field(o.d, t, o.seed), o.seed, fo.f1Diff(o.d).slot, skill); };
test("f1: eight circuits that nobody crosses, with room for twelve boxes, in every season", () => {
  assert.equal(sim.circuits.length, 8); assert.equal(new Set(sim.circuits.map((t) => t.look)).size, 8);
  for (const t of sim.circuits) { const x = sim.loopOf(t.id), a = x.line[0], b = x.line.at(-1)!, turn = x.bends.reduce((sum, y) => sum + (y.side * (y.to - y.from)) / y.r, 0);
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 1.5, `${t.id} closes`); assert.ok(Math.abs(Math.abs(turn) - 2 * Math.PI) < 0.06, `${t.id} goes round once`); assert.ok((x.pit.to - x.pit.from - 25) / 11 > 5, `${t.id} boxes`);
    for (let i = 0; i < x.lap; i += 5) for (let k = i + 45; k < x.lap && k < i + x.lap - 45; k += 5) assert.ok(Math.hypot(x.line[i].x - x.line[k].x, x.line[i].z - x.line[k].z) > 26, `${t.id} ${i} ${k}`); }
  for (let k = 1; k <= 9; k++) assert.equal(new Set(fo.f1Calendar(k)).size, fo.F1_ROUNDS);
});
test("f1: a race is the same when it is driven again, a better car does better, and Boost and the stop count", () => {
  const me = fo.f1Spec("haas", {}), full = fo.f1Spec("ferrari", Object.fromEntries(fo.f1Upgrades.map((u) => [u.id, fo.F1_MAX])));
  const drive = (d: fo.F1Diff, t: sim.TrackId, i: number, spec: sim.Spec, skill: number, change = (m: number[]) => m) => { const f = fo.f1Field(d, t, i), slot = fo.f1Diff(d).slot, moves = change(sim.botMoves(t, spec, f, i, slot, skill)), r = sim.driveRace(t, spec, f, i, slot, moves); assert.ok(sim.areMoves(moves) && r.over && !r.overtime && r.tick < sim.RACE.hz * 220, t); return r; }, place = (r: sim.Race) => sim.resultOf(r, sim.ERS.late).findIndex((y) => y.who === sim.ME) + 1;
  const at = (d: fo.F1Diff, spec: sim.Spec, skill: number) => (["park", "dune", "harbor"] as const).map((t, i) => place(drive(d, t, i + 4, spec, skill))).reduce((a, b) => a + b, 0) / 3;
  assert.ok(at("easy", me, 0.8) <= 2, "an easy race can be won in the cheapest car"); const base = at("hard", me, 0.7), best = at("hard", full, 0.95); assert.ok(base >= 6, `a plain car does not win on hard: ${base}`); assert.ok(best <= 2.5, `a finished car does: ${best}`);
  const without = (code: number) => (m: number[]) => m.filter((_, i) => m[i - (i % 2) + 1] !== code), a = drive("easy", "speed", 9, me, 0.7), b = drive("easy", "speed", 9, me, 0.7, without(sim.BOOST)); assert.ok(a.cars[sim.ME].charge < 1 && a.tick < b.tick + 30, `Boost is worth pressing: ${a.tick} and ${b.tick}`);
  const lazy = drive("easy", "park", 5, me, 0.8, without(sim.PIT)); assert.equal(lazy.cars[sim.ME].stops, 0); assert.ok(place(lazy) > 6, `no stop, no podium: ${place(lazy)}`);
});
test("f1: any of the eleven opens the career, upgrades are for good, and a save keeps it all", () => {
  let s = rich(); const buy = (model: string, id = model) => run(s, "f1Buy", { id, model }, T); assert.equal(fo.f1Gallery.length, 12); const prices = fo.f1Cars.slice(0, 11).map((c) => c.price); assert.deepEqual(prices, [...new Set(prices)].sort((a, b) => a - b), "from the cheapest up"); assert.equal(fo.f1Cars[0].id, fo.FIRST_F1); assert.equal(new Set(fo.f1Models).size, 23);
  for (let i = 1; i < 11; i++) assert.ok(fo.f1Rating(fo.f1Cars[i].id, {}) > fo.f1Rating(fo.f1Cars[i - 1].id, {}));
  refuses("f1_first", () => run(s, "f1Start", { id: "r", d: "easy", car: "x", seed: 1 }, T)); refuses("gone", () => buy(fo.CHAMP)); refuses("gone", () => buy("f1-d-odin")); refuses("coins", () => run({ ...s, coins: 14_999 }, "f1Buy", { id: "a", model: "f1-haas" }, T));
  const coins = s.coins; s = buy("f1-haas").state; assert.equal(coins - s.coins, 15_000); assert.equal(buy("f1-haas", "again").state.f1.cars.length, 1); s = buy("f1-ferrari").state; assert.ok(s.f1.cars.some((c) => c.place) && conflicts(s).size === 0); assert.equal(run(s, "saveLayout", { places: { "f1-haas": null } }, T).state.f1.cars[0].place, null); refuses("layout", () => run(s, "saveLayout", { places: { [s.cars[0].id]: s.f1.cars[0].place! } }, T));
  for (const u of fo.f1Upgrades) for (let to = 1; to <= fo.F1_MAX; to++) { const was = fo.f1SpecOf(s.f1.cars[0]), price = fo.f1UpPrice("haas", u.id, to - 1)!, had = s.coins; s = run(s, "f1Up", { car: "f1-haas", part: u.id, to }, T).state; assert.equal(had - s.coins, price); assert.notDeepEqual(fo.f1SpecOf(s.f1.cars[0]), was); assert.equal(run(s, "f1Up", { car: "f1-haas", part: u.id, to }, T).state.coins, s.coins); }
  refuses("max", () => run(s, "f1Up", { car: "f1-haas", part: "engine", to: 6 }, T)); refuses("max", () => run(s, "f1Up", { car: "f1-ferrari", part: "engine", to: 2 }, T)); assert.deepEqual(s.f1.cars[1].up, {});
  assert.deepEqual(readBackup(makeBackup(s, T), T)!.state.f1, s.f1); for (const spoil of [(x: State) => { x.f1.cars[0].up.engine = 9; }, (x: State) => { x.f1.cars[0].model = "f1-d-odin"; }, (x: State) => { x.f1.cups["easy:park:4"] = 1; }, (x: State) => { x.f1.cups["easy:sun:1"] = 1; }, (x: State) => { x.f1.career.easy.crowns.push("me"); }, (x: State) => { x.f1.cars[1].id = x.f1.cars[0].id; }]) { const bad = structuredClone(s); spoil(bad); assert.equal(readBackup(makeBackup(bad, T), T), null, String(spoil)); }
  const old = structuredClone(s) as Partial<State>; delete old.f1; assert.deepEqual(upgradeSave(old as State, T).f1, fo.newF1());
});
test("f1: everybody who finishes is paid, and place, circuit and difficulty raise the prize", () => {
  for (const t of sim.circuits) fo.f1Diffs.forEach((x, i) => { const p = Array.from({ length: fo.F1_CARS }, (_, k) => fo.f1Prize(x.id, t.id, k)), all = p.map((y) => y.finish + y.coins + y.bonus), cost = fo.f1Cost(x.id, t.id, {}).total; assert.ok(p.every((y) => y.finish > 0)); for (let k = 1; k < all.length; k++) assert.ok(all[k - 1] > all[k]); assert.ok(p[0].bonus > p[1].bonus && p[1].bonus > p[2].bonus && p[3].bonus === 0 && p[0].credits > p[1].credits && p[1].credits > p[2].credits); assert.ok(all[2] > cost, `${x.id} ${t.id}: the podium pays for the race`); assert.ok(all[fo.F1_CARS - 1] > cost * 0.6, "the last place gets most of it back"); const low = fo.f1Diffs[i - 1]; if (low) { const q = fo.f1Prize(low.id, t.id, 0); assert.ok(all[0] > q.finish + q.coins + q.bonus && p[0].credits > q.credits && cost > fo.f1Cost(low.id, t.id, {}).total && x.title.coins > low.title.coins); } });
});
test("f1: a season on every difficulty, trophies for the first three, and the special car for the champion", () => {
  let s = run(rich(), "f1Buy", { id: "car", model: "f1-ferrari" }, T).state; const start = (d: fo.F1Diff, id: string, seed: number) => run(s, "f1Start", { id, d, car: "car", seed }, T);
  const cost = fo.f1Cost("easy", fo.f1Calendar(1)[0], {}).total, before = s.coins; s = start("easy", "r0", 1).state; assert.equal(before - s.coins, cost); refuses("f1_open", () => start("hard", "h0", 1)); assert.equal(start("easy", "r0", 1).state.coins, s.coins, "a race is paid once");
  let last: ReturnType<typeof run> | undefined; const season = (from: number) => { for (let i = from; i < fo.F1_ROUNDS; i++) { if (!s.f1.open) s = start("easy", `r${s.f1.career.easy.runs}`, i * 7 + 1).state; const o = s.f1.open!; last = run(s, "f1Finish", { id: o.id, moves: f1Moves(s, 0.95) }, T); const x = last.f1!; assert.equal(x.round, i); assert.ok(last.state.coins - s.coins >= x.prize.finish + x.prize.coins + x.prize.bonus); assert.equal(run(last.state, "f1Finish", { id: o.id, moves: [] }, T).state.coins, last.state.coins, "and pays once"); s = last.state; } };
  season(0); const n = s.f1, end = last!.f1!; assert.equal(end.final?.champion, "me"); assert.equal(end.final?.car, fo.CHAMP); assert.ok(fo.ownsF1(n, fo.CHAMP)); assert.deepEqual([n.career.easy.season, n.career.easy.round, n.career.easy.runs, n.career.easy.log.length, n.career.hard.runs, n.career.medium.runs], [2, 0, 8, 8, 0, 0]);
  assert.equal(fo.f1Titles(n, "easy"), 1); assert.ok(hasTitle(s, titles.find((x) => x.id === "f1-easy")!) && !hasTitle(s, titles.find((x) => x.id === "f1-hard")!)); const mine = fo.myF1Trophies(n), podium = (l: fo.F1Trophy[]) => l.reduce((k, x) => k + (typeof x.metal === "number" ? x.n : 0), 0); assert.deepEqual(mine.slice(0, 2).map((x) => x.key), ["world", "champ:easy"]);
  assert.equal(podium(mine) + fo.f1Drivers.reduce((k, x) => k + podium(fo.f1TrophiesOf(n, x.id)) - podium(fo.f1TrophiesOf(fo.newF1(), x.id)), 0), 24, "three trophies for every race"); assert.deepEqual(readBackup(makeBackup(s, T), T)!.state.f1, s.f1);
  // The second title: the car is there already, so it pays coins. The career just goes on.
  s.f1.career.easy.round = 7; s.f1.career.easy.runs = 15; s.f1.career.easy.points = { me: 170 }; s.f1.career.easy.wins = { me: 6 }; s = start("easy", "z", 3).state; const had = s.coins; last = run(s, "f1Finish", { id: "z", moves: f1Moves(s, 0.9) }, T); assert.equal(last.f1!.final?.instead, fo.NO_CHAMP); assert.ok(last.state.coins - had >= fo.NO_CHAMP + fo.f1Diff("easy").title.coins); assert.equal(last.state.f1.career.easy.season, 3); assert.equal(last.state.f1.cars.length, 2);
  const x = fo.f1Driver("ruben"), r = fo.f1Record(fo.newF1(), "ruben"); assert.deepEqual([r.starts, r.first, r.second, r.third, r.titles], [x.starts, ...x.won, x.titles]); assert.equal(new Set(fo.f1Drivers.map((y) => y.kind)).size, 11); for (const y of fo.f1Drivers) assert.ok(Object.values(fo.upsOf(y.id)).every((v) => v >= 0 && v <= fo.F1_MAX));
});

test("every stock car has a shape of its own kind", async () => {
  const { kindIn } = await import("../../scripts/nascar/body.js"), n = await import("./nascar.ts");
  for (const m of n.stockModels) assert.equal(kindIn(m), n.stockModel(m).kind, m);
});
