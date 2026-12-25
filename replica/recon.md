# Recon map: Car Town, browser edition (web)

Scope (proposed, not yet confirmed): the core loop. Garage, timed jobs, car shop, paint, the short race, levels and missions.
For (proposed, not yet confirmed): a garage game with real cars, under its own name, not a "Car Town" re-release.
Date: 2026-12-25

## How far to trust this map

**Nobody has looked at the running game for this map.** cartown.fbgamesweb.com answered 403 Forbidden to this session's browser, including for robots.txt, and I did not try to get around it. Facts come from search-engine extracts of public pages, not from the pages themselves. There are no screenshots, and layouts are not recorded.

Evidence tags:
- **[B]** browser edition: search extract of a page on fbgamesweb.com
- **[O]** 2010 Facebook original: search extract of a fan wiki, guide or press article. May not apply to the browser edition.
- **[G]** my guess

## What the target is

- A free beta by "FB Games", which says it is independent and not affiliated with Cie Games, Facebook or Meta. [B]
- It recreates Car Town, the Cie Games Facebook game from July 2010 that closed on 29 August 2014. [O]
- No terms of service or privacy page turned up in search. **Read the terms while signed in before building a competing product.**

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | target home page | https://cartown.fbgamesweb.com/?lang=en | 403 direct; search extract only |
| 2 | target guide | https://cartown.fbgamesweb.com/how-to-play | extract only; the richest source, open this first |
| 3 | target versions | https://cartown.fbgamesweb.com/versions | extract only |
| 4 | target leaderboards | https://cartown.fbgamesweb.com/leaderboards | extract only |
| 5 | target support | https://cartown.fbgamesweb.com/support | extract only |
| 6 | operator's game page | https://fbgamesweb.com/en/car-town/ | extract only |
| 7 | operator's mobile page | https://fbgamesweb.com/en/car-town-mobile-android-iphone/ | extract only |
| 8 | fan wiki, original game | https://cartown.fandom.com/wiki/Car_Town_Wiki | extracts: Work Bays, Service Menu, Race, Level, Pink Slips |
| 9 | player guide, original game | https://www.supercheats.com/guides/car-town/garage | extracts: jobs, garage, friends, XP |
| 10 | tips article, original game | https://www.jalopnik.com/5626041 | extract only |
| 11 | walkthrough, original game | https://www.gamezebo.com/walkthroughs/car-town-walkthrough/ | extract only |
| 12 | third-party bot listing | https://github.com/tevepees/cartown-autofarm | search listing only, code not opened; shows that botting is a real threat |

## Core loop

Start timed jobs, come back to collect coins and XP, spend them on cars, paint and garage space, then show off and race against friends.

## Screens

Screens are inferred from feature descriptions. "States seen" is empty throughout because none were seen; the last column lists what to capture.

| ID | screen | how to reach | purpose | key components | states to capture |
| --- | --- | --- | --- | --- | --- |
| S01 | Landing page | / | explain, sign up | sign-up call to action, guide links [B] | desktop, mobile |
| S02 | Sign up / log in | from S01 | account by username and password [B] | form | error, name taken, suspended |
| S03 | Password recovery | from S02 | one-time code issued by support [B] | username or email field | sent, wrong code |
| S04 | Garage (main game) | after login | home of the loop | HUD (coins, credits, XP, fuel), lot, bays, cars, menu | new player, full lot, job done |
| S05 | Tutorial overlay | first login, on S04 | first job, paint, practice race, avatar, missions [B] | pointer, spotlight | each step, resumed |
| S06 | Service menu | click a work bay | pick a job [B] | job list with cost, time, pay, lock | locked, no coins, no worker |
| S07 | Car panel | click a car | tasks, customize, race; a Sell button appears in one caption [B] | action buttons | car busy |
| S08 | Car shop | menu | buy cars in 5 classes [B] | filters, card, price, level lock | locked, no coins, no space, missing art |
| S09 | Customize | from S07 | Paint & Graphics, Wheels, Tires, Body, Performance, Suspension, Window Tint, Lights [B] | tabs, palette, RGB/hex, live preview, green check | unsaved, no coins |
| S10 | Edit Garage | button on S04 | bays, storage, functional items, floors, walls, expansions [B] | tabs, item grid, placement | invalid spot, locked |
| S11 | Hiring | menu | hire neighbors as workers [B] | slots, neighbor list | at cap, no neighbors |
| S12 | Town / GPS | menu | reach races and neighbors [B] | map pins, closed high-stakes track | closed location |
| S13 | Race | S07 or S12 | reflex race [B] | lights, tachometer, shift button | practice, false start, tie, lost connection |
| S14 | Race result | after S13 | score and reward | result, reward | win, lose, daily cap reached |
| S15 | Missions | menu | step chains and a daily mission [B] | list, progress, claim | empty, ready to claim |
| S16 | Neighbors | menu | search, requests, invite link, messages, gifts [B] | search, tabs, list | empty, pending |
| S17 | Neighbor's garage | from S16 | visit [B] | read-only garage | gone, blocked |
| S18 | Road trip setup | from S07 | pick passengers [B] | seats, invite, cost | nobody joined |
| S19 | Avatar | menu | pick clothes [B] | wardrobe, preview | locked |
| S20 | Mystery box | shop or reward | slot-style window, Start and Stop, claim or spin again [B] | reel | no credits |
| S21 | Route 66 Adventure | menu | 200+ node map over 14 days [B] | map, boss, shop, chest | out of fuel, expired |
| S22 | Daily bonus | first visit of the day | streak reward [B] | reward | streak lost |
| S23 | Leaderboards | /leaderboards | weekly race score, wins, perfect shifts, job money [B] | tables, weekly goals | empty |
| S24 | Guide, versions | /how-to-play, /versions | help [B] | article, tables | none |
| S25 | Support | /support | tickets by category with screenshot, donations [B] | form, thread | signed out, replied |

