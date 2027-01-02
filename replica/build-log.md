# Build log

Working title: Garasi Gembul (temporary, not checked for trademarks; replica-brand decides).
Interface: Indonesian first, English second. No reference screenshots of the original exist, so layouts are our own.

Run it: `cd app && npm install && npm run dev`, then open http://localhost:3000.
Check it: `npm test` (rules), `npm run typecheck`, `npm run build && npm start`, then `npm run e2e` (plays on desktop and phone sizes).
One-page version for any static host: `npm run preview`, files land in `app/preview`.

| ID | date | status | missing | harder than expected |
| --- | --- | --- | --- | --- |
| S01 | 2026-12-25 | done | | |
| S02 | 2026-12-25 | partial | accounts; asks for a player name only | |
| S03 | | not built | needs accounts | |
| S04 | 2026-12-25 | done | fuel | what stands in front of what, once things turn and overlap |
| S05 | 2026-12-25 | done | avatar step | a new player with no money must still be able to finish, so the first coat is free |
| S06 | 2026-12-25 | done | | |
| S07 | 2026-12-25 | done | deliveries and road trips | |
| S08 | 2026-12-25 | done | about 13 more cars | a double click bought two cars; now it buys one |
| S09 | 2026-12-25 | partial | wheels, body, performance and other parts | |
| S10 | 2026-12-25 | done | floor and wall styles | tiles are small for fingers, so phones start zoomed in |
| S11 | | not built | needs neighbors | |
| S12 | 2026-12-25 | partial | a list of rivals, no town map | |
| S13 | 2026-12-25 | done | | |
| S14 | 2026-12-25 | done | | |
| S15 | 2026-12-25 | done | daily mission, chains with several steps | |
| S16 to S18, S20, S21 | | not built | neighbors, visits, trips, mystery box, map event | the social ones need a server first |
| S22 | 2026-12-25 | done | | |
| S23 | | not built | needs accounts | |
| S24 | 2026-12-26 | done | | |
| S25 | | not built | needs a server | |

2026-12-26: every built screen restyled in a bright, glossy style after owner feedback. Rules and flows did not change. Still not compared with the original, whose screens we could not see.

2026-12-26: S09 rims and engine, fuel in the HUD and in S12. Rims are drawn as a layer over the existing car renders (`npm run cars -- rims`), one sheet per car and design. Old saves open with a full tank. Harder than expected: the rims need the body as an invisible mask, and the double-click guard refused a quick switch to another set until each set got its own tag.
Simulated wins of an average player in the starter car, stock against fully tuned: Tigor 58% to 88%, Wayan 2% to 21%. Missing from S09: tires, body, suspension, tint, lights. Rules still run in the browser.

2026-12-26: S12 town map, S25 deliveries, daily missions in S15. Racer strength was set by simulation (3000 races per case): an average player wins 100% to 99% at the first place and 58% to 5% at the last, depending on racer and car.
Bugs found on the way and fixed: a race closed halfway locked the car against selling and upgrades; on phones the window title could scroll out of view. The missions are three a day where the original is reported to have one. The weekly board for street races still needs accounts.

2026-12-26: S09 body kits, lights and tires, 6 of each, on all 7 cars. Parts are 3D models rendered as overlays, so the car itself hides what it should and the kit takes the paint color. They only change the look; power still comes from the engine. Not built: suspension and window tint.
The colored light that used to sit under every car in the studio is gone, because neon is now a part you buy.
2026-12-26: S08 ten more cars (17 in all): Toyota Kijang, VW Kombi, Honda Brio, Suzuki Jimny, BMW M3 E30, Mazda RX-7, Dodge Charger, Porsche 911, Toyota Supra, Lamborghini Countach. Each has its own hand-drawn face and tail (scripts/cars/panels.js) and takes every rim, tire, light and body kit. Ten street racers drive the new cars at about the same strength as before, checked by simulation. Maker badges are left out. Harder than expected: the private preview page holds at most 512 files, so the eight base pictures of a car are now two sheets (`show` and `turn`). 17 cars make 480 files; from the 19th car on, more sheets have to be merged.

2026-12-26: S09 suspension (5 heights) and window film (6 colors) on all 17 cars. Both are looks only. The car is now drawn as a body with holes where the wheels show, so the browser moves the body over the wheels and a new height needs no new picture. Window film is one grey picture of the glass per car, colored in the browser; the glow under neon cars works the same way, which kept the preview page at 480 files. Nine racers wear the new parts.
Known detail: a slammed car hides the top of its wheels behind the fender and does not tilt them.

2026-12-26: S19 avatar, and with it the missing step of the tutorial (S05). The player is an own SVG paper doll with a chubby build like the cars; every piece is a layer in `src/components/ui/avatar.tsx`, so no image files were added. Face and hair are free, clothes are bought once. Saves made before the avatar keep their place in the tutorial.
Bug found by the browser test and fixed: a second look saved within 0.6 s was swallowed by the double-click guard. Rivals and neighbors have no avatar yet.

2026-12-26: S15 stories (mission chains) and S10 floors and walls. Only the open step of a story counts, from the moment it opens, except for things a player can run out of (expanding, places on the map, clothes, floors and walls): those count from the start of the game, and a test checks that no story can get stuck. Missions now has three tabs and opens on the one with something to collect.
Floors and walls are own SVG drawings in `src/components/game/room-styles.tsx`, so no image files were added. They apply at once and are not part of the layout draft in Edit.

2026-12-26: three cars (Fiat 500, Toyota Fortuner, Ferrari F40), 20 in total, and S26 garage photo. Rim and tire pictures now hold two designs per sheet and only the band where wheels are, which cut 204 files down to 102 for the 17 older cars (the private page allows 512 files).
The photo is drawn on a canvas in the browser from the same list of layers the page uses (`car-layers.ts`), so the two cannot drift apart. Inside Claude it is saved through the page's `downloads` permission, elsewhere as a normal download; if neither works, the player is told to press and hold the picture. Tested in Chromium only, so check Safari on an iPhone.

2026-12-26: owner decision: no login, the save stays in the browser. This was already how the game worked, so only the start screen text and the documents changed. S01, S03 and the account part of S02 are dropped. Neighbors, visits, trips with passengers, messages and leaderboards wait, because they need a server.

2026-12-26: backup and restore, in place of accounts. Settings saves the garage as a small .json file; Restore is in Settings, on the start screen and on the screen for a broken save. The file is checked field by field in `app/src/game/save.ts`, and the player sees whose garage it is before anything is replaced. A race left halfway is dropped. A player can edit the file, which only changes their own game.
Found by the browser test and fixed: on a phone a double tap on the restore button went through to the menu behind the window.
New columns in `State` must also be added to `check` in that file.

2026-12-26: S20 mystery box ("Kotak kejutan"), the gift button on the right. One free a day, then 3 credits, and credits are only earned. The chances are in `prizes` in the catalog, shown as they are, and a test draws 200,000 boxes to check them. A duplicate item pays 1,500 coins. Won fuel may go over the size of the tank.
The browser test now has two files that run side by side: `e2e/play.mjs` for the long game and `e2e/more.mjs` for features that can start from a garage of their own.

2026-12-26: S21 map adventure ("Petualangan"), the map button on the right, from level 2. Three maps take turns, each for 14 days (`TRAIL` and `trails` in the catalog). The season follows from the clock and the road from the season number (`app/src/game/trail.ts`), so no server is needed and everybody has the same map. Prizes are shown before a road is chosen. Bosses reuse the race. The land is drawn in `trail-map.tsx`, so no picture files were added.

2026-12-26: four bigger lots, up to 32 x 32 at level 22. The street, the shops and the windows grow with it, and on a phone a big garage opens zoomed in on the things that stand in it. An extra floor is not built.
The long browser test is now three parts (`start`, `tune`, `keepUp` in `e2e/play.mjs`) that run side by side with `e2e/more.mjs`. The later parts start from `e2e/bought.json` and `e2e/edited.json`. When an earlier part changes on purpose, run the test with `KEEP=1` to write those two files again.

2026-12-26: sound. `app/src/game/synth.ts` holds every effect and two own tunes (garage and race) as tones and noise, so there are no audio files and no licences. `sound.ts` starts it after the first click, pauses it in a hidden tab, and keeps the choice under `garage-sound`, outside the save. The volume was measured by drawing the sounds to a buffer. Nobody has listened to it through real speakers yet.

2026-12-26: S24 version history at `/versions`, linked from the first page and Settings. The list is `app/src/game/versions.ts`; add a line with every feature. The numbers are ours, given after the fact to the features built on 25 and 26 December.

2026-12-26: owner request: the garage is one plot and grows by buying the land next to it. This was always the rule (10 x 10 first), but the button was hidden in Edit. The next plot is now drawn around the garage with a rope and a FOR SALE sign, which opens `land-window.tsx`. Sizes, prices and levels did not change, and old saves keep the land they have.

2026-12-26: owner request: land still needs its level, and gems are the second currency, harder to earn than coins. The game already had one, "Kredit", drawn as a gem, so it was renamed instead of adding a third. The code and the save still say `credits`. Gems now come from every fifth level (2), a full set of daily missions (1), the last boss of an adventure (3), places on the map, stories and the hard missions. The one-time total (start, levels to 30, missions, stories, map places) went from 80 to 47; adventures, daily missions and boxes come on top. New: `gems-window.tsx` (S27, opened from the counter) with four items only gems can buy, and a one-way swap of 1 gem for 500 coins. The prices are a first guess.

2026-12-26: employees (`src/game/people.ts`, `jobs-window.tsx`, S28). In the original you hire neighbors; without accounts they are six made-up characters, and the window says so. An employee is paid once, comes on top of the regular workers, does one job at a time and earns stars after 10, 40 and 100 jobs. Skills: faster (10 to 35%), more pay (10 to 35%), more XP, or pay that never spoils. There are no wages, so nobody can end up in debt.

2026-12-26: long trips (`tour-window.tsx`, S29). A trip is a delivery with passengers: the same `trips` list, marker and collect step, with `ride` holding who is on board. Six of twelve made-up passengers wait each day, the same six for everybody, and each rides once a day. A car has as many seats as the real one, which finally makes the Kombi and the Kijang worth keeping. A passenger whose wish fits the car (old, low, red, stock engine and so on) pays 50% more.

2026-12-26: a double tap that closes a window no longer presses what was behind it. `GameWindow` drops a click at the same spot within 0.32 s of the one before, but only when a window closed in between and the click is not inside another window. It replaces the separate wait in the land window.

2026-12-26: the daily car show (`src/game/show.ts`, `events-window.tsx`, S30), behind a new trophy button. Theme, color and the five rivals follow from the date and the level, so nothing has to be stored except your own entry. Three judges give 0 to 10 for theme, color and changes, by the same function for every car, and your points are visible before you enter. The rivals stay hidden until then. In 200 simulated days a perfect car always won, and a plain one often reached the podium at level 3. The round buttons on the right now start a second column when the screen is too short.

2026-12-26: the weekly league (`src/game/league.ts`, `league.tsx`, S31), the second tab of Events. Points are added in `happened`, the one place every deed passes through. The eleven rivals are known racers whose points follow from the week and the clock: they only go up, mostly in the evenings, and end between about 40 and 730. The window says they are computer characters. A result waits until it is collected, at most four of them. Third place or better pays gems, and so does the highest goal, so an active player can earn up to 4 gems a week here.

2026-12-26: left out on purpose. Pink slip races take a car away for good, which the owner should decide first. Neighbors, messages, gifts and support tickets need a server. Spanish does not fit the owner's rule of two languages.

2026-12-26: races for cars (`src/game/bet.ts`, `bet-tab.tsx`, S32), the third tab of Races. The owner asked for them after the note above. Three owners a week, one race each, chosen by the week from twelve. The loser's car goes with its parts and engine. Guards: from level 5, never your last car, never a car that is out, yours has to be worth at least as much as theirs, a checkbox names the car you can lose, and practice against the same owner is free. The race is judged by the same `judge` as every other. The open bet is stored apart from `race`, so closing the window or the browser does not dodge a loss: one rerun with the same seed, after that it can only be handed over. The three cars of a week are worth about 38,000 coins together on average, and a won car can be sold for half its worth, so about 19,000 a week for somebody who wins all three. How that compares with other income has not been measured. A backup made before the race can still bring a lost car back, which only a server could prevent.

2026-12-26: visits to neighbors (`src/game/hood.ts`, `visit.tsx`, S33), behind the house button. The six are racers the player already meets, and their garages have the shape of a save, so the same `Scene` draws them. Three chores a day in each garage follow from the date. Every chore pays 30 to 100 coins, so all six pay 1,080 a day from level 13. Finishing a garage counts as one day of help, and 1, 3, 7, 14 and 30 days bring a heart with 200 to 3,000 coins and one gem at the end. Skipped days cost nothing. The browser test found two chore buttons covering each other on a phone, so `choresOn` now keeps them apart in proportion to the garage. A separate run over 25 days, six garages and three screens found all 1,350 buttons free to press.

2026-12-26: a garage as a file for a friend (`src/game/share.ts`, `friends-window.tsx`, S34), behind a Friends button in the row of neighbors. The file holds the player name, avatar, level, room and what is on show, plus a random id so that a newer file replaces the older one. Coins, storage, progress and the backup stay out of it. The player sends it, the game does not. It is a .txt file, because phones share text files with chat apps and refuse .json. A file from outside is checked and then rebuilt field by field, so unknown fields are dropped, and the same check runs on friends inside a backup. The friend screen and the restore screen each recognize the other's file and say where it belongs. The browser test caught a crash when you removed the friend you were visiting. The share sheet was only tested with a stand-in, not on a phone.

## Seasonal events (v1.15, screen S35)

Asked for by the owner. The original's events were not looked up for this, so nothing here claims to match them.

- Three events of 14 days, by UTC day: New Year (22 Dec to 4 Jan), Eid (9 days before 1 Syawal to 4 days after), Independence Day (8 to 21 Aug). `src/game/season.ts` holds the calendar, the tasks and the amounts.
- 1 Syawal comes from a table made with the Umm al-Qura calendar, up to 2036. The official day in Indonesia can differ by a day, and the event is long enough for both. The table needs new rows before 2037. When Eid falls in the New Year weeks (2033 and 2034), Eid wins.
- Tokens come from activities (at most 40 a day), a daily gift (10) and three tasks (30 each). They buy nine items the shop does not sell (40, 70, 110). What is left after an event becomes 20 coins each, and waits until the player takes it.
- Decorations are drawn for everybody during an event: in the own garage, at neighbors and friends, and in the garage photo. The rope on the right wall leaves the name sign free.
- The browser test must not depend on today's date. `e2e/open.mjs` moves the clock of the page to a day without an event, and `on(day)` moves it to an event.

## Daily and monthly gifts (v1.16, screen S22)

Owner request: a different gift every day, coins and gems in turn, a car at the end of the week and of the month. Replaces the coins-only daily bonus.

- `src/game/login.ts` holds both boards. The week: 200 coins, 1 gem, 400 coins, 1 gem, 700 coins, 2 gems, a car. Coins grow by 100 a week for four weeks. The month: 2,000 coins on day 10, 3 gems on day 20, a more expensive car on day 30.
- "End of the week" and "end of the month" are the 7th and 30th day you come back, not Sunday or the 31st. By the calendar a new player could miss the first car, or get one for opening the game only on Sundays. A missed day does not reset the count.
- Cars take turns from two lists and skip a model you own. They need no level, do not count for the mission to buy cars, and can be sold like any car (450 to 2,000 coins a week, 2,600 to 8,750 a month).
- `daily.streak` became `daily.days`; old saves keep their number.

## Weekly missions, and five daily ones (v1.17, screen S15)

Owner request: daily and weekly quests with rewards.

- Daily: the three from `dailyPool` stay exactly as they were, and two from `dailyMore` join them. Extras: 200 coins at three, 300 coins and the gem at five. The gem used to come at three; the two added missions are easy, so it takes about the same effort.
- Weekly (`src/game/quest.ts`): one about the daily missions every week plus four of eight, from Monday 00:00 UTC. 700 to 1,500 coins each, 5% more per level. Extras: 1,500 coins at three, 3,000 coins and 3 gems at five.
- The level at the start of the week decides which missions come up and what they pay, so nothing changes in the middle of a week.
- Rewards that were finished but not collected are added up when the week changes and wait in `quest.left`.

## My Own Cars (v1.18, screen S36)

Owner request: see the own collection, turn every car all the way round in 3D, and read about each car.

- The 3D car is the same model the pictures are made from, not a second one. `scripts/cars/scene.js` was split: `build.js` makes the car, `scene.js` photographs it, `live.js` turns it on a stand. After the split 112 pictures were drawn again and none changed.
- Paint, film, neon, rims, tires, lift and add-ons are drawn live, so every combination the player made is shown.
- `three` is now a normal dependency. It loads only when the window opens. In the one-page version it is a file of its own, `car-3d.js`.
- Without WebGL the window shows the ordinary picture. With reduced motion the car stands still until the player turns it.
- Facts about the real cars are in `src/game/car-facts.ts`. A unit test asks for an entry for every car in the catalog.
- The worth shown is the price of the car, rims, add-ons and engine stages, without paint (`carWorth`); the sale price is half of it, as in the workshop.

## The showroom (v1.19, screen S36)

The owner sent a screenshot of the car screen of the game that inspired this one and asked for the same layout with the colors of this game. Only the arrangement was followed; icons, gauge, lettering and floor are our own.

- Fixed places, as shares of a frame of 1.084 to 1: gauge with counter, coins and gems top left; car on the left on a ring; year, brand, name, class and power on the right; round turn button; two tabs on the edge of the panel, Done on the right edge; eight shelves; tiles with the price below. Phones fill the screen instead of showing bars above and below.
- Sizes use `--u` (`.showroom` in `globals.css`), one hundredth of the width or less on low screens, so a phone on its side works too.
- The first tab is a real shop: a part is tried on in 3D for free, and the price under the picked tile is the button that buys it. It uses the same actions as the older windows, which stay for the tutorial and for a car clicked in the garage.
- The second tab holds what the screenshot does not have but the owner asked for before: the collection, the details and the real car.
- The stickers of the screenshot do not exist here, so the two tiles under paint are ready colors and any color.
- The class letter is only a summary of the power (`gradeOf`): D, C from 250, B from 400, A from 550, S from 700.
- The turning stage, the buttons for zoom and the turning by itself are gone. Zoom is two fingers, the mouse wheel or + and -.

## Story mode (v1.20, screen S37)

The owner asked for a story of ten chapters, a random number of races in each, a different reward for every race, and three difficulties where the harder one pays better.

