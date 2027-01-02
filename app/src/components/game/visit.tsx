"use client";
import clsx from "clsx";
import { ArrowRight, Check, Heart, House, Lock, Map as MapPin, UserPlus } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { CoffeeIcon, DealerIcon, GavelIcon, JunkIcon, PaletteIcon, BagIcon, GiftIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { HudCounter } from "@/components/ui/hud-counter";
import { useToast } from "@/components/ui/toast";
import { brand } from "@/game/sponsor";
import * as cat from "@/game/catalog";
import { carPower, dayOf, type OwnedCar } from "@/game/engine";
import { AUCTION, HALL, hallCalls, hallNow, hallRoom } from "@/game/auction";
import { DEALER, dealerNow, showroom } from "@/game/dealer";
import { CHORES, choresOn, garageOf, HEARTS, heartsFor, helpedAt, needHelp, neighbor, neighbors, openTo, type Chore, type Neighbor } from "@/game/hood";
import { useLang, type Text } from "@/game/i18n";
import { CAFE, CAFE_NAME, cafeCalls, cafeRoom, entryAt, dayNumber, guestsAt, KOPDAR, meetOn, member, MINE, standsAt } from "@/game/kopdar";
import { livery } from "@/game/livery";
import { readPlate } from "@/game/plates";
import { HEAPS, JUNK, YARD, yardCalls, yardNow, yardRoom, type Dug } from "@/game/junkyard";
import { useGame, useNow } from "@/game/store";
import { palGarage, type Pal } from "@/game/share";
import { BidWindow, HallPanel, LotWindow, OWN, OwnSaleWindow } from "./auction-hall";
import { cityStamp } from "@/game/passport";
import { BizWindow } from "./biz-window";
import { DreamWindow } from "./dream-window";
import { GiftWindow } from "./gift-window";
import { bowsFor, dayAt, GIFT, givenOn, partyOn, pointsOf } from "@/game/gifts";
import { StickerWindow } from "./sticker-window";
import { doorOf, hasShop } from "@/game/stickers";
import { dreamsOf, DREAM, nextDream } from "@/game/dream";
import { CinemaWindow } from "./cinema-window";
import { TowWindow } from "./tow-window";
import { TaxiWindow } from "./taxi-window";
import { AmbulanceWindow } from "./ambulance-window";
import { TruckWindow } from "./truck-window";
import { AngkotWindow } from "./angkot-window";
import { AudioWindow } from "./audio-window";
import { InteriorWindow } from "./interior-window";
import { AcWindow } from "./ac-window";
import { VoltWindow } from "./volt-window";
import { RepairWindow } from "./repair-window";
import { CarWashWindow } from "./carwash-window";
import { BusWindow } from "./bus-window";
import { InsureWindow } from "./insure-window";
import { TravelWindow } from "./travel-window";
import { SchoolWindow } from "./school-window";
import { CityMap } from "./city-map";
import { DealerCar, DealerPanel } from "./dealer";
import type { Room } from "./dealer-hub";
import { FriendsWindow, holds, sentOn } from "./friends-window";
import { FoundWindow, RackWindow, useDig, WreckWindow, YardPanel } from "./junkyard";
import { SecretCars, SecretPanel, SecretTalk } from "./secret";
import { contactOf, isSecret, secret, secretGarage, secretHere } from "@/game/secret";
import { CafePanel, CircleWindow, MeetWindow, TalkWindow } from "./kopdar";
import { RoundTool, Scene } from "./scene";

/** S33. A look around somebody else's garage: a computer neighbor with three small jobs a day, a friend who sent a file, the showroom of the Ferrari dealer, the junkyard, the auction hall, or the coffee shop. */
export function VisitGarage({ start, shopping, onHome, onRace }: { /** Goes home and races this car of a friend. */ onRace: (pal: string, car?: number) => void; /** Walks straight into the souvenir shop. */ shopping?: boolean; /** Where to go first. */ start?: string; onHome: () => void }) {
  const { state, act, gain } = useGame(), { t } = useLang(), now = useNow(1000), toast = useToast(), day = dayOf(now), waiting = needHelp(state, day), first = (waiting[0] ?? openTo(state)[0]).id;
  const [wish, setAt] = useState(start ?? first), [last, setLast] = useState<string>(), [room, setRoom] = useState<Room>("cars"), [seen, setSeen] = useState<OwnedCar | null>(null), [friends, setFriends] = useState(false), [map, setMap] = useState(false), [shops, setShops] = useState(false), [cinema, setCinema] = useState(false), [towing, setTowing] = useState(false), [aid, setAid] = useState(false), [truck, setTruck] = useState(false), [angkot, setAngkot] = useState(false), [bus, setBus] = useState(false), [washing, setWashing] = useState(false), [audio, setAudio] = useState(false), [cabin, setCabin] = useState(false), [insure, setInsure] = useState(false), [cold, setCold] = useState(false), [volt, setVolt] = useState(false), [fixing, setFixing] = useState(false), [learning, setLearning] = useState(false), [taxi, setTaxi] = useState(false), [travel, setTravel] = useState(false), [dreaming, setDreaming] = useState(""), [giving, setGiving] = useState(""), [selling, setSelling] = useState<"shop" | "all" | null>(shopping ? "shop" : null), [model, setModel] = useState<string | null>(null);
  // Another week, other cars. A card that is open for one that left closes by itself.
  const { week, ends } = dealerNow(now), sale = useMemo(() => { const x = dealerNow(ends - 1); return { ...x, room: showroom(x.offers) }; }, [ends]), offer = sale.offers.find((o) => o.model === model);
  const yard = yardNow(state, now), [found, setFound] = useState<Dug | null>(null), [rack, setRack] = useState(false), [wreck, setWreck] = useState<string | null>(null), [heap, setHeap] = useState<string>(), dig = useDig(setFound), wrecks = JSON.stringify(yard.wrecks);
  const scrap = useMemo(() => ({ ...yardRoom({ junk: state.junk }, JSON.parse(wrecks)), name: t("RONGSOKAN", "JUNKYARD") }), [state.junk, wrecks, t]);
  const hall = hallNow(state, now), [bidOn, setBidOn] = useState<string | null>(null), /** The sale whose car was taken stays open for its last page. */ [seat, setSeat] = useState<string | null>(null), stage = useMemo(() => ({ ...hallRoom({ auction: state.auction }, hall.session), name: t("LELANG", "AUCTION") }), [state.auction, hall.session, t]), lot = hall.lots.find((l) => l.id === bidOn), bidding = bidOn !== null && bidOn !== OWN && (state.auction.live?.id === bidOn || seat === bidOn);
  const today = dayNumber(now), meet = useMemo(() => meetOn(today), [today]), entry = entryAt(state, meet), shop = useMemo(() => cafeRoom(meet, entry?.car), [meet, entry?.car]), [join, setJoin] = useState(false), [talk, setTalk] = useState<string | null>(null), [circle, setCircle] = useState(false), chatter = meet ? guestsAt(meet).find((g) => g.m.id === talk) : undefined, rare = secretHere(state, "cafe", now), [greet, setGreet] = useState(false), [cars, setCars] = useState<number | null>(null);
  // A friend can be removed while you are there. Then you stand at the first neighbor.
  const at = wish === DEALER || (wish === YARD && state.level >= JUNK.level) || (wish === HALL && state.level >= AUCTION.level) || (wish === CAFE && state.level >= KOPDAR.level) || (isSecret(wish) && !!contactOf(state, wish)) || [...state.pals, ...neighbors].some((x) => x.id === wish) ? wish : first, dealer = at === DEALER, junk = at === YARD, sales = at === HALL, cafe = at === CAFE, pal = state.pals.find((p) => p.id === at), hidden = isSecret(at), host = pal || dealer || junk || sales || cafe || hidden ? null : neighbor(at), chores = host ? choresOn(host, day) : [], helped = helpedAt(state, at, day), garage = dealer ? sale.room : junk ? scrap : sales ? stage : cafe ? shop : hidden ? secretGarage(at) : pal ? palGarage(pal) : garageOf(host!);
  // Somebody from the meet races you once you have talked.
  const racer = seen && (host ? at : cafe && state.kopdar.friends[seen.id] ? seen.id : null);
  const go = (id: string) => { setAt(id); setLast(undefined); setHeap(undefined); setFound(null); setWreck(null); setRack(false); setBidOn(null); setTalk(null); setJoin(false); setGreet(false); setCars(null); setCircle(false); };
  // The passport remembers where you have been. A place it already knows writes nothing.
  const stampAt = cityStamp(at), known = !stampAt || state.passport.been.includes(stampAt);
  useEffect(() => { if (!known) void act("visit", { place: at }, `visit-${at}`); }, [known, at, act]);
  const help = async (chore: string) => {
    const out = await act("help", { neighbor: at, chore }, `help-${chore}`); if (!out) return; setLast(chore);
    if (out.heart) { const got = HEARTS[out.heart - 1]; toast({ tone: "reward", title: t(`${out.heart} hati dari ${garage.name}`, `${out.heart} ${out.heart > 1 ? "hearts" : "heart"} from ${garage.name}`), detail: t(`Hadiah persahabatan ${got.coins} koin${got.credits ? ` dan ${got.credits} gems` : ""}.`, `A gift of ${got.coins} coins${got.credits ? ` and ${got.credits} gem` : ""}.`) }); }
  };
  // The row is wider than a phone, so it follows whoever you visit.
  const row = useRef<HTMLDivElement>(null); useEffect(() => { row.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" }); }, [at]);
  const wide = "w-[calc(100vw/6.5)]", cell = clsx("flex shrink-0 flex-col items-center gap-0.5 text-sm font-bold -outline-offset-2 md:w-22", wide), face = "size-11 short:size-9 rounded-pill border-3 bg-sky", label = "lettering max-w-full truncate px-0.5";
  return (
    <main data-visit className="relative h-dvh overflow-hidden">
      <Scene key={dealer ? `${at}${week}` : sales ? `${at}${hall.session}` : cafe ? `${at}${meet?.n}` : at} state={{ ...state, ...garage, runs: [], trips: [] }} now={now} onBay={() => {}} onCar={(id) => (dealer ? (setRoom("cars"), setModel(id)) : junk ? setWreck(id) : sales ? setBidOn(id === state.auction.mine?.car.id ? OWN : id) : hidden ? setCars(garage.cars.findIndex((c) => c.id === id)) : setSeen(garage.cars.find((c) => c.id === id)!))} tools={hasShop(at) && <RoundTool label={t("Toko oleh-oleh", "Souvenir shop")} onPress={() => setSelling("shop")}><BagIcon className="size-8" /></RoundTool>} visit={{ door: pal ? pal.door : host ? doorOf(host.id) : undefined, guest: state.avatar, last, chores: chores.filter((c) => !helped.includes(c.id) || c.id === last).map((c) => ({ ...c, done: helped.includes(c.id) })), tip: host?.tip ?? 0, onChore: help, ...(cafe && meet && { people: [...guestsAt(meet).map(({ m }, i) => { const done = !!entry?.talked.includes(m.id); return { id: m.id, look: m.look, at: standsAt(i), label: done ? t(`${m.name}, sudah mengobrol`, `${m.name}, you already talked`) : t(`${m.name}, ajak mengobrol`, `${m.name}, have a talk`), open: !!entry && !done, done }; }), ...(rare ? [{ id: rare.who.id, look: rare.who.look, at: { x: 4.6, y: 12.6 }, rare: rare.who.color, label: t(`${rare.who.name}, tamu langka`, `${rare.who.name}, a rare guest`), open: !contactOf(state, rare.who.id), done: !!contactOf(state, rare.who.id) }] : [])], onPerson: (id: string) => (isSecret(id) ? setGreet(true) : entry ? setTalk(id) : setJoin(true)) }), ...(junk && { dig: { on: HEAPS.map(([, x, y]) => scrap.items.find((i) => i.place!.x === x && i.place!.y === y)!.id), label: dig.left.free ? t("Cari di tumpukan ini, gratis", "Search this heap, free") : t(`Cari di tumpukan ini, ${JUNK.coins} koin`, `Search this heap, ${JUNK.coins} coins`), off: dig.over || dig.short, last: heap, onDig: (id: string) => { setHeap(id); dig.dig(); } } }) }} />
      <header className="on-hud gloss-blue top-bar">
        <Button size="sm" variant="secondary" onClick={onHome}><House aria-hidden className="size-4" />{t("Pulang", "Go home")}</Button>
        <h1 className="wide lettering grow truncate text-lg">{dealer ? t("Dealer Ferrari", "Ferrari dealer") : junk ? t("Rongsokan", "Junkyard") : sales ? t("Balai Lelang", "Auction hall") : cafe ? CAFE_NAME : t(`Garasi ${garage.name}`, `${garage.name}'s garage`)}</h1>
        <HudCounter key={gain?.coins ? gain.key : 0} kind="coins" value={state.coins} gain={gain?.coins} />
      </header>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center short:items-start">
        {dealer ? <DealerPanel week={sale} now={now} className={clsx(panel, "short:w-88!")} onCar={(m) => { setRoom("cars"); setModel(m); }} onRoom={(r) => { setRoom(r); setModel(sale.offers[0].model); }} /> : junk ? <YardPanel yard={yard} now={now} dig={dig} className={clsx(panel, "short:w-88!")} onCar={setWreck} onRack={() => setRack(true)} /> : sales ? <HallPanel hall={hall} now={now} className={clsx(panel, "short:w-88!")} onPick={setBidOn} /> : cafe ? <CafePanel meet={meet} now={now} className={clsx(panel, "short:w-88!")} onJoin={() => setJoin(true)} onTalk={setTalk} onCircle={() => setCircle(true)} onVisit={go} /> : hidden ? <SecretPanel key={at} id={at} className={panel} onShow={() => setCars(0)} onRace={() => onRace(at, 0)} /> : host ? <HostPanel onGift={() => setGiving(at)} onDream={() => setDreaming(at)} host={host} chores={chores} helped={helped} now={now} next={waiting.find((n) => n.id !== at)?.id} onNext={go} /> : <PalPanel pal={pal!} />}
        <nav aria-label={t("Tetangga", "Neighbors")} className="on-hud gloss-blue pointer-events-auto w-full overflow-x-auto border-t-4 border-surface pt-1.5 pb-[calc(6px+var(--sb))] short:border-t-3 short:pt-1 short:pr-[var(--sr)] short:pb-[max(2px,var(--sb))] short:pl-[var(--sl)] text-on-hud [scrollbar-width:none]"><div ref={row} className="mx-auto flex w-max">
          <button type="button" onClick={() => setMap(true)} className={cell}><span className={clsx(face, "grid place-items-center border-surface bg-linear-to-b from-sky to-accent text-on-accent")}><MapPin aria-hidden className="size-6" strokeWidth={2.5} /></span><span className={label}>{t("Peta", "Map")}</span></button>
          <button type="button" aria-current={dealer ? "page" : undefined} aria-label={t("Dealer Ferrari", "Ferrari dealer")} onClick={() => go(DEALER)} className={cell}><span className={clsx(face, "grid place-items-center", dealer ? "border-coins" : "border-surface")}><DealerIcon className="size-8 short:size-6" /></span><span className={label}>Ferrari</span></button>
          <button type="button" disabled={state.level < JUNK.level} aria-current={junk ? "page" : undefined} aria-label={state.level < JUNK.level ? t(`Tempat rongsokan, terbuka di level ${JUNK.level}`, `Junkyard, opens at level ${JUNK.level}`) : yardCalls(state, now) ? t("Tempat rongsokan, ada pencarian gratis", "Junkyard, free searches waiting") : t("Tempat rongsokan", "Junkyard")} onClick={() => go(YARD)} className={cell}>
            <span className="relative"><span className={clsx(face, "grid place-items-center", junk ? "border-coins" : "border-surface", state.level < JUNK.level && "opacity-45 grayscale")}><JunkIcon className="size-8 short:size-6" /></span>{yardCalls(state, now) && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>
            <span className={clsx(label, "tracking-tight", state.level < JUNK.level && "inline-flex items-center gap-0.5")}>{state.level < JUNK.level ? <><Lock aria-hidden className="size-3.5" strokeWidth={3} />Lv {JUNK.level}</> : t("Rongsok", "Scrap")}</span></button>
          <button type="button" disabled={state.level < AUCTION.level} aria-current={sales ? "page" : undefined} aria-label={state.level < AUCTION.level ? t(`Balai lelang, terbuka di level ${AUCTION.level}`, `Auction hall, opens at level ${AUCTION.level}`) : hallCalls(state, now) ? t("Balai lelang, hasilnya sudah ada", "Auction hall, a result is waiting") : t("Balai lelang", "Auction hall")} onClick={() => go(HALL)} className={cell}>
            <span className="relative"><span className={clsx(face, "grid place-items-center", sales ? "border-coins" : "border-surface", state.level < AUCTION.level && "opacity-45 grayscale")}><GavelIcon className="size-8 short:size-6" /></span>{hallCalls(state, now) && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>
            <span className={clsx(label, state.level < AUCTION.level && "inline-flex items-center gap-0.5")}>{state.level < AUCTION.level ? <><Lock aria-hidden className="size-3.5" strokeWidth={3} />Lv {AUCTION.level}</> : t("Lelang", "Auction")}</span></button>
          {(() => { const low = state.level < KOPDAR.level, calls = cafeCalls(state, now); return (
            <button type="button" disabled={low} aria-current={cafe ? "page" : undefined} aria-label={low ? t(`Kedai kopi, terbuka di level ${KOPDAR.level}`, `Coffee shop, opens at level ${KOPDAR.level}`) : calls ? t("Kedai kopi, hari ini ada kopdar", "Coffee shop, there is a meet today") : t("Kedai kopi", "Coffee shop")} onClick={() => go(CAFE)} className={cell}>
              <span className="relative"><span className={clsx(face, "grid place-items-center", cafe ? "border-coins" : "border-surface", low && "opacity-45 grayscale")}><CoffeeIcon className="size-8 short:size-6" /></span>{calls && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>
              <span className={clsx(label, low && "inline-flex items-center gap-0.5")}>{low ? <><Lock aria-hidden className="size-3.5" strokeWidth={3} />Lv {KOPDAR.level}</> : t("Kedai", "Coffee")}</span></button>); })()}
          <button type="button" onClick={() => setFriends(true)} className={cell}><span className={clsx(face, "grid place-items-center border-surface bg-linear-to-b from-cta-top to-cta text-on-cta")}><UserPlus aria-hidden className="size-6" strokeWidth={2.75} /></span><span className={label}>{t("Teman", "Friends")}</span></button>
          {state.phone.list.filter((c) => isSecret(c.id)).map(({ id }) => <button key={id} type="button" aria-current={id === at ? "page" : undefined} aria-label={t(`${secret(id).name}, teman Secret`, `${secret(id).name}, Secret friend`)} onClick={() => go(id)} className={cell}><Avatar look={secret(id).look} crop="face" className={clsx(face, "border-coins")} /><span className={label}>{secret(id).name.split(" ")[0]}</span></button>)}
          {state.pals.map((p) => <button key={p.id} type="button" aria-current={p.id === at ? "page" : undefined} aria-label={t(`${p.name}, teman`, `${p.name}, friend`)} onClick={() => go(p.id)} className={cell}><Avatar look={p.avatar} crop="face" className={clsx(face, p.id === at ? "border-coins" : "border-surface")} /><span className={label}>{p.name}</span></button>)}
          {neighbors.map((n) => { const locked = state.level < n.level, wants = waiting.includes(n); return (
            <button key={n.id} type="button" disabled={locked} aria-current={n.id === at ? "page" : undefined} aria-label={locked ? t(`${n.name}, terbuka di level ${n.level}`, `${n.name}, opens at level ${n.level}`) : wants ? t(`${n.name}, butuh bantuan`, `${n.name}, needs a hand`) : n.name} onClick={() => go(n.id)} className={cell}>
              <span className="relative"><Avatar look={n.look} crop="face" className={clsx(face, n.id === at ? "border-coins" : "border-surface", locked && "opacity-45 grayscale")} />
                {wants && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>
              <span className={clsx(label, locked && "inline-flex items-center gap-0.5")}>{locked ? <><Lock aria-hidden className="size-3.5" strokeWidth={3} />Lv {n.level}</> : n.name}</span></button>); })}</div></nav>
      </div>
      {seen && <CarCard car={seen} owner={cafe ? (seen.id === MINE ? state.name : member(seen.id).name) : garage.name} onRace={racer ? () => onRace(racer, host ? garage.cars.findIndex((c) => c.id === seen.id) : 0) : undefined} onClose={() => setSeen(null)} />}
      {offer && <DealerCar week={sale} offer={offer} room={room} onRoom={setRoom} onPick={setModel} onClose={() => setModel(null)} />}
      {sales && bidOn === OWN && <OwnSaleWindow onClose={() => setBidOn(null)} />}
      {sales && bidding && <BidWindow onClose={() => { setSeat(null); setBidOn(null); }} onHome={onHome} onSeat={() => setSeat(bidOn)} />}
      {sales && lot && !bidding && <LotWindow lot={lot} over={lot.over} onClose={() => setBidOn(null)} />}
      {junk && wreck && <WreckWindow key={wreck} yard={yard} id={wreck} onPick={setWreck} onClose={() => setWreck(null)} onHome={onHome} />}
      {junk && found && !rack && <FoundWindow dug={found} d={dig} onRack={() => setRack(true)} onClose={() => setFound(null)} />}
      {junk && rack && <RackWindow onClose={() => { setRack(false); setFound(null); }} />}
      {cafe && join && <MeetWindow onClose={() => setJoin(false)} onArrive={() => setJoin(false)} />}
      {cafe && entry && chatter && <TalkWindow key={chatter.m.id} guest={chatter} next={guestsAt(meet!).find((g) => g !== chatter && g.m.id !== chatter.m.id && !entry.talked.includes(g.m.id))?.m.id} onNext={setTalk} onClose={() => setTalk(null)} />}
      {cafe && greet && rare && <SecretTalk x={rare.who} spot="cafe" onVisit={go} onClose={() => setGreet(false)} />}
      {hidden && cars !== null && <SecretCars id={at} start={cars} onRace={(n) => onRace(at, n)} onClose={() => setCars(null)} />}
      {circle && <CircleWindow state={state} onVisit={go} onClose={() => setCircle(false)} />}
      {shops && <BizWindow onClose={() => setShops(false)} />}
      {giving && <GiftWindow who={giving} onClose={() => setGiving("")} />}
      {dreaming && <DreamWindow who={dreaming} onClose={() => setDreaming("")} />}
      {selling && <StickerWindow key={`${selling}${at}`} shop={selling === "shop" && hasShop(at) ? at : undefined} here={at} onGo={(id) => { go(id); setSelling("shop"); }} onClose={() => setSelling(null)} />}
      {towing && <TowWindow onClose={() => setTowing(false)} />}
      {insure && <InsureWindow onClose={() => setInsure(false)} />}
      {truck && <TruckWindow onClose={() => setTruck(false)} />}
      {angkot && <AngkotWindow onClose={() => setAngkot(false)} />}
      {audio && <AudioWindow onClose={() => setAudio(false)} />}
      {cold && <AcWindow onClose={() => setCold(false)} />}
      {fixing && <RepairWindow onClose={() => setFixing(false)} />}
      {volt && <VoltWindow onClose={() => setVolt(false)} />}
      {cabin && <InteriorWindow onClose={() => setCabin(false)} />}
      {washing && <CarWashWindow onClose={() => setWashing(false)} />}
      {bus && <BusWindow onClose={() => setBus(false)} />}
      {aid && <AmbulanceWindow onClose={() => setAid(false)} />}
      {travel && <TravelWindow onClose={() => setTravel(false)} />}
      {taxi && <TaxiWindow onClose={() => setTaxi(false)} />}
      {learning && <SchoolWindow onClose={() => setLearning(false)} />}
      {cinema && <CinemaWindow onClose={() => setCinema(false)} />}
      {map && <CityMap onTruck={() => { setMap(false); setTruck(true); }} onAngkot={() => { setMap(false); setAngkot(true); }} onBus={() => { setMap(false); setBus(true); }} onWash={() => { setMap(false); setWashing(true); }} onAudio={() => { setMap(false); setAudio(true); }} onInterior={() => { setMap(false); setCabin(true); }} onAc={() => { setMap(false); setCold(true); }} onVolt={() => { setMap(false); setVolt(true); }} onRepair={() => { setMap(false); setFixing(true); }} onInsure={() => { setMap(false); setInsure(true); }} onAid={() => { setMap(false); setAid(true); }} onTravel={() => { setMap(false); setTravel(true); }} onTaxi={() => { setMap(false); setTaxi(true); }} onSchool={() => { setMap(false); setLearning(true); }} onTow={() => { setMap(false); setTowing(true); }} onGifts={() => { setMap(false); setGiving(host ? at : "any"); }} onCinema={() => { setMap(false); setCinema(true); }} onStickers={() => { setMap(false); setSelling("all"); }} onDream={() => { setMap(false); setDreaming(at); }} onBiz={() => { setMap(false); setShops(true); }} here={at} onClose={() => setMap(false)} onVisit={(id) => { go(id); setMap(false); }} onFriends={() => { setMap(false); setFriends(true); }} />}
      {friends && <FriendsWindow onClose={() => setFriends(false)} onVisit={(id) => { go(id); setFriends(false); }} />}
    </main>
  );
}
const panel = "pointer-events-auto mx-2 mb-2 w-[calc(100%-16px)] max-w-150 rounded-lg border-4 border-accent bg-surface p-2.5 shadow-pop short:ml-[max(0.5rem,var(--sl))] short:w-80 short:max-h-[calc(100dvh-7.75rem)] short:overflow-y-auto short:border-3 short:p-2";

function HostPanel({ host, chores, helped, now, next, onNext, onDream, onGift }: { onGift: () => void; onDream: () => void; host: Neighbor; chores: Chore[]; helped: string[]; now: number; next?: string; onNext: (id: string) => void }) {
  const { state } = useGame(), { lang, t } = useLang(), today = dayAt(now), given = givenOn(state, today).includes(host.id), done = helped.length >= CHORES, days = state.hood.friends[host.id] ?? 0, hearts = heartsFor(days), gift = HEARTS[hearts], left = formatTime(Math.ceil(((Math.floor(now / 86_400_000) + 1) * 86_400_000 - now) / 60000) * 60, lang);
  return (
        <section aria-label={host.name} className={panel}>
          <div className="flex items-center gap-3 short:gap-2">
            <Avatar look={host.look} crop="face" className="size-14 short:size-10 shrink-0 rounded-pill bg-sky" />
            <div className="min-w-0 grow"><p className="flex flex-wrap items-center gap-x-2"><b>{host.name}</b><span role="img" aria-label={t(`${hearts} dari ${HEARTS.length} hati`, `${hearts} of ${HEARTS.length} hearts`)} className="flex">{HEARTS.map((h, i) => <Heart key={h.days} aria-hidden className={clsx("size-5", i < hearts ? "fill-danger text-danger" : "text-line-input")} strokeWidth={2.5} />)}</span></p>
              <p role="status" className="text-sm leading-5 short:text-xs short:leading-3.75">{t(...(done ? host.thanks : host.hello))}</p></div>
            {state.level >= GIFT.level && <Button size="sm" variant="secondary" className="relative size-11 short:size-9 shrink-0 px-0!" aria-label={given ? t(`Kado untuk ${host.name}, sudah dikirim hari ini`, `Gifts for ${host.name}, sent today`) : t(`Kado untuk ${host.name}, ${bowsFor(pointsOf(state, host.id))} pita`, `Gifts for ${host.name}, ${bowsFor(pointsOf(state, host.id))} bows`)} onClick={onGift}><GiftIcon className="size-7" />{given ? <span aria-hidden className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-pill bg-success text-on-success"><Check className="size-3" strokeWidth={4} /></span> : partyOn(state, today) === host.id && <span aria-hidden className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</Button>}
            {state.level >= DREAM.level && <Button size="sm" variant="secondary" className="relative size-11 short:size-9 shrink-0 px-0!" aria-label={t(`Mobil impian ${host.name}, ${dreamsOf(host.id).filter((d) => state.dream.wall[d.id]).length} dari 4 jadi`, `Dream cars of ${host.name}, ${dreamsOf(host.id).filter((d) => state.dream.wall[d.id]).length} of 4 done`)} onClick={onDream}><PaletteIcon className="size-7" />{nextDream(state, host.id) && <span aria-hidden className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</Button>}
            {done && next && <Button size="sm" className="short:size-9 short:px-0!" onClick={() => onNext(next)}><span className="short:sr-only">{t("Lanjut", "Next")}</span><ArrowRight aria-hidden className="size-4" strokeWidth={3} /></Button>}
          </div>
          <ul aria-label={t("Bantuan hari ini", "Chores for today")} className="mt-2 grid grid-cols-3 gap-1.5">{chores.map((c) => { const ok = helped.includes(c.id); return (
            <li key={c.id} className={clsx("flex flex-col items-center justify-center rounded-md px-1 py-1 text-center text-sm leading-4 font-semibold", ok ? "bg-success-soft text-success" : "bg-accent-soft")}>{t(...c.name)}
              {ok ? <span className="flex h-6 items-center gap-1"><Check aria-hidden className="size-4" strokeWidth={3} />{t("Beres", "Done")}</span> : <Price amount={host.tip} currency="coins" className="h-6 text-sm" />}</li>); })}</ul>
          <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-1.5 text-center text-sm text-muted short:mt-1 short:text-xs">{done && <span>{t(`Bantuan baru dalam ${left}.`, `New chores in ${left}.`)}</span>}
            {gift ? <><span>{t(`Bantu ${gift.days - days} hari lagi untuk hati berikutnya:`, `Help ${gift.days - days} more ${gift.days - days > 1 ? "days" : "day"} for the next heart:`)}</span><Price amount={gift.coins} currency="coins" className="text-sm" />{gift.credits && <Price amount={gift.credits} currency="credits" className="text-sm" />}</> : <span>{t("Kalian sahabat sejati.", "You are the best of friends.")}</span>}</p>
        </section>
  );
}
function PalPanel({ pal }: { pal: Pal }) {
  const { lang, t } = useLang();
  return (
    <section aria-label={pal.name} className={panel}><div className="flex items-center gap-3"><Avatar look={pal.avatar} crop="face" className="size-14 shrink-0 rounded-pill bg-sky" />
      <div className="min-w-0 grow"><p className="font-bold break-all">{pal.name}</p><p className="text-sm">Level {pal.level}, {t(...holds(pal))}</p><p className="text-sm text-muted">{t(`Keadaan garasinya pada ${sentOn(pal, lang)}. Klik mobilnya untuk melihat partnya.`, `The garage as it was on ${sentOn(pal, lang)}. Click a car to see its parts.`)}</p></div></div></section>
  );
}

/** What a neighbor has done to a car, so you can do the same. */
function CarCard({ car, owner, onRace, onClose }: { /** Only for the cars of a friend. */ onRace?: () => void; car: OwnedCar; owner: string; onClose: () => void }) {
  const { t } = useLang(), m = cat.carModel(car.model), on: { id: string; name: Text; level: number; price: number; credits?: number; kind: string }[] = [...(car.rim ? [{ ...cat.rim(car.rim), kind: t("Pelek", "Rims") }] : []), ...Object.entries(car.fit ?? {}).map(([slot, p]) => { if (slot === "sponsor") { const b = brand(p); return { id: `sponsor-${b.id}`, name: [b.name, b.name] as const, level: b.level, price: 0, kind: "Sponsor" }; } if (slot !== "livery" && slot !== "plate") return { ...cat.part(p), kind: t("Part", "Part") }; const x = slot === "plate" ? readPlate(p).style : livery(p); return { ...x, id: `${slot}-${x.id}`, price: x.credits ?? x.coins ?? 0, kind: slot === "plate" ? t("Pelat nomor", "Number plate") : "Livery" }; })];
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={t(`Mobil ${owner}`, `${owner}'s car`)} footer={onRace && <Button onClick={onRace}>{t("Balapan lawan mobil ini", "Race this car")}</Button>}>
      <CarStage tall model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} label={m.name} className="rounded-md" carClass="max-w-72" />
      <h3 className="wide mt-3 text-lg">{m.name}</h3><p className="text-sm text-muted">{m.year}, {t(`tenaga ${carPower(car)} HP`, `${carPower(car)} HP`)}</p>
      {on.length > 0 && <ul className="mt-2 divide-y divide-line">{on.map((x) => <li key={x.id} className="flex items-center justify-between gap-3 py-1.5"><span><b>{t(...x.name)}</b> <span className="text-sm text-muted">{x.kind}, level {x.level}</span></span>{x.price > 0 && <Price amount={x.price} currency={x.credits ? "credits" : "coins"} className="text-sm" />}</li>)}</ul>}
      <p className="mt-2 text-sm text-muted">{!on.length ? t("Mobil ini masih standar.", "This car is still stock.") : t("Suka gayanya? Semua ini bisa dipasang di mobilmu juga.", "Like the look? All of this fits your own cars too.")}</p>
    </GameWindow>
  );
}
