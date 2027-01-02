# Peta kode aturan game

<!-- Dibuat oleh scripts/peta.mjs. Jangan diedit, jalankan skripnya lagi. -->

Semua di `app/src/game`. 108 modul dipakai langsung oleh APK lewat `@game/<nama>`, 9 modul butuh versi Android. Nomor baris menunjuk ke `engine.ts`.

## Butuh versi Android

| File | Ekspor | Keterangan |
|---|---|---|
| `album-shelf.ts` | `photos`, `shrink` | The photos of the album. They are too large for the save, so they live in a database of this browser, next to it. They never leave the device. |
| `api.ts` | `api`, `newSeed` | The data layer. The save lives in this browser and there are no accounts, which is the owner's choice. A player could edit it. Every call is async and named after a route in architecture.md, so a … |
| `daytime.ts` | `dayParts`, `partAt`, `lightOf`, `skyChoice`, `chooseSky`, `useSky`, `useDayPart` | Day and night in the garage. It follows the clock of the player's own device and only changes how things look, so nobody has to stay up for a reward. |
| `i18n.tsx` | `useLang`, `useT`, `LangProvider`, `uid` |  |
| `pictures.ts` | `pictures` | The pictures players use as a livery. They live next to the save in this browser, each under its own key, so the save itself stays small. |
| `screen.ts` | `useShort`, `useScreen`, `toggleFull`, `turnScreen`, `grouped` |  |
| `songs.ts` | `SONGS`, `SONG_SIZE`, `songName`, `songAfter`, `clock`, `shelf`, `measure` | The player's own songs. A song is far too large for the save, so they live in a database of this browser, next to it. They never leave the device. |
| `sound.ts` | `useSoundChoice`, `chooseSound`, `wake`, `useSongs`, `nextSong`, `addSongs`, `dropSong`, `setMood`, `play`, `honk`, `enterRace`, `revs`, `squeal`, `bang`, `announce`, `cheer`, `leaveRace`, `LISTEN`, `gas`, `hush`, `testStereo`, `listen`, `enterGame` | Starts and stops the sound. Browsers only allow it after a click, so nothing is created before the first one. |
| `store.tsx` | `useGame`, `GameProvider`, `useNow` |  |

## Dipakai apa adanya

- **`ac.ts`** (28 KB). The AC specialist: twenty bays for cars, vans, trucks, angkots and coaches, one, two or three people on each vehicle, and a shop that can run by itself for a while. The owner of the game asked for up to twenty vehicles at once, working by hand or automatic, ten services, crowds and promotions that come by chance, bills for …
  Ekspor: AC, specs, specOf, classes, classOf, vehicles, vehicleOf, lookOf, services, serviceOf, canGet, gasOf, crews, acRanks, acRank, newAc, promos, promoOf, promoDay, promoOn, promosAhead, cutFor, crowdAt, crowdLevel, comer, queueOf, activeBays, crewOf, speedOf, bestOf, applyEnds, quote, starsFor, freeBays, freeHands, roomFor, crewFor, startJobs, doneJobs, tillOf, takings, runShop, emptyTill, costsOf, settleAc, acBooks, acCalls, isAc. Tipe: SpecId, ClassId, ServiceId, ToolId, Crew, Staff, Job, Till, Use, AcShop, PromoId, Promo, Customer, AcResult
- **`album.ts`** (7 KB). The photo album: which photos fill its pages, and what a full page pays. The pictures themselves lie in the browser, see album-shelf.ts. The save only remembers which photo filled a place, so a page stays full after its photo was thrown away.
  Ekspor: ALBUM, photoShapes, placeName, photoPlaces, pages, page, slotKeys, NO_ALBUM, photoIn, filled, pageState, pagesReady, canShoot, paste. Tipe: Shot, Slot, Page, Album
- **`ambulance.ts`** (13 KB). The hospital and its ambulances for hire. You need money for the first one, a Colt L300; every rental brings some back, and better cars get better work. What people ask for follows from the seed and a counter, so only the cars and the counters are saved.
  Ekspor: aidKinds, stepOf, AID, bays, aidJobs, aidJob, aidRanks, aidRank, newAid, aidCount, aidOrders, nextOrders, aidOffer, aidStories, rentOut, rentalProfit, aidBack, aidCalls, isAid. Tipe: AidKind, AidJobId, Rental, Ambulance, Aid, AidOrder, AidResult
- **`angkot.ts`** (23 KB). The Angkot Garage: public minibuses for hire, from the wooden oplet to electric feeders. The business starts with one Morris Minor Traveler; every other model can be bought for the next free place, or traded for one you have, with coins or gems. Gasoline and electric ones do not work alike: the first pay for every kilometre at …
  Ekspor: angkotKinds, angkotModel, ANGKOT, kwhPrice, angkotBays, newAngkotPrice, tradePrice, PAGE, angkotRoutes, angkotRoute, areaName, angkotJobs, angkotJob, angkotRanks, angkotRank, routesFor, wayOf, newAngkots, angkotShown, angkotOrders, nextAngkotOrders, wayCost, angkotOffer, angkotStories, angkotOut, runProfit, angkotsBack, angkotCalls, isAngkots. Tipe: AngkotKind, Fuel, AngkotModel, Area, RouteId, Route, AngkotJobId, AngkotJob, AngkotRun, Angkot, AngkotFleet, AngkotOrder, AngkotResult
- **`arisan.ts`** (4 KB). The arisan: six people put the same money in a jar, once a day at most, and a name is drawn. Whoever is drawn takes the whole jar, and everybody is drawn once. Who invites you and who wins follow from the seed and the day, so only the group is saved. A group waits for you when you stay away.
  Ekspor: ARISAN, ME, newArisan, duesAt, potOf, groupOn, arisanCall, canDraw, drawOf, arisanWaits, isArisan. Tipe: Group, Arisan
- **`auction.ts`** (17 KB). The auction hall: bid on four cars every four hours against people of the city, or let them bid on a car of yours. Everything a bidder does follows from the number of the lot and from your own bids with their times. So it needs no server, it goes on while the window is closed, and loading the page again never gives another …
  Ekspor: HALL, AUCTION, bidders, caller, CALLER, stepFor, valueOf, YOU, bidding, LOTS, levelFor, sessionOf, lotAt, readLot, hallNow, lotCar, liveNow, starts, spans, isStart, comers, openingBid, feeOf, mineNow, forecast, slotsLeft, hallCalls, SPOTS, hallRoom. Tipe: Bidder, Rival, Bid, Stage, Standing, Lot, Live, StartId, Mine
- **`audio.ts`** (28 KB). The car audio shop: eight kinds of work, eight brands in three tiers, four bays, a small team of your own, a promotion on some days, and bills once a month. The owner of the game asked for real brands with their own price and quality, for customers and for the player's own cars, for hiring and firing, and for power, water and …
  Ekspor: AUDIO, tiers, items, itemOf, inFull, brands, brandOf, makersOf, audioRanks, audioRank, promoOn, roles, roleOf, placesFor, handOf, quote, newShop, newAudio, hasAdmin, crowdAt, crowdLevel, comer, queueOf, canFit, starsFor, tipFor, freeBays, busyWith, handsOf, freeHands, doneJobs, takings, spanOf, wageFor, costsOf, billSum, fineFor, unpaid, stopped, dueAt, settleAudio, booksNow, withItem, hasItem, soundOf, soundName, audioWorth, topParts, isCarAudio, audioCalls, isShop, isAudio, voiceOf. Tipe: Tier, ItemId, Item, BrandId, Brand, Promo, RoleId, Life, Staff, Vacancy, Quote, Customer, Job, Use, Bill, Shop, AudioShop, AnyJob, CarAudio, AudioResult, Voice
- **`bag.ts`** (4 KB). The bag: things you take along and look at again at home. A new kind of thing is one more line in `BagItem`, a check in `fits` and a section in bag-window.tsx.
  Ekspor: EMPTY_BAG, brochures, brochureOf, hasToday, lockEnds, isLocked, askOf, lineNow, given, isBag. Tipe: BrochureItem, BagItem, Bag, Ask
- **`bays.ts`** (1 KB). Special work bays: each one is made for its own kind of jobs and gets them done sooner. Everything else can be done there too, at the usual pace. A run keeps the bay it is on, and a busy bay can be neither sold nor changed, so nothing about this has to be saved.
  Ekspor: BAY_FASTER, specials, specialOf, suits, bayTime, refitPrice
- **`bench.ts`** (13 KB). The engine bench. People bring an engine in pieces: pick the parts in an order that works, tighten the head, set the timing, and start it. A job follows from the player's own number, so only that number, the stars and the best result of every engine are saved.
  Ekspor: BENCH, engines, engineOf, parts, partOf, strays, HINT, benchRanks, benchRank, newBench, buildOf, practice, benchNow, fits, assemble, WRENCH, turnAt, firmAt, timedAt, judgeBuild, benchPay, ownerOf, cheers. Tipe: EngineKind, PartId, Bench, Build, BenchResult
- **`bet.ts`** (1 KB). Races for cars: the winner keeps both. Who is in town follows from the week, so everybody meets the same three.
  Ekspor: bettorsIn, betNow, carOf
- **`biz.ts`** (10 KB). A business town of your own: twelve plots, ten kinds of business, one of each. A business fills up once and waits until you collect. Every kind goes well with two others. Next to each other they earn more, so where you build is a small puzzle.
  Ekspor: kinds, kindOf, friendsOf, BIZ, stepPrice, stepTime, stepLevel, basePay, COLS, ROWS, rows, plots, plotOf, NO_BUSINESS, working, levelOf, at, wait, nextDoor, busyToday, tideOf, payOf, fullOnes, harvest, settleBiz, stars, ranks, rankOf, giftOf, townCalls. Tipe: BizId, Kind, Biz, Business, Rank
- **`boothquiz.ts`** (12 KB). The quiz at every booth of the motor show, and what it gives away. You do not have to buy a car for it. The questions and the prizes follow from the brand and the year, so engine.ts can check the answers and only what you won is saved.
  Ekspor: BOOTH_QUIZ, questionsAt, prizesOf, prizeFor, rightAnswers, boothsLeft, quizDone, couponOf. Tipe: Option, BoothQuestion, Prize
- **`bus.ts`** (23 KB). The bus company (PO bus) with its own terminal: coaches between Jakarta and other towns. The land comes with one ordinary coach that stands in Jakarta; every other body on every chassis can be bought for the next free place, or traded for one you have, with coins or gems. There are two fleets that are run apart: gasoline and …
  Ekspor: BUS, busClasses, busClass, chassis, under, skins, busKinds, busModel, FIRST, FIRST_EV, fleets, hullNo, busBays, newBusPrice, busTrade, lines, lineOf, townName, otherEnd, opened, newBuses, fleet, refit, busLeft, busShare, energyCost, fillPrice, busRanks, busRank, busCost, busMin, busPlan, busStories, busesOut, busProfit, busesIn, busCalls, isBuses. Tipe: BusClass, ChassisId, BodyId, SkinId, BusModel, LineId, Line, Town, BusTrip, Bus, BusCompany, BusOffer, BusResult
- **`car-facts.ts`** (16 KB). What the real cars were like, for the collection. Our own words. The power in the game is a number of the game.
  Ekspor: seats, drives, carFacts. Tipe: CarFacts
- **`carwash.ts`** (12 KB). The car wash: ten bays, ten workers, and customers who come by the clock. How many come depends on the hour, the weekend and the weather. The owner of the game asked for prices by the size of the car and by the package, for one, two, three or up to ten cars at once, and for bills: soap, wages and electricity. Who comes follows …
  Ekspor: CARWASH, sizes, sizeOf, carSize, packs, packOf, crews, washRanks, washRank, quote, newCarWash, crowdAt, crowdLevel, comer, queueOf, freeBays, freeWorkers, powerOff, roomFor, startCars, takings, washed, billOf, washCalls, isCarWash. Tipe: SizeId, PackId, Crew, Quote, Wash, CarWash, Customer, CarWashResult
- **`catalog.ts`** (108 KB). Everything the staff would edit: prices, times, levels. Our own balance, not the original's tables.
  Ekspor: rarities, cars, eventCars, dealerCars, allCars, STARTER_CAR, CAR_SIZE, jobs, graceFor, QUICK, quickFor, quickPay, RUSH_CREDITS, rushJob, TUTORIAL_JOB_MS, deliveries, deliveryMs, convoy, rental, tours, SHOW, TIP, seatsIn, items, yardThings, GEMS, range, BOX, CHEST, chestBonuses, chestCoins, prizes, PALS, lots, PAINT, STANDARD_RIM, rims, moreRims, gemRims, allRims, parts, evTires, wearsLivery, suits, shelf, evFit, tunes, isTune, tune, TUNE, engine, tuneTotal, tunePrice, tunePaid, tuneRush, tuned, powerAt, MAX_TOP, …. Tipe: CarClass, Rarity, CarModel, Job, Delivery, Tour, Item, ChestBonus, Prize, Rim, Slot, Fit, Part, EvTire, TuneId, Tune, CareId, Care, Rival, Bettor, StreetRacer, Spot, TrailMap, ClothSlot, ClothId, Look, RoomKind, …