- `src/game/story.ts` holds the words (ten Indonesian towns, ten made-up champions, one book of stamps, one missing cup) and draws the races. The draw comes from one number per player, `State.story.seed`, taken when the story begins. Changing the order of the draws would change the road of players who are halfway, so new things go at the end.
- A chapter has 3 to 7 races and the last one is the champion. Before the champion there are at most six races, and six kinds of prizes (coins, gems, fuel, rims, part, clothes) dealt without repeats, so no kind comes twice in a chapter. Something already owned pays half its price in coins, and the list says so before the race.
- Cars: the champions of chapters 5 and 10. Easy gives a Fiat 500 and a Suzuki Jimny, medium an AE86 and a Mustang, hard a Skyline R34 and a Ferrari F40. The cup of each difficulty is an item that is not sold.
- The difficulties are separate roads and open at levels 1, 4 and 8. None of them asks for the one before it. A first win pays in full, a rematch pays 100 coins, so the big prizes cannot be farmed.
- Checked by simulation with an equal car: a beginner (0.42 s reaction, sloppy shifts) wins nearly every race of easy chapter 1 and about four in ten of easy chapter 10; an average player wins about half of medium chapter 10; a very good one still loses some of hard chapter 10. These are guesses about players, not measurements.
- A story race is an ordinary race with the rival `story:<difficulty>:<number>`. `racerOf` finds anybody you can race; `cat.racer` does not know the people of the story.
- The towns are drawn in `story-places.tsx` and also stand behind the race itself. No new image files.
- The English name of Mang Ujang's missions is now Chains, because Stories next to Story mode was confusing.

## Pictures of the towns (v1.21, screen S37)

The owner asked for chapter thumbnails that are as attractive as possible, still cartoon but with some depth.

- `npm run towns` (`scripts/towns`) builds ten small worlds in three.js out of rounded toy shapes and photographs each twice, tall for the chapter card and wide for the chapter itself: 20 files in `public/story`, about 0.8 MB. Each picture is the sum of 40 with the light and the camera moved a hair, which gives soft shadows, shade in corners and smooth edges without any extra library.
- The champion's car is not in the picture. The page puts the real car sprite in front, because its model depends on the player and the difficulty.
- The cards are little stages with a thick edge. Locked chapters are dimmed, not grey, so the road ahead still looks inviting. On phones the cards are a strip that slides to the open chapter.
- The flat drawings in `story-places.tsx` stay as the street behind the race, which is a very low and wide band.

## The race in 3D (v1.22, screen S13)

The owner liked the miniatures and asked for the same behind the races.

- `npm run towns` now also makes, for the ten towns and for the home street by day, dusk and night, a long view (`-back`, 1600 by 320) and a street (`-road`), plus one `finish`. That is 27 more files, 47 in `public/story`.
- The street picture is taken straight from the side without perspective, so it repeats without a seam and fits every width. It is see-through above the crowd. The long view behind it slides ten percent of its width as the car drives. Those two layers give the depth; there is no 3D engine running during a race, so slow phones only move pictures.
- `race-street.tsx` holds the numbers that tie the pictures to the lanes. The road is the lower 60 percent of the track.
- The cars and the sky above them shrink on short screens, because at 640 pixels high the gas button used to be below the edge. The window also scrolls to its top when a race starts.
- `story-places.tsx`, the flat drawings of the towns, is gone. `town-view.tsx` only draws the first page and the start now.
- The page on claude.ai holds 512 files. Since the parts of a car share sheets (see "Fewer files per car") a new car adds 10.

### Upright, sideways and full screen (1.23)

- The game never locks a direction by itself. One layout per shape: the `short` variant in `globals.css` (landscape and at most 30rem high) is a phone on its side. Tablets and laptops keep the layout they had.
- On its side every big window fills the screen, the car collection stands beside its shop, and a race puts the pedal beside the track. The garage counts its own room from the size of its box (`pad` in `scene.tsx`) and starts its view afresh after a turn.
- `src/game/screen.ts` fills the screen and turns it. Turning needs full screen first, and only Android browsers allow it. Where the browser refuses, a message asks the player to turn the phone. The turn button only shows on touch screens.
- Safari on an iPhone has no full screen for pages. There `manifest.webmanifest` and the home screen icon give the same result, and Settings says how. A game opened from the home screen has a save of its own on an iPhone, so Settings asks for a backup first.
- `--st --sr --sb --sl` are the safe edges beside notches and round corners. Use them for anything that touches the edge of the screen.
- The icon `public/icon.png` is one of our own cars before our own Jakarta picture.

### Fuel and service for every car (1.24)

- The one tank for the whole garage is gone. `fuel` on a car is what is in its tank, and a missing value means full. Nothing refills by itself. The pump costs coins and time, and the car is away meanwhile, which is the point: the owner wants players to go and use another car.
- Tank sizes: the owner asked for a different one per car. `tank` in `cat.cars` runs from 8 (Fiat 500) to 27 (Countach), each number used once, by the size of the car and not in real litres. It no longer grows with the level. A new car needs an unused number of at least 8.
- Old saves: what was in the shared tank moves to the jerrycan (`can`), and every car starts full and just serviced. All fuel prizes go into the jerrycan, except the pump on the map, which fills the car that got there.
- `carStop` in `engine.ts` is the one place that says why a car cannot go. The screens and the rules both use it. Practice needs no fuel and no service, only a car that is not at the pump or workshop.
- Service is paid at the start and `shop.endsAt` says when the car is back. Nothing has to be collected.
- Hard means a rival with at least 1.1 times the power, close means a finish within 0.2 seconds (44 points). Losing counts too. Practice and a false start do not. The three months are real days on the calendar.
- The fuel counter at the top now counts cars that are ready, and opens the window S39 (`car-care.tsx`).
- "Finish now" appears where "Fill up" was pressed. It stays off for the first second, or a double click would spend gems.
- A race win pays 300 coins and uses 40 coins of fuel, whichever car it is. Service adds roughly 53 coins per hard race. Both are first guesses.

### Challenges from random racers (1.25, screen S40)

- `src/game/dare.ts` holds the twelve people, the difficulties and the timing. `State.dare` only stores which challenger is next and from when. Who it is follows from the number of the garage, so nobody comes twice in a row.
- The rival is matched to the power of the car the player picks: 0.85, 1 or 1.15 times. The id of the race (`dare:n:mode:power`) says everything about it, and the engine refuses one that does not match the car.
- Starting the race uses up the challenge, so leaving halfway counts as a loss. A challenge never runs out by itself. The next one comes 10 minutes after a race and 5 minutes after a refusal, at most 8 races a day.
- The message shows only in the garage, never over a window or during the tutorial. "Later" hides it until the page is opened again, and the Races button keeps a badge.
- The pedal ignores the first half second of every race. It appears where the start button was, and a double click jumped the start.
- It is a message inside the game. There are no notifications from the phone or the browser while the game is closed, that would need a server.
- In the browser tests `patch` and `resume` keep challengers away, unless a test sets `s.dare.at` itself.

### The car exhibition (1.26, screen S41)

- `src/game/expo.ts` holds the themes, the committee, the judges and the calendar. Every block of seven days since 1970 has one exhibition of two or three days, and `expoOf(n)` draws the days, the length and the host from `n`. Everybody sees the same one, and there is always at least a day off in between. Changing the order of the draws moves exhibitions that are already open.
- It is not the daily car show (S30). That one takes a minute and pays coins, this one runs for days, pays gems and can be worked on.
- The owner asked for a winner by design and changes, so the score is 50 for design (20 paint, 30 parts that suit the theme) and 50 for changes (30 for how many of the six places, 20 for the price of the parts). The same function judges the rivals. Speed, engine and the price of the car do not count.
- The rivals are built for the level at which the player came in and gain one part a day. A car with a fitting part in all six places beats them at every level that was tested (3, 8 and 20).
- `State.expo` stores the last answered invitation (`said`) and a copy of the car as it stands in the hall (`entry`). The real car stays free to race and work, and a change counts only after "Update the car". The prize waits as long as needed, but a new car goes in only after it is collected.
- Declining costs nothing, and the hall can still be entered from Events. The message comes before a challenge, never both at once. `notice.tsx` is the message card of both.
- Prizes are 8, 5, 3 and 1 gems, about one exhibition a week. A first guess.
- The hall is one more picture from `npm run towns` (`hall`). The page writes on its board and puts the cars on its turntables, so moving the camera means measuring `tables` in `expo.tsx` again.
- Days begin at midnight UTC, which is 7 in the morning in Jakarta.
- In the browser tests `patch` and `resume` keep invitations away, unless a test sets `s.loud`.

### Fewer files per car (no change for players)

- The page on claude.ai holds 512 files, and 20 cars with 21 files each left no room for another. Now a car has 10 files, all pictures together 202 instead of 432, and the page 262. That leaves room for 25 more cars.
- Most of each picture was empty. `scene.js` cuts off the empty rim and lays parts of one kind on one sheet, so a phone does not hold more in memory than before. `shelves` says what shares a sheet. Everything on one sheet would be fewer files, but then one new lamp would load all parts of the car.
- Where each part lies is in `src/components/ui/car-sheets.json`, written by `npm run cars`. The page and the garage photo read it through `carPart` in `car-layers.ts`.
- A part is put in its place with a transform, not with `background-position`. Browsers round the place of a background to whole pixels, and parts then sit up to a pixel beside the car.
- `show` and `turn` did not change. All parts were drawn again from the 3D models and not copied from the old pictures, so they lost no quality.
- The tests check that every part of every car has a place, that no two overlap, and that no file is left over.

### The car market (1.27, screen S42)

- Asked for by the owner: buy and sell cars, with coins or gems depending on the car, at prices that follow the demand. It uses the 20 cars there are.
- `src/game/market.ts` holds the rules. The demand of a model is a smooth walk between points drawn from the calendar, plus news about two classes each day, so it needs no server and everybody sees the same prices. They move every 3 hours, between 65% and 135% of the shop price.
- Your own trades push the demand: 8 points down for a sale, 6 up for a purchase, and 2 points wear off every 3 hours (`State.market`).
- The market pays 68% of its price. So buying and selling at once always loses, and the best offer (92%) stays under the shop price: nobody can buy in the shop and sell here for more. Somebody who knew all prices of 90 days ahead would make about 5,700 coins with a Skyline, so waiting for a good day pays a little and never breaks the game.
- Six cars for collectors cost gems, at 500 coins a gem. Only a car bought with gems (`OwnedCar.gems`) pays gems when sold. A Ferrari from the shop pays coins, because coins must not turn into gems.
- The quick sale in the garage (half price) stays. On a quiet day it pays more than the market, and the page says so.
- The page sends the price it showed. If the market moved in between, the engine refuses and nothing is bought or sold.
- The market needs the same level for a car as the shop.
- New cars show up in the market by themselves. Put a new one in `collectors` to sell it for gems.

### The Mystery Box with cars (1.28, screen S43)

- Asked for by the owner, with three screenshots of the original as the example: a machine that spins, and then the car on a stage in its own color with the choice to claim it or spin again. The machine, the stage and all drawings are our own, in the colors of this game. Only the stage takes the paint of the car.
- `src/game/spin.ts` holds the three boxes: bronze for 2,250 coins, silver for 7,500 coins from level 4, gold for 40 gems from level 8. Spinning again costs 1, 4 or 10 gems.
- The rules draw the car when the player presses Start. Stop only stops the reel, and the page says so. All chances are on the page.
- The car waits in `State.spin` until it is claimed or traded, also after closing the game, so nobody can reload for a better one.
- A box costs a little more than the best trader could get back for the cars in it, spinning again included. A test counts that, so check it when a new car goes into a box. Cars from the box never pay gems at the market.
- A box can hold cars above the level of the player. That is the thrill of it.
- The daily box with things keeps its rules and is now a tab in the same window. In English it is called "Surprise box", because "Mystery Box" is the one with cars.
- The recon notes named S20 for a slot machine that was left out then. This is that one.

### Car liveries (1.29, screen S44)
- A livery is one word in `fit.livery`, so it goes wherever the parts of a car already go: garage, race, 3D, photo, shows. It is the id of a ready-made one, or `my:<picture>:<way>:<size>:<right>:<down>:<mirrored>` for a picture of the player. `src/game/livery.ts` holds the list, the prices and the reader of that word.
- How it follows the body: `node scripts/cars/render.mjs skins` writes one more picture per car, `<id>-skin.webp`. It is a map, not a photo: every pixel says which panel (right, left, top, nose, tail) and which point on it lies there. It is lossless and checked while it is made. `livery-paint.ts` draws the five panels on a sheet, looks every pixel up in the map and multiplies with the grey paint. The 3D car reads the same sheet in the shader, `panelAt` in `build.js`. Sizes of the cars are in `car-skins.json`.
- In a mirrored picture (cars that face the other way in the garage) the lookup is mirrored too, so a race number reads the right way round.
- Drawings are in `livery-art.ts`, in metres, all our own. Kawung and Mega Mendung are traditional patterns drawn from scratch. Body kits keep the plain paint.
- Pictures of the player: PNG or JPG, checked by content, made smaller in the browser and kept in `garage-livery-<id>` next to the save (6 at most, 240 kB of text each). They go into the backup file, not into the file for a friend, which has to stay small for a chat. Uploading is free; the owner asked for it as a feature, not as something to buy.
- Ready-made liveries are bought once for the whole garage, unlike parts, because a gem one costs as much as a week of gifts. They do not count for shows or the exhibition, and do not raise the price of a car.
- Four champions of the story wear a livery.

### One livery pattern for all cars (1.30, screen S44)
- Asked for by the owner, with a pattern from another game as the example: the body cut open and laid flat, and one that works for all cars although they differ in shape. The layout of such patterns is common; the shapes are cut from our own models.
- `scripts/cars/nets.js` looks at each car straight from the side, above, the front and behind, pulls that onto the measures of one middle-sized car, and cuts along the paint. So on every pattern the wheels, the line under the windows, the end of the roof and the hood lie in the same place (`car-nets.json` has the marks per car). A drawing made on any pattern can be read without knowing which one it was.
- `livery-net.ts` reads an upload: whatever hangs together with the rim of the page is air, the pieces go upright on a sheet, and the paint runs on over the edges because the next car needs a little more in another place. `bend` then pulls the marks of the sheet onto the marks of the car. That happens on upload, so a car picture costs no more than before.
- A page with only a few stickers on see-through paper stays see-through, and the paint of the car shows between them.
- The green areas on the pattern for all cars show where the paint is visible on at least three out of four cars.
- The boxes of version 1.29 are no longer handed out, but a drawing on them still works and now fits other cars too. Cars that already wear one keep the word `template`.
- Known: on the Countach the air intake covers part of a door number, and the AE86 has a black lower half.

### Speedometer in every race (1.31, screen S13)
- Asked for by the owner: a speedometer with the speed of the moment in all races, different per car, up to 300 or 400 km/h stock or tuned. There is one race screen for practice, streets, daily rivals, bets, story, challenges and the map adventure, so one dial covers all.
- `top` in the catalog is close to what the real car did and is different for each. An engine stage adds 5%: the F40 goes from 320 to 400. It is only shown. `power` still decides who wins, so nothing changed in the balance.
- `speedAt` in `race.ts` works the speed out from the launch, the shifts and the revs, so it is the same at any frame rate. An early shift loses speed, a late one hangs at the limit of the gear. At the finish a well driven car is at about 95% of its top speed.
- The dial sits in the panel, not over the road, where it would hide a car. On wide screens it stands left of the rev bar and the pedal, so the panel is as tall as before. The rev bar on a phone kept its full width, because shifting on the line is the game.
- The colored arc is a new element for each length. When only its shape changed, Chromium sometimes left the first one on screen (8 of 28 pictures in a test, none of 16 since).

### Your own music (1.32, screen S45)
- Asked for by the owner: swap the game music for MP3 files from the device. Settings, Change song opens S45. Up to 20 songs of 30 MB, played one after another in the garage and in races, or back to the tunes of the game.
- Songs live in IndexedDB (`garage-songs`), because localStorage holds about 5 MB in all. They are not in the save, not in a backup and not removed with the garage. The chosen song and its volume are in `garage-sound`.
- The browser itself decides what it can play: `measure` loads the file and reads its length. MP3 works everywhere; M4A, OGG and WAV depend on the browser.
- `sound.ts` uses one audio element for all songs. Phones only let a page play after a tap, and an element that was started once may go on to the next song by itself. The files are read before the first tap for the same reason.
- A finished song measures about -12 dB and our own tunes -30, so the slider starts at a level a little above the tunes.
- `e2e/lagu.mp3` is three seconds of tones made for the test. The test listens to the sound that leaves the game, not only to the state of the player.

### The sound of a race (1.33, screen S13)
- Asked for by the owner: "one, two, three, go" and a cheering crowd at the start of every race, the music silent from the start, and the engine and exhaust of both cars.
- `sound.ts` has `enterRace` and `leaveRace`. In between the music is off at once, own songs pause and go on where they were. The race tune now plays in the race window, before and after a race. All of this belongs to the "Sound effects" switch.
- The words are three files in `public/sound` (105 kB), made by `scripts/sounds/make.py`. The voices are spoken by Kokoro, a speech model with an Apache 2.0 license; the crowd is about 400 of those shouts with noise and claps on top. No recordings of anyone.
- `countAt` places the count. "Go" is the green light itself, whose moment did not change. The pause after "three" is between half a second and a second and differs each time, so counting along is not enough. It does narrow down when the light comes, which makes a good start a little easier than before.
- `motors.ts` builds each engine from the way the real one fires: cylinders, order, highest revs, exhaust size, turbo. It follows the rev bar. The other car has the gears the race already gave it. Tuned engines are louder and bang at a shift. A new car needs a line there; a unit test asks for it.
- Checked by recording what leaves the game in two races: a speech recognizer heard "One, two, three, go!" over the engines and the crowd in both. Nobody has listened to it on real speakers yet.

### Golden chest, race XP and car categories (1.34, screen S46)
- Asked for by the owner: a golden chest every two hours, XP after every race whether won or lost with much more for a win, and a category for every car we have.
- The chest is `openChest` in `engine.ts` with its numbers in `CHEST` and `chestBonuses`. Coins (150 plus 25 per level) and 20 XP are always inside, plus one drawn bonus. The chances are on the page. Gems stay hard to collect: a unit test keeps the average at or below one gem in ten chests.
- `state.chest.at` is the moment of the last opening. A device clock that was turned back unlocks the chest instead of locking it for days. Turning the clock forward cheats, like it does everywhere else without a server.
- The chest stands in the left corner with its countdown, not with the round tools on the right, because that column is full on a phone.
- XP per win went from 12 to 40 in a daily race, and about as much more in the others (street 60, boss 80, bet 100, story and challenges 40, 60 and 90). `lossXp` pays a quarter of that. Wins above ten a day against one rival still pay no coins, but do pay XP. Fuel limits how often you can race.
- Practice costs no fuel, so it pays 8 or 2 XP and only for the first ten runs of a day (`wins.by.practice`).
- `rarity` in the catalog goes by price: 7 common, 4 uncommon, 4 rare, 3 epic, 2 legendary. A test checks that a dearer car is never in a lower category. It changes no price, no chance and no race. The badge uses colors the game already had.
- Not balanced by real players yet: how fast the levels go now is a guess.

