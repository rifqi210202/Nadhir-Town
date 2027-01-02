// All rules of the game as plain functions: (state, input, now) in, changes out. No browser, no clock, no storage.
// The local save uses it today. The server can run the same file later.
import { seasonPay } from "./climate.ts";
import { ARISAN, arisanCall, canDraw, drawOf, ME, newArisan, potOf as jarOf, type Arisan, type Group } from "./arisan.ts";
import { chorePay, cornerOf, KIOSK, newShelf, refill, settleShelf, type Kiosk, type Shelf } from "./kiosk.ts";
import { firstName, goodName, nameIds, NAMES, ownsShop, shopIds, tidy, type NameId, type Names, type ShopId } from "./names.ts";
import { newTouring, payFor, styleOf, touringCall, type Convoy, type StyleId, type Touring } from "./touring.ts";
import { bayTime, refitPrice, specialOf, suits } from "./bays.ts";
import * as cat from "./catalog.ts";
import { duelPaid, duelPays, duelPrize, duelRace, DUEL, formAfter, isBuddy, NO_DUELS, type Duels } from "./duel.ts";
import { DARE, dareNow, darePrize, dareRace, dareSeed } from "./dare.ts";
import { EXPO, expoNow, expoOf, expoPlace, type ExpoEntry } from "./expo.ts";
import { asks, demand, forGems, MARKET, offers, pushOf, tickOf } from "./market.ts";
import { boughtKey, CLEAR, crosses, goodsAt, GOODS, greens, isHit, trailNow, type GoodId, type Pack, type Stop as TrailStop } from "./trail.ts";
import { betNow, bettorsIn, carOf } from "./bet.ts";
import { CHORES, choresOn, HEARTS, helpedAt, neighbors } from "./hood.ts";
import { AGAIN, insteadOf, modeOf, racerOf, storyRace, type ModeId, type Prize, type StoryRace } from "./story.ts";
import { cleanPal, type Pal } from "./share.ts";
import { dayGift, giftCar, monthGift } from "./login.ts";
import { dealerNow } from "./dealer.ts";
import { evModel, evToday } from "./ev.ts";
import { isSportDealer, sportToday } from "./sport.ts";
import { gasToday, isGasDealer, plainBrand } from "./ice.ts";
import { dealerOf, drivesLeft, FERRARI, isDealer, markOf, NO_TRIALS, TRIAL, type Trials, serviceBill, servesHere, stockOf, tradeIn, type Line, type Swap } from "./dealership.ts";
import { careFor, DEALER_CHARGE, freePlugs, HOME, isElectric, isPlug, NEW_POWER, plugsIn, speedOf, stationGems, type Plug, type Power, type SpeedId, tokens } from "./charge.ts";
import { AUCTION, isSpan, isStart, liveNow, lotCar, mineNow, readLot, sessionOf, slotsLeft, valueOf, yours, YOU, type Live, type Mine, type SpanId, type StartId } from "./auction.ts";
import { dig, finds, isKind, JUNK, kinds, lacks, progress, searches, spareCount, spares, yardNow, type Count, type Dug, type PartKind, type Project } from "./junkyard.ts";
import { questNow, weekly } from "./quest.ts";
import { taskXp, tasksOn } from "./tasks.ts";
import { FREE_PLATE, readPlate } from "./plates.ts";
import { canWash, mud, WASH, washPay } from "./wash.ts";
import { isPrint, livery, PRINTS, readOwn, type Print } from "./livery.ts";
import { CHAMP, champId, champRace, league, NO_CHAMP, orderOf, over, placeOf, roundPay, runNow, tableOf, type Champ, type Run as Season } from "./champ.ts";
import * as biz from "./biz.ts";
import { canSave, contactOf, isSecret, newPhone, numberOf, secret, secretHere, STAMP, whereOf, type Phone, type Spot as Visit } from "./secret.ts";
import { askOf, EMPTY_BAG, given, type Bag, type BrochureItem } from "./bag.ts";
import { BOOTH_QUIZ, boothsLeft, couponOf, prizeFor as boothPrize, quizDone, rightAnswers, type Prize as BoothPrize } from "./boothquiz.ts";
import { askRaise, affords, HRD, monthOf, NO_HRD, offerPay, raised, serviceCut, shopAt, usual, type Hrd, type Shop, type PayTalk } from "./hrd.ts";
import { couponFor, dealOf, type Coupon, FAIR, fairAt, fairSwap, guestsOf, hasTicket, hiredNow, isBooth, lineupOf, nextGift, NO_FAIR, shiftsLeft, ticketPrice, wage, type FairWork, type Gift } from "./fair.ts";
import { boardOk, boards, cleanBoard, FAIR_SHOP, gotFrom, lockOn, NO_STICKERS, owns, priceOf, shopOf, STICK, sticker, type Board, type Stickers, type Stuck } from "./stickers.ts";
import { canDream, choices, DREAM, dream, dreamPay, dreamsOf, dreamStars, doneOn, startLook, wrongIn, type DreamKey, type Dreams, type Dress, type Framed } from "./dream.ts";
import { bondGift, CELEB, celebNow, celebPay, nextVisit, starsOf, type Celebs } from "./celeb.ts";
import { arrive, bookPage, cityStamp, firstPassport, NO_PASSPORT, stampSpot, stampPage, trailPlace, wasAt, type Passport } from "./passport.ts";
import { canShoot, NO_ALBUM, page as albumPage, pageState, paste, type Album, type Shot } from "./album.ts";
import { carSet, setState } from "./sets.ts";
import { medalOf, NO_TIRES, pressesOf, tireClass, tirePay, TIRES, tiresLeft, totalOf, type TireResult, type Tires } from "./tires.ts";
import { NO_POT, nextSpot, POT, potId, potOf, potRace, table, usedOn, type OpenPot, type Pot, type Spot } from "./pot.ts";
import { cup, judgePrix, NO_PRIX, PRIX, prixNow, prixPay, rivalAt, trackFor, worthOf, type Prix, type PrixVerdict } from "./prix.ts";
import { dayNumber, arrival, bondOf, contacts, entryAt, guestsAt, KOPDAR, meetNow, NO_CLUB, rankOf, type Club, type Topic } from "./kopdar.ts";
import * as ov from "./oval.ts";
import * as nc from "./nascar.ts";
import * as fo from "./f1.ts";
import { areMoves as areRaceMoves, driveRace as driveStock, ERS, ME as STOCK_ME, resultOf as stockOrder } from "./nascar-sim.ts";
import * as sr from "./strip.ts";
import * as dy from "./dyno.ts";
import * as ins from "./insure.ts";
import * as sc from "./school.ts";
import * as tx from "./taxi.ts";
import * as tv from "./travel.ts";
import * as am from "./ambulance.ts";
import * as tk from "./trucks.ts";
import * as ak from "./angkot.ts";
import * as cw from "./carwash.ts";
import * as au from "./audio.ts";
import * as ti from "./interior.ts";
import * as ac from "./ac.ts";
import * as sj from "./sidejob.ts";
import * as rp from "./repair.ts";
import * as vt from "./volt.ts";
import * as st from "./staff.ts";
import { fineOf, newTax, owed, settleTax, taxSum, type Tax } from "./tax.ts";
import * as bu from "./bus.ts";
import { landInUse, landOf, landRush, lands, plotOf, spotFor, standing, type LandId, type Plot } from "./land.ts";
import { areMoves, DRIFT, driftLeft, driveOf, driveRun, fieldOf, NO_DRIFT, starsFor, track, type Drift, type DriftResult } from "./drift.ts";
import { dragOf, firstStats, money, NO_STATS, tally, type BestId, type Stats } from "./stats.ts";
import { BOWS, bowsFor, dayAt, GIFT, gift, givenOn, giftsLeft, likes, NO_GIFTS, papers, ribbons, tastes, weigh, type GiftResult, type Gifts, type PaperId, type RibbonId } from "./gifts.ts";
import { helps, knowGifts, NO_QUIZ, questionsOf, QUIZ, quizLeft, quizPay, rightOf, type Help, type Quiz, type QuizResult } from "./quiz.ts";
import { crowdOf as levelOf } from "./crowd.ts";
import { billOf, CINEMA, colsOf, crowdOf, film, hotToday, NO_CINEMA, ordersOf, showsLeft, up, type Bill, type Cinema, type Show, type UpId } from "./cinema.ts";
import { NO_SPONSORS, offersNow, reached, slotsAt, SPONSOR, trustOf, takenNow, termsOf, wearer, weekIn, type Deal, type Goal, type Sponsors } from "./sponsor.ts";
import { circleLetter, dealLetter, due, holds, MAIL, NO_MAIL, post, rankLetter, type Mail } from "./mail.ts";
import { gacha, pullCar, type Pay } from "./gacha.ts";
import { spinBox, spinCar, type SpinBoxId, type Spun } from "./spin.ts";
import { goldCars, GOLD, judgeShow, MIDNIGHT, reached as stopsReached, road as prizeRoad, roadNow, rung, SHOW as FIREWORKS, showSeed, yearOf, type ShowResult } from "./party.ts";
import { collect, gain, SEASON, seasonNow, seasonOn } from "./season.ts";
import { earnerIn, full, settleTill, tillSum } from "./till.ts";
import { BENCH, benchNow, benchPay, benchRank, benchRanks, judgeBuild, newBench, type Bench, type BenchResult } from "./bench.ts";
import { callNow, judgeTow, newTow, TOW, towPay, towRank, towRanks, towWait, trucks, type Tow, type TowResult } from "./tow.ts";
import { asksAt, boardAt, fameOf, NO_RENTALS, quote, RENT, rentals, slotsAt as rentSlots, type Lease, type Rentals } from "./rent.ts";
import { forLoft, lofts, settleLoft, spotOf, upstairs, type Loft } from "./loft.ts";
import { mastery, masteryOf, PRIZES } from "./mastery.ts";
import { helpOf, NO_PIT, placesAt, type Pit } from "./pit.ts";
import { crew, fareOf, guest, guestsOn, jobWith, worker, type Seen } from "./people.ts";
import { GOALS, leagueNow, POINTS, prizeFor, weekOf } from "./league.ts";
import { judgeCar, placeIn, showOn, total } from "./show.ts";
import { frame, hasFrame, NEW_PROFILE, newTitles, readPhoto, renameCost, title, hasTitle, type Profile } from "./profile.ts";
import { NO_VIP, spentOn, VIP, vipGifts, vipPay, vipLevel, type Vip } from "./vip.ts";
import { isPictureId } from "./livery.ts";
import { judge, random, type RaceInputs, type Verdict } from "./race.ts";

export type Place = { x: number; y: number; turn: 0 | 90 | 180 | 270 };
/** `rims` are the sets bought for this car, `rim` is the one it wears. Missing means standard. `parts` and `fit` work the same way for the slots in the catalog. */
export type OwnedCar = { id: string; /** Bought at the motor show with this many percent off. It sells for that much less, see fair.ts. */ promo?: number; /** Bought with gems at the market, which pays for it in gems again. */ gems?: true; model: string; paint: string; place: Place | null; rim?: string; rims?: string[]; parts?: string[]; fit?: cat.Fit; engine?: number;
  /** What is in the tank. Missing means full. */ fuel?: number;
  /** Hundredths of a unit that tires with low rolling resistance have saved so far. A whole unit stays in the battery. */ eased?: number;
  /** How dirty it is, from 0 to 100, see wash.ts. Missing means clean. */ dirt?: number;
  /** Since when each part is good, and how many hard races it has seen. Missing means just serviced. */ care?: Partial<Record<cat.CareId, { at: number; races: number }>>;
  /** Levels of the engine parts, and the one part that is being worked on. `run` fits it once its time is up. */ tune?: Partial<Record<cat.TuneId, number>>; work?: { part: cat.TuneId; to: number; startedAt: number; endsAt: number };
  /** At the pump or the workshop until `endsAt`. It is paid for, so it counts as done from then on. */ shop?: { what: "fuel" | "care" | "fix" | "audio" | "interior" | "volt"; /** Where an electric car is charging. */ at?: Plug; startedAt: number; endsAt: number };
  /** Its insurance, and the damage that still waits for the body shop, see insure.ts. */ policy?: ins.Policy; hit?: ins.Hit;
  /** The brands of its new lamps, see volt.ts. */ lamps?: vt.CarLamps;
  /** The brands of its audio parts, see audio.ts. Missing means the radio it came with. */ audio?: au.CarAudio;
  /** The material and color of every part of its cabin that was redone, see interior.ts. */ interior?: ti.CarInterior };
export type OwnedItem = { id: string; item: string; place: Place | null };
export type Run = { id: string; job: string; bay: string; startedAt: number; endsAt: number; expiresAt: number; coins: number; xp: number; /** The employee on it. Missing means a regular worker. */ crew?: string };
/** A car on an errand. It stays listed here until you collect, even after it is back. */
export type Trip = { id: string; delivery: string; car: string; startedAt: number; endsAt: number; coins: number; xp: number; /** Passengers, on a long trip. */ ride?: string[]; /** Somebody rented it, see rent.ts. */ rent?: Lease; /** A road trip with friends, see touring.ts. */ convoy?: Convoy };
export type State = {
  /** Names you gave your businesses, see names.ts. */ names: Names; /** Goods and small jobs of every business, see kiosk.ts. */ kiosk: Kiosk; arisan: Arisan; touring: Touring;
  version: 1; name: string; coins: number; credits: number; xp: number; level: number; lot: number;
  cars: OwnedCar[]; items: OwnedItem[]; runs: Run[]; lastCollected: string[];
  counts: Partial<Record<cat.EventName, number>>; claimed: string[]; tutorial: number;
  /** The last day you took the gift, and how many you took so far. */ daily: { day: string; days: number }; race: { id: string; seed: number; car: string; rival: string; practice: boolean; /** The car is at stake. */ stake?: true; /** Of the car at the start. A part that gets done meanwhile does not count. */ power?: number; /** Employees who came along. */ crew?: string[]; /** One of them saved the fuel. */ free?: true } | null;
  wins: { day: string; by: Record<string, number> };
  /** Fuel in the jerrycan, from prizes. It goes into any car at once and for free. */
  can: number;
  trips: Trip[];
  /** How many racers you have beaten at each place on the map, 0 to 3. */
  street: Record<string, number>;
  /** What happened today, for the daily missions. */
  today: { day: string; /** The level the day began with. It decides which missions there are. Missing in older saves. */ level?: number; counts: Partial<Record<cat.EventName, number>>; claimed: string[] };
  /** The weekly missions: the level the week began with, what happened since, and rewards of older weeks. */
  quest: { week: number; level: number; counts: Partial<Record<cat.EventName, number>>; claimed: string[]; left: { coins: number; credits: number } };
  /** Where each story is. from is the count when this step opened. A missing entry is the first step, counted from zero. */
  chains: Record<string, { step: number; from: number }>;
  room: cat.RoomLook;
  /** The second floor. What stands there has `place: null`, like everything that is not in the garage. */
  loft: Loft;
  /** Floors and walls that were bought or won. */
  styles: string[];
  avatar: cat.Look;
  /** Clothes that were paid for. The free ones are not listed. */
  wardrobe: string[];
  /** Ready-made liveries that were bought, for every car, and the pictures of the player. The pictures themselves are in pictures.ts. */
  liveries: string[]; prints: Print[];
  /** Looks of number plates that were bought, for every car. The white one is free and not in here. */ plates: string[];
  /** The day of the last free mystery box, and the last box opened. */
  box: { day: string; last: string };
  /** When the golden chest was last opened, and by which click. Zero means never. */
  chest: { at: number; last: string };
  /** The Mystery Box with cars: the last spin that was paid, and the car that waits for an answer. */
  spin: { last: string; open: Spun | null };
  /** The gacha: the last pull that was paid, and how many there were. The car goes straight to the garage. */
  gacha: { last: string; pulls: number };
  /** Every model that was ever yours. The gallery keeps them open, also after the car is sold. */
  known: string[];
  /** The car sets whose reward was collected. */
  sets: string[];
  /** The tire changes: how many paid today, and the best times. */
  tires: Tires;
  /** Which photo is where in the album, see album.ts. */
  album: Album;
  /** Places you have been to and their stamps, see passport.ts. */
  passport: Passport;
  /** The town with your own businesses, see biz.ts. */
  business: biz.Business;
  /** The special guests in that town: who is next, and the guest book, see celeb.ts. */
  celeb: Celebs;
  /** The dream cars of the neighbors: the one in your garage, and the wall with the finished ones, see dream.ts. */
  dream: Dreams;
  /** Your cars for rent: the stars so far, and who was served, see rent.ts. */
  rent: Rentals;
  /** The tow truck, and who calls next, see tow.ts. */
  tow: Tow;
  /** The engine bench: who comes next and how well you do, see bench.ts. */
  bench: Bench;
  /** Drift races: records and stars of every course, and the run that is on, see drift.ts. */
  drift: Drift;
  /** Oval races: the best place and lap on every oval, and the race that is on, see oval.ts. */
  oval: ov.Ovals;
  /** The NASCAR career: cars, crew, coach, the three championships and the trophies, see nascar.ts. */
  nascar: nc.Nascar;
  /** The formula career: cars with their upgrades, the three championships and the trophies, see f1.ts. */
  f1: fo.F1State;
  /** Accidents and what insurance did about them, see insure.ts. */
  insure: ins.Insure;
  /** The driving school: the most points per lesson, see school.ts. */
  school: sc.School;
  /** The travel business: your vans, who waits, and the profit so far, see travel.ts. */
  travel: tv.Travel;
  /** Nadh Truck: your trucks for hire, see trucks.ts. */
  fleet: tk.Fleet;
  /** The motor show: your work there and what you bought, see fair.ts. */
  fair: FairWork;
  /** The personnel offices in the EV District, see hrd.ts. */
  hrd: Hrd;
  /** What you took along, see bag.ts. */
  bag: Bag;
  /** The test drives at the petrol dealers today. */
  trials: Trials;
  /** The contacts, and the rare guests you met, see secret.ts. */
  phone: Phone;
  /** The car wash, see carwash.ts. */
  carwash: cw.CarWash;
  /** The car audio shop with its team and its books, see audio.ts. */
  audio: au.AudioShop;
  /** The car interior shop, the same kind of business, see interior.ts. */
  interior: ti.InteriorShop;
  /** The AC shop, see ac.ts. */
  ac: ac.AcShop;
  /** The car electrics shop, see volt.ts. */
  volt: vt.VoltShop;
  /** The car workshop, see repair.ts. */
  repair: rp.RepairShop;
  /** Everybody who works for you: vacancies, moods and payday, see staff.ts. */
  hr: st.Hr;
  /** Side jobs and the talks about their pay, see sidejob.ts. */
  side: sj.Side;
  /** Taxes, see tax.ts. */
  tax: Tax;
  /** The Angkot Garage, see angkot.ts. */
  angkot: ak.AngkotFleet;
  /** The bus company and its terminal, see bus.ts. */
  bus: bu.BusCompany;
  /** The electricity meter for charging at home, see charge.ts. */
  power: Power;
  /** The hospital: your ambulances for hire, see ambulance.ts. */
  aid: am.Aid;
  /** The plots in town you bought for your businesses, see land.ts. */
  land: Plot[];
  /** The online taxi: where you are, your ratings and the rides of the day, see taxi.ts. */
  taxi: tx.Taxi;
  /** The dyno: the last sheet of every car, and which marks are paid, see dyno.ts. */
  dyno: dy.Dyno;
  /** Drag races over a distance: how many rivals you beat, your best times, and the race that is on, see strip.ts. */
  strip: sr.Strips;
  /** Gifts for the neighbors: what they like, how close you are, and what is on its way, see gifts.ts. */
  gifts: Gifts;
  /** What the statistics write down besides the counts: money, days, cars and records, see stats.ts. */
  stats: Stats;
  /** The car quiz: the round that is open, and the cars you know, see quiz.ts. */
  quiz: Quiz;
  /** The drive-in cinema: the show that is on, what was built, and the stars of every film, see cinema.ts. */
  cinema: Cinema;
  /** Stickers from the souvenir shops, and where they are on the garage door and the toolbox, see stickers.ts. */
  stickers: Stickers;
  /** Contracts with made-up brands, see sponsor.ts. Which car carries a sticker is written on the car, as part of its look. */
  sponsor: Sponsors;
  /** The map adventure: which season, and the road taken at every step so far. */
  trail: { season: number; picks: number[] };
  /** What you bought in the shops along the map and still have, see trail.ts. */
  pack: Pack;
  /** Employees you hired, with the jobs each one has finished. */
  crew: Record<string, number>;
  /** Who comes along to races, and how often each one did. */
  pit: Pit;
  /** Things that earn coins: since when each kind has been filling up. */
  till: Record<string, number>;
  /** Mastery: how often you finished each job. A missing job counts as never. */
  skill: Record<string, number>;
  /** Passengers who already went on a trip today. */
  rode: { day: string; ids: string[] };
  /** The last car show: the car as the judges saw it, and the level that decided who else came. */
  show: { day: string; level: number; place: number; car: Seen | null };
  /** The exhibition: the last invitation that was answered, and the car as it stands in the hall. */
  expo: { said: number; entry: ExpoEntry | null };
  /** The junkyard: how many searches on that day, the last one that was paid, the parts on the rack, the wrecks you work on, and which ones you took this time. */
  junk: { day: string; n: number; last: string; parts: Count; cars: Project[]; taken: string[] };
  /** The auction hall: the sales you were at this time, the one you are at, and your own car with the number of cars you brought on a day. */
  auction: { done: string[]; live: Live | null; mine: Mine | null; day: string; n: number };
  /** The car market: how far your own trades moved the demand for a model, and when. */
  market: Record<string, { by: number; tick: number }>;
  /** Neighbors: the chores done today, and on how many days you helped each of them. */
  hood: { day: string; done: Record<string, string[]>; friends: Record<string, number> };
  /** Garages friends sent as a file, and the id your own file carries so a newer one replaces the older. Empty until you send one. */
  pals: Pal[]; card: string;
  /** The seasonal event: tokens, the day of the last gift, tokens from activities today, progress for the tasks, and what is left of an event that ended. */
  season: { key: string; tokens: number; gift: string; day: string; today: number; counts: Partial<Record<cat.EventName, number>>; claimed: string[]; old: number; /** Everything collected in this event, also what was traded. */ sum: number; /** The stops of the New Year road that were taken, the gift of midnight, and the day of the last show that paid. See party.ts. */ road: number[]; bell: boolean; show: string; /** The road of the last New Year, while something on it can still be taken. */ late?: { sum: number; road: number[] } };
  /** Races for cars: how each one went this week, and the one that is not settled. `again` means the one rerun is used up. */
  bet: { week: number; done: Record<string, "won" | "lost">; open: { id: string; rival: string; car: string; seed: number; again: boolean } | null };
  /** Story mode: the number the races are drawn from, 0 until it begins, and how many races are won on each difficulty. */
  story: { seed: number; done: Record<ModeId, number> };
  /** Challenges: the number they are drawn from, which one is next and from when (0 is not planned yet), and how many were raced on a day. */
  /** Races against friends, and how well you drive. */ duel: Duels;
  dare: { seed: number; n: number; at: number; day: string; done: number };
  /** The car meets: the last invitation you answered, the one you are at, how known you are, and who you know. */ kopdar: Club;
  /** The team Grand Prix: this week's wins, all cups so far, and a race that is still on. */ prix: Prix;
  /** The championships: the seasons that are on, and the medals. */ champ: Champ;
  /** Coin races: how many today, and the one that is still on. */ pot: Pot;
  /** The mailbox, newest letter first. */ mail: Mail;
  /** What the profile page shows. */ profile: Profile;
  /** What was spent, and the gifts that were taken for it. */ vip: Vip;
  /** This week's points and claimed goals, and the results that still wait to be collected. */
  league: { week: number; points: number; claimed: number[]; prizes: { week: number; points: number; place: number }[] };
};
export type Reward = { coins?: number; credits?: number; xp?: number; levels: number[] };
/** The ways past an obstacle on the map. */
export type Way = "car" | "rope" | "hand" | "around";
export type Outcome = { /** What the workshop brought in. */ repair?: rp.RepairResult; /** How a complaint ended. */ judged?: { right: boolean; real: boolean; level: number; paid: number }; /** A bonus that was paid to somebody. */ bonus?: number; /** What the electrics shop brought in. */ volt?: vt.VoltResult; /** How somebody answered your offer. */ talked?: st.Deal; /** Whether somebody who wanted to leave stays. */ kept?: boolean; /** Whether somebody is happy with your answer. */ happy?: boolean; /** Wages that were paid, and what regular customers brought. */ payday?: { wage: number; perk: number; fine: number }; /** Whose name came out of the jar. `group` is how it stands after the draw. */ arisan?: { winner: string; round: number; pot: number; gift: { credits?: number; fuel?: number; coins?: number } | null; end: boolean; group: Group }; /** A road trip that is over. `stamp`: the first time in that town. */ convoy?: Convoy & { stamp: boolean }; /** How a race of the NASCAR career ended. */ nascar?: nc.NascarResult; /** How a race of the formula career ended. */ f1?: fo.F1Result; /** The quiz of a booth: how many were right and what you won. `again` means you had that sticker, so it became coins. */ booth?: { right: number; prize: BoothPrize; again?: true }; /** How a talk about pay ended. */ hr?: PayTalk; /** The souvenir of the motor show. */ gift?: Gift; /** How a shift at the motor show went. */ shift?: { happy: number; coins: number }; /** What a dealer did to a car, see dealership.ts. */ served?: { lines: Line[]; total: number }; /** The sum of a trade-in. */ swap?: Swap; /** Something happened to this car on the way, see insure.ts. */ hit?: { car: string; id: ins.HitId; co?: ins.CoId }; /** What the coaches that came in earned, see bus.ts. */ bus?: bu.BusResult; /** What the washed cars brought in, see carwash.ts. */ wash?: cw.CarWashResult; /** What the finished cars of the audio shop brought in, see audio.ts. */ audio?: au.AudioResult; /** The same for the interior shop, see interior.ts. */ interior?: ti.InteriorResult; /** What the finished vehicles of the AC shop brought in, see ac.ts. */ ac?: ac.AcResult; /** What they said to your ask for a side job. */ asked?: sj.SideTalk; /** A side job that was paid. */ side?: { job: string; pay: number }; /** A bill or a tax that was paid, with the fine in it. */ paid?: { coins: number; fine: number }; /** What was paid on the electricity bill of the car wash. */ bill?: { kwh: number; coins: number }; /** What the angkots that came back earned, see angkot.ts. */ angkot?: ak.AngkotResult; /** What the trucks that came back earned, see trucks.ts. */ fleet?: tk.FleetResult; /** What the ambulances that came back earned, see ambulance.ts. */ aid?: am.AidResult; /** What the vans that came in earned, see travel.ts. */ travel?: tv.TravelResult; /** How a taxi ride went, see taxi.ts. */ taxi?: tx.TaxiResult; /** How a driving lesson went, see school.ts. */ lesson?: sc.SchoolResult; /** What the dyno showed, see dyno.ts. */ dyno?: dy.DynoResult; /** How a drag race over a distance ended, see strip.ts. */ strip?: sr.StripResult; reward?: Reward; /** How a tow job went. `rank` is the new step, when the stars reached one. */ tow?: TowResult; /** How an engine turned out. `rank` is the new step, when the stars reached one. */ bench?: BenchResult; /** How the fireworks show went. */ fireworks?: ShowResult; /** Who brought a rented car back. `fame` is the new step, when the stars reached one. */ rent?: Lease & { id: string; fame?: number }; /** How you got past an obstacle. `hits` are the good presses, by hand. */ cleared?: { how: Way; hits?: number }; /** The lunch box made this stop pay more. */ fed?: true; /** Records of yours that this race broke. */ records?: BestId[]; /** How a gift was received. The coins and gems of new bows are in the reward. */ given?: GiftResult; /** How a drift race ended. */ drift?: DriftResult; /** How an oval race ended. */ oval?: ov.OvalResult; /** How a quiz ended. The coins, gems and XP are in the reward. */ quiz?: QuizResult; /** How a show at the drive-in went. `first`: three stars for this film for the first time. */ show?: Bill & { film: string; first: boolean; /** More stars than ever for this film. */ record: boolean }; /** What the race did for the brands on the cars that were in it. `full` when it reached the goal of the week. */ ads?: { deal: string; add: number; full: boolean }[]; /** A sponsor paid. `end` is the end of the contract, "full" when no week was missed. */ deal?: { brand: string; end?: "full" | "part" }; /** A sticker was bought. `full` brought the gift for all stickers of that shop, which is in the reward. */ sticker?: { id: string; full: boolean }; /** A dream car was shown. Without stars it is not alike enough and nothing was paid. `full` brought the gift for all dreams of this neighbor, which is in the reward. */ dream?: { id: string; stars: number; dress: Dress; wrong: DreamKey[]; memory: boolean; again: boolean; full: boolean }; /** The part that is still wrong, or null when nothing is. */ hint?: DreamKey | null; /** A ride with a special guest. The gifts of new friendships are in the reward. */ ride?: { who: string; stars: number; hearts: number; bonds: number[] }; /** The pages of the album that a photo helped to fill. */ pages?: string[]; /** What a talk at the coffee shop brought. `bond` is set when you got closer. */ talk?: { good: boolean; fame: number; fresh: boolean; bond?: number; all?: true }; /** How many of the coins were for collecting quickly. */ quick?: number; /** How a tire change ended. The coins and the XP are in the reward. */ tires?: TireResult; race?: State["race"]; verdict?: Verdict; capped?: boolean; prize?: Drawn; /** This job got you to the next level of mastery. The prize is in the reward. */ mastery?: { job: string; level: number }; /** Which bonus was in the golden chest. The coins and the XP are in the reward. */ chest?: { bonus: string }; /** A coin race. `coins` is the pot, only for the winner of the final. */ pot?: { spot: Spot; stage: 0 | 1; won: boolean; coins?: number }; /** A race of a championship: the place in it, and in the end the place in the season. */ champ?: { id: string; run: Season; place: number; end?: { place: number; first: boolean } }; /** A finished team race. `cup` is set when it brought the cup, `first` when it was the first one of its kind. */ prix?: PrixVerdict & { id: string; stage: number; cup?: true; first?: true }; /** The car that changed hands. */ bet?: { won: boolean; car: OwnedCar }; /** The heart a neighbor just gave, counted from 1. */ heart?: number; /** The garage was full, so the new thing went to storage. */ stored?: boolean; /** What a search in the junkyard brought. */ dug?: Dug; /** Cars from the daily gifts. */ cars?: { id: string; model: string; stored: boolean }[];
  /** The race was hard on the car, because the rival was much stronger or the finish was close. */ strain?: { hard: boolean; tight: boolean; /** The car is electric, so other parts wore. */ electric?: true };
  /** The race crew that was there, and what they added. It is already in the reward. `spared` means the strain did no harm. */ pit?: { crew: string[]; coins: number; xp: number; free: boolean; spared: boolean };
  /** The car that came out of the gacha, how many of that model you had before, and whether it went to storage. */ gacha?: { model: string; had: number; stored: boolean };
  /** How a sale in the auction hall ended: the price, and whether the car went to storage. */ sale?: { won: boolean; price: number; stored?: boolean };
  /** What a story race paid. `again` means it was won before, `instead` are the coins for something you had already. */ story?: { again?: true; prize: Prize; instead?: number; stored?: boolean; chapter?: boolean } };
/** What came out of a mystery box. `again` means you had the item, so it paid coins. */
export type Drawn = { id: string; item?: string; again?: boolean };

export type ErrorCode = "power_out" | "biz_name" | "talk_over" | "wage_pay" | "chore_busy" | "shelf_full" | "arisan_wait" | "invite_gone" | "f1_first" | "f1_open" | "nascar_first" | "nascar_open" | "trials" | "quiz_done" | "hrd_budget" | "hrd_talked" | "fair_ticket" | "fair_closed" | "fair_booth" | "not_here" | "trade_up" | "ev_tires" | "gas_tires" | "kind" | "ev_livery" | "ev_fuel" | "no_charger" | "plugs" | "token" | "damaged" | "insured" | "not_covered" | "truck_need" | "angkot_need" | "wash_gone" | "audio_gone" | "audio_full" | "audio_bill" | "ac_full" | "side_busy" | "side_wait" | "wash_full" | "wash_power" | "bus_line" | "bus_place" | "bus_empty" | "aid_need" | "aid_rentals" | "land" | "building" | "travel_few" | "travel_profit" | "block" | "quiz_open" | "cinema_day" | "cinema_open" | "sponsors" | "sponsor_car" | "sticker_others" | "dream_day" | "dream_open" | "pot_day" | "pot_open" | "power" | "team" | "coins" | "ended" | "credits" | "level" | "workers" | "bay_busy" | "no_bay" | "not_ready" | "gone" | "busy" | "last_car" | "layout" | "no_room" | "max" | "color" | "name" | "claimed" | "race" | "fuel" | "shop" | "care" | "engine_max" | "tuning" | "tutorial" | "crew" | "seats" | "bet" | "worth" | "pals" | "tokens" | "price" | "spin" | "prints" | "dealer" | "yard" | "parts" | "projects" | "outbid" | "sale" | "sales" | "meet" | "wish";
export class GameError extends Error {
  code: ErrorCode;
  constructor(code: ErrorCode) { super(code); this.code = code; }
}
function need(ok: unknown, code: ErrorCode): asserts ok { if (!ok) throw new GameError(code); }

export const dayOf = (now: number) => new Date(now).toISOString().slice(0, 10);
export const lotSize = (s: State) => cat.lots[s.lot].size;
export const sideways = (p: Place) => p.turn === 90 || p.turn === 270;
export const footprint = (size: { w: number; d: number }, p: Place) => (sideways(p) ? { w: size.d, d: size.w } : { w: size.w, d: size.d });
export const isBay = (i: OwnedItem) => cat.item(i.item).kind === "bay";
export type RunStatus = "working" | "ready" | "spoiled";
export const runStatus = (r: Run, now: number): RunStatus => (now < r.endsAt ? "working" : now < r.expiresAt ? "ready" : "spoiled");
/** The extra coins for collecting now, and until when they are there. Null when there are none. */
export function quickBonus(r: Run, now: number): { coins: number; until: number } | null { const until = Math.min(r.expiresAt, r.endsAt + cat.quickFor(cat.job(r.job).ms)); return now >= r.endsAt && now < until && r.coins > 0 ? { coins: cat.quickPay(r.coins), until } : null; }
export const workersBusy = (s: State, now: number) => s.runs.filter((r) => runStatus(r, now) === "working" && !r.crew).length;
export const crewBusy = (s: Pick<State, "runs">, id: string, now: number) => s.runs.some((r) => r.crew === id && runStatus(r, now) === "working");
export const salePrice = (price: number) => Math.floor(price / 2);
export const carPower = (c: Pick<OwnedCar, "model" | "engine" | "tune">) => cat.powerAt(c.model, cat.tuned(c));
/** Everything paid for a car except its paint. */
export const carWorth = (c: OwnedCar) => cat.carModel(c.model).price + (c.rims ?? []).reduce((sum, r) => sum + cat.rim(r).price, 0) + (c.parts ?? []).reduce((sum, p) => sum + cat.part(p).price, 0) + cat.engine.slice(0, c.engine ?? 0).reduce((sum, p) => sum + cat.tuneTotal(c.model, p), 0) + cat.tunes.reduce((sum, p) => sum + cat.tunePaid(c.model, p.id, c.work?.part === p.id ? c.work.to : c.tune?.[p.id] ?? 0), 0) + au.audioWorth(c.audio) + ti.interiorWorth(c.interior) + vt.lampWorth(c.lamps);
/** What is in the tank of this car, and what fits in it. Won fuel may go over the top. */
export function tank(c: Pick<OwnedCar, "model" | "fuel">) { const cap = cat.carModel(c.model).tank, amount = c.fuel ?? cap; return { amount, cap, missing: Math.max(0, cap - amount) }; }
/** Where the car is being worked on, or null once that is done. */
export const inShop = (c: Pick<OwnedCar, "shop">, now: number) => (c.shop && now < c.shop.endsAt ? c.shop : null);
/** What the tires of an electric car do for it. */
export const evTireOf = (c: Pick<OwnedCar, "fit">) => (c.fit?.tires && c.fit.tires !== cat.STANDARD_RIM ? cat.part(c.fit.tires).ev : undefined);
/** How each part of the car is doing. `worn` goes from 0 to 1, and at 1 it needs service. */
export const careOf = (c: Pick<OwnedCar, "care" | "model" | "fit">, now: number) => careFor(c).map((k) => {
  const { at, races } = c.care?.[k.id] ?? { at: now, races: 0 }, last = Math.round(k.races * (k.id === "brakes" ? evTireOf(c)?.pads ?? 1 : 1)), ms = cat.WEAR.days * 86_400_000, worn = Math.min(1, Math.max(races / last, (now - at) / ms, 0));
  return { k, worn, due: worn >= 1, races: Math.max(0, last - races), days: Math.max(0, Math.ceil((at + ms - now) / 86_400_000)) };
});
export const careDue = (c: Pick<OwnedCar, "care" | "model" | "fit">, now: number) => careOf(c, now).filter((x) => x.due);
/** Why this car cannot go out for that much fuel, or null when it is ready. */
export type Stop = "trip" | "bet" | "pump" | "workshop" | "hit" | "care" | "fuel";
export function carStop(s: Pick<State, "trips" | "bet">, c: OwnedCar, now: number, units = cat.FUEL.perRace): Stop | null {
  const shop = inShop(c, now);
  return tripOf(s, c.id) ? "trip" : s.bet.open?.car === c.id ? "bet" : shop ? (shop.what === "fuel" ? "pump" : "workshop") : c.hit ? "hit" : careDue(c, now).length ? "care" : tank(c).amount < units ? "fuel" : null;
}
/** Opens the gallery for every car that is here now. */
function meet(s: State) { for (const c of s.cars) if (!s.known.includes(c.model)) s.known.push(c.model); }

