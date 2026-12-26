# Architecture: garage game (an original rebuild of Car Town's core features)

Date: 2026-12-25. Built from `recon.md` and `features.csv`. "Car Town" is the reference, not the product name.

**Assumptions, not yet confirmed by you:** the scope is the core loop, the game uses real car makes and models (your decision) drawn by us, and you have no existing stack. The recon was done without seeing the running game, so screen-level details may change. The schema does not depend on them much.

## Stack

| layer | choice | why |
| --- | --- | --- |
| web app | Next.js (App Router) + TypeScript | menus, pages and API in one project |
| game canvas | PixiJS, client-only, for the garage (S04, S10) and race (S13) | many sprites, dragging and tinting; React draws everything else on top |
| styling | Tailwind, tokens from replica-design | default |
| mobile | the same web app, touch-first | the original leaves phones untested; no native app until the web version holds players |
| database | Postgres 15+ on Supabase | one database; the rules below live in it |
| queries | Drizzle, with `schema.sql` as the source | typed queries; raw SQL kept for what Drizzle cannot express, such as the overlap rule |
| auth | Supabase Auth: email and password, or Google | gives self-serve password reset, which the original lacks; username is the public name |
| payments | none at launch | credits are earned; add Stripe Checkout only when there is something worth selling |
| email | Resend, as Supabase's mail sender | only sign-up and reset emails |
| jobs | Vercel Cron | two small daily tasks |
| files | static files shipped with the app | art is ours and fixed; no player uploads |
| hosting | Vercel | default; check its plan terms before going commercial |

**Owner decision, 2026-12-26:** no login and no server. The save lives in the browser. The server parts below are kept as a design only.

**The main design choice:** the server owns time, prices, rewards and results. The browser asks for an action and draws the answer. It never sends an amount, a price or a finish time.

## Schema

See `schema.sql`. Tables: 22, in schema `game`. It covers every must and should row; could-haves have no tables yet, except that weekly leaderboards can be read straight from `races`.

**Access rules: data-layer checks.** The browser has no path to the tables: schema `game` is not exposed, row level security is on with no policies, and permissions are revoked. Every server query filters by the signed-in player's id. Visiting a garage uses one read-only query with a fixed list of public fields.

| group | tables |
| --- | --- |
| catalog | levels, garage_expansions, car_models, parts, garage_items, job_types, race_tracks, missions, mission_steps |
| player | players, ledger_entries |
| owned | player_cars, player_car_parts, owned_items, placements |
| play | workers, job_runs, road_trip_passengers, races, player_missions, player_mission_steps |
| social | friendships |

### Rules the database enforces

Each was tested on a local Postgres 16, not yet on Supabase.

| rule | how |
| --- | --- |
| A balance cannot go below zero | check constraints on `players` |
| A reward or charge is applied once | unique key on `ledger_entries` (player, currency, reason, ref) |
| One running job per bay, car and worker | partial unique indexes on `job_runs` |
| Two objects cannot overlap | exclusion constraint on `placements` |
| You can only place your own things | two-column foreign keys (id, player_id) |
| Ten rewarded wins a day per neighbor | `reward_slot` 1 to 10 with a unique key on `races` |
| One friendship per pair, either direction | unique index on the sorted pair |

### Rules the server code enforces

Inside the same transaction, after locking the player row: level and price checks, worker cap, lot bounds, not selling or racing a car that is busy, compatible work bays, and early or late collection.

## API

All routes need a signed-in, active player unless marked. Every POST that buys or starts something takes a `requestId` made once per click. Every action returns the changed parts of the player's state.

| method path | does | who | input | output | flow |
| --- | --- | --- | --- | --- | --- |
| POST /api/player | create the player and starter kit | signed in, no player yet | username, age confirmation | state | F01 |
| GET /api/state | load everything for the garage | player | none | state, server time | F01, F11 |
| POST /api/tutorial | save the tutorial step | player | step | step | F01 |
| DELETE /api/player | delete account and data | player, recently signed in | confirmation | none | F01 |
| GET /api/catalog | cars, parts, items, jobs, levels | anyone, cached | version | catalog | F02, F03, F04, F07 |
| POST /api/jobs | start a job | player | requestId, jobTypeId, bayId or carId | job, coins | F02 |
| POST /api/jobs/:id/collect | collect, or clear a spoiled job | owner | none | reward, level-up | F02 |
| POST /api/jobs/:id/finish | finish now for credits | owner | none | job, credits | F02 |
| POST /api/cars | buy a car | player | requestId, modelId, currency | car, balance | F03 |
| POST /api/cars/:id/sell | sell a car | owner | none | balance | F03 |
| POST /api/cars/:id/paint | paint | owner | requestId, hex, currency | car, balance | F04 |
| POST /api/cars/:id/parts | buy and fit a part | owner | requestId, partId, currency | car, balance | F04 |
| POST /api/items | buy a garage item | player | requestId, itemId, currency | item, balance | F07 |
| POST /api/items/:id/sell | sell an item | owner | none | balance | F07 |
| PUT /api/garage/layout | save the whole layout | player | placements | placements | F07 |
| POST /api/garage/expand | buy the next expansion | player | requestId | lot, balance | F07 |
| POST /api/races | open a race | player | type, carId, rivalId or trackId | raceId, seed | F05, F06 |
| POST /api/races/:id/finish | submit input times | owner | launch and shift times | score, result, reward | F05, F06 |
| GET /api/missions | list progress | player | none | missions | F08 |
| POST /api/missions/:id/claim | claim a reward | owner | none | balance | F08 |
| POST /api/daily | claim the daily bonus | player | none | streak, balance | F11 |
| GET /api/neighbors | friends and requests | player | none | lists | F09 |
| GET /api/neighbors/search | find by name start | player | text, 3+ letters | names, levels | F09 |
| POST /api/neighbors | send a request | player | username or invite code | request | F09 |
| PATCH /api/neighbors/:id | accept, remove or block | either side | action | request | F09 |
| GET /api/garages/:username | visit a garage | player, not blocked | none | public garage | F09 |
| PUT /api/workers/:slot | hire or release a neighbor | player | neighborId or none | worker | F10, F02 |
| POST /api/trips/:jobId/invite | invite passengers | owner | playerIds | passengers | F10 |
| POST /api/trips/:jobId/join | join or decline | invited player | answer | passenger | F10 |
| POST /api/trips/:jobId/collect | passenger collects a share | joined player | none | reward | F10 |
| GET /api/cron/cleanup | see jobs below | cron secret | none | counts | none |
| GET /api/cron/reconcile | see jobs below | cron secret | none | mismatches | none |