### Five seasons (1.35, screen S47)
- Asked for by the owner: a rainy season, a dry one and so on, five in all. They are rain, dry, autumn, snow and spring, three days each, so all five come by in 15 days. The first rain began on 26 December 2026.
- The rules are in `src/game/climate.ts`. `season.ts` was taken by the events of the calendar (New Year, Lebaran, 17 August), which go on as before: Lebaran can fall in the snow.
- Nothing is saved. The season follows from the clock, the same for everybody, and changes at midnight UTC like the missions.
- Each season raises the pay for one kind of work by 25%: two jobs each in rain, dry and snow, deliveries in autumn, long trips in spring. The pay is fixed when the work begins. Races are the same in every season, because timing them is hard enough.
- `climate-looks.ts` has the colors, `OnGround` in `art.tsx` the puddles, leaves, snow and flowers, and `weather.tsx` what falls. The street is drawn first, then the weather, then the garage, so it never rains inside.
- What falls is one tile of 240 pixels repeated over two layers that slide. It stands still while a window is open, and for people who asked their device for less motion.
- Found on the way, and older than the seasons: on a slow device the second tap of a double tap on "Buy this land" went through the closed window and opened Edit. The guard in `game-window.tsx` looked at when a tap was handled. It now looks at when the finger came down.
- The browser test beats the last boss of the adventure with a race engine now. That step is about the souvenir, and with ten games at once the driver can be late.
- The town pictures of the races are the same files with a color filter on top. The snow on that road is a gradient, not a drawing.
- The weather was heavy at first, and the browser test found it: the machine got so busy that its driver shifted late and lost a race that it always won. Measured without a graphics card, before and after:
  - Garage: 45% of one core at phone size and 110% on a desktop, now about 25% and 55% (9% without weather). It moves in 15 steps a second, both layers at the same moments, so the screen is drawn once for the two.
  - Race: 75% more work than before the seasons, now 17%. `Weather` is a `memo`, because a race renders 60 times a second; a race has one layer in place of two; and the town behind an open window has no moving layers.
- Not measured on a real phone: whether the moving layers cost battery or make an old one slow.

## Ten more chapters (v1.36, screen S37)

The owner asked for ten more chapters in the story. Chapters 11 to 20 are a second journey, the Archipelago Trail, from Singkawang to Kilometer Zero in Sabang.

- The first ten chapters are untouched. The races are drawn from one stream per difficulty, so chapters may only be added at the end. A test compares the first ten chapters of 299 seeds with a print taken before the change.
- Somebody who had finished the story is simply at chapter 11 now. Nothing in the save changed.
- `journeys` and `PART` split the story in tens. Every journey pays a car at its fifth chapter, and a car, gems and a trophy at its tenth. The new trophy is a compass in three colors.
- Power and skill of the rivals climb with a slope of their own after chapter 10. With the old slope the last rivals on Hard would have needed more power than any car can reach, and a skill that beats a perfect run. Now chapter 20 on one difficulty is about as hard as chapter 10 on the next.
- Checked with a made-up practised driver (reacts in 0.22 to 0.38 seconds, shifts up to 60 ms off). The champion of chapter 20 on Hard loses to them in 50% of the races in the strongest car, on Medium in 80% with a Skyline on a race engine, on Easy always with a Mustang. That is a sum, not real players.
- The page shows one journey at a time, so a phone still has ten cards to slide through.
- The ten towns are in `scripts/towns/nusantara.js`, with the same four pictures each (40 files, 1.7 MB). They hint at real places and copy none.
- New mission: finish 60 chapters. The mission for 30 stays as it was.

## The gacha (v1.37, screen S52)

The owner asked for a gacha event with the cars of the film "Fast & Furious" of 2009. Coins or gems, whichever the player picks, for the same prizes; a show with many silhouettes in which the won car drives forward; categories with smaller chances for rarer cars; and twins are allowed. (The request says 2009 once and 2019 once. The first is the year of the film.)

- Which cars: searched for, not guessed. Ten are new, the Skyline R34 was here already. The film's lists name the BMW as a 540i of 2001 and the coupe as a 240SX of 1995, so that is what they are. Paint colors are ours where the lists say nothing.
- The owner wants the event and its banner to be called "Fast & Furious", so they are (it started as "Race Night 2009"). The lettering of the banner is ours, in the gold and blue of the game. The logo, posters, characters, scenes and music of the film are not used, and the window says it is not an official product. **Before a public release:** names and shapes belong to the car makers, and the title of the film to its studio.
- The new cars are in `eventCars`, apart from `cars`. The shop, the buying side of the market, story roads, challengers, shows and customers use only `cars`, so none of them changed (the print of the story roads is the same). `carModel` and `allCars` know both. Event cars can be sold, driven, tuned and shown like any other.
- `gacha.ts` holds one table for both currencies. A pull costs 6500 coins or 13 gems, and one gem is worth 500 coins, so neither is the clever choice. A pull pays back at most 98% on the best day of the market; a test counts that. A car never counts as bought with gems.
- The car is given in the same step that takes the money. The show is only a show: skip it, close it or reload, and the car is there. The page hides the new car from the list of chances until the show is over.
- The stage is CSS on the usual car pictures: black with a rim of light for the shadows, and the same picture lit up for the winner. The engine of the won car can be heard over the crowd.
- New for the car models: `lip` (small edge on roof, lid or tail), `hood` (bulge, scoop or blower) and black stripes on hand-drawn cars. Ink above the edge of the nose or tail is smeared across the whole car, so lamps must stay below it.
- Ten cars are 120 files. The preview is now 466 files of at most 512, so there is room for three more cars before pictures have to be packed together.
- There is no end date and no next event yet. A new event is a new table in `gacha.ts`.

## The car gallery (v1.38, screen S53)

The owner asked for a gallery with information about every car, a preview that turns 360 degrees, zoom by pinching the phone, and cars you do not have yet locked and in faded colors.

- A new round button opens a wall with all 30 cars by category. My Own Cars stays what it was: your own cars, with your paint and parts. The gallery shows every model in its standard look.
- "Locked" is about looks. A locked car can still be opened, turned and read about, because the owner asked for information about all cars, and the card says where to get it with a button that goes there.
- A model unlocks once it has been yours, and stays open after it is sold or lost in a bet. That needs memory: `known` in the save, filled by `meet()` after every action and when a save is loaded. Cars sold before 1.38 were never written down, so they start locked.
- The stage is `Car3D` with `inspect`: the car in the middle, zoom from 60% to 300%, buttons for people without a touch screen, and back to 100% with the next car. After a pinch, the finger that stays goes on turning the car, in My Own Cars too.
- Faded is a CSS filter on the canvas and on the pictures (`pale`), so it costs no new images. It lowers contrast instead of making the car see-through, because the edge of the floor showed through it.
- Tested with two simulated fingers in Chromium. Not tested on a real phone.

## Engine parts (v1.39, screens S09 and S36)

The owner asked for engines with parts that can each be upgraded to a maximum with coins, where every level takes an hour or longer, gems finish it for a price that follows the time, the exhaust works the same way, and the horsepower goes up. For every car, in the workshop.

- Eight parts of five levels in `tunes` (catalog.ts). A level takes 1, 2, 4, 8 and 12 hours, so one part is 27 hours and a whole engine 9 days. Prices follow the price of the car and grow with the level.
- The old engine had five stages in a fixed order, +10% each. A finished part is worth exactly one old stage, in power and in price. `settleEngines` turns old stages into parts at MAX, and a test counts for all 30 cars that no power or worth is lost. Three parts are new, so full power went from +50% to +80%.
- Rivals still have `engine`, a number of stages, and `tuned()` reads both. That keeps story roads and bets as they were. Challengers may now go up to eight, to keep up with the player.
- Top speed and delivery time stop at five finished parts: 400 km/h is the end of the speedometer, and deliveries should not turn into a money machine.
- The car stays usable while a part is in the works. Someone with one car would otherwise be locked out of races for up to 12 hours. One part at a time per car; several cars can be worked on side by side.
- `run` fits whatever is due before it does anything else, so power never depends on a timer in the page. `useTuneDone` only wakes it up and tells the player. A race remembers the power at its start, so a part that gets done halfway cannot change the result.
- Gems: 3 for every hour that has begun, so 3 to 36. One gem is worth 500 coins and they are hard to get, so this is meant to hurt.
- Missions that ask for an upgrade count it when it is paid, so no tutorial or story chain has to wait hours.
- HP is what the owner calls the power number, so it says HP everywhere now. The numbers are still numbers of the game, and the texts about the real cars keep saying so.
- Not known yet: whether the waiting and the prices feel right over several days of play.

## The Ferrari dealer (v1.40, screens S54 and S55)

The owner asked for one car dealer, Ferrari, that sells nothing but Ferraris: five kinds at a time, other variants every week, to be visited through a map the way you visit a friend.

- `dealer.ts` works the line-up out from the week number, like the league and the seasons, so there is nothing to save. Ten Ferraris stand in five pairs from cheap to dear, and one of each pair is on show. Every week all pairs change over except at most one, so four or five of the five are new. The paints change too: odd and even weeks each have their own five, so a car that stays never keeps its color.
- "Variant" is read as model, paint and wheels: two of the five come with a set of rims from the shop, included in the price.
- Five slots need more than five cars, and the game had one Ferrari. Nine new ones are in `dealerCars`, next to `cars` and `eventCars`, so the shop, the market, bets and the story roads stay as they were. They cost 25,000 to 85,000 coins from level 9 to 17. The F40 is still in the shop as well.
- The showroom is `VisitGarage` with a garage that `showroom()` puts together, and a wall that only the dealer has. So walking around, zooming and the keyboard work as they do at a neighbor's.
- Neighbors used to open directly from the house button. That button now opens the map, which is one press more, and the row during a visit got the map and the dealer in front. It is called "Peta kunjungan", because "Peta kota" is the map with the races.
- Buying sends the model and the paint the player saw. When Monday came in between, the action refuses instead of selling another car.
- Top speeds of 350 km/h with +25% went past the end of the dial, so `topAt` now ends at 400 for every car. Slower cars gain what they always did.
- Pictures: 39 cars at 12 sheets each would not fit under the 512 files of an artifact. Bodies, lights and tires now share fewer, bigger sheets, 9 files per car.
- Drawings on the hood smeared, because the band around the body has no width there. `hood()` in `panels.js` adds a drawing seen from above for lamps, vents and flaps.
- Known: the week starts Monday 00:00 UTC, 07:00 in Jakarta, the same as the league.
- Not known yet: whether the prices feel right for someone who reached level 9 by playing.

## Rarity in the gallery (v1.41, screen S53)

The gallery was sorted by category from the start, but with small labels and cards that all looked alike, so the owner asked to tell the categories apart.

- Each category has one color for its edge, the light behind the car, its stars and its button (`rarityCard` in `rarity-badge.tsx`). All colors are tokens the game already had.
- One to five stars and the word say the same as the color, for people who cannot tell the colors apart.
- The buttons filter by category and work together with unlocked and locked. A locked car keeps the color of its category, with a dashed edge.

## Job mastery (v1.42, screen S06)

The guide of the reference game says a job done often gains mastery: 200 car washes pay 5,000 coins, and each wash gives a little more XP after that. Ours had nothing like it. The numbers and names here are our own.

- `mastery.ts` holds the goals, the prizes and the gain. The save only counts finished jobs per kind in `skill`; the level is always worked out from that, so the two cannot disagree.
- Goals differ per job: 300 quick rinses or 80 panel repairs for the top level. A night-long job done 300 times would take months.
- The share of mastery is added to the share of an employee, not multiplied: at most +15% from mastery and +35% from the best employee, before the season.
- Pay is fixed when a job starts, as before. A new level counts from the next start.
- A prize is paid together with the job that earns it, so there is nothing to claim or forget. Spoiled jobs do not count.
- Older saves start at zero. They only knew the total of all jobs, not which ones.
- Six gems in total for the top of all six jobs, so gems stay rare.
- Not known yet: whether the goals feel right over weeks of play.

## Things that earn coins (v1.43, screen S56)

The original had things in the garage that bring in money from time to time. Ours were all for show, the drinks fridge included.

- An item with `earns` in the catalog fills up once and then waits (`till.ts`). It never fills twice, so a week away pays the same as one full round, and coming back is what earns.
- Only one of each kind earns. Without that, the best use of the garage would be sixty fridges. The shop says so before a second one is bought.
- `till` in the save is the time each kind began to fill, not one per thing. Selling and buying again, or moving one of two into storage, gains nothing.
- `settleTill` runs after every action, so nothing that adds or removes an item has to know about it. What is full pays out when it goes to storage or is sold.
- Parts that lie flat must sit lower than everything that stands on them (`carwash`). Otherwise `depthSort` finds a circle and draws a pillar over the roof.
- One press on any coin empties everything. Tiles are small on a phone and the coins of neighbors overlap.
- Six existing items got `earns`, among them two from the mystery box, one from the adventure and one for gems. Four new ones can be bought for coins. The things pay their price back in about three to seven days of a few visits a day; no XP and no points for the league.
- The coin counter opens the list, the way the gem counter opens the gems window.
- Not known yet: whether the pay feels right next to the jobs.

## More jobs (v1.44, screen S06)

Six jobs ended at eight hours. The reference has one of 24 hours, for players who look in once a day.

- New: brake service (30 min), air-con service (2 h), new seat covers (6 h), full respray (12 h), camper build (18 h), engine overhaul (24 h). The six old ones keep their ids and numbers.
- A longer job always pays more in all and less by the hour, both in coins and in XP. A test looks after that, so a new job cannot break the balance unnoticed.
- Finishing at once was two gems for any job. For a day of work that would be 4,800 coins for two gems, so it is now one gem for every four hours left, and two at least. Jobs up to eight hours cost what they did.
- Every job belongs to one season that pays more, so three seasons now have four jobs each.
- Twelve rows are long on a phone. The filter is by length, because that is how you pick: how long will I be away. Each job has a picture, five of them new.
- The top of all twelve jobs is worth twelve gems now instead of six.

## Wheelspin at the start (v1.45, screen S13)

The last racing part of the reference that ours did not have: tires that spin off the line.

- One button still does it all. Pressing on green is the start, as before. Holding on makes the tires spin, and letting go inside the green box on the rev bar makes them bite.
- Biting is worth 40 points (0.18 s). Too long costs 15 to 60 points (up to 0.27 s). A tap, or letting go early, is worth nothing either way. So nobody who plays the old way races worse, and old rivals needed no new numbers.
- The zone sits at another place in every race and comes from the seed, after the older draws, so no story race changed. Strong cars rev faster, so for them the zone passes quicker.
- `lift` is an extra moment in `RaceInputs`. The engine replays it like the others. Who shifts without letting go, lets go at that moment.
- The release is heard on the window: a finger may slide off the button. The button has `touch-action: none`, or a small move of the thumb would start a scroll and end the hold.
- Smoke, the lifted nose and the squeal are for show. The other car smokes a little at its start too.

## Second floor (v1.46, screen S57)

The owner asked for a second floor, but Edit, the garage photo and visits had to stay as they are. So it is not a second lot to edit: it is a showroom with fixed round stands.

- `State.loft` keeps the size, the floor and wall, and which thing is on which stand. What stands there has `place: null`, the same as storage. That is why nothing else had to change: Edit, the photo, a garage sent to a friend and the chores only look at things with a place.
- `settleLoft` runs after every action. A car that is sold, or carried down with Edit, leaves its stand by itself. In Edit the things upstairs are listed under storage.
- Three steps: 4, 9 and 16 cars, at level 10, 15 and 20. A stand keeps its id when the floor grows (`c` column row, `x` and `y` along the walls), so nothing moves.
- Work bays and coin makers cannot go up. The first need customers from the street, and the second would stop earning without a word.
- A car upstairs can race, but not deliver, just like one in storage. The car window says where it is.
- A floor or wall that was bought once is good for both floors. The new floor starts with the look of the first.
- The street under it is the same drawing as downstairs, moved down by one floor.
- On a phone held upright the round buttons on the right are left out upstairs, because they covered a third of the stands.

## Fifty levels (v1.47, screen S58)

- `MAX_LEVEL` went from 30 to 50. The XP a level needs follows the same formula, so nothing below 30 changed. Someone who waited at 30 with XP to spare gets all those levels, and their prizes, at the next XP. Several levels at once are one message.
- Nothing used to open after level 22. Now something opens at least every third level up to 50: nine items, six floors and walls, a fourth step of the second floor, two more workers. A test guards that.
- Levels 40 and 50 give a car (`levelCars`): the first of three you do not have yet. Its id is `level-40`, so it can only come once.
- `levels.ts` reads what opens at a level from the lists themselves. New content shows up in the window by itself.
- The 50 levels are five ranks with a name. A rank is only a name, it changes nothing.

## A hundred levels (v1.48, screen S58)

- `MAX_LEVEL` is 100. Up to 50 the XP is what it was, so nobody loses a level. Above 50 every level asks for only 20 XP more than the last one (before it was 100), or the end would be out of reach: level 100 takes 397,000 XP in all, a little over three times level 50.
- Prizes grow in three steps (`tier`): normal, double above 30, triple above 50. Gems are 2, 5 and 10.
- Something opens at least every third level, as before: nine items, seven floors and walls, four liveries, two clothes, two employees, two more steps of the second floor (36 and 49 cars) and two workers.
- Seven levels give a car. A player who has none of them gets seven different ones. The car of level 100 is gold (`levelPaint`).
- Ten tabs do not fit on a phone, so the level window has arrows now, and shows the rank of the ten levels.
- The drawing order of item parts (`depthSort` in `iso.ts`) could lock itself in a circle, in 42 of 188 views (47 items, four turns), and then parts vanished. Two parts are now ordered only when they cover each other on the screen, and heights are compared with a little room for rounding. All 188 views were compared before and after.

## The junkyard (v1.49, screen S59)

Public sources only say that Car Town got a junkyard in 2011, where cars were restored from parts. How ours works, and how it looks, is made up here.