const finishTune = (c: OwnedCar) => { if (c.work) c.tune = { ...c.tune, [c.work.part]: c.work.to }; delete c.work; };
/** Fits the parts whose time is up. An engine from before version 1.39, or of a car that was won, gets its stages as finished parts. */
function settleEngines(s: State, now: number) {
  for (const c of s.cars) {
    if (c.engine !== undefined) { if (c.engine) c.tune = { ...c.tune, ...Object.fromEntries(cat.engine.slice(0, c.engine).map((p) => [p, cat.TUNE.max])) }; delete c.engine; }
    if (c.work && now >= c.work.endsAt) finishTune(c);
  }
}

/** Saves made before a feature existed get its starting values. */
export function upgradeSave(s: State, now: number): State {
  // Until version 1.23 all cars shared one tank. What was in it is now in the jerrycan, and every car starts full and serviced.
  const old = s as unknown as { fuel?: { amount?: number } }; s.can ??= old.fuel?.amount ?? 0; delete old.fuel;
  for (const c of [...s.cars, ...(s.auction?.mine ? [s.auction.mine.car] : [])]) { c.care ??= {}; for (const k of cat.care) c.care[k.id] ??= { at: now, races: 0 }; }
  settleEngines(s, -Infinity);
  // Until version 2.12 electric cars wore petrol tires. They come off, and what they cost goes back in full.
  for (const c of [...s.cars, ...(s.auction?.mine ? [s.auction.mine.car] : [])]) {
    const wrong = (c.parts ?? []).filter((id) => !cat.suits(c.model, cat.part(id))); if (wrong.length) { c.parts = c.parts!.filter((id) => !wrong.includes(id)); s.coins += wrong.reduce((sum, id) => sum + cat.part(id).price, 0); }
    if (c.fit?.tires && c.fit.tires !== cat.STANDARD_RIM && !cat.suits(c.model, cat.part(c.fit.tires))) delete c.fit.tires;
  }
  // Until version 1.50 no car ever got dirty. The first one is now, so there is something to wash.
  if (s.cars.every((c) => c.dirt === undefined)) s.cars[0].dirt = WASH.first;
  s.rent ??= structuredClone(NO_RENTALS); s.trips ??= []; s.street ??= {}; s.today ??= { day: "", counts: {}, claimed: [] };
  // The avatar step came later, between the practice race and the missions. Whoever was done stays done.
  if (!s.avatar && s.tutorial > tutorialSteps.indexOf("avatar_saved")) s.tutorial = TUTORIAL_DONE;
  if (!s.avatar || !cat.validLook(s.avatar)) s.avatar = { ...cat.DEFAULT_LOOK };
  s.chains ??= {}; s.styles = (s.styles ?? []).filter((id) => cat.roomStyles.some((x) => x.id === id));
  const { floor, wall } = s.room ?? {}; s.room = { floor: cat.isRoomStyle("floor", floor) ? floor : cat.DEFAULT_ROOM.floor, wall: cat.isRoomStyle("wall", wall) ? wall : cat.DEFAULT_ROOM.wall };
  s.box ??= { day: "", last: "" }; s.trail ??= { season: -1, picks: [] }; s.pack ??= { rope: 0, lunch: 0, bought: [] };
  s.rode ??= { day: "", ids: [] }; s.show ??= { day: "", level: 1, place: 0, car: null }; s.league ??= { week: 0, points: 0, claimed: [], prizes: [] };
  s.quest ??= { week: 0, level: 1, counts: {}, claimed: [], left: { coins: 0, credits: 0 } };
  // Until version 1.15 only days in a row were counted.
  s.daily = { day: s.daily.day, days: s.daily.days ?? (s.daily as unknown as { streak?: number }).streak ?? 0 };
  s.season ??= { key: "", tokens: 0, gift: "", day: "", today: 0, counts: {}, claimed: [], old: 0, sum: 0, road: [], bell: false, show: "" }; s.season.sum ??= s.season.tokens; s.season.road ??= []; s.season.bell ??= false; s.season.show ??= "";
  s.pals ??= []; s.card ??= ""; s.story ??= { seed: 0, done: { easy: 0, medium: 0, hard: 0 } };
  s.expo ??= { said: -1, entry: null }; s.market ??= {}; s.auction ??= { done: [], live: null, mine: null, day: "", n: 0 }; s.spin ??= { last: "", open: null }; s.gacha ??= { last: "", pulls: 0 }; s.known ??= []; s.sets ??= []; s.tires ??= structuredClone(NO_TIRES); s.album ??= structuredClone(NO_ALBUM); meet(s); s.skill ??= {}; s.till ??= {}; settleTill(s, now); s.loft ??= { size: 0, spots: {}, room: { ...cat.DEFAULT_ROOM } }; settleLoft(s); s.junk ??= { day: "", n: 0, last: "", parts: {}, cars: [], taken: [] }; s.chest ??= { at: 0, last: "" }; s.liveries ??= []; s.prints ??= []; s.plates ??= [];
  s.dare ??= { seed: dareSeed(s.cars[0].id), n: 0, at: 0, day: "", done: 0 };
  s.duel ??= structuredClone(NO_DUELS); for (const id of Object.keys(s.duel.book)) if (!isBuddy(id)) delete s.duel.book[id];   // 1.76 raced the garage files of friends
  s.trials ??= structuredClone(NO_TRIALS); s.drift ??= structuredClone(NO_DRIFT); s.oval ??= structuredClone(ov.NO_OVALS); s.nascar ??= structuredClone(nc.NO_NASCAR); s.f1 ??= fo.newF1(); s.strip ??= structuredClone(sr.NO_STRIPS); s.dyno ??= structuredClone(dy.NO_DYNO); s.school ??= structuredClone(sc.NO_SCHOOL); s.power ??= { ...NEW_POWER }; s.angkot ??= ak.newAngkots(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.fair = { ...structuredClone(NO_FAIR), ...s.fair }; s.ac ??= ac.newAc(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.volt ??= vt.newVolt(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.repair ??= rp.newRepair(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.hr ??= st.newHr(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.side ??= sj.newSide(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.hrd ??= structuredClone(NO_HRD); s.bag ??= structuredClone(EMPTY_BAG); for (const b of s.bag.items) if (!(b.at > 0)) b.at = now; s.phone ??= newPhone(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.carwash ??= cw.newCarWash(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.audio ??= au.newAudio(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.interior ??= ti.newInterior(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.tax ??= newTax(); s.bus ??= bu.newBuses(s.dare?.seed ?? dareSeed(s.cars[0].id)); bu.refit(s.bus); s.insure ??= ins.newInsure(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.taxi ??= tx.newTaxi(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.travel ??= tv.newTravel(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.aid ??= am.newAid(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.fleet ??= tk.newFleet(s.dare?.seed ?? dareSeed(s.cars[0].id)); s.gifts ??= structuredClone(NO_GIFTS); s.stats ??= firstStats(s); s.quiz ??= structuredClone(NO_QUIZ); s.cinema ??= structuredClone(NO_CINEMA); s.sponsor ??= structuredClone(NO_SPONSORS); s.stickers ??= structuredClone(NO_STICKERS); s.dream ??= { seed: s.dare.seed, day: "", done: 0, open: null, wall: {} };
  s.names ??= {}; s.kiosk ??= {}; s.arisan ??= newArisan(s.dare.seed); s.touring ??= newTouring(s.dare.seed);
  s.tow ??= newTow(s.dare.seed); s.bench ??= newBench(s.dare.seed); s.celeb ??= { seed: s.dare.seed, n: 0, at: 0, level: s.level, day: "", done: 0, book: {} };
  s.hood ??= { day: "", done: {}, friends: {} }; s.passport ??= firstPassport(s); s.business ??= structuredClone(biz.NO_BUSINESS); biz.settleBiz(s, now);
  s.bet ??= { week: 0, done: {}, open: null }; if (s.bet.open && !s.cars.some((c) => c.id === s.bet.open!.car)) s.bet.open = null;
  s.crew = Object.fromEntries(Object.entries(s.crew ?? {}).filter(([id]) => crew.some((w) => w.id === id))); for (const r of s.runs) if (r.crew && !(r.crew in s.crew)) delete r.crew;
  s.pit ??= structuredClone(NO_PIT); s.pit.team = s.pit.team.filter((id) => id in s.crew);
  s.wardrobe = (s.wardrobe ?? []).filter((id) => cat.clothes.some((c) => c.id === id));
  s.land ??= landInUse(s);
  // VIP came with version 1.54. What stands in an older garage was paid for once, so it counts, up to a point.
  s.vip ??= { ...structuredClone(NO_VIP), spent: Math.min(VIP.old, s.cars.slice(1).reduce((sum, c) => sum + carWorth(c), 0) + cat.lots.slice(1, s.lot + 1).reduce((sum, l) => sum + l.price, 0)) };
  s.profile ??= structuredClone(NEW_PROFILE); s.kopdar ??= structuredClone(NO_CLUB); s.prix ??= structuredClone(NO_PRIX); s.champ ??= structuredClone(NO_CHAMP); s.pot ??= structuredClone(NO_POT); s.mail ??= structuredClone(NO_MAIL);
  return s;
}
/** Is this floor or wall yours? The plain ones always are. */
export const ownsStyle = (s: Pick<State, "styles">, x: { id: string; price: number; chain?: string }) => (x.price === 0 && !x.chain) || s.styles.includes(x.id);
export const newStyles = (s: Pick<State, "styles">, room: cat.RoomLook) => [cat.roomStyle(room.floor), cat.roomStyle(room.wall)].filter((x) => !ownsStyle(s, x));
/** How far a story is. step is null once it is finished. */
export function chainState(s: Pick<State, "chains" | "counts" | "level">, c: cat.Chain) {
  const { step: at, from } = s.chains[c.id] ?? { step: 0, from: 0 }, step = c.steps[at] ?? null, open = s.level >= c.level;
  const done = step ? Math.max(0, Math.min(step.target, (s.counts[step.event] ?? 0) - (step.ever ? 0 : from))) : 0;
  return { at, step, open, done, ready: open && !!step && done >= step.target };
}
/** What this look still costs: the clothes in it that were never bought. */
export const notOwned = (s: Pick<State, "wardrobe">, look: cat.Look) => cat.clothSlots.flatMap((slot) => cat.clothes.filter((c) => c.id === look[slot] && c.price > 0 && !s.wardrobe.includes(c.id)));
export const tripOf = (s: Pick<State, "trips">, car: string) => s.trips.find((x) => x.car === car);
const paySum = (list: { coins: number; credits?: number; xp?: number }[]) => { const xp = list.reduce((n, p) => n + (p.xp ?? 0), 0); const coins = list.reduce((n, p) => n + p.coins, 0), credits = list.reduce((n, p) => n + (p.credits ?? 0), 0); return { coins, ...(credits && { credits }), ...(xp && { xp }) }; };
/** Today's missions with their progress. Yesterday's numbers count for nothing. */
export function dailyMissions(s: Pick<State, "today" | "level">, now: number) {
  const day = dayOf(now), t: Pick<State["today"], "counts" | "claimed" | "level"> = s.today.day === day ? s.today : { counts: {}, claimed: [] };
  const list = tasksOn(day, t.level ?? s.level).map((m) => { const n = Math.min(m.target, t.counts[m.event] ?? 0); return { m, n, done: n >= m.target, claimed: t.claimed.includes(m.id), pay: { coins: cat.dailyMissionCoins(m, s.level), ...(m.credits && { credits: m.credits }), ...(m.xp && { xp: taskXp(m.xp, t.level ?? s.level) }) } as { coins: number; credits?: number; xp?: number } }; }), full = list.filter((x) => x.done).length;
  return { list, full, goals: cat.DAILY_GOALS.filter((g) => g.at <= list.length).map((g) => ({ ...g, done: full >= g.at, claimed: t.claimed.includes(g.id) })), endsAt: (Math.floor(now / 86_400_000) + 1) * 86_400_000 };
}

type Box = { x: number; y: number; w: number; d: number };
/** What stands in a garage. A stock car takes as much room as any other car. */
export type Standing = Pick<State, "cars" | "items"> & { nascar?: Pick<nc.Nascar, "cars">; f1?: Pick<fo.F1State, "cars"> };
export const things = (s: Standing) => [
  ...[...s.cars, ...(s.nascar?.cars ?? []), ...(s.f1?.cars ?? [])].map((c) => ({ id: c.id, place: c.place, size: cat.CAR_SIZE })), ...s.items.map((i) => ({ id: i.id, place: i.place, size: cat.item(i.item) }))];
const boxOf = (size: { w: number; d: number }, p: Place): Box => ({ x: p.x, y: p.y, ...footprint(size, p) });
const hits = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d;

/** Ids of everything that sticks out of the lot or overlaps something else. */
export function conflicts(s: Standing & Pick<State, "lot">) {
  const n = cat.lots[s.lot].size, placed = things(s).flatMap((t) => (t.place ? [{ id: t.id, box: boxOf(t.size, t.place) }] : [])), bad = new Set<string>();
  for (const [i, a] of placed.entries()) {
    if (a.box.x < 0 || a.box.y < 0 || a.box.x + a.box.w > n || a.box.y + a.box.d > n) bad.add(a.id);
    for (const b of placed.slice(i + 1)) if (hits(a.box, b.box)) { bad.add(a.id); bad.add(b.id); }
  }
  return bad;
}
/** First free spot, or null when the lot is full. */
export function freeSpot(s: Standing & Pick<State, "lot">, size: { w: number; d: number }): Place | null {
  const n = cat.lots[s.lot].size, taken = things(s).flatMap((t) => (t.place ? [boxOf(t.size, t.place)] : []));
  for (const turn of [0, 90] as const) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const box = boxOf(size, { x, y, turn });
    if (box.x + box.w <= n && box.y + box.d <= n && !taken.some((b) => hits(b, box))) return { x, y, turn };
  }
  return null;
}

/** Money in and out, without any VIP points: for coins that are only held, or swapped. */
function move(s: State, r: { coins?: number; credits?: number }) {
  need(s.coins + (r.coins ?? 0) >= 0, "coins"); need(s.credits + (r.credits ?? 0) >= 0, "credits");
  s.coins += r.coins ?? 0; s.credits += r.credits ?? 0;
}
/** Money in and out. Whatever goes out counts for VIP. */
function pay(s: State, r: { coins?: number; credits?: number }) { move(s, r); money(s.stats, r); s.vip.spent += spentOn(r); }
function buyStyles(s: State, { floor, wall }: cat.RoomLook, now: number): cat.RoomLook {
  need(cat.isRoomStyle("floor", floor) && cat.isRoomStyle("wall", wall), "gone");
  const fresh = newStyles(s, { floor, wall }); need(!fresh.some((x) => x.chain), "not_ready"); need(fresh.every((x) => s.level >= x.level), "level");
  pay(s, { coins: -fresh.reduce((sum, x) => sum + x.price, 0) }); s.styles.push(...fresh.map((x) => x.id)); happened(s, "style_bought", now, fresh.length); return { floor, wall };
}
function earn(s: State, r: { coins?: number; credits?: number; xp?: number }): Reward {
  pay(s, r); s.xp += r.xp ?? 0;
  const levels: number[] = [];
  while (s.level < cat.MAX_LEVEL && s.xp >= cat.xpFor(s.level + 1)) { s.level++; levels.push(s.level); pay(s, cat.levelReward(s.level)); const car = cat.levelCar(s.level, s.cars); if (car) s.cars.push({ id: `level-${s.level}`, model: car, paint: cat.levelPaint(s.level, car), place: freeSpot(s, cat.CAR_SIZE) }); for (const c of s.cars) { if (tank(c).missing) delete c.fuel; if (c.shop?.what === "fuel") delete c.shop; } }
  return { ...r, levels };
}
/** What was full and does not stand in the garage any more still pays. */
const takenAway = (s: State, ripe: ReturnType<typeof full>) => tillSum(ripe.filter((e) => !earnerIn(s, e.id)));
/** The tutorial is a list of events to wait for. The last step is claiming a mission. */
export const tutorialSteps = ["job_started", "job_collected", "car_painted", "race_run", "avatar_saved", "claim"] as const;
export const TUTORIAL_DONE = tutorialSteps.length;
const advance = (s: State, what: string) => { if (tutorialSteps[s.tutorial] === what) s.tutorial++; };
const rollDay = (s: State, now: number) => { const day = dayOf(now); if (s.today.day !== day) s.today = { day, level: s.level, counts: {}, claimed: [] }; };
const happened = (s: State, event: cat.EventName, now: number, times = 1) => {
  if (!times) return;
  rollDay(s, now); s.counts[event] = (s.counts[event] ?? 0) + times; s.today.counts[event] = (s.today.counts[event] ?? 0) + times; advance(s, event);
  s.league = leagueNow(s, now); s.league.points += (POINTS[event] ?? 0) * times; collect(s, event, times, now);
  s.quest = questNow(s, now); s.quest.counts[event] = (s.quest.counts[event] ?? 0) + times;
};
/** A car that is out, or back but not yet collected, can do nothing else. A race left halfway is given up. */
const freeCar = (s: State, id: string, now: number) => { const c = s.cars.find((x) => x.id === id); need(c, "gone"); need(!tripOf(s, id), "busy"); need(s.bet.open?.car !== id, "bet"); need(!inShop(c, now), "shop"); delete c.shop; if (s.race?.car === id) s.race = null; return c; };
/** A coupon is gone once it was used. */
const spend = (s: State, c?: Coupon) => { if (c) s.fair = { ...s.fair, coupons: s.fair.coupons.filter((x) => x !== c) }; };
/** The office of a dealer as it is this month, ready to be changed. */
const officeOf = (s: State, brand: string, now: number): Shop => { need(isDealer(brand), "dealer"); const x = structuredClone(shopAt(s, brand, now)); s.hrd = { ...s.hrd, shops: { ...s.hrd.shops, [brand]: x } }; return x; };
/** The souvenir that comes with a car from the motor show. */
const souvenir = (s: State, now: number): Pick<Outcome, "gift"> => { const gift = nextGift(s); s.fair = { ...s.fair, bought: s.fair.bought + 1 }; happened(s, "fair_bought", now); if ("sticker" in gift) { s.stickers.own.push(gift.sticker); } else s.can += gift.fuel; return { gift }; };
/** The shop corner of a business as it is now, ready to be changed. */
const cornerFor = (s: State, id: ShopId, now: number): Shelf => { need(shopIds.includes(id) && ownsShop(s, id, now), "gone"); const x = (s.kiosk[id] ??= newShelf()); settleShelf(id, x, now); return x; };
/** A car leaves the garage for good. One always stays, besides the one in an open bet. */
const letGo = (s: State, id: string, now: number) => { need(s.cars.length > (s.bet.open ? 2 : 1), "last_car"); const c = freeCar(s, id, now); need(!c.hit, "damaged"); s.cars = s.cars.filter((x) => x !== c); if (c.fit?.sponsor) delete c.fit.sponsor; return c; };
/** Your own trade moves the demand for this model. */
const trade = (s: State, model: string, by: number, now: number) => { const tick = tickOf(now); s.market[model] = { by: Math.min(40, Math.max(-40, pushOf(s.market, model, tick) + by)), tick }; };
/** What people in the auction hall think a car of yours is worth right now. */
export const auctionValue = (s: Pick<State, "market">, c: OwnedCar, now: number) => { const d = demand(s.market, c.model, tickOf(now)); return valueOf(c.model, extrasOn(c), d) - Math.floor((valueOf(c.model, 0, d) * (c.promo ?? 0)) / 100); };
/** What the market pays for this car right now. */
export const marketPays = (s: Pick<State, "market">, c: OwnedCar, now: number) => { const d = demand(s.market, c.model, tickOf(now)), full = offers(c, extrasOn(c), d); return c.promo ? { ...full, coins: full.coins - Math.ceil((offers(c, 0, d).coins * c.promo) / 100) } : full; };
/** What a quick sale brings. A car from the motor show counts for what it cost there. */
export const sellsFor = (c: OwnedCar) => salePrice(carWorth(c) - Math.ceil((cat.carModel(c.model).price * (c.promo ?? 0)) / 100));
/** What the parts on a car cost once. */
export const extrasOn = (c: OwnedCar) => carWorth(c) - cat.carModel(c.model).price;
/** The race crew right now. Who is working in the garage stays there. */
export const pitNow = (s: State, now: number) => s.pit.team.slice(0, placesAt(s.level)).filter((id) => id in s.crew && !crewBusy(s, id, now));
/** Whether the next race with this crew burns no fuel. The same for `care` and the wear of a hard race. */
export const pitSaves = (s: State, ids: readonly string[], what: "fuel" | "care") => { const every = helpOf(ids, s.pit.races)[what]; return every > 0 && s.pit.turns[what] + 1 >= every; };
/** Takes the fuel for a race or a drive out of this car. One that needs service stays home. */
/** How much of these units a drive really takes. What good tires save adds up until it is a whole unit. */
function rolled(c: OwnedCar, units: number) { const saves = evTireOf(c)?.saves; if (!saves) return units; const sum = (c.eased ?? 0) + units * saves, whole = Math.floor(sum / 100); c.eased = sum % 100; return units - whole; }
const drive = (s: State, c: OwnedCar, units: number, now: number, free = false) => { need(!c.hit, "damaged"); need(!careDue(c, now).length, "care"); const { amount } = tank(c); need(amount >= units, "fuel"); if (!free) c.fuel = amount - rolled(c, units); c.dirt = mud(c, units, now); };
/** One hard race more for every part. */
const volts = (c: OwnedCar) => (isElectric(c) ? { electric: true as const } : {});
const wear = (c: OwnedCar, now: number) => { c.care ??= {}; for (const k of cat.care) { const x = (c.care[k.id] ??= { at: now, races: 0 }); x.races++; } };

export function newGame(name: string, id: () => string): State {
  need(/^[\p{L}\p{N}_]{3,20}$/u.test(name), "name"); const first = id();
  return {
    version: 1, name, profile: structuredClone(NEW_PROFILE), vip: structuredClone(NO_VIP), kopdar: structuredClone(NO_CLUB), prix: structuredClone(NO_PRIX), champ: structuredClone(NO_CHAMP), pot: structuredClone(NO_POT), mail: structuredClone(NO_MAIL), coins: 1200, credits: 3, xp: 0, level: 1, lot: 0,
    cars: [{ id: first, model: cat.STARTER_CAR, paint: cat.carModel(cat.STARTER_CAR).paint, place: { x: 6, y: 5, turn: 0 }, dirt: 0 }],
    items: [{ id: id(), item: "bay", place: { x: 0, y: 0, turn: 0 } }, { id: id(), item: "toolbox", place: { x: 5, y: 0, turn: 0 } }, { id: id(), item: "tires", place: { x: 6, y: 0, turn: 0 } }],
    f1: fo.newF1(), names: {}, kiosk: {}, arisan: newArisan(dareSeed(first)), touring: newTouring(dareSeed(first)),
    power: { ...NEW_POWER }, land: [], insure: ins.newInsure(dareSeed(first)), fleet: tk.newFleet(dareSeed(first)), angkot: ak.newAngkots(dareSeed(first)), bus: bu.newBuses(dareSeed(first)), carwash: cw.newCarWash(dareSeed(first)), volt: vt.newVolt(dareSeed(first)), repair: rp.newRepair(dareSeed(first)), hr: st.newHr(dareSeed(first)), audio: au.newAudio(dareSeed(first)), interior: ti.newInterior(dareSeed(first)), ac: ac.newAc(dareSeed(first)), side: sj.newSide(dareSeed(first)), tax: newTax(), fair: structuredClone(NO_FAIR), hrd: structuredClone(NO_HRD), bag: structuredClone(EMPTY_BAG), trials: structuredClone(NO_TRIALS), phone: newPhone(dareSeed(first)), aid: am.newAid(dareSeed(first)), travel: tv.newTravel(dareSeed(first)), taxi: tx.newTaxi(dareSeed(first)), school: structuredClone(sc.NO_SCHOOL), dyno: structuredClone(dy.NO_DYNO), strip: structuredClone(sr.NO_STRIPS), rent: structuredClone(NO_RENTALS), tow: newTow(dareSeed(first)), bench: newBench(dareSeed(first)), duel: structuredClone(NO_DUELS), runs: [], lastCollected: [], counts: {}, claimed: [], tutorial: 0, daily: { day: "", days: 0 }, race: null, pit: structuredClone(NO_PIT), story: { seed: 0, done: { easy: 0, medium: 0, hard: 0 } }, wins: { day: "", by: {} }, market: {}, auction: { done: [], live: null, mine: null, day: "", n: 0 }, spin: { last: "", open: null }, gacha: { last: "", pulls: 0 }, sets: [], tires: structuredClone(NO_TIRES), album: structuredClone(NO_ALBUM), passport: structuredClone(NO_PASSPORT), stickers: structuredClone(NO_STICKERS), sponsor: structuredClone(NO_SPONSORS), cinema: structuredClone(NO_CINEMA), quiz: structuredClone(NO_QUIZ), drift: structuredClone(NO_DRIFT), oval: structuredClone(ov.NO_OVALS), nascar: structuredClone(nc.NO_NASCAR), gifts: structuredClone(NO_GIFTS), stats: structuredClone(NO_STATS), business: structuredClone(biz.NO_BUSINESS), known: [cat.STARTER_CAR], skill: {}, till: {}, loft: { size: 0, spots: {}, room: { ...cat.DEFAULT_ROOM } }, junk: { day: "", n: 0, last: "", parts: {}, cars: [], taken: [] }, chest: { at: 0, last: "" }, liveries: [], prints: [], plates: [], expo: { said: -1, entry: null }, dare: { seed: dareSeed(first), n: 0, at: 0, day: "", done: 0 }, celeb: { seed: dareSeed(first), n: 0, at: 0, level: 1, day: "", done: 0, book: {} }, dream: { seed: dareSeed(first), day: "", done: 0, open: null, wall: {} }, can: 0, trips: [], street: {}, today: { day: "", counts: {}, claimed: [] }, avatar: { ...cat.DEFAULT_LOOK }, wardrobe: [], chains: {}, room: { ...cat.DEFAULT_ROOM }, styles: [], box: { day: "", last: "" }, trail: { season: -1, picks: [] }, pack: { rope: 0, lunch: 0, bought: [] }, crew: {}, rode: { day: "", ids: [] }, show: { day: "", level: 1, place: 0, car: null }, league: { week: 0, points: 0, claimed: [], prizes: [] }, bet: { week: 0, done: {}, open: null }, hood: { day: "", done: {}, friends: {} }, pals: [], card: "", season: { key: "", tokens: 0, gift: "", day: "", today: 0, counts: {}, claimed: [], old: 0, sum: 0, road: [], bell: false, show: "" }, quest: { week: 0, level: 1, counts: {}, claimed: [], left: { coins: 0, credits: 0 } },
  };
}

/** Who still wants a ride today. */
export const waitingGuests = (s: Pick<State, "rode">, now: number) => { const day = dayOf(now); return guestsOn(day).filter((g) => s.rode.day !== day || !s.rode.ids.includes(g.id)); };
export const boxFree = (s: Pick<State, "box">, now: number) => s.box.day !== dayOf(now);
/** Milliseconds until the golden chest opens again, 0 when it is ready. A clock that was turned back must not lock it for days. */
export function chestWait(s: Pick<State, "chest">, now: number) { const past = now - s.chest.at; return past < 0 ? 0 : Math.max(0, cat.CHEST.ms - past); }
export function drawBonus(seed: number) { let at = random(seed)() * 100; return cat.chestBonuses.find((x) => (at -= x.chance) < 0) ?? cat.chestBonuses[0]; }
/** Which prize a seed gives. The chances in the catalog are the whole truth. */
export function draw(seed: number): Drawn {
  const r = random(seed), list = cat.items.filter((i) => i.gift === "box"); let at = r() * 100;
  const p = cat.prizes.find((x) => (at -= x.chance) < 0) ?? cat.prizes[0];
  return p.item ? { id: p.id, item: list[Math.floor(r() * list.length)].id } : { id: p.id };
}

const give = (s: State, id: string, item: string) => { s.items.push({ id, item, place: freeSpot(s, cat.item(item)) }); };
/** Empties businesses that are full. */
function gather(s: State, list: string[], now: number): Outcome {
  biz.settleBiz(s, now); const { fuel, ...sum } = biz.harvest(s, now, list); for (const p of list) s.business.plots[p].at = now;
  s.can += fuel; happened(s, "biz_collected", now, list.length); return { reward: earn(s, sum) };
}
/** Pays for a story race. The big prize comes once, the first time it is won. */
function page(s: State, x: StoryRace, car: OwnedCar, now: number): Outcome {
  if (x.index !== s.story.done[x.mode]) return { reward: earn(s, AGAIN), story: { again: true, prize: AGAIN } };
  s.story.done[x.mode]++; happened(s, "story_won", now); if (x.champion) happened(s, "story_chapter", now);
  const p = x.prize, instead = insteadOf(p, s, car), id = `story-${x.mode}-${x.chapter}`; let stored = false;
  s.can += p.fuel ?? 0;
  if (!instead) { if (p.cloth) s.wardrobe.push(p.cloth); if (p.rim) (car.rims ??= []).push(p.rim); if (p.part) (car.parts ??= []).push(p.part); }
  if (p.car) { const place = freeSpot(s, cat.CAR_SIZE); s.cars.push({ id, model: p.car, paint: cat.carModel(p.car).paint, place }); stored ||= !place; }
  if (p.item) { give(s, `${id}-cup`, p.item); stored ||= !s.items.at(-1)!.place; }
  return { reward: earn(s, { coins: p.coins + instead, credits: p.credits, xp: p.xp }), story: { prize: p, ...(instead && { instead }), ...(stored && { stored }), ...(x.champion && { chapter: true }) } };
}
/** Takes one step on the map and pays for it. The last one also gives the souvenir. */
function walk(s: State, stop: TrailStop, pick: number, now: number, car?: OwnedCar): Outcome {
  const t = trailNow(s, now), last = t.at === t.steps.length - 1; s.trail = { season: t.season, picks: [...t.picks, pick] }; happened(s, "trail_step", now); const there = trailPlace(now, t.at); if (there) arrive(s, there);
  if (stop.tank && car) car.fuel = tank(car).amount + stop.tank;
  let coins = stop.coins, prize: Drawn | undefined; const fed = (!!coins && s.pack.lunch > 0 && stop.kind !== "boss") || undefined; if (fed) { s.pack.lunch--; coins = Math.round(coins! * (1 + GOODS.more)); }
  if (last) {
    happened(s, "trail_done", now); prize = { id: "trail", item: t.map.souvenir };
    if (s.items.some((x) => x.item === t.map.souvenir)) { prize.again = true; coins = (coins ?? 0) + cat.TRAIL.again; } else give(s, `trail-${t.season}`, t.map.souvenir);
  }
  return { ...(prize && { prize }), ...(fed && { fed }), reward: earn(s, { coins, credits: stop.credits, xp: stop.kind === "boss" ? cat.TRAIL.bossXp : cat.TRAIL.xp }) };
}

/** People talk about you. Every new rank brings a letter with a gift. */
function gainFame(s: State, n: number, now: number) { const from = rankOf(s.kopdar.fame); s.kopdar.fame += n; for (let k = from + 1; k <= rankOf(s.kopdar.fame); k++) post(s.mail, [rankLetter(k, now)]); }
/** The postman comes once a day, from the end of the tutorial on. */
function settleMail(s: State, now: number) { if (s.tutorial < TUTORIAL_DONE) return; post(s.mail, due(s, now)); s.gifts.sent = s.gifts.sent.filter((x) => x.day >= dayAt(now)); s.mail.day = Math.max(s.mail.day, Math.floor(now / 86_400_000)); }
/** Ends a contract and takes the sticker off. Without a missed week the brand trusts you more. */
function endDeal(s: State, d: Deal, now: number) {
  const full = d.paid === termsOf(d).weeks, car = wearer(s.cars, d.brand); if (car) delete car.fit!.sponsor; s.sponsor.deals = s.sponsor.deals.filter((x) => x !== d);
  if (full) { s.sponsor.trust[d.brand] = (s.sponsor.trust[d.brand] ?? 0) + 1; happened(s, "sponsor_done", now); } return full;
}
/** Every week that is over: what was reached but not collected comes by mail, and so does the end of a contract. */
function settleSponsors(s: State, now: number) {
  for (const d of [...s.sponsor.deals]) { const x = termsOf(d); while (d.week < weekIn(d, now)) {
    const due = reached(d) ? x.pay : 0, last = d.week === x.weeks - 1; if (due) { d.paid++; happened(s, "sponsor_paid", now); }
    if (last) { const full = endDeal(s, d, now); post(s.mail, [dealLetter(d, now, due, full ? x.credits : 0)]); break; }
    if (due) post(s.mail, [dealLetter(d, now, due)]); d.week++; d.n = 0; d.got = false;
  } }
}
/** Every car in a race advertises for the brand on it. Practice has no crowd, so it does not count. */
function advertise(s: State, out: Outcome, on: (string | undefined)[], did: Partial<Record<Goal, number>>): Outcome {
  const ads = s.sponsor.deals.flatMap((d) => { const { target } = termsOf(d), add = on.includes(d.brand) && !d.got ? Math.min(did[d.goal] ?? 0, target - d.n) : 0; if (!on.includes(d.brand) || d.got || d.n >= target) return []; d.n += add; return [{ deal: d.id, add, full: d.n >= target }]; });
  return ads.length ? { ...out, ads } : out;
}
/** A car for a race of its own kind: electric cars never race the others. */
function raceCar(s: State, id: string, now: number, ev: boolean): OwnedCar { const c = freeCar(s, id, now); need(isElectric(c) === ev, "kind"); return c; }
/** Ends the open bet. The loser's car goes with everything on it. */
function settle(s: State, won: boolean, now: number): Outcome {
  const o = s.bet.open; need(o, "race"); s.bet.open = null; s.bet = betNow(s, now);
  // Somebody from last week is not on this week's list, so there is nothing to tick off.
  if (bettorsIn(s.bet.week, cat.isEvRace(o.rival)).some((b) => b.id === o.rival)) s.bet.done[o.rival] = won ? "won" : "lost";
  if (!won) { const car = s.cars.find((c) => c.id === o.car)!; s.cars = s.cars.filter((c) => c !== car); return { bet: { won, car }, reward: earn(s, { xp: cat.lossXp(cat.BET.xp) }) }; }
  const car: OwnedCar = structuredClone({ id: `won-${o.id}`, place: freeSpot(s, cat.CAR_SIZE), ...carOf(cat.bettor(o.rival)) }); s.cars.push(car);
  happened(s, "race_won", now); happened(s, "bet_won", now); return { bet: { won, car }, reward: earn(s, { xp: cat.BET.xp }) };
}

/** One race of a knockout. A win leads to the final or to the pot, a loss ends it. */
function knockout(s: State, o: OpenPot, won: boolean, now: number): Outcome {
  const x = table(o.table), spot: Spot = { table: o.table, day: o.day, n: o.n }, { stage } = o, xp = x.xp * (stage + 1); if (won) happened(s, "race_won", now);
  if (won && !stage) { s.pot.open = { ...spot, stage: 1, run: null }; return { pot: { spot, stage, won }, reward: earn(s, { xp }) }; }
  s.pot.open = null; if (!won) return { pot: { spot, stage, won }, reward: earn(s, { xp: cat.lossXp(xp) }) };
  happened(s, "pot_won", now); return { pot: { spot, stage, won, coins: potOf(x) }, reward: earn(s, { coins: potOf(x), xp }) };
}
/** Puts the car at the line for the next race of the open knockout. */
function potStart(s: State, o: OpenPot, i: { id: string; car: string; seed: number }, now: number): Outcome {
  const c = raceCar(s, i.car, now, !!table(o.table).ev), crew = pitNow(s, now), free = pitSaves(s, crew, "fuel"), power = carPower(c); drive(s, c, cat.FUEL.perRace, now, free);
  o.run = { id: i.id, car: c.id, seed: i.seed, power, again: false }; s.race = { id: i.id, seed: i.seed, car: c.id, rival: potId(o, o.stage, power), practice: false, power, ...withPit(crew, free) }; return { race: s.race };
}
/** Writes one race into its season. The last one also gives the medal. */
function seasonRace(s: State, x: NonNullable<ReturnType<typeof champRace>>, v: Verdict, now: number): Outcome {
  const { id } = x.league, had = s.champ.runs[id], run: Season = had?.week === x.week && had.rounds.length === x.round ? had : { week: x.week, rounds: [] };
  run.rounds.push({ score: v.falseStart ? null : v.score, side: x.driver.m.id, sideScore: v.rivalScore }); s.champ.runs[id] = run;
  const place = placeOf(orderOf(id, run, run.rounds.length - 1)), pay = v.falseStart ? { coins: 0, xp: roundPay(x.league, CHAMP.drivers - 1).xp } : roundPay(x.league, place); if (!place) happened(s, "champ_race", now);
  if (!over(run)) return { champ: { id, run: structuredClone(run), place }, reward: earn(s, { ...(pay.coins && { coins: pay.coins }), xp: pay.xp }) };
  const end = placeOf(tableOf(id, run)), medals = (s.champ.medals[id] ??= [0, 0, 0]), first = !end && !medals[0]; if (end < 3) { medals[end]++; happened(s, "champ_podium", now); } if (!end) happened(s, "champ_won", now);
  return { champ: { id, run: structuredClone(run), place, end: { place: end, first } }, reward: earn(s, { ...((pay.coins || end < 3) && { coins: pay.coins + (x.league.prize[end] ?? 0) }), xp: pay.xp + x.league.xp * Math.max(1, 4 - end), ...(first && { credits: x.league.credits }) }) };
}
/** Runs the race again from the moments the player pressed, and pays for it. `crew` is empty in practice. */
function raceResult(s: State, r: NonNullable<State["race"]>, i: { inputs: RaceInputs }, now: number, crew: string[]): Outcome {
    const { launch, shifts, lift } = i.inputs, times = [launch, ...shifts];
    const car = s.cars.find((c) => c.id === r.car)!, who = racerOf(s, r.rival), street = cat.streetOf(r.rival), story = storyRace(s, r.rival), dare = dareRace(s, r.rival), duel = duelRace(s, r.rival);
    const own = r.power ?? carPower(car), theirs = cat.rivalPower(who), verdict = judge(r.seed, own, { power: theirs, skill: who.skill }, i.inputs, helpOf(r.crew ?? [], s.pit.races));
    need(times.every(Number.isFinite) && (lift === undefined || (Number.isFinite(lift) && lift >= launch)) && (verdict.falseStart || (shifts.length === 3 && times.every((t, k) => k === 0 || t > times[k - 1]))), "race");
    s.race = null; happened(s, "race_run", now); if (!verdict.falseStart) s.duel.form = formAfter(s.duel.form, verdict.score, own, theirs); happened(s, "perfect_shift", now, verdict.perfect);
    const strain = { hard: theirs >= own * cat.WEAR.stronger, tight: Math.abs(verdict.score - verdict.rivalScore) <= cat.WEAR.close, ...volts(car) }, worn = !r.practice && !verdict.falseStart && (strain.hard || strain.tight);
    // The knockout goes on with the same car, and a car at stake may be gone: nothing happens to those.
    if (!r.practice && !r.stake && !potRace(r.rival)) ins.outing(s, car, now, true);
    // A race mechanic takes the wear of a hard race, once every so many.
  const spared = worn && pitSaves(s, crew, "care"); if (worn && helpOf(crew, s.pit.races).care) s.pit.turns.care = spared ? 0 : s.pit.turns.care + 1;
  if (worn && !spared) wear(car, now); const how = { verdict, ...(worn && !spared && { strain }), ...(spared && { pit: { crew, coins: 0, xp: 0, free: false, spared } }) };
    if (r.stake) return { ...how, ...settle(s, verdict.won, now) };
    if (potRace(r.rival)) { need(s.pot.open?.run?.id === r.id, "race"); return { ...how, ...knockout(s, s.pot.open, verdict.won, now) }; }
    const day = dayOf(now); if (s.wins.day !== day) s.wins = { day, by: {} };
    if (r.practice) {
      const done = (s.wins.by.practice = (s.wins.by.practice ?? 0) + 1); if (done > cat.PRACTICE.perDay) return { ...how };
      return { ...how, reward: earn(s, { xp: verdict.won ? cat.PRACTICE.xp : cat.lossXp(cat.PRACTICE.xp) }) };
    }
    const champ = champRace(r.rival); if (champ) { if (verdict.won) happened(s, "race_won", now); return { ...how, ...seasonRace(s, champ, verdict, now) }; }
    if (duel) { const b = (s.duel.book[duel.pal.id] ??= { won: 0, lost: 0 }); b[verdict.won ? "won" : "lost"]++; happened(s, "duel_run", now); }
    if (!verdict.won) {
      const win = story ? (story.index === s.story.done[story.mode] ? story.prize.xp : AGAIN.xp) : dare ? dare.mode.xp : duel ? DUEL.xp : street ? (street.stage === (s.street[street.spot.id] ?? 0) ? cat.STREET.xp : cat.STREET.rematchXp) : cat.isBoss(who.id) ? cat.TRAIL.bossXp : cat.RACE.xp;
      return { ...how, reward: earn(s, { xp: cat.lossXp(win) }) };
    }
    if (story) { happened(s, "race_won", now); return { ...how, ...page(s, story, car, now) }; }
    if (dare) { happened(s, "race_won", now); return { ...how, reward: earn(s, darePrize(dare, s.level)) }; }
    if (duel) {
      happened(s, "race_won", now); happened(s, "duel_won", now); const pays = duelPays(s, duel.pal.id, day) === "yes"; if (pays) duelPaid(s, duel.pal.id);
      return { ...how, reward: earn(s, { xp: DUEL.xp, ...(pays && { coins: duelPrize(duel, s.level) }) }) };
    }
    if (street) {
      const { spot, stage, prize } = street, first = stage === (s.street[spot.id] ?? 0), last = first && stage === spot.racers.length - 1;
      happened(s, "race_won", now); happened(s, "street_won", now); if (first) s.street[spot.id] = stage + 1; if (last) happened(s, "spot_cleared", now);
      return { ...how, reward: earn(s, first ? { coins: prize, xp: cat.STREET.xp, ...(last && { credits: spot.credits }) } : { coins: cat.STREET.rematchCoins, xp: cat.STREET.rematchXp }) };
    }
    if (cat.isBoss(who.id)) {
      happened(s, "race_won", now); const stop = trailNow(s, now).here?.[0];
      // The map can change while the race is on. The win still pays like any other.
      return stop?.boss === cat.plainId(who.id) ? { ...how, ...walk(s, stop, 0, now) } : { ...how, reward: earn(s, { coins: cat.RACE.coins, xp: cat.RACE.xp }) };
    }
    const won = (s.wins.by[who.id] = (s.wins.by[who.id] ?? 0) + 1); happened(s, "race_won", now);
    return won > cat.RACE.perDay ? { ...how, capped: true, reward: earn(s, { xp: cat.RACE.xp }) } : { ...how, reward: earn(s, { coins: cat.RACE.coins, xp: cat.RACE.xp }) };
}
/** Every race counts for the stars of who was there, and the prize people add their share to what it paid. */
function shareOut(s: State, out: Outcome, crew: string[], free: boolean, now: number): Outcome {
  if (!crew.length) return out; const help = helpOf(crew, s.pit.races);
  // A pot holds what the four put in, so nobody adds to it.
  const extra = { coins: out.pot ? 0 : Math.round((out.reward?.coins ?? 0) * help.coins), xp: Math.round((out.reward?.xp ?? 0) * help.xp) }, more = earn(s, extra);
  for (const id of crew) s.pit.races[id] = (s.pit.races[id] ?? 0) + 1;
  if (help.fuel) s.pit.turns.fuel = free ? 0 : s.pit.turns.fuel + 1; happened(s, "pit_raced", now);
  return { ...out, pit: { ...extra, crew, free, spared: !!out.pit?.spared }, ...(out.reward && { reward: { ...out.reward, ...(extra.coins && { coins: out.reward.coins! + extra.coins }), xp: (out.reward.xp ?? 0) + extra.xp, levels: [...out.reward.levels, ...more.levels] } }) };
}
const withPit = (crew: string[], free: boolean) => ({ ...(crew.length && { crew }), ...(free && { free: true as const }) });

/** Each entry matches one route in architecture.md. `id` is made once per click, so a repeat changes nothing. */
/** What everything at Nadh Truck needs. */
function depot(s: State) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= tk.HAUL.level, "level"); }
/** What everything at the bus terminal needs. */
function hall(s: State) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= bu.BUS.level, "level"); }
/** What everything at the car wash needs. */
function foam(s: State) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= cw.CARWASH.level, "level"); }
/** The audio shop and the interior shop: two of the same kind, with the same rules for bays, team and bills. */
type ShopKey = "audio" | "interior";
const shopKeys: ShopKey[] = ["audio", "interior"], openAt: Record<ShopKey, number> = { audio: au.AUDIO.level, interior: ti.INTERIOR.level };
/** Everything with a bill for running costs. */
type BillKey = ShopKey | "ac" | "volt" | "repair";
const billKeys: BillKey[] = [...shopKeys, "ac", "volt", "repair"];
/** What everything at the AC shop needs. */
function polar(s: State) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= ac.AC.level, "level"); }
/** What everything at the electrics shop needs. */
function spark(s: State) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= vt.VOLT.level, "level"); }
/** What everything at the car workshop needs. */
function lift(s: State) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= rp.REPAIR.level, "level"); }
/** What everything at such a shop needs. */
function studio(s: State, k: ShopKey) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= openAt[k], "level"); }
/** A free bay and a free hand for one more car, and no bill that is too late. */
function shopPlace(s: State, k: ShopKey, by: number, now: number) { const w = s[k]; need(!au.stopped(w, now), "audio_bill"); const hand = au.handOf(w, by), bay = au.freeBays(w)[0]; need(hand, "gone"); need(bay && !au.busyWith<Pick<au.Job, "by" | "end">>(w, by, now), "audio_full"); return { hand, bay }; }
/** Payday in one of the businesses without books of its own. On time it also brings what the regular customers leave behind. */
function payWage(s: State, id: st.PlainId, b: st.Bill, now: number, fine = st.payFine(b, now)) { const perk = now > b.due && fine ? 0 : b.perk; if (perk) pay(s, { coins: perk }); pay(s, { coins: -(b.wage + fine) }); b.paid = now; if (fine) b.fine = fine; happened(s, "payday", now); void id; return { wage: b.wage, perk, fine }; }
/** What everything about the people in a business needs: it stands, and there is such a place in the team. */
function office(s: State, id: LandId, now: number, role?: string) { need(lands.some((l) => l.id === id), "gone"); const p = plotOf(s, id); need(p, "land"); need(now >= p.ready, "building"); need(role === undefined || st.roleBook[id].some((r) => r.id === role), "gone"); }
const letterOf = (s: State, id: LandId, who: number, now: number) => { const p = st.waiting(s, id, now).find((x) => x.who === who); need(p, "gone"); return p; };
/** Nobody can go in the middle of a job that needs them. */
function spare(s: State, id: LandId, who: number, now: number) {
  if (id === "audio" || id === "interior") need(!au.busyWith<Pick<au.Job, "by" | "end">>(s[id], who, now), "crew");
  if (id === "ac") need(ac.freeHands(s.ac, now) >= ac.AC.more, "crew"); if (id === "volt") need(s.volt.staff.find((p) => p.who === who)?.role === "desk" || vt.freeHands(s.volt, now) >= 1, "crew"); if (id === "repair") need(s.repair.staff.find((p) => p.who === who)?.role === "desk" || rp.freeHands(s.repair, now) >= 1, "crew");
}
function payShop(s: State, b: au.Bill, now: number, fine = au.fineFor(b, now)) { const coins = au.billSum(b) + fine; pay(s, { coins: -coins }); b.paid = now; if (fine) b.fine = fine; return { coins, fine }; }
function payTaxes(s: State, week: number, now: number, fine = fineOf(s.tax.bills.find((b) => b.week === week)!, now)) { const b = s.tax.bills.find((x) => x.week === week)!, coins = taxSum(b) + fine; pay(s, { coins: -coins }); b.paid = now; if (fine) b.fine = fine; happened(s, "tax_paid", now); return { coins, fine }; }
/** Closes the months that are over. What is on automatic is paid as soon as there are coins for it, without a fine. */
function settleBooks(s: State, now: number) {
  st.settleStaff(s, now); settleTax(s, now); au.settleAudio(s.audio, now); au.settleAudio(s.interior, now); ac.settleAc(s.ac, now); vt.settleVolt(s.volt, now); rp.settleRepair(s.repair, now);
  if (s.hr.auto) for (const { id, b } of st.unpaidWages(s).reverse()) if (s.coins + b.perk >= b.wage) payWage(s, id, b, now, 0);
  for (const k of billKeys) if (s[k].auto) for (const b of au.unpaid(s[k]).reverse()) if (s.coins >= au.billSum(b)) payShop(s, b, now, 0);
  if (s.tax.auto) for (const b of owed(s.tax).reverse()) if (s.coins >= taxSum(b)) payTaxes(s, b.week, now, 0);
}
/** What everything at the Angkot Garage needs. */
function pool(s: State) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= ak.ANGKOT.level, "level"); }
/** What everything in the hospital needs. */
function hospital(s: State) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= am.AID.level, "level"); }
export const actions = {
  startJob(s: State, i: { id: string; job: string; bay: string; crew?: string }, now: number): Outcome {
    if (s.runs.some((r) => r.id === i.id)) return {};
    const j = cat.job(i.job), bay = s.items.find((x) => x.id === i.bay);
    need(bay && isBay(bay) && bay.place, "no_bay"); need(!s.runs.some((r) => r.bay === i.bay), "bay_busy");
    need(s.level >= j.level, "level"); const who = i.crew ? worker(i.crew) : undefined;
    if (who) { need(who.id in s.crew, "gone"); need(!crewBusy(s, who.id, now), "crew"); } else need(workersBusy(s, now) < cat.workersAt(s.level), "workers");
    pay(s, { coins: -j.cost });
    const x = jobWith(j, who, who && s.crew[who.id], mastery(s.skill, j.id).level), ms = s.tutorial === 0 ? cat.TUTORIAL_JOB_MS : bayTime(x.ms, bay.item, j.id);
    s.runs.push({ id: i.id, job: j.id, bay: i.bay, startedAt: now, endsAt: now + ms, expiresAt: now + ms + (x.safe ? 100 * 365 * 86_400_000 : cat.graceFor(j.ms)), coins: seasonPay(now, "job", j.id, x.coins), xp: x.xp, ...(who && { crew: who.id }) });
    happened(s, "job_started", now); return {};
  },
  /** Pays for finished work, or clears spoiled work for nothing. */
  collect(s: State, i: { run: string }, now: number): Outcome {
    if (s.lastCollected.includes(i.run)) return {};
    const r = s.runs.find((x) => x.id === i.run); need(r, "gone");
    const status = runStatus(r, now); need(status !== "working", "not_ready");
    s.runs = s.runs.filter((x) => x !== r); s.lastCollected = [r.id, ...s.lastCollected].slice(0, 20);
    if (status === "spoiled") return {};
    if (r.crew) s.crew[r.crew]++; const quick = quickBonus(r, now)?.coins ?? 0;
    const had = mastery(s.skill, r.job), level = masteryOf(r.job, s.skill[r.job] = had.done + 1), up = level > had.level, prize: { coins: number; credits?: number } = up ? PRIZES[level - 1] : { coins: 0 };
    const reward = earn(s, { coins: r.coins + vipPay(s.vip, r.coins) + quick + prize.coins, xp: r.xp, ...(prize.credits && { credits: prize.credits }) }); happened(s, "job_collected", now); if (suits(s.items.find((x) => x.id === r.bay)?.item ?? "", r.job)) happened(s, "special_job", now); if (quick) happened(s, "quick_collected", now); return { reward, ...(quick && { quick }), ...(up && { mastery: { job: r.job, level } }) };
  },
  /** Employees are paid once and stay. */
  hire(s: State, i: { worker: string }, now: number): Outcome {
    const w = worker(i.worker); if (w.id in s.crew) return {};
    need(s.level >= w.level, "level"); pay(s, { coins: -w.price }); s.crew[w.id] = 0; happened(s, "crew_hired", now); return {};
  },
  finishNow(s: State, i: { run: string }, now: number): Outcome {
    const r = s.runs.find((x) => x.id === i.run); need(r, "gone");
    if (runStatus(r, now) !== "working") return {};
    pay(s, { credits: -cat.rushJob(r.endsAt - now) }); r.expiresAt = now + (r.expiresAt - r.endsAt); r.endsAt = now; return {};
  },
  buyCar(s: State, i: { id: string; model: string }, now: number): Outcome {
    if (s.cars.some((c) => c.id === i.id)) return {};
    const m = cat.carModel(i.model); need(s.level >= m.level, "level"); pay(s, { coins: -m.price });
    s.cars.push({ id: i.id, model: m.id, paint: m.paint, place: freeSpot(s, cat.CAR_SIZE) }); happened(s, "car_bought", now); return {};
  },
  /** `paint` is what the player saw. When a new week began in between, nothing happens. */
  /** A new electric car from the dealer of its brand, on a day when it is on show. */
  /** `price` is what the player saw. */
  evBuy(s: State, i: { id: string; model: string; price?: number }, now: number): Outcome {
    if (s.cars.some((c) => c.id === i.id)) return {};
    const m = evModel(i.model); need(m && evToday(m.brand, dayOf(now)).includes(m.id), "dealer"); need(s.level >= m.level, "level"); const ask = askOf(s, m.brand, m.id, now); need(i.price === undefined || i.price === ask.price, "price"); pay(s, { coins: -ask.price });
    const place = freeSpot(s, cat.CAR_SIZE); s.cars.push({ id: i.id, model: m.id, paint: m.paint, place, ...markOf(m.id, ask.price) }); happened(s, "car_bought", now); return { stored: !place };
  },
  /** A new car from a petrol dealer or a sports car dealer, on a day when it is on show. `price` is what the player saw. */
  gasBuy(s: State, i: { id: string; dealer: string; model: string; price: number }, now: number): Outcome {
    if (s.cars.some((c) => c.id === i.id)) return {};
    need((isSportDealer(i.dealer) ? sportToday(i.dealer, dayOf(now)) : isGasDealer(i.dealer) ? gasToday(i.dealer, dayOf(now)) : []).includes(i.model), "dealer"); const m = cat.carModel(i.model), ask = askOf(s, i.dealer, m.id, now); need(s.level >= m.level, "level"); need(i.price === ask.price, "price"); pay(s, { coins: -ask.price });
    const place = freeSpot(s, cat.CAR_SIZE); s.cars.push({ id: i.id, model: m.id, paint: m.paint, place, ...markOf(m.id, ask.price) }); happened(s, "car_bought", now); return { stored: !place };
  },
  /** A test drive begins. The petrol dealers count them. `left` is what the player saw, so a second press is not a second drive. */
  testDrive(s: State, i: { dealer: string; model: string; left: number }, now: number): Outcome {
    need(isDealer(i.dealer), "dealer"); const left = drivesLeft(s, i.dealer, now); need(stockOf(i.dealer, now).some((o) => o.model === i.model), "dealer"); if (left === null) return {}; need(left > 0, "trials"); if (left !== i.left) return {};
    const day = dayOf(now); s.trials = { day, by: { ...(s.trials.day === day ? s.trials.by : {}), [i.dealer]: TRIAL.perDay - left + 1 } }; return {};
  },
  dealerBuy(s: State, i: { id: string; model: string; paint: string; price?: number }, now: number): Outcome {
    if (s.cars.some((c) => c.id === i.id)) return {};
    const o = dealerNow(now).offers.find((x) => x.model === i.model && x.paint === i.paint); need(o, "dealer");
    const m = cat.carModel(o.model), ask = askOf(s, FERRARI, m.id, now); need(s.level >= m.level, "level"); need(i.price === undefined || i.price === ask.price, "price"); pay(s, { coins: -ask.price });
    const place = freeSpot(s, cat.CAR_SIZE); s.cars.push({ id: i.id, model: m.id, paint: o.paint, place, ...(o.rim && { rim: o.rim, rims: [o.rim] }), ...markOf(m.id, ask.price) }); happened(s, "car_bought", now); return { stored: !place };
  },
  /** One search in the scrap heaps. A few a day are free, some more cost coins. */
  junkDig(s: State, i: { id: string; seed: number; free: boolean }, now: number): Outcome {
    if (s.junk.last === i.id) return {};
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= JUNK.level, "level"); const left = searches(s, now); need(left.free || left.more > 0, "claimed"); need(left.free || !i.free, "claimed");
    if (!left.free) pay(s, { coins: -JUNK.coins }); s.junk = { ...s.junk, day: dayOf(now), n: left.n + 1, last: i.id }; happened(s, "junk_dug", now);
    const dug = dig(i.seed), f = finds.find((x) => x.id === dug.id)!; if (dug.kind) s.junk.parts[dug.kind] = (s.junk.parts[dug.kind] ?? 0) + f.parts!; if (dug.item) give(s, i.id, dug.item); s.can += f.fuel ?? 0;
    return { dug, reward: earn(s, { coins: f.coins, credits: f.credits, xp: JUNK.xp }) };
  },
  junkBuy(s: State, i: { id: string; wreck: string }, now: number): Outcome {
    if (s.junk.cars.some((c) => c.id === i.id)) return {};
    const y = yardNow(s, now), w = y.wrecks.find((x) => x.id === i.wreck); need(w && !w.sold, "yard"); need(s.level >= w.level, "level"); need(s.junk.cars.length < JUNK.cars, "projects"); pay(s, { coins: -w.price });
    s.junk.taken = [...s.junk.taken.filter((id) => y.wrecks.some((x) => x.id === id)), w.id]; s.junk.cars.push({ id: i.id, model: w.model, need: w.need, got: {} }); return {};
  },
  /** Puts every part of one kind that lies on the rack on the car, or of all kinds. */
  junkFit(s: State, i: { car: string; kind?: PartKind }): Outcome {
    const c = s.junk.cars.find((x) => x.id === i.car); need(c && (i.kind === undefined || isKind(i.kind)), "gone"); let n = 0;
    for (const { id } of kinds) if (i.kind === undefined || i.kind === id) { const k = Math.min(lacks(c, id), s.junk.parts[id] ?? 0); if (k > 0) { c.got[id] = (c.got[id] ?? 0) + k; s.junk.parts[id]! -= k; n += k; } }
    if (!n) { need(i.kind ? lacks(c, i.kind) <= 0 : progress(c).done, "parts"); return {}; }
    return { reward: earn(s, { xp: n * JUNK.fitXp }) };
  },
  /** Two parts nobody needs for one you do. `have` is how many of that kind you had, so a second click changes nothing. */
  junkSwap(s: State, i: { kind: PartKind; have: number }): Outcome {
    need(isKind(i.kind), "gone"); if ((s.junk.parts[i.kind] ?? 0) !== i.have) return {};
    need(s.junk.cars.reduce((n, c) => n + lacks(c, i.kind), 0) > i.have, "gone"); const free = spares(s); need(spareCount(s) >= JUNK.swap, "parts");
    // From the biggest pile first.
    for (let n = 0; n < JUNK.swap; n++) { const from = kinds.reduce((a, b) => (free[b.id] > free[a.id] ? b : a)).id; free[from]--; s.junk.parts[from]!--; }
    s.junk.parts[i.kind] = i.have + 1; return {};
  },
  /** Sells what no wreck of yours needs. */
  junkSell(s: State, _: object): Outcome {
    const n = spareCount(s); if (!n) return {}; for (const [k, x] of Object.entries(spares(s))) if (x) s.junk.parts[k as PartKind]! -= x; return { reward: earn(s, { coins: n * JUNK.sell }) };
  },
  /** The last step: a coat of paint, and it drives out as your own car. */
  junkDone(s: State, i: { car: string; paint: string }, now: number): Outcome {
    if (s.cars.some((c) => c.id === i.car)) return {};
    const c = s.junk.cars.find((x) => x.id === i.car); need(c, "gone"); need(progress(c).done, "parts"); need(/^#[0-9a-f]{6}$/.test(i.paint), "color");
    const place = freeSpot(s, cat.CAR_SIZE); s.junk.cars = s.junk.cars.filter((x) => x !== c); s.cars.push({ id: c.id, model: c.model, paint: i.paint, place }); happened(s, "car_restored", now); return { stored: !place, reward: earn(s, { xp: JUNK.doneXp }) };
  },
  /** Service at a dealer: dearer than the workshop, but done at once. `total` is what the player saw. */
  dealerService(s: State, i: { dealer: string; car: string; parts: cat.CareId[]; total: number }, now: number): Outcome {
    need(isDealer(i.dealer), "dealer"); const d = dealerOf(i.dealer), own = s.cars.find((x) => x.id === i.car); need(own, "gone"); need(servesHere(d, own.model), "not_here");
    const cut = serviceCut(s, d.id, now), bill = serviceBill(d, own, i.parts, now, cut.off); if (!bill.lines.length) return {}; need(bill.total === i.total, "price"); const c = freeCar(s, i.car, now);
    pay(s, { coins: -bill.total }); c.care = { ...c.care }; for (const l of bill.lines) c.care[l.id] = { at: now, races: 0 }; if (cut.voucher) spend(s, couponFor(s, plainBrand(d.id), "service", now)); happened(s, "dealer_served", now); return { served: bill };
  },
  /** Your car and coins for one that the dealer has today. The new one takes the place of the old one. `pay` is what the player saw. */
  dealerTrade(s: State, i: { id: string; dealer: string; car: string; model: string; paint: string; pay: number }, now: number): Outcome {
    if (s.cars.some((c) => c.id === i.id)) return {};
    need(isDealer(i.dealer), "dealer"); const x = stockOf(i.dealer, now).find((o) => o.model === i.model && o.paint === i.paint), own = s.cars.find((c) => c.id === i.car); need(x, "dealer"); need(own, "gone"); need(s.level >= cat.carModel(x.model).level, "level");
    const swap = tradeIn(dealerOf(i.dealer), own, carWorth(own) - cat.carModel(own.model).price, x.model, s.market, now, askOf(s, i.dealer, x.model, now).price); need(swap.pay > 0, "trade_up"); need(swap.pay === i.pay, "price"); need(s.coins >= swap.pay, "coins");
    // One goes and one comes, so the last car can be traded too.
    const c = freeCar(s, i.car, now); need(!c.hit, "damaged"); pay(s, { coins: -swap.pay }); const { place } = c; s.cars = s.cars.filter((y) => y !== c);
    const spot = place ?? freeSpot(s, cat.CAR_SIZE); s.cars.push({ id: i.id, model: x.model, paint: x.paint, place: spot, ...(x.rim && { rim: x.rim, rims: [x.rim] }), ...markOf(x.model, swap.price) }); happened(s, "car_bought", now); happened(s, "car_traded", now); return { stored: !spot, swap };
  },
  /** A ticket to the motor show for today. `price` is what the player saw. */
  fairTicket(s: State, i: { price: number }, now: number): Outcome { need(fairAt(now).open, "fair_closed"); if (hasTicket(s, now)) return {}; const price = ticketPrice(now); need(i.price === price, "price"); pay(s, { coins: -price }); s.fair.ticket = dayOf(now); return {}; },
  /** A car from a booth of the motor show, with a souvenir. `price` is what the player saw. */
  fairBuy(s: State, i: { id: string; booth: string; model: string; price: number }, now: number): Outcome {
    if (s.cars.some((c) => c.id === i.id)) return {};
    need(fairAt(now).open, "fair_closed"); need(hasTicket(s, now), "fair_ticket"); need(isBooth(i.booth) && lineupOf(i.booth, now).includes(i.model), "fair_booth"); const m = cat.carModel(i.model), coupon = couponFor(s, i.booth, "car", now), d = dealOf(i.booth, m.id, now, coupon?.off); need(s.level >= m.level, "level"); need(d.price === i.price, "price");
    pay(s, { coins: -d.price }); spend(s, coupon); const place = freeSpot(s, cat.CAR_SIZE); s.cars.push({ id: i.id, model: m.id, paint: m.paint, place, ...(d.promo && { promo: d.promo }) }); happened(s, "car_bought", now); return { stored: !place, ...souvenir(s, now) };
  },
  /** The same, with your car in part payment. It works like at a dealer. */
  fairTrade(s: State, i: { id: string; booth: string; car: string; model: string; pay: number }, now: number): Outcome {
    if (s.cars.some((c) => c.id === i.id)) return {};
    need(fairAt(now).open, "fair_closed"); need(hasTicket(s, now), "fair_ticket"); need(isBooth(i.booth) && lineupOf(i.booth, now).includes(i.model), "fair_booth"); const m = cat.carModel(i.model), own = s.cars.find((c) => c.id === i.car); need(own, "gone"); need(s.level >= m.level, "level");
    const coupon = couponFor(s, i.booth, "car", now), swap = fairSwap(i.booth, own, extrasOn(own), m.id, s.market, now, coupon?.off); need(swap.pay > 0, "trade_up"); need(swap.pay === i.pay, "price"); need(s.coins >= swap.pay, "coins");
    const c = freeCar(s, i.car, now); need(!c.hit, "damaged"); pay(s, { coins: -swap.pay }); s.cars = s.cars.filter((y) => y !== c); const place = c.place ?? freeSpot(s, cat.CAR_SIZE);
    const { promo } = dealOf(i.booth, m.id, now, coupon?.off); s.cars.push({ id: i.id, model: m.id, paint: m.paint, place, ...(promo && { promo }) }); spend(s, coupon); happened(s, "car_bought", now); happened(s, "car_traded", now); return { stored: !place, swap, ...souvenir(s, now) };
  },
  /** The quiz of a booth. Every booth once in a show, a few a day, and there is always a prize. `picks` are the answers. */
  fairQuiz(s: State, i: { booth: string; picks: number[] }, now: number): Outcome {
    need(isBooth(i.booth), "fair_booth"); if (quizDone(s, i.booth, now)) return {}; need(fairAt(now).open, "fair_closed"); need(hasTicket(s, now), "fair_ticket"); need(boothsLeft(s, now) > 0, "quiz_done"); need(Array.isArray(i.picks) && i.picks.length === BOOTH_QUIZ.questions, "not_ready");
    const { key } = fairAt(now), q = s.fair.quiz, right = rightAnswers(i.booth, now, i.picks), prize = boothPrize(i.booth, right), again = prize.kind === "sticker" && owns(s, prize.id), coupon = couponOf(i.booth, prize, now);
    s.fair = { ...s.fair, quiz: { key, day: dayOf(now), n: BOOTH_QUIZ.perDay - boothsLeft(s, now) + 1, done: [...(q.key === key ? q.done : []), i.booth] }, coupons: coupon ? [...s.fair.coupons.filter((c) => c.booth !== coupon.booth || c.kind !== coupon.kind), coupon] : s.fair.coupons };
    if (prize.kind === "sticker" && !again) s.stickers.own.push(prize.id); if (prize.kind === "fuel") s.can += prize.n; if (prize.kind === "power") s.power.kwh += prize.n; happened(s, "fair_quiz", now);
    return { booth: { right, prize, ...(again && { again }) }, reward: earn(s, { coins: again ? BOOTH_QUIZ.again : prize.kind === "coins" ? prize.n : 0, credits: prize.kind === "gems" ? prize.n : 0, xp: 3 + right * 2 }) };
  },
  /** Starts the long test drive of a coupon. */
  fairDrive(s: State, i: { booth: string }, now: number): Outcome { const c = couponFor(s, i.booth, "drive", now); need(c, "gone"); spend(s, c); return {}; },
  /** Puts today's price list of a brand in the bag. It takes the place of an older one from the same place. */
  takeBrochure(s: State, i: { brand: string; place: BrochureItem["place"] }, now: number): Outcome {
    if (i.place === "fair") { need(isBooth(i.brand), "fair_booth"); need(fairAt(now).open, "fair_closed"); need(hasTicket(s, now), "fair_ticket"); } need(given(i.brand, i.place, now), "dealer");
    s.bag = { ...s.bag, items: [...s.bag.items.filter((x) => x.kind !== "brochure" || x.brand !== i.brand || x.place !== i.place), { kind: "brochure", brand: i.brand, place: i.place, at: now }] }; return {};
  },
  dropBrochure(s: State, i: { brand: string; place: BrochureItem["place"] }): Outcome { s.bag = { ...s.bag, items: s.bag.items.filter((x) => x.kind !== "brochure" || x.brand !== i.brand || x.place !== i.place) }; return {}; },
  /** A first talk with the rare guest who is here now. After it you may keep the number. */
  meetSecret(s: State, i: { who: string; spot: Visit }, now: number): Outcome {
    if (s.phone.met?.who === i.who) return {};
    const x = secretHere(s, i.spot, now); need(x && x.who.id === i.who, "gone"); s.phone = { ...s.phone, met: { key: x.key, who: i.who } }; happened(s, "secret_met", now); return { reward: earn(s, { xp: 15 }) };
  },
  /** Keeps the number of somebody you know. */
  saveContact(s: State, i: { who: string }, now: number): Outcome {
    if (contactOf(s, i.who)) return {};
    need(canSave(s, i.who), "gone"); const x = meetNow(now), here = entryAt(s, x)?.talked.includes(i.who), where = isSecret(i.who) ? whereOf(s.phone.met!.key) : here ? x!.kind : "cafe";
    s.phone = { ...s.phone, list: [...s.phone.list, { id: i.who, no: numberOf(i.who), where, at: now }] }; happened(s, "contact_saved", now); return {};
  },
  /** You are in the garage of a rare friend. It counts once a day. */
  seeSecret(s: State, i: { who: string }, now: number): Outcome {
    need(isSecret(i.who) && contactOf(s, i.who), "gone"); const had = s.phone.visits[i.who], day = dayOf(now); if (had?.day === day) return {};
    s.phone = { ...s.phone, visits: { ...s.phone.visits, [i.who]: { n: (had?.n ?? 0) + 1, day } } }; happened(s, "secret_visited", now); return {};
  },
  /** The souvenir stamp of that garage, once each. */
  stampSecret(s: State, i: { who: string }): Outcome {
    need(isSecret(i.who) && contactOf(s, i.who), "gone"); if (s.phone.stamps.includes(secret(i.who).id)) return {};
    s.phone = { ...s.phone, stamps: [...s.phone.stamps, i.who] }; return { reward: earn(s, { ...STAMP, xp: 25 }) };
  },
  /** The report of this month was read. */
  hrdSeen(s: State, _: object, now: number): Outcome { s.hrd = { ...s.hrd, seen: monthOf(now) }; return {}; },
  /** An offer to somebody who applies at a dealer. `left` is how many tries the player saw, so a second press is not a second offer. */
  hrdOffer(s: State, i: { brand: string; who: number; pay: number; left: number }, now: number): Outcome {
    const x = officeOf(s, i.brand, now), j = x.jobs.find((q) => q.who === i.who); if (!j || j.left !== i.left) return {}; need(j.left > 0, "gone"); need(HRD.offers.some((p) => i.pay === Math.round((usual(i.brand, j.role) * p) / 1000) * 10), "price"); need(affords(i.brand, x, i.pay), "hrd_budget");
    const talk = offerPay(i.brand, x, j, i.pay); if (!talk.ok) return { hr: talk }; s.hrd = { ...s.hrd, hired: s.hrd.hired + 1, paid: s.hrd.paid + talk.coins }; happened(s, "hrd_hired", now); return { hr: talk, reward: earn(s, { coins: talk.coins, xp: 8 }) };
  },
  /** Asks the office for a raise. Once a month for each person. */
  hrdRaise(s: State, i: { brand: string; who: number; by: number }, now: number): Outcome {
    const x = officeOf(s, i.brand, now), p = x.team.find((q) => q.who === i.who); need(p, "gone"); need(p.talk !== x.m, "hrd_talked"); need((HRD.raises as readonly number[]).includes(i.by), "price"); need(affords(i.brand, x, raised(p, i.by) - p.pay), "hrd_budget"); return { hr: askRaise(i.brand, x, p, i.by) };
  },
  /** Joins the crew of this year's show. */
  fairJoin(s: State, _: object, now: number): Outcome { const f = fairAt(now); need(f.open, "fair_closed"); need(hasTicket(s, now), "fair_ticket"); s.fair.hired = f.key; return {}; },
  /** A shift begins. One that was left halfway goes on where it was, so it cannot be drawn again. */
  fairShift(s: State, i: { id: string; seed: number }, now: number): Outcome {
    if (s.fair.open) return {}; need(hiredNow(s, now), "fair_closed"); need(hasTicket(s, now), "fair_ticket"); need(shiftsLeft(s, now) > 0, "claimed"); need(Number.isInteger(i.seed) && i.seed >= 0, "gone");
    s.fair = { ...s.fair, n: FAIR.crew.perDay - shiftsLeft(s, now) + 1, day: dayOf(now), open: { id: i.id, seed: i.seed, at: now } }; return {};
  },
  /** The end of a shift. `picks` are the booths you sent the visitors to; the engine counts who was happy. */
  fairPay(s: State, i: { id: string; picks: number[] }, now: number): Outcome {
    const o = s.fair.open; if (!o || o.id !== i.id) return {}; need(Array.isArray(i.picks) && i.picks.length === FAIR.crew.visitors, "not_ready");
    const happy = guestsOf(o.seed, o.at).filter((g, k) => g.right === i.picks[k]).length, coins = wage(happy); s.fair = { ...s.fair, open: null, shifts: s.fair.shifts + 1, paid: s.fair.paid + coins }; happened(s, "fair_shift", now); return { shift: { happy, coins }, reward: earn(s, { coins, xp: 10 + happy * 5 }) };
  },
  sellCar(s: State, i: { car: string }, now: number): Outcome {
    const c = letGo(s, i.car, now); return { reward: earn(s, { coins: sellsFor(c) }) };
  },
  /** `price` is what the player saw. When the market moved in between, nothing happens. */
  marketBuy(s: State, i: { id: string; model: string; price: number }, now: number): Outcome {
    if (s.cars.some((c) => c.id === i.id)) return {};
    const m = cat.carModel(i.model), gems = forGems(m.id), price = asks(m.id, demand(s.market, m.id, tickOf(now))); need(s.level >= m.level, "level"); need(price === i.price, "price");
    pay(s, gems ? { credits: -price } : { coins: -price }); trade(s, m.id, MARKET.bought, now);
    const place = freeSpot(s, cat.CAR_SIZE); s.cars.push({ id: i.id, model: m.id, paint: m.paint, place, ...(gems && { gems: true as const }) }); happened(s, "car_bought", now); return { stored: !place };
  },
  marketSell(s: State, i: { car: string; coins: number; credits: number }, now: number): Outcome {
    const own = s.cars.find((c) => c.id === i.car); need(own, "gone"); const pays = marketPays(s, own, now); need(pays.coins === i.coins && pays.credits === i.credits, "price");
    letGo(s, i.car, now); trade(s, own.model, MARKET.sold, now); return { reward: earn(s, { ...(pays.coins && { coins: pays.coins }), ...(pays.credits && { credits: pays.credits }) }) };
  },
  /** Takes a seat at the sale of one car. It starts now, and every lot can be tried once. */
  auctionJoin(s: State, i: { lot: string }, now: number): Outcome {
    if (s.auction.live?.id === i.lot) return {};
    const lot = readLot(i.lot); need(lot && lot.id.startsWith(`${sessionOf(now)}-`), "ended"); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= AUCTION.level && s.level >= lot.level, "level"); need(!s.auction.done.includes(lot.id), "ended");
    // A sale you only watched leaves nothing behind.
    const old = s.auction.live; need(!old || (!old.held && liveNow(old, now).stage === "over"), "sale"); need(s.coins >= lot.start, "coins");
    s.auction.done = [...s.auction.done.filter((id) => id.startsWith(`${sessionOf(now)}-`)), lot.id]; s.auction.live = { id: lot.id, at: now, bids: [], held: 0 }; return {};
  },
  /** `amount` is what the button said. If somebody was quicker, nothing happens. The coins are taken now, and those of your last bid come back. */
  auctionBid(s: State, i: { lot: string; amount: number }, now: number): Outcome {
    const live = s.auction.live; need(live && live.id === i.lot, "ended"); const x = liveNow(live, now); need(x.stage !== "over", "ended"); if (x.top?.who === YOU) return {};
    need(i.amount >= x.next, "outbid"); need(i.amount <= x.next + AUCTION.jump * x.lot.step && (i.amount - x.next) % x.lot.step === 0, "price");
    move(s, { coins: live.held - i.amount }); live.held = i.amount; live.bids.push({ amount: i.amount, at: now }); return {};
  },
  /** After the hammer: the car is yours, or your coins come back. */
  auctionEnd(s: State, i: { lot: string }, now: number): Outcome {
    const live = s.auction.live; if (!live || live.id !== i.lot) return {};
    const { lot, stage, top } = liveNow(live, now); need(stage === "over", "not_ready"); s.auction.live = null;
    if (top?.who !== YOU) { move(s, { coins: live.held }); return { sale: { won: false, price: top?.amount ?? 0 } }; }
    const place = freeSpot(s, cat.CAR_SIZE); s.cars.push({ id: `lot-${lot.id}`, place, ...structuredClone(lotCar(lot)) }); s.vip.spent += top.amount; money(s.stats, { coins: -top.amount }); happened(s, "car_bought", now); happened(s, "auction_won", now); return { sale: { won: true, price: top.amount, stored: !place }, reward: earn(s, { xp: AUCTION.xp }) };
  },
  /** Brings a car of your own. It leaves the garage and stands in the hall until the sale is over. */
  auctionSell(s: State, i: { car: string; start: StartId; span: SpanId; seed: number }, now: number): Outcome {
    if (s.auction.mine?.car.id === i.car) return {};
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= AUCTION.level, "level"); need(isStart(i.start) && isSpan(i.span) && Number.isSafeInteger(i.seed) && i.seed >= 0, "gone"); need(!s.auction.mine, "sale"); const left = slotsLeft(s, now); need(left > 0, "sales");
    const car = letGo(s, i.car, now), value = auctionValue(s, car, now); s.auction = { ...s.auction, day: dayOf(now), n: AUCTION.perDay - left + 1, mine: { car: { ...car, place: null }, seed: i.seed, value, start: i.start, span: i.span, at: now } }; return {};
  },
  /** Your sale is over: the coins without the share of the hall, or the car back. */
  auctionCollect(s: State, i: { car: string }, now: number): Outcome {
    const mine = s.auction.mine; if (!mine || mine.car.id !== i.car) return {};
    const { stage, top } = mineNow(mine, now); need(stage === "over", "not_ready"); s.auction.mine = null;
    if (!top) { const place = freeSpot(s, cat.CAR_SIZE); s.cars.push({ ...mine.car, place }); return { sale: { won: false, price: 0, stored: !place } }; }
    trade(s, mine.car.model, MARKET.sold, now); happened(s, "auction_sold", now); return { sale: { won: true, price: top.amount }, reward: earn(s, { coins: yours(top.amount), xp: AUCTION.xp }) };
  },
  paint(s: State, i: { car: string; hex: string; with: "coins" | "credits" }, now: number): Outcome {
    const c = s.cars.find((x) => x.id === i.car); need(c, "gone"); need(/^#[0-9a-f]{6}$/.test(i.hex), "color");
    if (c.paint === i.hex) return {};
    // The first coat is on the house, so the tutorial can never get stuck.
    if (s.tutorial !== 2) pay(s, i.with === "coins" ? { coins: -cat.PAINT.coins } : { credits: -cat.PAINT.credits });
    c.paint = i.hex; const reward = earn(s, { xp: cat.PAINT.xp }); happened(s, "car_painted", now); return { reward };
  },
  /** Buys a set of rims for this car if it does not have it yet, and puts it on. Exclusive ones cost gems and nothing else. */
  fitRim(s: State, i: { car: string; rim: string }, now: number): Outcome {
    const c = s.cars.find((x) => x.id === i.car); need(c, "gone");
    if (i.rim === cat.STANDARD_RIM) { delete c.rim; return {}; }
    const r = cat.rim(i.rim);
    if (!c.rims?.includes(r.id)) { need(s.level >= r.level, "level"); pay(s, r.gems ? { credits: -r.gems } : { coins: -r.price }); c.rims = [...(c.rims ?? []), r.id]; happened(s, "rim_bought", now); }
    c.rim = r.id; return {};
  },
  /** The same for every other slot. */
  fitPart(s: State, i: { car: string; slot: cat.Slot; part: string }, now: number): Outcome {
    const c = s.cars.find((x) => x.id === i.car); need(c, "gone");
    if (i.part === cat.STANDARD_RIM) { if (c.fit) delete c.fit[i.slot]; return {}; }
    const p = cat.part(i.part); need(p.slot === i.slot, "gone"); need(cat.suits(c.model, p), p.ev ? "ev_tires" : "gas_tires");
    if (!c.parts?.includes(p.id)) { need(s.level >= p.level, "level"); pay(s, { coins: -p.price }); c.parts = [...(c.parts ?? []), p.id]; happened(s, "part_bought", now); }
    c.fit = { ...c.fit, [p.slot]: p.id }; return {};
  },
  /** Puts a livery on, or takes it off. A ready-made one is paid once and then fits every car in the garage. */
  fitLivery(s: State, i: { car: string; livery: string }, now: number): Outcome {
    const c = s.cars.find((x) => x.id === i.car); need(c, "gone"); need(cat.wearsLivery(c.model), "ev_livery");
    if (i.livery === cat.STANDARD_RIM) { if (c.fit) delete c.fit.livery; return {}; }
    const own = readOwn(i.livery); if (own) need(s.prints.some((p) => p.id === own.picture), "gone");
    else if (!s.liveries.includes(i.livery)) { const l = livery(i.livery); need(s.level >= l.level, "level"); pay(s, { ...(l.coins && { coins: -l.coins }), ...(l.credits && { credits: -l.credits }) }); s.liveries = [...s.liveries, l.id]; happened(s, "livery_on", now); }
    c.fit = { ...c.fit, livery: i.livery }; return {};
  },
  /** The washing itself is played in the window. A clean car pays nothing, so a second click does not either. */
  washCar(s: State, i: { car: string }, now: number): Outcome {
    const c = freeCar(s, i.car, now); if (!canWash(c)) return {};
    const p = washPay(c, s.level); c.dirt = 0; const reward = earn(s, p); happened(s, "car_washed", now); return { reward };
  },
  /** Puts on a number plate, or takes it off. The letters are free, a look is paid once and then fits every car. */
  fitPlate(s: State, i: { car: string; plate: string }, now: number): Outcome {
    const c = s.cars.find((x) => x.id === i.car); need(c, "gone");
    if (i.plate === cat.STANDARD_RIM) { if (c.fit) delete c.fit.plate; return {}; }
    const l = readPlate(i.plate).style, id = l.id; if (c.fit?.plate === i.plate) return {};
    if (id !== FREE_PLATE && !s.plates.includes(id)) { need(s.level >= l.level, "level"); pay(s, { ...(l.coins && { coins: -l.coins }), ...(l.credits && { credits: -l.credits }) }); s.plates = [...s.plates, id]; }
    c.fit = { ...c.fit, plate: i.plate }; happened(s, "plate_on", now); return {};
  },
  /** A picture from the device. It is on the car at once, and costs nothing. */
  addPrint(s: State, i: { car: string; print: Print; livery: string }, now: number): Outcome {
    const c = s.cars.find((x) => x.id === i.car); need(c, "gone"); need(cat.wearsLivery(c.model), "ev_livery"); if (s.prints.some((p) => p.id === i.print.id)) return {};
    need(isPrint(i.print) && readOwn(i.livery)?.picture === i.print.id, "gone"); need(s.prints.length < PRINTS, "prints");
    s.prints = [...s.prints, { id: i.print.id, name: i.print.name, ...(readOwn(i.livery)!.way === "net" && { net: true as const }) }]; c.fit = { ...c.fit, livery: i.livery }; happened(s, "livery_on", now); return {};
  },
  /** Throws a picture away. Cars that wear it show their paint again. */
  dropPrint(s: State, i: { id: string }): Outcome {
    s.prints = s.prints.filter((p) => p.id !== i.id); for (const c of [...s.cars, ...(s.auction.mine ? [s.auction.mine.car] : [])]) if (c.fit?.livery && readOwn(c.fit.livery)?.picture === i.id) delete c.fit.livery; return {};
  },
  /** One part of the engine goes up a level. It is paid now and works once the time is up; until then the car drives as it was. */
  tuneUp(s: State, i: { car: string; part: cat.TuneId; to: number }, now: number): Outcome {
    const own = s.cars.find((x) => x.id === i.car); need(own && cat.isTune(i.part), "gone"); const from = own.tune?.[i.part] ?? 0;
    if (from >= i.to || (own.work?.part === i.part && own.work.to === i.to)) return {};
    const c = freeCar(s, i.car, now); need(!c.work, "tuning"); need(i.to === from + 1 && i.to <= cat.TUNE.max, "engine_max"); need(s.level >= cat.tune(i.part).level, "level");
    pay(s, { coins: -cat.tunePrice(c.model, i.part, i.to) }); c.work = { part: i.part, to: i.to, startedAt: now, endsAt: now + cat.TUNE.ms[from] }; happened(s, "engine_upgraded", now); return {};
  },
  /** Gems instead of waiting, for the time that is left. */
  tuneRush(s: State, i: { car: string }, now: number): Outcome {
    const c = s.cars.find((x) => x.id === i.car); need(c, "gone"); if (!c.work) return {};
    pay(s, { credits: -cat.tuneRush(c.work.endsAt - now) }); finishTune(c); return {};
  },
  /** Only for the clock: `run` fits every part whose time is up before anything else. */
  tuneDone(_: State, __: object): Outcome { return {}; },
  /** Fills the tank, or as much of it as the coins allow. The jerrycan and the pump of a petrol dealer (`desk`) pour at once, the pump in town takes a while. An electric car charges at the station, at home or at its dealer instead, see charge.ts. */
  refuel(s: State, i: { car: string; from: "pump" | "can" | "desk" | Plug; speed?: SpeedId; gems?: boolean }, now: number): Outcome {
    const at = s.cars.find((x) => x.id === i.car); if (at && inShop(at, now)?.what === "fuel") return {};
    const c = freeCar(s, i.car, now), { amount, missing } = tank(c); if (!missing) return {};
    need(isElectric(c) === isPlug(i.from), "ev_fuel");
    if (i.from !== "pump" && i.from !== "can" && i.from !== "desk") {
      let n = missing, ms: number = DEALER_CHARGE.ms;
      if (i.from === "home") { need(plugsIn(s) > 0, "no_charger"); need(freePlugs(s, now) > 0, "plugs"); need(s.power.kwh > 0, "token"); ms = HOME.ms; n = Math.min(n, s.power.kwh); s.power.kwh -= n; s.power.used += n; }
      if (i.from === "spklu") { const v = speedOf(i.speed); ms = v.ms; if (i.gems) pay(s, { credits: -stationGems(n, v.id) }); else { n = Math.min(n, Math.floor(s.coins / v.price)); need(n > 0, "coins"); pay(s, { coins: -n * v.price }); } }
      c.fuel = amount + n; c.shop = { what: "fuel", at: i.from, startedAt: now, endsAt: now + n * ms }; happened(s, "ev_charged", now); return {};
    }
    const n = Math.min(missing, i.from === "can" ? s.can : Math.floor(s.coins / cat.FUEL.price)); need(n > 0, i.from === "can" ? "fuel" : "coins"); c.fuel = amount + n;
    if (i.from === "can") s.can -= n; else { pay(s, { coins: -n * cat.FUEL.price }); if (i.from === "pump") c.shop = { what: "fuel", startedAt: now, endsAt: now + n * cat.FUEL.ms }; }
    return {};
  },
  /** Oil, spark plugs and the rest. Any of them can be done early. */
  service(s: State, i: { car: string; parts: cat.CareId[] }, now: number): Outcome {
    const at = s.cars.find((x) => x.id === i.car); if (at && inShop(at, now)?.what === "care") return {};
    const c = freeCar(s, i.car, now), list = cat.care.filter((k) => i.parts.includes(k.id)); need(list.length, "gone");
    pay(s, { coins: -list.reduce((sum, k) => sum + k.price, 0) }); c.care = { ...c.care }; for (const k of list) c.care[k.id] = { at: now, races: 0 };
    c.shop = { what: "care", startedAt: now, endsAt: now + list.reduce((sum, k) => sum + k.ms, 0) }; return {};
  },
  /** Insurance for one car, or more time on it. A damaged car has to be fixed first, so nobody insures an accident that already happened. */
  insureCar(s: State, i: { car: string; co: ins.CoId; days: ins.Days }, now: number): Outcome {
    const c = s.cars.find((x) => x.id === i.car), co = ins.companies.find((x) => x.id === i.co); need(c && co && ins.terms.some((t) => t.days === i.days), "gone");
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= Math.max(ins.INSURE.level, co.level), "level"); need(!c.hit, "damaged"); need(ins.canInsure(c, now), "insured");
    const price = ins.premium(c, co, i.days), run = ins.covered(c, now), from = run?.co === co.id ? run.until : now; pay(s, { coins: -price }); s.insure.paid += price;
    c.policy = { co: co.id, from: now, until: from + i.days * 86_400_000, claims: 0, calm: ins.calmNext(c) }; happened(s, "car_insured", now); return {};
  },
  /** Puts a damaged car right: on the insurance, at the body shop for its full price, or at home for free. */
  fixCar(s: State, i: { car: string; by: "claim" | "shop" | "home" }, now: number): Outcome {
    const at = s.cars.find((x) => x.id === i.car); if (at && inShop(at, now)?.what === "fix") return {};
    const c = freeCar(s, i.car, now), h = c.hit; if (!h) return {}; const k = ins.hitOf(h.id), claim = ins.claimFor(c); need(["claim", "shop", "home"].includes(i.by), "gone"); let ms = i.by === "home" ? k.home : k.shop, reward: Reward | undefined;
    if (i.by === "claim") { need(claim && claim.left > 0, "not_covered"); pay(s, { coins: -claim.own }); if (claim.extra) reward = earn(s, { coins: claim.extra }); c.policy!.claims++; s.insure.claims++; s.insure.got += claim.bill - claim.own + claim.extra; ms = claim.co.ms; happened(s, "claim_paid", now); }
    else if (i.by === "shop") pay(s, { coins: -ins.billFor(c, h.id) });
    delete c.hit; c.shop = { what: "fix", startedAt: now, endsAt: now + ms }; return reward ? { reward } : {};
  },
  /** Gems, and the car is ready now. */
  rushCar(s: State, i: { car: string }, now: number): Outcome {
    const c = s.cars.find((x) => x.id === i.car); need(c, "gone"); if (!inShop(c, now)) return {};
    // The station sells its speed up front, and the dealer is quick anyway.
    need(c.shop!.at !== "spklu" && c.shop!.at !== "dealer", "shop"); pay(s, { credits: -cat.RUSH_CREDITS }); if (c.shop!.what === "audio") s.audio.jobs = s.audio.jobs.filter((j) => j.car !== c.id); if (c.shop!.what === "interior") s.interior.jobs = s.interior.jobs.filter((j) => j.car !== c.id); if (c.shop!.what === "volt") s.volt.jobs = s.volt.jobs.filter((j) => j.car !== c.id); delete c.shop; return {};
  },
  /** Buys an electricity token and puts it in the meter of the garage. */
  buyToken(s: State, i: { id: string; kwh: number }): Outcome { if (s.power.last === i.id) return {}; const k = tokens.find((x) => x.kwh === i.kwh); need(k, "gone"); pay(s, { coins: -k.price }); s.power.kwh += k.kwh; s.power.last = i.id; return {}; },
  /** `gems`: some things can be had for either money. */
  buyItem(s: State, i: { id: string; item: string; gems?: boolean }, now: number): Outcome {
    if (s.items.some((x) => x.id === i.id)) return {};
    const m = cat.item(i.item); need(!m.gift, "gone"); need(!i.gems || m.gems || m.either, "gone"); need(s.level >= m.level, "level"); pay(s, m.gems ? { credits: -m.gems } : i.gems ? { credits: -m.either! } : { coins: -m.price });
    s.items.push({ id: i.id, item: m.id, place: freeSpot(s, m) }); happened(s, "item_bought", now); if (specialOf(m.id)) happened(s, "bay_special", now); return s.items.at(-1)!.place ? {} : { stored: true };
  },
  /** Turns a work bay into a special one where it stands. The old one is taken in at what it would sell for. */
  refitBay(s: State, i: { bay: string; to: string }, now: number): Outcome {
    const b = s.items.find((x) => x.id === i.bay); need(b && isBay(b), "no_bay"); if (b.item === i.to) return {};
    need(specialOf(i.to), "gone"); need(!s.runs.some((r) => r.bay === b.id), "bay_busy"); need(s.level >= cat.item(i.to).level, "level");
    pay(s, { coins: -refitPrice(b.item, i.to) }); b.item = i.to; happened(s, "bay_special", now); return {};
  },
  sellItem(s: State, i: { item: string }, now: number): Outcome {
    const o = s.items.find((x) => x.id === i.item); need(o, "gone"); need(!s.runs.some((r) => r.bay === o.id), "busy"); const ripe = full(s, now);
    s.items = s.items.filter((x) => x !== o); return { reward: earn(s, { coins: salePrice(cat.item(o.item).price) + takenAway(s, ripe) }) };
  },
  /** Takes the coins out of everything that is full, all at once. */
  emptyTill(s: State, _: object, now: number): Outcome {
    const ripe = full(s, now); if (!ripe.length) return {};
    for (const e of ripe) s.till[e.id] = now; return { reward: earn(s, { coins: tillSum(ripe) }) };
  },
  saveLayout(s: State, i: { places: Record<string, Place | null> }, now: number): Outcome {
    const ripe = full(s, now);
    for (const t of [...s.cars, ...s.nascar.cars, ...s.f1.cars, ...s.items]) if (t.id in i.places) {
      const p = i.places[t.id]; need(p || (!s.runs.some((r) => r.bay === t.id) && !tripOf(s, t.id)), "busy");
      need(!p || (Number.isInteger(p.x) && Number.isInteger(p.y) && [0, 90, 180, 270].includes(p.turn)), "layout"); t.place = p && { x: p.x, y: p.y, turn: p.turn };
    }
    need(conflicts(s).size === 0, "layout"); const coins = takenAway(s, ripe); return coins ? { reward: earn(s, { coins }) } : {};
  },
  expand(s: State, i: { to: number }, now: number): Outcome {
    if (s.lot >= i.to) return {};
    const lot = cat.lots[s.lot + 1]; need(lot && i.to === s.lot + 1, "max"); need(s.level >= lot.level, "level");
    pay(s, { coins: -lot.price }); s.lot++; happened(s, "garage_expanded", now); return {};
  },
  openRace(s: State, i: { id: string; car: string; rival: string; practice: boolean; seed: number }, now: number): Outcome {
    if (s.race?.id === i.id) return { race: s.race };
    need(i.practice || !cat.isBettor(i.rival), "gone");
    const c = raceCar(s, i.car, now, cat.isEvRace(i.rival)), street = cat.streetOf(i.rival), boss = cat.isBoss(i.rival), story = storyRace(s, i.rival), dare = dareRace(s, i.rival), champ = champRace(i.rival), duel = duelRace(s, i.rival); need(duel || !cat.plainId(i.rival).startsWith("pal:"), "gone"); need((champ || !i.rival.startsWith("champ:")) && !i.rival.startsWith("pot:"), "ended");
    if (champ) { const l = champ.league, run = runNow(s, l.id, now); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= l.level, "level"); need(!i.practice && !over(run) && champId(l.id, run) === i.rival, "ended"); need(carPower(c) <= l.max, "power"); }
    // Matched to this very car, and only for the challenger who is waiting now.
    else if (dare) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(!i.practice && dareNow(s, now)?.n === dare.n, "ended"); need(dare.power === carPower(c), "gone"); }
    else if (duel) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(!i.practice && duel.power === carPower(c), "gone"); }
    else if (story) { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= modeOf(story.mode).level, "level"); need(story.index <= s.story.done[story.mode], "not_ready"); }
    else need(i.practice || s.level >= (boss ? cat.TRAIL.level : street ? street.spot.level : cat.rival(i.rival).level), "level");
    need(!boss || trailNow(s, now).here?.[0].boss === cat.plainId(i.rival), "ended");
    need(!street || street.stage <= (s.street[street.spot.id] ?? 0), "not_ready");
    const crew = pitNow(s, now), free = !i.practice && pitSaves(s, crew, "fuel"); if (!i.practice) drive(s, c, cat.FUEL.perRace, now, free);
    if (dare) { const day = dayOf(now), done = (s.dare.day === day ? s.dare.done : 0) + 1; s.dare = { ...s.dare, n: dare.n + 1, day, done, at: done >= DARE.perDay ? (Math.floor(now / 86_400_000) + 1) * 86_400_000 : now + DARE.next }; }
    s.race = { id: i.id, seed: i.seed, car: i.car, rival: i.rival, practice: i.practice, power: carPower(c), ...withPit(crew, free) }; return { race: s.race };
  },
  /** Picks who comes along to races. */
  pickPit(s: State, i: { team: string[] }): Outcome { need(new Set(i.team).size === i.team.length && i.team.length <= placesAt(s.level), "level"); need(i.team.every((id) => id in s.crew), "gone"); s.pit.team = [...i.team]; return {}; },
  /** No thanks. Somebody else comes by later, and it costs nothing. */
  refuseDare(s: State, i: { n: number }, now: number): Outcome { if (dareNow(s, now)?.n !== i.n) return {}; s.dare = { ...s.dare, n: i.n + 1, at: now + DARE.refused }; return {}; },
  /** Opens the book. From here on the races of this player are fixed. */
  beginStory(s: State, i: { seed: number }): Outcome { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(Number.isSafeInteger(i.seed) && i.seed > 0, "gone"); s.story.seed ||= i.seed; return {}; },
  seasonGift(s: State, _: object, now: number): Outcome {
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(seasonOn(now), "ended"); s.season = seasonNow(s, now); const day = dayOf(now); need(s.season.gift !== day, "claimed"); s.season.gift = day; gain(s.season, SEASON.gift); return {};
  },
  seasonTask(s: State, i: { task: string }, now: number): Outcome {
    const task = seasonOn(now)?.season.tasks.find((k) => k.id === i.task); need(task, "ended"); s.season = seasonNow(s, now); need(!s.season.claimed.includes(task.id), "claimed"); need((s.season.counts[task.event] ?? 0) >= task.target, "not_ready");
    s.season.claimed.push(task.id); gain(s.season, SEASON.task); return {};
  },
  seasonItem(s: State, i: { id: string; item: string }, now: number): Outcome {
    if (s.items.some((x) => x.id === i.id)) return {};
    const m = cat.item(i.item), on = seasonOn(now); need(m.season && on?.season.id === m.season, "ended"); s.season = seasonNow(s, now); need(s.season.tokens >= m.tokens!, "tokens"); s.season.tokens -= m.tokens!;
    give(s, i.id, m.id); happened(s, "season_item", now); return { stored: !s.items.at(-1)!.place };
  },
  /** One prize on the road of the New Year party. The last one is a car of your choice. What you reached stays yours after the event. */
  partyPrize(s: State, i: { at: number; id: string; car?: string }, now: number): Outcome {
    if (s.items.some((x) => x.id === i.id) || s.cars.some((x) => x.id === i.id)) return {};
    s.season = seasonNow(s, now); const r = roadNow(s.season), p = prizeRoad.find((x) => x.at === i.at); need(r && p, "ended"); need(!r.road.includes(p.at), "claimed"); need(r.sum >= p.at, "not_ready"); let out: Outcome = {};
    if (p.car) { need(i.car && goldCars.includes(i.car), "gone"); const place = freeSpot(s, cat.CAR_SIZE); s.cars.push({ id: i.id, model: i.car, paint: GOLD, place }); out = { cars: [{ id: i.id, model: i.car, stored: !place }] }; }
    else if (p.item) { give(s, i.id, p.item); out = { stored: !s.items.at(-1)!.place }; } else out = { reward: earn(s, { ...(p.coins && { coins: p.coins }), ...(p.credits && { credits: p.credits }) }) };
    if (!r.late) s.season.road = [...s.season.road, p.at]; else { const late = { sum: r.sum, road: [...r.road, p.at] }; if (stopsReached(late).length) s.season.late = late; else delete s.season.late; } return out;
  },
  /** The gift that waits when the year begins. */
  partyMidnight(s: State, _: object, now: number): Outcome { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); const year = yearOf(seasonOn(now)); need(year, "ended"); s.season = seasonNow(s, now); need(rung(year, now), "not_ready"); need(!s.season.bell, "claimed"); s.season.bell = true; return { reward: earn(s, { ...MIDNIGHT }) }; },
  /** The fireworks show of the day. What the player lit is judged here. */
  partyShow(s: State, i: { day: string; presses: (number | null)[] }, now: number): Outcome {
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(yearOf(seasonOn(now)), "ended"); s.season = seasonNow(s, now); if (s.season.show === i.day) return {}; need(i.day === dayOf(now), "ended"); const x = judgeShow(showSeed(now), i.presses); need(x, "race");
    s.season.show = i.day; gain(s.season, FIREWORKS.tokens[x.stars - 1]); return { fireworks: x, reward: earn(s, { coins: FIREWORKS.coins[x.stars - 1], xp: FIREWORKS.xp[x.stars - 1] }) };
  },
  /** Trades what is left of an event that ended. */
  seasonRest(s: State, _: object, now: number): Outcome { s.season = seasonNow(s, now); const n = s.season.old; need(n > 0, "claimed"); s.season.old = 0; return { reward: earn(s, { coins: n * SEASON.rest }) }; },
  /** Remembers the id on your file. The file itself is made on the screen and sent by you. */
  shareGarage(s: State, i: { card: string }, now: number): Outcome { need(s.tutorial >= TUTORIAL_DONE, "tutorial"); s.card ||= i.card; happened(s, "garage_shared", now); return {}; },
  /** Keeps the garage of a friend. A newer file of the same friend takes the place of the old one. */
  keepPal(s: State, i: { pal: Pal }): Outcome {
    const pal = cleanPal(i.pal), at = s.pals.findIndex((p) => p.id === pal.id); need(at >= 0 || s.pals.length < cat.PALS, "pals");
    if (at >= 0) s.pals[at] = pal; else s.pals.push(pal); return {};
  },
  dropPal(s: State, i: { id: string }): Outcome { need(s.pals.some((p) => p.id === i.id), "gone"); s.pals = s.pals.filter((p) => p.id !== i.id); return {}; },
  /** One chore in a neighbor's garage. The last one of the day counts as a day of help, and some of those bring a gift. */
  help(s: State, i: { neighbor: string; chore: string }, now: number): Outcome {
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); const n = neighbors.find((x) => x.id === i.neighbor); need(n, "gone"); need(s.level >= n.level, "level");
    const day = dayOf(now); need(choresOn(n, day).some((c) => c.id === i.chore), "gone"); if (s.hood.day !== day) s.hood = { ...s.hood, day, done: {} };
    const done = helpedAt(s, n.id, day); need(!done.includes(i.chore), "claimed"); s.hood.done[n.id] = [...done, i.chore]; happened(s, "chore_done", now);
    if (done.length + 1 < CHORES) return { reward: earn(s, { coins: n.tip, xp: 2 }) };
    const days = (s.hood.friends[n.id] ?? 0) + 1, at = HEARTS.findIndex((h) => h.days === days), gift = HEARTS[at]; s.hood.friends[n.id] = days; happened(s, "neighbor_helped", now);
    return { ...(gift && { heart: at + 1 }), reward: earn(s, { coins: n.tip + (gift?.coins ?? 0), credits: gift?.credits, xp: 2 }) };
  },
  /** A gift for a neighbor: one a day for everybody, and three a day in all. `id` is for the keepsake, if this one brings it. */
  sendGift(s: State, i: { id: string; who: string; gift: string; paper: PaperId; ribbon: RibbonId }, now: number): Outcome {
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= GIFT.level, "level"); const n = neighbors.find((x) => x.id === i.who); need(n && papers.some((p) => p.id === i.paper) && ribbons.some((r) => r.id === i.ribbon), "gone"); need(s.level >= n.level, "level");
    const g = gift(i.gift), day = dayAt(now), done = givenOn(s, day); need(s.level >= g.level, "level"); need(!done.includes(n.id), "claimed"); need(giftsLeft(s, day) > 0, "claimed"); pay(s, { coins: -g.price });
    const x = weigh(s, n.id, g.id, i.paper, day), k = s.gifts, was = bowsFor(x.before), after = x.before + x.points, bows = BOWS.map((_, at) => at).slice(was, bowsFor(after)), got = bows.map((at) => BOWS[at]), item = got.some((b) => b.keepsake) ? tastes[n.id].keepsake : undefined;
    k.sent = [...k.sent, { who: n.id, gift: g.id, day, like: x.like, party: x.party, paper: i.paper, ribbon: i.ribbon }].slice(-GIFT.perDay * 2); k.day = day; k.done = [...done, n.id]; k.points[n.id] = after; k.last[n.id] = g.id; k.tried[n.id] = { ...k.tried[n.id], [g.id]: likes(n.id, g.id) };
    if (item) give(s, i.id, item); happened(s, "gift_sent", now); if (x.like === 3) happened(s, "gift_loved", now); if (bows.length) happened(s, "gift_bow", now, bows.length);
    const coins = got.reduce((sum, b) => sum + (b.coins ?? 0), 0), credits = got.reduce((sum, b) => sum + (b.credits ?? 0), 0);
    return { given: { ...x, bows, ...(item && { keepsake: item, stored: !s.items.at(-1)!.place }) }, reward: earn(s, { ...(coins && { coins }), ...(credits && { credits }), xp: GIFT.xp[x.like] }) };
  },
  /** Puts a car up against one of the three owners of the week. `finishRace` settles it. */
  openBet(s: State, i: { id: string; car: string; rival: string; seed: number }, now: number): Outcome {
    if (s.race?.id === i.id) return { race: s.race };
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= cat.BET.level, "level"); s.bet = betNow(s, now); need(!s.bet.open, "bet");
    const who = bettorsIn(s.bet.week, cat.isEvRace(i.rival)).find((b) => b.id === i.rival); need(who, "ended"); need(!s.bet.done[who.id], "claimed"); need(s.cars.length > 1, "last_car");
    const c = raceCar(s, i.car, now, cat.isEvRace(who.id)); need(carWorth(c) >= carWorth({ id: "", place: null, ...carOf(who) }), "worth"); const crew = pitNow(s, now), free = pitSaves(s, crew, "fuel"); drive(s, c, cat.FUEL.perRace, now, free);
    s.bet.open = { id: i.id, rival: who.id, car: c.id, seed: i.seed, again: false }; s.race = { id: i.id, seed: i.seed, car: c.id, rival: who.id, practice: false, stake: true, power: carPower(c), ...withPit(crew, free) }; return { race: s.race };
  },
  /** A race that was cut off may be run once more: the same car, rival and luck. */
  resumeBet(s: State, i: { id: string }, now: number): Outcome {
    const o = s.bet.open; need(o && o.id === i.id, "gone"); need(!o.again, "claimed"); o.again = true;
    s.race = { id: o.id, seed: o.seed, car: o.car, rival: o.rival, practice: false, stake: true, power: carPower(s.cars.find((c) => c.id === o.car)!), ...withPit(pitNow(s, now), false) }; return { race: s.race };
  },
  forfeitBet(s: State, i: { id: string }, now: number): Outcome { need(s.bet.open?.id === i.id, "gone"); s.race = null; return settle(s, false, now); },
  /** The tire change itself is played in the window, see tires.ts. After the last paid one of a day it is for the record only. */
  changeTires(s: State, i: { id: string; cls: string; ms: number; slips: number }, now: number): Outcome {
    const c = tireClass(i.cls), day = dayOf(now), x = s.tires; if (x.last === i.id) return {};
    need(s.level >= c.level, "level"); need(Number.isInteger(i.slips) && i.slips >= 0 && Number.isFinite(i.ms) && i.ms >= pressesOf(c) * TIRES.fastest, "not_ready");
    const total = totalOf(i.ms, i.slips), medal = medalOf(c, total), paid = tiresLeft(s, day) > 0, first = medal === 0 && !x.gold.includes(c.id), record = total < (x.best[c.id] ?? Infinity), p = tirePay(c, medal, s.level);
    s.tires = { day, used: (x.day === day ? x.used : 0) + (paid ? 1 : 0), last: i.id, best: record ? { ...x.best, [c.id]: total } : x.best, gold: first ? [...x.gold, c.id] : x.gold };
    if (paid) happened(s, "tires_changed", now); if (medal === 0) happened(s, "tires_gold", now);
    return { tires: { cls: c.id, total, medal, record, first, paid }, ...((paid || first) && { reward: earn(s, { ...(paid && p), ...(first && { credits: c.gems }) }) }) };
  },
  /** Drives a car to the start of a drift course. The fuel is gone, and so is a run that was not finished. */
  startDrift(s: State, i: { id: string; track: string; car: string; seed: number }, now: number): Outcome {
    if (s.drift.open?.id === i.id) return {}; const x = track(i.track); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= x.level, "level"); need(Number.isInteger(i.seed) && i.seed >= 0 && i.seed < 2 ** 31, "gone");
    const c = raceCar(s, i.car, now, !!x.ev); drive(s, c, cat.FUEL.perRace, now); s.drift.open = { id: i.id, track: x.id, car: c.id, seed: i.seed, power: carPower(c) }; return {};
  },
  /** Drives the run again from the moments the pedal moved, and pays for the place among the four. */
  finishDrift(s: State, i: { id: string; moves: number[] }, now: number): Outcome {
    const d = s.drift, o = d.open; if (!o || o.id !== i.id) return {}; const c = s.cars.find((x) => x.id === o.car); need(c, "gone"); need(areMoves(i.moves), "race");
    const x = track(o.track), run = driveRun(x.id, { power: o.power, drive: driveOf(c.model) }, i.moves), field = fieldOf(o), place = field.filter((f) => f.points >= run.points).length, stars = starsFor(x.id, run.points), had = d.stars[x.id] ?? 0, first = stars === 3 && had < 3, record = run.points > (d.best[x.id] ?? 0), day = dayOf(now), paid = driftLeft(s, day) > 0;
    if (d.day !== day) { d.day = day; d.used = 0; } if (paid) d.used++; d.open = null; d.n++; d.best[x.id] = Math.max(d.best[x.id] ?? 0, run.points); d.stars[x.id] = Math.max(had, stars);
    happened(s, "race_run", now); happened(s, "drift_run", now); const good = run.grades.filter((g) => g === "perfect").length; if (good) happened(s, "drift_perfect", now, good); if (!place) { happened(s, "race_won", now); happened(s, "drift_won", now); }
    const tight = Math.abs(run.points - field[0].points) <= field[0].points * 0.08; if (tight) wear(c, now); ins.outing(s, c, now, true); const coins = paid ? Math.round(x.coins * DRIFT.prize[place]) : 0;
    const out: Outcome = { drift: { track: x.id, run, place, field, stars, first, record, paid }, ...(tight && { strain: { hard: false, tight, ...volts(c) } }), reward: earn(s, { ...(coins && { coins }), xp: Math.round(x.xp * DRIFT.xpShare[place]), ...(first && { credits: x.gems }) }) };
    return advertise(s, out, [c.fit?.sponsor], { run: 1, win: Number(!place), perfect: 0, bite: 0, street: 0 });
  },
  /** Puts a car on the grid of an oval. The fuel is gone, and so is a race that was not finished. */
  startOval(s: State, i: { id: string; oval: string; car: string; seed: number }, now: number): Outcome {
    if (s.oval.open?.id === i.id) return {}; const x = ov.oval(i.oval); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= x.level, "level"); need(Number.isInteger(i.seed) && i.seed >= 0 && i.seed < 2 ** 31, "gone");
    const c = raceCar(s, i.car, now, !!x.ev); drive(s, c, cat.FUEL.perRace, now); s.oval.open = { id: i.id, oval: x.id, car: c.id, seed: i.seed, power: carPower(c), crew: pitNow(s, now).length, foes: ov.pickFoes(s, i.seed) }; return {};
  },
  /** Drives the race again from everything that was pressed, and pays for the place among the eight. */
  finishOval(s: State, i: { id: string; moves: number[] }, now: number): Outcome {
    const v = s.oval, o = v.open; if (!o || o.id !== i.id) return {}; const c = s.cars.find((x) => x.id === o.car); need(c, "gone"); need(ov.areMoves(i.moves), "race");
    const x = ov.oval(o.oval), field = ov.fieldOf(o), r = ov.driveRace(x.id, o, field.map((f) => f.skill), o.seed, i.moves), me = r.cars[ov.ME], order = ov.resultOf(r), place = r.place - 1, had = v.best[x.id], first = !place && had !== 1, record = me.best > 0 && me.best < (v.lap[x.id] ?? Infinity), day = dayOf(now), paid = ov.ovalsLeft(s, day) > 0;
    if (v.day !== day) { v.day = day; v.used = 0; } if (paid) v.used++; v.open = null; v.n++; v.best[x.id] = Math.min(had ?? ov.OVAL.cars, r.place); if (record) v.lap[x.id] = me.best;
    happened(s, "race_run", now); happened(s, "oval_run", now); if (place < 3) happened(s, "oval_podium", now); if (me.wheels.length === 4 && me.wheels.every((w) => w === "perfect")) happened(s, "pit_perfect", now); if (!place) { happened(s, "race_won", now); happened(s, "oval_won", now); }
    const tight = place < 2 && order[1].gap < 0.4; if (tight) wear(c, now); ins.outing(s, c, now, true); const coins = paid ? Math.round(x.coins * ov.OVAL.prize[place]) : 0;
    const out: Outcome = { oval: { oval: x.id, place, order, field, time: r.tick, best: me.best, record, first, paid, wheels: me.wheels, stops: me.stops, passed: r.passed, walls: r.walls }, ...(tight && { strain: { hard: false, tight, ...volts(c) } }), reward: earn(s, { ...(coins && { coins }), xp: Math.round(x.xp * ov.OVAL.xpShare[place]), ...(first && { credits: x.gems }) }) };
    return advertise(s, out, [c.fit?.sponsor], { run: 1, win: Number(!place), perfect: 0, bite: 0, street: 0 });
  },
  /** Buys a stock car. The cheapest one comes first, and the gold ones are never sold. */
  nascarBuy(s: State, i: { id: string; model: string }): Outcome {
    const n = s.nascar; if (nc.ownsStock(n, i.model)) return {}; need(nc.gallery.includes(i.model) && !nc.isGold(i.model), "gone"); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); const k = nc.stockModel(i.model).kind; need(k === nc.FIRST || nc.started(n), "nascar_first");
    pay(s, { coins: -nc.kindOf(k).price }); const place = freeSpot(s, cat.CAR_SIZE); n.cars.push({ id: i.id, model: i.model, place, up: {} }); return { stored: !place };
  },
  /** The next level of one upgrade. `to` keeps a double click from buying two. */
  nascarUp(s: State, i: { car: string; part: nc.UpId; to: number }): Outcome {
    const c = s.nascar.cars.find((x) => x.id === i.car); need(c, "gone"); const now = c.up[i.part] ?? 0; if (now >= i.to) return {}; need(nc.started(s.nascar), "nascar_first"); need(i.to === now + 1 && nc.upgrades.some((u) => u.id === i.part), "max"); const price = nc.upPrice(nc.stockModel(c.model).kind, i.part, now); need(price !== null, "max"); pay(s, { coins: -price }); c.up[i.part] = i.to; return {};
  },
  /** A better person for one place in the pits. */
  nascarHire(s: State, i: { role: nc.RoleId; to: number }): Outcome { const n = s.nascar, had = n.crew[i.role] ?? 0; if (had >= i.to) return {}; need(nc.started(n), "nascar_first"); need(nc.roles.some((r) => r.id === i.role) && i.to === had + 1 && i.to <= nc.HIRE.length, "max"); pay(s, { coins: -nc.HIRE[had] }); n.crew[i.role] = i.to; return {}; },
  /** Takes on a coach, in the place of the last one, or none when `id` is empty. */
  nascarCoach(s: State, i: { id: string }): Outcome { const n = s.nascar; if (n.coach === i.id) return {}; if (i.id) { const c = nc.coach(i.id); need(c, "gone"); need(nc.started(n), "nascar_first"); pay(s, { coins: -c.fee }); } n.coach = i.id; return {}; },
  /** Pays for the next round of a championship. A race that is still open is driven first, and costs nothing again. */
  nascarStart(s: State, i: { id: string; d: nc.Diff; car: string; seed: number }): Outcome {
    const n = s.nascar; if (n.open?.id === i.id) return {}; need(nc.isDiff(i.d) && Number.isInteger(i.seed) && i.seed >= 0 && i.seed < 2 ** 31, "gone"); need(nc.started(n), "nascar_first"); need(!n.open, "nascar_open"); const c = n.cars.find((x) => x.id === i.car); need(c, "gone");
    const l = n.career[i.d]; pay(s, { coins: -nc.costOf(n, i.d, nc.trackOf(l).id).total }); n.open = { id: i.id, d: i.d, season: l.season, round: l.round, car: c.id, seed: i.seed, spec: nc.specOf(n, c) }; return {};
  },
  /** Drives the race again from everything that was pressed, writes it into the table, and pays. */
  nascarFinish(s: State, i: { id: string; moves: number[] }, now: number): Outcome {
    const n = s.nascar, o = n.open; if (!o || o.id !== i.id) return {}; need(areRaceMoves(i.moves), "race"); const l = n.career[o.d], t = nc.trackOf(l), x = nc.diffOf(o.d), car = n.cars.find((c) => c.id === o.car)!;
    const r = driveStock(t.id, o.spec, nc.fieldOf(o.d, t.id, o.seed), o.seed, x.slot, i.moves), order = stockOrder(r), at = order.findIndex((y) => y.who === STOCK_ME), me = r.cars[STOCK_ME], prize = nc.prizeOf(o.d, t.id, at), record = me.best > 0 && me.best < (n.best[t.id] ?? Infinity); n.open = null; if (record) n.best[t.id] = me.best;
    order.slice(0, 3).forEach((y, p) => { const key = `${o.d}:${t.id}:${p + 1}`, shelf = y.who === STOCK_ME ? n.cups : (l.foes[nc.drivers[y.who - 1].id] ??= {}); shelf[key] = (shelf[key] ?? 0) + 1; });
    const table = { points: { ...l.points }, wins: { ...l.wins } }; order.forEach((y, p) => { const who = y.who ? nc.drivers[y.who - 1].id : nc.ME_ID; table.points[who] = (table.points[who] ?? 0) + nc.POINTS[p]; if (!p) table.wins[who] = (table.wins[who] ?? 0) + 1; }); const list = nc.standings(table), champion = nc.enter(l, order, prize.coins + prize.bonus);
    // Every race teaches a little, and with a coach a lot of one thing.
    const teacher = nc.coach(n.coach); if (teacher) for (const k of nc.stats) n.stat[k.id] = Math.min(nc.MAX_STAT, n.stat[k.id] + (k.id === teacher.focus ? 4 : 1));
    happened(s, "race_run", now); happened(s, "nascar_run", now); if (at < 3) happened(s, "nascar_podium", now); if (!at) { happened(s, "race_won", now); happened(s, "nascar_won", now); } if (me.wheels.length === 4 && me.wheels.every((w) => w === "perfect")) happened(s, "pit_perfect", now);
    let final: nc.NascarResult["final"]; const more = { coins: 0, credits: 0, xp: 0 };
    if (champion) { final = { champion, rank: list.findIndex((y) => y.who === nc.ME_ID) + 1 }; if (champion === nc.ME_ID) { const gold = nc.goldFor(n, car.model); Object.assign(more, x.title); happened(s, "nascar_title", now); final.credits = x.title.credits; final.coins = x.title.coins; if (gold) { const place = freeSpot(s, cat.CAR_SIZE); n.cars.push({ id: `${o.id}-gold`, model: gold, place, up: { ...car.up } }); final.car = gold; final.stored = !place; } else { more.coins += nc.NO_GOLD; final.instead = nc.NO_GOLD; } } }
    return { nascar: { d: o.d, season: o.season, round: o.round, track: t.id, place: at, order, points: nc.POINTS[at], prize, time: r.tick, best: me.best, record, stops: me.stops, wheels: me.wheels, passed: r.passed, bumps: r.bumps, walls: r.walls, overtime: r.overtime, table: list, ...(final && { final }), learned: teacher ? 1 : 0 }, reward: earn(s, { coins: prize.coins + prize.bonus + more.coins, ...(prize.credits + more.credits && { credits: prize.credits + more.credits }), xp: prize.xp + more.xp }) };
  },
  /** Buys a formula car. Any of the eleven opens the career, and the one of a world champion is never sold. */
  f1Buy(s: State, i: { id: string; model: string }): Outcome {
    if (fo.ownsF1(s.f1, i.model)) return {}; need(fo.f1Gallery.includes(i.model) && i.model !== fo.CHAMP, "gone"); need(s.tutorial >= TUTORIAL_DONE, "tutorial");
    pay(s, { coins: -fo.f1Kind(fo.f1Model(i.model).kind).price }); const place = freeSpot(s, cat.CAR_SIZE); s.f1.cars.push({ id: i.id, model: i.model, place, up: {} }); return { stored: !place };
  },
  /** The next level of one upgrade of a formula car. `to` keeps a double click from buying two. */
  f1Up(s: State, i: { car: string; part: fo.F1UpId; to: number }): Outcome {
    const c = s.f1.cars.find((x) => x.id === i.car); need(c, "gone"); const now = c.up[i.part] ?? 0; if (now >= i.to) return {}; need(i.to === now + 1 && fo.f1Upgrades.some((u) => u.id === i.part), "max"); const price = fo.f1UpPrice(fo.f1Model(c.model).kind, i.part, now); need(price !== null, "max"); pay(s, { coins: -price }); c.up[i.part] = i.to; return {};
  },
  /** Pays the crew, the pits, the transport and the care for the next round. A race that is still open is driven first, and costs nothing again. */
  f1Start(s: State, i: { id: string; d: fo.F1Diff; car: string; seed: number }): Outcome {
    const n = s.f1; if (n.open?.id === i.id) return {}; need(fo.isF1Diff(i.d) && Number.isInteger(i.seed) && i.seed >= 0 && i.seed < 2 ** 31, "gone"); need(n.cars.length > 0, "f1_first"); need(!n.open, "f1_open"); const c = n.cars.find((x) => x.id === i.car); need(c, "gone");
    const l = n.career[i.d]; pay(s, { coins: -fo.f1Cost(i.d, fo.f1TrackOf(l).id, c.up).total }); n.open = { id: i.id, d: i.d, season: l.season, round: l.round, car: c.id, seed: i.seed, spec: fo.f1SpecOf(c) }; return {};
  },
  /** Drives the race again from everything that was pressed, writes it into the table, and pays. */
  f1Finish(s: State, i: { id: string; moves: number[] }, now: number): Outcome {
    const n = s.f1, o = n.open; if (!o || o.id !== i.id) return {}; need(areRaceMoves(i.moves), "race"); const l = n.career[o.d], t = fo.f1TrackOf(l), x = fo.f1Diff(o.d), car = n.cars.find((c) => c.id === o.car)!, cost = fo.f1Cost(o.d, t.id, car.up).total;
    const r = driveStock(t.id, o.spec, fo.f1Field(o.d, t.id, o.seed), o.seed, x.slot, i.moves), order = stockOrder(r, ERS.late), at = order.findIndex((y) => y.who === STOCK_ME), me = r.cars[STOCK_ME], prize = fo.f1Prize(o.d, t.id, at), paid = prize.finish + prize.coins + prize.bonus, record = me.best > 0 && me.best < (n.best[t.id] ?? Infinity); n.open = null; if (record) n.best[t.id] = me.best;
    order.slice(0, 3).forEach((y, p) => { const key = `${o.d}:${t.id}:${p + 1}`, shelf = y.who === STOCK_ME ? n.cups : (l.foes[fo.f1Drivers[y.who - 1].id] ??= {}); shelf[key] = (shelf[key] ?? 0) + 1; });
    const table = { points: { ...l.points }, wins: { ...l.wins } }; order.forEach((y, p) => { const who = y.who ? fo.f1Drivers[y.who - 1].id : fo.F1_ME; table.points[who] = (table.points[who] ?? 0) + fo.F1_POINTS[p]; if (!p) table.wins[who] = (table.wins[who] ?? 0) + 1; }); const list = fo.f1Standings(table), champion = fo.f1Enter(l, order, paid);
    happened(s, "race_run", now); happened(s, "f1_run", now); if (at < 3) happened(s, "f1_podium", now); if (!at) { happened(s, "race_won", now); happened(s, "f1_won", now); } if (me.wheels.length === 4 && me.wheels.every((w) => w === "perfect")) happened(s, "pit_perfect", now);
    let final: fo.F1Result["final"]; const more = { coins: 0, credits: 0, xp: 0 };
    if (champion) { final = { champion, rank: list.findIndex((y) => y.who === fo.F1_ME) + 1 }; if (champion === fo.F1_ME) { Object.assign(more, x.title); happened(s, "f1_title", now); final.credits = x.title.credits; final.coins = x.title.coins; if (!fo.ownsF1(n, fo.CHAMP)) { const place = freeSpot(s, cat.CAR_SIZE); n.cars.push({ id: `${o.id}-champ`, model: fo.CHAMP, place, up: {} }); final.car = fo.CHAMP; final.stored = !place; } else { more.coins += fo.NO_CHAMP; final.instead = fo.NO_CHAMP; } } }
    return { f1: { d: o.d, season: o.season, round: o.round, track: t.id, place: at, order, points: fo.F1_POINTS[at], prize, cost, time: r.tick, best: me.best, record, stops: me.stops, wheels: me.wheels, passed: r.passed, walls: r.walls, table: list, ...(final && { final }) }, reward: earn(s, { coins: paid + more.coins, ...(prize.credits + more.credits && { credits: prize.credits + more.credits }), xp: prize.xp + more.xp }) };
  },
  /** Gives a business a name of its own for gems. An empty one takes it back, for free. */
  renameShop(s: State, i: { id: NameId; name: string }, now: number): Outcome {
    need(nameIds.includes(i.id) && ownsShop(s, i.id, now), "gone"); const name = tidy(String(i.name)); if (!name || firstName(i.id).includes(name)) { delete s.names[i.id]; return {}; }
    need(goodName(name), "biz_name"); if (s.names[i.id] === name) return {}; pay(s, { credits: -NAMES.gems }); s.names[i.id] = name; happened(s, "name_changed", now); return {};
  },
  /** Fills the shelf: one kind of goods, or without \`good\` everything there is money for. */
  fillShelf(s: State, i: { shop: ShopId; good?: string }, now: number): Outcome {
    const x = cornerFor(s, i.shop, now), list = refill(i.shop, x).filter((r) => !i.good || r.good.id === i.good); need(list.length, "shelf_full"); let n = 0;
    for (const { good, boxes } of list) { const box = good.cost * KIOSK.box, k = i.good ? 1 : Math.min(boxes, Math.floor(s.coins / box)); if (!k) continue; pay(s, { coins: -k * box }); if (!x.stock[good.id]) x.at[good.id] = now; x.stock[good.id] = (x.stock[good.id] ?? 0) + k * KIOSK.box; n += k; }
    need(n, "coins"); happened(s, "goods_filled", now); return {};
  },
  takeTill(s: State, i: { shop: ShopId }, now: number): Outcome { const x = cornerFor(s, i.shop, now); if (!x.till) return {}; const coins = x.till; x.till = 0; happened(s, "till_taken", now); return { reward: earn(s, { coins, xp: Math.min(30, 1 + Math.floor(coins / 60)) }) }; },
  /** One of the three small jobs of the day. */
  startChore(s: State, i: { shop: ShopId; id: string }, now: number): Outcome {
    const x = cornerFor(s, i.shop, now), c = cornerOf(i.shop).chores.find((y) => y.id === i.id); need(c, "gone"); if (x.job?.id === c.id) return {}; need(!x.job, "chore_busy"); const day = dayNumber(now); if (x.day !== day) { x.day = day; x.done = []; } need(!x.done.includes(c.id), "claimed");
    x.done.push(c.id); x.job = { id: c.id, end: now + c.min * 60_000 }; return {};
  },
  endChore(s: State, i: { shop: ShopId; id: string }, now: number): Outcome {
    const x = cornerFor(s, i.shop, now); if (x.job?.id !== i.id) return {}; need(now >= x.job.end, "not_ready"); const c = cornerOf(i.shop).chores.find((y) => y.id === i.id)!; x.job = null; x.buzz = [now, now + KIOSK.buzzFor]; happened(s, "shop_task", now); return { reward: earn(s, chorePay(i.shop, c)) };
  },
  /** Yes or no to a group that saves together. */
  answerArisan(s: State, i: { n: number; yes: boolean }, now: number): Outcome { if (s.arisan.said === i.n) return {}; const g = arisanCall(s, now); need(g && g.n === i.n, "invite_gone"); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); s.arisan.said = i.n; if (i.yes) s.arisan.group = g; return {}; },
  /** Pays the dues of this round, and a name comes out of the jar. */
  drawArisan(s: State, i: { n: number; round: number }, now: number): Outcome {
    const a = s.arisan, g = a.group; if (!g || g.n !== i.n || g.won.length !== i.round) return {}; need(canDraw(g, now), "arisan_wait"); const { winner, gift } = drawOf(a, g), me = winner === ME, pot = jarOf(g); need(s.coins >= g.dues, "coins"); pay(s, { coins: -g.dues });
    g.won.push(winner); g.last = dayNumber(now); const end = g.won.length === ARISAN.people; if (gift?.fuel) s.can += gift.fuel; if (me) { a.got += pot; happened(s, "arisan_won", now); } happened(s, "arisan_draw", now);
    if (end) { a.done++; a.group = null; for (const id of g.who) s.kopdar.friends[id] = (s.kopdar.friends[id] ?? 0) + 1; }
    return { arisan: { winner, round: i.round, pot, gift, end, group: { ...g } }, reward: earn(s, { coins: (me ? pot : 0) + (gift?.coins ?? 0), ...(gift?.credits && { credits: gift.credits }), xp: ARISAN.xp.draw + (end ? ARISAN.xp.end : 0) }) };
  },
  /** Yes or no to a road trip on a long holiday. */
  answerTouring(s: State, i: { key: string; yes?: { id: string; car: string; style: StyleId } }, now: number): Outcome {
    if (s.touring.said === i.key) return {}; const v = touringCall(s, now); need(v && v.key === i.key, "invite_gone"); need(s.tutorial >= TUTORIAL_DONE, "tutorial");
    if (i.yes) { const x = styleOf(i.yes.style), p = payFor(x.id, s.level), c = freeCar(s, i.yes.car, now); need(c.place, "layout"); drive(s, c, x.fuel, now); pay(s, { coins: -p.cost }); s.trips.push({ id: i.yes.id, delivery: cat.convoy.id, car: c.id, startedAt: now, endsAt: now + x.hours * 3_600_000, coins: p.coins, xp: p.xp, convoy: { town: v.town.place, style: x.id, friends: v.friends, credits: p.credits } }); }
    s.touring.said = i.key; return {};
  },
  /** Buys the plot of a business in town. From then on its building stands on the map. */
  buyLand(s: State, i: { id: LandId; seed: number; /** Some land can be had for gems too. */ gems?: boolean }, now: number): Outcome { const l = landOf(i.id); need(!i.gems || l?.gems, "gone"); need(l && Number.isSafeInteger(i.seed) && i.seed >= 0, "gone"); if (plotOf(s, l.id)) return {}; need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= l.level, "level"); pay(s, i.gems ? { credits: -l.gems! } : { coins: -l.price }); s.land.push({ id: l.id, spot: spotFor(s, i.seed), ready: now + l.ms }); return {}; },
  /** The builders finish at once, for gems. */
  rushLand(s: State, i: { id: LandId }, now: number): Outcome { const p = plotOf(s, i.id); need(p, "gone"); if (now >= p.ready) return {}; pay(s, { credits: -landRush(p, now) }); p.ready = now; return {}; },
  /** Sends a travel van to the other city with the people who wait there now. */
  departVan(s: State, i: { van: number }, now: number): Outcome {
    const t = s.travel, v = t.vans.find((x) => x.id === i.van); need(v, "gone"); if (v.trip) return {}; need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= tv.TRAVEL.level, "level"); need(tv.offerOf(t, v, now).ready, "travel_few");
    tv.depart(t, v, now); happened(s, "travel_trip", now); if (v.trip!.riders === tv.kinds[v.kind].seats) happened(s, "travel_full", now); return {};
  },
  /** The money of every van that came in. From then on it stands in the other city. */
  collectVans(s: State, _: unknown, now: number): Outcome {
    const t = s.travel, list = tv.arrived(t, now); if (!list.length) return {}; const trips = list.map((v) => v.trip!), sum = (f: (x: tv.Trip) => number) => trips.reduce((n, x) => n + f(x), 0), had = tv.rankOf(t.riders);
    const riders = sum((x) => x.riders), profit = sum(tv.profitOf); for (const v of list) { v.at = tv.across(v.at); delete v.trip; } t.riders += riders; t.profit += profit; const rank = tv.rankOf(t.riders), gift = rank > had ? tv.ranks[rank] : null;
    return { travel: { trips, riders, income: sum((x) => x.riders * x.fare), tips: sum((x) => x.tip), cost: sum((x) => x.cost), profit, ...(gift && { rank }) }, reward: earn(s, { coins: profit + (gift?.coins ?? 0), xp: Math.round(trips.length * tv.TRAVEL.xp + riders * tv.TRAVEL.perRider), ...(gift && { credits: gift.credits }) }) };
  },
  /** One more Elf. The profit so far decides whether the business can carry it. */
  buyVan(s: State, i: { to: number }): Outcome { const t = s.travel; if (t.vans.length >= i.to) return {}; const x = tv.spots[t.vans.length]; need(x && i.to === t.vans.length + 1, "gone"); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= tv.TRAVEL.level, "level"); need(t.profit >= x.profit, "travel_profit"); pay(s, { coins: -x.price }); t.vans.push({ id: i.to, kind: "elf", at: "jakarta" }); return {}; },
  /** Trades an Elf that stands still for a Hiace. */
  upgradeVan(s: State, i: { van: number }): Outcome { const t = s.travel, v = t.vans.find((x) => x.id === i.van); need(v, "gone"); if (v.kind === "hiace") return {}; need(!v.trip, "busy"); need(t.profit >= tv.TRAVEL.upgrade.profit, "travel_profit"); pay(s, { coins: -tv.TRAVEL.upgrade.price }); v.kind = "hiace"; return {}; },
  /** Brings these customers into the free bays, one or up to ten, with so many workers on each car. Asking again for somebody who was served does nothing. */
  startWash(s: State, i: { ids: number[]; crew: cw.Crew }, now: number): Outcome {
    const w = s.carwash, ids = [...new Set(i.ids)]; if (ids.length && ids.every((id) => w.served.includes(id))) return {}; foam(s); need(ids.length && cw.crews.some((c) => c.n === i.crew), "gone"); need(!cw.powerOff(w), "wash_power");
    const queue = cw.queueOf(w, now), list = ids.map((id) => queue.find((c) => c.id === id)); need(list.every((c) => !!c), "wash_gone"); need(list.length <= cw.roomFor(w, i.crew, now), "wash_full");
    cw.startCars(w, list as cw.Customer[], i.crew, now); return {};
  },
  /** The money of every car that is clean. Soap and wages come off here, the electricity waits on the meter. */
  collectWash(s: State, _: unknown, now: number): Outcome {
    const w = s.carwash, cars = cw.washed(w, now); if (!cars.length) return {}; const sum = (f: (x: cw.Wash) => number) => cars.reduce((n, x) => n + f(x), 0), had = cw.washRank(w.washes), profit = sum(cw.takings);
    w.cars = w.cars.filter((c) => !cars.includes(c)); w.washes += cars.length; w.profit += profit; const rank = cw.washRank(w.washes), gift = rank > had ? cw.washRanks[rank] : null; for (const _ of cars) happened(s, "carwash_done", now);
    return { wash: { cars, pay: sum((x) => x.price), tips: sum((x) => x.tip), soap: sum((x) => x.soap), wage: sum((x) => x.wage), kwh: sum((x) => x.kwh), profit, ...(gift && { rank }) }, reward: earn(s, { coins: profit + (gift?.coins ?? 0), xp: Math.round(sum((x) => cw.CARWASH.xp + cw.packOf(x.pack).min * cw.CARWASH.perMin)), ...(gift && { credits: gift.credits }) }) };
  },
  /** Pays the electricity bill, or as much of it as there are coins for. `meter` is what the player saw, so a double click pays once. */
  payWashBill(s: State, i: { meter: number }): Outcome { const w = s.carwash; if (i.meter !== w.meter || !w.meter) return {}; foam(s); const b = cw.billOf(w, s.coins); need(b.kwh > 0, "coins"); pay(s, { coins: -b.coins }); w.meter -= b.kwh; w.billed += b.coins; return { bill: { kwh: b.kwh, coins: b.coins } }; },
  /** Fits something in the car of somebody who waits. `by` is who does it, 0 for the player. Asking again for somebody who was served does nothing. */
  startAudio(s: State, i: { id: number; brand: au.BrandId; by: number }, now: number): Outcome {
    const w = s.audio; if (w.served.includes(i.id)) return {}; studio(s, "audio"); const { hand, bay } = shopPlace(s, "audio", i.by, now), c = au.queueOf(w, now).find((x) => x.id === i.id); need(c, "audio_gone"); need(au.canFit(c).some((b) => b.id === i.brand), "gone");
    const q = au.quote(w, c.model, c.item, i.brand, hand, now), stars = au.starsFor(c, i.brand, hand);
    w.jobs.push({ bay, id: c.id, model: c.model, paint: c.paint, item: c.item, brand: i.brand, by: i.by, start: now, end: now + q.ms, price: q.price, parts: q.parts, kwh: q.kwh, stars, tip: au.tipFor(stars, q.price, au.hasAdmin(w)) });
    w.served = [...w.served.filter((m) => m > now / 60_000 - au.AUDIO.wait), c.id]; w.use.jobs++; w.use.kwh += q.kwh; return {};
  },
  /** The money of every car that is done. The parts come off here; power, cleaning and wages come with the bill. */
  collectAudio(s: State, _: unknown, now: number): Outcome {
    const w = s.audio, jobs = au.doneJobs(w, now).filter((j) => !j.car); if (!jobs.length) return {}; const sum = (f: (x: au.Job) => number) => jobs.reduce((n, x) => n + f(x), 0), had = au.audioRank(w.stars), profit = sum(au.takings);
    w.jobs = w.jobs.filter((j) => !jobs.includes(j)); w.done += jobs.length; w.stars += sum((j) => j.stars); w.use.in += sum((j) => j.price + j.tip); w.use.parts += sum((j) => j.parts); const rank = au.audioRank(w.stars), gift = rank > had ? au.audioRanks[rank] : null; happened(s, "audio_done", now, jobs.length);
    return { audio: { jobs, pay: sum((x) => x.price), tips: sum((x) => x.tip), parts: sum((x) => x.parts), stars: sum((x) => x.stars), profit, ...(gift && { rank }) }, reward: earn(s, { coins: profit + (gift?.coins ?? 0), xp: Math.round(sum((x) => au.AUDIO.xp + au.itemOf(x.item).min * au.AUDIO.perMin)), ...(gift && { credits: gift.credits }) }) };
  },
  /** New audio for a car of your own, at the price of the parts. The car stays in the shop until it is done. */
  fitAudio(s: State, i: { car: string; item: au.ItemId; brand: au.BrandId; by: number }, now: number): Outcome {
    studio(s, "audio"); const own = s.cars.find((x) => x.id === i.car); need(own, "gone"); need(au.makersOf(i.item).some((b) => b.id === i.brand), "gone"); if (au.hasItem(own.audio, i.item, i.brand)) return {};
    const c = freeCar(s, i.car, now); need(!c.hit, "damaged"); const { hand, bay } = shopPlace(s, "audio", i.by, now), q = au.quote(s.audio, c.model, i.item, i.brand, hand, now); pay(s, { coins: -q.own });
    c.audio = au.withItem(c.audio, i.item, i.brand); c.shop = { what: "audio", startedAt: now, endsAt: now + q.ms }; s.audio.use.jobs++; happened(s, "audio_fitted", now);
    s.audio.jobs.push({ bay, id: 0, car: c.id, model: c.model, paint: c.paint, item: i.item, brand: i.brand, by: i.by, start: now, end: now + q.ms, price: q.own, parts: q.own, kwh: 0, stars: 0, tip: 0 }); return {};
  },
  payAudioBill(s: State, i: { week: number }, now: number): Outcome { const b = au.unpaid(s.audio).find((x) => x.week === i.week); return b ? { paid: payShop(s, b, now) } : {}; },
  /** Does up the car of somebody who waits, in the color they asked for. Everything here works as in the audio shop. */
  startInterior(s: State, i: { id: number; material: ti.MaterialId; by: number }, now: number): Outcome {
    const w = s.interior; if (w.served.includes(i.id)) return {}; studio(s, "interior"); const { hand, bay } = shopPlace(s, "interior", i.by, now), c = ti.queueOf(w, now).find((x) => x.id === i.id); need(c, "audio_gone"); need(ti.canFit(c).some((m) => m.id === i.material), "gone");
    const q = ti.quote(w, c.model, c.part, i.material, hand, now), stars = ti.starsFor(c, i.material, hand);
    w.jobs.push({ bay, id: c.id, model: c.model, paint: c.paint, part: c.part, material: i.material, color: ti.tintFor(c, i.material), by: i.by, start: now, end: now + q.ms, price: q.price, parts: q.parts, kwh: q.kwh, stars, tip: au.tipFor(stars, q.price, au.hasAdmin(w)) });
    w.served = [...w.served.filter((m) => m > now / 60_000 - ti.INTERIOR.wait), c.id]; w.use.jobs++; w.use.kwh += q.kwh; return {};
  },
  collectInterior(s: State, _: unknown, now: number): Outcome {
    const w = s.interior, jobs = au.doneJobs(w, now).filter((j) => !j.car); if (!jobs.length) return {}; const sum = (f: (x: ti.Job) => number) => jobs.reduce((n, x) => n + f(x), 0), had = ti.interiorRank(w.stars), profit = sum(au.takings);
    w.jobs = w.jobs.filter((j) => !jobs.includes(j)); w.done += jobs.length; w.stars += sum((j) => j.stars); w.use.in += sum((j) => j.price + j.tip); w.use.parts += sum((j) => j.parts); const rank = ti.interiorRank(w.stars), gift = rank > had ? ti.interiorRanks[rank] : null; happened(s, "interior_done", now, jobs.length);
    return { interior: { jobs, pay: sum((x) => x.price), tips: sum((x) => x.tip), parts: sum((x) => x.parts), stars: sum((x) => x.stars), profit, ...(gift && { rank }) }, reward: earn(s, { coins: profit + (gift?.coins ?? 0), xp: Math.round(sum((x) => ti.INTERIOR.xp + ti.partOf(x.part).min * ti.INTERIOR.perMin)), ...(gift && { credits: gift.credits }) }) };
  },
  /** A new part for the cabin of a car of your own, in a color you choose, for coins or gems. The car stays in the shop until it is done. */
  fitInterior(s: State, i: { car: string; part: ti.PartId; material: ti.MaterialId; color: ti.ColorId; by: number; gems?: boolean }, now: number): Outcome {
    studio(s, "interior"); const own = s.cars.find((x) => x.id === i.car); need(own, "gone"); need(ti.makersOf(i.part).some((m) => m.id === i.material && m.colors.includes(i.color)), "gone"); if (ti.hasPart(own.interior, i.part, i.material, i.color)) return {};
    const c = freeCar(s, i.car, now); need(!c.hit, "damaged"); const { hand, bay } = shopPlace(s, "interior", i.by, now), q = ti.quote(s.interior, c.model, i.part, i.material, hand, now); pay(s, i.gems ? { credits: -q.gems } : { coins: -q.own });
    c.interior = ti.withPart(c.interior, i.part, i.material, i.color); c.shop = { what: "interior", startedAt: now, endsAt: now + q.ms }; s.interior.use.jobs++; happened(s, "interior_fitted", now);
    s.interior.jobs.push({ bay, id: 0, car: c.id, model: c.model, paint: c.paint, part: i.part, material: i.material, color: i.color, by: i.by, start: now, end: now + q.ms, price: q.own, parts: q.own, kwh: 0, stars: 0, tip: 0 }); return {};
  },
  payInteriorBill(s: State, i: { week: number }, now: number): Outcome { const b = au.unpaid(s.interior).find((x) => x.week === i.week); return b ? { paid: payShop(s, b, now) } : {}; },
  /** Brings these customers into the free bays, one or up to twenty, with so many people on each vehicle. Asking again for somebody who was served does nothing. */
  startAc(s: State, i: { ids: number[]; crew: ac.Crew }, now: number): Outcome {
    const w = s.ac, ids = [...new Set(i.ids)]; if (ids.length && ids.every((id) => w.served.includes(id))) return {}; polar(s); need(ids.length && ac.crews.some((c) => c.n === i.crew), "gone"); need(!au.stopped(w, now), "audio_bill");
    const queue = ac.queueOf(w, now), list = ids.map((id) => queue.find((c) => c.id === id)); need(list.every((c) => !!c), "audio_gone"); need(list.length <= ac.roomFor(w, i.crew, now), "ac_full"); ac.startJobs(w, list as ac.Customer[], i.crew, now); return {};
  },
  /** Whether the shop works by itself, and how many people it puts on each vehicle then. */
  setAc(s: State, i: { run: boolean; crew: 0 | ac.Crew }, now: number): Outcome { polar(s); need([0, 1, 2, 3].includes(i.crew), "gone"); const w = s.ac; ac.runShop(w, now); if (!w.run && i.run) w.at = now; w.run = !!i.run; w.crew = i.crew; ac.runShop(w, now); return {}; },
  /** Works out what the shop did by itself since the last time. */
  runAc(s: State, _: unknown, now: number): Outcome { ac.runShop(s.ac, now); return {}; },
  /** The money of everything that is done. Parts come off here; freon, power, tools, land and wages come with the bill. */
  collectAc(s: State, _: unknown, now: number): Outcome {
    const w = s.ac; ac.runShop(w, now); const jobs = ac.doneJobs(w, now), had = ac.acRank(w.stars), t = ac.emptyTill(w, now); if (!t.n) return {}; const profit = ac.takings(t), rank = ac.acRank(w.stars), gift = rank > had ? ac.acRanks[rank] : null;
    happened(s, "ac_done", now, t.n); if (t.bus) happened(s, "ac_bus", now, t.bus); if (t.promo) happened(s, "ac_promo", now, t.promo); return { ac: { ...t, jobs, profit, ...(gift && { rank }) }, reward: earn(s, { coins: profit + (gift?.coins ?? 0), xp: t.xp, ...(gift && { credits: gift.credits }) }) };
  },
  payAcBill(s: State, i: { week: number }, now: number): Outcome { const b = au.unpaid(s.ac).find((x) => x.week === i.week); return b ? { paid: payShop(s, b, now) } : {}; },
  /** Brings these customers into the free bays of the electrics shop, one or up to ten, with so many people on each car. */
  startVolt(s: State, i: { ids: number[]; crew: vt.Crew }, now: number): Outcome {
    const w = s.volt, ids = [...new Set(i.ids)]; if (ids.length && ids.every((id) => w.served.includes(id))) return {}; spark(s); need(ids.length && vt.crews.some((c) => c.n === i.crew), "gone"); need(!au.stopped(w, now), "audio_bill");
    const queue = vt.queueOf(w, now), list = ids.map((id) => queue.find((c) => c.id === id)); need(list.every((c) => !!c), "audio_gone"); need(list.length <= vt.roomFor(w, i.crew, now), "ac_full"); vt.startJobs(w, list as vt.Customer[], i.crew, now); return {};
  },
  /** Whether the shop works by itself, and how many people it puts on each car then. */
  setVolt(s: State, i: { run: boolean; crew: 0 | vt.Crew }, now: number): Outcome { spark(s); need([0, 1, 2, 3].includes(i.crew), "gone"); const w = s.volt; vt.runShop(w, now); if (!w.run && i.run) w.at = now; w.run = !!i.run; w.crew = i.crew; vt.runShop(w, now); return {}; },
  runVolt(s: State, _: unknown, now: number): Outcome { vt.runShop(s.volt, now); return {}; },
  /** The money of everything that is done. Parts come off here; power, tools, land, tax, the scanner and wages come with the bill. */
  collectVolt(s: State, _: unknown, now: number): Outcome {
    const w = s.volt; vt.runShop(w, now); const jobs = vt.doneJobs(w, now), had = vt.voltRank(w.stars), t = vt.emptyTill(w, now); if (!t.n) return {}; const profit = vt.takings(t), rank = vt.voltRank(w.stars), gift = rank > had ? vt.voltRanks[rank] : null;
    happened(s, "volt_done", now, t.n); happened(s, "volt_lamp", now, t.lamps); happened(s, "volt_ev", now, t.evs); return { volt: { ...t, jobs, profit, ...(gift && { rank }) }, reward: earn(s, { coins: profit + (gift?.coins ?? 0), xp: t.xp, ...(gift && { credits: gift.credits }) }) };
  },
  /** New lamps for a car of your own. The exclusive ones cost gems, all others coins. The car stays in the shop until it is done. */
  fitLamp(s: State, i: { car: string; lamp: vt.LampId; brand: vt.BrandId; crew: vt.Crew }, now: number): Outcome {
    spark(s); const own = s.cars.find((x) => x.id === i.car); need(own && vt.crews.some((c) => c.n === i.crew) && vt.lamps.some((l) => l.id === i.lamp) && vt.makersOf(i.lamp).some((b) => b.id === i.brand), "gone"); if (own.lamps?.[i.lamp] === i.brand) return {};
    const c = freeCar(s, i.car, now), w = s.volt; need(!c.hit, "damaged"); need(!au.stopped(w, now), "audio_bill"); need(vt.roomFor(w, i.crew, now) > 0, "ac_full"); const work: vt.WorkId = `l:${i.lamp}`, q = vt.quote(w, c.model, work, i.brand, i.crew, vt.cutFor(w.seed, now, work, c.model)); pay(s, q.gems ? { credits: -q.gems } : { coins: -q.own });
    c.lamps = vt.withLamp(c.lamps, i.lamp, i.brand); c.shop = { what: "volt", startedAt: now, endsAt: now + q.ms }; w.use.jobs++; w.use.kwh += q.kwh; happened(s, "volt_fitted", now);
    w.jobs.push({ bay: vt.freeBays(w)[0], id: 0, car: c.id, v: c.model, paint: c.paint, work, brand: i.brand, crew: i.crew, start: now, end: now + q.ms, price: 0, parts: 0, stars: 0, tip: 0 }); return {};
  },
  /** An exclusive tool for the shop, for gems only. */
  buyGear(s: State, i: { id: vt.GearId }, now: number): Outcome { spark(s); const g = vt.gears.find((x) => x.id === i.id); need(g, "gone"); if (s.volt.gear.includes(g.id)) return {}; pay(s, { credits: -g.gems }); s.volt.gear.push(g.id); happened(s, "volt_gear", now); return {}; },
  /** The car workshop: one vehicle or ten at once. */
  startRepair(s: State, i: { ids: number[]; crew: rp.Crew }, now: number): Outcome {
    const w = s.repair, ids = [...new Set(i.ids)]; if (ids.length && ids.every((id) => w.served.includes(id))) return {}; lift(s); need(ids.length && rp.crews.some((c) => c.n === i.crew), "gone"); need(!au.stopped(w, now), "audio_bill"); need(!rp.dark(w, now), "power_out");
    const queue = rp.queueOf(w, now), list = ids.map((id) => queue.find((c) => c.id === id)); need(list.every((c) => !!c), "audio_gone"); need(list.length <= rp.roomFor(w, i.crew, now), "ac_full"); rp.startJobs(w, list as rp.Customer[], i.crew, now); return {};
  },
  setRepair(s: State, i: { run: boolean; crew: 0 | rp.Crew; batch: number }, now: number): Outcome { lift(s); need([0, 1, 2, 3].includes(i.crew) && Number.isInteger(i.batch) && i.batch >= 0 && i.batch <= rp.REPAIR.bays, "gone"); const w = s.repair; rp.runShop(w, now); if (!w.run && i.run) w.at = now; w.run = !!i.run; w.crew = i.crew; w.batch = i.batch; rp.runShop(w, now); return {}; },
  runRepair(s: State, _: unknown, now: number): Outcome { rp.runShop(s.repair, now); return {}; },
  collectRepair(s: State, _: unknown, now: number): Outcome {
    const w = s.repair; rp.runShop(w, now); const jobs = rp.doneJobs(w, now), had = rp.repairRank(w.stars), t = rp.emptyTill(w, now); if (!t.n) return {}; const profit = rp.takings(t), rank = rp.repairRank(w.stars), gift = rank > had ? rp.repairRanks[rank] : null;
    happened(s, "repair_done", now, t.n); happened(s, "repair_big", now, t.big); return { repair: { ...t, jobs, profit, ...(gift && { rank }) }, reward: earn(s, { coins: profit + (gift?.coins ?? 0), xp: t.xp, ...(gift && { credits: gift.credits }) }) };
  },
  /** A token for the prepaid meter. `kwh` 0 is the free one for whoever sits in the dark without coins. */
  chargeShop(s: State, i: { id: string; kwh: number }, now: number): Outcome {
    lift(s); const w = s.repair; if (w.token === i.id) return {}; rp.runShop(w, now); const day = Math.floor(now / 86_400_000);
    if (!i.kwh) { need(rp.canGift(w, s.coins, day, now), "gone"); w.gift = day; rp.charge(w, i.id, rp.REPAIR.free, 0, now); return {}; }
    const k = rp.tokens.find((x) => x.kwh === i.kwh); need(k, "gone"); pay(s, { coins: -k.price }); rp.charge(w, i.id, k.kwh, k.price, now); return {};
  },
  repairBonus(s: State, i: { on: boolean }): Outcome { lift(s); s.repair.bonus = !!i.on; return {}; },
  viewComplaint(s: State, i: { id: number }): Outcome { lift(s); const c = s.repair.complaints.find((x) => x.id === i.id); if (c) c.seen = true; return {}; },
  /** The boss decides about a complaint. */
  judgeComplaint(s: State, i: { id: number; how: rp.Verdict }, now: number): Outcome {
    lift(s); const w = s.repair, c = w.complaints.find((x) => x.id === i.id); if (!c) return {}; need(rp.verdicts.includes(i.how), "gone"); const p = w.staff.find((x) => x.who === c.who); need(p || i.how === "sorry" || i.how === "defend", "gone"); let paid = 0;
    if (i.how === "fire") { spare(s, "repair", c.who, now); if (!rp.justified(w, c, p)) paid += st.severance(p!, now); } if (i.how !== "defend") paid += Math.min(rp.refundOf(c), Math.max(0, s.coins - paid)); if (paid) pay(s, { coins: -paid });
    const end = rp.judge(w, c, i.how); if (i.how === "warn") st.warned(s, "repair", p!, now); if (i.how === "fire") st.depart(s, "repair", c.who, now, now, "fired"); happened(s, "repair_judged", now); return { judged: { ...end, paid } };
  },
  payRepairBill(s: State, i: { week: number }, now: number): Outcome { const b = au.unpaid(s.repair).find((x) => x.week === i.week); return b ? { paid: payShop(s, b, now) } : {}; },
  payVoltBill(s: State, i: { week: number }, now: number): Outcome { const b = au.unpaid(s.volt).find((x) => x.week === i.week); return b ? { paid: payShop(s, b, now) } : {}; },
  /** Puts an advertisement out for one kind of work, on the board for free or on the internet for coins. */
  postJob(s: State, i: { id: LandId; role: string; rate: number; web: boolean }, now: number): Outcome {
    office(s, i.id, now, i.role); need((st.STAFF.rates as readonly number[]).includes(i.rate), "wage_pay"); if (st.roomOf(s, i.id).ads.some((a) => a.role === i.role)) return {}; need(st.roomFor(s, i.id, i.role) > 0, "max"); if (i.web) pay(s, { coins: -st.STAFF.web }); st.postAd(s, i.id, i.role, i.rate, !!i.web, now); return {};
  },
  closeJob(s: State, i: { id: LandId; role: string }, now: number): Outcome { office(s, i.id, now, i.role); const r = s.hr.rooms[i.id]; if (r) r.ads = r.ads.filter((a) => a.role !== i.role); return {}; },
  /** An interview: from then on you know how good they really are. */
  meetStaff(s: State, i: { id: LandId; who: number }, now: number): Outcome { office(s, i.id, now); letterOf(s, i.id, i.who, now); st.meet(s, i.id, i.who, now); return {}; },
  /** One offer. `n` is how often you asked before, so a double click asks once. */
  offerStaff(s: State, i: { id: LandId; who: number; pay: number; n: number }, now: number): Outcome {
    office(s, i.id, now); if (st.teamOf(s, i.id).some((p) => p.who === i.who)) return {}; const p = letterOf(s, i.id, i.who, now), t = st.talkOf(st.roomOf(s, i.id), i.who); need(t?.met, "talk_over"); if (t.n !== i.n) return {}; need(t.left > 0, "talk_over");
    need(st.offersFor(p).some((o) => o.pay === i.pay) || i.pay === t.counter, "wage_pay"); need(st.roomFor(s, i.id, p.role) > 0, "max"); const deal = st.offer(s, i.id, p, i.pay, now); if (deal.ok) { happened(s, "staff_hired", now); if (i.id === "ac") happened(s, "ac_hired", now); } return { talked: deal };
  },
  /** One try to keep somebody who gave notice, for more pay. */
  keepStaff(s: State, i: { id: LandId; who: number; by: number }, now: number): Outcome { office(s, i.id, now); const p = st.teamOf(s, i.id).find((x) => x.who === i.who); need(p, "gone"); if (!p.quit) return {}; need(!p.quit.tried, "talk_over"); need((st.STAFF.raises as readonly number[]).includes(i.by), "wage_pay"); const kept = st.keep(s, i.id, p, i.by, now); if (kept) happened(s, "staff_kept", now); return { kept }; },
  answerStaff(s: State, i: { id: LandId; who: number; how: "yes" | "half" | "no" }, now: number): Outcome { office(s, i.id, now); const p = st.teamOf(s, i.id).find((x) => x.who === i.who); need(p && ["yes", "half", "no"].includes(i.how), "gone"); if (!p.ask) return {}; return { happy: st.answer(s, i.id, p, i.how, now) }; },
  /** Sends somebody away. After the first month that costs half a month's pay. */
  /** More pay before anybody has to ask. */
  raiseStaff(s: State, i: { id: LandId; who: number; by: number }, now: number): Outcome { office(s, i.id, now); const p = st.teamOf(s, i.id).find((x) => x.who === i.who); need(p && !p.quit, "gone"); need((st.STAFF.raises as readonly number[]).includes(i.by), "wage_pay"); if (p.up === weekOf(now)) return {}; st.giveRaise(s, i.id, p, i.by, now); return {}; },
  bonusStaff(s: State, i: { id: LandId; who: number; by: number }, now: number): Outcome { office(s, i.id, now); const p = st.teamOf(s, i.id).find((x) => x.who === i.who); need(p && !p.quit, "gone"); need((st.STAFF.gifts as readonly number[]).includes(i.by), "wage_pay"); if (p.gift === weekOf(now)) return {}; pay(s, { coins: -st.giftOf(p, i.by) }); happened(s, "staff_bonus", now); return { bonus: st.giveBonus(s, i.id, p, i.by, now) }; },
  fireStaff(s: State, i: { id: LandId; who: number }, now: number): Outcome { office(s, i.id, now); const p = st.teamOf(s, i.id).find((x) => x.who === i.who); if (!p) return {}; spare(s, i.id, i.who, now); const coins = st.severance(p, now); if (coins) pay(s, { coins: -coins }); st.depart(s, i.id, i.who, now, now, "fired"); return {}; },
  payWages(s: State, i: { id: st.PlainId; week: number }, now: number): Outcome { const x = st.unpaidWages(s).find((y) => y.id === i.id && y.b.week === i.week); return x ? { payday: payWage(s, x.id, x.b, now) } : {}; },
  readStaff(s: State, _: unknown): Outcome { s.hr.seen = s.hr.log.length; return {}; },
  /** Asks for a side job at one of four pays. `n` is how often this offer was asked before, so a double click asks once. */
  askSide(s: State, i: { offer: string; ask: sj.AskId; n: number }, now: number): Outcome {
    const x = s.side; need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= sj.SIDE.level, "level"); const board = sj.boardOf(s, now), o = board.find((y) => y.id === i.offer); need(o && sj.asks.some((a) => a.id === i.ask), "ended"); need(!x.work, "side_busy");
    x.talks = x.talks.filter((t) => board.some((y) => y.id === t.offer)); let t = sj.talkOf(x, o.id); if ((t?.n ?? 0) !== i.n) return {}; need(!t?.until || now >= t.until, "side_wait"); const ok = sj.agrees(s, o, i.ask), pay = sj.payFor(o, i.ask);
    if (!t) x.talks.push((t = { offer: o.id, n: 0, left: sj.SIDE.tries })); if (t.until) { delete t.until; delete t.counter; t.left = sj.SIDE.tries; } t.n++;
    if (ok) { x.work = { offer: o.id, job: o.job.id, pay, start: now, end: now + o.job.min * 60_000 }; if (sj.askOf(i.ask).pay > 1) happened(s, "side_deal", now); return { asked: { ok, ask: i.ask, pay } }; }
    t.left--; const wild = i.ask === "wild"; if (wild || t.left <= 0) { t.until = now + (wild ? sj.SIDE.angry : sj.SIDE.cool); t.left = 0; delete t.counter; if (wild) x.rep = Math.max(0, x.rep - 2); } else t.counter = Math.round((o.pay * sj.SIDE.counter) / 10) * 10;
    return { asked: { ok, ask: i.ask, pay, ...(t.counter && { counter: t.counter }), ...(t.until && { until: t.until }) } };
  },
  /** Takes the lower pay they offered after a no. */
  takeSide(s: State, i: { offer: string }, now: number): Outcome { const x = s.side; if (x.work?.offer === i.offer) return {}; const o = sj.boardOf(s, now).find((y) => y.id === i.offer), t = sj.talkOf(x, i.offer); need(o && t?.counter, "ended"); need(!x.work, "side_busy"); x.work = { offer: o.id, job: o.job.id, pay: t.counter, start: now, end: now + o.job.min * 60_000 }; delete t.counter; t.n++; return {}; },
  collectSide(s: State, _: unknown, now: number): Outcome {
    const x = s.side, w = x.work; if (!w) return {}; need(now >= w.end, "not_ready"); const j = sj.sideJob(w.job); delete x.work; x.done++; x.earned += w.pay; x.rep = Math.min(100, x.rep + 3); happened(s, "side_done", now);
    // The same work is not on the board twice.
    x.talks = [...x.talks.filter((t) => t.offer !== w.offer), { offer: w.offer, n: 99, left: 0, until: (Number(w.offer.split(":")[0]) + 1) * sj.SIDE.slot }].slice(-30); return { side: { job: w.job, pay: w.pay }, reward: earn(s, { coins: w.pay, xp: sj.xpFor(j) }) };
  },
  payTax(s: State, i: { week: number }, now: number): Outcome { return owed(s.tax).some((b) => b.week === i.week) ? { paid: payTaxes(s, i.week, now) } : {}; },
  /** Whether bills, wages or taxes are paid by themselves. */
  autoPay(s: State, i: { what: BillKey | "tax" | "hr"; on: boolean }, now: number): Outcome { need(i.what === "tax" || i.what === "hr" || billKeys.includes(i.what), "gone"); s[i.what].auto = !!i.on; settleBooks(s, now); return {}; },
  /** Four other requests for an angkot. Free, and as often as you like. */
  passAngkots(s: State, i: { n: number }): Outcome { if (i.n !== s.angkot.n) return {}; pool(s); ak.nextAngkotOrders(s.angkot); return {}; },
  /** One more angkot of any model for the next free place, for coins or for gems. */
  buyAngkot(s: State, i: { to: number; kind: ak.AngkotKind; gems?: boolean }): Outcome {
    const a = s.angkot; if (a.cars.length >= i.to) return {}; need(i.to === a.cars.length + 1 && i.to <= ak.ANGKOT.most && ak.angkotModel(i.kind), "gone"); pool(s); pay(s, tk.truckCost(ak.newAngkotPrice(a.cars.length, i.kind), i.gems));
    a.cars.push({ id: i.to, kind: i.kind }); if (!a.had.includes(i.kind)) a.had.push(i.kind); return {};
  },
  /** Trades an angkot that stands still for a better model, for the difference in coins or in gems. */
  upgradeAngkot(s: State, i: { car: number; from: ak.AngkotKind; to: ak.AngkotKind; gems?: boolean }): Outcome {
    const a = s.angkot, c = a.cars.find((x) => x.id === i.car); need(c && ak.angkotModel(i.to), "gone"); if (c.kind !== i.from) return {}; pool(s); need(!c.job, "busy"); const x = ak.tradePrice(c.kind, i.to); need(x > 0, "gone");
    pay(s, tk.truckCost(x, i.gems)); c.kind = i.to; if (!a.had.includes(i.to)) a.had.push(i.to); return {};
  },
  /** Rents one out for one of the four requests. */
  rentAngkot(s: State, i: { n: number; pick: number; car: number }, now: number): Outcome {
    const a = s.angkot; if (i.n !== a.n) return {}; const c = a.cars.find((x) => x.id === i.car), o = ak.angkotOrders(a, levelOf("angkot", a.seed, now))[i.pick]; need(c && o, "gone"); pool(s); need(!c.job, "busy"); need(ak.angkotOffer(a, c.kind, o).able, "angkot_need"); ak.angkotOut(a, c, o, now); happened(s, "angkot_rented", now); return {};
  },
  /** The money of every angkot that came back. */
  collectAngkots(s: State, _: unknown, now: number): Outcome {
    const a = s.angkot, list = ak.angkotsBack(a, now); if (!list.length) return {}; const rentals = list.map((c) => ({ ...c.job!, car: c.id, kind: c.kind })), sum = (f: (x: ak.AngkotRun) => number) => rentals.reduce((n, x) => n + f(x), 0), had = ak.angkotRank(a.rentals), profit = sum(ak.runProfit);
    for (const c of list) delete c.job; a.rentals += rentals.length; a.profit += profit; const rank = ak.angkotRank(a.rentals), gift = rank > had ? ak.angkotRanks[rank] : null;
    return { angkot: { rentals, pay: sum((x) => x.pay), tips: sum((x) => x.tip), cost: sum((x) => x.cost), profit, ...(gift && { rank }) }, reward: earn(s, { coins: profit + (gift?.coins ?? 0), xp: Math.round(sum((x) => ak.ANGKOT.xp + (ak.angkotJob(x.job).min / 60) * ak.ANGKOT.perHour)), ...(gift && { credits: gift.credits }) }) };
  },
  /** One more coach of any body on any chassis for the next free place of its fleet, for coins or for gems. It is delivered in Jakarta with a full tank or battery. `to` is the number it will have. */
  buyBus(s: State, i: { to: number; kind: string; gems?: boolean }): Outcome {
    const b = s.bus; if (b.buses.length >= i.to) return {}; need(i.to === b.buses.length + 1 && bu.busModel(i.kind), "gone"); const has = bu.fleet(b, bu.busModel(i.kind).fuel).length; need(has < bu.BUS.most, "gone"); hall(s); pay(s, tk.truckCost(bu.newBusPrice(has, i.kind), i.gems));
    b.buses.push({ id: i.to, kind: i.kind, skin: bu.busModel(i.kind).skin, at: "jakarta" }); if (!b.had.includes(i.kind)) b.had.push(i.kind); return {};
  },
  /** Trades a coach that stands still for a dearer one of the same fleet, for the difference in coins or in gems. It keeps its number, its livery and its town. */
  upgradeBus(s: State, i: { bus: number; from: string; to: string; gems?: boolean }): Outcome {
    const b = s.bus, c = b.buses.find((x) => x.id === i.bus); need(c && bu.busModel(i.to), "gone"); if (c.kind !== i.from) return {}; hall(s); need(!c.trip, "busy"); const x = bu.busTrade(c.kind, i.to); need(x > 0, "gone");
    pay(s, tk.truckCost(x, i.gems)); c.kind = i.to; if (!b.had.includes(i.to)) b.had.push(i.to); return {};
  },
  /** Another livery, free and as often as you like, but not on the road. */
  paintBus(s: State, i: { bus: number; skin: bu.SkinId }): Outcome { const c = s.bus.buses.find((x) => x.id === i.bus); need(c && bu.skins.some((k) => k.id === i.skin), "gone"); hall(s); need(!c.trip, "busy"); c.skin = i.skin; return {}; },
  /** Sends one or many coaches out together, from both ends of a line if you like. */
  departBuses(s: State, i: { line: bu.LineId; buses: number[] }, now: number): Outcome {
    const b = s.bus, ids = i.buses; need(bu.lines.some((l) => l.id === i.line) && ids.length > 0 && new Set(ids).size === ids.length, "gone"); const list = ids.map((id) => b.buses.find((x) => x.id === id)); need(list.every((x) => !!x), "gone"); hall(s); need(bu.opened(b, i.line), "bus_line");
    need(list.every((x) => !x!.trip), "busy"); need(list.every((x) => x!.at === "jakarta" || x!.at === i.line), "bus_place"); need(list.every((x) => bu.busLeft(x!) >= bu.lineOf(i.line).km), "bus_empty"); bu.busesOut(b, i.line, ids, now); happened(s, "bus_trip", now, ids.length); return {};
  },
  /** Fills the tanks or the batteries of these coaches, and takes only what is missing. What is full already costs nothing. */
  fillBuses(s: State, i: { buses: number[] }): Outcome { const list = [...new Set(i.buses)].map((id) => s.bus.buses.find((x) => x.id === id)); need(list.length && list.every((x) => !!x), "gone"); hall(s); need(list.every((x) => !x!.trip), "busy"); const price = bu.fillPrice(list as bu.Bus[]); if (!price) return {}; pay(s, { coins: -price }); for (const x of list) delete x!.used; return {}; },
  /** The money of every coach that came in, or only of one fleet. It now stands where it went. */
  collectBuses(s: State, i: { fuel?: ak.Fuel }, now: number): Outcome {
    const b = s.bus, list = bu.busesIn(b, now).filter((x) => !i.fuel || bu.busModel(x.kind).fuel === i.fuel); if (!list.length) return {}; const trips = list.map((c) => ({ ...c.trip!, bus: c.id, model: c.kind, skin: c.skin })), sum = (f: (x: bu.BusTrip) => number) => trips.reduce((n, x) => n + f(x), 0), profit = sum(bu.busProfit), riders = sum((x) => x.riders);
    const had = bu.busRank(b.trips); for (const c of list) { c.at = c.trip!.to; delete c.trip; } b.trips += list.length; b.riders += riders; b.profit += profit; const rank = bu.busRank(b.trips), gifts = bu.busRanks.slice(had + 1, rank + 1);
    return { bus: { trips, riders, income: sum((x) => x.riders * x.fare), tips: sum((x) => x.tip), cost: sum((x) => x.cost), profit, ...(gifts.length && { rank }) }, reward: earn(s, { coins: profit + gifts.reduce((n, g) => n + g.coins, 0), xp: Math.round(sum((x) => bu.BUS.xp + ((x.end - x.start) / 3_600_000) * bu.BUS.perHour)), ...(gifts.length && { credits: gifts.reduce((n, g) => n + g.credits, 0) }) }) };
  },
  /** Four other requests for a truck. Free, and as often as you like. */
  passTrucks(s: State, i: { n: number }): Outcome { if (i.n !== s.fleet.n) return {}; depot(s); tk.nextHauls(s.fleet); return {}; },
  /** Another Colt L300 for the next free place in the yard of Nadh Truck, for coins or for gems. The first one is there from the start. */
  buyTruck(s: State, i: { to: number; gems?: boolean }): Outcome { const a = s.fleet; if (a.cars.length >= i.to) return {}; const x = tk.truckBays[a.cars.length]; need(x && i.to === a.cars.length + 1, "gone"); depot(s); pay(s, tk.truckCost(x, i.gems)); a.cars.push({ id: i.to, kind: "l300", body: "bed" }); return {}; },
  /** Trades a truck that stands still for the next one of the ladder, for coins or for gems. */
  upgradeTruck(s: State, i: { car: number; to: tk.TruckKind; gems?: boolean }, now: number): Outcome {
    const c = s.fleet.cars.find((x) => x.id === i.car), to = tk.truckStep(i.to); need(c && to >= 0, "gone"); const at = tk.truckStep(c.kind); if (at >= to) return {}; need(to === at + 1, "gone"); depot(s); need(!c.job, "busy"); const k = tk.truckKinds[to];
    pay(s, tk.truckCost(k.price, i.gems)); c.kind = k.id; happened(s, "truck_upgraded", now); return {};
  },
  /** Rents a truck out for one of the four requests, with the body that the work needs. */
  rentTruck(s: State, i: { n: number; pick: number; car: number }, now: number): Outcome {
    const a = s.fleet; if (i.n !== a.n) return {}; const c = a.cars.find((x) => x.id === i.car), o = tk.truckOrders(a, levelOf("truck", a.seed, now))[i.pick]; need(c && o, "gone"); depot(s); need(!c.job, "busy"); need(tk.truckOffer(a, c, o).able, "truck_need"); tk.truckOut(a, c, o, now); happened(s, "truck_rented", now); if (tk.isFood(c.body)) happened(s, "food_truck", now); return {};
  },
  /** The money of every truck that came back. */
  collectTrucks(s: State, _: unknown, now: number): Outcome {
    const a = s.fleet, list = tk.trucksBack(a, now); if (!list.length) return {}; const rentals = list.map((c) => ({ ...c.job!, car: c.id, kind: c.kind })), sum = (f: (x: tk.Haul) => number) => rentals.reduce((n, x) => n + f(x), 0), had = tk.truckRank(a.rentals), profit = sum(tk.haulProfit);
    for (const c of list) delete c.job; a.rentals += rentals.length; a.profit += profit; const rank = tk.truckRank(a.rentals), gift = rank > had ? tk.truckRanks[rank] : null;
    return { fleet: { rentals, pay: sum((x) => x.pay), tips: sum((x) => x.tip), cost: sum((x) => x.cost), profit, ...(gift && { rank }) }, reward: earn(s, { coins: profit + (gift?.coins ?? 0), xp: Math.round(sum((x) => tk.HAUL.xp + (tk.truckJob(x.job).min / 60) * tk.HAUL.perHour)), ...(gift && { credits: gift.credits }) }) };
  },
  /** Three other requests for an ambulance. Free, and as often as you like. */
  passAid(s: State, i: { n: number }): Outcome { if (i.n !== s.aid.n) return {}; hospital(s); am.nextOrders(s.aid); return {}; },
  /** A Colt L300 for the next free place in the yard. The first one takes nothing but money. */
  buyAmbulance(s: State, i: { to: number }): Outcome { const a = s.aid; if (a.cars.length >= i.to) return {}; const x = am.bays[a.cars.length]; need(x && i.to === a.cars.length + 1, "gone"); hospital(s); need(a.rentals >= x.rentals, "aid_rentals"); pay(s, { coins: -x.price }); a.cars.push({ id: i.to, kind: "l300" }); return {}; },
  /** Trades an ambulance that stands still for the next one of the ladder. */
  upgradeAmbulance(s: State, i: { car: number; to: am.AidKind }, now: number): Outcome {
    const c = s.aid.cars.find((x) => x.id === i.car), to = am.stepOf(i.to); need(c && to >= 0, "gone"); const at = am.stepOf(c.kind); if (at >= to) return {}; need(to === at + 1, "gone"); hospital(s); need(!c.job, "busy"); const k = am.aidKinds[to]; need(s.aid.rentals >= k.rentals, "aid_rentals");
    pay(s, { coins: -k.price }); c.kind = k.id; happened(s, "ambulance_upgraded", now); return {};
  },
  /** Rents an ambulance out for one of the three requests. */
  rentAmbulance(s: State, i: { n: number; pick: number; car: number }, now: number): Outcome {
    const a = s.aid; if (i.n !== a.n) return {}; const c = a.cars.find((x) => x.id === i.car), o = am.aidOrders(a, levelOf("hospital", a.seed, now))[i.pick]; need(c && o, "gone"); hospital(s); need(!c.job, "busy"); need(am.aidOffer(a, c, o).able, "aid_need"); am.rentOut(a, c, o, now); happened(s, "ambulance_rented", now); return {};
  },
  /** The money of every ambulance that came back. */
  collectAmbulances(s: State, _: unknown, now: number): Outcome {
    const a = s.aid, list = am.aidBack(a, now); if (!list.length) return {}; const rentals = list.map((c) => ({ ...c.job!, car: c.id })), sum = (f: (x: am.Rental) => number) => rentals.reduce((n, x) => n + f(x), 0), had = am.aidRank(a.rentals), profit = sum(am.rentalProfit);
    for (const c of list) delete c.job; a.rentals += rentals.length; a.profit += profit; const rank = am.aidRank(a.rentals), gift = rank > had ? am.aidRanks[rank] : null;
    return { aid: { rentals, pay: sum((x) => x.pay), tips: sum((x) => x.tip), cost: sum((x) => x.cost), profit, ...(gift && { rank }) }, reward: earn(s, { coins: profit + (gift?.coins ?? 0), xp: Math.round(sum((x) => am.AID.xp + (am.aidJob(x.job).min / 60) * am.AID.perHour)), ...(gift && { credits: gift.credits }) }) };
  },
  /** Three other people who want a ride. Free, and as often as you like. */
  passTaxi(s: State, i: { n: number }): Outcome { if (i.n !== s.taxi.n) return {}; need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= tx.TAXI.level, "level"); s.taxi.n++; return {}; },
  /** A taxi ride that reached its end. The whole ride is driven again from the keys, and one where the passenger got out is never sent. */
  finishTaxi(s: State, i: { n: number; pick: number; moves: number[] }, now: number): Outcome {
    const t = s.taxi; if (i.n !== t.n) return {}; need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= tx.TAXI.level, "level"); const o = tx.ordersOf(t, tx.orderCount[3])[i.pick]; need(o, "gone"); const r = tx.replay(o, t, i.moves); need(r?.over === "done", "race");
    // Whoever set off in the rush hour is paid for it.
    const day = dayOf(now), time = r.tick / tx.TAXI.hz, surge = Math.max(tx.surgeNow(now), tx.surgeNow(now - time * 1000)), rating = tx.ratingOf(o, r), fare = tx.fareOf(s, o, surge), tip = tx.tipOf(o, fare, rating), had = tx.rankOf(t.good);
    if (t.day !== day) { t.day = day; t.used = 0; } t.used++; t.n++; t.rides++; t.at = o.to; t.last = [...t.last, rating].slice(-tx.TAXI.keep); if (rating >= tx.TAXI.good) t.good++; const rank = tx.rankOf(t.good), up = rank > had && tx.ranks[rank], prize = tx.goals.find((g) => g.rides === t.used), goal = prize && { ...prize, coins: tx.goalCoins(s.level, prize.coins) };
    const coins = fare + tip + (goal ? goal.coins : 0) + (up ? up.coins : 0), credits = (goal ? goal.credits : 0) + (up ? up.credits : 0); t.earned += coins; happened(s, "taxi_ride", now); if (rating === tx.TAXI.points) happened(s, "taxi_perfect", now);
    return { taxi: { order: o, rating, faults: r.faults, late: tx.lateOf(o, r.tick), time, fare, tip, surge, ...(goal && { goal }), ...(up && { rank }) }, reward: earn(s, { coins, xp: tx.TAXI.xp[rating === tx.TAXI.points ? 2 : rating >= tx.TAXI.good ? 1 : 0], ...(credits && { credits }) }) };
  },
  /** A driving lesson that was passed. The whole drive is done again from the keys, and a lesson that went wrong is never sent. */
  finishLesson(s: State, i: { n: number; lesson: string; moves: number[] }, now: number): Outcome {
    const d = s.school; if (i.n !== d.n) return {}; need(s.tutorial >= TUTORIAL_DONE, "tutorial"); const x = sc.lessons.find((l) => l.id === i.lesson); need(x, "gone"); need(!sc.closed(s, x.license), "level");
    const r = sc.replay(x, i.moves); need(r?.over === "done", "race"); const points = sc.pointsOf(x, r), stars = sc.starsFor(points); need(stars, "race"); const day = dayOf(now), of = sc.license(x.license), more = Math.max(0, stars - sc.lessonStars(s, x.id)), had = sc.hasLicense(s, x.license), record = points > (d.best[x.id] ?? 0);
    if (d.day !== day) { d.day = day; d.used = 0; } const paid = !more && stars > 1 && sc.lessonsLeft(s, day) > 0; if (paid) d.used++; d.n++; if (record) d.best[x.id] = points; const got = !had && sc.hasLicense(s, x.license);
    happened(s, "lesson_done", now); if (stars === 3) happened(s, "lesson_perfect", now); if (got) happened(s, "license_earned", now); const coins = more * of.star + (paid ? sc.lessonCoins(s.level, stars) : 0) + (got ? of.coins : 0);
    return { lesson: { lesson: x.id, points, stars, more, record, faults: r.faults, late: sc.lateOf(x, r.tick), time: r.tick / sc.SCHOOL.hz, paid, ...(got && { license: x.license }) }, reward: earn(s, { ...(coins && { coins }), xp: more || paid ? sc.SCHOOL.xp[stars - 1] : 2, ...(got && { credits: of.credits }) }) };
  },
  /** A car was on the rollers and the gas was held for so many ticks. It costs nothing, so a bad try is only a try. */
  finishDyno(s: State, i: { n: number; car: string; held: number }, now: number): Outcome {
    const d = s.dyno; if (i.n !== d.n) return {}; need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= dy.DYNO.level, "level"); need(Number.isInteger(i.held) && i.held > 0 && i.held <= dy.DYNO.most, "race");
    const c = freeCar(s, i.car, now), power = carPower(c), stage = cat.tuned(c), p = dy.pullOf(c.model, power, i.held), { stars, how } = dy.judgePull(c.model, p); need(stars, "race"); const day = dayOf(now), hp = Math.round(p.hp), nm = Math.round(dy.nmTop(c.model, power, p.at)), had = d.sheets[c.id];
    const paid = stars > 1 && dy.dynoLeft(s, day) > 0, record = hp > d.top, list = dy.marks.flatMap((m, k) => (k >= d.marks && hp >= m.hp ? [k] : [])), was = had && Math.abs(had.stage - stage) > 0.001 ? { hp: had.hp, stage: had.stage } : had?.was;
    if (d.day !== day) { d.day = day; d.used = 0; } if (paid) d.used++; d.n++; d.marks += list.length; if (record) { d.top = hp; d.topCar = c.model; } if (stars === 3) d.perfect++; if (!d.models.includes(c.model)) d.models.push(c.model);
    d.sheets = Object.fromEntries(Object.entries({ ...d.sheets, [c.id]: { hp, nm, stage, stars, ...(was && { was }) } }).filter(([id]) => s.cars.some((x) => x.id === id)));
    happened(s, "dyno_run", now); if (stars === 3) happened(s, "dyno_perfect", now); const sum = (of: "coins" | "credits") => list.reduce((n, k) => n + dy.marks[k][of], 0), coins = sum("coins") + (paid ? dy.dynoCoins(s.level, stars) : 0), credits = sum("credits");
    return { dyno: { car: c.id, model: c.model, power, held: p.tick, hp, nm, rpm: dy.rpmOf(c.model, p.at), stars, how, stage, ...(was && { was }), paid, marks: list, record }, reward: earn(s, { ...(coins && { coins }), xp: paid ? dy.DYNO.xp[stars - 1] : 2, ...(credits && { credits }) }) };
  },
  /** Puts a car on the line for a race over a distance. The fuel is gone, and so is a race that was not finished. */
  startStrip(s: State, i: { id: string; strip: string; car: string; seed: number }, now: number): Outcome {
    if (s.strip.open?.id === i.id) return {}; const x = sr.strip(i.strip); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= x.level, "level"); need(Number.isInteger(i.seed) && i.seed >= 0 && i.seed < 2 ** 31, "gone");
    const c = raceCar(s, i.car, now, !!x.ev), help = helpOf(pitNow(s, now), s.pit.races); drive(s, c, cat.FUEL.perRace, now); s.strip.open = { id: i.id, strip: x.id, rung: sr.rungNow(s, x.id), car: c.id, model: c.model, seed: i.seed, power: carPower(c), top: cat.topAt(c.model, cat.tuned(c)), help: { start: help.start, shift: help.shift } }; return {};
  },
  /** The moments something was pressed. The race is driven again from them. */
  finishStrip(s: State, i: { id: string; moves: number[] }, now: number): Outcome {
    const v = s.strip, o = v.open; if (!o || o.id !== i.id) return {}; const c = s.cars.find((x) => x.id === o.car); need(c, "gone"); need(sr.areMoves(i.moves), "race");
    const x = sr.strip(o.strip), foe = sr.foeOf(o), r = sr.driveStrip(o, i.moves), ms = sr.msOf(r), foeMs = sr.msOf(foe.run)!, won = !r.early && ms !== null && r.end! < foe.run.end!, had = v.won[x.id] ?? 0, first = won && o.rung === had, cleared = first && had + 1 === sr.rungs.length, record = ms !== null && ms < (v.best[x.id] ?? Infinity), day = dayOf(now), paid = won && (first || sr.stripsLeft(s, day) > 0), fast = Math.round(r.fast * 3.6);
    if (v.day !== day) { v.day = day; v.used = 0; } if (paid && !first) v.used++; v.open = null; v.n++; if (first) v.won[x.id] = had + 1; if (record) v.best[x.id] = ms; if (ms !== null) v.fast[x.id] = Math.max(v.fast[x.id] ?? 0, fast);
    happened(s, "race_run", now); happened(s, "strip_run", now); const perfect = r.calls.filter((k) => k === "Perfect").length; if (perfect) happened(s, "perfect_shift", now, perfect); if (won) { happened(s, "race_won", now); happened(s, "strip_won", now); }
    const trophy = cleared && !s.items.some((y) => y.item === sr.STRIP.trophy) && sr.stripsFor(!!x.ev).every((y) => v.won[y.id] === sr.rungs.length); if (trophy) give(s, i.id, sr.STRIP.trophy);
    const tight = ms !== null && Math.abs(ms - foeMs) <= sr.STRIP.tight * 1000; if (tight) wear(c, now); ins.outing(s, c, now, true); const coins = paid ? sr.coinsOf(x, o.rung, first) : 0;
    const out: Outcome = { strip: { strip: x.id, rung: o.rung, foe, ms, foeMs, early: r.early, won, first, cleared, trophy, paid, record, reaction: r.launch === null ? 0 : Math.round(((r.launch - r.green) * 1000) / sr.STRIP.hz), start: r.start, calls: r.calls, fast }, ...(tight && { strain: { hard: false, tight, ...volts(c) } }), reward: earn(s, { ...(coins && { coins }), xp: Math.round(x.xp * (won ? 1 : sr.STRIP.xpLost)), ...(cleared && { credits: x.gems }) }) };
    return advertise(s, out, [c.fit?.sponsor], { run: 1, win: Number(won), perfect, bite: Number(r.start === "bite"), street: 0 });
  },
  /** Opens a quiz. It uses up one of today at once, and stays open until the last answer. After the paid ones of a day it is practice. */
  startQuiz(s: State, i: { id: string; seed: number; sound: boolean }, now: number): Outcome {
    const q = s.quiz, day = dayOf(now); if (q.open?.id === i.id) return {};
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= QUIZ.level, "level"); need(!q.open, "quiz_open"); need(Number.isInteger(i.seed) && i.seed >= 0 && i.seed < 2 ** 31, "gone");
    const paid = quizLeft(s, day) > 0; if (q.day !== day) { q.day = day; q.used = 0; } if (paid) q.used++;
    q.open = { id: i.id, seed: i.seed, sound: !!i.sound, paid, given: [], helps: {}, before: q.known.length }; return {};
  },
  /** Each help works once in a quiz, for the question that is asked now. */
  helpQuiz(s: State, i: { id: string; help: Help }): Outcome {
    const o = s.quiz.open; if (!o || o.id !== i.id || i.help in o.helps) return {}; need(helps.includes(i.help), "gone"); o.helps[i.help] = o.given.length; return {};
  },
  /** One answer, from 0 to 3, or -1 when the time ran out. The last one ends the quiz and pays. */
  answerQuiz(s: State, i: { id: string; n: number; pick: number }, now: number): Outcome {
    const q = s.quiz, o = q.open; if (!o || o.id !== i.id || i.n < o.given.length) return {};
    need(i.n === o.given.length && Number.isInteger(i.pick) && i.pick >= -1 && i.pick <= 3, "gone"); const asked = questionsOf(o)[i.n];
    o.given.push(i.pick); if (i.pick === asked.right) { happened(s, "quiz_right", now); if (!q.known.includes(asked.car)) q.known.push(asked.car); } if (o.given.length < QUIZ.coins.length) return {};
    const right = rightOf(o), n = right.filter(Boolean).length, perfect = n === right.length, day = dayOf(now), pay = quizPay(s.level, right), record = n > q.best, gem = perfect && o.paid && q.gem !== day; let gift = 0;
    while (q.gifts < knowGifts.length && q.known.length >= knowGifts[q.gifts].cars) gift += knowGifts[q.gifts++].gems;
    q.open = null; q.n++; q.best = Math.max(q.best, n); if (gem) q.gem = day; if (o.paid) happened(s, "quiz_done", now); if (perfect) happened(s, "quiz_perfect", now);
    const credits = gift + (gem ? QUIZ.gems : 0);
    return { quiz: { right: n, perfect, record, paid: o.paid, fresh: q.known.slice(o.before), gift }, ...((o.paid || credits > 0) && { reward: earn(s, { ...(o.paid && pay), ...(credits > 0 && { credits }) }) }) };
  },
  /** Borrows a film and opens the gate. The show stays open until it is finished, also when the window closes. */
  startShow(s: State, i: { id: string; film: string; seed: number }, now: number): Outcome {
    const c = s.cinema, day = dayOf(now), f = film(i.film); if (c.open?.id === i.id) return {};
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= CINEMA.level && s.level >= f.level, "level"); need(!c.open, "cinema_open"); need(showsLeft(s, day) > 0, "cinema_day"); need(Number.isInteger(i.seed) && i.seed >= 0 && i.seed < 2 ** 31, "gone");
    const guests = crowdOf(s, f, hotToday(s.level, now), day); pay(s, { coins: -f.rent }); if (c.day !== day) { c.day = day; c.used = 0; c.ran = []; }
    c.used++; if (!c.ran.includes(f.id)) c.ran.push(f.id); c.open = { id: i.id, film: f.id, seed: i.seed, cols: colsOf(s), guests, stand: c.up.stand } satisfies Show; return {};
  },
  /** The film is over. `spots` is where every guest stood, `served` the orders that arrived in time. */
  endShow(s: State, i: { id: string; spots: number[]; served: number[] }, now: number): Outcome {
    const c = s.cinema, x = c.open; if (!x || x.id !== i.id) return {};
    const set = (l: number[], max: number) => Array.isArray(l) && new Set(l).size === l.length && l.every((n) => Number.isInteger(n) && n >= 0 && n < max);
    need(i.spots?.length === x.guests && set(i.spots, x.cols * CINEMA.rows) && set(i.served, ordersOf(x).length), "layout");
    const bill = billOf(s, x, i.spots, i.served, now), old = c.best[x.film] ?? 0, first = bill.stars === 3 && old < 3; c.open = null; c.n++; c.best[x.film] = Math.max(old, bill.stars);
    happened(s, "show_done", now); if (bill.stars === 3) happened(s, "show_full", now); if (bill.served) happened(s, "snack_sold", now, bill.served);
    return { show: { ...bill, film: x.film, first, record: bill.stars > old }, reward: earn(s, { coins: bill.coins, xp: bill.xp, ...(first && { credits: CINEMA.gems }) }) };
  },
  /** One step more for the lot, the screen or the snack stand. Not while the cars are on the lot. */
  growCinema(s: State, i: { id: UpId; to: number }): Outcome {
    const u = up(i.id), n = s.cinema.up[u.id]; if (n >= i.to) return {}; const step = u.steps[n]; need(step && i.to === n + 1, "gone"); need(!s.cinema.open, "cinema_open"); need(s.level >= Math.max(CINEMA.level, step.level), "level");
    pay(s, { coins: -step.price }); s.cinema.up[u.id] = i.to; return {};
  },
  /** The reward for having had every car of a set. */
  claimSet(s: State, i: { set: string }, now: number): Outcome {
    const x = carSet(i.set), at = setState(s, x); need(at !== "claimed", "claimed"); need(at === "ready", "not_ready");
    s.sets.push(x.id); happened(s, "set_done", now); return { reward: earn(s, { coins: x.coins, xp: x.xp, credits: x.credits }) };
  },
  /** Pays the entry and drives the semifinal. The next race of the same knockout is `racePot`. */
  openPot(s: State, i: { id: string; table: string; car: string; seed: number }, now: number): Outcome {
    if (s.race?.id === i.id) return { race: s.race };
    const x = table(i.table); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= x.level, "level"); need(!s.pot.open, "pot_open"); const used = usedOn(s, now); need(used < POT.perDay, "pot_day");
    const spot = nextSpot(s, x.id, now), open: OpenPot = { ...spot, stage: 0, run: null }; pay(s, { coins: -x.entry }); s.pot = { day: spot.day, used: used + 1, open }; happened(s, "pot_entered", now); return potStart(s, open, i, now);
  },
  racePot(s: State, i: { id: string; car: string; seed: number }, now: number): Outcome { if (s.race?.id === i.id) return { race: s.race }; const o = s.pot.open; need(o, "gone"); need(!o.run, "race"); return potStart(s, o, i, now); },
  /** A race that was cut off may be run once more: the same car, rival and luck, and no new fuel. */
  resumePot(s: State, i: { id: string }, now: number): Outcome {
    const o = s.pot.open, r = o?.run; need(o && r && r.id === i.id, "gone"); need(!r.again, "claimed"); need(s.cars.some((c) => c.id === r.car), "gone"); r.again = true;
    s.race = { id: r.id, seed: r.seed, car: r.car, rival: potId(o, o.stage, r.power), practice: false, power: r.power, ...withPit(pitNow(s, now), false) }; return { race: s.race };
  },
  /** Leaves the coins to the others. */
  leavePot(s: State, _: object, _now: number): Outcome { need(s.pot.open, "gone"); if (s.race && potRace(s.race.rival)) s.race = null; s.pot.open = null; return {}; },
  finishRace(s: State, i: { id: string; inputs: RaceInputs }, now: number): Outcome {
    const r = s.race; need(r && r.id === i.id, "race"); const crew = r.practice ? [] : (r.crew ?? []), on = s.cars.find((c) => c.id === r.car)?.fit?.sponsor, out = shareOut(s, raceResult(s, r, i, now, crew), crew, !!r.free, now), v = out.verdict!;
    return r.practice || v.falseStart ? out : advertise(s, out, [on], { run: 1, win: Number(v.won), perfect: v.perfect, bite: Number(v.start === "bite"), street: Number(v.won && !!cat.streetOf(r.rival)) });
  },
  /** Every car of the team burns the fuel of a race. What they are and how strong is written down, so they are free again at once and a race that was cut off can go on. */
  startPrix(s: State, i: { id: string; cup: string; cars: string[]; seed: number }, now: number): Outcome {
    if (s.prix.open?.id === i.id) return {};
    const c = cup(i.cup); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= c.level, "level"); need(!s.prix.open, "race"); s.prix = prixNow(s.prix, now);
    const stage = s.prix.won[c.id] ?? 0, { week } = s.prix, track = trackFor(c.id, week); need(stage < PRIX.races, "claimed"); need(i.cars.length === c.cars && new Set(i.cars).size === c.cars, "team");
    const crew = pitNow(s, now), free = pitSaves(s, crew, "fuel"), team = i.cars.map((id) => raceCar(s, id, now, !!c.ev)); team.forEach((x) => drive(s, x, cat.FUEL.perRace, now, free));
    s.prix.open = { id: i.id, week, cup: c.id, stage, seed: i.seed, cars: structuredClone(team.map((x) => ({ model: x.model, paint: x.paint, ...(x.rim && { rim: x.rim }), ...(x.fit && { fit: x.fit }) }))),
      power: team.reduce((n, x) => n + worthOf(x.model, carPower(x), track), 0), foe: rivalAt(c.id, week, stage).strength, top: Math.max(...team.map((x) => cat.topAt(x.model, cat.tuned(x)))), ...withPit(crew, free) }; return {};
  },
  /** Runs the race again from the three moments the player pressed. `null` is a lap without a push. */
  finishPrix(s: State, i: { id: string; pushes: (number | null)[] }, now: number): Outcome {
    const o = s.prix.open; need(o && o.id === i.id, "race"); need(i.pushes.length === PRIX.laps && i.pushes.every((x) => x === null || (Number.isFinite(x) && x >= 0 && x <= PRIX.lapMs)), "race");
    const c = cup(o.cup), crew = o.crew ?? [], v = judgePrix(o, i.pushes, helpOf(crew, s.pit.races).start), how = { ...v, id: c.id, stage: o.stage }; s.prix = { ...prixNow(s.prix, now), open: null };
    const show = (out: Outcome) => advertise(s, out, o.cars.map((x) => x.fit?.sponsor), { run: 1, win: Number(v.won) });
    happened(s, "race_run", now); if (!v.won) return show(shareOut(s, { prix: how, reward: earn(s, { xp: cat.lossXp(c.xp) }) }, crew, !!o.free, now));
    happened(s, "race_won", now); happened(s, "prix_won", now);
    // A race that went on over the weekend still pays, but the new week starts at the first team.
    const counts = o.week === s.prix.week && o.stage === (s.prix.won[c.id] ?? 0), done = counts && o.stage === PRIX.races - 1, first = done && !s.prix.cups[c.id]; if (counts) s.prix.won[c.id] = o.stage + 1;
    if (done) { s.prix.cups[c.id] = (s.prix.cups[c.id] ?? 0) + 1; happened(s, "prix_cup", now); }
    return show(shareOut(s, { prix: { ...how, ...(done && { cup: true as const }), ...(first && { first: true as const }) }, reward: earn(s, { coins: prixPay(c, o.stage) + (done ? c.bonus : 0), xp: c.xp * (done ? 2 : 1), ...(first && { credits: c.credits }) }) }, crew, !!o.free, now));
  },
  claimMission(s: State, i: { mission: string }): Outcome {
    const m = cat.missions.find((x) => x.id === i.mission); need(m, "gone"); need(!s.claimed.includes(m.id), "claimed");
    need((s.counts[m.event] ?? 0) >= m.target, "not_ready"); s.claimed.push(m.id); advance(s, "claim");
    return { reward: earn(s, { coins: m.coins, credits: m.credits }) };
  },
  /** Pays for one step of a story and opens the next. The last step also pays the bonus. */
  claimChain(s: State, i: { chain: string; step: number }): Outcome {
    const c = cat.chain(i.chain), x = chainState(s, c); need(x.at === i.step && x.step, "claimed"); need(x.open, "level"); need(x.ready, "not_ready");
    const next = c.steps[x.at + 1]; s.chains[c.id] = { step: x.at + 1, from: next ? s.counts[next.event] ?? 0 : 0 }; advance(s, "claim");
    if (!next && c.style && !s.styles.includes(c.style)) s.styles.push(c.style);
    return { reward: earn(s, { coins: x.step.coins, credits: next ? undefined : c.credits }) };
  },
  /** Puts down a floor and a wall, and first buys whatever is new. */
  decorate(s: State, i: { room: cat.RoomLook }, now: number): Outcome {
    s.room = buyStyles(s, i.room, now); return {};
  },
  /** The same for the second floor. A floor or wall that was bought once is good for both. */
  decorateLoft(s: State, i: { room: cat.RoomLook }, now: number): Outcome { need(s.loft.size, "gone"); s.loft.room = buyStyles(s, i.room, now); return {}; },
  /** Builds the second floor, or makes it bigger. */
  buildLoft(s: State, i: { to: number }): Outcome {
    if (s.loft.size >= i.to) return {};
    const next = lofts[s.loft.size]; need(next && i.to === s.loft.size + 1, "max"); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= next.level, "level");
    pay(s, { coins: -next.price }); if (!s.loft.size) s.loft.room = { ...s.room }; s.loft.size++; return {};
  },
  /** Puts a car or a thing on a place upstairs, wherever it was. What stood there goes to storage. Null only clears the place. */
  showUp(s: State, i: { spot: string; id: string | null }): Outcome {
    const spot = spotOf(s, i.spot); need(spot, "gone"); if (i.id === null) { delete s.loft.spots[spot.id]; return {}; }
    if (s.loft.spots[spot.id]?.id === i.id) return {};
    const on = spot.kind === "car" ? s.cars.find((c) => c.id === i.id) : s.items.find((x) => x.id === i.id); need(on && (!("item" in on) || forLoft(on.item)), "gone"); need(!tripOf(s, on.id), "busy");
    const from = upstairs(s, on.id), old = from && s.loft.spots[from.id]; if (from) delete s.loft.spots[from.id];
    on.place = null; s.loft.spots[spot.id] = { id: on.id, turn: old?.turn ?? (spot.id[0] === "y" ? 90 : 0) }; return {};
  },
  turnUp(s: State, i: { spot: string; turn: Place["turn"] }): Outcome { const x = s.loft.spots[i.spot]; need(x, "gone"); need([0, 90, 180, 270].includes(i.turn), "layout"); x.turn = i.turn; return {}; },
  /** Sends one of your cars out. The engine it has right now sets the time. */
  startDelivery(s: State, i: { id: string; delivery: string; car: string }, now: number): Outcome {
    if (s.trips.some((x) => x.id === i.id)) return {};
    const d = cat.delivery(i.delivery), c = freeCar(s, i.car, now); need(cat.deliveries.includes(d), "gone");
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(c.place, "layout"); need(s.level >= d.level, "level"); drive(s, c, d.fuel, now);
    s.trips.push({ id: i.id, delivery: d.id, car: c.id, startedAt: now, endsAt: now + cat.deliveryMs(d, cat.tuned(c)), coins: seasonPay(now, "delivery", d.id, d.coins), xp: d.xp }); return {};
  },
  /** Takes passengers on a long trip. The fares are fixed by the car as it leaves. */
  startTour(s: State, i: { id: string; tour: string; car: string; guests: string[] }, now: number): Outcome {
    if (s.trips.some((x) => x.id === i.id)) return {};
    const d = cat.tour(i.tour), c = freeCar(s, i.car, now), list = [...new Set(i.guests)].map(guest), here = waitingGuests(s, now);
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(c.place, "layout"); need(s.level >= d.level, "level"); need(list.length > 0 && list.length <= cat.seatsIn(c.model), "seats"); need(list.every((g) => here.includes(g)), "gone");
    drive(s, c, d.fuel, now); pay(s, { coins: -d.cost }); const day = dayOf(now), ids = list.map((g) => g.id); s.rode = { day, ids: [...(s.rode.day === day ? s.rode.ids : []), ...ids] };
    s.trips.push({ id: i.id, delivery: d.id, car: c.id, startedAt: now, endsAt: now + cat.deliveryMs(d, cat.tuned(c)), coins: list.reduce((sum, g) => sum + seasonPay(now, "tour", d.id, fareOf(d, g, c)), 0), xp: d.xp, ride: ids }); return {};
  },
  /** Hands a car to somebody at the counter. `coins` is what the player saw, so a car that got dirty meanwhile does not go for another price. */
  rentOut(s: State, i: { id: string; ask: string; car: string; coins: number }, now: number): Outcome {
    if (s.trips.some((x) => x.id === i.id)) return {};
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= RENT.level, "level"); const tick = boardAt(now), ask = asksAt(tick).find((x) => x.key === i.ask); need(ask, "ended"); need(!s.rent.done.includes(ask.key), "claimed"); need(rentals(s).length < rentSlots(s.level), "max");
    const c = freeCar(s, i.car, now), q = quote(s, ask, c); need(q.coins === i.coins, "price"); drive(s, c, ask.term.fuel, now);
    s.rent.done = [...s.rent.done.filter((k) => k.startsWith(`${tick}:`)), ask.key]; s.trips.push({ id: i.id, delivery: cat.rental.id, car: c.id, startedAt: now, endsAt: now + ask.term.hours * 3_600_000, coins: q.coins, xp: q.xp, rent: { who: ask.who, wish: ask.wish.id, stars: q.stars } }); return {};
  },
  collectDelivery(s: State, i: { trip: string }, now: number): Outcome {
    if (s.lastCollected.includes(i.trip)) return {};
    const x = s.trips.find((y) => y.id === i.trip); need(x, "gone"); need(now >= x.endsAt, "not_ready");
    s.trips = s.trips.filter((y) => y !== x); s.lastCollected = [x.id, ...s.lastCollected].slice(0, 20);
    if (x.rent) {
      const before = fameOf(s.rent.stars); s.rent.stars += x.rent.stars; s.rent.n++; const now2 = fameOf(s.rent.stars);
      const reward = earn(s, { coins: x.coins, xp: x.xp }); happened(s, "car_rented", now); return { reward, rent: { id: x.id, ...x.rent, ...(now2 > before && { fame: now2 }) } };
    }
    if (x.convoy) {
      const v = x.convoy, fresh = !s.touring.book.includes(v.town), stamp = !wasAt(s, stampSpot(`town:${v.town}`)); s.touring.n++; if (fresh) s.touring.book.push(v.town); const reward = earn(s, { coins: x.coins, xp: x.xp, ...(v.credits && { credits: v.credits }) }); happened(s, "touring_done", now); arrive(s, `town:${v.town}`);
      for (const id of v.friends) s.kopdar.friends[id] = (s.kopdar.friends[id] ?? 0) + 1; return { reward, convoy: { ...v, stamp } };
    }
    const reward = earn(s, { coins: x.coins, xp: x.xp }); happened(s, x.ride ? "tour_done" : "delivery_done", now); { const c = s.cars.find((y) => y.id === x.car); if (c) ins.outing(s, c, now); } if (x.ride) arrive(s, `trip:${x.delivery}`); return { reward };
  },
  /** One of today's missions, or an extra for finishing several of them. */
  claimToday(s: State, i: { mission: string }, now: number): Outcome {
    rollDay(s, now); const d = dailyMissions(s, now), goal = d.goals.find((g) => g.id === i.mission), one = d.list.find((x) => x.m.id === i.mission), x = goal ?? one; need(!s.today.claimed.includes(i.mission), "claimed"); need(x, "gone"); need(x.done, "not_ready");
    s.today.claimed.push(i.mission); if (one) { happened(s, "daily_done", now); advance(s, "claim"); } return { reward: earn(s, x.pay) };
  },
  /** Everything of today that is finished, in one go. */
  claimAllToday(s: State, _: object, now: number): Outcome {
    rollDay(s, now); const d = dailyMissions(s, now), ready = (x: { done: boolean; claimed: boolean }) => x.done && !x.claimed, list = d.list.filter(ready), goals = d.goals.filter(ready); need(list.length + goals.length, "claimed");
    s.today.claimed.push(...list.map((x) => x.m.id), ...goals.map((g) => g.id)); if (list.length) { happened(s, "daily_done", now, list.length); advance(s, "claim"); } return { reward: earn(s, paySum([...list, ...goals].map((x) => x.pay))) };
  },
  claimAllWeek(s: State, i: { week: number }, now: number): Outcome {
    s.quest = questNow(s, now); need(s.quest.week === i.week, "ended"); const list = weekly(s, now).wait; need(list.length, "claimed");
    s.quest.claimed.push(...list.map((x) => x.id)); return { reward: earn(s, paySum(list.map((x) => x.pay))) };
  },
  /** The same for the week. `week` is the one the player saw. */
  claimWeek(s: State, i: { week: number; mission: string }, now: number): Outcome {
    s.quest = questNow(s, now); need(s.quest.week === i.week, "ended"); need(!s.quest.claimed.includes(i.mission), "claimed"); const x = weekly(s, now).wait.find((q) => q.id === i.mission); need(x, "not_ready");
    s.quest.claimed.push(i.mission); return { reward: earn(s, x.pay) };
  },
  /** What was finished in an earlier week and never collected. */
  claimWeekLeft(s: State, _: object, now: number): Outcome { s.quest = questNow(s, now); const { coins, credits } = s.quest.left; need(coins || credits, "claimed"); s.quest.left = { coins: 0, credits: 0 }; return { reward: earn(s, { coins, ...(credits && { credits }) }) }; },
  /** `day` is what the player saw, so nobody enters tomorrow's show by surprise around midnight. */
  enterShow(s: State, i: { day: string; car: string }, now: number): Outcome {
    if (s.show.day === i.day) return {};
    need(i.day === dayOf(now), "ended"); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= cat.SHOW.level, "level");
    const c = freeCar(s, i.car, now), car: Seen = structuredClone({ model: c.model, paint: c.paint, ...(c.rim && { rim: c.rim }), ...(c.fit && { fit: c.fit }) }), show = showOn(i.day, s.level);
    const place = placeIn(total(judgeCar(car, show.theme, show.color.hex)), show.rivals.map((r) => total(r.points)));
    s.show = { day: i.day, level: s.level, place, car }; happened(s, "show_joined", now); if (place === 1) happened(s, "show_won", now);
    return { reward: earn(s, { coins: cat.SHOW.prizes[place - 1], xp: cat.SHOW.xp[place - 1] }) };
  },
  /** Not today. The coffee shop stays open for whoever changes their mind. */
  refuseMeet(s: State, i: { n: number }): Outcome { s.kopdar.said = Math.max(s.kopdar.said, i.n); return {}; },
  /** `n` is the day the player saw. The car is back at once, but it used fuel, and the people there remember how it looked. */
  joinMeet(s: State, i: { n: number; car: string }, now: number): Outcome {
    if (s.kopdar.entry?.n === i.n) return {};
    const x = meetNow(now); need(x && x.n === i.n, "ended"); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= KOPDAR.level, "level");
    const c = freeCar(s, i.car, now); drive(s, c, KOPDAR.fuel[x.kind], now);
    const car: Seen = structuredClone({ model: c.model, paint: c.paint, ...(c.rim && { rim: c.rim }), ...(c.fit && { fit: c.fit }) }), fame = arrival(x, car).total;
    s.kopdar.said = Math.max(s.kopdar.said, i.n); s.kopdar.entry = { n: i.n, car, talked: [] }; gainFame(s, fame, now); happened(s, "meet_joined", now); return { reward: earn(s, { xp: KOPDAR.xp.join }) };
  },
  /** One talk with everybody, about one thing. */
  talk(s: State, i: { who: string; topic: Topic }, now: number): Outcome {
    const x = meetNow(now), e = entryAt(s, x); need(x && e, "meet"); const g = guestsAt(x).find((y) => y.m.id === i.who); need(g && g.choices.includes(i.topic), "gone");
    if (e.talked.includes(i.who)) return {};
    const good = i.topic === g.topic, had = s.kopdar.friends[i.who] ?? 0, is = had + (good ? 2 : 1), all = e.talked.push(i.who) === KOPDAR.people, fame = (good ? KOPDAR.fame.good : KOPDAR.fame.other) + (all ? KOPDAR.fame.all : 0);
    s.kopdar.friends[i.who] = is; gainFame(s, fame, now);
    if (!had) { happened(s, "friend_made", now); const known = contacts(s).length; if ((MAIL.circles as readonly number[]).includes(known)) post(s.mail, [circleLetter(known, now)]); }
    return { talk: { good, fame, fresh: !had, ...(bondOf(is) > bondOf(had) && { bond: bondOf(is) }), ...(all && { all: true as const }) }, reward: earn(s, { xp: KOPDAR.xp.talk, ...(all && { coins: KOPDAR.all }) }) };
  },
  readLetter(s: State, i: { id: string }): Outcome { const l = s.mail.list.find((x) => x.id === i.id); need(l, "gone"); l.read = true; return {}; },
  /** Takes what is in one letter, or in all of them. */
  takeMail(s: State, i: { id?: string }): Outcome {
    const list = s.mail.list.filter((l) => i.id === undefined || l.id === i.id); need(i.id === undefined || list.length, "gone"); const full = list.filter(holds); if (!full.length) return {};
    const sum = { coins: 0, credits: 0, fuel: 0 }; for (const l of full) { l.taken = l.read = true; sum.coins += l.gift!.coins ?? 0; sum.credits += l.gift!.credits ?? 0; sum.fuel += l.gift!.fuel ?? 0; }
    s.can += sum.fuel; return { reward: earn(s, { ...(sum.coins && { coins: sum.coins }), ...(sum.credits && { credits: sum.credits }) }) };
  },
  /** Throws away one letter, or everything that was read. What still holds a gift stays. */
  dropMail(s: State, i: { id?: string }): Outcome { s.mail.list = s.mail.list.filter((l) => holds(l) || (i.id === undefined ? !l.read : l.id !== i.id)); return {}; },
  /** No thanks. The hall stays open for whoever changes their mind. */
  refuseExpo(s: State, i: { n: number }): Outcome { s.expo.said = Math.max(s.expo.said, i.n); return {}; },
  /** Puts a car in the hall, or a better version of it. The hall keeps it as it looks now, and the car itself stays free to use. */
  enterExpo(s: State, i: { n: number; car: string }, now: number): Outcome {
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= EXPO.level, "level"); const e = expoNow(now), old = s.expo.entry; need(e?.n === i.n, "ended"); need(!old || old.n === i.n, "not_ready");
    const c = freeCar(s, i.car, now), car: Seen = structuredClone({ model: c.model, paint: c.paint, ...(c.rim && { rim: c.rim }), ...(c.fit && { fit: c.fit }) });
    s.expo = { said: Math.max(s.expo.said, i.n), entry: { n: i.n, level: old?.level ?? s.level, car } }; arrive(s, "city:expo"); return {};
  },
  /** After the last day. The place follows from the cars as they stood then. */
  claimExpo(s: State, i: { n: number }, now: number): Outcome {
    const entry = s.expo.entry; need(entry?.n === i.n, "claimed"); const e = expoOf(i.n); need(now >= e.end, "not_ready"); const place = expoPlace(entry, e.days - 1);
    s.expo = { said: Math.max(s.expo.said, i.n), entry: null }; return { reward: earn(s, { credits: EXPO.prizes[place - 1], xp: EXPO.xp[place - 1] }) };
  },
  claimGoal(s: State, i: { week: number; at: number }, now: number): Outcome {
    s.league = leagueNow(s, now); const g = GOALS.find((x) => x.at === i.at); need(g, "gone"); need(i.week === s.league.week, "ended"); need(!s.league.claimed.includes(g.at), "claimed"); need(s.league.points >= g.at, "not_ready");
    s.league.claimed.push(g.at); return { reward: earn(s, { coins: g.coins, credits: g.credits }) };
  },
  claimLeague(s: State, i: { week: number }, now: number): Outcome {
    s.league = leagueNow(s, now); const p = s.league.prizes.find((x) => x.week === i.week); need(p, "claimed");
    s.league.prizes = s.league.prizes.filter((x) => x !== p); return { reward: earn(s, prizeFor(p.place)) };
  },
  /** The gift for coming back today, from the board of the week and now and then from the board of the month. */
  claimDaily(s: State, _: object, now: number): Outcome {
    const today = dayOf(now); need(s.daily.day !== today, "claimed"); const n = s.daily.days + 1, gifts = [["week", dayGift(n)], ["month", monthGift(n)]] as const, cars: NonNullable<Outcome["cars"]> = []; s.daily = { day: today, days: n };
    for (const [board, g] of gifts) if (g?.car) { const m = giftCar(s.cars, board, n), place = freeSpot(s, cat.CAR_SIZE), id = `gift-${board}-${n}`; s.cars.push({ id, model: m.id, paint: m.paint, place }); cars.push({ id, model: m.id, stored: !place }); }
    const sum = (k: "coins" | "credits") => gifts.reduce((a, [, g]) => a + (g?.[k] ?? 0), 0), coins = sum("coins"), credits = sum("credits");
    return { ...(cars.length && { cars }), ...((coins || credits) && { reward: earn(s, { ...(coins && { coins }), ...(credits && { credits }) }) }) };
  },
  /** Puts on a whole look, and first buys whatever in it is new. All or nothing. */
  dress(s: State, i: { look: cat.Look }, now: number): Outcome {
    need(cat.validLook(i.look), "gone"); const fresh = notOwned(s, i.look);
    need(fresh.every((c) => s.level >= c.level), "level"); pay(s, { coins: -fresh.reduce((sum, c) => sum + c.price, 0) });
    s.wardrobe.push(...fresh.map((c) => c.id)); happened(s, "clothes_bought", now, fresh.length);
    const { skin, hairColor, face, hair, beard, top, bottom, shoes, hat, glasses } = i.look; s.avatar = { skin, hairColor, face, hair, beard, top, bottom, shoes, hat, glasses };
    advance(s, "avatar_saved"); return {};
  },
  /** Photo, title and main car cost nothing. A frame is bought the first time. `with` is the price on the button, so nobody pays by surprise. */
  setProfile(s: State, i: { photo?: string; title?: string; car?: string }): Outcome {
    if (i.photo !== undefined) { need(readPhoto(s, i.photo), "gone"); s.profile.photo = i.photo; }
    if (i.title !== undefined) { if (i.title) need(hasTitle(s, title(i.title)), "not_ready"); s.profile.title = i.title; }
    if (i.car !== undefined) { need(s.cars.some((c) => c.id === i.car), "gone"); s.profile.car = i.car; }
    return {};
  },
  wearFrame(s: State, i: { frame: string }): Outcome {
    const f = frame(i.frame);
    if (!hasFrame(s, f)) { need(s.level >= f.level && vipLevel(s.vip.spent) >= (f.vip ?? 0), "level"); pay(s, { ...(f.coins && { coins: -f.coins }), ...(f.credits && { credits: -f.credits }) }); s.profile.frames.push(f.id); }
    s.profile.frame = f.id; return {};
  },
  /** The picture itself is already in the browser, see pictures.ts. */
  ownPhoto(s: State, i: { picture: string }): Outcome { need(isPictureId(i.picture), "gone"); s.profile.face = i.picture; s.profile.photo = "own"; return {}; },
  /** `cost` is what the button said. */
  rename(s: State, i: { name: string; cost: number }): Outcome {
    const name = i.name.trim(); need(/^[\p{L}\p{N}_]{3,20}$/u.test(name), "name"); if (name === s.name) return {};
    const cost = renameCost(s); need(i.cost === cost, "price"); pay(s, { credits: -cost }); s.name = name; s.profile.renamed++; return {};
  },
  /** The new titles were seen, so their dot goes away. */
  seeTitles(s: State, _: object): Outcome { s.profile.seen.push(...newTitles(s).map((x) => x.id)); return {}; },
  /** The gift of today, or the one-time gift of a level. */
  vipGift(s: State, i: { level?: number }, now: number): Outcome {
    const day = dayOf(now), { daily, levels } = vipGifts(s.vip, day);
    if (i.level === undefined) { if (!daily) return {}; s.vip.day = day; return { reward: earn(s, daily) }; }
    const v = levels.find((x) => x.level === i.level); if (!v) return {}; s.vip.taken.push(v.level); return { reward: earn(s, v.gift) };
  },
  /** The picture itself never leaves the browser, see album-shelf.ts. This counts it and finds its places in the album. */
  snap(s: State, i: { id: string; shot: Shot }, now: number): Outcome {
    if (s.album.last === i.id) return {}; need(isPictureId(i.id) && canShoot(s, i.shot), "gone");
    s.album.last = i.id; happened(s, "photo_taken", now); if (i.shot.kind === "car") happened(s, "car_photo", now); return { pages: paste(s, i.id, i.shot, now) };
  },
  /** Opens the next row of plots in the business town. */
  openPlots(s: State, i: { to: number }): Outcome {
    if (s.business.rows >= i.to) return {};
    const next = biz.rows[s.business.rows]; need(next && i.to === s.business.rows + 1, "max"); need(s.level >= next.level, "level"); pay(s, { coins: -next.price }); s.business.rows++; return {};
  },
  /** Builds on an empty plot, one of each kind. */
  buildBiz(s: State, i: { plot: string; id: biz.BizId }, now: number): Outcome {
    const p = biz.plotOf(i.plot), k = biz.kindOf(i.id), there = s.business.plots[i.plot]; need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(p && p.row < s.business.rows, "gone"); if (there?.id === i.id) return {};
    need(!there && !biz.at(s, i.id), "busy"); need(s.level >= k.level, "level"); pay(s, { coins: -k.price });
    const endsAt = now + biz.stepTime(k, 1); s.business.plots[i.plot] = { id: k.id, at: endsAt, level: 0, work: { to: 1, endsAt } }; happened(s, "biz_built", now); return {};
  },
  /** The next level. What is full is paid first, and what is half full stays half full until the builders are gone. */
  growBiz(s: State, i: { plot: string; to: number }, now: number): Outcome {
    const b = s.business.plots[i.plot]; need(b, "gone"); biz.settleBiz(s, now); if (b.level >= i.to || b.work?.to === i.to) return {}; need(!b.work, "busy");
    const k = biz.kindOf(b.id); need(i.to === b.level + 1 && i.to <= biz.BIZ.max, "max"); need(s.level >= biz.stepLevel(k, i.to), "level");
    const out = biz.fullOnes(s, now).includes(i.plot) ? gather(s, [i.plot], now) : {}, ms = biz.stepTime(k, i.to);
    pay(s, { coins: -biz.stepPrice(k, i.to) }); b.at = Math.min(b.at, now) + ms; b.work = { to: i.to, endsAt: now + ms }; happened(s, "biz_grown", now); return out;
  },
  /** Carries a business to another plot. If one stands there, they trade places. */
  moveBiz(s: State, i: { from: string; to: string }): Outcome {
    const p = biz.plotOf(i.to), all = s.business.plots, b = all[i.from]; need(b, "gone"); need(p && p.row < s.business.rows, "gone"); if (i.from === i.to) return {};
    const other = all[i.to]; all[i.to] = b; if (other) all[i.from] = other; else delete all[i.from]; return {};
  },
  /** Takes the coins out of every business that is full. */
  collectBiz(s: State, _: object, now: number): Outcome { const list = biz.fullOnes(s, now); return list.length ? gather(s, list, now) : {}; },
  /** The gift for a new rank of the town, once. */
  claimRank(s: State, i: { at: number }, now: number): Outcome {
    const r = biz.ranks.find((x) => x.at === i.at && x.at); need(r, "gone"); if (s.business.done.includes(r.at)) return {}; biz.settleBiz(s, now); need(biz.stars(s, now) >= r.at, "not_ready");
    s.business.done.push(r.at); return { reward: earn(s, { coins: r.coins, credits: r.credits }) };
  },
  /** Drives the special guest who is waiting. `n` is the one the player saw. */
  driveCeleb(s: State, i: { n: number; car: string }, now: number): Outcome {
    if (s.celeb.n > i.n) return {}; biz.settleBiz(s, now); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); const v = celebNow(s, now); need(v?.n === i.n, "ended");
    const c = freeCar(s, i.car, now), stars = starsOf(v, c); need(stars, "wish"); drive(s, c, CELEB.fuel, now);
    const id = v.who.id, old = s.celeb.book[id], hearts = (old?.hearts ?? 0) + stars, gifts = bondGift(old?.hearts ?? 0, hearts), pay = celebPay(v, stars, s.level), credits = (pay.credits ?? 0) + gifts.reduce((n, b) => n + b.credits, 0);
    s.celeb.book[id] = { hearts, rides: (old?.rides ?? 0) + 1, ...(old && old.best > stars ? { best: old.best, at: old.at, car: old.car } : { best: stars, at: now, car: { model: c.model, paint: c.paint, ...(c.rim && { rim: c.rim }), ...(c.fit && { fit: { ...c.fit } }) } }) };
    const reward = earn(s, { coins: pay.coins + gifts.reduce((n, b) => n + b.coins, 0), xp: pay.xp, ...(credits && { credits }) }), day = dayOf(now), done = (s.celeb.day === day ? s.celeb.done : 0) + 1;
    s.celeb = { ...s.celeb, n: i.n + 1, at: nextVisit(done, now), level: s.level, day, done }; happened(s, "celeb_ride", now); if (stars === 3) happened(s, "celeb_perfect", now); return { reward, ride: { who: id, stars, hearts, bonds: gifts.map((b) => b.at) } };
  },
  /** Not this time. Somebody else comes a little later, and it costs nothing. */
  waveCeleb(s: State, i: { n: number }, now: number): Outcome { if (celebNow(s, now)?.n !== i.n) return {}; s.celeb = { ...s.celeb, n: i.n + 1, at: now + CELEB.away, level: s.level }; return {}; },
  /** An engine is whole and runs. What the player picked and pressed is judged here. */
  finishBuild(s: State, i: { n: number; picks: string[]; hits: number[] }, now: number): Outcome {
    if (s.bench.n > i.n) return {}; need(s.tutorial >= TUTORIAL_DONE, "tutorial"); const job = benchNow(s, now); need(job?.n === i.n, "ended"); const x = judgeBuild(job, i); need(x, "race");
    const day = dayOf(now), b = s.bench, done = (b.day === day ? b.done : 0) + 1, old = benchRank(b.stars), rank = benchRank(b.stars + x.stars), gift = rank > old ? benchRanks[rank] : null, first = x.stars === 3 && b.best[x.kind] !== 3, p = benchPay(s, x.kind, x.stars), credits = (gift?.credits ?? 0) + (first ? BENCH.first.credits : 0);
    const reward = earn(s, { coins: p.coins + (gift?.coins ?? 0) + (first ? BENCH.first.coins : 0), xp: p.xp, ...(credits && { credits }) });
    s.bench = { ...b, n: i.n + 1, day, done, at: done >= BENCH.perDay ? (Math.floor(now / 86_400_000) + 1) * 86_400_000 : now + BENCH.next, stars: b.stars + x.stars, jobs: b.jobs + 1, best: { ...b.best, [x.kind]: Math.max(b.best[x.kind] ?? 0, x.stars) } };
    happened(s, "engine_built", now); if (x.stars === 3) happened(s, "engine_perfect", now); return { reward, bench: { ...x, ...(first && { first }), ...(gift && { rank }) } };
  },
  /** Somebody else may build it. The next one comes soon, and it costs nothing. */
  skipBuild(s: State, i: { n: number }, now: number): Outcome { if (benchNow(s, now)?.n !== i.n) return {}; s.bench = { ...s.bench, n: i.n + 1, at: now + BENCH.away }; return {}; },
  /** The first tow truck, or the next better one. */
  buyTow(s: State, i: { to: number }): Outcome { if (s.tow.truck >= i.to) return {}; const x = trucks[s.tow.truck]; need(x && i.to === s.tow.truck + 1, "gone"); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= x.level, "level"); pay(s, { coins: -x.price }); s.tow.truck++; return {}; },
  /** Brings the car home. The ways and the presses are what the player did; what they are worth is found here. */
  finishTow(s: State, i: { n: number; out: number[]; home: number[]; hits: number[] }, now: number): Outcome {
    if (s.tow.n > i.n) return {}; const call = callNow(s, now); need(call?.n === i.n, "ended"); const x = judgeTow(call, s.tow.truck, i); need(x, "race");
    const day = dayOf(now), done = (s.tow.day === day ? s.tow.done : 0) + 1, old = towRank(s.tow.stars), rank = towRank(s.tow.stars + x.stars), gift = rank > old ? towRanks[rank] : null, p = towPay(s, x.stars);
    const reward = earn(s, { coins: p.coins + (gift?.coins ?? 0), xp: p.xp, ...(gift && { credits: gift.credits }) });
    s.tow = { ...s.tow, n: i.n + 1, day, done, at: done >= TOW.perDay ? (Math.floor(now / 86_400_000) + 1) * 86_400_000 : now + towWait(s.tow.seed, now), stars: s.tow.stars + x.stars, jobs: s.tow.jobs + 1 };
    happened(s, "tow_done", now); if (x.stars === 3) happened(s, "tow_perfect", now); return { reward, tow: { ...x, ...(gift && { rank }) } };
  },
  /** Somebody else can help them. The next call comes soon, and it costs nothing. */
  skipTow(s: State, i: { n: number }, now: number): Outcome { if (callNow(s, now)?.n !== i.n) return {}; s.tow = { ...s.tow, n: i.n + 1, at: now + TOW.away }; return {}; },
  /** A neighbor leaves a car with you. With `memory` the picture closes after a while. */
  openDream(s: State, i: { id: string; memory: boolean }, now: number): Outcome {
    if (s.dream.open?.id === i.id) return {}; need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(!s.dream.open, "dream_open"); const d = dream(i.id); need(canDream(s, d), "level"); need(doneOn(s, dayOf(now)) < DREAM.perDay, "dream_day");
    s.dream.open = { id: d.id, memory: i.memory === true, dress: startLook(d, s.dream.seed, s.dream.wall[d.id]?.n ?? 0), hints: [], asked: 0, peeks: 0, until: i.memory === true ? now + DREAM.first : 0 }; return {};
  },
  /** Another color or part on that car. The parts are the neighbor's, so it is free. */
  dressDream(s: State, i: { id: string; key: DreamKey; to: string }): Outcome { const w = s.dream.open; need(w?.id === i.id, "ended"); need(choices(i.key).some((c) => c.id === i.to), "gone"); w.dress[i.key] = i.to; return {}; },
  /** One more look at the picture in the memory game. */
  peekDream(s: State, i: { id: string }, now: number): Outcome { const w = s.dream.open; need(w?.id === i.id, "ended"); if (!w.memory || now < w.until) return {}; need(w.peeks < DREAM.peeks, "max"); w.peeks++; w.until = now + DREAM.peek; return {}; },
  /** Points at a part that is wrong. That costs the third star, also when everything was right already. */
  hintDream(s: State, i: { id: string }): Outcome { const w = s.dream.open; need(w?.id === i.id, "ended"); const wrong = wrongIn(dream(w.id), w.dress), hint = wrong.find((k) => !w.hints.includes(k)) ?? wrong[0] ?? null; w.asked++; if (hint && !w.hints.includes(hint)) w.hints.push(hint); return { hint }; },
  /** The neighbor compares the car with the picture. With too many mistakes you simply go on. */
  showDream(s: State, i: { id: string }, now: number): Outcome {
    const w = s.dream.open; if (!w && s.dream.wall[i.id]) return {}; need(w?.id === i.id, "ended"); const d = dream(w.id), wrong = wrongIn(d, w.dress), stars = dreamStars(wrong.length, w.asked), old: Framed | undefined = s.dream.wall[d.id], say = { id: d.id, stars, dress: { ...w.dress }, wrong, memory: w.memory, again: !!old, full: false };
    if (!stars) return { dream: say };
    s.dream.wall[d.id] = { stars: Math.max(stars, old?.stars ?? 0), n: (old?.n ?? 0) + 1, at: now }; const full = !old && dreamsOf(d.who).every((x) => s.dream.wall[x.id]), pay = dreamPay(s.level, stars, w.memory, !!old), day = dayOf(now);
    s.dream = { ...s.dream, open: null, done: doneOn(s, day) + 1, day }; const reward = earn(s, { coins: pay.coins + (full ? DREAM.full.coins : 0), xp: pay.xp, ...(full ? { credits: DREAM.full.credits } : {}) });
    happened(s, "dream_done", now); if (stars === 3) happened(s, "dream_perfect", now); if (w.memory) happened(s, "dream_memory", now); return { reward, dream: { ...say, full } };
  },
  /** A sticker from a souvenir shop. The last one of a shop brings a gift. */
  buySticker(s: State, i: { id: string; coins?: number; credits?: number }, now: number): Outcome {
    if (owns(s, i.id)) return {}; const x = sticker(i.id); need(x.shop !== FAIR_SHOP, "gone"); const lock = lockOn(s, x), price = priceOf(x, now); need(lock !== "level", "level"); need(!lock, "sticker_others");
    // The price of the day can change while the window is open.
    need((price.coins ?? 0) === (i.coins ?? 0) && (price.credits ?? 0) === (i.credits ?? 0), "price"); pay(s, { ...(price.coins && { coins: -price.coins }), ...(price.credits && { credits: -price.credits }) });
    s.stickers.own.push(x.id); happened(s, "sticker_bought", now); const from = shopOf(x.shop), full = gotFrom(s, from) === from.stickers.length; if (!full) return { sticker: { id: x.id, full } };
    happened(s, "sticker_shop", now); return { sticker: { id: x.id, full }, reward: earn(s, STICK.full) };
  },
  /** Everything on the garage door or the toolbox, from the bottom to the top. */
  stickBoard(s: State, i: { board: Board; list: Stuck[] }, now: number): Outcome {
    need(boards.includes(i.board) && boardOk(i.list) && i.list.every((p) => owns(s, p.id)), "layout"); const more = i.list.length - s.stickers[i.board].length; s.stickers[i.board] = cleanBoard(i.list); if (more > 0) happened(s, "sticker_stuck", now, more); return {};
  },
  /** The neighbor takes the car home as it is. It costs nothing, and the dream comes back later. */
  leaveDream(s: State, _: object): Outcome { s.dream.open = null; return {}; },
  /** You went to a place in town. The exhibition counts when a car is entered, not by looking in. */
  visit(s: State, i: { place: string }): Outcome {
    const id = cityStamp(i.place); need(id && id !== "city:expo", "gone"); need(s.level >= stampSpot(id).level, "level"); arrive(s, id); return {};
  },
  /** Presses stamps into the passport, one or all that wait. Every stamp pays once. */
  stamp(s: State, i: { places: string[] }, now: number): Outcome {
    const list = [...new Set(i.places)].map(stampSpot).filter((p) => !s.passport.stamps[p.id]); if (!list.length) return {}; need(list.every((p) => wasAt(s, p)), "not_ready");
    let coins = 0, xp = 0; for (const p of list) { const { each } = stampPage(p.page); s.passport.stamps[p.id] = now; coins += each.coins; xp += each.xp; happened(s, "stamp_made", now); }
    return { reward: earn(s, { coins, xp }) };
  },
  /** The reward of a page with all its stamps, once. */
  claimStamps(s: State, i: { page: string }, now: number): Outcome {
    const p = stampPage(i.page), at = bookPage(s, p); if (at === "claimed") return {}; need(at === "ready", "not_ready");
    s.passport.done.push(p.id); happened(s, "passport_page", now); return { reward: earn(s, { coins: p.coins, xp: p.xp, credits: p.credits }) };
  },
  /** The reward of a full page, once. */
  claimPage(s: State, i: { page: string }, now: number): Outcome {
    const p = albumPage(i.page), at = pageState(s, p); if (at === "claimed") return {}; need(at === "ready", "not_ready");
    s.album.done.push(p.id); happened(s, "album_page", now); return { reward: earn(s, { coins: p.coins, xp: p.xp, credits: p.credits }) };
  },
  /** One gem for coins. `have` is what the player saw, so a repeated click does nothing. */
  swapGems(s: State, i: { have: number }): Outcome {
    if (s.credits !== i.have) return {};
    move(s, { credits: -1 }); money(s.stats, { credits: -1 }); return { reward: earn(s, { coins: cat.GEMS.coins }) };
  },
  /** `free` is what the player saw on the button, so nobody pays by surprise around midnight. */
  openChest(s: State, i: { id: string; seed: number }, now: number): Outcome {
    if (s.chest.last === i.id) return {};
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(chestWait(s, now) === 0, "not_ready"); s.chest = { at: now, last: i.id }; happened(s, "chest_opened", now);
    const b = drawBonus(i.seed), coins = cat.chestCoins(s.level); s.can += b.fuel ?? 0;
    return { chest: { bonus: b.id }, reward: earn(s, { coins: coins * (1 + (b.times ?? 0)), credits: b.credits, xp: cat.CHEST.xp }) };
  },
  openBox(s: State, i: { id: string; seed: number; free: boolean }, now: number): Outcome {
    if (s.box.last === i.id) return {};
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); const free = boxFree(s, now); need(free || !i.free, "claimed");
    if (free) s.box.day = dayOf(now); else pay(s, { credits: -cat.BOX.credits });
    s.box.last = i.id; happened(s, "box_opened", now);
    const prize = draw(i.seed), p = cat.prizes.find((x) => x.id === prize.id)!;
    if (prize.item) {
      if (s.items.some((x) => x.item === prize.item)) return { prize: { ...prize, again: true }, reward: earn(s, { coins: cat.BOX.again }) };
      give(s, i.id, prize.item); return { prize };
    }
    if (p.fuel) { s.can += p.fuel; return { prize }; }
    return { prize, reward: earn(s, { coins: p.coins, credits: p.credits }) };
  },
  /** Pays for a spin of the Mystery Box. The car is drawn right here and waits until it is claimed or traded for another spin. */
  spin(s: State, i: { id: string; box: SpinBoxId; seed: number }): Outcome {
    if (s.spin.last === i.id) return {};
    const b = spinBox(i.box); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(!s.spin.open, "spin"); need(s.level >= b.level, "level"); pay(s, { [b.currency]: -b.price });
    s.spin = { last: i.id, open: { id: i.id, box: b.id, model: spinCar(b.id, i.seed), turns: 0 } }; return {};
  },
  /** Gives the car back for another spin. `turn` is the spin the player looked at, so a repeated click pays once. */
  spinAgain(s: State, i: { id: string; turn: number; seed: number }): Outcome {
    const o = s.spin.open; need(o?.id === i.id, "gone"); if (o.turns !== i.turn) return {};
    pay(s, { credits: -spinBox(o.box).again }); s.spin.open = { ...o, model: spinCar(o.box, i.seed), turns: o.turns + 1 }; return {};
  },
  claimSpin(s: State, i: { id: string }): Outcome {
    const o = s.spin.open; if (s.cars.some((c) => c.id === i.id)) return {}; need(o?.id === i.id, "gone");
    const m = cat.carModel(o.model), place = freeSpot(s, cat.CAR_SIZE); s.cars.push({ id: o.id, model: m.id, paint: m.paint, place }); s.spin.open = null; return { stored: !place };
  },
  /** One pull of the gacha, for coins or for gems. The car is drawn and given right here, so closing the game during the show loses nothing. */
  gacha(s: State, i: { id: string; pay: Pay; seed: number }): Outcome {
    if (s.gacha.last === i.id) return {};
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(i.pay === "coins" || i.pay === "credits", "gone"); pay(s, { [i.pay]: -gacha.price[i.pay] });
    const m = cat.carModel(pullCar(i.seed)), had = s.cars.filter((c) => c.model === m.id).length, place = freeSpot(s, cat.CAR_SIZE);
    s.gacha = { last: i.id, pulls: s.gacha.pulls + 1 }; s.cars.push({ id: i.id, model: m.id, paint: m.paint, place }); return { gacha: { model: m.id, had, stored: !place } };
  },
  /** Signs one of the three offers of this week and puts the sticker on a car. */
  signSponsor(s: State, i: { brand: string; week: number; car: string }, now: number): Outcome {
    const id = `${i.brand}-${i.week}`; if (s.sponsor.deals.some((d) => d.id === id)) return {};
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= SPONSOR.level, "level"); const offer = i.week === weekOf(now) ? offersNow(s.level, now).find((o) => o.brand === i.brand) : undefined; need(offer, "ended");
    need(!takenNow(s, i.brand, now) && !s.sponsor.deals.some((d) => d.brand === i.brand), "claimed"); need(s.sponsor.deals.length < slotsAt(s.level), "sponsors"); const c = s.cars.find((x) => x.id === i.car); need(c, "gone"); need(cat.wearsLivery(c.model), "ev_livery"); need(!c.fit?.sponsor, "sponsor_car");
    const d: Deal = { id, ...offer, level: s.level, stars: trustOf(s, i.brand), at: now, week: 0, n: 0, got: false, paid: 0 }; s.sponsor.deals.push(d); s.sponsor.signed = { week: i.week, ids: [...(s.sponsor.signed.week === i.week ? s.sponsor.signed.ids : []), i.brand] };
    c.fit = { ...c.fit, sponsor: i.brand }; happened(s, "sponsor_signed", now); return { reward: earn(s, { coins: termsOf(d).fee }) };
  },
  /** Puts the sticker on another car. What was reached this week stays. */
  moveSponsor(s: State, i: { deal: string; car: string }): Outcome {
    const d = s.sponsor.deals.find((x) => x.id === i.deal), c = s.cars.find((x) => x.id === i.car); need(d && c, "gone"); need(cat.wearsLivery(c.model), "ev_livery"); if (c.fit?.sponsor === d.brand) return {}; need(!c.fit?.sponsor, "sponsor_car");
    const old = wearer(s.cars, d.brand); if (old) delete old.fit!.sponsor; c.fit = { ...c.fit, sponsor: d.brand }; return {};
  },
  /** The pay of a week. `week` is the one the player saw, so a second click pays nothing. After the last week the contract is done. */
  claimSponsor(s: State, i: { deal: string; week: number }, now: number): Outcome {
    const d = s.sponsor.deals.find((x) => x.id === i.deal); if (!d || d.week !== i.week || d.got) return {}; need(reached(d), "not_ready");
    const x = termsOf(d); d.got = true; d.paid++; happened(s, "sponsor_paid", now); if (d.week < x.weeks - 1) return { deal: { brand: d.brand }, reward: earn(s, { coins: x.pay }) };
    const full = endDeal(s, d, now); return { deal: { brand: d.brand, end: full ? "full" : "part" }, reward: earn(s, { coins: x.pay, ...(full && { credits: x.credits }) }) };
  },
  /** Stops early. Nothing has to be paid back, but the brand only comes again in another week. */
  quitSponsor(s: State, i: { deal: string }): Outcome {
    const d = s.sponsor.deals.find((x) => x.id === i.deal); if (!d) return {}; const c = wearer(s.cars, d.brand); if (c) delete c.fit!.sponsor; s.sponsor.deals = s.sponsor.deals.filter((x) => x !== d); return {};
  },
  /** Nothing by itself: every action first writes down the weeks that are over. */
  checkSponsors(_s: State, _: object): Outcome { return {}; },
  /** One step on the map adventure. The season and the step say which click this is, so it never counts twice. */
  travel(s: State, i: { season: number; step: number; pick: number; car: string }, now: number): Outcome {
    const t = trailNow(s, now); need(i.season === t.season, "ended"); if (i.step < t.at) return {};
    const stop = i.step === t.at ? t.here?.[i.pick] : undefined; need(stop && stop.kind !== "boss" && stop.kind !== "block", "gone");
    need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= cat.TRAIL.level, "level"); const c = freeCar(s, i.car, now); drive(s, c, stop.fuel, now);
    return walk(s, stop, i.pick, now, c);
  },
  /** Past something that lies on the road: straight over it, with a tow rope, by hand, or the long way around. By hand, `presses` are the ms from the start of each round, and the coins follow from them. */
  clearBlock(s: State, i: { season: number; step: number; pick: number; car: string; how: Way; presses?: number[] }, now: number): Outcome {
    const t = trailNow(s, now); need(i.season === t.season, "ended"); if (i.step < t.at) return {};
    const stop = i.step === t.at ? t.here?.[i.pick] : undefined; need(stop?.kind === "block", "gone"); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= cat.TRAIL.level, "level");
    const c = freeCar(s, i.car, now); let hits: number | undefined, share = 1;
    if (i.how === "car") need(crosses(c, stop.block!), "block");
    else if (i.how === "rope") { need(s.pack.rope > 0, "block"); s.pack.rope--; }
    else if (i.how === "around") share = 0;
    else {
      const p = i.presses; need(i.how === "hand" && Array.isArray(p) && p.length === CLEAR.rounds.length && p.every((x) => Number.isInteger(x) && x >= 60 && x <= 3_600_000), "block");
      const green = greens(t.season, t.at, i.pick); hits = p.filter((x, n) => isHit(x, n, green[n])).length; share = CLEAR.pays[hits];
    }
    drive(s, c, stop.fuel + (i.how === "around" ? CLEAR.around : 0), now); if (i.how !== "around") happened(s, "block_cleared", now);
    return { ...walk(s, { ...stop, coins: Math.round((stop.coins! * share) / 10) * 10 || undefined }, i.pick, now, c), cleared: { how: i.how, ...(hits !== undefined && { hits }) } };
  },
  /** Buys one thing in the shop you stand at. Each of the three is there once. `id` is for the piece for the garage. */
  trailBuy(s: State, i: { season: number; step: number; good: GoodId; price: number; id: string }, now: number): Outcome {
    const t = trailNow(s, now); need(i.season === t.season, "ended"); need(i.step === t.at && t.here?.[0].kind === "shop", "gone"); need(s.tutorial >= TUTORIAL_DONE, "tutorial"); need(s.level >= cat.TRAIL.level, "level");
    const key = boughtKey(t.season, t.at, i.good); if (s.pack.bought.includes(key)) return {};
    const g = goodsAt(t.season, t.at).find((x) => x.id === i.good); need(g, "gone"); need(g.price === i.price, "price"); need(!g.item || !s.items.some((x) => x.item === g.item), "claimed"); pay(s, { coins: -g.price });
    s.pack.bought = [...s.pack.bought.filter((x) => x.startsWith(`${t.season}-`)), key]; if (g.id === "fuel") s.can += GOODS.fuel; else if (g.id === "rope") s.pack.rope++; else if (g.id === "lunch") s.pack.lunch += GOODS.lunch; else { need(!s.items.some((x) => x.id === i.id), "claimed"); give(s, i.id, g.item!); }
    happened(s, "trail_shop", now); return {};
  },
  skipTutorial(s: State, _: object): Outcome { s.tutorial = TUTORIAL_DONE; return {}; },
};
export type Actions = typeof actions;
export type Input<K extends keyof Actions> = Parameters<Actions[K]>[1];