- **`celeb.ts`** (16 KB). Special guests: famous people who visit your business town and want to be driven in one of your cars. All of them are made up. Who comes and what they ask for follows from a number that belongs to the player, so only the number is saved. Whatever a guest asks for can be done with a car that is on sale at your level, and the …
  Ekspor: CELEB, celebs, celeb, tintOf, wishes, comer, wishOf, celebNow, starsOf, celebPay, bonds, bondOf, nextBond, bondGift, bestFriends, townWaits, nextVisit. Tipe: Celeb, Tint, Wish, Met, Celebs, Visit, Bond
- **`champ.ts`** (9 KB). The championship: five drag races in five towns against the same seven drivers. Every race is timed, the times give points, and the most points win the season. The drivers are the people from the coffee shop. A season follows from the week and the class, so nothing about them has to be stored.
  Ekspor: CHAMP, leagues, evLeagues, leaguesFor, league, seasonOf, NO_CHAMP, runNow, over, orderOf, tableOf, placeOf, sideOf, champId, champRace, roundPay. Tipe: League, Driver, Round, Run, Champ, Line, Place, ChampRace
- **`charge.ts`** (4 KB). Charging electric cars: at the public station (SPKLU) for coins or gems, at home on prepaid electricity, and for free at the dealer of its own brand. What is in the battery is kept in `car.fuel`, like the tank of any other car.
  Ekspor: HOME, speeds, speedOf, isPlug, NEW_POWER, isPower, tokens, tokenDigits, stationGems, WALLBOX, isCharger, isElectric, careFor, homeDealer, plugsIn, chargingAt, freePlugs. Tipe: SpeedId, Plug, Power
- **`cinema.ts`** (16 KB). The drive-in cinema. Pick a film, park the cars of the audience so everybody can see the screen, and bring snacks while the film runs. Who comes, what they wish for and what they order all follow from the seed of a show, so the window only draws. The money is decided in engine.ts.
  Ekspor: CINEMA, genres, genre, films, film, snacks, snack, ups, up, heightOf, heights, people, loves, spotAt, NO_CINEMA, colsOf, showsLeft, hotToday, crowdOf, guestsOf, seatsOf, parkRest, ordersOf, patience, lengthOf, moreFor, ticketOf, billOf, cinemaCalls, isCinema. Tipe: Genre, Film, SnackId, UpId, Person, Wish, Guest, Order, Show, Cinema, Bill
- **`climate.ts`** (4 KB). The five seasons of the year in the game. Not season.ts, which holds the events of the calendar such as Lebaran.
  Ekspor: CLIMATE, climates, climateOf, climateNow, climatesAhead, inSeason, seasonPay. Tipe: ClimateId, Climate
- **`crowd.ts`** (5 KB). How busy every business of the player is. The owner of the game asked for crowds that go up and down by chance, and that fit the moment. Two things decide it: luck, drawn anew every forty minutes for each business by itself, and the moment: the hour, the weekend, a holiday or the rain. All of it follows from the player's own …
  Ekspor: CROWD, levels, eager, luckEnds, luckAt, momentOf, crowdOf, nextChange. Tipe: Level, Luck, Moment
- **`dare.ts`** (11 KB). Challenges from passing racers. One arrives now and then, and the player takes it or sends it away. Who comes, and with what car, follows from a number that belongs to the player, so nothing has to be stored about them. The rival is matched to the car the player picks, so every garage gets a fair race on every difficulty.
  Ekspor: dareModes, DARE, challengers, paints, dareSeed, challenger, dareNow, stables, nearest, rides, dareId, dareRace, darePrize. Tipe: DareId, DareMode, Challenger, Mount, DareRace
- **`dealer.ts`** (4 KB). The Ferrari dealer: a showroom in town with five cars, and other ones every week. The line-up follows from the calendar, so it needs no server and everybody sees the same one.
  Ekspor: DEALER, pairs, isDealers, coats, lineup, dealerNow, SPOTS, host, showroom. Tipe: Offer
- **`dealership.ts`** (14 KB). What every car dealer does besides selling: service, a test drive, a promotion that changes every week, and taking your car in part payment. There are 84 dealers: Ferrari, the 36 electric brands, the 34 petrol brands of ice.ts, and the 13 sports car dealers of sport.ts. A brand that makes both has two. Each has prices and a …
  Ekspor: FERRARI, dealers, isDealer, dealerOf, ownBrand, servesHere, START_WEEK, PRICE, periodOf, nextPrices, listPrice, markOf, serviceName, promoOf, serviceBill, stockOf, tradeIn, swapOf, TRIAL, NO_TRIALS, drivesLeft, isTrials. Tipe: Dealer, Promo, Line, Stock, Swap, Trials
- **`dream.ts`** (13 KB). Dream cars: a neighbor leaves a car with you and a picture of what it should look like. You change it by eye until it is the same. All parts belong to the neighbor, so nothing here costs you anything. The stories and the pictures are our own.
  Ekspor: DREAM, dreamPaints, dreamKeys, keyNames, choices, dressed, dreams, dream, dreamsOf, startLook, wrongIn, doneOn, dreamStars, dreamPay, canDream, nextDream, framed, dreamCalls. Tipe: DreamKey, Dress, Dream, Work, Framed, Dreams
- **`drift.ts`** (15 KB). Drift races: a course full of corners, one pedal, and points for the angle and the length of every slide. Everything runs in small fixed steps, so the engine drives a run again from the moments the pedal moved, and the rivals drive the same course by the same rules.
  Ekspor: DRIFT, tracks, evTracks, tracksFor, track, STEP, courseOf, halfFor, driveOf, newRun, paceOf, zoneOf, placeOf, step, driveRun, botMoves, parOf, starLines, starsFor, fieldOf, NO_DRIFT, driftLeft, areMoves, isDrift. Tipe: Look, Track, Corner, Course, Ride, Grade, Run, Drifter, OpenDrift, Drift, DriftResult
- **`duel.ts`** (7 KB). Races against the friends inside the game: the neighbors, and the people you got to know at the coffee meets. They race the cars that stand in their garage or at the meet. Everything about a race follows from its id and this save, so the engine can work it out again. Nobody has to send a file.
  Ekspor: ways, DUEL, NO_DUELS, isDuels, formAfter, styles, styleOf, duelId, buddies, carsOf, isBuddy, friendsNow, skillNow, duelRace, duelPays, duelPaid, duelPrize. Tipe: Way, Duels, Buddy, DuelRace
- **`dyno.ts`** (7 KB). The dyno: your car stands on rollers, you hold the gas until its engine is past its best, and a sheet shows its power. How a pull goes follows from the car and from how long the gas was held, so that one number is all the engine needs.
  Ekspor: DYNO, marks, motorOf, shapeOf, hpAt, rpmOf, nmAt, newPull, pullStep, pullOf, judgePull, NO_DYNO, dynoLeft, dynoCoins, nmTop, isDyno. Tipe: Pull, Verdict, Sheet, Dyno, DynoResult
- **`engine.ts`** (264 KB). All rules of the game as plain functions: (state, input, now) in, changes out. No browser, no clock, no storage. The local save uses it today. The server can run the same file later.
  Ekspor: GameError, dayOf, lotSize, sideways, footprint, isBay, runStatus, quickBonus, workersBusy, crewBusy, salePrice, carPower, carWorth, tank, inShop, evTireOf, careOf, careDue, carStop, upgradeSave, ownsStyle, newStyles, chainState, notOwned, tripOf, dailyMissions, things, conflicts, freeSpot, tutorialSteps, TUTORIAL_DONE, auctionValue, marketPays, sellsFor, extrasOn, pitNow, pitSaves, newGame, waitingGuests, boxFree, chestWait, drawBonus, draw, actions, run. Tipe: Place, OwnedCar, OwnedItem, Run, Trip, State, Reward, Way, Outcome, Drawn, ErrorCode, RunStatus, Stop, Standing, Actions, Input
- **`ev.ts`** (10 KB). The electric cars: 36 brands from one table, each with its own dealer in the EV District. Nothing here is written per car. The letter is the shape: H hatch, S SUV, M MPV, D sedan, V van, B bus or truck, C coupe. A star behind a brand is luxury. The body is made from that letter in scripts/cars/ev.js.
  Ekspor: shapeNames, hash, slug, along, stars, evCars, brands, EV_SHEET, sportEvs, isEv, evModel, brandOf, evToday, evFacts. Tipe: Shape, Brand, Maker, EvModel
- **`expo.ts`** (9 KB). The car exhibition: a big event in the hall that opens about once a week, for two or three days. The calendar decides when, so it needs no server and everybody sees the same one. The judges use one rule for every car, yours included, and the other owners keep working on their cars until the last day.
  Ekspor: slots, places, expoThemes, hosts, EXPO, expoOf, expoNow, expoDay, fitted, judgeExpo, expoField, expoPlace, expoCall. Tipe: Place, ExpoTheme, Expo, Marks, Exhibit, ExpoEntry
- **`f1.ts`** (27 KB). The formula career: eleven cars and the one of a world champion, the eleven others with their garages, five upgrades, three separate championships, and the trophies. The race itself is in nascar-sim.ts, on its `circuits`. Circuits, drivers and sponsors are invented. Only the category and the car models have real names, by wish …
  Ekspor: F1, f1Cars, FIRST_F1, f1Kind, f1Gallery, f1Drivers, isF1Driver, f1Driver, F1_DRIVERS, MY_HELMET, isF1, f1Model, f1Models, F1_MAX, f1Upgrades, f1UpPrice, f1Diffs, isF1Diff, f1Diff, newF1, F1_ME, ownsF1, f1Spec, f1SpecOf, f1Rating, upsOf, F1_ROUNDS, f1Calendar, f1TrackOf, F1_POINTS, f1Cost, f1Prize, f1Field, f1Standings, f1Titles, myF1Trophies, f1TrophiesOf, f1Record, NO_CHAMP, f1Enter, isF1State. Tipe: F1Kind, F1Livery, F1Car, F1Driver, F1Model, F1UpId, F1Diff, OwnF1, F1Past, F1League, F1Open, F1State, F1Trophy, F1Result
- **`fair.ts`** (17 KB). The yearly motor show: one big hall in town where every brand has a booth, and where the brands fight with their prices. It opens once a year by the calendar. The booths, the prices and the visitors all follow from the date, so only what the player did is saved.
  Ekspor: FAIR, fairAt, isWeekend, ticketPrice, hasTicket, booths, isBooth, boothOf, boothWith, lineupOf, rivalOf, offerOf, dealOf, fairSwap, boardOf, priceList, couponFor, MOST_OFF, nextGift, NO_FAIR, guestsOf, cheapestAt, wage, shiftsLeft, hiredNow, fairCalls, isFair, boothIndex. Tipe: Booth, Offer, PriceLine, Coupon, Gift, FairWork, Guest
- **`gacha.ts`** (2 KB). The gacha: pay, and one car drives out of the pack. Every pull is drawn on its own, so the same car can come out more than once. Coins and gems open the very same pull: one table for both, and every chance is shown to the player as it is.
  Ekspor: gacha, gachaGroups, pullCar. Tipe: Pay, Gacha
- **`gifts.ts`** (14 KB). Gifts for the neighbors: everybody has a taste of their own, somebody has a happy day now and then, and the next day the postman brings something back.
  Ekspor: GIFT, BOWS, bowsFor, gifts, gift, papers, ribbons, tastes, REPEAT, NO_GIFTS, dayAt, givenOn, giftsLeft, pointsOf, partyOn, giftCalls, likes, weigh, backFor, thanksDue, thanks, isGifts. Tipe: Gift, PaperId, RibbonId, Gifts, Sent, GiftResult
- **`hood.ts`** (11 KB). The neighborhood: six garages to visit, played by the computer. The owners are racers the player already knows.
  Ekspor: CHORES, HEARTS, heartsFor, neighbors, neighbor, garageOf, markAt, choresOn, helpedAt, openTo, needHelp. Tipe: Neighbor, ChoreId, Chore