## Flows

Click counts are my estimates [G]. Count them again in the real game.

```
F01 Start playing
    S01 -> S02 -> S05 -> S04
    happy path clicks: ~3 to reach the tutorial
    edge: name taken, closes the tab mid-tutorial

F02 Earn from a job (the flow to get right)
    S04 -> S06 -> S04 (wait) -> collect
    happy path clicks: ~4 (bay, job, start, collect)
    edge: no free worker, too few coins, collected too late, pay with credits to finish

F03 Buy a car
    S04 -> S08 -> S04
    happy path clicks: ~4
    edge: level lock, no space, double click must not charge twice

F04 Paint a car
    S04 -> S07 -> S09 -> S04
    happy path clicks: ~5
    edge: leaves without confirming, too few coins

F05 Friendly race
    S07 or S12 -> S13 -> S14
    race inputs: 1 launch + 3 shifts [B]
    edge: early launch, 10-a-day cap, forged score

F06 Street race
    S12 -> S13 -> S14 -> S23
    edge: out of fuel; only street races count for the weekly board [B]

F07 Grow the garage
    S04 -> S10 -> S04
    happy path clicks: ~4
    edge: moving a busy bay, item no longer fits

F08 Complete a mission
    S15 -> any screen -> S15 claim
    edge: step done before the mission opened

F09 Add and visit a neighbor
    S16 -> request -> accept -> S17
    edge: self-request, blocked user, dead invite link

F10 Road trip with neighbors
    S07 -> S18 -> wait 24 h -> S04 collect
    edge: nobody joins, passenger leaves

F11 Come back the next day
    S22 -> S04 collect -> S15 daily mission
    edge: time zone, day boundary
```

## Known numbers

| rule | value | from |
| --- | --- | --- |
| Car Wash | 5 min, costs 10, pays 40 coins and 10 XP | [B] |
| Deliver Pizza | 5 min, costs 5 coins | [B] |
| Road trip | 24 h, costs 250 coins, pays per passenger | [B] |
| Job spoils | after more than 2x its duration | [B] |
| Finish now | 3 credits | [B] |
| Workers | 2 at level 1, up to 8 at level 26 | [B], and [O] agrees on 8 at 26 |
| Level-up | 500 coins at level 2 up to 37,500, 1 credit, full fuel | [B] |
| Levels | 500 defined | [B] |
| Fuel | about 1 unit every 9 min, cap grows with level | [B] |
| Paint | 500 coins or 5 credits | [B] |
| Friendly win | 500 coins, 5 XP; 10 races a day per neighbor | [B] |
| Catalog | 700+ cars, 350+ on sale, 150+ from level 1; 500+ garage objects | [B] |
| Prompt collection bonus | 10% if collected within 6 min | [O], not confirmed in [B] |
| Work bay price | 800 coins | [O], not confirmed in [B] |