/** What only works once the building stands on land of your own. */
const onLand: Partial<Record<keyof Actions, LandId>> = { startRepair: "repair", setRepair: "repair", runRepair: "repair", collectRepair: "repair", chargeShop: "repair", repairBonus: "repair", viewComplaint: "repair", judgeComplaint: "repair", startVolt: "volt", setVolt: "volt", runVolt: "volt", collectVolt: "volt", fitLamp: "volt", buyGear: "volt", startAc: "ac", setAc: "ac", runAc: "ac", collectAc: "ac", startInterior: "interior", collectInterior: "interior", fitInterior: "interior", startAudio: "audio", collectAudio: "audio", fitAudio: "audio", startWash: "wash", collectWash: "wash", payWashBill: "wash", buyBus: "bus", upgradeBus: "bus", paintBus: "bus", departBuses: "bus", fillBuses: "bus", passAngkots: "angkot", buyAngkot: "angkot", upgradeAngkot: "angkot", rentAngkot: "angkot", passTrucks: "truck", buyTruck: "truck", upgradeTruck: "truck", rentTruck: "truck", passTaxi: "taxi", finishTaxi: "taxi", departVan: "travel", buyVan: "travel", upgradeVan: "travel", buyTow: "tow", finishTow: "tow", passAid: "hospital", buyAmbulance: "hospital", upgradeAmbulance: "hospital", rentAmbulance: "hospital" };