- **`hrd.ts`** (12 KB). The personnel office of every dealer: the 36 in the EV District, the 34 in the Petrol District, and Ferrari. Every month somebody leaves and somebody applies, and you talk about the pay. A month of the game is one real week, from Monday to Monday, like the offers of the dealers. The dealers pay the wages themselves; you get a …
  Ekspor: HRD, roles, roleName, NO_HRD, reasons, monthOf, monthEnds, personOf, usual, hopes, payroll, budgetOf, moodOf, perkOf, shopAt, chanceOf, feeOf, affords, offerPay, raised, raiseChance, askRaise, monthReport, serviceCut, isHrd. Tipe: Staff, Job, Entry, Shop, Hrd, PayTalk
- **`ice.ts`** (16 KB). The petrol cars of the dealers in the Petrol District: 34 brands that sell cars with an engine in Indonesia, next to Ferrari, which has a dealer of its own in the town. It works like ev.ts, but a petrol car says more about itself: its engine and which wheels it drives. The ids start with "ic-", then the letter of the shape. …
  Ekspor: gasShapes, gasCars, gasBrands, sportGas, isGas, gasModel, isGasDealer, gasBrand, engineOf, gasSeller, plainBrand, gasToday, gasMotor, gasFacts. Tipe: GasShape, GasBrand, GasEngine, GasModel
- **`insure.ts`** (10 KB). Car insurance. Now and then something happens to a car that was on the road, and then it needs the body shop. Six companies in one tower on the map insure against that. They belong to somebody else: the player is only a customer. Nobody gets stuck: a damaged car can always be fixed at home, for free but slowly. A car that is …
  Ekspor: INSURE, hits, hitOf, companies, company, terms, newInsure, valueFor, billFor, covered, calmNext, premium, canInsure, claimFor, outing, insureCalls, isInsure, isPolicy, isHit. Tipe: HitId, HitKind, CoId, Company, Days, Policy, Hit, Insure
- **`interior.ts`** (23 KB). The car interior shop: eight kinds of work, seventeen materials in three tiers, each in several colors, for customers and for the player's own cars. The owner of the game asked for a copy of the car audio shop, see audio.ts. The bays, the team, the books and the bills are the same code; only what is sold and who comes is …
  Ekspor: INTERIOR, parts, partOf, places, colors, colorOf, materials, materialOf, makersOf, interiorRanks, interiorRank, promoOn, crew, quote, newInterior, crowdAt, comer, queueOf, canFit, tintFor, starsFor, piecesOf, withPart, hasPart, comfortOf, comfortName, interiorWorth, topPieces, isCarInterior, interiorCalls, isInterior. Tipe: PartId, Part, Place, ColorId, MaterialId, Material, Promo, Customer, Job, InteriorShop, CarInterior, InteriorResult
- **`iso.ts`** (2 KB). Isometric maths for the garage. One tile is 64 by 32, the same 2:1 angle the car sprites are rendered at.
  Ekspor: TILE, RISE, iso, points, SPRITE, depthSort. Tipe: Solid
- **`junkyard.ts`** (9 KB). The junkyard: search the scrap heaps for parts, buy a wreck for little, and put the parts on until it is a car again. Which wrecks lie there follows from the calendar, like the cars at the dealer.
  Ekspor: YARD, JUNK, kinds, isKind, finds, dig, SLOTS, partsFor, wreckLevel, wreckAt, yardNow, progress, lacks, spares, spareCount, searches, yardCalls, faded, wreckLook, keeper, KEEPER, SPOTS, HEAPS, yardRoom. Tipe: PartKind, Count, Find, Dug, Wreck, Project
- **`kiosk.ts`** (21 KB). The shop corner that every business has: goods and packages on a shelf, and three small jobs a day. You buy the goods in boxes, they sell by themselves while you are away, and the money waits in the till. When something is sold follows from the clock alone, so it does not matter how often you look.
  Ekspor: KIOSK, corners, cornerOf, allGoods, rateOf, gapOf, opensAt, hotOf, chorePay, newShelf, priceAt, settleShelf, shelfNow, doneToday, refill, cornerCalls, isKiosk, SHEET. Tipe: Good, Chore, Corner, Shelf, Kiosk
- **`kopdar.ts`** (25 KB). Car meets at the coffee shop. Every Sunday there is a Sunmori (a morning ride that ends at the shop), every Saturday a Kopdar, and one more Kopdar on a weekday that is different every week. The calendar decides all of it, so it needs no server. Whoever joins gets to know people (connections) and becomes better known (fame). …
  Ekspor: CAFE, KOPDAR, topics, topic, polite, members, member, barista, captain, routes, dayNumber, weekday, extraDay, meetOn, meetNow, nextMeets, guestsAt, NO_CLUB, entryAt, meetCall, cafeCalls, arrival, bonds, bondOf, contacts, ranks, rankOf, cafeRoom, MINE, standsAt. Tipe: Topic, Member, Kind, Theme, Meet, Guest, Entry, Club, Rank
- **`land.ts`** (9 KB). Land in the town. A business of your own needs a plot first. It is sold in the shop, not on the map: once it is paid, the building goes up on a random free spot of the town, and that takes a while. The owner of the game named thirteen: the online taxi, the travel business, the tow truck, the hospital with ambulances for hire, …
  Ekspor: SPOTS, lands, landOf, plotOf, standing, built, landRush, spotFor, landInUse, isLand. Tipe: Plot, LandId, Land
- **`league.ts`** (4 KB). The weekly league. The eleven rivals are played by the computer: their points follow from the week and the clock.
  Ekspor: weekOf, weekEnd, POINTS, GOALS, prizeFor, rivalsAt, leaguePlace, leagueNow, leagueReady. Tipe: Entry
- **`levels.ts`** (11 KB). What every level brings: its prize, and everything in the game that opens there. Nothing is written down twice, it is all read from the lists.
  Ekspor: ranks, rankOf, opensAt. Tipe: Shown, Opened
- **`livery.ts`** (5 KB). Liveries: drawings that cover the paint. The ready-made ones cost coins or gems and are bought once for the whole garage. The player's own come from a picture on the device. What a car wears is one word, so it travels with the rest of its parts: the id of a ready-made one, or …
  Ekspor: liveries, livery, ways, LIMITS, PRINTS, PICTURE, isPictureId, isPicture, isPrint, labelOf, ownWord, readOwn, checkLivery. Tipe: Livery, Way, Own, Print
- **`loft.ts`** (3 KB). The second floor: a showroom with fixed places. What stands there has no place downstairs, so the garage, its photo and visits never see it.
  Ekspor: lofts, spotsOf, spotOf, upstairs, forLoft, sizeOn, settleLoft. Tipe: Loft, Spot
- **`login.ts`** (2 KB). The gift for every day you come back: a board of 7 days and a board of 30, both ending with a car. Days are counted, not dates: a missed day delays the next gift but never takes one away.
  Ekspor: WEEK, MONTH, monthGifts, dayGift, monthGift, giftCars, giftCar. Tipe: Gift
- **`mail.ts`** (14 KB). The mailbox. Letters are kept as a kind with a few numbers, and written out in both languages only when somebody reads them. Which letters come on a day follows from the calendar and from who you know, so nothing has to be sent.
  Ekspor: NO_MAIL, MAIL, writeChance, friendGift, rankLetter, circleLetter, dealLetter, due, post, holds, mailbox, waiting, isLetter, written. Tipe: MailKind, MailGift, Letter, Mail, Written
- **`market.ts`** (7 KB). The car market: the same cars as the shop, at prices that move with how much people want them. The price of a day follows from the calendar, so it needs no server and everybody sees the same one. Your own trades push on top of that: a car you sell is wanted a little less, and that wears off again.
  Ekspor: MARKET, collectors, forGems, newsOf, tickOf, mood, pushOf, demand, asks, offers, levels, heat, history. Tipe: News
- **`mastery.ts`** (2 KB). Mastery: a job you do often gets easier. Every job has five levels of its own, counted in jobs you collected.
  Ekspor: GOALS, PRIZES, GAIN, MASTERY_MAX, levelNames, masteryOf, mastery, masteryGain
- **`motors.ts`** (11 KB). How the engine of each car sounds. Everything is worked out in the browser from the way the real engine fires, no recordings.
  Ekspor: hum, motors, overtones, IDLE, turns, startSqueal, startMotor. Tipe: Motor, Running
- **`names.ts`** (3 KB). Names for everything you own. A new one costs gems, going back to the first name is free, and it shows wherever the business is named, also on its sign.
  Ekspor: NAMES, shopIds, nameIds, bizOf, firstName, ownName, nameOf, tidy, goodName, ownsShop, isNames. Tipe: ShopId, NameId, Names
- **`nascar-sim.ts`** (32 KB). The stock car race itself: fifteen cars, eight kinds of track, slipstream, contact, heat, one stop at the pits, and sometimes overtime. The formula cars of f1.ts race on it too, on their own `circuits`: they have a battery instead of a hot engine, never refuel, and must stop once for tires. Like oval.ts it runs in small fixed …
  Ekspor: RACE, GRID, KMH, LIFT, BRAKE, ERS, tracks, circuits, isTrack, track, loopOf, onLap, spotAt, bendAt, laneAt, PLAIN, TOP, holds, ME, placeNow, newRace, zoneOf, markAt, boxOf, GAS_OFF, GAS_ON, LEFT, RIGHT, PIT, BRAKE_ON, BRAKE_OFF, BOOST, press, advice, step, driveRace, botMoves, resultOf, areMoves. Tipe: CircuitId, TrackId, Kind, Look, Track, Bend, Loop, Spec, Wheel, Racer, Race, Other
- **`nascar.ts`** (31 KB). The NASCAR career: the cars and what they wear, the fourteen others, upgrades, crew, coaches, three separate championships, and the trophies. The race itself is in nascar-sim.ts. Track names, drivers and sponsors are invented. Only the category and the car models have real names.
  Ekspor: NC, stockCars, FIRST, kindOf, CHAMP_COLORS, gallery, isGold, drivers, isDriver, driver, DRIVERS, isStock, stockModel, stockModels, MAX_UP, upgrades, upPrice, roles, HIRE, stats, MAX_STAT, BOOST, coach, diffs, isDiff, diffOf, NO_NASCAR, ME_ID, ownsStock, started, statNow, specOf, rating, ROUNDS, calendar, trackOf, POINTS, costOf, prizeOf, fieldOf, standings, titlesOf, myTrophies, trophiesOf, recordOf, goldFor, NO_GOLD, enter, isNascar. Tipe: CarKind, Livery, StockCar, Driver, UpId, RoleId, StatId, Coach, Diff, NascarCar, Past, League, OpenRace, Nascar, Trophy, NascarResult
- **`oval.ts`** (22 KB). Oval races: eight cars, a few laps, one stop at the pits. One pedal for the speed, and two buttons for the lane. Everything runs in small fixed steps, so the engine drives a race again from the moments something was pressed. The seven others follow the same rules as you.
  Ekspor: OVAL, KMH, ovals, evOvals, ovalsFor, oval, STEP, ringOf, onLap, bendAt, laneAt, holds, ME, placeNow, newRace, topOf, zoneOf, markAt, boxOf, roomAt, GAS_OFF, GAS_ON, INNER, OUTER, PIT, press, LIFT, advice, step, driveRace, botMoves, pickFoes, fieldOf, NO_OVALS, ovalsLeft, resultOf, areMoves, isOvals. Tipe: OvalLook, Oval, Bend, Ring, Wheel, Racer, Race, Ride, Foe, OpenOval, Ovals, OvalResult
- **`party.ts`** (5 KB). The big New Year party inside the event of season.ts: a road of prizes, a gift at midnight, and a fireworks show to run yourself. A show follows from the day, so only the last day it paid is saved. No server, and the clock of the player decides when the year starts.
  Ekspor: road, goldCars, MIDNIGHT, yearOf, midnightOf, rung, roadNow, reached, SHOW, rocketsOf, showSeed, lit, heightAt, judgeShow, partyWaits, cheers. Tipe: Stop, Kind, Rocket, ShowResult
- **`passport.ts`** (9 KB). The adventure passport: one stamp for every place you have been to, and a reward for every full page. Towns of the story and race places follow from what was won there, so old saves have them at once. Everything else is written down when it happens.
  Ekspor: NO_PASSPORT, stampPages, places, stampSpot, stampPage, cityStamp, wasAt, starsOf, stampOf, freshIn, stamped, bookPage, passportCalls, covers, coverOf, arrive, firstPassport, trailPlace. Tipe: Passport, PageId, Way, Place, StampPage, Cover