- A place on the map with places to visit, like the dealer: `yardRoom` in `junkyard.ts` puts a garage together that `VisitGarage` draws. Its floor, fence, heaps and crane (`yardThings`) cannot be owned, and a save that has one is refused. Edit, the photo and visits to neighbors are untouched.
- The three wrecks follow from the calendar, one cheap, one in between and one dear, and change every three days. Each shelf is walked through in a fixed order, so all 20 cars of the shop come by. A wreck costs 30% of the car and opens two levels early.
- It takes 5 to 15 parts of six kinds, more for a dear car. A search brings a part four times out of five. Because the last missing kind could take forever, two spare parts can be swapped for one. "Spare" means that none of your wrecks needs it, so a swap or a sale never takes a part away from a car.
- Selling a finished car pays 50% of its price, so a wreck earns about 20% for days of searching. A paid search costs 400 coins and is worth less than half of that in coins, so searching to sell does not pay.
- A wreck uses the livery system: `rust-3` to `rust-0` are drawings like the others, but they are not in the list of liveries, so nobody can put them on. The spots are the same every time and only shrink. Dirty windows and the low stance go away when the glass and the wheels are on.
- `State.junk` keeps the wrecks you work on. They are not in `cars` until they are finished, so they cannot race, be sold or fill the garage.
- "Go home" appears where "Paint and finish" was. The second half of a double click sent the player home before the car was seen, so the new buttons wait 0.7 seconds.
- Played by the rules 300 times each: with only the five free searches a cheap wreck takes about 2 days, a dear one 4. With the paid ones too it is 1 and 2 days. A first version asked for 7 parts for a car of 900 coins, which took more than 3 days, so cheap cars lack less now.
- Not known yet: how that pace feels to a player.

## Number plates and the quick bonus (v1.50, screen S60)

- A plate is one word in `fit.plate`, `"<look>:<letters>"`, the way a livery is. `plates.ts` reads and refuses such words: only capitals, digits and single spaces, ten at most. That is also what keeps a friend's file from bringing anything else in.
- The letters are always free. A look is bought once and then fits every car (`State.plates`), so changing cars never costs twice. Plates add nothing to the value of a car.
- `render.mjs plates` measures where the plate goes on all 39 cars and writes `car-plates.json`: on the car in metres for the 3D view, and as corners in the pictures. No new pictures of cars were needed, so the number of files stays the same.
- Cars that already had an empty white plate drawn on them get the new one right over it. The others get a place on the bumper. The plates are larger than real ones, because at true size nobody could read them in the garage.
- `plate-art.ts` is one drawing used three times: in the page, in the garage photo and in 3D. In a mirrored picture the plate is mirrored back, so the letters can always be read. It lies under kits and lights, so a bull bar is in front of it. From the side, in a race, there is no plate to see.
- The hint "a car from Jakarta" follows from the letters in front of the number. The list of regions leaves out some rare codes.
- Quick bonus: a tenth of the pay, for a tenth of the time the job took, 2 minutes at least and 30 at most (`QUICK`). It is always shorter than the time before the work spoils. Rushing a job with gems counts too. There is no extra XP, so levels go as fast as before.
- Fixed on the way: opening the car of a friend that wears a livery stopped the visit, because the window looked for the livery among the parts.
- "Take it off" first appeared where "Buy and put on" had been, so the second half of a double click took the new plate off again. It is on the other side now.
- Not known yet: whether ten percent is enough to be nice and not so much that people feel they have to be on time.

## Washing your own cars (v1.51, screen S61)

- Dirt comes from driving, not from time: `drive` in `engine.ts` adds it for every drop of fuel, more in the rainy and the snowy season (`wash.ts`). So a player who comes back after a week does not find a garage full of mud, and washing for coins is limited by fuel.
- A dirty car is not weaker and sells for the same price. Washing is something nice to do, not a duty.
- The pay grows with the dirt and the level. Per race that is about 15 coins at level 1 and 40 at level 50, so it is a small extra on top of driving. A wash cannot be paid twice, because the engine only pays for a dirty car and then sets the dirt to 0.
- The mud is drawn in the browser over the finished picture (`dirt-art.ts`): the outline of the car with its kit and wheels, filled with spots. It fits all 39 cars without a single new picture. In the garage it is half the size.
- The first version of that drawing held the page still for 2.2 seconds with nine dirty cars, because an image element is unpacked on the page itself. With `createImageBitmap` that happens beside it, one car at a time, and nothing stands still any more.
- The wash window has three layers on top of the clean car: dirt, foam, and flying drops. The sponge wipes the dirt and puts foam there, the hose wipes the foam. The car is divided into cells of 20 pixels, and a step is done when 90% of them were touched, so nobody has to look for the last spot.
- "Help me" does the rest, and the arrow keys work too, for people who cannot rub. It pays the same.
- Nothing is saved before the car is clean. Whoever closes the window halfway loses nothing.
- In old saves the first car starts at 60% dirt, so there is something to try.
- The garage photo, the 3D view and garages of friends show clean cars on purpose.
- Not known yet: how it feels with a real finger on a real phone, and whether the pace of getting dirty is right.

## A race crew (v1.52, screen S62)

- The employees of the garage come along, no new people. So hiring somebody now pays twice, and there is a choice to make: whoever works in the bay cannot be at the race. Their racing stars are counted apart from the ones for jobs.
- Every employee has one duty (`pit.ts`). All of them are small. The two that touch the race itself add at most 145 points out of about 1,150: a wider green box at the start and more room around the shift line. The strength of the cars and the rival stay as they were.
- Two people with the same duty do not add up, the better one counts. Otherwise three tire keepers would make the start impossible to miss.
- The free fuel and the wear that is spared come on a fixed turn ("1 in 6"), not by chance. That is easier to understand, and nobody has to show odds.
- Who came along is written into the race when it opens (`race.crew`), and the engine works out the result with that. The browser only draws the wider zones.
- In practice only the help with the pedal counts, so you train with the same zones as in a real race. Practice gives no stars.
- The crew helps in every race: town, daily rivals, story, challenges, bosses and races for cars.
- Found on the way: the photo of the largest garage held the page for a second per car on a slow machine, which made a test miss its click. Its sheets are now unpacked beside the page, no larger than needed and closed after use (`sheet-bitmap.ts`). On a machine slowed down four times the longest wait per car went from about 1,000 ms to 60, and the whole photo from 13 to 8.5 seconds. The picture is the same to the eye (0.2 of 255 on average).
- Not known yet: whether real players find the help too small or too strong.

## The auction hall (v1.53, screens S63 and S64)

- A place like the dealer and the junkyard: `hallRoom` in `auction.ts` makes a garage that `VisitGarage` draws. Its carpet, drapes, desk and chairs cannot be owned. The button with the hammer in the garage goes straight there; the building is on the map as well.
- There is no server and nobody else is playing, so the other bidders are made up, and the game says so. What they do follows from the number of the lot and from your bids with their times (`bidding`). It goes on while the window is closed, and loading the page again never gives another result.
- Every bidder has a limit, from 60% to 100% of what the car is worth. Whoever can still pay always answers, so the price ends one step above the second best limit. "Out" is only shown once the price has passed somebody, so it gives nothing away.
- The hammer falls 10 seconds after the last bid, with two calls before it. A sale takes about 45 seconds and never more than two minutes without you.
- The coins of a bid are taken at once and come back when somebody else gets the car. Without that, a player could spend them elsewhere and win a car they cannot pay.
- Prices, from 600 sales per shelf: whoever keeps bidding pays about 80% of what the car would cost new with its parts, between 66% and 93%. Your own car brings about 60 to 80% on a normal day; the market pays 68%. The value never goes above the shop, and the hall keeps 5%, so buying in the shop to sell here always loses money. A test checks that.
- Every car can be tried once, and you can bring three of your own a day, one at a time. Otherwise people could open high again and again until somebody bites.
- The forecast runs 400 sales by the same rules, so the chance on the page is the real one.
- Your own car is taken out of `cars` while it is there, like a wreck in the junkyard, so no other part of the game can use it. It cannot be withdrawn. When it comes home it takes a free spot, or goes to storage.
- Only cars from the shop come by. What only the gacha or the Ferrari dealer has stays there. They come two levels early, like wrecks.
- Found by a test: a car in the hall was skipped when a save was brought up to date, so a backup made during a sale could have been refused.
- Not known yet: whether 10 seconds feels right to people on a phone, and how the prices work out over weeks.

## The profile page (v1.54, screen S65)

- The owner sent a picture of the profile page of another game and asked for the same arrangement in the colors of this one. The arrangement follows it: tabs on the left with an arrow behind the open one, photo, name, ID and three counters, six medals, round pictures and a banner, friends and totals at the bottom, a big figure on a platform on the right with round buttons beside it. Every drawing, word and color is ours, and a car stands where the hero stood.
- On its side the page fits one screen like the picture. On an upright phone the car is on top and the tabs are a row that scrolls.
- Everything can be changed in the page itself. The car keeps standing while you do, so a car or a frame is seen before it is chosen.
- VIP never uses real money, and the page says so. Points are what `pay` takes out in `engine.ts`: 1 per coin and 500 per gem. Coins that are only held for a bid, or gems swapped for coins, go through `move` and do not count. A won auction does.
- An older garage starts with the worth of its cars and land as points, up to 50,000, which is VIP 3. The gifts it gets for that are small.
- The gift of a level is always less than a quarter of what the level costs, so spending to get gifts loses money. VIP adds 1% to 10% to the pay of jobs.
- The counters are real: races won, hearts from neighbors and titles. The picture had likes and visitors, but nobody else is here, so there are none, and none are made up.
- Titles follow from counts that already existed, so older players find some waiting. A title that was earned is never lost.
- A photo from the device is cut to a square of at most 400 pixels, kept in the browser beside the liveries, and put in the backup. It is not sent anywhere, and not in a garage sent to a friend either.
- When the main car is sold or lost, the strongest one takes its place.
- Not known yet: how fast people reach VIP levels in real play.

## Car meets, fame and the mailbox (v1.55, screens S66 to S70)

- Meets follow the calendar and nothing else: Sunday is a Sunmori, Saturday a kopdar with a theme, and one day from Monday to Friday is drawn for each week. All players see the same days. A day is a UTC day, as everywhere in the game, so in western Indonesia a meet starts at 7 in the morning.
- A meet lasts the whole day, so somebody who plays only in the evening can still come. The invitation can be refused for nothing, and the coffee shop stays open for whoever changes their mind.
- The shop is a room like the junkyard and the auction hall. People who can be talked to stand beside their cars in the room itself, and the same faces are in the panel below, because six small figures are hard to hit on a phone.
- A talk is a small guess: what somebody says gives away one of five topics. The wrong topic is still friendly and still counts, only for half. Nobody can lose a friend.
- A car that goes to a meet is not away afterwards. Only the fuel is used.
- Fame never falls. It pays through letters and a weekly sponsor, not by itself, so the mailbox has a reason to be opened. The sums are small next to jobs.
- The post is brought when something is done in the garage, at most one round a day, and also shown before that, so an old letter never pops up twice. A full box drops what was read first and never drops a gift before a letter without one.
- Letters from friends come by chance, and the chance is shown with the connections and in the instructions.
- People are made up and the game says so. The convoy uses the backgrounds of the story towns, so there is no new picture file.
- Not known yet: how fast fame grows in real play, and whether three meets a week is the right number.

## Team Grand Prix (v1.56, screen S71)

- The idea of a team race comes from another car game. Rules, teams, cups, words and drawings are ours. The point is that cars which stand idle become useful.
- Six cups for 2, 3, 3, 4, 5 and 6 cars. Three teams each, a little weaker, even and a little stronger than the mark of the cup. The cars of a rival team are searched for in the catalog so that their sum lands near that mark, which keeps the cups fair when a car is added later.
- Teams, tracks and cups follow from the week, like the league, so everybody meets the same ones. Twelve made-up teams take turns, and the game says that they are made up.
- Power decides most. In 600 races with equal teams, no push wins under a quarter, a good push in every lap over 60%, and a perfect one nearly all. With 12% less power even perfect pushes hardly ever win.
- `startPrix` writes down the looks and the strength of the team, so the cars are free again at once and no car is locked. A race that was closed goes on from the start with the same luck and without more fuel. That also means a race that goes badly can be closed and run again. It was left like that: what is at stake is a little fuel, and nobody else is harmed.
- A race that was started before Monday still pays when it is finished later, but counts for no cup.
- No wear on the cars and no practice here. Only a drag race wears them. The race crew comes along: tire keepers widen the zone of the push.
- The first win of a cup pays gems, later ones only coins, so gems stay rare: 18 in all.
- The scene uses the towns of the story, so there is no new picture file. The cups are drawn in code.
- Not known yet: whether three laps of about five seconds feel right on a phone, and how fast players of level 14 and up have four or more strong cars.

## Championships (v1.57, screen S72)

- A season is five drag races in five towns of the story against the same seven drivers. The race itself is the one that was there, so the speedometer, the sounds, the crew and the wear of hard races all work as before.
- Eight drivers do not fit on a drag strip. Two drive at a time and the clock decides over all eight, and the game says so. The driver beside you is the one closest to you in the table, so what you see is the duel that matters. The times of the other six come from their car, their skill and some luck.
- Every class has a power limit instead of a minimum. That makes small and untuned cars useful, which no other race did. Rivals have 75% to 100% of the limit.
- The rivals are people from the coffee shop, so the faces are known. Who drives, with which car and where follows from the week and the class. The save only holds the times of the player and of the driver beside them.
- A season that has begun never expires. A finished one makes room for the next on Monday.
- Measured with fixed scores: 750 points in every race win the first class about one time in three and come around sixth in the last one, 950 win nearly always except in the last class, where it is six in ten. A clean run is about 850 to 950.
- XP follows the place: the first gets four times as much as the last. A jumped start gets no points and no coins.
- The first gold of a class pays gems, 15 in all. Later ones pay coins only.
- A race that is closed halfway was not driven: it can be started again, but takes new fuel, as with all drag races.
- Medals and the podium are drawn in code, so there is no new picture file.
- Not known yet: how hard the classes feel for real people, and whether they keep a car under a limit on purpose.

## Race for coins (v1.58, screen S73)

- Four drivers put in the same entry and race a knockout. The player drives a semifinal and the final; the other semifinal follows from the day. The pot is always four entries, so nothing is added or kept by the house, and prize people of the crew add nothing to it.
- Nothing is drawn by lot. The rivals bring cars matched to the one the player uses, so a stronger car does not buy the pot. Only the skill of the rivals grows with the entry.
- At most three a day. It keeps a bad day from emptying a garage and a good one from filling it.
- Measured with fixed scores: 700 points win the cheapest pot three times in four and the second one time in four. 900 win the fourth pot 73% of the time and the last one 40%, 950 win the last one 72%. A clean run is about 850 to 950.
- The entry is paid when the semifinal starts. A race that is cut off can be run once more with the same luck, as with races for cars. Without that rule a bad race could be closed and started again. After the second time only a loss is left.
- The final waits as long as the player likes, also over midnight, and may be driven with another car.
- The coins are earned in the game and cannot be bought with real money. The screen says so.
- The helmet with coins is drawn in code, so there is no new picture file.
- The browser test used to run ten windows at once. On a slow day of the build machine that missed measured times, also with the version before this one. It now runs as many as there are cores, with the same checks and limits (`LANES` changes the number).
- Not known yet: how it feels to real players to lose an entry, and whether three a day is the right number.

## Car set rewards (v1.59, screen S74)

- The 39 cars are grouped into 12 sets of our own. Nine of them follow from the data (brand, country, decade, class, where the engine sits, which wheels are driven), so a new car joins them by itself. A car that is added later can make a set incomplete again for who has not claimed it; a claimed reward stays claimed.
- A car counts once it was owned, also after it was sold. That uses the list the gallery already keeps, so old saves can collect at once.
- The reward is 15% of what the cars cost, plus gems and XP. Selling pays half of the price, so buying a whole set, selling it and taking the reward always costs coins. A test checks this for every set.
- Sets with gacha or dealer cars need luck or patience. Tapping a missing car shows where it comes from, with the chances.
- The tab opens first when a reward waits. The sets that are nearly complete stand on top, and the order stays as it is while the window is open.
- The badges are drawn in code: no picture files, no logos.
- Not known yet: whether players find the prizes big enough for the hard sets.

## Tire change game (v1.60, screens S75 and S76)

- A game of its own on a tab of Events: loosen, pull, fit the tire on the sign, tighten crosswise. Two wheels in the first class, four in the others, five bolts and a rack that is mixed at every wheel in the last one.
- Every press goes through one pure function (`press` in `tires.ts`), so the window only draws and an Android version can use the same rules.
- A press counts when the finger comes down, not when it goes up. The state is kept outside of React too, because two fingers can press faster than the page draws.
- The time comes from the player's own device. `engine.ts` refuses times no hand can reach (60 ms a press) and decides the medal and the pay. A server would have to measure the time itself.
- Five stops a day pay. After that it is for the record. Gems come once per class, with the first gold.
- The car keeps its own tires: this is a game and not a shop. The rims on the screen are those of the car.
- The wheels, bolts, brake and pit lane are drawn in code, so there is no new picture file.
- It can be played with the keyboard. The steps have no time limit, so slow hands always finish and get the small pay.
- Not known yet: whether the medal times are right for real fingers. They were set by counting presses, and only a program has played it.

## Photo album (v1.61, screens S26 and S77 to S79)

- The camera window has three tabs: camera, album and reward pages. The garage photo works as before. A photo of one car is new: a town of the story behind it, the car in 3D in front, and a name plate on top.
- The 20 towns use the race pictures that were already there, so there is no new picture file. Without WebGL the car is a flat picture that cannot be turned.
- Every photo goes into the album by itself. The files are too large for the save, so they live in IndexedDB (`garage-album`), at most 60. They are not in the backup file, and the album says so. When the album is full or the browser refuses, the player is told, and the photo still counts and can be saved.
- The save only keeps which photo filled which place. So a page stays full after its photo was deleted, and a restored backup shows a check mark where the photo is missing.
- `engine.ts` decides which places a photo fills, from the state at that moment (cars in the garage, season, holiday, rarity of the car). It cannot see the picture itself.
- Eight pages of our own, 35 places. The holiday page takes until all three holidays have passed. Every page pays once.
- A photo of the album can become the profile photo: the same square cut as an uploaded picture.
- Not known yet: how sharing and saving behave on real phones, and how fast 60 photos load on an old one.

## Adventure passport (v1.62, screen S80)

- 48 places on six pages: around town (11), race streets (5), long trips (3), the two story journeys (10 each) and the adventure maps (9). The rules are in `passport.ts`.
- Story towns and race streets follow from what was won, so nothing extra is saved and old saves can stamp them at once. Other places are written down when it happens (`passport.been`): a visit, a trip that is collected, a part of the map whose boss is beaten, a car entered in the exhibition.
- Old saves also get the neighbors they helped and the finished parts of the present map. Earlier visits, trips and maps were never saved, so those have to be done again.
- The player presses the stamps. `visit` writes silently and pays nothing; `stamp` pays once per place, one or all at a time; `claimStamps` pays once per page.
- The adventure page takes at least three maps of 14 days, because the maps take turns. That is why it pays the most.
- All stamps are drawn in `stamps.tsx` in one ink with their own small glyphs. The emblem on the cover is a compass, not the coat of arms of a country.
- The button in the garage is called "Paspor", not "Paspor petualangan", because the adventure map has that word already.