/** What brings coins into a business without books of its own. Its payday follows from that. */
const brings: Partial<Record<keyof Actions, st.PlainId>> = { finishTaxi: "taxi", collectVans: "travel", finishTow: "tow", collectAmbulances: "hospital", collectTrucks: "truck", collectAngkots: "angkot", collectBuses: "bus", collectWash: "wash" };

/** Runs one action on a copy. A refused action throws and leaves the original untouched. */
export function run<K extends keyof Actions>(state: State, action: K, input: Input<K>, now: number): { state: State } & Outcome {
  const next = structuredClone(state); settleBooks(next, now); settleEngines(next, now); settleSponsors(next, now); settleMail(next, now);
  const site = onLand[action]; if (site) { const p = plotOf(next, site); need(p, "land"); need(now >= p.ready, "building"); }
  const out = (actions[action] as (s: State, i: unknown, now: number) => Outcome)(next, input, now);
  const from = brings[action]; if (from && out.reward?.coins && standing(next, from, now)) next.hr.houses[from].took += Math.max(0, out.reward.coins);
  // The first challenger sets out once the tutorial is over.
  if (!next.dare.at && next.tutorial >= TUTORIAL_DONE) next.dare.at = now + DARE.first;
  meet(next); settleEngines(next, now); settleTill(next, now); settleLoft(next);
  const records = tally(state, next, now, racedIn(state, action, input, out));
  const hurt = next.cars.find((c) => c.hit && c.hit.at === now && !state.cars.find((o) => o.id === c.id)?.hit);
  return { state: next, ...out, ...(hurt && { hit: { car: hurt.id, id: hurt.hit!.id, ...(hurt.hit!.co && { co: hurt.hit!.co }) } }), ...(records.length && { records }) };
}
/** Which models were in the race that just ended, and how it went. */
function racedIn(s: State, action: keyof Actions, input: unknown, out: Outcome): Parameters<typeof tally>[3] {
  if (action === "finishDrift") { const c = s.cars.find((x) => x.id === s.drift.open?.car); return { cars: c ? [c.model] : [] }; }
  if (action === "finishStrip") { const c = s.cars.find((x) => x.id === s.strip.open?.car); return { cars: c ? [c.model] : [] }; }
  if (action === "finishOval") { const c = s.cars.find((x) => x.id === s.oval.open?.car); return { cars: c ? [c.model] : [] }; }
  if (action === "finishPrix") return { cars: s.prix.open?.cars.map((x) => x.model) ?? [] };
  const r = s.race, c = r && s.cars.find((x) => x.id === r.car); if (action !== "finishRace" || !r || !c) return { cars: [] };
  return { cars: [c.model], practice: r.practice, drag: out.verdict && dragOf(c.model, cat.tuned(c), r.power ?? carPower(c), out.verdict, (input as Input<"finishRace">).inputs) };
}