- **`people.ts`** (9 KB). The people in the game. All of them are made up and played by the computer.
  Ekspor: crew, worker, STARS, starsFor, gainOf, jobWith, guests, guest, guestsOn, fareOf. Tipe: Perk, Worker, Seen, Guest
- **`pit.ts`** (2 KB). The race crew: employees who come along to a race. Each of them has one duty there, next to the one in the garage.
  Ekspor: posts, dutyNames, PIT_LEVELS, placesAt, NO_PIT, pitGain, helpOf. Tipe: Duty, Pit
- **`plates.ts`** (4 KB). Number plates. The player picks the letters, and buys the look of the plate once for the whole garage. What a car wears is one word, like a livery: "<style>:<letters>".
  Ekspor: plates, FREE_PLATE, plateStyle, PLATE_LONG, isPlateText, tidyPlate, plateWord, readPlate, regions, regionOf, anyPlate. Tipe: PlateStyle
- **`pot.ts`** (6 KB). Coin races: four drivers put in the same number of coins and race a knockout, a semifinal and a final. The winner takes the whole pot. Nothing is drawn by lot: who wins depends on driving. The rivals bring cars matched to yours, so what counts is the entry you can afford.
  Ekspor: POT, tables, evTables, tablesFor, table, potOf, NO_POT, dayNumber, usedOn, nextSpot, field, takerOf, potId, potRace. Tipe: Table, Spot, OpenPot, Pot, PotRace
- **`prix.ts`** (14 KB). The team Grand Prix: two to six of your cars against another team, three laps, three races for a cup. Everybody meets the same teams in the same week.
  Ekspor: PRIX, cups, evCups, cupsFor, cup, prixPay, teams, trackFor, worthOf, rivalAt, NO_PRIX, prixNow, plan, needleAt, ZONE, pushFor, lapTime, judgePrix. Tipe: Cup, Team, Racer, Rival, Open, Prix, Push, Lap, PrixVerdict
- **`profile.ts`** (29 KB). The profile page: frames, photos, titles, and the car that stands next to them. Plain lists and functions, drawn by portrait.tsx and profile-page.tsx.
  Ekspor: NEW_TITLE, NEW_PROFILE, frames, frame, hasFrame, arts, readPhoto, pictureIds, titles, title, hasTitle, myTitles, newTitles, hearts, mainCar, strongest, playerNumber, RENAME, renameCost, collectorOf. Tipe: Profile, Frame, Title
- **`quest.ts`** (4 KB). The weekly missions, the same for everybody of the same level, from Monday to Sunday: five from here and up to ten more from tasks.ts.
  Ekspor: weeklyPool, WEEK_GOALS, questsOn, questNow, weekly, questsWait
- **`quiz.ts`** (9 KB). The car quiz: ten questions about the cars of the game, two helps, and a list of the cars you know by now. A quiz is only a seed. The questions, the wrong answers and what a friend says all follow from it, so engine.ts can check every answer again.
  Ekspor: QUIZ, knowGifts, kinds, voice, tellable, questionsOf, helps, halfOf, friendOf, NO_QUIZ, quizLeft, rightOf, quizPay, isQuiz. Tipe: Kind, Question, Help, Round, Quiz, QuizResult
- **`race.ts`** (6 KB). The rules of the reflex race. The browser animates them and whoever keeps the score replays them, so a result is never taken on trust.
  Ekspor: random, course, BITE, NO_HELP, biteHalf, perfectHalf, startFor, countAt, gearMs, rpmAt, speedAt, callFor, judge, seconds. Tipe: RaceInputs, Start, Call, Verdict, Help
- **`rating.ts`** (7 KB). What people write about your businesses on the town's map app, with stars, like the reviews of a real map. It is called Peta Gembul, because the real ones belong to somebody else. Nothing is saved for it: the stars follow from how the work really went, from the team and from bills that are late. The car workshop shows its own …
  Ekspor: placeOf, placesNow, rated. Tipe: Voice, Place
- **`rent.ts`** (7 KB). Renting out your cars. People from the coffee meets ask for a car for some hours. Any car will do, and the one they dream of pays more. Who asks follows from the calendar, so only the cars that are out, the stars and the people already served are saved.
  Ekspor: RENT, terms, wishes, wish, fame, fameOf, NO_RENTALS, boardAt, asksAt, slotsAt, rentals, rentBack, hourly, quote, saysOf, isLease, canRent. Tipe: Wish, Rentals, Lease, Ask
- **`repair.ts`** (58 KB). The car workshop of the player: ten bays, every kind of service there is, from an oil change to an engine rebuild, electrics, air conditioning and paint, for cars, vans, trucks and coaches. The owner of the game asked for a business of their own next to the specialists: a very complete list, ten vehicles at once or one by one …
  Ekspor: REPAIR, repairRoles, classes, classOf, isBig, vehicles, vehicleOf, cats, catOf, toolIds, services, serviceOf, canGet, roleFor, crews, repairRanks, repairRank, newRepair, tokens, whAt, kwhLeft, dark, charge, canGift, promos, promoOf, promoDay, promoOn, promosAhead, cutFor, ratingOf, crowdAt, crowdLevel, batchFor, crewFor, comer, queueOf, roleCrew, speedOf, quote, leadFor, starsFor, freeBays, handsOf, freeHands, roomFor, startJobs, doneJobs, tillOf, takings, runShop, emptyTill, gripes, gripeOf, wise, verdicts, …. Tipe: RoleId, Staff, Report, CatId, ToolId, Service, Crew, Job, Till, Use, Review, Complaint, RepairShop, PromoId, Promo, Customer, Verdict, RepairResult
- **`save.ts`** (23 KB). Backups: the save as a file the player keeps. Plain functions, so the tests can run them. A file can come from anywhere, so it is checked field by field before the game opens it.
  Ekspor: makeBackup, readBackup. Tipe: Backup
- **`school.ts`** (27 KB). The driving school: twelve lessons on a training ground, three licenses. You steer, brake and reverse yourself, and the instructor takes points off. Like a drift race it runs 60 steps a second and only the keys are sent, so the engine of the game drives the whole lesson again. The ground: x to the right, z to the viewer, and a …
  Ekspor: SCHOOL, costs, GAS, BRAKE, LEFT, RIGHT, licenses, legsOf, lessons, lesson, license, lessonsOf, newRun, middle, lateOf, pointsOf, starsFor, touch, FAST, roll, step, press, replay, instructor, showRun, NO_SCHOOL, lessonStars, hasLicense, licensesOf, closed, lessonsLeft, lessonCoins, nextLesson, schoolCalls, isSchool. Tipe: Spot, FaultId, Step, Solid, LicenseId, Lesson, License, Pose, Fault, Run, School, SchoolResult
- **`season.ts`** (6 KB). Events that follow the real calendar. Nothing is stored about them except what the player did.
  Ekspor: seasons, TOKENS, SEASON, EID, seasonOn, seasonsAhead, seasonNow, gain, collect, seasonWaits. Tipe: SeasonId, Task, Season, Round
- **`secret-friends.ts`** (7 KB). Who the rare guests are. In a file of its own, because the races against friends need it and must not load the motor show. What they do is in secret.ts.
  Ekspor: secrets, isSecret, secret, contactOf. Tipe: Secret
- **`secret.ts`** (5 KB). The rare guests: four well-known names from the world of cars who drop by at a kopdar, a Sunmori or the motor show, when luck has it. And the contacts: everybody whose number you kept. Who shows up follows from the save and the day, so opening the game again does not roll the dice again. What stands in their garages and what …
  Ekspor: places, newPhone, STAMP, numberOf, canSave, visitKey, whereOf, comes, secretHere, secretGarage, isPhone. Tipe: Where, Contact, Phone, Spot
- **`sets.ts`** (5 KB). The car sets: groups of cars that belong together. Whoever has had every car of a set collects its reward, once. What is in a set follows from the lists of cars, so a new car finds its sets by itself. A reward that was collected stays collected.
  Ekspor: SET_SHARE, carSets, carSet, setCount, setState, setsReady, setsOf. Tipe: CarSet
- **`share.ts`** (6 KB). A garage as a file for a friend. It holds what a visitor would see and nothing else: no coins, no gems, no progress. Whatever a friend sends is checked field by field and copied piece by piece, so nothing unknown gets in.
  Ekspor: BIGGEST, makeVisit, cleanPal, readVisit, palGarage. Tipe: Pal
- **`show.ts`** (5 KB). The car show. Theme, color and rivals follow from the day, and the judges use one rule for every car, yours included.
  Ekspor: themes, showColors, changes, judgeCar, total, showOn, placeIn. Tipe: Theme, Entrant
- **`sidejob.ts`** (11 KB). Side jobs: work for a few minutes or hours that you apply for yourself, with a talk about the pay first. The owner of the game asked for many side jobs around AC work, and for four ways to ask: low, normal, high and reckless. How likely a yes is depends on your level, your name, and the skill of your AC crew. What is on the …
  Ekspor: SIDE, asks, askOf, sideJobs, sideJob, newSide, boardEnds, boardOf, talkOf, helpOf, chanceOf, payFor, xpFor, agrees, repName, sideReady, isSide. Tipe: AskId, SideJob, Talk, Working, Side, Offer, SideTalk
- **`spin.ts`** (2 KB). The Mystery Box: a machine that spins and stops on a car. The rules draw the car when the reel starts, so the moment you press Stop changes nothing. Every chance is in percent and shown to the player as it is.
  Ekspor: spinBoxes, spinBox, spinCar. Tipe: SpinBoxId, SpinBox, Spun
- **`sponsor.ts`** (8 KB). Sponsors: made-up brands that put their sticker on a car of yours and pay when that car races. Three offers a week follow from the calendar. A contract runs for one to three weeks, counted from the moment it was signed. Every week has the same goal, and pays once it is reached.
  Ekspor: goals, goalText, brands, brand, sizes, deals, SPONSOR, slotsAt, NO_SPONSORS, trustOf, offersOn, offersNow, termsOf, takenNow, weekIn, weekEnds, reached, wearer, sponsorCalls, isSponsors. Tipe: Goal, Brand, Size, Deal, Sponsors, Offer
- **`sport.ts`** (6 KB). The sports car dealers in the Sport District: 13 of them, with 40 cars in all. Two cars that a brand sells in two cities are one model. Some of these cars were in the game already, at the dealers of ev.ts and ice.ts. They are the same car here, and not a second one. The new ones are in `sportGas` (ice.ts) and `sportEvs` …
  Ekspor: sportDealers, sportModels, sportNew, sportSign, isSportNew, sportShelves, isSportDealer, sportDealer, isSport, sportSellers, sportToday. Tipe: SportDealer
- **`staff.ts`** (29 KB). The people who work in the player's businesses, and how that goes in real life: an advertisement, letters that come in over hours, an interview, a talk about the pay, a first month on trial, moods, raises, notice, and payday once a month. The owner of the game asked for recruiting, vacancies and resignations "like in the real …
  Ekspor: STAFF, roleBook, placesOf, plainIds, isPlain, roleOf, doing, reasons, traits, traitOf, yearsOf, marketOf, marketName, usual, newHr, roomOf, teamOf, roomFor, moodName, moodNow, pullOf, adEnds, lettersFor, waiting, nextLetter, talkOf, guessOf, dealChance, offersFor, postAd, meet, offer, severance, depart, raised, stayChance, keep, answer, giveRaise, giftOf, giveBonus, warned, qualityOf, paydayOf, settleStaff, staffNow, payFine, unpaidWages, staffCalls, staffName, isPerson, isHr. Tipe: Role, Person, Ad, Talk, Bill, Room, House, LogKind, Entry, PlainId, Hr, Applicant, Deal
- **`stats.ts`** (10 KB). The statistics: what the game writes down besides the counts of every event. `tally` looks at the garage before and after an action, so no other rule has to know about it.
  Ekspor: STATS, NO_STATS, firstStats, bestIds, beats, money, dragOf, tally, lastDays, compare, habits, habitsOf, carLogs, isStats. Tipe: Day, Measure, BestId, Best, CarLog, Stats, Drag
- **`stickers.ts`** (9 KB). Souvenir shops and stickers: every place on the town map sells four stickers of its own, and you put them on your garage door or your toolbox. A sticker is a design you own from then on, so you can use it as often as you like. All drawings and names are our own, without any brand.
  Ekspor: STICK, shops, stickers, FAIR_SHOP, merch, quizMerch, sticker, shopOf, hasShop, isShiny, boards, NO_STICKERS, owns, gotFrom, fullShops, doorOf, saleOn, priceOf, lockOn, boardOk, cleanBoard. Tipe: Sticker, Souvenirs, Stuck, Board, Stickers