## Business town (v1.63, screens S81 and S82)

- Ten kinds of business, one of each, on twelve plots in three rows. The rules are in `biz.ts`, the drawings in `biz-art.tsx`, both our own.
- A business fills up once and then waits, so nobody has to come back at a fixed hour and nothing is lost. One press collects from every full one.
- All ten kinds make one ring in which everyone has two friends. A friend next door adds 15%, so the layout is a puzzle that can be changed for free. On the grid the whole ring fits, so every business can have both friends.
- One finished business is busy each day and earns 50% more. It follows from the date and from what the player owns; nothing is saved for it.
- While the builders work the clock stands still: `at` moves on by the time they need. A full business is collected first when it is upgraded, so no coins are lost.
- At level 1 every business pays itself back in 3 to 25 days with three collections a day. A unit test keeps it that way.
- The map is drawn row by row, so cars of the player pass behind the buildings. With reduced motion there are no cars.
- On a phone held upright the map is wider than the window and scrolls sideways to the plot that is picked.

## Special guests (v1.64, screens S83 to S86)

- Ten famous people, all made up, visit a finished business and ask for a ride. They are not named after or drawn like real stars.
- Who comes and what they want follows from a seed, a number and the level at that moment. Only those are saved, so the wish stays the same while the guest waits. They wait as long as it takes.
- One wish is a must, one is an extra. Both can always be met with what is on sale at that level, and the extra never comes from the same group, so two wishes cannot fight. A unit test checks this for many guests.
- One star for the right car, one for the extra, one for a clean car. Every star makes the pay better. At their favorite business they pay 25% more. Every other guest brings a gem for three stars.
- The stars add up to a friendship with three gifts per guest. The guest book keeps the car of the best ride, so its picture stays even when the car is sold.
- From the list of wishes a button leads to the paint shop, the parts, the livery, the plate or the wash. Closing that window brings you back to the guest with the same car.
- The coins are paid before the ride starts. The ride is only a picture, so closing the window costs nothing. "Skip" sits where "Drive" was and ignores the first 0.7 seconds, so a double tap does not skip.
- At most five rides a day, 40 minutes apart; ten minutes after a no.

## Dream cars (v1.65, screens S87 to S89)

- Each of the six neighbors has four dreams. They come one after the other and get harder: later cars come in with more wrong parts. Dreams on the wall can be made again for half the pay.
- The parts belong to the neighbor, so changing the car costs nothing. The only thing that counts is a good eye.
- Everything right is three stars, one or two mistakes cost one each. A car with three or more mistakes is not taken and not paid, and you simply go on. With a hint it is two stars at most.
- In the memory game the picture closes after 12 seconds, with two peeks of 6 seconds. It pays 50% more. The time is saved, so closing the window does not open the picture again.
- Light smoke glass looks the same as standard glass in a picture, so it is not offered here. Mud tires and tires with letters are hard to spot when nobody asked for them, so a car never comes in with them. This was measured by comparing pictures of every choice on every dream car.
- Both cars turn together: front, back, side.
- Three cars a day. The dot on the town map shows only when a car stands in the garage or when nobody was helped today and a new dream is waiting.
- "Show it" takes the place of "Take the car" and ignores the first 0.7 seconds. The buttons of the last screen appear only when the cloth is off.

## Souvenir shops and stickers (v1.66, screens S90 to S92)

- Ten places on the town map have a shop with four stickers that are sold nowhere else. A shop opens with its place, so the levels come from the passport list. The album in S91 leads straight to a shop.
- A sticker is a design: once bought it can be used as often as you like. A board holds 14, so a save stays small.
- Three stickers of a shop cost coins. The shiny one costs gems and opens after the other three. All four bring 800 coins, 1 gem and 30 XP, which is always less than they cost. A unit test keeps it that way.
- One coin sticker a day is half price, the same one for everybody. It follows from the date. The price is sent along with the purchase, so a price that changes at midnight is refused instead of paid by surprise.
- Places on a board are whole percents of its size, so a door looks the same in the window, in the garage, in photos and in the file for a friend. Old files of friends have no door and still open.
- What you do on a board is saved a quarter of a second after the last change and when the window closes. There is no save button.
- The garage door in the scene is a button. It lies under the cars, so a car in front of it still opens the car.
- The neighbors have the first three stickers of their own shop on their doors.
- The stickers have no letters. The photo code draws texts apart from the picture, without turning them. There are no brands and no emblem of a car maker, also not in the shop of the Ferrari dealer.

## Four family cars of today (v1.67)

- The owner sent photos of an Alphard, a Fortuner, a Mobilio and a CR-V. The shapes and faces are our own drawings after those photos, without logos and without letters. The Fortuner of 2016 stays in the game, the new one is called Fortuner GR.
- Prices follow the list: Mobilio 2,900 (common), CR-V 10,500 (uncommon), Fortuner GR 13,000 (rare), Alphard 24,000 (epic). A dearer shop car is never in a lower category, and a higher category never has more shop cars than the one below it.
- The roads of the story do not use the new cars (`later` in `story.ts`), so players who are on their way keep the same rivals. The junkyard, the auction, the show and the market do use them, so what they offer shifted once.
- Two shelves of the auction house got another stride, because the old one would have skipped some cars forever.
- The shape code learned upright tail lamps beside the window, lamps that stay off the hood and the tailgate, silver rails, an antenna fin, black mirrors, side windows drawn by hand and three wheel designs.
- The Toyota and four-wheel-drive sets grew. A set that was complete but not collected can become incomplete again; collected rewards stay.
- An artifact of the preview now has 493 of at most 512 files, so there is room for two more cars before sheets must be shared.

## A lower Mobilio RS (v1.68)

- The owner said the Mobilio stood as tall as an SUV, while the real one is an MPV close to the ground. It is now 7% longer and 17% lower, the sill went from 17 to 8.5 cm, and the windshield lies flatter.
- Heights in `panels.js` are not scaled with `tall`, so the face, the doors and the tail were placed again by hand.
- The skirts and the front bumper have the color of the body, as in the photo. Before, every car got a dark edge below the doors.
- Only pictures changed: the id, the price and the numbers of the car are the same, so saves and custom liveries still fit.

## Sponsors (v1.69)

The owner picked this one from a list of features the reference has and we did not. We only know that it has a place for sponsors, not how it works, so all of this is our own.

- **Rules** are in `sponsor.ts`. Three offers a week follow from the calendar and the level, so nothing is stored until one is signed. A contract runs for one, two or three weeks, counted from the signature and not from Monday: whoever signs on a Sunday still gets seven days.
- **The sticker is part of the look of the car** (`fit.sponsor`). That way every place that draws a car shows it without knowing about sponsors. `coatOf` in `car-layers.ts` makes one word out of livery and sponsor, and `liverySheet` draws the sticker over the livery. No new picture files.
- The first sticker was wide and lay on the middle of the cabin. The rear wheel covered the mascot. Now the doors carry a badge that is higher than wide, between the two wheels (their places come from the livery nets), and the hood carries the wide one.
- **Only races with that car count**, also in the story, the championship, the coin race and the team Grand Prix. Practice and a false start do not. `advertise` in `engine.ts` is the only place that counts.
- A week that ends is written down by the next action, whatever it is (`settleSponsors`). Pay that was reached but not collected comes by mail, so nobody loses it. A missed goal costs nothing but the pay of that week.
- When a car is sold, auctioned or lost in a bet, the sticker comes off and the contract waits for another car.
- The race window opens with the strongest car, which is often not the one with the sticker. The row says so and swaps the car with one press.
- The amounts are a guess that was only calculated: about as much as the weekly league and the weekly missions together for somebody with a big contract.

## Drive-in cinema (v1.70)

The owner picked this one from the same list. We only know that the reference has a drive-in, so all of this is our own: the films, the rules and the pictures.

- **Rules** are in `cinema.ts`. A show is only an id, a film and a seed. The audience, their wishes and their orders all follow from the seed, so nothing else is stored and the bill can be worked out again in `engine.ts`.
- **There is always a way to please everybody**: the cars are first parked the right way, the wishes are read off from that, and only then do they mix in the queue. A unit test goes over many audiences.
- The parking man always lets everybody see the screen but does not know the wishes. So he is good for two stars, and three stars ask for some thought.
- **A show that was started stays open** (`cinema.open`) when the window closes or the page reloads. The cars go back to the queue, the film rent is not paid again.
- The clock of the film only counts while the page is seen, and a long gap counts for a quarter of a second. A phone call does not cost you orders.
- The films are one SVG group each (`film-art.tsx`), used on the screen of the lot (put on the wall with a matrix), on the banner and on the posters. No new picture files. With reduced motion they stand still.
- The first lot was a dark green field with nothing around it. Now there is a road and a town at night behind it, and your avatar stands at the snack stand with what is in your hand.
- Free spots were yellow at first, which looked like mud on the dark asphalt. They are light blue now.
- The buttons of the next step come where the last one was. On a phone a double tap on "Show it" also called the parking man, so new buttons there do not listen for half a second.
- The pins of Wayan and the auction hall stuck out of the map on narrow phones. They moved a little, and all 13 places are whole at 360 pixels.
- The amounts are a guess that was only calculated.

## Car quiz (v1.71)

The owner picked this one from the list of ideas. The rules, the questions and the studio are our own.

- **Rules** are in `quiz.ts`. A quiz is only a seed. The ten questions, the wrong answers, which two fall away and what a friend says follow from it, so `engine.ts` checks every answer itself and the save only holds the answers given.
- **Everything asked is already in the game**: pictures, `car-facts.ts`, `motors.ts`, year and top speed. A new car is asked about by itself. Stories that name their own car are left out (`tellable`).
- **Questions have to be fair.** For a sound the four engines differ in kind or number of cylinders. The oldest car is at least 4 years older than the others, the fastest at least 15 km/h faster. Two versions of the same car never stand side by side. A unit test goes over 800 quizzes; it found one with the same engine text twice, because two cars of different voice shared a description.
- The first five questions take wrong cars from other classes, the last five from the same class.
- With the effects off there are no sound questions, decided when the quiz starts. `listen()` in `sound.ts` plays one engine alone for 4 seconds with two taps and a long pull, and the music waits like in a race.
- **A quiz that was left goes on** at the same question, with the used helps still used. The clock of that question starts again, so somebody could look the answer up in the gallery. In a game without other players that harms nobody.
- The clock only counts while the page is seen. New buttons do not listen for a moment, since they come where the last ones were.
- At first the avatar on the score screen pushed the score out of the picture, and the button to hear the engine again covered the speaker.
- The amounts are a guess that was only calculated. No new picture files.

## Drift races (v1.72)

The owner picked this one from the list of ideas. The rules, the courses and all drawings are our own.

- **Rules** are in `drift.ts`. The car drives by itself and the player holds one pedal: down swings the tail out, up lets the tires grip. Everything runs in 60 fixed steps a second. The window only sends the steps at which the pedal moved, and `engine.ts` drives the whole run again, so no score comes from the screen.
- **The three others are real runs.** `botMoves` looks now and then, aims beside the middle of the zone and is late at corners, all of that less when the driver is better. They drive the same course by the same rules, in cars about as strong as yours.
- **Power matters little on purpose** (a bit more speed). What helps is the driven axle: rear-wheel drive has a wider green zone, front-wheel drive a narrower one. It comes from `car-facts.ts`.
- **Points fall toward the edge of the zone.** In the first version all good drivers scored the same. Holding the pedal the whole time spins at almost every corner and stays below the first star.
- **Courses** are pieces of road (straights and bends). A search on this computer looked for compact ones that never come near themselves, and a unit test checks it for all five.
- **The picture** is one canvas (`drift-scene.ts`), drawn by code, at the angle of the garage. Your own car, with its parts, livery and plate, is photographed from 48 directions with the 3D model before the start, which took 3 to 8 seconds in the test browser that has no graphics card. Without 3D the four usual pictures of the car are used.
- The car is drawn about twice as large as the road says. At its true size it was too small to see how it leans. Tall things do not stand where they would hide the road behind them.
- At first the pedal was below the edge of the window on a desktop and on a phone, and the angle ran out of its panel on a low screen.
- In the one-page version `createViewer` gives a promise (`scripts/preview/car-3d.ts`). It was not awaited at first, so that version showed the four spare pictures. The usual tests do not play that version, so look at it too after a change to the 3D part.
- One paid race costs fuel like the others. A run that is closed is lost, with its fuel, like the usual races.
- The balance comes from simulated drivers, not from people. No new picture files.

## Gifts for the neighbors (v1.73, 2026-12-28)

The owner picked this one from the list of ideas. All drawings and texts are our own.

- **Rules** are in `gifts.ts`: tastes, happy days, points, bows and the letters. `sendGift` in `engine.ts` is the only action. One gift a day for each neighbor and three a day in all.
- **Knowing somebody pays.** What comes back is a share of the price: 50% for a puzzled look, 160% for a gift they love. So guessing costs a little and learning wins it back. With the dearest gifts, three loved ones a day bring about 1,500 coins at level 17. That is a calculation, not a test with players.
- **The hint is a riddle about the two gifts they love.** Everything you tried is marked with a face. The same gift twice in a row counts one step lower, so the two loved ones take turns.
- **Happy days** come from the date (about two days in five, among the neighbors you know). Nothing about them is saved.
- **The thanks** are letters of the kind `thanks`. A gift waits in `gifts.sent` until the first action of a later day puts its letter in the box. `mailbox()` shows it before that too.
- **Bows** are counted from the points, so nothing can be paid twice. The third one is a thing for the garage with `gift: "neighbor"` in the catalog.
- A unit test found that Tigor appears at level 9 while the wrenches they love opened at 10. The test now checks that every neighbor can be made happy when you meet them.
- The gift was first drawn over the front of the box while it was still inside. It is now drawn behind the front.
- No new picture files: the gifts, papers and the box are drawn in `gift-art.tsx`.

## Statistics page (v1.74, 2026-12-28)

The owner picked this one from the list of ideas. The profile already had a small tab with plain numbers. It is now the short version of a full page.

- **One place writes everything down.** `tally` in `stats.ts` compares the garage before and after every action at the end of `run()`. No other rule knows about it, so a new feature that uses `happened` and `earn` is counted by itself.
- **Money** is counted in `pay()`. Coins that wait in the auction hall go through `move()` instead: a bid that comes back is no income, and a car that is won is one expense.
- **Old garages** keep their totals, because the counts of events exist since the beginning. Coins, records, cars and the chart start on the day of the update, and the page says so. Days from before are empty in the chart, not zero.
- **Records** of a drag race use the same time and the same speed as the race screen. A jumped start is no record, practice can be one. The first time is written down silently, a better one is announced on the result. Several records in one race are listed together.
- **Your kind of player** is the busiest of seven groups of events. It is a joke, not a rank, and it pays nothing. Nothing on this page gives a reward, so there is nothing to grind here except two titles.
- **The chart** has one series and one color. It can be read by touch, by mouse, by the arrow keys, and as a table. The scale always ends on a round number.
- The podium was far too tall on a phone held sideways. The cars there have a maximum size now.
- Days change at midnight UTC, like every other thing that happens once a day in this game.
- No new picture files.

## Obstacles and shops on the adventure (v1.75, 2026-12-28)

The owner asked for features the reference game has and ours lacks, and picked this one. The site of the reference still answers 403, also now that the network of the session allows it, so this rests on search extracts: they name bosses, obstacles, shops and chests, and say nothing about how these work. The rules and drawings are ours.

- **The map itself did not change.** `layOut` goes over the finished map with chance of its own and replaces plain coin stops. Forks, chests, fuel stops and bosses stay where they were, so a player in the middle of a map keeps the road they took. The order of the draws must stay as it is for the same reason.
- **A shop, then an obstacle**, in every part. A rope from the shop helps right away. In parts two and three the fork with the fuel stop has an obstacle on the other road.
- **Four ways past an obstacle.** By hand always works and costs nothing extra: 0 to 3 good presses pay 20, 40, 70 or 100%. The road opens in any case, so nobody gets stuck. The right car and a tow rope pay in full, the long way costs 2 more fuel and pays nothing.
- **The engine judges the presses.** The page sends the ms since the start of each round, and `isHit` decides with the same formula that draws the needle. The green parts follow from the place on the map, so closing the window and trying again changes nothing.
- **An off-roader that was lowered** does not count as one. That was checked, because a slammed Jimny in a flood looked silly.
- **The lunch box** pays 50% more at the next three stops with coins, not at bosses. The long way around does not use it up.
- **The pack** (`pack`) stays when the map changes. Only the list of what was bought starts again.
- **Three pieces for the garage**, one a map. The best price in the shop is 30% off and selling pays half, so there is no money in buying and selling.
- No new picture files.

## Racing the cars of friends (v1.76, 2026-12-28)

There is no server, so the friend is not there. Their car is, from the garage file they sent (S34), with its parts and its engine.

- **How they drive goes along.** A car alone would make every friend the same rival. `duel.form` follows the player's own races: the points of a race without the part that comes from the car, 30 to 95, and each race moves it by a quarter. The file carries it as `skill`. Files from before have none and count as 67. The window and the guide say that it is in the file.
- **As it is, or even.** Friends are rarely at the same level. Even gives their car the power of yours, so only the driving counts. Rivals can have a `power` of their own for that, and `rivalPower` reads it.
- **The id says it all**, like with challengers: friend, car, kind of race and the power it was made for. If the car changed since, the race does not open.
- **Coins once a day per friend, five friends a day.** Files can be edited, so the prize depends on the strength of the car only between half and one and a half times. No gems. Your own file works as a sparring partner and pays nothing.
- **The score stays here.** The friend does not see it. A removed friend takes the score along.
- No new picture files.

## Friends inside the game (v1.77, 2026-12-28)

The owner looked at 1.76 and wrote that the friends should be the ones inside the game, local. So the races against garage files are gone, and the same tab holds the six neighbors and the twenty people from the coffee meets.

- **Who is there** follows from what the player did: the neighbors their level opens, and everybody they talked to at a meet. Bu Sari is there from level 1, so the tab is never empty.
- **They practice.** Every loss makes a friend one point better, up to twelve. They are always the same people, so without that the races would wear out.
- **The file is as it was before 1.76.** It holds no driving style any more, and a file from 1.76 still opens without it. Scores against file friends are dropped when a save opens, the rest stays.
- **From a visit**: the card of a neighbor's car, and of somebody you know at the meet, has a race button. The card of a car from a file does not.

## Oval races and pit stops (v1.78, 2026-12-28)

The last big thing of the 2010 game that was missing: a field of cars on an oval, and a stop at the pits. The tracks are made up, because Daytona and the like belong to others.