Sign-up, sign-in and password reset are Supabase Auth's own endpoints. Webhooks in: none. Webhooks out: none.

Jobs:
- `cleanup`, daily: void races left open, delete practice races older than 30 days.
- `reconcile`, daily: compare each balance with the sum of its ledger, and report players whose race scores look automated.

No task finishes jobs, spoils jobs, refills fuel or resets days. Those are worked out from timestamps when the player next acts, so there is no timer to fail.

## The parts that bite

- **Transactions:** lock the player row first, then change things. Nothing locks two players, so nothing can deadlock on them. Road trip passengers each collect their own share for this reason.
- **Idempotency:** a repeated `requestId` returns the first result. Level rewards use the ref `L7`, daily rewards use the date.
- **Clock:** show countdowns from the server time in `/api/state`, not the player's clock.
- **Days:** a game day is UTC, for daily bonus, daily mission and race cap. Show "resets in 3 h" in the interface so nobody has to know that.
- **Race cheating:** the server recomputes the score from input times, rejects impossible reactions, and voids races older than 3 minutes. **This does not stop a bot**, because the browser must know when the light turns green. Limits on rewards are the real protection, so do not attach valuable prizes to race scores.
- **Bots on jobs:** one exists for the original. Timers cap what a bot can earn. Do not add cash-out or trading between players.
- **Rate limits:** limit sign-up, search, invites and `/api/*` per player and per address, at the host's firewall.
- **Database connections:** serverless functions need Supabase's pooled connection string, with prepared statements turned off in transaction mode.
- **Layout saves:** defer the overlap rule inside the transaction (`set constraints game.no_overlap deferred`), or swapping two objects fails.
- **Children:** a car cartoon game attracts under-13s. At launch, require 13+ and store only the confirmation. Get advice before allowing younger players, chat or paid random boxes.
- **Deletion:** deleting the login removes all of the player's rows. Neighbors keep their race history without the name. Tested.
- **Not relevant yet:** realtime (refresh on focus is enough), offline, file uploads, multi-tenancy.

## Art, the schedule risk

- Cars are 3D models written in code (`app/scripts/cars`), rendered to sprites with `npm run cars`. No Blender needed. Seven real cars are done, without badges.
- **Licences:** real names and designs belong to the car makers. Before any public or paid release, get written licences or swap the cars. Names and images live only in the catalog, so a swap needs no code change.
- Render two garage angles, mirrored to make four, a low showroom angle for the shop, and a side view for the race. Each is a grey paint image that PixiJS tints, plus a top image with everything else.
- 20 launch cars x 4 views x 2 images = 160 images from 20 models.
- Parts fit by slot, not by car. Give all cars standard wheel positions, or every new part must be checked against every car.
- The pipeline works in the browser components. Milestone 1 still has to show a tinted car in PixiJS.

## Build order

1. **Vertical slice.** Sign up, start a job, collect, buy a second car, see it in the garage.
   Screens S02, S04, S06, S08. All 22 tables created, 6 used heavily: players, ledger_entries, player_cars, owned_items, placements, job_runs.
   Routes: player, state, catalog, jobs, collect, buy car. One real car sprite; boxes for the rest.
   Done when a player can close the tab, come back and be paid exactly once.
2. **Garage and paint (must).** Screens S07, S09 (paint only), S10. Routes: layout, expand, items, sell, paint.
3. **Racing (must).** Screens S12 (neighbor list only), S13, S14. Routes: races, finish. Practice first. Add minimal neighbor request and accept, because a friendly race needs a neighbor.
4. **Progression (must).** Screens S01, S03, S05, S15. Routes: missions, claim, tutorial, delete account. About 10 missions. Every must row is done here: **playable release.**
5. **Should-haves.** S11, S16, S17, S18, S22, the town map in S12, parts in S09. Routes: workers, neighbors, trips, daily, finish now. Test on real phones before calling it done.
6. **Could-haves.** Leaderboards first, since the data already exists. Then pick by what players ask for.
7. **Fixes** from replica-entrepreneur, once it has run.

## Changes made while building

- **SVG and HTML instead of a PixiJS canvas.** A full 16 x 16 lot holds a few dozen things, so a canvas gains nothing. Every car and bay is now a real button, which gives keyboard and screen reader access without a second layer.
- **Rules live in one file**, `app/src/game/engine.ts`: plain functions of (state, input, time). The browser runs them today through `app/src/game/api.ts`. replica-backend should run the same functions on the server and replace only `api.ts`.
- **Races are recorded, not reported.** The page sends four moments (launch and three shifts). `race.ts` replays them and decides the result.
- **Computer rivals** stand in for neighbors until there are accounts.
