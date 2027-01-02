# Peta layar

<!-- Dibuat oleh scripts/peta.mjs. Jangan diedit, jalankan skripnya lagi. -->

Kode tampilan web ada di `app/src/components`. Baca file layarnya sebelum membuat versi Android layar itu, karena susunan, teks dua bahasa, dan kondisi tombolnya ada di sana. Teksnya dipakai ulang kata demi kata.

## Layar bernomor

| Layar | Komponen | File | Isi |
|---|---|---|---|
| S01 | `Landing` | `game/landing.tsx:98` |  |
| S02 | `Start` | `game/play.tsx:31` | The game has no accounts by choice: a name is all it asks, and the save stays in this browser |
| S04 | `Garage` | `game/garage.tsx:145` | the home of the game |
| S06 | `JobsWindow` | `game/jobs-window.tsx:47` | Pick a job and who does it, or look at the one that is running |
| S07 | `CarWindow` | `game/windows.tsx:52` |  |
| S08 | `CarShop` | `game/windows.tsx:128` | with the land for your businesses, and your own cars on the last tab so stored cars stay reachable |
| S09 | `EngineWindow` | `game/engine-parts.tsx:53` | performance. Eight parts with five levels each. Every level costs coins and takes hours |
| S09 | `PartWindow` | `game/parts.tsx:21` | everything that changes the look except paint. Trying a part on is free; the button pays for it or puts it on |
| S09 | `PaintWindow` | `game/windows.tsx:107` | paint only. The preview is free; paying happens on the check button |
| S10 | `EditGarage` | `game/garage.tsx:379` | Moves are a draft until Save. Buying and selling happen at once |
| S10 | `RoomWindow` | `game/room-window.tsx:17` | the room itself. Trying is free; one button pays for what is new and puts it in. `loft` does the same for the second floor |
| S12 | `RaceWindow` | `game/race.tsx:160` | : the town map, the list of rivals, the race and its result. Around them stands which kind of car is racing |
| S13 | `Track` | `game/race.tsx:56` | Shows the race and records four moments. It decides nothing: the engine replays the moments |
| S13 | `RaceWindow` | `game/race.tsx:160` | : the town map, the list of rivals, the race and its result. Around them stands which kind of car is racing |
| S14 | `RaceWindow` | `game/race.tsx:160` | : the town map, the list of rivals, the race and its result. Around them stands which kind of car is racing |
| S15 | `MissionsWindow` | `game/missions.tsx:30` | Opens on the tab that has something to collect |
| S19 | `AvatarWindow` | `game/avatar-window.tsx:19` | Trying things on is free. One button pays for whatever is new and saves the whole look |
| S20 | `SurpriseBox` | `game/box-window.tsx:31` | a tab of the Mystery Box window. The prize is drawn by the rules; this only opens the lid. Every chance is on the page before you pay |
| S21 | `TrailWindow` | `game/trail-window.tsx:32` | A new map every two weeks. The prizes are always shown before you choose a road |
| S22 | `LoginBoard` | `game/login-window.tsx:20` | The gift of today on top, then the week and the month it belongs to |
| S24 | `Guide` | `game/landing.tsx:122` | the guide half. Numbers come from the catalog, so they cannot go stale |
| S24 | `Versions` | `game/landing.tsx:250` | the other half: what is new, newest first |
| S26 | `PhotoWindow` | `game/photo-window.tsx:175` | The camera, the album with every photo, and the pages that pay when they are full. Photos are made here and sent nowhere |
| S29 | `TourWindow` | `game/tour-window.tsx:22` | Where to go, and who comes along |
| S30 | `CarShow` | `game/events-window.tsx:62` | Before you enter: the wishes of the day and your points. After: the whole field |
| S31 | `League` | `game/league.tsx:16` |  |
| S32 | `BetTab` | `game/bet-tab.tsx:21` | The three owners of the week, then the choice of what you put up against one of them |
| S33 | `VisitGarage` | `game/visit.tsx:62` | A look around somebody else's garage: a computer neighbor with three small jobs a day, a friend who sent a file, the showroom of the Ferrari dealer, the junkyard, the auction hall, or the coffee shop |
| S34 | `FriendsWindow` | `game/friends-window.tsx:25` | Your garage as a file for a friend, and the garages friends sent you |
| S35 | `SeasonTab` | `game/season-tab.tsx:20` | The event of the season: collect, do three tasks, trade for things that are never sold |
| S36 | `MyCars` | `game/my-cars.tsx:48` | Every car you own on a showroom floor, in 3D, with the workshop and the collection on the panel below |
| S37 | `StoryPage` | `game/story-page.tsx:76` | The three difficulties, the two journeys of ten chapters and the races of the one that is open |
| S39 | `CareWindow` | `game/car-care.tsx:98` | Every car with its tank and its service, and the jerrycan |
| S40 | `DareCard` | `game/dare.tsx:17` | A challenger rings |
| S41 | `ExpoCard` | `game/expo.tsx:28` | The committee writes: the hall opens, or the winners are known |
| S41 | `ExpoHall` | `game/expo.tsx:96` | The exhibition hall: closed, open for entries, or with the winners on the turntables |
| S42 | `MarketWindow` | `game/market-window.tsx:67` | Buy and sell cars at prices that follow the demand. Buying and selling always happen on the page with the price of the week |
| S43 | `MysteryWindow` | `game/mystery-window.tsx:34` | The machine, and then the car on a stage in its own color. A car that was not taken yet waits here, also after closing the game |
| S44 | `LiveryWindow` | `game/livery.tsx:40` | Ready-made liveries on one tab, pictures from the device on the other. Trying on is free |
| S45 | `MusicWindow` | `game/music-window.tsx:20` | The player's own songs in place of the tunes of the game |
| S46 | `ChestWindow` | `game/chest-window.tsx:61` | The rules draw the bonus; this only lifts the lid. Every chance is on the page |
| S47 | `ClimateWindow` | `game/climate-window.tsx:50` | The five seasons, what each one does, and a look at the garage in any of them |
| S52 | `GachaWindow` | `game/gacha-window.tsx:61` | The gacha: a pack of shadows on a night road, and one of them drives forward and is yours. The rules draw the car when you pay, so skipping the show changes nothing |
| S53 | `Card` | `game/gallery-window.tsx:47` | Every car of the game on one wall, and on the second tab the sets they belong to. A car that was never yours is locked and pale, but it can be looked at from all sides, and its card says where to get it. */ /** One … |
| S54 | `CityMap` | `game/city-map.tsx:91` | The town from above: your own place, everybody you can visit, and the dealer. Every pin is a button; the drawing under it is only a picture |
| S56 | `TillWindow` | `game/till-window.tsx:32` | Everything that earns coins by itself: what is full, how long the rest takes, and what you could add |
| S57 | `LoftScene` | `game/loft.tsx:28` | the second floor. Look around, press a place to fill it |
| S58 | `LevelWindow` | `game/level-window.tsx:30` | Every level with its prize and what opens there, ten at a time |
| S60 | `PlateWindow` | `game/plate-window.tsx:19` | What the plate says and how it looks. The letters are free, a look is bought once for the whole garage |
| S61 | `WashWindow` | `game/wash-window.tsx:120` | Wash a dirty car by hand: soap, then water. The coins come when it is clean |
| S62 | `PitWindow` | `game/pit-crew.tsx:40` | Every employee with a duty at the races, and the places you have for them |
| S63 | `LotWindow` | `game/auction-hall.tsx:111` | One car of the hall: have a look at it, and take a seat |
| S63 | `BidWindow` | `game/auction-hall.tsx:133` | The sale you are at. It goes on by itself, also when this window is closed |
| S64 | `OwnSaleWindow` | `game/auction-hall.tsx:159` | A car of your own: pick it, choose how low it opens and how long it stays, and see how the bidding goes |
| S65 | `ProfilePage` | `game/profile-page.tsx:44` | The profile of the player: who you are on the left, your main car on the right, and everything about it can be changed right here |
| S66 | `MeetCard` | `game/kopdar.tsx:33` | Somebody calls: there is a meet today. Joining is up to you |
| S67 | `MeetWindow` | `game/kopdar.tsx:46` | Which car comes along, and for a Sunmori the ride there |
| S68 | `TalkWindow` | `game/kopdar.tsx:133` | A talk: they say something, and you pick what to talk about |
| S69 | `CircleWindow` | `game/kopdar.tsx:154` | Everybody you know, and the ladder of fame |
| S70 | `MailWindow` | `game/mail-window.tsx:29` | Letters, newest on top. One opens at a time |
| S71 | `PrixTab` | `game/prix.tsx:63` | The six cups of the week, then the team for one of them |
| S72 | `ChampTab` | `game/champ.tsx:66` | The four classes, then the season of one of them |
| S73 | `PotTab` | `game/pot.tsx:57` | The five tables, or the knockout that is on |
| S74 | `SetsTab` | `game/sets-tab.tsx:18` | The car sets: which cars belong together, which of them you have had, and the reward for all of them |
| S75 | `TiresTab` | `game/tires.tsx:26` | The three classes, your best times, and the car you want to work on |
| S76 | `TireWindow` | `game/tires.tsx:75` | The stop itself. Fingers, a mouse, or the keys: 1 to 5 for the bolts and the rack, space for the wheel |
| S77 | `AlbumTab` | `game/album.tsx:44` | The album: every photo as a print stuck on the page, with a filter |
| S78 | `OnePhoto` | `game/album.tsx:70` | One photo: words, a star, the profile photo, sharing, saving and deleting |
| S79 | `PagesTab` | `game/album.tsx:107` | The pages: which photos they ask for, which ones are in, and the reward for a full page |
| S80 | `PassportWindow` | `game/passport-window.tsx:21` | The adventure passport: who you are on the left, a page of stamps on the right. You press the stamps yourself |
| S81 | `BizWindow` | `game/biz-window.tsx:52` | The business town: twelve plots seen from the air. One press on a full business collects them all; the panel shows the plot you picked |
| S82 | `Panel` | `game/biz-window.tsx:98` | The plot you picked: what stands there and what its next level costs, what can be built, or the land for sale |
| S83 | `CelebCard` | `game/celeb-window.tsx:29` | A special guest is in town |
| S84 | `CelebWindow` | `game/celeb-window.tsx:37` | What the guest wants, and which of your cars will do |
| S85 | `CelebRide` | `game/celeb-ride.tsx:26` | The ride itself, in four seconds: the car stops at the business, the guest gets in, fans cheer, and the guest gets out on the red carpet |
| S86 | `Book` | `game/celeb-window.tsx:98` | Everybody who can come, with a photo of the best ride |
| S87 | `DreamWindow` | `game/dream-window.tsx:23` | The wall with the dream cars of all neighbors. 24 cars are a lot to unpack, so a silhouette goes without the sheets of the wheels, and rows outside the window wait |
| S88 | `Desk` | `game/dream-window.tsx:58` | The car in your garage beside the picture. Every press changes one part, and nothing costs anything |
| S89 | `Reveal` | `game/dream-window.tsx:102` | The cloth comes off, and the neighbor sees the car for the first time |
| S90 | `SouvenirShop` | `game/sticker-window.tsx:39` | The souvenir shop of a place on the map: four stickers that you find nowhere else |
| S91 | `Collection` | `game/sticker-window.tsx:68` | The album: every shop of the town with its four stickers |
| S92 | `Sticking` | `game/sticker-window.tsx:96` | Stickers on the garage door or the toolbox. You drag them, and what you see is kept by itself |
| S93 | `SponsorWindow` | `game/sponsor-window.tsx:68` | The contracts you have, the three offers of the week, and every brand in town |
| S94 | `Sign` | `game/sponsor-window.tsx:120` | One offer up close, with the sticker on the car you choose |
| S95 | `Brands` | `game/sponsor-window.tsx:148` | Who they are, how much they trust you, and when the others will know you |
| S96 | `CinemaWindow` | `game/cinema-window.tsx:26` | to S99. The drive-in: choose a film, park the audience, bring the snacks, and count the stars. A show that is open goes on where it was |
| S96 | `Lobby` | `game/cinema-window.tsx:36` | The films and what can be built |
| S97 | `Parking` | `game/cinema-window.tsx:65` | The cars wait in a queue. Pick one and put it on a spot; pick a parked one to move it |
| S98 | `Playing` | `game/cinema-window.tsx:99` | The film runs and the guests get hungry: take a snack, then tap the car. Keys 1 to 5 take a snack |
| S99 | `Result` | `game/cinema-window.tsx:130` | Stars, and where the money came from |
| S100 | `QuizTab` | `game/quiz-window.tsx:22` | The quiz among the events: how many pay today, what there is to win, and the cars you know |
| S101 | `QuizWindow` | `game/quiz-window.tsx:56` | to S103. A question with a clock, the answer with a word about the car, and the score at the end. A quiz that was left goes on with the next question. Keys 1 to 4 answer |
| S103 | `Score` | `game/quiz-window.tsx:107` |  |
| S104 | `DriftTab` | `game/drift-window.tsx:40` | The five courses, with your car on top |
| S105 | `DriftRun` | `game/drift-window.tsx:62` | The run itself. It writes down when the pedal went down and up, and the engine drives it again from that |
| S106 | `DriftResult` | `game/drift-window.tsx:122` | The four drivers in order, your corners, and what it paid |
| S107 | `GiftWindow` | `game/gift-window.tsx:28` | Who gets it, what is in it, and how it is wrapped |
| S108 | `Opened` | `game/gift-window.tsx:63` | The neighbor opens it |
| S109 | `StatsWindow` | `game/stats-window.tsx:159` | to S113. The book with everything the game knows about you. It changes nothing |
| S114 | `BlockWindow` | `game/trail-stops.tsx:83` | Something lies on the road: drive straight over it with the right car, use a tow rope, clear it by hand, or take the long way around |
| S115 | `TrailShop` | `game/trail-stops.tsx:153` | A shop along the road, with three things. The road only goes on when you press the button at the bottom |
| S116 | `DuelTab` | `game/duel.tsx:46` | Races against the neighbors and the people from the coffee meets |
| S117 | `OvalTab` | `game/oval-window.tsx:40` | The four ovals, with your car on top |
| S118 | `OvalRun` | `game/oval-window.tsx:66` | The race with the stop at the pits. Everything pressed is written down, and the engine drives the race again from that |
| S119 | `OvalRun` | `game/oval-window.tsx:66` | The race with the stop at the pits. Everything pressed is written down, and the engine drives the race again from that |
| S120 | `OvalResult` | `game/oval-window.tsx:141` | All eight in order, your stop, and what it paid |
| S121 | `BayList` | `game/jobs-window.tsx:122` | What this bay is, and what it could be: it changes where it stands, so no free floor is needed |
| S123 | `RentPick` | `game/rent-window.tsx:77` | Which car goes to this customer, and what that pays |
| S124 | `TowWindow` | `game/tow-window.tsx:77` | Calls from people whose car broke down, from the first ring until the car is in your garage |
| S125 | `BenchTab` | `game/bench-window.tsx:22` | Who brings an engine now, how well you do, and every engine to practice on |
| S126 | `BenchWindow` | `game/bench-window.tsx:62` | The bench itself. With `kind` it is practice, without it the job that waits |
| S127 | `Party` | `game/party.tsx:27` | The New Year party at the top of the event: the last seconds of the year, the show, and the road of big prizes |
| S128 | `FireworksWindow` | `game/party.tsx:59` | Ten rockets, one press each, and the new year in the sky |
| S129 | `StripTab` | `game/strip-window.tsx:43` | Seven distances, each with three rivals |
| S130 | `StripRun` | `game/strip-window.tsx:68` | The race itself. Everything pressed is written down, and the engine drives the race again from that |
| S131 | `StripResult` | `game/strip-window.tsx:153` | Both times, your shifts, and what it paid |
| S132 | `DynoTab` | `game/dyno-window.tsx:31` | Which car goes on the rollers, what it showed last time, and the marks that pay a prize |
| S133 | `DynoRun` | `game/dyno-window.tsx:58` | The car on the rollers. The gas is held by finger, mouse or space bar, and only how long it was held is told to the engine of the game |
| S134 | `DynoSheet` | `game/dyno-window.tsx:113` | The sheet, what the upgrade brought, and what it paid |
| S135 | `Hall` | `game/school-window.tsx:57` | The hall: three licenses with four lessons each |
| S135 | `SchoolWindow` | `game/school-window.tsx:173` | to S137. The driving school, from the hall to the report |
| S136 | `Drive` | `game/school-window.tsx:91` | The lesson itself. Every change of the keys is written down, and the engine of the game drives the lesson again from that |
| S138 | `Office` | `game/taxi-window.tsx:62` | The office: your rating and rank, the prizes of the day, and three people who want a ride now |
| S138 | `TaxiWindow` | `game/taxi-window.tsx:167` | to S140. The online taxi, from the office to the receipt |
| S139 | `Drive` | `game/taxi-window.tsx:81` | The ride. Like in the driving school every change of the keys is written down, and the engine of the game drives it again from that |
| S141 | `TravelWindow` | `game/travel-window.tsx:76` | The travel business: the road with your vans on it, the fares of the day, every van, and the calendar with the promos |
| S142 | `TravelWindow` | `game/travel-window.tsx:76` | The travel business: the road with your vans on it, the fares of the day, every van, and the calendar with the promos |
| S143 | `LandShelf` | `game/plot-window.tsx:29` | The land for your own businesses, in the shop. You do not pick the spot; the town gives you one |
| S143 | `CarShop` | `game/windows.tsx:128` | with the land for your businesses, and your own cars on the last tab so stored cars stay reachable |
| S144 | `AmbulanceWindow` | `game/ambulance-window.tsx:67` | The hospital: the yard with your ambulances, what people ask for, every car, and the ladder up to the Alphard |
| S145 | `AmbulanceWindow` | `game/ambulance-window.tsx:67` | The hospital: the yard with your ambulances, what people ask for, every car, and the ladder up to the Alphard |
| S146 | `TruckWindow` | `game/truck-window.tsx:67` | Nadh Truck: the yard with your trucks, what people want to rent them for, every truck, and the ladder up to the UD |
| S147 | `TruckWindow` | `game/truck-window.tsx:67` | Nadh Truck: the yard with your trucks, what people want to rent them for, every truck, and the ladder up to the UD |
| S148 | `InsureWindow` | `game/insure-window.tsx:43` | Insurance Tower: six companies, your cars, and what happened to them. It belongs to other people, so there is nothing to build or to earn here |
| S149 | `WorksWindow` | `game/works-window.tsx:20` | The business garage: every truck, van and ambulance of your businesses, by type, also while somebody rents it |
| S150 | `EvDealer` | `game/ev-dealer.tsx:45` | The dealer of one brand: the 36 electric ones, the 34 for petrol cars and the 13 for sports cars, which may sell both, share this window. One to three cars a day, others tomorrow |
| S151 | `SpkluWindow` | `game/spklu-window.tsx:13` | The public charging station: every electric car you own with its battery, and the charger for at home |
| S152 | `KindSwitch` | `game/race-kind.tsx:36` | The switch on top of every race window |
| S153 | `AngkotWindow` | `game/angkot-window.tsx:76` | The Angkot Garage: the yard, what people want, every angkot of yours, and the showroom with all models |
| S154 | `AngkotWindow` | `game/angkot-window.tsx:76` | The Angkot Garage: the yard, what people want, every angkot of yours, and the showroom with all models |
| S155 | `BusWindow` | `game/bus-window.tsx:99` | The bus terminal: the platforms, who leaves for where, every coach of yours, the showroom, and the liveries. Gasoline and electric coaches are two fleets, each on a tab of its own |
| S156 | `BusWindow` | `game/bus-window.tsx:99` | The bus terminal: the platforms, who leaves for where, every coach of yours, the showroom, and the liveries. Gasoline and electric coaches are two fleets, each on a tab of its own |
| S157 | `CarWashWindow` | `game/carwash-window.tsx:46` | The car wash: ten bays in 3D, the customers who wait, and the bills |
| S157 | `CarWashView` | `ui/carwash-art.tsx:23` | The car wash in 3D, with the number and the progress of every bay over it. Drag to look around |
| S158 | `CarWashWindow` | `game/carwash-window.tsx:46` | The car wash: ten bays in 3D, the customers who wait, and the bills |
| S159 | `AudioWindow` | `game/audio-window.tsx:100` | The car audio shop: the bays in 3D, customers, your own cars, the team, and the running costs |
| S159 | `AudioShopView` | `ui/audio-art.tsx:47` | The audio shop in 3D |
| S160 | `Bench` | `game/audio-window.tsx:33` | What goes in: the gear in 3D, the brands that fit, who does the work, and what it costs or brings |
| S160 | `AudioWindow` | `game/audio-window.tsx:100` | The car audio shop: the bays in 3D, customers, your own cars, the team, and the running costs |
| S161 | `MoneyWindow` | `game/money-window.tsx:171` | Money that goes out: the summary, the running costs of the shops, taxes, and what was paid before |
| S162 | `RunningCosts` | `game/money-window.tsx:77` | What a shop costs to run: power, water and tools, wages, and what came in. Also a tab in the shop itself |
| S163 | `FairWindow` | `game/fair-window.tsx:41` | to S168. The yearly motor show: a hall in 3D with a booth for every brand, where the brands fight with their prices |
| S163 | `InteriorWindow` | `game/interior-window.tsx:98` | The car interior shop: the bays in 3D, customers, the cabins of your own cars, the team, and the running costs. The same shape as AudioWindow |
| S163 | `InteriorShopView` | `ui/interior-art.tsx:22` | The interior shop in 3D, see ShopView |
| S164 | `Bench` | `game/interior-window.tsx:31` | What goes in: the cabin of the car in 3D with the new part already in it, the materials that fit, the color, who does the work, and what it costs or brings |
| S164 | `InteriorWindow` | `game/interior-window.tsx:98` | The car interior shop: the bays in 3D, customers, the cabins of your own cars, the team, and the running costs. The same shape as AudioWindow |
| S164 | `CabinStage` | `ui/interior-art.tsx:25` | The cabin of a real car in 3D with its roof open, wearing everything in `wear`. It turns to the part that is being chosen; drag to look around |
| S169 | `Brochure` | `game/brochure.tsx:32` | at a booth of the motor show, S170 in the showroom of a brand: the price list of all its cars. The big price is that of the place where you read it, and the other one stands beside it |
| S171 | `BoothQuiz` | `game/booth-quiz.tsx:35` | The quiz of a booth: three easy questions, and there is always something to take home |
| S172 | `HrdRoom` | `game/hrd-room.tsx:17` | The personnel office of a dealer: who applies, who works here, and what they earn |
| S173 | `BagWindow` | `game/bag-window.tsx:15` | The bag: the price lists you took home from the motor show and the showrooms, and the coupons that still count |
| S174 | `SecretTalk` | `game/secret.tsx:41` | A short talk with a rare guest, and then their number |
| S175 | `Contacts` | `game/secret.tsx:58` | Everybody whose number you kept, whom you can still add, and the rare ones who are still a riddle |
| S176 | `SecretPanel` | `game/secret.tsx:82` | The panel in the garage of a rare friend: a word of welcome, the souvenir stamp, and a friendly race |
| S177 | `SecretCars` | `game/secret.tsx:99` | The cars of a rare friend one by one, in 3D |
| S178 | `NascarWindow` | `game/nascar-window.tsx:113` | The NASCAR arena: three championships, the cars, the crew, the standings and your trophies |
| S179 | `NascarRace` | `game/nascar-race.tsx:33` | A round of the stock car championship |
| S180 | `DriverWindow` | `game/nascar-window.tsx:132` | The garage of another driver: their car, their numbers and their trophies |
| S181 | `HallStage` | `game/nascar-hall.tsx:22` | A racing garage in 3D: the cars on the floor and the trophies on the rack. The same one for you and for every other driver, in their own colors |
| S182 | `F1Window` | `game/f1-window.tsx:90` | The formula arena: three championships that never end, the cars and their upgrades, the standings, and your garage with the trophy cabinet |
| S183 | `F1Race` | `game/nascar-race.tsx:35` | A round of the formula championship |
| S184 | `F1DriverWindow` | `game/f1-window.tsx:116` | The garage of another driver: car, livery, upgrades, numbers and trophies |
| S185 | `MyF1Hall` | `game/f1-window.tsx:106` | Your formula garage: every car you own and every trophy, by themselves |
| S186 | `MyF1Window` | `game/f1-window.tsx:113` | Your formula garage straight from the map, without the arena around it |
| S187 | `EvDealer` | `game/ev-dealer.tsx:45` | The dealer of one brand: the 36 electric ones, the 34 for petrol cars and the 13 for sports cars, which may sell both, share this window. One to three cars a day, others tomorrow |
| S190 | `AcWindow` | `game/ac-window.tsx:108` | to S193. The AC specialist: twenty bays in 3D, services and promotions, the crew, and the bills |
| S190 | `AcView` | `ui/ac-art.tsx:30` | The AC shop in 3D, with the number and the progress of every bay over it. Drag to look around, or go to one row |
| S194 | `SideJobs` | `game/side-jobs.tsx:31` | Side jobs: the board with offers, the talk about the pay, and the work you are doing |
| S195 | `RenameWindow` | `game/shop-corner.tsx:35` | A new name for a business, seen on its building while you type |
| S196 | `CornerWindow` | `game/shop-corner.tsx:51` | What a business sells besides its work, and the three small jobs of the day |
| S197 | `ArisanCard` | `game/arisan-window.tsx:29` | Somebody asks you to join |
| S198 | `ArisanTab` | `game/arisan-window.tsx:39` | The group, the jar and the draw of the day |
| S199 | `TouringCard` | `game/touring-window.tsx:27` | The invitation on a long holiday |
| S200 | `TouringTab` | `game/touring-window.tsx:52` | Who asks you, where to, with which car and how; and the towns you have been to together |
| S201 | `EvDealer` | `game/ev-dealer.tsx:45` | The dealer of one brand: the 36 electric ones, the 34 for petrol cars and the 13 for sports cars, which may sell both, share this window. One to three cars a day, others tomorrow |
| S203 | `VoltWindow` | `game/volt-window.tsx:139` | to S205. The car electrics shop: ten bays in 3D, services and promotions, lamps for your own cars, the team, and the bills |
| S203 | `VoltView` | `ui/volt-art.tsx:42` | The car electrics shop in 3D, with the number and the progress of every bay over it. Drag to look around, or go to one row |
| S205 | `LampStage` | `ui/volt-art.tsx:76` | A car of your own at night in 3D, with these lamps switched on. Drag to walk around it |
| S206 | `StaffRoom` | `game/staff-room.tsx:94` | Everybody who works in one business. `children` stand on top |
| S207 | `Payday` | `game/money-window.tsx:119` | Payday in every business that stands |
| S208 | `RepairWindow` | `game/repair-window.tsx:157` | to S212. The car workshop: ten bays in 3D, every service, the team, complaints, and the bills |
| S208 | `RepairView` | `ui/repair-art.tsx:25` | The car workshop in 3D, with the number and the progress of every bay over it. Drag to look around, or go to one row. Without power it is night in there |
| S213 | `RatingWindow` | `game/rating-window.tsx:40` | The stars of every business that is yours, and what people write about one of them |

## Semua file tampilan

Kolom aksi: aksi `engine.ts` yang dipanggil file itu.

| File | KB | Aksi | Isi |
|---|---|---|---|
| `game/ac-window.tsx` | 25 | runAc, collectAc, startAc, setAc | S190 to S193. The AC specialist: twenty bays in 3D, services and promotions, the crew, and the bills. |
| `game/album.tsx` | 19 | ownPhoto, claimPage | What the photo is of, in the language of now. |
| `game/ambulance-window.tsx` | 16 | upgradeAmbulance, buyAmbulance, rentAmbulance, collectAmbulances, passAid | S144 and S145. The hospital: the yard with your ambulances, what people ask for, every car, and the ladder up to the Alphard. |
| `game/angkot-window.tsx` | 21 | rentAngkot, upgradeAngkot, buyAngkot, collectAngkots, passAngkots | S153 and S154. The Angkot Garage: the yard, what people want, every angkot of yours, and the showroom with all models. |
| `game/arisan-window.tsx` | 11 | answerArisan, drawArisan | S197. Somebody asks you to join. |
| `game/art.tsx` | 80 |  | Garage furniture, built from boxes and round parts so it can turn. All of it is ours. |
| `game/auction-hall.tsx` | 33 | auctionJoin, auctionBid, auctionEnd, auctionCollect, auctionSell | What is open in the hall: a lot by its id, or your own car. |
| `game/audio-window.tsx` | 28 | collectAudio, startAudio, fitAudio | S159 and S160. The car audio shop: the bays in 3D, customers, your own cars, the team, and the running costs. |
| `game/avatar-window.tsx` | 9 | dress | S19. Trying things on is free. One button pays for whatever is new and saves the whole look. |
| `game/backup.tsx` | 6 |  | Hands the save to the player as a file. |
| `game/bag-window.tsx` | 6 | dropBrochure | S173. The bag: the price lists you took home from the motor show and the showrooms, and the coupons that still count. |
| `game/bench-window.tsx` | 19 | skipBuild, finishBuild | S125. Who brings an engine now, how well you do, and every engine to practice on. |
| `game/bet-tab.tsx` | 11 | forfeitBet | S32. The three owners of the week, then the choice of what you put up against one of them. |
| `game/biz-art.tsx` | 18 |  | The buildings of the business town, made of boxes and round parts like the furniture. A plot is 4 by 4 tiles and its back corner is at 0, 0. All of it is ours. |
| `game/biz-window.tsx` | 24 | collectBiz, moveBiz, claimRank, openPlots, buildBiz, growBiz | S81. The business town: twelve plots seen from the air. One press on a full business collects them all; the panel shows the plot you picked. |
| `game/booth-quiz.tsx` | 9 | fairQuiz | What a prize looks like and what it is called. |
| `game/box-window.tsx` | 8 | openBox | Sun rays behind a prize. |
| `game/brochure.tsx` | 14 | takeBrochure | Dearer or cheaper than before, with an arrow besides the color. |
| `game/bus-window.tsx` | 32 | departBuses, fillBuses, upgradeBus, buyBus, paintBus, collectBuses | S155 and S156. The bus terminal: the platforms, who leaves for where, every coach of yours, the showroom, and the liveries. Gasoline and electric coaches are two fleets, each on a tab of … |
| `game/car-care.tsx` | 18 | service, rushCar, refuel | The picture of a part that is looked after, for this car. |
| `game/carwash-window.tsx` | 18 | collectWash, startWash, payWashBill | S157 and S158. The car wash: ten bays in 3D, the customers who wait, and the bills. |
| `game/celeb-ride.tsx` | 5 |  | S85. The ride itself, in four seconds: the car stops at the business, the guest gets in, fans cheer, and the guest gets out on the red carpet. |
| `game/celeb-window.tsx` | 18 | waveCeleb, driveCeleb | What can be done about a car that is not right yet. |
| `game/champ.tsx` | 23 |  | Gold, silver or bronze on a ribbon in the color of the class. |
| `game/charge.tsx` | 15 | refuel, buyToken, buyItem, rushCar | Where this car charges, and for how long. |
| `game/chest-window.tsx` | 10 | openChest | The golden chest, our own drawing. Open, the lid leans back and the coins show. |
| `game/cinema-lot.tsx` | 12 |  | The drive-in at night: a big screen, lanes of cars in front of it, the snack stand on the right and the projector at the back. |
| `game/cinema-window.tsx` | 31 | startShow, growCinema, endShow | S96 to S99. The drive-in: choose a film, park the audience, bring the snacks, and count the stars. A show that is open goes on where it was. |
| `game/city-map.tsx` | 47 | hrdSeen | S54. The town from above: your own place, everybody you can visit, and the dealer. Every pin is a button; the drawing under it is only a picture. |
| `game/climate-looks.ts` | 3 |  | The colors a season gives the town. `leaves` go from the dark side of a tree to its light spot, and the trees take turns with the sets. |
| `game/climate-window.tsx` | 11 |  | Which light the garage is in. By itself it follows the clock of this device. |
| `game/dare.tsx` | 6 | refuseDare | S40. A challenger rings. |
| `game/dealer-hub.tsx` | 26 | dealerService, dealerTrade, refuel, testDrive | What is cheaper this week, in one line. A dealer of electric cars has other names for the work than a dealer of petrol cars. |
| `game/dealer-stage.tsx` | 17 |  | The dealer itself in 3D: its building, the service bay and the gate. During a test drive the same picture is the street you drive on. |
| `game/dealer.tsx` | 10 | dealerBuy | Without the brand, for under a small picture. Every car here has the same one. |
| `game/delivery.tsx` | 4 | startDelivery | Pick an errand for one of your cars. |
| `game/dream-window.tsx` | 23 | openDream, showDream, hintDream, leaveDream, peekDream, dressDream | S87. The wall with the dream cars of all neighbors. 24 cars are a lot to unpack, so a silhouette goes without the sheets of the wheels, and rows outside the window wait. |
| `game/drift-cars.ts` | 6 |  | A car from above in every direction. `shots[0]` points to the right on the screen, and the next ones turn clockwise. `wide` is how many meters of the car model a picture shows, `ground` … |
| `game/drift-scene.ts` | 26 |  | The drift course on a canvas, seen from above like the garage. Everything here is drawn by code: the road, the towns beside it, the marks of the tires and the smoke. |
| `game/drift-window.tsx` | 27 | startDrift, finishDrift | The course as a small map. |
| `game/duel.tsx` | 11 |  | S116. Races against the neighbors and the people from the coffee meets. |
| `game/dyno-window.tsx` | 24 | finishDyno | S132. Which car goes on the rollers, what it showed last time, and the marks that pay a prize. |
| `game/energy.tsx` | 2 |  | What a car runs on, in words and as an icon. Electric cars have a battery, the others a tank. Without a car it names both. |
| `game/engine-parts.tsx` | 9 | tuneRush, tuneDone, tuneUp | The level of a part as five lamps. The one that is being worked on blinks. |
| `game/ev-dealer.tsx` | 10 | gasBuy, evBuy | The mark of an electric car. |
| `game/events-window.tsx` | 12 | enterShow | Everything that comes back by the calendar. |
| `game/expo.tsx` | 17 | refuseExpo, claimExpo, enterExpo | S41. The committee writes: the hall opens, or the winners are known. |
| `game/f1-cars.tsx` | 12 | f1Buy, f1Up | The mark of a formula car. |
| `game/f1-window.tsx` | 32 | f1Start, f1Finish | S182. The formula arena: three championships that never end, the cars and their upgrades, the standings, and your garage with the trophy cabinet. |
| `game/fair-stage.tsx` | 7 |  | The hall of the motor show in 3D. You stand in front of one booth, or look over all of them and press one to go there. |
| `game/fair-window.tsx` | 30 | fairBuy, fairTrade, fairShift, fairPay, fairTicket, fairDrive, fairJoin | S163 to S168. The yearly motor show: a hall in 3D with a booth for every brand, where the brands fight with their prices. |
| `game/festive.tsx` | 6 |  | What an event hangs up around the garage. All drawn here. |
| `game/film-art.tsx` | 21 |  | The films of the drive-in, drawn by us: one stage of 320 by 180 for each. The same stage moves on the big screen and stands still on the poster. |
| `game/fireworks-scene.ts` | 7 |  | The fireworks of the New Year show, drawn on a canvas over the town at night. Every burst is a ball of sparks in space, seen in perspective. |
| `game/friends-window.tsx` | 9 | shareGarage, keepPal, dropPal | "4 cars, 12 items" |
| `game/gacha-window.tsx` | 14 | gacha | S52. The gacha: a pack of shadows on a night road, and one of them drives forward and is yours. The rules draw the car when you pay, so skipping the show changes nothing. |
| `game/gallery-window.tsx` | 38 |  | The garage behind this window is worked out again every second. The wall holds hundreds of cars, so it only follows when a car on it changes. |
| `game/garage.tsx` | 58 | collect, emptyTill, skipTutorial, saveLayout, buyItem, sellCar, sellItem | S04, the home of the game. |
| `game/gems-window.tsx` | 6 | buyItem, swapGems | Everything about the rare currency: what you have, what only gems can buy, and where they come from. |
| `game/gift-art.tsx` | 12 |  | The twelve gifts, the wrapping papers and the box. All drawn here, no picture files. |
| `game/gift-window.tsx` | 17 | sendGift | S107. Who gets it, what is in it, and how it is wrapped. |
| `game/hit-panel.tsx` | 4 | fixCar | What happened to this car, and the three ways to put it right: on the insurance, at the body shop, or at home for free. |
| `game/hrd-room.tsx` | 12 | hrdOffer, hrdRaise | S172. The personnel office of a dealer: who applies, who works here, and what they earn. |
| `game/insure-window.tsx` | 11 | insureCar | Who insures this car and for how long, in a few words. |
| `game/interior-window.tsx` | 29 | collectInterior, startInterior, fitInterior | S163 and S164. The car interior shop: the bays in 3D, customers, the cabins of your own cars, the team, and the running costs. The same shape as AudioWindow. |
| `game/jobs-window.tsx` | 23 | finishNow, startJob, refitBay, hire | S06. Pick a job and who does it, or look at the one that is running. |
| `game/junkyard.tsx` | 23 | junkDig, junkSell, junkBuy, junkDone, junkFit, junkSwap | One search, from a heap in the yard or from a button. |
| `game/kopdar.tsx` | 27 | refuseMeet, joinMeet, talk | Fame points, always with the same picture. |
| `game/land-window.tsx` | 4 | expand | The plot next to the garage: what it is, what it costs, and the button that buys it. Shown from the sign on the land and from Edit. |
| `game/landing.tsx` | 130 |  | S01. |
| `game/league.tsx` | 6 | claimLeague, claimGoal | S31. |
| `game/level-window.tsx` | 7 |  | S58. Every level with its prize and what opens there, ten at a time. |
| `game/livery-file.ts` | 3 |  |  |
| `game/livery.tsx` | 18 | fitLivery, addPrint, dropPrint | What a livery is called: ours by its name, the player's by the name of the file. |
| `game/loft-room.tsx` | 7 |  | Drawings of the second floor: the room on top of the garage building, and the round stands in it. |
| `game/loft-window.tsx` | 10 | buildLoft, showUp, turnUp | Builds the second floor, or makes it bigger. |
| `game/loft.tsx` | 11 |  | What a place is called, in both languages. |
| `game/login-window.tsx` | 9 | claimDaily | S22. The gift of today on top, then the week and the month it belongs to. |
| `game/mail-window.tsx` | 8 | readLetter, dropMail, takeMail | The mailbox beside the garage. The dot is there while something is unread or still has a gift in it. |
| `game/market-window.tsx` | 20 | marketBuy, marketSell | S42. Buy and sell cars at prices that follow the demand. Buying and selling always happen on the page with the price of the week. |
| `game/missions.tsx` | 15 | claimToday, claimAllToday, claimWeekLeft, claimWeek, claimAllWeek, claimChain, claimMission | S15. Opens on the tab that has something to collect. |
| `game/money-window.tsx` | 33 | autoPay, payTax, payWages | What still has to be paid, taxes and the shops together. |
| `game/music-window.tsx` | 7 |  | S45. The player's own songs in place of the tunes of the game. |
| `game/my-cars.tsx` | 31 | fitRim, fitPart, tuneUp, paint, fitLivery | S36. Every car you own on a showroom floor, in 3D, with the workshop and the collection on the panel below. |
| `game/mystery-window.tsx` | 16 | spinAgain, spin, claimSpin | S43. The machine, and then the car on a stage in its own color. A car that was not taken yet waits here, also after closing the game. |
| `game/nascar-cars.tsx` | 12 | nascarBuy, nascarUp | The mark of a stock car. |
| `game/nascar-hall.tsx` | 12 |  | What a trophy is called. |
| `game/nascar-race.tsx` | 28 |  | The number of a car on its own colors, so everybody is known at a glance. |
| `game/nascar-window.tsx` | 37 | nascarStart, nascarHire, nascarCoach, nascarFinish | One of the three championships. They never share anything. |
| `game/notice.tsx` | 2 |  | Somebody rings: a message that drops in at the top of the garage and waits for an answer. |
| `game/oval-scene.ts` | 14 |  | The oval on a canvas, seen from above like the drift courses, with the same things beside the road. New here are the pits, the wall and the seven other cars. |
| `game/oval-window.tsx` | 32 | startOval, finishOval | The oval as a small map, with a dot for every car during a race. |
| `game/parts.tsx` | 7 | fitRim, fitPart | S09, everything that changes the look except paint. Trying a part on is free; the button pays for it or puts it on. |
| `game/party.tsx` | 20 | partyPrize, partyMidnight, partyShow | S127. The New Year party at the top of the event: the last seconds of the year, the show, and the road of big prizes. |
| `game/passport-window.tsx` | 14 | stamp, claimStamps | S80. The adventure passport: who you are on the left, a page of stamps on the right. You press the stamps yourself. |
| `game/photo-file.ts` | 3 |  | Makes a square photo out of a PNG or JPG from the device. It stays in this browser. Throws "kind" when it is no such picture and "big" when it is far too large to open safely. |
| `game/photo-window.tsx` | 25 | snap | S26. The camera, the album with every photo, and the pages that pay when they are full. Photos are made here and sent nowhere. |
| `game/photo.ts` | 12 |  | Draws the garage photo on a canvas, in the browser. Drawings come from SVG elements on the page, cars from their sheets. |
| `game/pit-crew.tsx` | 11 | pickPit, hire | Who comes along, in one line above the rivals. Nothing to see before the tutorial is over. |
| `game/plate-window.tsx` | 7 | fitPlate | S60. What the plate says and how it looks. The letters are free, a look is bought once for the whole garage. |
| `game/play.tsx` | 4 |  |  |
| `game/plot-art.tsx` | 3 |  | Where the pin of a business floats. |
| `game/plot-window.tsx` | 9 | rushLand, buyLand | What the builders show: three steps of work, and 3 for the finished building. |
| `game/pot.tsx` | 17 | leavePot | A racing helmet turned over and filled with coins. The dearer the table, the higher the heap. |
| `game/prix-race.tsx` | 14 |  | The team race itself: two rows of cars on one road, and one push a lap. It decides nothing, the engine runs it again from the three moments. |
| `game/prix.tsx` | 24 | startPrix, finishPrix | The cup itself, in the colors of its race. |
| `game/profile-page.tsx` | 38 | setProfile, ownPhoto, wearFrame, seeTitles, rename, vipGift | A gift of VIP or a title that was not looked at yet. |
| `game/profile-stage.tsx` | 5 |  | The platform under the car. It gets the width of the car from its parent. |
| `game/quiz-art.tsx` | 5 |  | The studio of the quiz: red curtains, a big screen in a frame of bulbs, and spotlights. Everything is drawn here, no picture files. |
| `game/quiz-window.tsx` | 24 | startQuiz, answerQuiz, helpQuiz | S100. The quiz among the events: how many pay today, what there is to win, and the cars you know. |
| `game/race-kind.tsx` | 5 |  | Null outside of the race windows, where every car counts. |
| `game/race-street.tsx` | 3 |  | Pictures by scripts/towns: the long view of a town, and its street with the crowd, which repeats. |
| `game/race.tsx` | 36 | openRace, finishRace, refuseDare, openPot, racePot, resumePot, openBet, resumeBet | S12, S13 and S14: the town map, the list of rivals, the race and its result. Around them stands which kind of car is racing. |
| `game/rating-window.tsx` | 7 |  | What people write about your businesses on the town's own map app. The numbers come from rating.ts; nothing can be bought or changed here. |
| `game/rent-window.tsx` | 16 | collectDelivery, rentOut | Takes the pay for any car that is back. A customer also says how it was. |
| `game/repair-window.tsx` | 42 | chargeShop, runRepair, collectRepair, startRepair, setRepair, repairBonus, judgeComplaint, viewComplaint | The car workshop of the player: ten bays in 3D, the prepaid meter, 102 services, the team, complaints with a camera, and the books. The rules are in repair.ts. |
| `game/room-styles.tsx` | 26 |  | Height of the back walls, in tiles. |
| `game/room-window.tsx` | 5 |  | S10, the room itself. Trying is free; one button pays for what is new and puts it in. `loft` does the same for the second floor. |
| `game/scene.tsx` | 34 |  | Which render shows a car that faces along +x (0), +y (90), -x (180) or -y (270). |
| `game/school-window.tsx` | 34 | finishLesson | S135 to S137. The driving school, from the hall to the report. |
| `game/screen-tools.tsx` | 3 |  | On the garage: round buttons beside the others. |
| `game/season-tab.tsx` | 9 | seasonRest, seasonGift, seasonItem, seasonTask | S35. The event of the season: collect, do three tasks, trade for things that are never sold. |
| `game/secret.tsx` | 17 | saveContact, meetSecret, seeSecret, stampSecret | The mark of a rare friend. |
| `game/set-badge.tsx` | 4 |  | The colors and the sign of every car set. Our own drawings: no brand and no logo. |
| `game/sets-tab.tsx` | 7 | claimSet | S74. The car sets: which cars belong together, which of them you have had, and the reward for all of them. |
| `game/shop-corner.tsx` | 16 | renameShop, takeTill, endChore, fillShelf, startChore | What a business of yours is called now. |
| `game/side-jobs.tsx` | 10 | askSide, takeSide, collectSide | S194. Side jobs: the board with offers, the talk about the pay, and the work you are doing. |
| `game/spklu-art.tsx` | 4 |  | The same station from close by, with your cars on the chargers. |
| `game/spklu-window.tsx` | 3 |  | S151. The public charging station: every electric car you own with its battery, and the charger for at home. |
| `game/sponsor-window.tsx` | 24 | checkSponsors, claimSponsor, quitSponsor, signSponsor, moveSponsor | The brands you race for, in one line above the rivals. Nothing to see before they know you. |
| `game/staff-room.tsx` | 24 | raiseStaff, bonusStaff, fireStaff, answerStaff, keepStaff, offerStaff, meetStaff, postJob, closeJob, readStaff | The people of any business of yours: who works there and how they feel, vacancies, letters, interviews, a talk about the pay, and who leaves. The rules are in staff.ts. |
| `game/stamps.tsx` | 15 |  | The stamps of the passport, the stamper and the paper. Everything is drawn here in one ink, with colors of its own. |
| `game/stats-window.tsx` | 35 |  | Who you are in this game, by what you do most. Stands on the profile too. |
| `game/sticker-art.tsx` | 38 |  | The stickers, the garage door and the toolbox they go on. All of it is drawn here, with colors of its own and without a single letter or brand. |
| `game/sticker-window.tsx` | 20 | buySticker, stickBoard |  |
| `game/story-page.tsx` | 19 | beginStory | What a story race just paid, on the result window. |
| `game/strip-window.tsx` | 32 | startStrip, finishStrip | 750 m, 1 km, 1,25 km. |
| `game/taxi-window.tsx` | 35 | passTaxi, finishTaxi | S138 to S140. The online taxi, from the office to the receipt. |
| `game/till-window.tsx` | 9 | buyItem, saveLayout, emptyTill | "60 coins every 2 h" for a thing that earns. |
| `game/tire-art.tsx` | 9 |  | The color that goes with a kind of tire: its stripe, the sign and the label. |
| `game/tire-smoke.tsx` | 1 |  | Smoke from the back tires, in the box of a car seen from the side, so it grows with the car. 0 is none, 1 is a start and 2 is a wheelspin. |
| `game/tires.tsx` | 22 | changeTires | S75. The three classes, your best times, and the car you want to work on. |
| `game/tool-menu.tsx` | 3 |  | The same as what RoundTool takes. In the label, whatever follows the first comma is the news. |
| `game/tour-window.tsx` | 7 | startTour | S29. Where to go, and who comes along. |
| `game/touring-window.tsx` | 12 | answerTouring | S199. The invitation on a long holiday. |
| `game/tow-window.tsx` | 25 | finishTow, skipTow, buyTow | S124. Calls from people whose car broke down, from the first ring until the car is in your garage. |
| `game/town-map.tsx` | 8 |  | The town. Each pin is a real button; the drawing under it is only a picture. |
| `game/town-view.tsx` | 2 |  | The home town as a flat street seen from the side: sky, sun, houses and road, for the first page and the start. The road starts at `road` percent from the top. |
| `game/trail-map.tsx` | 18 |  | One part of the adventure, ten steps. Only the stops you can drive to are buttons. |
| `game/trail-stops.tsx` | 29 | clearBlock, travel, trailBuy | S114. Something lies on the road: drive straight over it with the right car, use a tow rope, clear it by hand, or take the long way around. |
| `game/trail-window.tsx` | 10 | travel | Shown after the last boss. |
| `game/travel-window.tsx` | 18 | departVan, upgradeVan, buyVan, collectVans | S141 and S142. The travel business: the road with your vans on it, the fares of the day, every van, and the calendar with the promos. |
| `game/truck-window.tsx` | 18 | upgradeTruck, buyTruck, rentTruck, collectTrucks, passTrucks | S146 and S147. Nadh Truck: the yard with your trucks, what people want to rent them for, every truck, and the ladder up to the UD. |
| `game/visit.tsx` | 32 | visit, help | S33. A look around somebody else's garage: a computer neighbor with three small jobs a day, a friend who sent a file, the showroom of the Ferrari dealer, the junkyard, the auction hall, or … |
| `game/volt-window.tsx` | 35 | runVolt, collectVolt, startVolt, setVolt, buyGear, fitLamp | S203 to S205. The car electrics shop: ten bays in 3D, services and promotions, lamps for your own cars, the team, and the bills. |
| `game/wash-window.tsx` | 17 | washCar | S61. Wash a dirty car by hand: soap, then water. The coins come when it is clean. |
| `game/weather.tsx` | 5 |  | What falls from the sky in each season. One small tile is repeated over the whole layer, and only the layer moves, so a phone has little to do. |
| `game/wheel-tags.tsx` | 4 |  | Says which cars a tire is for. |
| `game/windows.tsx` | 25 | sellCar, paint, buyCar, skipTutorial | S07. |
| `game/work-exhibit.tsx` | 9 |  | What a vehicle of a business is doing, in a few words. |
| `game/works-window.tsx` | 8 |  | S149. The business garage: every truck, van and ambulance of your businesses, by type, also while somebody rents it. |
| `game/xp-gain.tsx` | 2 |  | What the race did for your level. Every race pays XP, a win about four times as much. |
| `ui/ac-art.tsx` | 9 |  | A picture of the 3D model of a tool. |
| `ui/ambulance-art.tsx` | 2 |  | One ambulance: `show` for the cards, `front` for the yard. |
| `ui/angkot-art.tsx` | 3 |  | The yard. An angkot that is out leaves its place empty. |
| `ui/audio-art.tsx` | 12 |  | One kind of gear from one brand, photographed from its 3D model. |
| `ui/avatar.tsx` | 21 |  | The player. Decorative unless it gets a label. |
| `ui/bay-marker.tsx` | 3 |  | The real button that floats over a work bay on the canvas. The canvas itself is not focusable. |
| `ui/bench-3d.tsx` | 6 |  | A part of this engine, or something that does not belong in the box. |
| `ui/bus-art.tsx` | 3 |  | `kind` is a body on a chassis; only the body and the livery can be seen. |
| `ui/button.tsx` | 2 |  |  |
| `ui/car-3d.tsx` | 11 |  | Washed out but not see-through, for a car that was never yours. The order matters: brighter comes last. |
| `ui/car-layers.ts` | 8 |  | Electric, stock and formula cars and the petrol cars of the dealers have no files: their pictures are taken in the browser, see ev-shots.ts. |
| `ui/car-look.ts` | 1 |  | How far the body moves up or down over its wheels, in metres. |
| `ui/car-sprite.tsx` | 8 |  | A car on the page. What it is made of is in car-layers.ts. |
| `ui/car-stage.tsx` | 1 |  | A car in the silver studio, on a pool of white light. Colored light under a car is a part from the shop. |
| `ui/carwash-art.tsx` | 7 |  | The picture of the station with the cars on it: until the 3D is there, and where the browser cannot show it. |
| `ui/color-picker.tsx` | 3 |  | Accepts "#ABC", "aabbcc" and so on. Returns "#aabbcc", or null. |
| `ui/crowd-sign.tsx` | 2 |  | How busy a business is: the faces of who is there, why, and what comes next. `at` tells the level at a time, `pays` that a crowd pays more here. |
| `ui/currency.tsx` | 1 |  | A price on a light surface. Icon shape and spoken label differ, so color is never the only cue. |
| `ui/dirt-art.ts` | 4 |  | The outline of the car as it stands there, filled with white: body, kit and wheels, but not the shadow under it. |
| `ui/drag-map.tsx` | 5 |  | A map larger than its window. A finger scrolls it like any page, a mouse drags it, and the keyboard and a wheel work by themselves. `ratio` is width over height; `home` is the place to … |
| `ui/dyno-chart.tsx` | 9 |  | The sheet of the dyno: power above, torque below, over the same engine speeds. Point at it, or use the arrow keys, to read a value. |
| `ui/empty-state.tsx` | 1 |  |  |
| `ui/ev-picture.tsx` | 3 |  | An electric car, a petrol car of a dealer or a stock car on the page. The small picture is there at once, and a sharp one with its own paint and parts is taken when it comes into sight. |
| `ui/ev-shots.ts` | 2 |  | One at a time, with room for the page in between. The name comes from `evSheet`. |
| `ui/field.tsx` | 1 |  |  |
| `ui/format.ts` | 1 |  | 12500 -> "12,500", 1250000 -> "1.3M". |
| `ui/game-icons.tsx` | 51 |  | Illustrated icons, drawn for this game. They sit next to text, so they are always hidden from screen readers. |
| `ui/game-window.tsx` | 10 |  | What every window needs besides its looks: Escape closes it, and it remembers when it closed for the double tap above. |
| `ui/goods-art.tsx` | 1 |  | One thing on the shelf, photographed from its 3D model by scripts/goods. |
| `ui/hud-counter.tsx` | 3 |  |  |
| `ui/insure-art.tsx` | 1 |  |  |
| `ui/interior-art.tsx` | 7 |  | One part in one material, photographed from its 3D model. |
| `ui/level-gauge.tsx` | 2 |  | A speedometer for the level: the needle climbs to the next one, and the counter below adds up all XP. |
| `ui/livery-art.ts` | 25 |  | a and b are tail and nose, w half the width, belt the line under the windows, sill how far down the paint goes, from and to the cabin. |
| `ui/livery-net.ts` | 8 |  | A sheet holds the five panels upright: left, top, width, height. |
| `ui/livery-paint.ts` | 11 |  | The five panels of a livery for this model. Null when the picture is not on this device. `k` 1 is enough for pictures, the car in 3D takes 2. |
| `ui/mechanic.tsx` | 1 |  | Mang Ujang, who explains the tutorial and tells the stories. |
| `ui/neighbor-row.tsx` | 1 |  | Used for friends, requests, hiring and road trip passengers. The caller supplies the actions. |
| `ui/plate-art.ts` | 7 |  | Draws a number plate, in the browser. Every car, the window and the garage photo use the same drawing. The shape is that of the boards in car-plates.json. |
| `ui/plate-picture.tsx` | 1 |  | A number plate seen straight on. |
| `ui/portrait.tsx` | 22 |  | What is inside the frame. Without its picture an uploaded photo is the avatar again. |
| `ui/progress-row.tsx` | 2 |  |  |
| `ui/race-controls.tsx` | 6 |  |  |
| `ui/rarity-badge.tsx` | 3 |  | The colors of a category for a whole card: its edge, the light behind the car, and its stars. |
| `ui/repair-art.tsx` | 9 |  | A picture of the 3D model of a tool: eight in a row, five rows, see KINDS in scripts/repair/tools.js. |
| `ui/sheet-bitmap.ts` | 1 |  | A sheet from public/cars as a bitmap, `k` times its size. The browser unpacks it beside the page, which an image element does on the page itself: 50 ms per car, and more on a phone, in … |
| `ui/shop-card.tsx` | 3 |  |  |
| `ui/shop-sign.tsx` | 6 |  | The name you gave a business, painted on its board: over the photographs of the yards and shops, on the small buildings of the town map, and as a board by itself. |
| `ui/speedometer.tsx` | 3 |  | The highest number on the dial: the next round one above what the car can do, so a small car gets a small dial. |
| `ui/sponsor-art.ts` | 11 |  | The logos of the made-up sponsors, drawn here on canvas: for the page, for the paint of a car and for the car in 3D. They belong to no real company. |
| `ui/sponsor-logo.tsx` | 1 |  | The sticker of a sponsor, seen straight on. Quiet when its name stands beside it. |
| `ui/stars.tsx` | 1 |  | One to five stars, said aloud as a number. |
| `ui/toast.tsx` | 3 |  |  |
| `ui/tow-art.tsx` | 3 |  | One of the three trucks, from the front corner. `towing` pulls the chains up. |
| `ui/travel-art.tsx` | 3 |  | One van. `show` is seen from the front corner; the other two drive along the road. |
| `ui/truck-art.tsx` | 2 |  | The depot. Every place shows the truck that stands on it, with what it carried last; a truck that is out leaves its place empty. |
| `ui/use-saver.ts` | 1 |  | How this page may hand over a file. Inside Claude only through the viewer's own save dialog, elsewhere as a normal download. undefined while we wait, null when it cannot. |
| `ui/volt-art.tsx` | 15 |  | Pictures of the 3D models: a tool, something that only gems buy, or a lamp in one of its four qualities. |
| `ui/wheel-art.ts` | 3 |  | What the wheels of a car do right now, in m/s. `slip` is for the driven wheels at the back, when they turn faster than the car goes. The race writes it, the wheels read it on every picture. |
| `ui/wheels.tsx` | 3 |  | The two wheels on the near side, turning over the ones in the picture. The body lies on top and hides what it should. |
| `ui/work-art.tsx` | 4 |  | Any vehicle of a business, from the front corner: the picture its own business uses. |