- **One pedal, two lane buttons, one pit button.** The car follows its lane by itself. The gauge shows the speed that holds in the next bend, so a beginner can drive by it.
- **The tank lasts 83% of a race**, so everybody stops once, at the end of any lap but the last. When to stop is a choice; that you stop is not.
- **All eight run by the same rules in one simulation**, and the engine drives it again from what was pressed. A test driver of the computer sets the difficulty: on the first oval a fair driver wins, on the last one only a good one does.
- **Two mistakes worth remembering.** The computer drivers first shared one stream of random numbers with the test driver, so a replay went another way than the race. Each has its own now. And a finger on a lane button let go of the gas, because every pointer that went up counted; now only the one that pressed does.
- **Reduced motion:** transitions were cut to 1 ms, and a needle that moves every frame then always showed its old place. They are 0 now, which also mends the needle of the drift races.
- **An old mistake came to light with it:** the button that turns both cars in the dream garage was centered with a translate, and a pressed button sets its own. It jumped 20 pixels down, so a slow press never counted. Its place is on a wrapper now, and the test presses for 400 ms.
- **Getting ready takes a moment**, because eight cars are photographed in 3D: 13 seconds on a machine without a graphics card, against 5 for a drift race. Not measured on a real phone.

## Special work bays (v1.79, 2026-12-28)

- **Four bays, and every job belongs to exactly one.** A quarter off the time, on top of a fast employee. The pay does not change, so the numbers of the economy stay as they are: whoever is around more often earns more.
- **Changed on the spot.** A bay is four by three tiles, and most garages have no room for another one. So the Bay tab of the job window turns the bay you have into a special one, less half of what the old one cost. Buying one under Edit works too.
- **Nothing new in the save.** A run knows its bay, and a busy bay can be neither sold nor changed, so the bay is still the same when the pay is collected.
- **The equipment stands along the two back edges only.** The car is drawn over the bay, so anything in front would end up under it. A turned bay keeps its equipment at the back.

## Many more missions (v1.80, 2026-12-28)

The owner asked for as many daily and weekly missions as possible.

- **Fifteen at a time, from a pool of 213.** 109 for a day and 104 for a week. The first five of a day and a week are the same as before, so nobody loses a mission in the middle of a day. The other ten come from `tasks.ts`: 51 kinds of things to do, most of them in two or three sizes, never two sizes of one thing at once.
- **The last extra asks for 12 of 15.** Some missions need a good car, a race crew or a bit of luck. Three can be skipped.
- **Only things that can be repeated.** Nothing about expanding the lot, collecting stickers or story chapters, because those run out. Sizes stay below the daily limits, such as three quizzes or five free searches in the scrap heaps.
- **The level is taken when the day begins.** Otherwise a level gained at noon would swap missions that were half done.
- **Gems stay rare:** one more a day and four more a week than before, for whoever does twelve.
- **An old mistake:** "Help a neighbor 3 times" counted houses, not chores. With one neighbor open at level 1 it could not be done. Every chore counts now.

## Day and night (v1.81, 2026-12-28)

The garage has four parts of the day: morning from 5, day from 7, dusk from 17 and night from 19, by the clock of the player's device. In the window of the seasons the player can also keep one of them.

- **Only the look.** A device clock can be changed, so no coin, job or mission depends on it.
- **The choice is not in the save.** It belongs to the device, like the sound and the language, so an old backup changes nothing.
- **No blending on the screen.** One veil lies over the ground, and shops and trees mix that color into their own. Lit windows stay bright, and a phone has nothing extra to compute while petals or rain fall.
- **The garage keeps its lights on.** Cars, items and buttons look the same at every hour, so nothing is harder to read at night.
- **Where it shows:** the garage, the upper floor, visits, races in the own town, and the mood the camera starts with. The visiting map, the town of businesses and other places stay in daylight.
- **Tests play in daylight** (`open.mjs` sets it), so their pictures do not depend on the hour. The S122 block tests the rest.

## Renting out cars (v1.82, 2026-12-28)

From level 4 the car market has a counter where people from the coffee meets ask for a car for 2, 6, 12 or 24 hours. A car that fits their wish pays 40% more, a clean one 10% more, and together that makes one to three stars.

- **A rented car is an errand.** It is stored as a trip with an extra `rent`, so every rule for cars that are away (races, selling, moving, bets) already held. `cat.rental` is an errand that is never offered in the list of deliveries.
- **Little in the save.** Who asks follows from the calendar (`asksAt`), so only the stars, the number of customers and the people already served are kept.
- **The price is the one on the screen.** `rentOut` gets the coins the player saw. If the car got dirty meanwhile, nothing happens and the new price shows.
- **No risk.** The car is never lost or damaged and the pay never spoils. It costs fuel, dirt and the time without the car. A player with one free car is warned first.
- **Pay by the root of the value.** An expensive car earns more per hour, but not so much more that cheap cars are useless. Longer rentals pay less per hour, because they ask for less attention.
- **Cars upstairs.** They could not go anywhere before, so the second floor always drew them. Now an empty stand with the time left shows, and a press collects.
- **Seen only in the picture:** the car in the list of rented cars was drawn over the text next to it. Every check had passed, so there is a check for it now.

## Tow truck (v1.83, 2026-12-28)

From level 5 there is a yard for a tow truck on the map of places to visit. People from the coffee meets call when their car broke down: plan the way there, hook the car up, and bring it to the garage.

- **Two different puzzles on one map.** Narrow alleys are quick on the way there but too tight with a car behind. The generator only keeps maps where the way home takes at least 3 minutes more, so it is never the same way back.
- **The target is on the screen.** The star asks for at most 2 minutes over the quickest way per leg, and that number shows while planning. The quickest way home itself shows only afterwards.
- **The engine judges.** `finishTow` gets the crossings and the times of the two presses, and checks every street again (`judgeTow`). The map follows from `seed` and the number of the call, so the save only holds the truck, the stars and the next call.
- **Nothing to lose.** Closing the window halfway starts the same call again. A bad hook still holds, and saying no costs nothing.
- **Pay:** at level 5 between 405 and 690 coins for about a minute, at most 6 a day. The first truck costs 1,500 coins and pays back in three jobs.
- **No fuel of your own.** The truck is not one of the cars, so it works when every car is out or empty.

## The tow truck in 3D (v1.84, 2026-12-28)

The owner rejected the flat drawing: neither the truck nor the car behind it looked 3D. The three trucks are models now, in `scripts/tow/scene.js`, and so is the street.

- **One camera for everything.** The trucks are photographed like the `front` pictures of the cars (45 degrees, 30 degrees from above, no perspective). So any car, with everything fitted to it, stands behind the truck at the right size without a new picture.
- **The nose goes up with a skew.** Without perspective, turning a car around its rear wheels is nearly a skew upwards in the picture. That needs no second set of car pictures.
- **Two files more** for the page (a sheet with 3 trucks, hook free and hook tight, and the street).

## The engine bench (v1.85, 2026-12-28)

People bring an engine in pieces. The player picks the parts, tightens the head, sets the timing and starts it. Chosen by the owner, who asked for 3D pictures.

- **One generator, five engines.** `scripts/bench/parts.js` builds an engine from a list of rows and crank angles, so the inline four, flat four, V6, V8 and V12 share every part. The cylinders are real holes, and the pistons follow from the crank angle like in a real engine.
- **The side is cut open**, like in a museum, so the crankshaft stays in sight after the engine is whole.
- **Order is a graph, not a list.** A part goes on when the parts it needs are on (`parts` in `bench.ts`). There are many right orders, and a wrong pick explains itself.
- **The rules only trust picks and presses.** `finishBuild` gets the list of picks (hints are in it) and two times in milliseconds, and builds the engine again.
- **It moves on the graphics card.** `live.js` is loaded with the first engine. Without WebGL two sheets of pictures of the same models take over. The one-page version puts both live viewers in one file (`scripts/preview/three.ts`), so three.js is there once.
- **Sound:** every engine plays the voice of a car that has an engine like it, through `listen`. The 3D engine follows the same revs (`gas`).


## The New Year party (v1.86, 2026-12-28)

The owner asked for a New Year event with big rewards. There was a small one (S35): three tasks and three items to trade. The party stands on top of it, in `party.ts`.

- **`sum` next to `tokens`.** The road of prizes counts everything collected (`gain` in `season.ts`), so trading for an item never costs a step.
- **A normal player gets the car.** Eight days of daily limits, gifts, two-star shows and tasks make more than one and a half times what the road asks. A test says so.
- **Nothing that was reached is lost.** When the event ends, `seasonNow` keeps the road in `late`, also through Lebaran, until the last prize is taken.
- **Midnight is local.** The screen waits for midnight on the device. The rules have no time zone, so they only refuse before the first place on earth starts the year (UTC+14).
- **The show follows from the day.** `rocketsOf(showSeed(now))` gives ten rockets, and `partyShow` gets ten times in milliseconds and judges them again.
- **The sky is a 2D canvas** with sparks that fly in three dimensions, over the 3D town at night that the races already had. No new files.


## Drag races over a distance (v1.87, 2026-12-28)

The owner asked for drag races by category: 500 m, 750 m, 1 km "and so on". The old drag race (S13) judges four moments and always ends at the same line, so meters mean nothing there. This one is a race of its own in `strip.ts`, and the old one stays.

- **Real meters.** Sixty steps a second: power and mass give the pull, the tires cap it, air slows it down, and every gear ends at a share of the top speed. 500 m takes 12 to 18 seconds, 2 km 28 to 58, depending on the car.
- **Any car can win.** `foeOf` picks, from all cars and engine steps, one that needs about as long as yours over that distance (`ideal`). The rival then drives by the same rules with human mistakes (`botMoves`). A faster car makes a faster record, not an easier race.
- **Only presses are saved.** `finishStrip` gets pairs of tick and button and drives the race again. A press first drives the cars up to that moment, so it counts at its own time on a slow screen too.
- **The strip is live 3D** (`scripts/strip/live.js`). The paint of the car models is shared by all cars, so `wearLook` dresses and draws one car after the other. Nine pieces of roadside of 40 m come back again and again, and the towns of the story stand behind them, so there are no new picture files. A slow device gets fewer dots.
- **Without WebGL** the same race runs with the pictures of the cars. The browser test wins that one, because a machine without a graphics card draws the 3D at about ten pictures a second.


## Turning wheels (v1.88, 2026-12-28)

The owner asked for wheels that turn realistically in every kind of race. Only the 3D strip had that; the wheels of all other cars are part of a picture.

- **One rule for all** in `scripts/cars/roll.js`. The angle follows the speed of the car and the size of its wheel. A real wheel at speed seems to stand still or run backwards on a screen, so `seen` levels off below half a spoke in one picture, and `blur` smears the spokes instead.
- **Side view:** `CarSprite` takes `roll`, and `wheels.tsx` turns the close-up of the shop on the place of the wheel, under the body. `car-wheels.json` says where the wheels are; `node scripts/cars/render.mjs wheels` writes it. No new picture files.
- **Drift and oval** use photos of a 3D car from above. Turning real wheels there would need every photo many times, so `drawShot` lays the turned rim over the photo, in the slant that `wheels()` of the viewer computes.
- **3D strip:** the wheel shader takes the average over an arc (`whirl`).
- **Plain hub caps showed no turning,** so the four cars from the fifties and sixties got slots in their steel wheels, as the real ones have. Their pictures were rendered again.
- **Not turning:** the front wheels do not steer, and cars that only roll through town or stand in a list keep still pictures.


## Power test (v1.89, 2026-12-29)

The owner asked for the dyno I had offered, and it had to be in 3D. Upgrading an engine only changed a number until now; this shows what the money bought.

- **The chart is honest.** `dyno.ts` gives every engine a pull over its revs, by its kind: a diesel is strong low down, a turbo wakes up late, a rotary likes it high. The top of the power line is exactly `carPower`, and torque follows from power and revs with the real formula. The shapes are made up, not measured from the real cars.
- **One number is sent.** `finishDyno` gets how long the gas was held, in sixtieths of a second, and drives the pull again. Letting go too soon to say anything is no test and costs nothing.
- **Green box.** It starts past the top of every engine, so a good test always shows all of the power. It lasts a third of a second to a second and a half. Two stars still pay.
- **Before and after.** Each car keeps its last sheet and the one of the engine before it. The dashed line is drawn from the stage of that engine. The same engine tested twice keeps the old comparison.
- **Power and torque have a panel each.** Two scales on one chart would make them look as if they cross somewhere that means something. The colors were checked for color-blind players, and the chart can be read by pointing, with the arrow keys and as a table.
- **The workshop is live 3D** (`scripts/dyno/live.js`): the player's own car with its paint, livery and plate. The wheels that the real car drives stand on rollers, the others are blocked. The screen on the wall is a canvas. No new picture files. A slow device gets fewer dots.
- **Fixed prizes.** Three paid tests a day and seven marks that pay once, so testing the same car all day earns nothing.


## Driving school (v1.90, 2026-12-29)

The owner picked it from a list of buildings I had offered, on the map and in 3D. It is the first part of the game where the player really steers: the races are about timing, and the drift has one pedal.

- **The whole drive is done again.** `school.ts` runs 60 steps a second. Only the keys are sent, as pairs of a tick and what was held from then on, and `finishLesson` drives the lesson again. A lesson that went wrong is never sent, so failing costs nothing.
- **Every lesson is proven.** A lesson carries the way of the instructor, as distances and turns. `instructor` follows it with the same four keys as the player. The test wants 100 points from it in all twelve, well inside the time. The player can watch the same drive with the Watch button.
- **One size for all cars.** What counts for a crash is 2.5 by 1.64 for every car, so a Mini has no easier exam than an Alphard. A long car can look as if it touches a little before it does.
- **The clock waits** for the first key, so a slow phone that is still loading does not cost points.
- **Reverse is the brake pressed again** after a full stop. A separate gear lever would have been a fifth button on a phone. The button says which of the two it will do.
- **Three licenses with made-up names.** In an earlier message I wrote "SIM C sampai A", but in Indonesia C is for motorcycles, so they are bronze, silver and gold.
- **The ground is live 3D** (`scripts/school/live.js`), with the player's own car, a learner sign on its roof, cones that fly off, working lights and four parked cars. No new picture files. Without WebGL the lesson is a plan from above.
- **The map got taller**, from 1010 to 1135, because the school stands behind the other houses. The rest of the map is drawn about 11% smaller on a wide screen.
- **Not known yet:** how hard it is for a person. The times and prizes are a first guess, and nobody has driven it on a real phone.

## Online taxi (v1.91, 2026-12-29)

The owner asked for an online taxi with an office on the map, and passengers "at any time". So there is no limit a day, no waiting and no fuel.

- **A town to drive in.** `taxi.ts` has a grid of 6 by 5 junctions with 16 places. Unlike a lesson you may drive anywhere. The navigator finds the shortest way without turning around, and thinks again at every junction.
- **The whole ride is done again** from the keys, like a driving lesson. The lights follow the clock of the ride, and the other cars follow simple rules, so the engine sees the same traffic as the player.
- **Traffic that cannot lock up.** Every other car drives around its own blocks, always to the left, and no two share a street side. They stop for you, for red lights, and before a junction when you are coming. That last rule took a careful computer driver from 92% to more than 99% of rides without a mistake.
- **Every order is possible.** `chauffeur` drives with the four keys of the player. 599 of 600 orders came out at 5.0, and all of them within the time.
- **Fares.** Paid by distance, so looking for other orders brings nothing. The rating decides the tip, not the fare. Rush hours follow the clock of the device, like day and night in the garage. A ride that starts in the rush hour is paid for it.
- **The browser test drives a real ride.** `byTheClock` holds the clock of the page still between the keys, so the ride comes out the same on a slow machine.
- **One older check changed.** "The wheels turn on the oval" compared two moments 0.2 seconds apart and failed once at phone size. It now waits until the wheels have turned, and still fails when they never do. The market check sold two cars about 0.6 seconds apart, which the game takes for a double tap on a fast machine, so it now waits a little longer. Clicks that build a 3D place may take 40 seconds instead of 6, because the test machine has no graphics card.
- **Not known yet:** what a person earns in ten minutes. With no limit a day the fares may turn out too high or too low next to other work.

## The taxi is always in 3D (v1.92, 2026-12-29)

The owner sent a picture of a taxi ride that was a flat plan from above, and asked for 3D. That was the view for browsers without WebGL.

- **A second painter.** `soft.js` draws the same town without a graphics card. It turns every wall, roof and wheel into flat faces, leaves out what looks away from the camera, and fills the rest from far to near on a plain canvas. It takes the same input as `live.js`, so the window does not know the difference.
- **One town.** The places of houses, trees and lamps moved to `plan.js`, which both painters read.
- **It holds on.** WebGL is tried twice, the second time with less. A graphics card that gives up during a ride is replaced after a second, and the ride goes on. A livery that will not load no longer costs the 3D view.
- **Simpler there:** all cars have one round shape in their own color, without livery, rims or neon.
- **Not known yet:** how smooth `soft.js` is on a real slow phone. It lowers its sharpness and how far you can see when it falls behind.
- The driving school still showed a plan from above without WebGL. That changed in v1.93.

## The driving school is always in 3D (v1.93, 2026-12-29)

The owner wanted the same for the driving school.

- **One set of tools.** The camera, the faces, the round things and the chubby car moved out of the taxi into `scripts/cars/pen.js`. The taxi and the school each keep a `soft.js` that says what stands where.
- **One ground.** Trees, tires, walls and the edges of the road are in `scripts/school/plan.js`, which `live.js` and `soft.js` both read.
- **New in the pen:** `tube`, for poles, tires and cones, also when a cone lies on its side.
- The plan from above is now only the small picture on a lesson card.
- Strip races and the dyno still show ordinary pictures of the cars without WebGL.

## Chubby cars without a graphics card (v1.94, 2026-12-29)

The owner asked whether the car in the driving school could be chubby like the rest of the game. The painted fallback had one boxy car for all models.

- **The real models.** `scripts/cars/shell.js` takes the shape from `build.js` with some of its rows and columns, about 2,000 to 5,000 faces near by and fewer than half far away. Body kits, mirrors and racks are simplified by joining points that lie close together.
- **Photographs for skin.** The colors come from shaders, which need a graphics card. So `node scripts/cars/render.mjs flat` photographs all 43 cars from the side, the tail, the nose and above, in white, with a map of what is paint. Two files, 1.2 MB, only loaded without WebGL. The panels are those of a livery, so liveries fit without extra work.
- **Dot by dot.** `drive` in `pen.js` fills the faces in memory with a depth for each dot, then lays the car on the canvas.
- **Left out:** the color of window film and of shop lamps.
- **A bug found on the way:** in the one-page version (`app/preview`) the taxi since v1.92 and the school since v1.93 did not wait for their 3D scene, so driving never started there. The browser tests play the normal version and did not notice. A rule test now checks that every window waits.