- **`story.ts`** (34 KB). Story mode: two journeys of ten towns and ten champions, three difficulties. The words are written here. The races between them are drawn from one number that belongs to the player, so every garage gets its own road and it never changes midway. Changing how the draws are made would change the road of everybody who is on their …
  Ekspor: modes, modeOf, RACES, AGAIN, darma, chapters, PART, journeys, journeyOf, roadOf, inElectric, storyRace, racerOf, storyAt, storyNow, insteadOf. Tipe: ModeId, Mode, Person, Line, PlaceId, Chapter, Prize, StoryRace, Road, StorySpot
- **`strip.ts`** (13 KB). Drag races over a real distance: 500 meters, 750, 1 kilometer and on, against one car. Two buttons: the gas, which also shifts, and the nitro. Everything runs in small fixed steps, so the engine drives a race again from the moments something was pressed. The rival follows the same rules as you.
  Ekspor: strips, evStrips, stripsFor, strip, rungs, STRIP, LINE, HALF, LAST, NITRO, perfectHalf, GAS, LIFT, BOOST, newRun, callOf, press, step, botMoves, ideal, machineOf, personOf, foeOf, areMoves, lastTick, driveStrip, msOf, NO_STRIPS, stripsLeft, rungNow, coinsOf, isStrips. Tipe: Drive, Strip, Machine, Run, OpenStrip, Foe, Strips, StripResult
- **`synth.ts`** (13 KB). The tunes and small sounds of the game, built from tones and noise in the browser. The tunes are our own. The race has its own sounds: motors.ts and public/sound. The functions take any audio context, so a test can also draw them to a file and measure them.
  Ekspor: effects, telolets, teloletLength, telolet, tunes, barLength, playBar, beat. Tipe: Effect, Mood
- **`tasks.ts`** (18 KB). The big pool behind the daily and weekly missions. A day and a week start with the same five as ever and go on with ten more from here. Only things that can be done again and again are asked for, never something you can run out of, and nothing that is still closed at your level.
  Ekspor: TASKS, taskXp, dayTasks, tasksOn, weekFill. Tipe: Task
- **`tax.ts`** (7 KB). Taxes, once a month: for your cars, for land and buildings, for your businesses, for the signs on them, and for luxury. The owner of the game asked for a due date, a history, paying by hand or by itself, and a fine for whoever is late. A month of the game is one real week, from Monday to Monday. Only the last month you played …
  Ekspor: TAX, taxes, newTax, carTax, luxuryOf, sumsNow, income, nextBill, taxSum, fineOf, owed, settleTax, taxNow, isTax. Tipe: TaxId, Sums, TaxBill, Tax
- **`taxi.ts`** (28 KB). The online taxi: pick somebody up, drive through the town, and stop where they want to go. There is always an order, so you can drive at any time. It drives like the school does: 60 steps a second, only the keys are sent, and the engine of the game drives the whole ride again. Lights and other cars follow from the seed and the …
  Ekspor: TAXI, costs, town, places, placeAt, lights, signal, LINE, facing, routeTo, wayOf, looks, carPose, riders, newTaxi, orderCount, ordersOf, kmOf, newRide, goalOf, lateOf, ratingOf, offRoad, step, replay, chauffeur, showRide, ranks, goals, rankOf, usedOn, driverRating, surgeAt, surgeNow, fareOf, tipOf, goalCoins, isTaxi. Tipe: FaultId, Place, Route, Car, Mood, Rider, Order, Taxi, Fault, Ride, TaxiResult
- **`testdrive.ts`** (4 KB). The test drive of the dealers: a short lap around the showroom. It costs nothing and pays nothing, so the engine of the game does not have to know about it. The ground is that of the driving school: x to the right, z to the viewer, and a heading that grows when the car turns right.
  Ekspor: TRACK, TEST, newTest, feel, fromRoad, pressTest, stepTest, secsLeft. Tipe: Test
- **`till.ts`** (1 KB). Things in the garage that earn coins by themselves. Each one fills up once, then waits until you empty it.
  Ekspor: earners, isEarner, earnerIn, tillWait, full, tillSum, settleTill. Tipe: Earner
- **`tires.ts`** (6 KB). The tire change: loosen the bolts, pull the wheel off, take the right tire from the rack, and tighten the bolts crosswise. The clock runs. Every press goes through `press`, so the window only draws. What a stop pays is decided in engine.ts.
  Ekspor: TIRES, treads, tireClasses, tireClass, planOf, crosswise, newStop, nextBolt, press, pressesOf, NO_TIRES, totalOf, medalOf, tirePay, tiresLeft. Tipe: Tread, TireClass, Step, Stop, Hand, TireResult, Tires
- **`touring.ts`** (5 KB). Road trips to another town with friends. On a long holiday, three days off in a row or more, somebody you know asks you along to a town of the story, once for every holiday.
  Ekspor: TOURING, styles, styleOf, newTouring, breakOn, breakNow, nextBreak, inviteFor, touringCall, payFor, isConvoy, isTouring. Tipe: StyleId, Touring, Break, Invite, Convoy
- **`tow.ts`** (10 KB). The tow truck. Somebody's car broke down in town: find the quickest way there, put it on the hook, and bring it home. The map of a call follows from the player's own number, so only that number, the truck and the stars are saved.
  Ekspor: TOW, trucks, towRanks, towWait, towRank, newTow, streetAt, nextTo, minutes, cityFor, callOf, callNow, towCalls, HOOK, hooked, judgeTow, towPay, personOf, thanksOf, seatName. Tipe: Tow, Street, City, Call, Leg, TowResult
- **`trail.ts`** (10 KB). The map adventure. The map, its roads and its prizes all follow from the season number, and the season follows from the clock, so everybody has the same map at the same time without a server.
  Ekspor: seasonOf, blocks, block, crosses, CLEAR, needleAt, greens, isHit, GOODS, boughtKey, goodsAt, trailOf, trailNow. Tipe: Stop, Trail, BlockId, Block, GoodId, Good, Pack
- **`travel.ts`** (15 KB). The travel business: your own vans take people from Jakarta to Bandung and back. The office starts with one Elf; the profit opens more vans and the Hiace. What kind of day it is, the promos and the people on a trip follow from the calendar and the seed, so only the vans and the queues are saved.
  Ekspor: cities, across, kinds, costOf, TRAVEL, spots, wib, startOf, easter, holidayOn, days, cuts, PROMO_DAYS, promoOn, dayInfo, calendar, newTravel, ranks, rankOf, waiting, fareOf, fewest, offerOf, stories, depart, profitOf, arrived, travelCalls, isTravel. Tipe: CityId, VanKind, DayKind, Promo, DayInfo, Trip, Van, Travel, Offer, TravelResult
- **`trucks.ts`** (18 KB). Nadh Truck: trucks for hire. The business starts with one truck, a Colt L300 pickup. Every rental brings money, and with money you trade up: nothing else is asked, as the owner wants it. The same truck gets another body for every job: an open bed, a box, a cage for animals, or a kitchen. What people ask for follows from the …
  Ekspor: truckKinds, truckStep, HAUL, truckBays, inGems, truckCost, ROW, bodies, isFood, isBig, bodyName, truckJobs, truckJob, truckRanks, truckRank, newFleet, truckCount, truckOrders, nextHauls, truckOffer, truckStories, truckOut, haulProfit, trucksBack, truckCalls, isFleet. Tipe: TruckKind, TruckBody, TruckJobId, Haul, Truck, Fleet, TruckOrder, FleetResult
- **`versions.ts`** (141 KB). 
  Ekspor: versions. Tipe: Version
- **`vip.ts`** (3 KB). VIP: a rank for what you spend in the game. Only coins and gems count, there is no real money anywhere.
  Ekspor: VIP, NO_VIP, vips, MAX_VIP, vipLevel, vipNow, vipPay, vipGifts, spentOn. Tipe: Vip, VipLevel
- **`volt.ts`** (41 KB). The car electrics specialist: ten bays, one, two or three people on each car, more than thirty kinds of electrical work, and lamps of many brands for customers and for the player's own cars. The owner of the game asked for ten cars at once, crews that follow the crowd, promotions on days that come by chance, bills for taxes, …
  Ekspor: VOLT, voltRoles, lamps, lampOf, tiers, brands, brandOf, makersOf, services, workOf, works, canGet, gears, gearOf, crews, voltRanks, voltRank, newVolt, promos, promoOf, promoDay, promoOn, promosAhead, cutFor, crowdAt, crowdLevel, comer, queueOf, roleCrew, speedOf, bestOf, quote, starsFor, freeBays, handsOf, freeHands, roomFor, crewFor, startJobs, doneJobs, tillOf, takings, runShop, emptyTill, costsOf, settleVolt, voltBooks, voltCalls, withLamp, glowOf, glowName, lampWorth, topLamps, lampLook, isCarLamps, isVolt. Tipe: RoleId, Staff, LampId, Lamp, Tier, BrandId, Brand, ToolId, ServiceId, Service, WorkId, GearId, Crew, Job, Till, Use, VoltShop, PromoId, Promo, Customer, VoltResult, CarLamps
- **`wash.ts`** (1 KB). Washing your own cars. Driving makes a car dirty, and washing it by hand pays a little. Nobody has to: a dirty car drives just as well.
  Ekspor: WASH, isWet, mud, dirtLevel, canWash, washPay
- **`works.ts`** (7 KB). The vehicles of your businesses. They are yours too, also while somebody rents them, so they stand in the business garage, in your collection and in the gallery, each with its own type. A coach on the road is the one exception: its place in the hall stays empty until it is back, as the owner of the game asked. It is still in …
  Ekspor: workTypes, workType, works, workOf, fleetOf, whereIs, knownWorks, inHall. Tipe: WorkType, Work, Owned, Where

## Aksi (263)

Dipanggil lewat `run(state, aksi, input, now)`. `now` adalah milidetik. Hasilnya `{ state, ...Outcome }`, atau melempar `GameError(kode)`.