Rebalance these for the clone. They are a guide to pacing, not a table to copy.

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| HUD counter | coins, credits, XP, fuel | normal, gain, full, too low | S04, S13, S21 |
| Work bay | styles | idle, working, ready, spoiled | S04 |
| Car sprite | body, paint, parts, direction | parked, busy, for sale | S04, S08, S09, S13 |
| Placeable object | floor, wall, functional | placed, dragging, invalid | S04, S10 |
| Shop card | car, part, item | available, level locked, too expensive, owned | S08, S09, S10 |
| Window with tabs | small, large | loading, empty, error | most |
| Button | primary, secondary, confirm check | default, hover, focus, disabled, loading | all |
| Color picker | palette, brightness, RGB, hex | valid, invalid | S09 |
| Race controls | lights, tachometer, shift | wait, go, early, perfect, late | S13 |
| Progress row | mission, weekly goal | active, claimable, claimed | S15, S23 |
| Neighbor row | friend, request, passenger | pending, accepted | S11, S16, S18 |
| Toast | reward, error, level up | in, out | all |

Component states are guesses [G].

## Inferred data model

```
User            id, username, email?, password_hash, status, created_at
                evidence: S02, S03, support page
                confidence: high (email optional: medium)
Player          user_id, coins, credits, xp, level, fuel, fuel_updated_at, streak, last_daily_at
                evidence: guide extract
                confidence: high
CarModel        id, name, class, price_coins, price_credits, min_level, base_performance, on_sale
                evidence: S08, guide; performance from the original's wiki
                confidence: high
PlayerCar       id, player_id, model_id, paint, performance, location (lot | storage), busy_until
                evidence: S07, S09, S10
                confidence: medium
Part            id, category, price, min_level, performance_delta
                evidence: S09 tabs
                confidence: medium
PlayerCarPart   player_car_id, part_id
                confidence: medium
JobType         id, kind (bay | car), cost, duration_s, pay_coins, pay_xp, min_level
                evidence: guide extract
                confidence: high
JobRun          id, player_id, job_type_id, bay_id?, car_id?, worker_id?, started_at, ends_at,
                expires_at, status (running | collected | spoiled)
                evidence: F02
                confidence: high
GarageItem      id, category, size, price, min_level, income?
PlacedItem      id, player_id, item_id, floor, x, y, rotation
                evidence: S10
                confidence: medium
Worker          player_id, neighbor_id?, slot
                evidence: S11
                confidence: medium
Friendship      requester_id, addressee_id, status
                evidence: S16
                confidence: high
Race            id, type (practice | friendly | street), player_id, rival_id?, car_id, inputs (json),
                score, result, reward, created_at
                evidence: S13; storing inputs is my design choice
                confidence: medium
Mission         id, order, kind (chain | daily)
MissionStep     mission_id, event, target
PlayerMission   player_id, mission_id, progress, status
                evidence: S15
                confidence: medium
LedgerEntry     id, player_id, currency, delta, reason, ref_id, created_at
                evidence: none; needed to stop double spends and trace cheating
                confidence: guess
```

Relationships: User 1-1 Player, Player 1-n PlayerCar, CarModel 1-n PlayerCar, PlayerCar n-n Part, Player 1-n JobRun, Player 1-n PlacedItem, Player n-n Player through Friendship, Mission 1-n MissionStep.

Later, not modelled: messages, gifts, mystery boxes, adventure runs, tickets, avatar items.

## Feature matrix

See `features.csv`. Must: 20, should: 13, could: 10, skip: 2.

## Out of scope (cannot or should not be cloned)

- **The Car Town name, logo, art, sounds and characters** (Axel, Rusty). The browser edition says it is not affiliated with Cie Games, so its operator cannot be assumed to have rights to pass on.
- **Real car makes and models: now in scope by the owner's decision.** The original relied on licence deals with manufacturers. The same licences are needed before a public or paid release.
- **Other brands and tie-ins** used as locations or events.
- **The player base and saved accounts.**
- **The site's code, network endpoints and catalog data.** Not read, and not to be copied.
- **"Route 66 Adventure" as designed.** A timed map event is a fair pattern; use a different theme and map.

## Size

Screens 25, flows 11, entities 17. Size: **L** for everything, **M** for the "must" rows alone.

Hard parts:
1. **Art.** Every car needs several angles, recolorable paint and swappable parts. This will decide the schedule more than the code will.
2. **A server that players cannot cheat.** Timers, spending and race results must be decided on the server, with no double charges.
3. **The garage editor.** Grid placement, draw order, expansions and touch input.
4. **Economy balance.** Published numbers cover only a few jobs.

## Open questions to answer in the real game

1. What do the terms say about competing products?
2. What does S04 look like, and is the view isometric?
3. The full list of jobs, with cost, time and pay.
4. How does performance change a race result?
5. How do selling and storing a car work?
6. Which windows are still placeholders?