## Room for the map (v1.95, 2026-12-29)

On the owner's phone the small map of the taxi touched the rating above it: the map had a fixed place, and the rating was as high as that. The rating, the map and the words of the passenger now stand in rows that follow each other with 8 px between them. A browser test measures the gap. The owner then asked for a smaller rating: it is one line now, a star and the number, and the word is only there for screen readers.

## Chubbier cars (v1.96, 2026-12-29)

The owner wants every car to follow the theme of the game: chubby, still 3D, in the way of the cars of Car Town. No cars were added.

- **One place.** Only `chubby()` in `scripts/cars/models.js` and the outline in `build.js` changed, so all 43 cars and every screen follow: the photos, the live 3D and the drawn cars for browsers without a graphics card.
- **The shape.** Long cars lose more length than short ones. The body bulges at the shoulders, roof and hood are domed, corners are rounder within limits, tires are wider and rims a little bigger.
- **By kind.** The owner added: the Alphard is tall and chubby, the Fortuner big and chubby. So there are kinds: vans get a taller cabin and less length, SUVs and pickups more width and bigger wheels, sports cars stay low and wide, small cars become a ball. The pictures of the windows stretch with a taller cabin.
- **Put right on the way.** The wheels of low cars stuck out of the rounder nose, so they sit deeper (`tuck`). Roof rails follow the narrower roof. The rear windows of the Jimny and the Kombi had shrunk to a line.
- **The reference.** The site the owner named still answers automated visits with 403, also after the owner allowed it in the network settings (29 December 2026), and that was respected. So the cars follow the owner's words and general knowledge of the style. Nothing was copied.

## Travel business and a map you can drag (v1.97, 2026-12-29)

- **Asked for.** A travel business with an office on the map, first with an Elf, later more vans or the Hiace from the profit; only Jakarta to Bandung and back; cheap on normal days, dearer on weekends and holidays, promos on random days with random discounts.
- **The money.** One trip pays the fares and tips minus fuel, toll and the driver. A van leaves only when the riders cover the costs, so nobody loses money. Prices are a first guess and not played for days.
- **The calendar.** Jakarta time. Holidays that move with the moon are listed until 2036, Nyepi and Waisak included (the owner asked for them). 2027 was checked against press reports of the government's official list; its own page could not be opened from here. Later years are calculated and can be a day off.
- **The vans.** New 3D models of their own (`vans`), chubby with the shape of the real ones. They are not for sale in the shop.
- **The map.** With 17 places the map was full. The owner asked to be able to move it: it now opens larger, around your garage, and can be dragged and zoomed.

## Land for your businesses (v1.98, 2026-12-29)

- **Asked for.** The land of the player's own businesses is sold in the shop, not on the map. The business then appears on a random spot of the map, after some time to build.
- **Which ones.** Online taxi, travel and tow truck, as the owner named them. The drive-in belongs to somebody else; it and everything else on the map stay as they were.
- **How.** The engine draws one of six free spots and notes when the building is done: 3 hours for the taxi, 12 for travel and 6 for the tow truck. The owner wanted a fairly long wait that gems can cut short: one gem per hour left. The map shows three steps of work with a crane and the time left. The engine refuses the business before that.
- **Older saves.** Who already ran a business keeps it for free, where it always was. Prices and times are a first guess.
- **Also.** The menu Cars is now called Shop, since it sells land too.

## Ambulances for hire (v1.99, 2026-12-29)

- **Asked for.** A business that rents out ambulances, with a hospital on the map. The player needs money for the first car, a Mitsubishi Colt L300, and trades up in this order: Suzuki APV, Daihatsu Gran Max, Hyundai Starex Mover, Toyota Hiace, Toyota Alphard 2026. All with an ambulance livery, chubby, and shaped after the real car.
- **How.** The land is sold in the shop like the others (level 6, 2000 coins, 8 hours). Three people always want to rent, for 10 minutes up to 8 hours; a better car earns more and may take bigger requests. Up to three ambulances, five ranks, an own window with the yard of the hospital.
- **Cars.** Four new shapes; the Hiace and the Alphard were there. Milky windows at the back, a bar of lights, and AMBULANCE in mirror writing on the hood. The sign is a blue star with six arms, since the red cross is protected by law.
- **Found on the way.** The wide pictures of the travel road and the yard were cut off on wide, low screens, so cars stood beside their lane. Both now keep their shape. Requests used to change when a car was traded up; the list is now fixed until it is used.
- **First guess.** Prices, pay, times and the number of rentals for each step.

## Nadh Truck (v2.00, 2026-12-29)

- **Asked for.** A business that rents out trucks: small and large boxes, pickups and food trucks, based on the Colt L300, Toyota Rangga, Hino Dutro, Isuzu Elf Giga, UD Trucks, Toyota Dyna and Mitsubishi Fuso, starting with the L300. Every job its own purpose, land from the shop, a long build that gems can finish, and a random place on the map.
- **Changed while building.** The first pictures had the name of the business on every truck. The owner wants the livery of whoever rents it, so the name is now only on the warehouse, and the box trucks and food trucks are painted for the renter, cab included.
- **Start.** The owner wants one Colt L300 from the beginning and money as the only condition for a bigger truck, so there is no number of rentals to reach, unlike the ambulances.
- **How.** Seven cabs times twelve bodies on two sheets. Four requests at a time, the second always for a food truck. The names of shops and couriers are made up.
- **Twenty at once.** Asked for later: up to 20 trucks. The yard turns pages of four. A button that sent every truck at once was taken out again: the owner wants only trucks with a renter to leave, one for each, and new renters turn up after every rental. Every truck after the first, and every trade, can be paid with coins or gems, at the rate of the gem swap.
- **Found on the way.** Four cards in a row were too narrow on a phone held sideways; there are two now.
- **First guess.** Prices, pay and times.

## Car insurance (v2.01, 2026-12-29)

- **Asked for.** An insurance system for cars with several companies, not one of the owner's businesses.
- **Accidents came along.** Nothing in the game could damage a car, so insurance would have had no use. Now something small happens about once every 8 to 15 drives, from level 5 and with two cars or more. A damaged car waits until it is fixed.
- **Never stuck.** Fixing it at home is free and takes 1 to 4 hours. Rented-out cars, practice, stakes and the knockout are left alone.
- **How.** Six made-up companies differ in what they cover, the price, your own share, the speed and the number of claims. The policy sits on the car. Quiet policies make the next one up to 30% cheaper.
- **Found on the way.** A row of cars in a fieldset made the window slide sideways on a phone; the test looks for that now.
- **First guess.** Prices, the share of the bills and how often something happens.

## Business garage (v2.02, 2026-12-29)

- **Asked for.** The vehicles of the player's businesses belong in the garage too, also while they are rented out, and in the list of cars and the gallery, by type.
- **Nothing saved.** What you own follows from the businesses, so old saves have it at once. Trades go one step at a time, so the gallery knows what you had before.
- **One model for two uses.** The vehicles were built inside the scripts that photograph them. They moved to `parts.js` files, and the viewer in the game builds the same ones. The pictures came out byte for byte the same.
- **A hall of its own.** Up to 20 trucks do not fit on the garage floor, so they stand in a hall behind a button there, three to a page.
- **Not in the garage scene.** The floor of the garage itself still holds only your own cars.

## Browser test of the EV District (v2.03, 2026-12-29)

- **Missing.** v2.03 came without a browser test. `e2e/ev.mjs` (`PART=electric`) now goes through the map, all 36 dealers, buying, paint, rims, a race, the market and the gallery.
- **Found.** The district made the map about twice as tall, so with the whole map in view the pins of the town lay on top of each other. They are smaller there now and leave out their names. `people.mjs` counts 56 places, and checks that no pin hides another.
- **Still open then, done in v2.04.** An electric car ran on gasoline: its window and the races said Bensin, like any other car.

## Batteries and charging (v2.04, 2026-12-29)

- **Asked for.** Baterai instead of Bensin, a charger for the garage for coins or gems, and an SPKLU on the map. While it was built: quicker charging at the station for more money, prepaid tokens like those of PLN for the garage, and free, quick charging at the dealer of the car's own brand.
- **Same number, other words.** The charge is `car.fuel`, so every save opens and every race costs the same. `useEnergy` picks the word and the icon for a car. The only new thing in a save is `state.power`, the meter.
- **The station sells its speed up front.** Finish now for 2 gems would have been cheaper than the quickest speed, so it is gone there and at the dealers. It stays for charging at home.
- **Free at the dealer** makes the station the convenient choice, not the cheap one: it charges every brand, and the race windows offer it directly. The dealer means a visit to the map.
- **The name PLN** and its logo are not in the game, the tokens are just called token listrik.
- **A double click bought too much.** After the charger was bought, the button moved and the second click landed on a token. What was opened now stays open, and the token buttons rest for a moment after a purchase. Found by `PART=electric`.
- **Still odd then, done in v2.05.** Service of an electric car listed engine oil and spark plugs.

## Service for electric cars (v2.05, 2026-12-29)

- **Asked for.** A check of the battery and the coolant instead of oil and plugs. The air filter became a cabin filter, since an electric car has no intake either.
- **Same ids, other names.** `careFor` gives the parts of a car under their own names. The ids, prices, times and wear stay, so no save changes.
- **After a hard race** the result says what wore. The result windows do not know the car, so `strain.electric` tells them.
- **Still odd.** The engine window of an electric car still sells a turbo, injectors and other parts of a gasoline engine.

## Races for electric cars (v2.06, 2026-12-29)

- **Asked for.** Races for electric cars apart from those for gasoline cars, in every kind of race.
- **Two kinds, one set of rules.** Every race has an electric twin whose id starts with `ev-` (`champ:ev-…`, `pot:ev-…`). The old lists stay as they were, so old saves, seeds and results do not change. `raceCar` in the engine turns down a car of the other kind with the error `kind`.
- **Apart:** ladders on the town map, daily rivals, championships, cups, distance races, drift, ovals, pots and bets, with records, stars and first prizes for each. **Shared:** the daily limits on rewards, so there is not twice as much to earn in a day.
- **Shared progress:** the story, challenges, friends and the bosses of the map adventure. The same person comes in an electric car (`electric`), picked by name so it is always the same one.
- **Limits of power.** The weakest electric car has 269 HP, so the electric leagues are 320, 450, 620 and 900 HP, and the first cups start higher. A challenge on Easy may turn a rival down below what the car has.
- **Titles** that count medals or stars count one kind at a time, the better of the two.
- **Fixed on the way.** A save with an open distance race in an electric car was refused as damaged.
- **Open races of before** run on: a cup or a bet that was started with an electric car can be finished. The final of an open pot for coins needs a car of the pot's own kind.

## A new town (v2.07, 2026-12-29)

- **Asked for.** A town that looks a little more realistic, with more detail, but still a cartoon, and a tidier plan for all of it.
- **One photo instead of a drawing.** The boxes in SVG could not carry more detail: every window is a shape the browser has to lay out. The town is now a model in three.js, photographed once from the angle of the map. Only the pins, the car at the Ferrari dealer and your own businesses are drawn on top.
- **One plan.** `scripts/city/plan.js` says where every block is. The model, the pins and the unit test all read it, so they cannot drift apart. Rows of five and four blocks, a street of two lanes between all of them, houses and fields around it.
- **Nothing in a save changed.** A business keeps the number of its spot; that number is now a block.
- **Size.** 1.6 MB for the town, loaded when the map opens, behind a small version of 0.2 MB that is there first.

## The Angkot Garage (v2.08, 2026-12-29)

- **Asked for.** A business that rents out public minibuses, 19 models from the oplet to electric shuttles, up to 20 at once, gasoline and electric clearly apart, with routes in Jakarta and Tangerang.
- **No ladder.** Any model can be bought for the next free place, or traded for one that stands still by paying the difference. So the models a player ever had are written down (`had`), for the gallery.
- **Two kinds.** Gasoline pays 3 coins a kilometre. Electric ones pay for kWh at the price of the largest token, earn 10% more, and one request in four is for them alone. The Panther and the L300 are diesels, and count as gasoline here.
- **Requests stay fair.** The first one can always be done by the oplet, and a new angkot does not chase away the list on screen.
- **3D.** One builder with a row of numbers and a face per model. Places on the boards, no brands.
- **Six businesses, six spots.** The map is full now: a seventh business needs a new block (added in v2.09).
- **Checked** with the unit tests and with `e2e/angkot.mjs` at 1440 and 390 px. The full browser test was skipped, as the owner asked. Prices and pay are a first guess.

## The Bus Terminal (v2.09, 2026-12-29)

- **Asked for.** An intercity coach company: land with a building time, Jakarta - Bandung and back, 90 coaches in five classes, 1-1, 2-2, 3-3 or up to 20 at once, liveries in the style of Java, a telolet, and a gallery by class.
- **Twenty bodies, ninety coaches.** A coach is a body on a chassis. The body is what you see, the chassis is power, axles, price and fare. So there are twenty models in 3D and six liveries, one sheet of pictures for each.
- **A coach stands somewhere.** It stays in the town where it arrived, and `departBuses` sends each one to the other end of its line. That is what makes 1-1 and 3-3 real: the button takes as many from each town.
- **What the button says is what happens.** `busPlan` is used by the screen and by the engine. Only the tip is a surprise. More coaches the same way share the riders, but no trip ever loses money; the unit test tries every coach on every line.
- **Out of the hall.** Other businesses keep a rented vehicle in the garage. The owner asked for the opposite here, so only a coach on the road leaves its place, and a line says how many are away.
- **A seventh spot.** The garden block of the town became `lot6`. The older spots kept their numbers, so saves are untouched.
- **The horn.** Six tunes from code, no audio file. It rings on departure, at the terminal and next to the 3D coach.
- **Found by the tests.** Sending 6 and then 14 coaches within 0.6 seconds was taken for a double click, because both used one tag. The tag now holds the coaches.
- **Prices, fares and times** are a first guess.

## Electric coaches (v2.10, 2026-12-30)

- **Asked for.** Forty of the ninety coaches electric, fully apart from the fifty on gasoline, on the same lines. Tanks and batteries that run empty, charging cheaper than fuel, lower rental costs, other prices, up to twenty of each, and trading up.
- **Same bodies, other chassis.** Every body has two electric chassis. They took the place of two gasoline ones, so the total and the size of each class stay. The owner asked for exactly 90.
- **Nobody loses a coach.** A saved coach on a chassis that is gone gets one worth at least as much (`refit`). The first electric coach arrives when an old save is opened.
- **Energy is kilometres since the last fill.** Nothing saved means full, so old saves needed no new field. The fuel left the cost of a trip and is paid at the fill; the unit test checks that a trip still earns more than its fill.
- **"Biaya sewa"** was read as what a trip costs the company: platform, toll and crew. 30% less for electric ones.
- **Two fleets, two crowds.** Coaches of one fleet do not take riders from the other, so each can be run on its own.
- **Power, range and prices** of the electric chassis are numbers of the game.

## v2.11, sharper cars (owner request with two pictures as illustration)

- **One engine, all cars.** Paint, glass, lamps and wheels are shaders in `scripts/cars/build.js`, so the change reaches the 43 cars, the 107 electric ones, the vans, ambulances, trucks and angkots, in pictures and in live 3D.
- **The owner's pictures are not in the repo.** They set the direction only: a mirrored horizon in the paint, dark glass, deep rims, a longer and lower body.
- **Layers stay as they were.** Paint is still a grey of at most 1 and shine is still white with alpha, so any paint, film and livery works on the new pictures.
- **Longer by up to 26%, no wider.** Length plus width must stay under 4.46 m, or the car runs out of its picture at 45 degrees. Business vehicles kept their size.
- **Base pictures at 1.5 times.** `show`, `turn` and `rims` are 960 by 840 a view; places are still counted in 640 by 560, and the code that cuts pixels scales by the width of the sheet. Parts, tires, lights and maps stayed at 640 to keep the repo small.
- **Six cars got drawn faces** (Mini, Beetle, AE86, Mustang, R34, Hilux), which until now had the generic lamps of the shader.

**Speed after the new paint (v2.11).** The first version of the new shaders made a live 3D car twice as slow without a graphics card, and the browser tests timed out on it. Three things brought it back to the speed of v2.10: `gloss` remembers its answer, drawn panels use `crisp` (sharp filtering) only for photographs, and the rim designs stand in the wheel shader once, in a loop, because every copy has to be compiled. The bigger sheets also slowed the dream wall (24 cars at once), so silhouettes there skip the wheel sheets and rows outside the window wait.

## v2.12, EV tires, 15 new rims, five of them for gems (owner request)

- **Tires have a side now.** `parts` keeps the six petrol tires, `evTires` holds six for electric cars, and `suits` decides. `fitPart` refuses the wrong one, `upgradeSave` takes petrol tires off electric cars and pays their full price back, and rivals in electric cars wear the EV tire of the same style (`evFit`).
- **An effect in whole numbers.** The battery counts units of two per race, so what a tire saves adds up in hundredths (`car.eased`) until it is a whole unit. Power stays untouched: the same tires on both sides of a race would only have moved all numbers.
- **New rims stay out of `rims`.** Rivals, auctions, the dealer and prizes draw from that list with a seed, so a longer list would have changed what waits for players. It also makes sure that nothing gives an exclusive rim away.
- **One drawing routine for all new rims.** `molds` in `scripts/cars/rims.js` is a table of numbers for one shader function, so a new rim adds nothing to the time a phone needs to prepare the shader.
- **One sheet a rim, not one a car.** 15 rims for 43 cars the old way would have been 30 MB. All wheels look the same from one angle apart from their size, so a rim is photographed once in five views (40 KB) and stretched to the box of each wheel in `car-rims.json`.
- **Gems prices** run from 30 to 80. A level that is a multiple of five pays 2 to 10 gems and the dearest thing for gems was 40 until now. A first guess, like all prices.

## v2.13, the car wash (owner request)

- **"1-1, 1-2, 1-3" is read in two ways at once.** A number takes that many cars from the queue with one press (1 to 10), and every car gets one, two or three workers. There are ten workers, so three on each car means three cars.
- **Customers come from the clock.** `comer(seed, minute)` says who came in a minute, and they wait half an hour. The hour, the weekend and the weather set how many, and one minute in fifteen always brings somebody, so there is work at night. Only the cars in the bays and the served minutes are saved.
- **Two kinds of costs.** Soap and wages come off at the till, so a wash can never take coins the player does not have. Power collects on a meter. At 120 kWh it goes off; a part can be paid, so nobody gets stuck. Nothing is charged while nobody washes.
- **An eighth spot.** The playground became `lot7`. The numbers of the other spots stay, because saves know them.
- **The live view** melts the station into one mesh per material and draws every car in a pass of its own, because the paint is shared by all cars. Foam lies where rays hit the body. It adds one car per frame when the window opens, draws less sharp on a slow machine, and shows a photo while it loads or without WebGL. Without a graphics card ten cars run at one or two frames a second.
- **Prices, times and crowds** are a first guess.