| Baris | Aksi | Input | Keterangan |
|---|---|---|---|
| 726 | `startJob` | `{ id: string; job: string; bay: string; crew?: string }` |  |
| 738 | `collect` | `{ run: string }` | Pays for finished work, or clears spoiled work for nothing. |
| 749 | `hire` | `{ worker: string }` | Employees are paid once and stay. |
| 753 | `finishNow` | `{ run: string }` |  |
| 758 | `buyCar` | `{ id: string; model: string }` |  |
| 766 | `evBuy` | `{ id: string; model: string; price?: number }` | `price` is what the player saw. |
| 772 | `gasBuy` | `{ id: string; dealer: string; model: string; price: number }` | A new car from a petrol dealer or a sports car dealer, on a day when it is on show. `price` is what the player saw. |
| 778 | `testDrive` | `{ dealer: string; model: string; left: number }` | A test drive begins. The petrol dealers count them. `left` is what the player saw, so a second press is not a second drive. |
| 782 | `dealerBuy` | `{ id: string; model: string; paint: string; price?: number }` |  |
| 789 | `junkDig` | `{ id: string; seed: number; free: boolean }` | One search in the scrap heaps. A few a day are free, some more cost coins. |
| 796 | `junkBuy` | `{ id: string; wreck: string }` |  |
| 802 | `junkFit` | `{ car: string; kind?: PartKind }` | Puts every part of one kind that lies on the rack on the car, or of all kinds. |
| 809 | `junkSwap` | `{ kind: PartKind; have: number }` | Two parts nobody needs for one you do. `have` is how many of that kind you had, so a second click changes nothing. |
| 817 | `junkSell` | `{}` | Sells what no wreck of yours needs. |
| 821 | `junkDone` | `{ car: string; paint: string }` | The last step: a coat of paint, and it drives out as your own car. |
| 827 | `dealerService` | `{ dealer: string; car: string; parts: cat.CareId[]; total: number }` | Service at a dealer: dearer than the workshop, but done at once. `total` is what the player saw. |
| 833 | `dealerTrade` | `{ id: string; dealer: string; car: string; model: string; paint: string; pay: number }` | Your car and coins for one that the dealer has today. The new one takes the place of the old one. `pay` is what the player saw. |
| 842 | `fairTicket` | `{ price: number }` | A ticket to the motor show for today. `price` is what the player saw. |
| 844 | `fairBuy` | `{ id: string; booth: string; model: string; price: number }` | A car from a booth of the motor show, with a souvenir. `price` is what the player saw. |
| 850 | `fairTrade` | `{ id: string; booth: string; car: string; model: string; pay: number }` | The same, with your car in part payment. It works like at a dealer. |
| 858 | `fairQuiz` | `{ booth: string; picks: number[] }` | The quiz of a booth. Every booth once in a show, a few a day, and there is always a prize. `picks` are the answers. |
| 866 | `fairDrive` | `{ booth: string }` | Starts the long test drive of a coupon. |
| 868 | `takeBrochure` | `{ brand: string; place: BrochureItem["place"] }` | Puts today's price list of a brand in the bag. It takes the place of an older one from the same place. |
| 872 | `dropBrochure` | `{ brand: string; place: BrochureItem["place"] }` |  |
| 874 | `meetSecret` | `{ who: string; spot: Visit }` | A first talk with the rare guest who is here now. After it you may keep the number. |
| 879 | `saveContact` | `{ who: string }` | Keeps the number of somebody you know. |
| 885 | `seeSecret` | `{ who: string }` | You are in the garage of a rare friend. It counts once a day. |
| 890 | `stampSecret` | `{ who: string }` | The souvenir stamp of that garage, once each. |
| 895 | `hrdSeen` | `{}` | The report of this month was read. |
| 897 | `hrdOffer` | `{ brand: string; who: number; pay: number; left: number }` | An offer to somebody who applies at a dealer. `left` is how many tries the player saw, so a second press is not a second offer. |
| 902 | `hrdRaise` | `{ brand: string; who: number; by: number }` | Asks the office for a raise. Once a month for each person. |
| 906 | `fairJoin` | `{}` | Joins the crew of this year's show. |
| 908 | `fairShift` | `{ id: string; seed: number }` | A shift begins. One that was left halfway goes on where it was, so it cannot be drawn again. |
| 913 | `fairPay` | `{ id: string; picks: number[] }` | The end of a shift. `picks` are the booths you sent the visitors to; the engine counts who was happy. |
| 917 | `sellCar` | `{ car: string }` |  |
| 921 | `marketBuy` | `{ id: string; model: string; price: number }` | `price` is what the player saw. When the market moved in between, nothing happens. |
| 927 | `marketSell` | `{ car: string; coins: number; credits: number }` |  |
| 932 | `auctionJoin` | `{ lot: string }` | Takes a seat at the sale of one car. It starts now, and every lot can be tried once. |
| 940 | `auctionBid` | `{ lot: string; amount: number }` | `amount` is what the button said. If somebody was quicker, nothing happens. The coins are taken now, and those of your last bid come back. |
| 946 | `auctionEnd` | `{ lot: string }` | After the hammer: the car is yours, or your coins come back. |
| 953 | `auctionSell` | `{ car: string; start: StartId; span: SpanId; seed: number }` | Brings a car of your own. It leaves the garage and stands in the hall until the sale is over. |
| 959 | `auctionCollect` | `{ car: string }` | Your sale is over: the coins without the share of the hall, or the car back. |
| 965 | `paint` | `{ car: string; hex: string; with: "coins" \| "credits" }` |  |
| 973 | `fitRim` | `{ car: string; rim: string }` | Buys a set of rims for this car if it does not have it yet, and puts it on. Exclusive ones cost gems and nothing else. |
| 981 | `fitPart` | `{ car: string; slot: cat.Slot; part: string }` | The same for every other slot. |
| 989 | `fitLivery` | `{ car: string; livery: string }` | Puts a livery on, or takes it off. A ready-made one is paid once and then fits every car in the garage. |
| 997 | `washCar` | `{ car: string }` | The washing itself is played in the window. A clean car pays nothing, so a second click does not either. |
| 1002 | `fitPlate` | `{ car: string; plate: string }` | Puts on a number plate, or takes it off. The letters are free, a look is paid once and then fits every car. |
| 1010 | `addPrint` | `{ car: string; print: Print; livery: string }` | A picture from the device. It is on the car at once, and costs nothing. |
| 1016 | `dropPrint` | `{ id: string }` | Throws a picture away. Cars that wear it show their paint again. |
| 1020 | `tuneUp` | `{ car: string; part: cat.TuneId; to: number }` | One part of the engine goes up a level. It is paid now and works once the time is up; until then the car drives as it was. |
| 1027 | `tuneRush` | `{ car: string }` | Gems instead of waiting, for the time that is left. |
| 1034 | `refuel` | `{ car: string; from: "pump" \| "can" \| "desk" \| Plug; speed?: SpeedId; gems?: boolean }` | Fills the tank, or as much of it as the coins allow. The jerrycan and the pump of a petrol dealer (`desk`) pour at once, the pump in town takes a while. An electric car … |
| 1049 | `service` | `{ car: string; parts: cat.CareId[] }` | Oil, spark plugs and the rest. Any of them can be done early. |
| 1056 | `insureCar` | `{ car: string; co: ins.CoId; days: ins.Days }` | Insurance for one car, or more time on it. A damaged car has to be fixed first, so nobody insures an accident that already happened. |
| 1063 | `fixCar` | `{ car: string; by: "claim" \| "shop" \| "home" }` | Puts a damaged car right: on the insurance, at the body shop for its full price, or at home for free. |
| 1071 | `rushCar` | `{ car: string }` | Gems, and the car is ready now. |
| 1077 | `buyToken` | `{ id: string; kwh: number }` | Buys an electricity token and puts it in the meter of the garage. |
| 1079 | `buyItem` | `{ id: string; item: string; gems?: boolean }` | `gems`: some things can be had for either money. |
| 1085 | `refitBay` | `{ bay: string; to: string }` | Turns a work bay into a special one where it stands. The old one is taken in at what it would sell for. |
| 1090 | `sellItem` | `{ item: string }` |  |
| 1095 | `emptyTill` | `{}` | Takes the coins out of everything that is full, all at once. |
| 1099 | `saveLayout` | `{ places: Record<string, Place \| null> }` |  |
| 1107 | `expand` | `{ to: number }` |  |
| 1112 | `openRace` | `{ id: string; car: string; rival: string; practice: boolean; seed: number }` |  |
| 1129 | `pickPit` | `{ team: string[] }` | Picks who comes along to races. |
| 1131 | `refuseDare` | `{ n: number }` | No thanks. Somebody else comes by later, and it costs nothing. |
| 1133 | `beginStory` | `{ seed: number }` | Opens the book. From here on the races of this player are fixed. |
| 1134 | `seasonGift` | `{}` |  |
| 1137 | `seasonTask` | `{ task: string }` |  |
| 1141 | `seasonItem` | `{ id: string; item: string }` |  |
| 1147 | `partyPrize` | `{ at: number; id: string; car?: string }` | One prize on the road of the New Year party. The last one is a car of your choice. What you reached stays yours after the event. |
| 1155 | `partyMidnight` | `{}` | The gift that waits when the year begins. |
| 1157 | `partyShow` | `{ day: string; presses: (number \| null)[] }` | The fireworks show of the day. What the player lit is judged here. |
| 1162 | `seasonRest` | `{}` | Trades what is left of an event that ended. |
| 1164 | `shareGarage` | `{ card: string }` | Remembers the id on your file. The file itself is made on the screen and sent by you. |
| 1166 | `keepPal` | `{ pal: Pal }` | Keeps the garage of a friend. A newer file of the same friend takes the place of the old one. |
| 1170 | `dropPal` | `{ id: string }` |  |
| 1172 | `help` | `{ neighbor: string; chore: string }` | One chore in a neighbor's garage. The last one of the day counts as a day of help, and some of those bring a gift. |
| 1181 | `sendGift` | `{ id: string; who: string; gift: string; paper: PaperId; ribbon: RibbonId }` | A gift for a neighbor: one a day for everybody, and three a day in all. `id` is for the keepsake, if this one brings it. |
| 1191 | `openBet` | `{ id: string; car: string; rival: string; seed: number }` | Puts a car up against one of the three owners of the week. `finishRace` settles it. |
| 1199 | `resumeBet` | `{ id: string }` | A race that was cut off may be run once more: the same car, rival and luck. |
| 1203 | `forfeitBet` | `{ id: string }` |  |
| 1205 | `changeTires` | `{ id: string; cls: string; ms: number; slips: number }` | The tire change itself is played in the window, see tires.ts. After the last paid one of a day it is for the record only. |
| 1214 | `startDrift` | `{ id: string; track: string; car: string; seed: number }` | Drives a car to the start of a drift course. The fuel is gone, and so is a run that was not finished. |
| 1219 | `finishDrift` | `{ id: string; moves: number[] }` | Drives the run again from the moments the pedal moved, and pays for the place among the four. |
| 1229 | `startOval` | `{ id: string; oval: string; car: string; seed: number }` | Puts a car on the grid of an oval. The fuel is gone, and so is a race that was not finished. |
| 1234 | `finishOval` | `{ id: string; moves: number[] }` | Drives the race again from everything that was pressed, and pays for the place among the eight. |
| 1244 | `nascarBuy` | `{ id: string; model: string }` | Buys a stock car. The cheapest one comes first, and the gold ones are never sold. |
| 1249 | `nascarUp` | `{ car: string; part: nc.UpId; to: number }` | The next level of one upgrade. `to` keeps a double click from buying two. |
| 1253 | `nascarHire` | `{ role: nc.RoleId; to: number }` | A better person for one place in the pits. |
| 1255 | `nascarCoach` | `{ id: string }` | Takes on a coach, in the place of the last one, or none when `id` is empty. |
| 1257 | `nascarStart` | `{ id: string; d: nc.Diff; car: string; seed: number }` | Pays for the next round of a championship. A race that is still open is driven first, and costs nothing again. |
| 1262 | `nascarFinish` | `{ id: string; moves: number[] }` | Drives the race again from everything that was pressed, writes it into the table, and pays. |
| 1275 | `f1Buy` | `{ id: string; model: string }` | Buys a formula car. Any of the eleven opens the career, and the one of a world champion is never sold. |
| 1280 | `f1Up` | `{ car: string; part: fo.F1UpId; to: number }` | The next level of one upgrade of a formula car. `to` keeps a double click from buying two. |
| 1284 | `f1Start` | `{ id: string; d: fo.F1Diff; car: string; seed: number }` | Pays the crew, the pits, the transport and the care for the next round. A race that is still open is driven first, and costs nothing again. |
| 1289 | `f1Finish` | `{ id: string; moves: number[] }` | Drives the race again from everything that was pressed, writes it into the table, and pays. |
| 1300 | `renameShop` | `{ id: NameId; name: string }` | Gives a business a name of its own for gems. An empty one takes it back, for free. |
| 1305 | `fillShelf` | `{ shop: ShopId; good?: string }` | Fills the shelf: one kind of goods, or without \`good\` everything there is money for. |
| 1310 | `takeTill` | `{ shop: ShopId }` |  |
| 1312 | `startChore` | `{ shop: ShopId; id: string }` | One of the three small jobs of the day. |
| 1316 | `endChore` | `{ shop: ShopId; id: string }` |  |
| 1320 | `answerArisan` | `{ n: number; yes: boolean }` | Yes or no to a group that saves together. |
| 1322 | `drawArisan` | `{ n: number; round: number }` | Pays the dues of this round, and a name comes out of the jar. |
| 1329 | `answerTouring` | `{ key: string; yes?: { id: string; car: string; style: StyleId } }` | Yes or no to a road trip on a long holiday. |
| 1335 | `buyLand` | `{ id: LandId; seed: number; gems?: boolean }` | Buys the plot of a business in town. From then on its building stands on the map. |
| 1337 | `rushLand` | `{ id: LandId }` | The builders finish at once, for gems. |
| 1339 | `departVan` | `{ van: number }` | Sends a travel van to the other city with the people who wait there now. |
| 1350 | `buyVan` | `{ to: number }` | One more Elf. The profit so far decides whether the business can carry it. |
| 1352 | `upgradeVan` | `{ van: number }` | Trades an Elf that stands still for a Hiace. |
| 1354 | `startWash` | `{ ids: number[]; crew: cw.Crew }` | Brings these customers into the free bays, one or up to ten, with so many workers on each car. Asking again for somebody who was served does nothing. |
| 1366 | `payWashBill` | `{ meter: number }` | Pays the electricity bill, or as much of it as there are coins for. `meter` is what the player saw, so a double click pays once. |
| 1368 | `startAudio` | `{ id: number; brand: au.BrandId; by: number }` | Fits something in the car of somebody who waits. `by` is who does it, 0 for the player. Asking again for somebody who was served does nothing. |
| 1381 | `fitAudio` | `{ car: string; item: au.ItemId; brand: au.BrandId; by: number }` | New audio for a car of your own, at the price of the parts. The car stays in the shop until it is done. |
| 1387 | `payAudioBill` | `{ week: number }` |  |
| 1389 | `startInterior` | `{ id: number; material: ti.MaterialId; by: number }` | Does up the car of somebody who waits, in the color they asked for. Everything here works as in the audio shop. |
| 1401 | `fitInterior` | `{ car: string; part: ti.PartId; material: ti.MaterialId; color: ti.ColorId; by: number; gems?: boolean }` | A new part for the cabin of a car of your own, in a color you choose, for coins or gems. The car stays in the shop until it is done. |
| 1407 | `payInteriorBill` | `{ week: number }` |  |
| 1409 | `startAc` | `{ ids: number[]; crew: ac.Crew }` | Brings these customers into the free bays, one or up to twenty, with so many people on each vehicle. Asking again for somebody who was served does nothing. |
| 1414 | `setAc` | `{ run: boolean; crew: 0 \| ac.Crew }` | Whether the shop works by itself, and how many people it puts on each vehicle then. |
| 1422 | `payAcBill` | `{ week: number }` |  |
| 1424 | `startVolt` | `{ ids: number[]; crew: vt.Crew }` | Brings these customers into the free bays of the electrics shop, one or up to ten, with so many people on each car. |
| 1429 | `setVolt` | `{ run: boolean; crew: 0 \| vt.Crew }` | Whether the shop works by itself, and how many people it puts on each car then. |
| 1437 | `fitLamp` | `{ car: string; lamp: vt.LampId; brand: vt.BrandId; crew: vt.Crew }` | New lamps for a car of your own. The exclusive ones cost gems, all others coins. The car stays in the shop until it is done. |
| 1444 | `buyGear` | `{ id: vt.GearId }` | An exclusive tool for the shop, for gems only. |
| 1446 | `startRepair` | `{ ids: number[]; crew: rp.Crew }` | The car workshop: one vehicle or ten at once. |
| 1450 | `setRepair` | `{ run: boolean; crew: 0 \| rp.Crew; batch: number }` |  |
| 1457 | `chargeShop` | `{ id: string; kwh: number }` | A token for the prepaid meter. `kwh` 0 is the free one for whoever sits in the dark without coins. |
| 1462 | `repairBonus` | `{ on: boolean }` |  |
| 1463 | `viewComplaint` | `{ id: number }` |  |
| 1465 | `judgeComplaint` | `{ id: number; how: rp.Verdict }` | The boss decides about a complaint. |
| 1470 | `payRepairBill` | `{ week: number }` |  |
| 1471 | `payVoltBill` | `{ week: number }` |  |
| 1473 | `postJob` | `{ id: LandId; role: string; rate: number; web: boolean }` | Puts an advertisement out for one kind of work, on the board for free or on the internet for coins. |
| 1476 | `closeJob` | `{ id: LandId; role: string }` |  |
| 1478 | `meetStaff` | `{ id: LandId; who: number }` | An interview: from then on you know how good they really are. |
| 1480 | `offerStaff` | `{ id: LandId; who: number; pay: number; n: number }` | One offer. `n` is how often you asked before, so a double click asks once. |
| 1485 | `keepStaff` | `{ id: LandId; who: number; by: number }` | One try to keep somebody who gave notice, for more pay. |
| 1486 | `answerStaff` | `{ id: LandId; who: number; how: "yes" \| "half" \| "no" }` |  |
| 1489 | `raiseStaff` | `{ id: LandId; who: number; by: number }` | More pay before anybody has to ask. |
| 1490 | `bonusStaff` | `{ id: LandId; who: number; by: number }` |  |
| 1491 | `fireStaff` | `{ id: LandId; who: number }` |  |
| 1492 | `payWages` | `{ id: st.PlainId; week: number }` |  |
| 1495 | `askSide` | `{ offer: string; ask: sj.AskId; n: number }` | Asks for a side job at one of four pays. `n` is how often this offer was asked before, so a double click asks once. |
| 1504 | `takeSide` | `{ offer: string }` | Takes the lower pay they offered after a no. |
| 1510 | `payTax` | `{ week: number }` |  |
| 1512 | `autoPay` | `{ what: BillKey \| "tax" \| "hr"; on: boolean }` | Whether bills, wages or taxes are paid by themselves. |
| 1514 | `passAngkots` | `{ n: number }` | Four other requests for an angkot. Free, and as often as you like. |
| 1516 | `buyAngkot` | `{ to: number; kind: ak.AngkotKind; gems?: boolean }` | One more angkot of any model for the next free place, for coins or for gems. |
| 1521 | `upgradeAngkot` | `{ car: number; from: ak.AngkotKind; to: ak.AngkotKind; gems?: boolean }` | Trades an angkot that stands still for a better model, for the difference in coins or in gems. |
| 1526 | `rentAngkot` | `{ n: number; pick: number; car: number }` | Rents one out for one of the four requests. |
| 1536 | `buyBus` | `{ to: number; kind: string; gems?: boolean }` | One more coach of any body on any chassis for the next free place of its fleet, for coins or for gems. It is delivered in Jakarta with a full tank or battery. `to` is … |
| 1541 | `upgradeBus` | `{ bus: number; from: string; to: string; gems?: boolean }` | Trades a coach that stands still for a dearer one of the same fleet, for the difference in coins or in gems. It keeps its number, its livery and its town. |
| 1546 | `paintBus` | `{ bus: number; skin: bu.SkinId }` | Another livery, free and as often as you like, but not on the road. |
| 1548 | `departBuses` | `{ line: bu.LineId; buses: number[] }` | Sends one or many coaches out together, from both ends of a line if you like. |
| 1553 | `fillBuses` | `{ buses: number[] }` | Fills the tanks or the batteries of these coaches, and takes only what is missing. What is full already costs nothing. |
| 1555 | `collectBuses` | `{ fuel?: ak.Fuel }` | The money of every coach that came in, or only of one fleet. It now stands where it went. |
| 1561 | `passTrucks` | `{ n: number }` | Four other requests for a truck. Free, and as often as you like. |
| 1563 | `buyTruck` | `{ to: number; gems?: boolean }` | Another Colt L300 for the next free place in the yard of Nadh Truck, for coins or for gems. The first one is there from the start. |
| 1565 | `upgradeTruck` | `{ car: number; to: tk.TruckKind; gems?: boolean }` | Trades a truck that stands still for the next one of the ladder, for coins or for gems. |
| 1570 | `rentTruck` | `{ n: number; pick: number; car: number }` | Rents a truck out for one of the four requests, with the body that the work needs. |
| 1580 | `passAid` | `{ n: number }` | Three other requests for an ambulance. Free, and as often as you like. |
| 1582 | `buyAmbulance` | `{ to: number }` | A Colt L300 for the next free place in the yard. The first one takes nothing but money. |
| 1584 | `upgradeAmbulance` | `{ car: number; to: am.AidKind }` | Trades an ambulance that stands still for the next one of the ladder. |
| 1589 | `rentAmbulance` | `{ n: number; pick: number; car: number }` | Rents an ambulance out for one of the three requests. |
| 1599 | `passTaxi` | `{ n: number }` | Three other people who want a ride. Free, and as often as you like. |
| 1601 | `finishTaxi` | `{ n: number; pick: number; moves: number[] }` | A taxi ride that reached its end. The whole ride is driven again from the keys, and one where the passenger got out is never sent. |
| 1610 | `finishLesson` | `{ n: number; lesson: string; moves: number[] }` | A driving lesson that was passed. The whole drive is done again from the keys, and a lesson that went wrong is never sent. |
| 1618 | `finishDyno` | `{ n: number; car: string; held: number }` | A car was on the rollers and the gas was held for so many ticks. It costs nothing, so a bad try is only a try. |
| 1628 | `startStrip` | `{ id: string; strip: string; car: string; seed: number }` | Puts a car on the line for a race over a distance. The fuel is gone, and so is a race that was not finished. |
| 1633 | `finishStrip` | `{ id: string; moves: number[] }` | The moments something was pressed. The race is driven again from them. |
| 1644 | `startQuiz` | `{ id: string; seed: number; sound: boolean }` | Opens a quiz. It uses up one of today at once, and stays open until the last answer. After the paid ones of a day it is practice. |
| 1651 | `helpQuiz` | `{ id: string; help: Help }` | Each help works once in a quiz, for the question that is asked now. |
| 1655 | `answerQuiz` | `{ id: string; n: number; pick: number }` | One answer, from 0 to 3, or -1 when the time ran out. The last one ends the quiz and pays. |
| 1666 | `startShow` | `{ id: string; film: string; seed: number }` | Borrows a film and opens the gate. The show stays open until it is finished, also when the window closes. |
| 1673 | `endShow` | `{ id: string; spots: number[]; served: number[] }` | The film is over. `spots` is where every guest stood, `served` the orders that arrived in time. |
| 1682 | `growCinema` | `{ id: UpId; to: number }` | One step more for the lot, the screen or the snack stand. Not while the cars are on the lot. |
| 1687 | `claimSet` | `{ set: string }` | The reward for having had every car of a set. |
| 1692 | `openPot` | `{ id: string; table: string; car: string; seed: number }` | Pays the entry and drives the semifinal. The next race of the same knockout is `racePot`. |
| 1697 | `racePot` | `{ id: string; car: string; seed: number }` |  |
| 1699 | `resumePot` | `{ id: string }` | A race that was cut off may be run once more: the same car, rival and luck, and no new fuel. |
| 1704 | `leavePot` | `{}` | Leaves the coins to the others. |
| 1705 | `finishRace` | `{ id: string; inputs: RaceInputs }` |  |
| 1710 | `startPrix` | `{ id: string; cup: string; cars: string[]; seed: number }` | Every car of the team burns the fuel of a race. What they are and how strong is written down, so they are free again at once and a race that was cut off can go on. |
| 1719 | `finishPrix` | `{ id: string; pushes: (number \| null)[] }` | Runs the race again from the three moments the player pressed. `null` is a lap without a push. |
| 1730 | `claimMission` | `{ mission: string }` |  |
| 1736 | `claimChain` | `{ chain: string; step: number }` | Pays for one step of a story and opens the next. The last step also pays the bonus. |
| 1743 | `decorate` | `{ room: cat.RoomLook }` | Puts down a floor and a wall, and first buys whatever is new. |
| 1747 | `decorateLoft` | `{ room: cat.RoomLook }` | The same for the second floor. A floor or wall that was bought once is good for both. |
| 1749 | `buildLoft` | `{ to: number }` | Builds the second floor, or makes it bigger. |
| 1755 | `showUp` | `{ spot: string; id: string \| null }` | Puts a car or a thing on a place upstairs, wherever it was. What stood there goes to storage. Null only clears the place. |
| 1762 | `turnUp` | `{ spot: string; turn: Place["turn"] }` |  |
| 1764 | `startDelivery` | `{ id: string; delivery: string; car: string }` | Sends one of your cars out. The engine it has right now sets the time. |
| 1771 | `startTour` | `{ id: string; tour: string; car: string; guests: string[] }` | Takes passengers on a long trip. The fares are fixed by the car as it leaves. |
| 1779 | `rentOut` | `{ id: string; ask: string; car: string; coins: number }` | Hands a car to somebody at the counter. `coins` is what the player saw, so a car that got dirty meanwhile does not go for another price. |
| 1785 | `collectDelivery` | `{ trip: string }` |  |
| 1800 | `claimToday` | `{ mission: string }` | One of today's missions, or an extra for finishing several of them. |
| 1805 | `claimAllToday` | `{}` | Everything of today that is finished, in one go. |
| 1809 | `claimAllWeek` | `{ week: number }` |  |
| 1814 | `claimWeek` | `{ week: number; mission: string }` | The same for the week. `week` is the one the player saw. |
| 1819 | `claimWeekLeft` | `{}` | What was finished in an earlier week and never collected. |
| 1821 | `enterShow` | `{ day: string; car: string }` | `day` is what the player saw, so nobody enters tomorrow's show by surprise around midnight. |
| 1830 | `refuseMeet` | `{ n: number }` | Not today. The coffee shop stays open for whoever changes their mind. |
| 1832 | `joinMeet` | `{ n: number; car: string }` | `n` is the day the player saw. The car is back at once, but it used fuel, and the people there remember how it looked. |
| 1840 | `talk` | `{ who: string; topic: Topic }` | One talk with everybody, about one thing. |
| 1848 | `readLetter` | `{ id: string }` |  |
| 1850 | `takeMail` | `{ id?: string }` | Takes what is in one letter, or in all of them. |
| 1856 | `dropMail` | `{ id?: string }` | Throws away one letter, or everything that was read. What still holds a gift stays. |
| 1858 | `refuseExpo` | `{ n: number }` | No thanks. The hall stays open for whoever changes their mind. |
| 1860 | `enterExpo` | `{ n: number; car: string }` | Puts a car in the hall, or a better version of it. The hall keeps it as it looks now, and the car itself stays free to use. |
| 1866 | `claimExpo` | `{ n: number }` | After the last day. The place follows from the cars as they stood then. |
| 1870 | `claimGoal` | `{ week: number; at: number }` |  |
| 1874 | `claimLeague` | `{ week: number }` |  |
| 1879 | `claimDaily` | `{}` | The gift for coming back today, from the board of the week and now and then from the board of the month. |
| 1886 | `dress` | `{ look: cat.Look }` | Puts on a whole look, and first buys whatever in it is new. All or nothing. |
| 1894 | `setProfile` | `{ photo?: string; title?: string; car?: string }` | Photo, title and main car cost nothing. A frame is bought the first time. `with` is the price on the button, so nobody pays by surprise. |
| 1900 | `wearFrame` | `{ frame: string }` |  |
| 1906 | `ownPhoto` | `{ picture: string }` | The picture itself is already in the browser, see pictures.ts. |
| 1908 | `rename` | `{ name: string; cost: number }` | `cost` is what the button said. |
| 1913 | `seeTitles` | `{}` | The new titles were seen, so their dot goes away. |
| 1915 | `vipGift` | `{ level?: number }` | The gift of today, or the one-time gift of a level. |
| 1921 | `snap` | `{ id: string; shot: Shot }` | The picture itself never leaves the browser, see album-shelf.ts. This counts it and finds its places in the album. |
| 1926 | `openPlots` | `{ to: number }` | Opens the next row of plots in the business town. |
| 1931 | `buildBiz` | `{ plot: string; id: biz.BizId }` | Builds on an empty plot, one of each kind. |
| 1937 | `growBiz` | `{ plot: string; to: number }` | The next level. What is full is paid first, and what is half full stays half full until the builders are gone. |
| 1944 | `moveBiz` | `{ from: string; to: string }` | Carries a business to another plot. If one stands there, they trade places. |
| 1949 | `collectBiz` | `{}` | Takes the coins out of every business that is full. |
| 1951 | `claimRank` | `{ at: number }` | The gift for a new rank of the town, once. |
| 1956 | `driveCeleb` | `{ n: number; car: string }` | Drives the special guest who is waiting. `n` is the one the player saw. |
| 1965 | `waveCeleb` | `{ n: number }` | Not this time. Somebody else comes a little later, and it costs nothing. |
| 1967 | `finishBuild` | `{ n: number; picks: string[]; hits: number[] }` | An engine is whole and runs. What the player picked and pressed is judged here. |
| 1975 | `skipBuild` | `{ n: number }` | Somebody else may build it. The next one comes soon, and it costs nothing. |
| 1977 | `buyTow` | `{ to: number }` | The first tow truck, or the next better one. |
| 1979 | `finishTow` | `{ n: number; out: number[]; home: number[]; hits: number[] }` | Brings the car home. The ways and the presses are what the player did; what they are worth is found here. |
| 1987 | `skipTow` | `{ n: number }` | Somebody else can help them. The next call comes soon, and it costs nothing. |
| 1989 | `openDream` | `{ id: string; memory: boolean }` | A neighbor leaves a car with you. With `memory` the picture closes after a while. |
| 1994 | `dressDream` | `{ id: string; key: DreamKey; to: string }` | Another color or part on that car. The parts are the neighbor's, so it is free. |
| 1996 | `peekDream` | `{ id: string }` | One more look at the picture in the memory game. |
| 1998 | `hintDream` | `{ id: string }` | Points at a part that is wrong. That costs the third star, also when everything was right already. |
| 2000 | `showDream` | `{ id: string }` | The neighbor compares the car with the picture. With too many mistakes you simply go on. |
| 2008 | `buySticker` | `{ id: string; coins?: number; credits?: number }` | A sticker from a souvenir shop. The last one of a shop brings a gift. |
| 2016 | `stickBoard` | `{ board: Board; list: Stuck[] }` | Everything on the garage door or the toolbox, from the bottom to the top. |
| 2020 | `leaveDream` | `{}` | The neighbor takes the car home as it is. It costs nothing, and the dream comes back later. |
| 2022 | `visit` | `{ place: string }` | You went to a place in town. The exhibition counts when a car is entered, not by looking in. |
| 2026 | `stamp` | `{ places: string[] }` | Presses stamps into the passport, one or all that wait. Every stamp pays once. |
| 2032 | `claimStamps` | `{ page: string }` | The reward of a page with all its stamps, once. |
| 2037 | `claimPage` | `{ page: string }` | The reward of a full page, once. |
| 2042 | `swapGems` | `{ have: number }` | One gem for coins. `have` is what the player saw, so a repeated click does nothing. |
| 2047 | `openChest` | `{ id: string; seed: number }` | `free` is what the player saw on the button, so nobody pays by surprise around midnight. |
| 2053 | `openBox` | `{ id: string; seed: number; free: boolean }` |  |
| 2067 | `spin` | `{ id: string; box: SpinBoxId; seed: number }` | Pays for a spin of the Mystery Box. The car is drawn right here and waits until it is claimed or traded for another spin. |
| 2073 | `spinAgain` | `{ id: string; turn: number; seed: number }` | Gives the car back for another spin. `turn` is the spin the player looked at, so a repeated click pays once. |
| 2077 | `claimSpin` | `{ id: string }` |  |
| 2082 | `gacha` | `{ id: string; pay: Pay; seed: number }` | One pull of the gacha, for coins or for gems. The car is drawn and given right here, so closing the game during the show loses nothing. |
| 2089 | `signSponsor` | `{ brand: string; week: number; car: string }` | Signs one of the three offers of this week and puts the sticker on a car. |
| 2097 | `moveSponsor` | `{ deal: string; car: string }` | Puts the sticker on another car. What was reached this week stays. |
| 2102 | `claimSponsor` | `{ deal: string; week: number }` | The pay of a week. `week` is the one the player saw, so a second click pays nothing. After the last week the contract is done. |
| 2108 | `quitSponsor` | `{ deal: string }` | Stops early. Nothing has to be paid back, but the brand only comes again in another week. |
| 2114 | `travel` | `{ season: number; step: number; pick: number; car: string }` | One step on the map adventure. The season and the step say which click this is, so it never counts twice. |
| 2121 | `clearBlock` | `{ season: number; step: number; pick: number; car: string; how: Way; presses?: number[] }` | Past something that lies on the road: straight over it, with a tow rope, by hand, or the long way around. By hand, `presses` are the ms from the start of each round, … |
| 2136 | `trailBuy` | `{ season: number; step: number; good: GoodId; price: number; id: string }` | Buys one thing in the shop you stand at. Each of the three is there once. `id` is for the piece for the garage. |
| 2143 | `skipTutorial` | `{}` |  |

## Kode kesalahan

"power_out" \| "biz_name" \| "talk_over" \| "wage_pay" \| "chore_busy" \| "shelf_full" \| "arisan_wait" \| "invite_gone" \| "f1_first" \| "f1_open" \| "nascar_first" \| "nascar_open" \| "trials" \| "quiz_done" \| "hrd_budget" \| "hrd_talked" \| "fair_ticket" \| "fair_closed" \| "fair_booth" \| "not_here" \| "trade_up" \| "ev_tires" \| "gas_tires" \| "kind" \| "ev_livery" \| "ev_fuel" \| "no_charger" \| "plugs" \| "token" \| "damaged" \| "insured" \| "not_covered" \| "truck_need" \| "angkot_need" \| "wash_gone" \| "audio_gone" \| "audio_full" \| "audio_bill" \| "ac_full" \| "side_busy" \| "side_wait" \| "wash_full" \| "wash_power" \| "bus_line" \| "bus_place" \| "bus_empty" \| "aid_need" \| "aid_rentals" \| "land" \| "building" \| "travel_few" \| "travel_profit" \| "block" \| "quiz_open" \| "cinema_day" \| "cinema_open" \| "sponsors" \| "sponsor_car" \| "sticker_others" \| "dream_day" \| "dream_open" \| "pot_day" \| "pot_open" \| "power" \| "team" \| "coins" \| "ended" \| "credits" \| "level" \| "workers" \| "bay_busy" \| "no_bay" \| "not_ready" \| "gone" \| "busy" \| "last_car" \| "layout" \| "no_room" \| "max" \| "color" \| "name" \| "claimed" \| "race" \| "fuel" \| "shop" \| "care" \| "engine_max" \| "tuning" \| "tutorial" \| "crew" \| "seats" \| "bet" \| "worth" \| "pals" \| "tokens" \| "price" \| "spin" \| "prints" \| "dealer" \| "yard" \| "parts" \| "projects" \| "outbid" \| "sale" \| "sales" \| "meet" \| "wish"

Teks dua bahasanya ada di `messages` pada `store.tsx`.

## Kejadian yang dihitung (EventName)

"name_changed" \| "goods_filled" \| "till_taken" \| "shop_task" \| "arisan_draw" \| "arisan_won" \| "touring_done" \| "ac_done" \| "ac_bus" \| "ac_promo" \| "ac_hired" \| "volt_done" \| "volt_lamp" \| "volt_ev" \| "volt_fitted" \| "volt_gear" \| "repair_done" \| "repair_big" \| "repair_judged" \| "staff_bonus" \| "staff_hired" \| "staff_kept" \| "payday" \| "side_done" \| "side_deal" \| "interior_done" \| "interior_fitted" \| "audio_done" \| "audio_fitted" \| "tax_paid" \| "f1_run" \| "f1_podium" \| "f1_won" \| "f1_title" \| "nascar_run" \| "nascar_podium" \| "nascar_won" \| "nascar_title" \| "secret_met" \| "contact_saved" \| "secret_visited" \| "fair_quiz" \| "hrd_hired" \| "fair_bought" \| "fair_shift" \| "dealer_served" \| "car_traded" \| "carwash_done" \| "bus_trip" \| "angkot_rented" \| "ev_charged" \| "car_insured" \| "claim_paid" \| "truck_rented" \| "food_truck" \| "truck_upgraded" \| "ambulance_rented" \| "ambulance_upgraded" \| "travel_trip" \| "travel_full" \| "taxi_ride" \| "taxi_perfect" \| "lesson_done" \| "lesson_perfect" \| "license_earned" \| "dyno_run" \| "dyno_perfect" \| "strip_run" \| "strip_won" \| "engine_built" \| "engine_perfect" \| "tow_done" \| "tow_perfect" \| "car_rented" \| "chore_done" \| "chest_opened" \| "junk_dug" \| "bay_special" \| "special_job" \| "oval_run" \| "oval_won" \| "oval_podium" \| "pit_perfect" \| "duel_run" \| "duel_won" \| "block_cleared" \| "trail_shop" \| "gift_sent" \| "gift_loved" \| "gift_bow" \| "drift_run" \| "drift_won" \| "drift_perfect" \| "quiz_done" \| "quiz_right" \| "quiz_perfect" \| "show_done" \| "show_full" \| "snack_sold" \| "sponsor_signed" \| "sponsor_paid" \| "sponsor_done" \| "sticker_bought" \| "sticker_shop" \| "sticker_stuck" \| "dream_done" \| "dream_perfect" \| "dream_memory" \| "celeb_ride" \| "celeb_perfect" \| "biz_built" \| "biz_grown" \| "biz_collected" \| "stamp_made" \| "passport_page" \| "car_photo" \| "album_page" \| "tires_changed" \| "tires_gold" \| "set_done" \| "pot_entered" \| "pot_won" \| "champ_race" \| "champ_podium" \| "champ_won" \| "prix_won" \| "prix_cup" \| "meet_joined" \| "friend_made" \| "auction_won" \| "auction_sold" \| "pit_raced" \| "car_washed" \| "quick_collected" \| "plate_on" \| "job_started" \| "job_collected" \| "car_bought" \| "car_painted" \| "item_bought" \| "garage_expanded" \| "race_run" \| "race_won" \| "rim_bought" \| "part_bought" \| "livery_on" \| "engine_upgraded" \| "delivery_done" \| "street_won" \| "spot_cleared" \| "perfect_shift" \| "clothes_bought" \| "style_bought" \| "photo_taken" \| "box_opened" \| "trail_step" \| "trail_done" \| "crew_hired" \| "tour_done" \| "show_joined" \| "show_won" \| "bet_won" \| "neighbor_helped" \| "garage_shared" \| "season_item" \| "daily_done" \| "story_won" \| "story_chapter" \| "car_restored"

## Outcome

```ts
export type Outcome = { /** What the workshop brought in. */ repair?: rp.RepairResult; /** How a complaint ended. */ judged?: { right: boolean; real: boolean; level: number; paid: number };
```

## State (engine.ts baris 118)

```ts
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
```
