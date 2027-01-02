"use client";
import clsx from "clsx";
import { Camera, PaintRoller, PackageOpen, Plus, RotateCw, RotateCwSquare, Tag, Volume2, VolumeX, Warehouse } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { BackpackIcon, Car3dIcon, CarIcon, FlagIcon, GearIcon, GachaIcon, GalleryIcon, GiftIcon, MapIcon, BizIcon, BillIcon, PassportIcon, GavelIcon, MarketIcon, HammerIcon, ListIcon, MailIcon, NeighborIcon, TrophyIcon, StoryIcon } from "@/components/ui/game-icons";
import { formatAmount, formatTime } from "@/components/ui/format";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { GameWindow } from "@/components/ui/game-window";
import { HudCounter } from "@/components/ui/hud-counter";
import { ShopCard, type ShopState } from "@/components/ui/shop-card";
import { useToast } from "@/components/ui/toast";
import * as cat from "@/game/catalog";
import { boxFree, chestWait, sellsFor, conflicts, dayOf, freeSpot, runStatus, salePrice, carStop, tripOf, TUTORIAL_DONE, type Place, type State } from "@/game/engine";
import { dareNow } from "@/game/dare";
import { gacha } from "@/game/gacha";
import { levelNames, PRIZES } from "@/game/mastery";
import { needHelp } from "@/game/hood";
import { yardCalls } from "@/game/junkyard";
import { uid, useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { BagWindow } from "./bag-window";
import { ItemPicture } from "./art";
import { expoCall } from "@/game/expo";
import { CAFE, cafeCalls, meetCall } from "@/game/kopdar";
import { arisanCall } from "@/game/arisan";
import { touringCall } from "@/game/touring";
import { ArisanCard } from "./arisan-window";
import { TouringCard } from "./touring-window";
import { MeetCard, MeetWindow } from "./kopdar";
import { MailButton, MailWindow } from "./mail-window";
import { DareCard } from "./dare";
import { ExpoCard } from "./expo";
import { DeliveryWindow } from "./delivery";
import { LiveryWindow } from "./livery";
import { PlateWindow } from "./plate-window";
import { WashWindow } from "./wash-window";
import { QuizWindow } from "./quiz-window";
import { TireWindow } from "./tires";
import { PartWindow, type Kind } from "./parts";
import { RaceWindow } from "./race";
import { chooseSound, useSoundChoice } from "@/game/sound";
import { ScreenTools } from "./screen-tools";
import { grouped, turnScreen } from "@/game/screen";
import { pagesReady } from "@/game/album";
import { mailbox, waiting } from "@/game/mail";
import { ToolMenu, type ToolGroup } from "./tool-menu";
import { seasonOf } from "@/game/trail";
import { Chest, ChestButton, ChestWindow } from "./chest-window";
import { MysteryWindow } from "./mystery-window";
import { GachaWindow } from "./gacha-window";
import { setsReady } from "@/game/sets";
import { GalleryWindow } from "./gallery-window";
import { F1Window, type F1Tab } from "./f1-window";
import { f1Name } from "./f1-cars";
import { NascarWindow, type NascarTab } from "./nascar-window";
import { stockName } from "./nascar-cars";
import { paintFor } from "./nascar-hall";
import { isF1 } from "@/game/f1";
import { started } from "@/game/nascar";
import { EventsWindow, eventsWait } from "./events-window";
import { GemsWindow } from "./gems-window";
import { CareWindow, nextCar } from "./car-care";
import { DynoWindow } from "./dyno-window";
import { EngineWindow, useTuneDone } from "./engine-parts";
import { JobsWindow } from "./jobs-window";
import { MarketWindow } from "./market-window";
import { LandOffer, LandWindow } from "./land-window";
import { useBuilt } from "./plot-window";
import type { LandId } from "@/game/land";
import { MyCars } from "./my-cars";
import { climateNow, type ClimateId } from "@/game/climate";
import { seasonOn } from "@/game/season";
import { climateIcon, ClimatePeek, ClimatePill, ClimateWindow } from "./climate-window";
import { TillWindow, useItemDetail } from "./till-window";
import { SeasonPill, tokenIcon } from "./season-tab";
import { RoundTool, Scene } from "./scene";
import { LoftScene } from "./loft";
import { LoftWindow, SpotWindow } from "./loft-window";
import { FloorsIcon, TruckIcon } from "@/components/ui/game-icons";
import { rentBack } from "@/game/rent";
import { useCollect } from "./rent-window";
import { TourWindow } from "./tour-window";
import { TrailWindow } from "./trail-window";
import { Avatar } from "@/components/ui/avatar";
import { Mechanic } from "@/components/ui/mechanic";
import { claimable, MissionsWindow } from "./missions";
import { MusicWindow } from "./music-window";
import { PhotoWindow } from "./photo-window";
import { LevelWindow } from "./level-window";
import { RoomWindow } from "./room-window";
import { VisitGarage } from "./visit";
import { GiftWindow } from "./gift-window";
import { StatsWindow } from "./stats-window";
import { CinemaWindow } from "./cinema-window";
import { towCalls } from "@/game/tow";
import { FireworksWindow } from "./party";
import { BenchWindow } from "./bench-window";
import { TowWindow } from "./tow-window";
import { TaxiWindow } from "./taxi-window";
import { AmbulanceWindow } from "./ambulance-window";
import { TruckWindow } from "./truck-window";
import { AngkotWindow } from "./angkot-window";
import { TAX } from "@/game/tax";
import { AudioWindow } from "./audio-window";
import { InteriorWindow } from "./interior-window";
import { AcWindow } from "./ac-window";
import { VoltWindow } from "./volt-window";
import { RepairWindow } from "./repair-window";
import { CarWashWindow } from "./carwash-window";
import { billsOf, MoneyWindow, useMoneyNews, type MoneyTab } from "./money-window";
import { BusWindow } from "./bus-window";
import { InsureWindow } from "./insure-window";
import { EvDealer } from "./ev-dealer";
import { WorksWindow } from "./works-window";
import { businessCalls } from "./work-exhibit";
import { fleetOf, type WorkType } from "@/game/works";
import { TravelWindow } from "./travel-window";
import { SchoolWindow } from "./school-window";
import { CityMap } from "./city-map";
import { PassportWindow } from "./passport-window";
import { BizWindow } from "./biz-window";
import { BIZ } from "@/game/biz";
import { celebNow, townWaits } from "@/game/celeb";
import { dreamCalls } from "@/game/dream";
import { sponsorCalls } from "@/game/sponsor";
import { DreamWindow } from "./dream-window";
import { StickerWindow } from "./sticker-window";
import { CelebCard, CelebWindow } from "./celeb-window";
import { passportCalls, type Way } from "@/game/passport";
import { FriendsWindow } from "./friends-window";
import { AUCTION, HALL, hallCalls } from "@/game/auction";
import { DEALER } from "@/game/dealer";
import { AvatarWindow } from "./avatar-window";
import { Portrait } from "@/components/ui/portrait";
import { ProfilePage, profileCalls } from "./profile-page";
import { CarShop, CarWindow, PaintWindow, SettingsWindow } from "./windows";
import { dailyReady, LoginWindow } from "./login-window";

const racerName = (model: string) => (isF1(model) ? f1Name(model) : stockName(model));
type Open = { w: "bag" } | { w: "dyno" | "dynotab"; car: string; n: number } | { w: "profile"; tab?: "stats" } | { w: "stats" } | { w: "gifts"; who?: string } | { w: "cinema" } | { w: "tow" } | { w: "school" } | { w: "taxi" } | { w: "travel" } | { w: "aid" } | { w: "truck" } | { w: "angkot" } | { w: "bus" } | { w: "carwash" } | { w: "ac" } | { w: "volt"; car?: string } | { w: "repair" } | { w: "audio"; car?: string } | { w: "interior"; car?: string } | { w: "money"; tab: MoneyTab } | { w: "insure"; car?: string } | { w: "works"; pick?: string } | { w: "ev"; brand: string } | { w: "nascar"; tab?: NascarTab; model?: string } | { w: "f1"; tab?: F1Tab; model?: string } | { w: "fireworks"; n: number } | { w: "bench"; kind?: string; n: number } | { w: "quiz" | "quiztab" | "benchtab" | "arisan" | "touring" } | { w: "stickers"; tab?: "stick" } | { w: "dream" } | { w: "celeb"; car?: string } | { w: "tires"; cls: string; car: string; n: number } | { w: "tirestab"; car: string } | { w: "livery" | "plate"; car: string; from?: "mine" } | { w: "wash"; car: string } | { w: "mine"; car?: string } | { w: "jobs"; bay: string } | { w: "car" | "paint" | "engine" | "delivery" | "tour"; car: string } | { w: "part"; kind: Kind; car: string } | { w: "race"; car?: string; pal?: { id: string; car?: number } } | { w: "boss"; boss: string } | { w: "story" } | { w: "shop"; tab?: string } | { w: "missions" | "daily" | "settings" | "avatar" | "photo" | "box" | "gacha" | "gallery" | "trail" | "land" | "gems" | "till" | "events" | "season" | "music" | "chest" | "climate" } | { w: "avatar" | "photo" | "settings" | "friends"; back: true } | { w: "care" | "market"; rent?: boolean; car?: string } | { w: "dare" | "expo" | "meet" | "mail" | "biz" | "passport" | "friends" | "loft" | "loftroom" | "levels" } | { w: "town"; show?: LandId | "ev" } | { w: "spot"; spot: string } | null;

/** S04, the home of the game. */
export function Garage() {
  const { state, act, gain } = useGame(), { lang, t } = useLang(), now = useNow(), toast = useToast(), sound = useSoundChoice(), loud = sound.music || sound.effects;
  const [open, setOpen] = useState<Open>(null), [editing, setEditing] = useState(false), [visiting, setVisiting] = useState<string | null>(null), [shopping, setShopping] = useState(false), [peek, setPeek] = useState<ClimateId | null>(null), [up, setUp] = useState(false), close = () => setOpen(open && "back" in open ? { w: "profile" } : null),
    // A car that is being changed for a special guest: afterwards you are back with the guest.
    [helping, setHelping] = useState<string | null>(null), back = (other: Open) => { if (!helping) return setOpen(other); setOpen({ w: "celeb", car: helping }); setHelping(null); };
  /** From a race: where the cars of that kind are sold. */
  const buyFor = (ev: boolean) => setOpen(ev ? { w: "town", show: "ev" } : { w: "shop" });
  const step = state.tutorial, learning = step < TUTORIAL_DONE, ready = claimable(state, now), bonus = !learning && dailyReady(state, now), wanted = needHelp(state, dayOf(now)).length > 0, dreams = !learning && dreamCalls(state, dayOf(now));

  // A challenger waits for an answer. The message hides behind whatever else is open, and stays away once it is put off.
  const famous = learning ? null : celebNow(state, now), dare = learning ? null : dareNow(state, now), call = learning ? null : expoCall(state, now), meet = learning ? null : meetCall(state, now), jar = learning ? null : arisanCall(state, now), away = learning ? null : touringCall(state, now), [later, setLater] = useState<string[]>([]), hide = (id: string) => setLater((all) => [...all, id]);
  // The hall goes first, one message at a time.
  const news = call && !later.includes(`${call.kind}${call.expo.n}`) ? "expo" : away && !later.includes(`touring${away.key}`) ? "touring" : meet && !later.includes(`meet${meet.n}`) ? "meet" : dare && !later.includes(`dare${dare.n}`) ? "dare" : famous && !later.includes(`celeb${famous.n}`) ? "celeb" : jar && !later.includes(`arisan${jar.n}`) ? "arisan" : null;
  // Offer the daily bonus once per visit, never on top of something else.
  useBuilt(now); useMoneyNews(now, !open && !editing && !visiting);
  const offered = useRef(false);
  useEffect(() => { if (bonus && !offered.current && !open && !editing && !visiting) { offered.current = true; setOpen({ w: "daily" }); } }, [bonus, open, editing, visiting]);
  const before = useRef(step);
  useEffect(() => { if (before.current === TUTORIAL_DONE - 1 && step === TUTORIAL_DONE) toast({ tone: "reward", title: t("Kamu sudah siap", "You are ready"), detail: t("Garasi ini sekarang milikmu sepenuhnya.", "The garage is all yours now.") }); before.current = step; }, [step, t, toast]);

  // Not over a race that is being driven.
  useTuneDone(!!open && !!state.race);

  if (editing) return <EditGarage onDone={() => setEditing(false)} />;
  if (visiting) return <VisitGarage start={visiting} shopping={shopping} onRace={(id, car) => { setVisiting(null); setShopping(false); setOpen({ w: "race", pal: { id, car } }); }} onHome={() => { setVisiting(null); setShopping(false); }} />;
  const press = async (bay: string) => {
    const run = state.runs.find((r) => r.bay === bay);
    if (!run || runStatus(run, now) === "working") return setOpen({ w: "jobs", bay });
    const spoiled = runStatus(run, now) === "spoiled";
    const out = await act("collect", { run: run.id }, run.id);
    if (out?.mastery) { const { job, level } = out.mastery, prize = PRIZES[level - 1], name = cat.job(job).name; toast({ tone: "level", title: t(`${name[0]}: keahlian tingkat ${level}`, `${name[1]}: mastery level ${level}`), detail: t(`Kamu sekarang ${levelNames[level][0]}. Bonus ${formatAmount(prize.coins, lang)} koin${"credits" in prize ? ` dan ${prize.credits} gems` : ""}, dan bayarannya naik.`, `You are now ${levelNames[level][1]}. Bonus of ${formatAmount(prize.coins, lang)} coins${"credits" in prize ? ` and ${prize.credits} gem` : ""}, and it pays more from now on.`) }); }
    if (out && spoiled) toast({ tone: "error", title: t("Pekerjaan hangus", "That job spoiled"), detail: t("Terlalu lama dibiarkan, jadi tidak ada bayaran.", "It waited too long, so it pays nothing.") });
  };
  const rented = rentBack(state, now), collect = useCollect();
  const trip = async (car: string) => { const x = tripOf(state, car); if (x && now >= x.endsAt) await collect(x); else setOpen({ w: "car", car }); };
  const running = state.runs.some((r) => runStatus(r, now) !== "spoiled");
  const hints = [
    t("Buka lapak servis, lalu pilih satu pekerjaan.", "Open the work bay and pick a job."),
    running ? t("Pekerja sedang sibuk. Begitu selesai, ambil bayarannya.", "Your worker is on it. Collect the pay once it is done.") : t("Mulai pekerjaan lagi, lalu ambil bayarannya.", "Start another job, then collect the pay."),
    t("Klik mobilmu, lalu pilih Cat. Cat pertama gratis.", "Click your car and choose Paint. The first coat is free."),
    t("Buka Balapan dan coba Latihan.", "Open Races and try Practice."),
    t("Buka Avatar dan pilih gayamu.", "Open Avatar and pick your look."),
    t("Buka Misi dan ambil hadiahmu.", "Open Missions and claim your reward."),
  ];
  const xp0 = cat.xpFor(state.level), xp1 = cat.xpFor(state.level + 1), fit = state.cars.filter((c) => !carStop(state, c, now)).length, ill = state.cars.some((c) => { const x = carStop(state, c, now); return x === "fuel" || x === "care" || x === "hit"; });
  const ads = sponsorCalls(state), calls = passportCalls(state), leave = (way: Way) => setOpen(way === "visit" ? { w: "town" } : way === "tour" ? { w: "tour", car: (nextCar(state.cars, (c) => !!c.place && !carStop(state, c, now)) ?? state.cars[0]).id } : { w: way });
  const bills = billsOf(state, now), letters = waiting(mailbox(state, now)), chest = chestWait(state, now), pages = pagesReady(state);
  const lift = () => { if (!state.loft.size) return setOpen({ w: "loft" }); setUp(!up); };
  /** Every round button once. The web shows them beside the garage, a phone app in a few groups. */
  const kit = {
    box: { label: state.spin.open ? t("Mystery Box, ada mobil menunggu", "Mystery Box, a car is waiting") : boxFree(state, now) ? t("Mystery Box, satu kotak kejutan gratis", "Mystery Box, one surprise box is free") : "Mystery Box", dot: !!state.spin.open || boxFree(state, now), onPress: () => setOpen({ w: "box" }), children: <GiftIcon className="size-8" /> },
    gacha: { label: `Gacha ${t(...gacha.name)}`, dot: !state.gacha.pulls, onPress: () => setOpen({ w: "gacha" }), children: <GachaIcon className="size-8" /> },
    trail: { label: state.level < cat.TRAIL.level ? t(`Petualangan, terbuka di level ${cat.TRAIL.level}`, `Adventure, opens at level ${cat.TRAIL.level}`) : t("Petualangan", "Adventure"), dot: state.level >= cat.TRAIL.level && state.trail.season !== seasonOf(now), onPress: () => setOpen({ w: "trail" }), children: <MapIcon className="size-8" /> },
    story: { label: state.story.seed ? t("Mode cerita", "Story mode") : t("Mode cerita, belum dimulai", "Story mode, not started yet"), dot: !state.story.seed, onPress: () => setOpen({ w: "story" }), children: <StoryIcon className="size-8" /> },
    events: { label: eventsWait(state, now) ? t("Acara, ada yang menunggu", "Events, something is waiting") : t("Acara", "Events"), dot: eventsWait(state, now), onPress: () => setOpen({ w: "events" }), children: <TrophyIcon className="size-8" /> },
    gallery: { label: setsReady(state) ? t("Galeri mobil, ada hadiah koleksi", "Car gallery, a set reward is waiting") : t("Galeri mobil", "Car gallery"), dot: setsReady(state) > 0, onPress: () => setOpen({ w: "gallery" }), children: <GalleryIcon className="size-8" /> },
    market: { label: rented ? t("Pasar mobil, ada mobil sewaan yang kembali", "Car market, a rented car is back") : t("Pasar mobil", "Car market"), dot: rented > 0, onPress: () => setOpen({ w: "market", rent: rented > 0 }), children: <MarketIcon className="size-8" /> },
    hall: { label: state.level < AUCTION.level ? t(`Lelang mobil, terbuka di level ${AUCTION.level}`, `Car auction, opens at level ${AUCTION.level}`) : hallCalls(state, now) ? t("Lelang mobil, hasilnya sudah ada", "Car auction, a result is waiting") : t("Lelang mobil", "Car auction"), dot: hallCalls(state, now), onPress: () => { if (state.level < AUCTION.level) return toast({ tone: "error", title: t(`Balai lelang terbuka di level ${AUCTION.level}`, `The auction hall opens at level ${AUCTION.level}`) }); setUp(false); setVisiting(HALL); }, children: <GavelIcon className="size-8" /> },
    town: { label: wanted ? t("Peta kunjungan, ada tetangga yang butuh bantuan", "Places to visit, a neighbor needs a hand") : yardCalls(state, now) ? t("Peta kunjungan, ada pencarian gratis di tempat rongsokan", "Places to visit, free searches at the junkyard") : cafeCalls(state, now) ? t("Peta kunjungan, hari ini ada kopdar", "Places to visit, there is a meet today") : towCalls(state, now) ? t("Peta kunjungan, ada mobil mogok", "Places to visit, a car broke down") : dreams ? t("Peta kunjungan, ada mobil impian tetangga", "Places to visit, a neighbor has a dream car") : t("Peta kunjungan", "Places to visit"), dot: dreams || towCalls(state, now) || wanted || yardCalls(state, now) || cafeCalls(state, now), onPress: () => setOpen({ w: "town" }), children: <NeighborIcon className="size-8" /> },
    passport: { label: calls ? t("Paspor, ada yang menunggu", "Passport, something is waiting") : t("Paspor", "Passport"), dot: calls > 0, onPress: () => setOpen({ w: "passport" }), children: <PassportIcon className="size-8" /> },
    sound: { label: loud ? t("Matikan suara", "Mute") : t("Nyalakan suara", "Turn sound on"), stays: true, onPress: () => chooseSound({ music: !loud, effects: !loud }), children: loud ? <Volume2 aria-hidden className="size-6" strokeWidth={2.5} /> : <VolumeX aria-hidden className="size-6" strokeWidth={2.5} /> },
    bag: { label: t("Tas", "Bag"), onPress: () => setOpen({ w: "bag" }), children: <BackpackIcon className="size-8" /> },
    lift: { label: up ? t("Turun ke lantai 1", "Go down to the first floor") : state.loft.size ? t("Naik ke lantai 2", "Go up to the second floor") : t("Lantai 2, belum dibangun", "Second floor, not built yet"), onPress: lift, children: <FloorsIcon className={clsx("size-9", up && "-scale-y-100")} /> },
    biz: { label: state.level < BIZ.level ? t(`Kota usaha, terbuka di level ${BIZ.level}`, `Business town, opens at level ${BIZ.level}`) : townWaits(state, now) ? t("Kota usaha, ada yang menunggu", "Business town, something is waiting") : t("Kota usaha", "Business town"), dot: townWaits(state, now), onPress: () => { if (state.level < BIZ.level) return toast({ tone: "error", title: t(`Kota usaha terbuka di level ${BIZ.level}`, `The business town opens at level ${BIZ.level}`) }); setOpen({ w: "biz" }); }, children: <BizIcon className="size-8" /> },
    money: state.level >= TAX.level && { label: bills.count ? t("Keuangan, ada tagihan", "Finances, a bill is waiting") : t("Keuangan", "Finances"), dot: bills.count > 0, onPress: () => setOpen({ w: "money", tab: "sum" }), children: <BillIcon className="size-8" /> },
    works: fleetOf(state, now).length > 0 && { label: businessCalls(state, now) ? t("Garasi usaha, ada kendaraan yang kembali", "Business garage, a vehicle is back") : t("Garasi usaha", "Business garage"), dot: businessCalls(state, now), onPress: () => setOpen({ w: "works" }), children: <TruckIcon className="size-8" /> },
    nascar: started(state.nascar) && { label: state.nascar.open ? t("Garasi NASCAR dan Galeri Piala, ada balapan yang belum selesai", "NASCAR garage and Trophy Gallery, a race is not finished") : t("Garasi NASCAR dan Galeri Piala", "NASCAR garage and Trophy Gallery"), dot: !!state.nascar.open, onPress: () => setOpen({ w: "nascar", tab: state.nascar.open ? "career" : "cups" }), children: <TrophyIcon className="size-8" /> },
    f1: state.f1.cars.length > 0 && { label: state.f1.open ? t("Garasi F1 dan lemari piala, ada balapan yang belum selesai", "F1 garage and trophy cabinet, a race is not finished") : t("Garasi F1 dan lemari piala", "F1 garage and trophy cabinet"), dot: !!state.f1.open, onPress: () => setOpen({ w: "f1", tab: state.f1.open ? "career" : "cups" }), children: <FlagIcon className="size-8" /> },
  };
  const tools = learning ? <ScreenTools /> : grouped ? undefined : <>{[kit.box, kit.gacha, kit.trail, kit.story, kit.events, kit.gallery, kit.market, kit.hall, kit.town, kit.passport, kit.sound].map((x, i) => <RoundTool key={i} {...x} />)}</>;
  const party = seasonOn(now), PartyIcon = party ? tokenIcon[party.season.id] : GiftIcon, { climate } = climateNow(now), ClimateIcon = climateIcon[climate.id];
  const groups: ToolGroup[] = learning || !grouped ? [] : [
    { name: t("Hadiah", "Gifts"), icon: <GiftIcon className="size-8" />, tools: [bonus && { label: t("Bonus harian, siap diambil", "Daily bonus, ready to take"), dot: true, onPress: () => setOpen({ w: "daily" }), children: <GiftIcon className="size-8" /> }, { label: chest ? t(`Peti emas, terbuka dalam ${formatTime(chest / 1000, lang)}`, `Golden chest, opens in ${formatTime(chest / 1000, lang)}`) : t("Peti emas, siap dibuka", "Golden chest, ready to open"), dot: !chest, onPress: () => setOpen({ w: "chest" }), children: <Chest className="w-9" /> }, kit.box, kit.gacha] },
    { name: t("Main", "Play"), icon: <TrophyIcon className="size-8" />, tools: [kit.trail, kit.story, kit.events, kit.passport, { label: t(`Musim, ${climate.name[0].toLowerCase()}`, `Season, ${climate.name[1].toLowerCase()}`), onPress: () => setOpen({ w: "climate" }), children: <ClimateIcon className="size-8" /> }, party && { label: t(...party.season.name), onPress: () => setOpen({ w: "season" }), children: <PartyIcon className="size-8" /> }, kit.nascar, kit.f1] },
    { name: t("Mobil", "Cars"), icon: <GalleryIcon className="size-8" />, tools: [kit.market, kit.hall, kit.gallery] },
    { name: t("Kota", "Town"), icon: <BizIcon className="size-8" />, tools: [kit.town, kit.biz, kit.money, kit.works] },
    { name: t("Garasi", "Garage"), icon: <BackpackIcon className="size-8" />, tools: [kit.bag, { label: letters ? t(`Kotak surat, ${letters} surat menunggu`, `Mailbox, ${letters} ${letters > 1 ? "letters" : "letter"} waiting`) : t("Kotak surat", "Mailbox"), dot: letters > 0, onPress: () => setOpen({ w: "mail" }), children: <MailIcon className="size-9" /> }, kit.lift, { label: pages ? t("Foto garasi, ada hadiah album", "Garage photo, an album reward is waiting") : t("Foto garasi", "Garage photo"), dot: pages > 0, onPress: () => setOpen({ w: "photo" }), children: <Camera aria-hidden className="size-6" strokeWidth={2.5} /> }, kit.sound, { label: t("Putar layar", "Turn the screen"), onPress: () => void turnScreen(), children: <RotateCwSquare aria-hidden className="size-6" strokeWidth={2.5} /> }] },
  ];
  const toBusiness = (type: WorkType) => setOpen({ w: ({ travel: "travel", ambulance: "aid", truck: "truck", angkot: "angkot", bus: "bus", tow: "tow" } as const)[type] });
  return (
    <main className="relative h-dvh overflow-hidden">
      <h1 className="sr-only">{t(`Garasi ${state.name}`, `${state.name}'s garage`)}</h1>
      {up ? <LoftScene climate={peek ?? undefined} state={state} now={now} tools={tools} onSpot={(spot) => { const on = state.loft.spots[spot]; if (on && tripOf(state, on.id)) trip(on.id); else setOpen({ w: "spot", spot }); }} onRoom={() => setOpen({ w: "loftroom" })} onGrow={() => setOpen({ w: "loft" })} />
        : <Scene climate={peek ?? undefined} state={state} now={now} onBay={press} onCar={(car) => { const stock = state.nascar.cars.find((c) => c.id === car); const formula = state.f1.cars.find((c) => c.id === car); setOpen(formula ? { w: "f1", tab: "cars", model: formula.model } : stock ? { w: "nascar", tab: "cars", model: stock.model } : { w: "car", car }); }} onTrip={trip} onAvatar={() => setOpen({ w: "avatar" })} onPhoto={grouped && !learning ? undefined : () => setOpen({ w: "photo" })} roomy={grouped} onTill={() => act("emptyTill", {}, "till")} onDoor={learning ? undefined : () => setOpen({ w: "stickers", tab: "stick" })} onLand={learning ? undefined : () => setOpen({ w: "land" })} tools={tools} point={step <= 1 ? "bay" : step === 2 ? "car" : null} />}
      {/* In the app: two even columns beside the portrait, and one row on a phone on its side. */}
      <div className={grouped && !learning ? "pointer-events-none absolute inset-x-0 top-0 z-20 grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-1.5 gap-y-2 px-2 pt-[calc(0.75rem+var(--st))] md:flex md:gap-3 md:p-4 short:flex short:gap-1.5 short:pt-2 short:pr-[calc(max(0.5rem,var(--sr))+5rem)] short:pl-[max(0.5rem,var(--sl))]" : "pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start gap-2 px-2 pt-[calc(0.75rem+var(--st))] sm:gap-3 md:p-4 short:gap-1.5 short:pt-2 short:pr-[calc(max(0.5rem,var(--sr))+6.25rem)] short:pl-[max(0.5rem,var(--sl))]"}>
        {!learning && (() => { const c = profileCalls(state, now), waits = c.vip || c.titles > 0; return <button type="button" aria-label={waits ? t(`Profil ${state.name}, ada yang baru`, `Profile of ${state.name}, something new`) : t(`Profil ${state.name}`, `Profile of ${state.name}`)} onClick={() => setOpen({ w: "profile" })} className={clsx("pointer-events-auto relative -my-1 shrink-0 rounded-md", grouped && "row-span-2", "drop-shadow-[0_3px_0_rgb(8_38_74/.5)] hover:brightness-110")}><Portrait who={state} className={clsx(grouped ? "size-14" : "size-13", "short:size-11")} />{waits && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-3.5 rounded-pill border-2 border-surface bg-danger" />}</button>; })()}
        <LevelBar key={`x${gain?.xp ? gain.key : 0}`} level={state.level} value={state.xp - xp0} max={state.level < cat.MAX_LEVEL ? xp1 - xp0 : undefined} popped={!!gain?.xp} onPress={learning ? undefined : () => setOpen({ w: "levels" })} />
        <HudCounter key={`c${gain?.coins ? gain.key : 0}`} kind="coins" value={state.coins} gain={gain?.coins} quick={gain?.quick} onPress={learning ? undefined : () => setOpen({ w: "till" })} />
        <HudCounter key={`k${gain?.credits ? gain.key : 0}`} kind="credits" value={state.credits} gain={gain?.credits} onPress={learning ? undefined : () => setOpen({ w: "gems" })} />
        <HudCounter kind="fuel" name={t("Mobil siap jalan", "Cars ready to go")} value={fit} max={state.cars.length} note={ill ? t("Cek!", "Check!") : t("Siap", "Ready")} low={ill} onPress={learning ? undefined : () => setOpen({ w: "care" })} />
        {/* On an upright phone the buttons for zooming start beside the second row. */}
        {!learning && !grouped && <div className="flex gap-2 empty:hidden max-md:mr-13 sm:gap-3 short:mr-0 short:gap-1.5"><ClimatePill onPress={() => setOpen({ w: "climate" })} /><SeasonPill onPress={() => setOpen({ w: "season" })} /></div>}
        {bonus && !grouped && <Button size="md" className="pointer-events-auto rounded-pill" onClick={() => setOpen({ w: "daily" })}><GiftIcon className="size-7" />Bonus</Button>}
      </div>
      {/* The empty corner, so the garage stays in view. While learning they stand with the tools, where the guide does not cover them. */}
      {!learning && grouped && <ToolMenu groups={groups} />}
      {!learning && !grouped && <div className={clsx("pointer-events-none absolute z-10 flex flex-col gap-2 [&_button]:pointer-events-auto md:left-4 max-md:left-2 max-md:grid max-md:grid-cols-2 upright:grid-cols-[repeat(3,auto)] tall:grid-cols-2 max-md:place-items-center max-md:gap-1.5 max-md:*:contents short:bottom-[calc(4.1rem+var(--sb))]! short:left-[max(0.5rem,var(--sl))] short:grid short:grid-cols-2 short:[@media(max-height:345px)]:grid-cols-3! short:place-items-center short:gap-1.5 short:*:contents", up ? "bottom-[calc(6.75rem+var(--sb))] max-md:bottom-[calc(10.5rem+var(--sb))]" : "bottom-[calc(6.75rem+var(--sb))]")}><div className="flex items-end gap-2 short:gap-1"><ChestButton onPress={() => setOpen({ w: "chest" })} /><RoundTool {...kit.bag} /></div><div className="flex gap-2 short:gap-1"><RoundTool {...kit.lift} /><MailButton onPress={() => setOpen({ w: "mail" })} />
        <RoundTool {...kit.biz} /></div><div className="flex gap-2 empty:hidden short:gap-1">{kit.money && <RoundTool {...kit.money} />}{kit.works && <RoundTool {...kit.works} />}{kit.nascar && <RoundTool {...kit.nascar} />}{kit.f1 && <RoundTool {...kit.f1} />}<ScreenTools /></div></div>}
      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 ">
        {learning && (
          <section aria-label={t("Panduan", "Tutorial")} className="mx-3 mb-3 flex max-w-130 items-center gap-3 rounded-lg border-4 border-accent bg-surface py-2 pr-2 pl-3 shadow-pop short:mb-4 short:py-0.5 short:text-sm">
            <Mechanic className="-mt-9 size-18 shrink-0" />
            <p className="shrink-0 rounded-pill bg-accent px-2 text-sm font-bold text-on-accent">{step + 1}<span aria-hidden>/</span><span className="sr-only"> {t("dari", "of")} </span>{TUTORIAL_DONE}</p>
            <p role="status" className="grow">{hints[step]}</p>
            <Button size="sm" variant="ghost" onClick={() => act("skipTutorial", {})}>{t("Lewati", "Skip")}</Button>
          </section>
        )}
        {peek && <ClimatePeek id={peek} onPick={setPeek} onDone={() => setPeek(null)} />}
        <nav aria-label={t("Menu garasi", "Garage menu")} className="on-hud gloss-blue grid w-full grid-cols-7 justify-center border-t-4 border-surface pb-[var(--sb)] text-on-hud md:grid-cols-[repeat(7,112px)] short:border-t-3 short:pr-[var(--sr)] short:pl-[var(--sl)]">
          <MenuButton icon={<CarIcon className="size-9" />} label={t("Toko", "Shop")} onClick={() => setOpen({ w: "shop" })} />
          <MenuButton icon={<Car3dIcon className="size-9" />} label={t("Koleksi", "My cars")} onClick={() => setOpen({ w: "mine" })} />
          <MenuButton icon={<FlagIcon className="size-9" />} label={t("Balapan", "Races")} lit={step === 3} badge={open?.w === "race" ? 0 : (state.bet.open ? 1 : 0) + (state.prix.open ? 1 : 0) + (state.pot.open ? 1 : 0) + (dare ? 1 : 0) + ads} badgeText={[ads > 0 && t("ada kabar dari sponsor", "news from a sponsor"), state.bet.open && t("taruhan belum selesai", "a bet is not settled"), state.pot.open && t("taruhan koin masih berjalan", "a coin race is still on"), state.prix.open && t("Grand Prix belum selesai", "a Grand Prix race is not finished"), dare && t("ada tantangan", "a challenge is waiting")].filter(Boolean).join(", ")} onClick={() => setOpen({ w: "race" })} />
          <MenuButton icon={<ListIcon className="size-9" />} label={t("Misi", "Missions")} lit={step === 5} badge={ready} badgeText={t(`${ready} hadiah siap diambil`, `${ready} ready to claim`)} onClick={() => setOpen({ w: "missions" })} />
          <MenuButton icon={<Avatar look={state.avatar} crop="face" className="size-full rounded-pill" />} label="Avatar" lit={step === 4} onClick={() => setOpen({ w: "avatar" })} />
          <MenuButton icon={<HammerIcon className="size-9" />} label={t("Tata", "Edit")} onClick={() => { setUp(false); setEditing(true); }} />
          <MenuButton icon={<GearIcon className="size-9" />} label={t("Atur", "Settings")} onClick={() => setOpen({ w: "settings" })} />
        </nav>
      </div>
      {!open && news === "expo" && <ExpoCard key={call!.kind} call={call!} onOpen={() => setOpen({ w: "expo" })} onHide={() => hide(`${call!.kind}${call!.expo.n}`)} />}
      {!open && news === "dare" && <DareCard dare={dare!} onTake={() => setOpen({ w: "dare" })} onHide={() => hide(`dare${dare!.n}`)} />}
      {!open && news === "celeb" && <CelebCard visit={famous!} onTake={() => setOpen({ w: "celeb" })} onHide={() => hide(`celeb${famous!.n}`)} />}
      {!open && news === "meet" && <MeetCard meet={meet!} onJoin={() => setOpen({ w: "meet" })} onHide={() => hide(`meet${meet!.n}`)} />}
      {!open && news === "touring" && <TouringCard call={away!} onOpen={() => setOpen({ w: "touring" })} onHide={() => hide(`touring${away!.key}`)} />}
      {!open && news === "arisan" && <ArisanCard group={jar!} onOpen={() => setOpen({ w: "arisan" })} onHide={() => hide(`arisan${jar!.n}`)} />}
      {open?.w === "meet" && <MeetWindow onClose={close} onArrive={() => { setOpen(null); setUp(false); setVisiting(CAFE); }} />}
      {open?.w === "mail" && <MailWindow onArisan={() => setOpen({ w: "arisan" })} onTouring={() => setOpen({ w: "touring" })} onGift={(who) => setOpen({ w: "gifts", who })} onClose={close} onMeet={() => setOpen({ w: "meet" })} onExpo={() => setOpen({ w: "expo" })} onCafe={() => { setOpen(null); setUp(false); setVisiting(CAFE); }} />}
      {open?.w === "dare" && <RaceWindow dare onBuy={buyFor} onClose={close} />}
      {open?.w === "jobs" && <JobsWindow bay={open.bay} onClose={close} />}
      {open?.w === "car" && <CarWindow car={open.car} onInsure={() => setOpen({ w: "insure", car: open.car })} onRent={() => setOpen({ w: "market", car: open.car, rent: true })} onClose={close} onPaint={() => setOpen({ w: "paint", car: open.car })} onLivery={() => setOpen({ w: "livery", car: open.car })} onPlate={() => setOpen({ w: "plate", car: open.car })} onWash={() => setOpen({ w: "wash", car: open.car })} onAudio={() => setOpen({ w: "audio", car: open.car })} onInterior={() => setOpen({ w: "interior", car: open.car })} onLamps={() => setOpen({ w: "volt", car: open.car })} onDeliver={() => setOpen({ w: "delivery", car: open.car })} onTour={() => setOpen({ w: "tour", car: open.car })} onPart={(kind) => setOpen({ w: "part", kind, car: open.car })} onEngine={() => setOpen({ w: "engine", car: open.car })} onRace={() => setOpen({ w: "race", car: open.car })} onLook={() => setOpen({ w: "mine", car: open.car })} onCare={() => setOpen({ w: "care", car: open.car })} onMarket={() => setOpen({ w: "market", car: open.car })} />}
      {open?.w === "mine" && <MyCars car={open.car} onWork={(pick) => setOpen({ w: "works", pick })} onClose={close} onOpen={(car) => setOpen({ w: "car", car })} onLivery={(car) => setOpen({ w: "livery", car, from: "mine" })} onPlate={(car) => setOpen({ w: "plate", car, from: "mine" })} />}
      {open?.w === "livery" && <LiveryWindow car={open.car} own={open.from === "mine"} onClose={() => back({ w: open.from ?? "car", car: open.car })} />}
      {open?.w === "plate" && <PlateWindow car={open.car} onClose={() => back({ w: open.from ?? "car", car: open.car })} />}
      {open?.w === "wash" && <WashWindow key={open.car} car={open.car} onClose={() => back(null)} onNext={(car) => setOpen({ w: "wash", car })} />}
      {open?.w === "delivery" && <DeliveryWindow car={open.car} onClose={() => setOpen({ w: "car", car: open.car })} onGone={close} onCar={(car) => setOpen({ w: "delivery", car })} />}
      {open?.w === "tour" && <TourWindow car={open.car} onClose={() => setOpen({ w: "car", car: open.car })} onGone={close} onCar={(car) => setOpen({ w: "tour", car })} />}
      {open?.w === "part" && <PartWindow key={open.kind} kind={open.kind} car={open.car} onClose={() => back({ w: "car", car: open.car })} />}
      {open?.w === "engine" && <EngineWindow car={open.car} onDyno={() => setOpen({ w: "dynotab", car: open.car, n: 0 })} onClose={() => setOpen({ w: "car", car: open.car })} />}
      {open?.w === "paint" && <PaintWindow car={open.car} onClose={() => back(null)} />}
      {open?.w === "story" && <RaceWindow story onBuy={buyFor} onClose={close} />}
      {open?.w === "race" && <RaceWindow onBuy={buyFor} car={open.car} pal={open.pal} onDare={() => setOpen({ w: "dare" })} onClose={close} />}
      {open?.w === "shop" && <CarShop tab={open.tab} onClose={close} onCar={(car) => setOpen({ w: "car", car })} onMarket={() => setOpen({ w: "market" })} onMap={(show) => setOpen({ w: "town", show })} />}
      {open?.w === "market" && <MarketWindow car={open.car} rent={open.rent} onClose={close} />}
      {open?.w === "missions" && <MissionsWindow onClose={close} />}
      {open?.w === "daily" && <LoginWindow onClose={close} onCar={(car) => setOpen({ w: "car", car })} />}
      {open?.w === "avatar" && <AvatarWindow onClose={close} />}
      {open?.w === "profile" && <ProfilePage start={open.tab} onStats={() => setOpen({ w: "stats" })} onClose={close} onSettings={() => setOpen({ w: "settings", back: true })} onAvatar={() => setOpen({ w: "avatar", back: true })} onPhoto={() => setOpen({ w: "photo", back: true })} onShare={() => setOpen({ w: "friends", back: true })} />}
      {open?.w === "photo" && <PhotoWindow onClose={close} />}
      {open?.w === "till" && <TillWindow onClose={close} />}
      {open?.w === "gems" && <GemsWindow onClose={close} />}
      {open?.w === "land" && <LandWindow onClose={close} />}
      {open?.w === "trail" && <TrailWindow onClose={close} onBoss={(boss) => setOpen({ w: "boss", boss })} />}
      {open?.w === "boss" && <RaceWindow onBuy={buyFor} boss={open.boss} onBack={() => setOpen({ w: "trail" })} onClose={close} />}
      {open?.w === "quiz" && <QuizWindow onClose={() => setOpen({ w: "quiztab" })} onAgain={() => setOpen({ w: "quiztab" })} />}
      {open?.w === "fireworks" && <FireworksWindow key={open.n} onClose={() => setOpen({ w: "season" })} onAgain={() => setOpen({ w: "fireworks", n: open.n + 1 })} />}
      {open?.w === "bench" && <BenchWindow key={open.n} kind={open.kind} onClose={() => setOpen({ w: "benchtab" })} onAgain={() => setOpen({ ...open, n: open.n + 1 })} />}
      {open?.w === "dyno" && <DynoWindow key={open.n} car={open.car} onClose={() => setOpen({ ...open, w: "dynotab" })} onAgain={() => setOpen({ ...open, n: open.n + 1 })} onEngine={() => setOpen({ w: "engine", car: open.car })} />}
      {open?.w === "tires" && <TireWindow key={open.n} cls={open.cls} car={open.car} onClose={() => setOpen({ w: "tirestab", car: open.car })} onAgain={() => setOpen({ ...open, n: open.n + 1 })} />}
      {(open?.w === "events" || open?.w === "arisan" || open?.w === "touring" || open?.w === "season" || open?.w === "expo" || open?.w === "tirestab" || open?.w === "quiztab" || open?.w === "benchtab" || open?.w === "dynotab") && <EventsWindow onDyno={(car) => setOpen({ w: "dyno", car, n: 0 })} onEngine={(car) => setOpen({ w: "engine", car })} onShow={() => setOpen({ w: "fireworks", n: 0 })} onBench={(kind) => setOpen({ w: "bench", kind, n: 0 })} tab={open.w === "events" ? undefined : open.w === "benchtab" ? "bench" : open.w === "dynotab" ? "dyno" : open.w === "tirestab" ? "tires" : open.w === "quiztab" ? "quiz" : open.w} onQuiz={() => setOpen({ w: "quiz" })} car={open.w === "tirestab" || open.w === "dynotab" ? open.car : undefined} onTires={(cls, car) => setOpen({ w: "tires", cls, car, n: 0 })} onClose={close} onCar={(car) => setOpen({ w: "car", car })} />}
      {open?.w === "care" && <CareWindow car={open.car} onClose={close} />}
      {open?.w === "climate" && <ClimateWindow onClose={close} onLook={(id) => { setPeek(id); close(); }} />}
      {open?.w === "loft" && <LoftWindow onClose={close} onBuilt={() => { setUp(true); close(); }} />}
      {open?.w === "loftroom" && <RoomWindow loft onClose={close} />}
      {open?.w === "spot" && <SpotWindow key={open.spot} spot={open.spot} onClose={close} onCar={(car) => setOpen({ w: "car", car })} onShop={() => setOpen({ w: "shop" })} />}
      {open?.w === "levels" && <LevelWindow onClose={close} />}
      {open?.w === "chest" && <ChestWindow onClose={close} />}
      {open?.w === "box" && <MysteryWindow onClose={close} />}
      {open?.w === "gacha" && <GachaWindow onClose={close} onLook={(car) => setOpen({ w: "mine", car })} />}
      {open?.w === "gallery" && <GalleryWindow onFormula={(model) => setOpen({ w: "f1", tab: "cars", model })} onArena={(model) => setOpen({ w: "nascar", tab: "cars", model })} onClose={close} onBrand={(brand) => setOpen({ w: "ev", brand })} onBusiness={toBusiness} onLand={() => setOpen({ w: "shop", tab: "land" })} onMine={(car) => setOpen({ w: "mine", car })} onShop={() => setOpen({ w: "shop" })} onGacha={() => setOpen({ w: "gacha" })} onDealer={() => { close(); setUp(false); setVisiting(DEALER); }} />}
      {open?.w === "tow" && <TowWindow onClose={close} />}
      {open?.w === "truck" && <TruckWindow onClose={close} />}
      {open?.w === "angkot" && <AngkotWindow onClose={close} />}
      {open?.w === "audio" && <AudioWindow car={open.car} onClose={close} />}
      {open?.w === "ac" && <AcWindow onClose={close} />}
      {open?.w === "repair" && <RepairWindow onClose={close} />}
      {open?.w === "volt" && <VoltWindow car={open.car} onClose={close} />}
      {open?.w === "interior" && <InteriorWindow car={open.car} onClose={close} />}
      {open?.w === "money" && <MoneyWindow tab={open.tab} onTab={(tab) => setOpen({ w: "money", tab })} onClose={close} />}
      {open?.w === "carwash" && <CarWashWindow onClose={close} />}
      {open?.w === "bus" && <BusWindow onClose={close} />}
      {open?.w === "f1" && <F1Window tab={open.tab} model={open.model} onClose={close} />}
      {open?.w === "nascar" && <NascarWindow tab={open.tab} model={open.model} onClose={close} />}
      {open?.w === "ev" && <EvDealer brand={open.brand} onBrand={(brand) => setOpen({ w: "ev", brand })} onClose={close} />}
      {open?.w === "works" && <WorksWindow start={open.pick} onClose={close} onBusiness={toBusiness} onLand={() => setOpen({ w: "shop", tab: "land" })} />}
      {open?.w === "insure" && <InsureWindow car={open.car} onClose={close} />}
      {open?.w === "aid" && <AmbulanceWindow onClose={close} />}
      {open?.w === "travel" && <TravelWindow onClose={close} />}
      {open?.w === "taxi" && <TaxiWindow onClose={close} />}
      {open?.w === "school" && <SchoolWindow onClose={close} />}
      {open?.w === "cinema" && <CinemaWindow onClose={close} />}
      {open?.w === "biz" && <BizWindow onClose={close} onGuest={() => setOpen({ w: "celeb" })} />}
      {open?.w === "stickers" && <StickerWindow tab={open.tab} onClose={close} onGo={(id) => { setOpen(null); setUp(false); setShopping(true); setVisiting(id); }} />}
      {open?.w === "dream" && <DreamWindow onClose={close} />}
      {open?.w === "celeb" && <CelebWindow car={open.car} onClose={close} onTown={() => setOpen({ w: "biz" })} onFix={(fix, car, slot) => { if (fix === "car") return setOpen({ w: "shop" }); setHelping(car); setOpen(fix === "part" ? { w: "part", kind: slot === "rim" ? "rims" : slot!, car } : { w: fix, car }); }} />}
      {open?.w === "bag" && <BagWindow onClose={close} />}
      {open?.w === "passport" && <PassportWindow onClose={close} onGo={leave} />}
      {open?.w === "town" && <CityMap show={open.show} onTruck={() => setOpen({ w: "truck" })} onAngkot={() => setOpen({ w: "angkot" })} onBus={() => setOpen({ w: "bus" })} onWash={() => setOpen({ w: "carwash" })} onAudio={() => setOpen({ w: "audio" })} onInterior={() => setOpen({ w: "interior" })} onAc={() => setOpen({ w: "ac" })} onVolt={() => setOpen({ w: "volt" })} onRepair={() => setOpen({ w: "repair" })} onInsure={() => setOpen({ w: "insure" })} onAid={() => setOpen({ w: "aid" })} onTravel={() => setOpen({ w: "travel" })} onTaxi={() => setOpen({ w: "taxi" })} onSchool={() => setOpen({ w: "school" })} onTow={() => setOpen({ w: "tow" })} onGifts={() => setOpen({ w: "gifts" })} onCinema={() => setOpen({ w: "cinema" })} onStickers={() => setOpen({ w: "stickers" })} onDream={() => setOpen({ w: "dream" })} onBiz={() => setOpen({ w: "biz" })} onPassport={() => setOpen({ w: "passport" })} onClose={close} onVisit={(id) => { close(); setUp(false); setVisiting(id); }} onFriends={() => setOpen({ w: "friends" })} />}
      {open?.w === "stats" && <StatsWindow onClose={() => setOpen({ w: "profile", tab: "stats" })} />}
      {open?.w === "gifts" && <GiftWindow who={open.who} onClose={close} />}
      {open?.w === "friends" && <FriendsWindow onClose={close} onVisit={(id) => { setOpen(null); setUp(false); setVisiting(id); }} />}
      {open?.w === "settings" && <SettingsWindow onClose={close} onMusic={() => setOpen({ w: "music" })} />}
      {open?.w === "music" && <MusicWindow onClose={() => setOpen({ w: "settings" })} />}
    </main>
  );
}

function MenuButton({ icon, label, lit, badge, badgeText, onClick }: { icon: ReactNode; label: string; lit?: boolean; badge?: number; badgeText?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={clsx("group relative flex flex-col items-center justify-end pb-1.5 text-xs font-bold -outline-offset-4 sm:text-sm short:h-11 short:pb-0.5 short:text-xs", grouped ? "h-15 sm:h-19" : "h-19")}>
      <span className={clsx("absolute -top-4 grid size-12 sm:size-15 place-items-center short:-top-5 short:size-11 short:[&_svg]:scale-85 rounded-pill border-3 border-surface shadow-[0_4px_0_rgb(8_38_74/.5)] transition group-hover:-translate-y-1 group-active:translate-y-0.5", lit ? "anim-bob bg-linear-to-b from-cta-top to-cta" : "bg-linear-to-b from-sky to-accent")}>{icon}</span>
      <span className="lettering">{label}</span>
      {!!badge && <span className={clsx("absolute -top-5 left-1/2 short:-top-6 short:ml-3 grid h-6 min-w-6 place-items-center rounded-pill border-2 border-surface bg-danger px-1 text-sm text-on-danger", grouped ? "ml-1 sm:ml-4" : "ml-4")}><span aria-hidden>{badge}</span><span className="sr-only">{badgeText}</span></span>}
    </button>
  );
}

/** The level star and the bar to the next one. */
function LevelBar({ level, value, max, popped, onPress }: { level: number; value: number; max?: number; popped: boolean; onPress?: () => void }) {
  const { lang, t } = useLang(), Shell = onPress ? "button" : "div", have = max ? Math.min(max, value) : value;
  return (
    <Shell {...(onPress && { type: "button", onClick: onPress })} className={clsx(onPress && "pointer-events-auto hover:brightness-110", "gloss-blue on-hud relative flex h-11 short:h-9 items-center rounded-pill border-2 border-surface pr-3 pl-12 short:pr-2 short:pl-10 text-on-hud shadow-pop")}>
      <div className={clsx("absolute -top-1.5 -left-1 grid size-13 short:size-11 place-items-center", popped && "anim-pop")}>
        <svg aria-hidden viewBox="0 0 48 48" className="absolute inset-0"><path d="m24 2 6.6 13.6 15 2.1-10.9 10.5 2.6 14.8L24 36 10.7 43l2.6-14.8L2.400 17.7l15-2.1Z" className="fill-coins stroke-cta-edge" strokeWidth="2.5" strokeLinejoin="round" /></svg>
        <p className={clsx("wide relative pt-1 text-on-cta", level > 99 ? "text-sm" : "text-base")}><span className="sr-only">Level </span>{level}</p>
      </div>
      <div className="relative h-5 w-18 grow overflow-hidden rounded-pill border border-hud bg-hud sm:w-28 short:w-18">
        <div aria-hidden className="absolute inset-y-0 left-0 bg-tile-valid" style={{ width: `${max ? Math.min(100, (value / max) * 100) : 100}%` }} />
        <p className={clsx("relative text-center leading-[18px] font-bold whitespace-nowrap", max && max > 999 ? "text-xs tracking-tight sm:text-sm sm:tracking-normal short:text-xs short:tracking-tight" : "text-sm")}><span className="sr-only">XP: </span>{max ? <>{formatAmount(have, lang)}<span aria-hidden>/</span><span className="sr-only"> {t("dari", "of")} </span>{formatAmount(max, lang)}</> : t("Penuh", "Full")}</p>
      </div>
    </Shell>
  );
}

/** S10. Moves are a draft until Save. Buying and selling happen at once. */
function EditGarage({ onDone }: { onDone: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), now = useNow(1000), toast = useToast();
  const [moved, setMoved] = useState<Record<string, Place | null>>({}), [selected, setSelected] = useState<string | null>(null), [adding, setAdding] = useState<null | string>(null), [selling, setSelling] = useState(false), [room, setRoom] = useState(false);
  const detail = useItemDetail();
  const withDraft = (s: State): State => ({ ...s, cars: s.cars.map((c) => (c.id in moved ? { ...c, place: moved[c.id] } : c)), items: s.items.map((i) => (i.id in moved ? { ...i, place: moved[i.id] } : i)), nascar: { ...s.nascar, cars: s.nascar.cars.map((c) => (c.id in moved ? { ...c, place: moved[c.id] } : c)) }, f1: { ...s.f1, cars: s.f1.cars.map((c) => (c.id in moved ? { ...c, place: moved[c.id] } : c)) } });
  const draft = withDraft(state), bad = conflicts(draft), changed = Object.keys(moved).length > 0;
  const car = draft.cars.find((c) => c.id === selected), it = draft.items.find((i) => i.id === selected), /* A racing car is part of the career, so it is never sold. */ stock = draft.nascar.cars.find((c) => c.id === selected) ?? draft.f1.cars.find((c) => c.id === selected), thing = car ?? it ?? stock, name = stock ? racerName(stock.model) : car ? cat.carModel(car.model).name : it ? t(...cat.item(it.item).name) : "", busy = state.runs.some((r) => r.bay === selected) || state.trips.some((x) => x.car === selected);
  const select = (id: string | null) => { setSelected(id); setSelling(false); };
  const move = (id: string, p: Place | null) => setMoved((m) => ({ ...m, [id]: p }));
  const turn = (id: string) => { const x = [...draft.cars, ...draft.items, ...draft.nascar.cars, ...draft.f1.cars].find((y) => y.id === id); if (x?.place) move(id, { ...x.place, turn: ((x.place.turn + 90) % 360) as Place["turn"] }); };
  const putBack = (id: string, size: { w: number; d: number }) => { const p = freeSpot(draft, size); if (!p) return toast({ tone: "error", title: t("Garasi penuh", "The garage is full"), detail: t("Pindahkan sesuatu atau beli lahan di sebelahnya.", "Move something or buy the land next door.") }); move(id, p); select(id); setAdding(null); };
  const save = async () => { if (!changed || (await act("saveLayout", { places: moved }, "save"))) { if (changed) toast({ tone: "reward", title: t("Tata letak tersimpan", "Layout saved") }); onDone(); } };
  const buy = async (m: cat.Item, gems?: boolean) => {
    const id = uid(); if (!(await act("buyItem", { id, item: m.id, ...(gems && { gems }) }, gems ? `${m.id}-gems` : m.id))) return;
    const spot = freeSpot(draft, m); move(id, spot); select(spot ? id : null); setAdding(null);
    toast(spot ? { tone: "reward", title: t(`${t(...m.name)} dibeli`, `${m.name[1]} bought`), detail: t("Geser ke tempat yang kamu mau, lalu simpan.", "Drag it where you want it, then save.") } : { tone: "error", title: t("Dibeli, tapi garasi penuh", "Bought, but the garage is full"), detail: t("Barangnya ada di gudang.", "You will find it in storage.") });
  };
  const stored = [...draft.cars.filter((c) => !c.place).map((c) => ({ id: c.id, name: cat.carModel(c.model).name, size: cat.CAR_SIZE, image: <CarStage model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} /> })), ...[...draft.nascar.cars, ...draft.f1.cars].filter((c) => !c.place).map((c) => ({ id: c.id, name: racerName(c.model), size: cat.CAR_SIZE, image: <CarStage model={c.model} paint={paintFor(c.model)} /> })), ...draft.items.filter((i) => !i.place).map((i) => ({ id: i.id, name: t(...cat.item(i.item).name), size: cat.item(i.item), image: <ItemPicture item={i.item} /> }))];
  const stateOf = (price: number, level: number, id: string): ShopState => (state.level < level ? { status: "locked", level } : pending === id ? { status: "buying" } : state.coins < price ? { status: "short", missing: price - state.coins } : { status: "available" });
  const grid = "grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3 short:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] short:gap-2";
  return (
    <main className="relative h-dvh overflow-hidden">
      <Scene state={draft} now={now} onBay={() => {}} onCar={() => {}} edit={{ selected, bad, onSelect: select, onMove: move, onTurn: turn }} />
      <header className="on-hud gloss-blue top-bar">
        <h1 className="wide lettering grow truncate text-lg max-sm:text-base">{t("Tata garasi", "Edit garage")}</h1>
        <Button size="sm" variant="secondary" onClick={() => setRoom(true)}><PaintRoller aria-hidden className="size-4 max-sm:hidden" />{t("Ruangan", "Room")}</Button>
        <HudCounter kind="coins" value={state.coins} />
      </header>
      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 short:gap-1">
        <section aria-label={t("Barang terpilih", "Selected item")} className="mx-3 rounded-lg border-4 border-accent bg-surface p-3 shadow-pop short:border-3 short:px-3 short:py-1">
          {thing ? selling ? (
            <div className="flex flex-wrap items-center gap-2"><p className="flex items-center gap-1 font-semibold">{t(`Jual ${name} seharga`, `Sell ${name} for`)} <Price amount={car ? sellsFor(car) : salePrice(cat.item(it!.item).price)} currency="coins" />?</p>
              <Button size="sm" variant="secondary" onClick={() => setSelling(false)}>{t("Batal", "Cancel")}</Button>
              <Button size="sm" variant="danger" loading={pending === "sell"} onClick={async () => { if (await (car ? act("sellCar", { car: car.id }, "sell") : act("sellItem", { item: it!.id }, "sell"))) { setMoved(({ [thing.id]: _, ...m }) => m); select(null); } }}>{t("Jual", "Sell")}</Button></div>
          ) : (
            <div className="flex flex-wrap items-center gap-2"><p className="mr-2 font-semibold">{name}</p>
              <Button size="sm" variant="secondary" onClick={() => turn(thing.id)}><RotateCw aria-hidden className="size-4" />{t("Putar", "Rotate")}</Button>
              <Button size="sm" variant="secondary" disabled={busy} onClick={() => { move(thing.id, null); select(null); }}><Warehouse aria-hidden className="size-4" />{t("Gudang", "Store")}</Button>
              {!stock && <Button size="sm" variant="ghost" disabled={busy || (!!car && state.cars.length === 1)} onClick={() => setSelling(true)}><Tag aria-hidden className="size-4" />{t("Jual", "Sell")}</Button>}</div>
          ) : <p className="text-sm">{t("Geser barang untuk memindahkannya.", "Drag things to move them.")}<span className="max-md:hidden short:hidden"> {t("Di keyboard, pakai Tab, panah, dan R untuk memutar.", "On a keyboard use Tab, the arrow keys, and R to rotate.")}</span></p>}
          <p role="status" className={clsx("text-sm font-semibold text-danger", bad.size > 0 && "mt-2")}>{bad.size > 0 && t("Barang yang merah bertumpuk atau keluar garis.", "Red things overlap or stick out of the lot.")}</p>
        </section>
        <div className="on-hud gloss-blue flex w-full items-center justify-center gap-3 border-t-4 border-surface px-3 pt-2 pb-[calc(0.75rem+var(--sb))] short:border-t-3 short:pt-1 short:pb-[max(0.375rem,var(--sb))]">
          <Button variant="secondary" onClick={() => setAdding("buy")}><Plus aria-hidden className="size-5" />{t("Tambah", "Add")}</Button>
          <Button variant="secondary" onClick={onDone}>{t("Batal", "Cancel")}</Button>
          <Button confirm disabled={bad.size > 0} loading={pending === "save"} onClick={save}>{t("Simpan", "Save")}</Button>
        </div>
      </div>
      {room && <RoomWindow onClose={() => setRoom(false)} />}
      {adding && <GameWindow open onOpenChange={(o) => !o && setAdding(null)} title={t("Tambah ke garasi", "Add to garage")} defaultTab={adding} tabs={[
        { value: "buy", label: t("Beli", "Buy"), content: <div className={grid}>{cat.items.filter((m) => !m.gift && !m.gems).map((m) => <ShopCard key={m.id} name={t(...m.name)} detail={detail(m)} image={<ItemPicture item={m.id} />} price={m.price} currency="coins" state={stateOf(m.price, m.level, m.id)} onBuy={() => buy(m)} also={m.either ? { price: m.either, currency: "credits", state: state.level < m.level ? { status: "locked", level: m.level } : pending === `${m.id}-gems` ? { status: "buying" } : state.credits < m.either ? { status: "short", missing: m.either - state.credits } : { status: "available" }, onBuy: () => buy(m, true) } : undefined} />)}</div> },
        { value: "stored", label: t(`Gudang (${stored.length})`, `Storage (${stored.length})`), content: stored.length ? <ul className={grid}>{stored.map((x) => <li key={x.id} className="overflow-hidden rounded-md border-2 border-line pb-3 text-center shadow-card">{x.image}<p className="my-2 font-bold">{x.name}</p><Button size="sm" variant="secondary" aria-label={t(`Taruh ${x.name}`, `Place ${x.name}`)} onClick={() => putBack(x.id, x.size)}>{t("Taruh", "Place")}</Button></li>)}</ul>
          : <EmptyState icon={PackageOpen} title={t("Gudang kosong", "Storage is empty")}>{t("Barang dan mobil yang tidak dipajang ada di sini.", "Items and cars that are not on show end up here.")}</EmptyState> },
        { value: "lot", label: t("Lahan", "Land"), content: <LandOffer onBought={() => setAdding(null)} /> },
      ]} />}
    </main>
  );
}