## v2.14, what the dealers do besides selling (owner request)

- **Nothing new is saved.** Rates, trade-in shares and offers follow from the name of the brand and the week (`dealership.ts`), so old saves and backups open as before. Only `car.care` got three more parts (`align`, `aki`, `gear`), which `upgradeSave` fills in as new.
- **Who services what.** Ferrari is the only petrol dealer in the game, so it takes every petrol car. The electric dealers take every electric car. A brand always takes its own, so BMW also services a petrol BMW.
- **Dealer or workshop.** The dealer is always dearer (1.1 to 2.4 times) and done at once; the workshop is cheaper and takes minutes.
- **A trade never pays coins out.** The value starts from the market price, capped at the price of a new car, and a share below 100%. When the old car is worth as much as the new one, a dearer one has to be chosen. So nobody earns by buying on the market and bringing it here (tested).
- **Trade-in and the last car.** One goes and one comes, so the last car may be traded, and the new one stands where the old one stood.
- **The kind of offer moves on by one each week,** so a dealer never has the same kind twice in a row.
- **The test drive is not in the engine,** because it costs and pays nothing. `testdrive.ts` has the physics.
- **The picture never gets less sharp by itself.** The owner asked for this during the work: the car has to stay the real 3D model of the car that is tried, and the quality may not go down. The other driving games do lower it on a slow device. The price: on a phone without a good graphics card the test drive can stutter.
- **The same for the car on the lift** (owner, later the same day). It wears its livery, body kit, lamps and plate, through `dress()` of the driving school, and the camera stands closer.
- **One building, two drawers.** `parts.js` uses the building of the map (`district.js`) five times as large. `live.js` draws it with the graphics card. `soft.js` paints the same faces with a depth for every dot; the older painter's method would show things through walls.
- **Rates, shares and offers** are a first guess.

## v2.15, the yearly motor show (owner request)

- The owner asked for a hall like the big car shows, with SPG crew, a price war and work for the player. The show has a name of our own, because the names of real shows belong to others.
- It opens on 26 December for 31 days, so it was open on the day it was made. `FAIR` holds the dates.
- Everything on show follows from the date. A brand watches one other brand, in a ring that is new every year, and goes one percent below it when it is dearer.
- A cheap car could be sold at a profit. So a car keeps its discount (`promo`), and every way to sell a car takes it off. A test tries them all.
- The owner asked for an entry ticket: cheap in the week, a good deal dearer at the weekend. It is 150 and 500 coins for one day. A shift that began before midnight can still be finished and paid.
- After the twelfth souvenir a car comes with 20 litres of fuel, not with a gem: coins must not turn into gems.
- 49 booths with real cars would be too heavy. The booth you look at has the full cars, all others have the light shape with photographs on it from `shell.js`. Booths in front of the camera are left out, and the full cars are made only once the camera has nearly stopped.
- The painter without a graphics card moved from the dealer to `scripts/cars/dots.js`, because the hall uses it too.

## v2.16, quizzes at the booths, price lists and dealer staff (owner request)

- The brief used the name of a real show. The label in the game is Harga Pameran, because the names of real shows belong to others.
- The questions are made from the data of the brand and the year, so a new car or brand takes part by itself. All three answers are sent at once and checked in the engine.
- A list of prizes for each of 49 brands: three steps, and a test keeps them all different. One gem at eight booths is the most a player can win of those, once a year for each booth.
- A car coupon goes into `promo`, like every other discount of the show, so it cannot be sold at a profit.
- The quiz stickers have a list of their own. In `merch` they would have come with a car.
- While this was being made the owner asked for a bag: price lists go home with the player and can be read in the garage. A list saves only its brand, place and day, because the prices follow from those. The bag is made for other things as well. It also shows the coupons, which had no place of their own.
- A game month is a real week. A real month would leave the staff tab empty for too long, and the dealers already change on Mondays.
- Wages are paid by the dealer and not by the player, who owns no dealer. The player earns a small fee instead, and cheaper service where the name of the dealer is good. In a simulation a player who works through all 36 dealers earns about 3,000 coins a week.
- Good pay gives a better mood and a better name but costs budget. Low pay is mostly refused, and an empty place hurts the name of the dealer.

## v2.17, dealer prices for six months and Secret friends (owner request)

- A game month is a real week, as for the dealer staff. The Ferrari dealer and the 36 electric dealers change prices every six months, each in its own month, by -9 to -3 or +3 to +10 percent of the catalogue price. The first period is the catalogue price, so nothing changed for players on the day of the update. The floor of -9 keeps the motor show (10 percent and more) cheaper.
- A showroom list holds its prices for six months from the day it was taken. The player pays the list or the dealer, whichever is lower. Petrol brands without a dealer price of their own stay at the shop price, and show lists still count for one day.
- A car bought below the catalogue price keeps the difference as `promo`, so it cannot be sold again at a profit (tested).
- Rare guests are worked out from `phone.seed` and the event, not rolled on opening, so a reload changes nothing. A guest whose number is saved does not come again.
- `duel.ts` needs the guests, and `secret.ts` needs the motor show, which made a circle of imports that only broke outside the bundler (in the e2e script). Hence `secret-friends.ts`.
- The browser test found two double-press faults: the second press on "Bawa pulang" opened the car below it, and the second press on "Ajak kenalan" saved the contact.
- The four names belong to real people. What they say and own is made up. Permission is needed before a public release.

## v2.18: the NASCAR career

The owner asked for it by name, which replaces the older rule about real racing series. The word is only the name of the mode and of the car category. Tracks, drivers and sponsors are invented and there are no logos.

- The race is a seeded simulation of 60 steps a second. The screen sends the pressed keys only, and the engine drives the race again. A race that was left is started again from the grid for free, because the seed and the car are fixed when it is paid.
- Stock cars live in `state.nascar`, not in `state.cars`. So fuel, service, rent and selling do not touch them, and old code that counts cars stays right. They do take a place in the garage.
- The three difficulties share the cars, the crew and the coach, and nothing else.
- Overtime has a chance of 1 in 4, written on the career tab.
- Every 3D view has a second drawing without a graphics card, as in the other driving games.
- The browser test found that a double click bought two levels of an upgrade: the tag held the level, so the second press was another action. The tag no longer holds it.
- A double press on Pit called off the stop it had just asked for. A second press within 0.6 seconds is ignored now.

## v2.19: the Formula 1 career

The owner asked for the eleven cars of 2026 by name. Team and car names are real because of that; circuits, drivers and sponsors are invented, and there are no logos.

- The race is the one of the NASCAR career with other rules: circuits that also turn right, a battery for Boost that fills while braking, no overtime, and a stop everybody has to make. The screen, the hall and the replay are shared, so a change there needs both browser tests.
- Upgrades belong to a car, not to the team, as the owner asked. So a better car starts from zero, and the crew of a car is one of its five upgrades.
- Everybody who finishes is paid. The last place gets most of its running costs back, so a player can never get stuck.
- The special car comes with the first world title on any difficulty. Later titles pay 30,000 coins in its place.
- Your garage on the map has twelve empty bays in the picture. The cars you own are laid over them, so a new car is there at once without a new picture.
- The browser test drives on a clock that is sped up and mostly without a graphics card. The first seconds are looked at with one.

## v2.20: petrol brands and their dealers

The owner asked for every petrol passenger car brand sold in Indonesia, with the dealers of the EV District as the example.

- 34 new dealers and the Ferrari showroom make 35 petrol brands. A brand that sells both has two dealers on the map and one booth at the motor show, so dealer ids start with `ic-`.
- 115 new cars. Veloz, Brio and Mobilio were in the shop already, so their dealers sell those and there is no second one.
- The cars are not in `allCars`. Rivals, auctions and prizes draw from that list, and a longer list would change what is waiting for a player. Quizzes stay on the old list for the same reason.
- The petrol dealers use the window of the electric ones. Service got fuel, tires and rims. Fuel at a dealer costs what it costs at the pump, and is there at once.
- Test drives at petrol dealers, Ferrari included, are limited to three a day each, as the owner asked. Electric dealers stay without a limit.
- The town picture grew by eight rows. The pins are sized by the height of the map, so their size was scaled to keep them as they were.
- Shapes come from one table row per car, like the electric cars. They follow the kind and the marks of the real car and are not exact copies.

## v2.21: made to fit a phone

The owner plays on an iQOO 15R (2750 x 1260, 2.18 to 1) and asked that nothing is cramped on it or on other usual Android phones, upright or on its side.

- Checked at 360x786 and 786x360 (that phone), 786x304 (with an address bar), 360x640, 640x360, 412x915 and 915x412. This was a browser made to these sizes, not the phone itself.
- On its side the tabs stand in the title bar. That gives every window with tabs about 50 px more of the 360.
- `short:` means on its side. `upright:` and `tall:` are new and mean upright, and upright with room for one column of round buttons.
- A window shows a small arrow while there is more below, because the owner could not tell whether a window was cut off or could be scrolled.
- Playing every part at these sizes found real faults: the card of a neighbor covered the Go home button, the sign of the next plot covered a car, and the arrow for the next car lay on the zoom buttons.
- The smallest step of the town map is 28rem wide on its side. The whole town in 280 px of height could not be read.
- A window that closes under a double click hands the second half to the button below it. In the Mystery Box that bought another box. Buttons that spend or open something there now ignore a click with `detail` of 2.
- On its side a message stands at the left, over the picture of a window, and only the newest one shows there. Without a window both show, or the stars of a customer would be missed.
- The driving school hid "Start over" and "Try it yourself" on a phone on its side. They now stand on the picture, away from the car.
- `e2e/android.mjs` keeps this from slipping back.

## v2.22: the car audio shop, running costs and taxes

- The owner asked for real brand names here too. They stand only in the text: no logo and no writing on the gear.
- The ninth plot (`lot8`) took the place of one of the green squares, so older saves keep their spots.
- The land can be bought with coins or gems. Only this plot has a price in gems.
- You can always do one job yourself, for free, so nobody needs a team before the first coin.
- A bill for the audio shop comes only for a month with work in it, and taxes are capped at 15% of the coins that came in. Months without the game are not billed. Otherwise a holiday would end in debt.
- Only the audio shop has these running costs. The older businesses keep their own bills (power at the car wash, fuel, crews), so nobody pays twice.
- A finished job on your own car is put on at the next action. The screens show it at once through `booksNow`.
- The due date shown is the last day to pay, a second before the deadline at midnight.
- Test the sound is our own beat through filters: a factory radio has no bass and some noise, a full package has all of it.
- Prices, wages and taxes are a first guess and were not tried over several real weeks.

## v2.23: the car interior shop

- The owner asked for a copy of the audio shop. Bays, team, books and bills are now one piece of code for both, and only what is sold differs. The audio shop kept its save and its action names.
- The cars are closed bodies without an inside. A shader leaves out everything above the belt line, the same part is drawn again as a lid that swings open, and a cabin is built inside from the size of the car. So every car has one without a model of its own.
- A mid-engined car gets two seats. Others get rows by the length of their cabin.
- Only the preview in the shop shows the cabin. In the garage the windows are dark, so a new interior cannot be seen there.
- The tenth plot (`lot9`) is a new block next to the race arena, at the end of the list, so older saves keep their spots. The name of a rival stands right behind it and covered the pin, so pins hang lower there.
- On a phone the cabin sticks to the top of the panel. Before that the colors were below the picture, and nobody could see what a color did.
- Wood, carbon and lights are not offered for every part: nobody sits on wood.
- Prices and wages are a first guess.

## v2.24: busy and quiet moments

- The owner wants crowds that are random and still fit the moment. So a business has a luck of its own that changes every forty minutes, and the hour, the weekend, a holiday or the rain adds or takes one step.
- Nothing is saved. The crowd follows from the player's number and the clock, so the garage, the engine and the tests agree without storing anything.
- Quiet never means closed. There are always two requests, one waiting car and a coach that earns money. A test looks at a whole week for every business.
- The engine takes every request that could exist, not only the ones on the screen. Otherwise a request would vanish under a finger when the crowd changes.
- Travel and coaches already knew weekends and holidays, so only the luck was added there.
- The extra requests are drawn after the old ones, so nobody's open list changed.
- How strong a crowd is (5% and 10% more pay, 20% for a shop in town) is a first guess.

## v2.25: the AC specialist, side jobs and level 200

- The owner asked for twenty vehicles at once. Twenty bays from the first day would make the crew pointless, so four are open and every technician opens two more.
- An automatic shop has to give the same result however often somebody looks. So it is played again minute by minute from the last look, for four hours at most, and a test compares both ways.
- Vehicles are written as a car id or as `w:type:kind`. That way every car and every vehicle of a business can come, also the ones that are added later, and all of them are the 3D models that were there.
- Power, freon and rent come on the bill at the end of the month like in the other shops. The estimate before a job already counts them, so what the button promises is what is left.
- Every service pays for itself, for every vehicle, also with 25% off. That is tested for all of them.
- A week of the AC shop brings about 1.7 to 1.9 times what the car audio shop brings with a crew of three to eight. That is a measured first guess: the land is dearer and it is watched less.
- A side job answers from the player's number and the count of asks. Loading the page again does not change a no into a yes. The chance is on every button.
- Up to level 100 the XP is what it was, so nobody loses anything. The second hundred goes on with the same steps.
- The owner asked to leave out the long browser suite for this version. The rules, the types, the build, and short browser runs of the AC shop, the side jobs, the land and the map were done. The other parts of the suite were not run.

## v2.26: names, shops, the arisan and road trips

- The signs in the yards are part of a photo, so the new name is drawn over the painted board, at the same place and slant. In the shops that are live 3D the texture of the sign itself is painted again. Without a name of your own nothing is drawn, so the pictures are as sharp as before.
- Going back to the first name is free. Only a new name costs gems, and sending the same name twice costs nothing.
- The words "NADH TRANS" on the coaches and "GEMBUL TRAVEL" on the vans are part of the pictures of the vehicles and stay. Only the building changes its name.
- The shelves are settled from the last look, like the AC shop in automatic mode, and a test compares looking often with looking once.
- A small job of a business is `shop_task`. It was `chore_done` for a while, which already counts the chores for the neighbors; the mission tests found it.
- New bus lines stay under 900 km, because that is how far the electric coaches go.
- In the arisan everybody is drawn exactly once and the host adds 20%, so nobody loses. The draw follows from the seed, so loading the page again does not change it.
- A long holiday is three days off in a row, weekends counted, from the same calendar as the travel business.
- Prices, dues and prizes are a first guess.
- The owner asked to leave out the long browser suite again. The rules, the types and the build were checked, and short browser runs looked at every business window, the shop, the arisan and the road trip.

## v2.27: sports car dealers

- The owner sent a spreadsheet of 13 dealers and their cars. "DANZA" in it is read as Denza. 14 of the 40 cars were in the game already and are used again; the other 26 are new.
- The new cars stay out of `gasCars`, `evCars` and `allCars`, so old draws (rivals, auctions, prizes) do not change. The price decides the rarity and the level, as at the other dealers.
- One dealer can sell petrol and electric cars. What a car needs (badge, service, charging) follows the car, never the dealer.
- The gallery shows all 40 by brand, also the 14 that stand on another shelf; the total counts each car once (438).
- The row of vehicle types in the gallery was a fieldset, which never gets narrower than its content. So the whole gallery could slide 1,400 pixels sideways on a phone. `min-w-0` fixes it, and the browser test now measures it.
- Only this part was tested in the browser, as the owner asked (`PART=sport`), plus all rules. Prices and power are a first guess.

## v2.28: the car electrics shop, and staff who behave like people

Owner request: realistic recruiting, vacancies and resignations; land bought in the shop and hurried with gems; a car electrics business for ten cars with 1-1, 1-2, 1-3 by the crowd; promotions on random dates; as many electrical services as possible; lamp upgrades in many brands where better costs more; exclusive things for gems only; payday every month in every business.

- `volt.ts` follows `ac.ts` (queue from the seed and the minute, `runShop` replayed per minute, one `Bill`). Ten hands for ten bays, so 1-1 fills the shop and 1-3 is for quiet hours. No work loses money at 25% off (tested).
- `staff.ts` serves all twelve businesses. Applicants, traits and answers come from the seed, so reloading changes nothing. Moods move once a month by pay against the market, late wages and empty places. Measured over 12 seeds and 10 months: paying 115% gives 58 people leaving and a name of 64; paying 70% gives 166 and 42.
- The eight businesses without books pay at most 12% of what came in, and good teams bring some of it back, so nobody is ruined by payday.
- Real lamp brands are named without logos. The exclusive ones are invented. Permission is needed before a public release.
- The twelfth plot (`lot11`) took the place of the tire market decoration on the map.
- Prices, wages and chances are first guesses.

Android has no JIT, so the 3D lot of this shop first took too long to build there. `simply(make)` in `scripts/towns/toys.js` builds the small parts with fewer segments, and `melt` in `scripts/carwash/parts.js` (shared with the car wash, the audio shop and the AC shop) now works straight on the number arrays, with the same result.

## v2.29: the car workshop, and stars for every business

Owner request: a workshop of his own, land from the shop and gems to hurry it, as many services as possible with electrics and air conditioning, ten at once or one by one by the crowd, hiring, firing, raises and bonuses, promotions on random dates, trucks and coaches at other prices, electricity tokens that run out, complaints that can cost somebody the job, tips, a month-end bonus, and map ratings for all businesses.

- `repair.ts` follows `volt.ts`. Power is not on the monthly bill: tokens are paid in advance, and the meter drains by the minute and by the job. An empty meter stops new work only. An empty purse gets 5 kWh a day, so nobody is locked out.
- Tips go to the mechanic and lift the mood; they never reach the till. The month-end bonus needs an average of 4.2 stars.
- A complaint is true in seven of ten cases. The camera must be watched first. Unacceptable behaviour, or a third warning, ends the contract without severance.
- `rating.ts` stores nothing. The stars of each business come from its own work, team and bills. The app on the map is called Peta Gembul, because the name and logo of a real map service belong to somebody else.
- Measured: four hours by itself serve 42 vehicles for 14,511 coins profit with 232 kWh. Prices, wages and chances are first guesses.

## Known limits

- The save is in one browser. Clearing browser data deletes it unless the player made a backup, and a player who edits it can cheat.
- Changing the device clock speeds up jobs. A server clock fixes both.
- Prices, pay and level speed are a first guess. Nobody has played it for days yet.
- Checked in Chromium at 1440 px and in phone emulation at 390 px. Not on a real phone, Safari or Firefox, and not with a screen reader.
- The racer in the browser test reacts faster than a person, so it wins every time. How hard the rivals feel is untested.
