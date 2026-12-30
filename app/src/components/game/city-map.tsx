"use client";
import clsx from "clsx";
import { Hammer, Home, Lock, UserPlus } from "lucide-react";
import { memo, useEffect, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { CarSprite } from "@/components/ui/car-sprite";
import { formatDays, formatTime } from "@/components/ui/format";
import { Button } from "@/components/ui/button";
import { NeighborIcon, BizIcon, CinemaIcon, CoffeeIcon, DealerIcon, GavelIcon, GiftIcon, JunkIcon, PaletteIcon, PassportIcon, StickerIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { BIZ } from "@/game/biz";
import { CINEMA, cinemaCalls } from "@/game/cinema";
import { SCHOOL, schoolCalls } from "@/game/school";
import { TAXI } from "@/game/taxi";
import { aidCalls } from "@/game/ambulance";
import { truckCalls } from "@/game/trucks";
import { angkotCalls } from "@/game/angkot";
import { busCalls } from "@/game/bus";
import { washCalls } from "@/game/carwash";
import { fairAt, fairCalls } from "@/game/fair";
import { companies, INSURE, insureCalls } from "@/game/insure";
import { TRAVEL, travelCalls } from "@/game/travel";
import { TOW, towCalls } from "@/game/tow";
import { FairIcon, SpkluIcon, InsureIcon, TruckIcon, AngkotIcon, BusIcon, SpongeIcon, AmbulanceIcon, TravelIcon, TaxiIcon, SchoolIcon, TowIcon } from "@/components/ui/game-icons";
import { townWaits } from "@/game/celeb";
import { AUCTION, HALL, hallCalls, hallNow } from "@/game/auction";
import { DEALER, dealerNow } from "@/game/dealer";
import { DREAM, dreamCalls } from "@/game/dream";
import { dayOf } from "@/game/engine";
import { needHelp, neighbors } from "@/game/hood";
import { dayAt, GIFT, giftCalls } from "@/game/gifts";
import { useLang } from "@/game/i18n";
import { plotOf, standing, type LandId, type Plot } from "@/game/land";
import { OnSpot, pinAt } from "./plot-art";
import { SiteWindow, stepOf } from "./plot-window";
import { places, stamped } from "@/game/passport";
import { CAFE, CAFE_NAME, cafeCalls, KOPDAR } from "@/game/kopdar";
import { JUNK, YARD, yardCalls } from "@/game/junkyard";
import { iso, SPRITE } from "@/game/iso";
import { monthReport } from "@/game/hrd";
import { useGame, useNow } from "@/game/store";
import { DragMap } from "@/components/ui/drag-map";
import { brands, evToday } from "@/game/ev";
import { EvDealer } from "./ev-dealer";
import { FairWindow } from "./fair-window";
import { SpkluWindow } from "./spklu-window";
import { isElectric } from "@/game/charge";
import { carStop } from "@/game/engine";
import { Flag, Zap } from "lucide-react";
import { F1DriverWindow, F1Window, MyF1Window } from "./f1-window";
import { paintFor } from "./nascar-hall";
import { f1CarOf, f1Drivers, f1Gallery } from "@/game/f1";
import { DriverWindow, NascarWindow } from "./nascar-window";
import { NumberChip } from "./nascar-race";
import { carOf, drivers } from "@/game/nascar";
import { FlagIcon, TrophyIcon } from "@/components/ui/game-icons";
import { arena, blockOf, driverBlocks, evBlocks, F1_BAYS, f1Arena, lots, myF1Block, teamBlocks, PICTURE, VIEW } from "../../../scripts/city/plan.js";

/** The middle of the building on a block, in tiles, and how high its pin floats. The blocks themselves are in scripts/city/plan.js. */
const over = (id: string, z: number): [x: number, y: number, z: number] => [blockOf[id].x - 0.5, blockOf[id].y - 0.5, z];
const at: Record<string, [x: number, y: number, z: number]> = { wayan: over("wayan", 3.4), mei: over("mei", 3), tigor: over("tigor", 2.6), rina: over("rina", 2.4), home: over("home", 2.9), sari: over("sari", 2.4), bagas: over("bagas", 2.4), friends: over("friends", 3.5), [DEALER]: over("dealer", 2.5), [YARD]: over("yard", 1.8), [HALL]: over("hall", 3.7), [CAFE]: over("cafe", 3), biz: over("biz", 2.8), cinema: over("cinema", 2.6), school: over("school", 2.5), insure: over("insure", 4.4), spklu: over("spklu", 2), fair: over("fair", 2.8) };
const evAt = brands.map((brand, i) => ({ brand, ...evBlocks[i] }));
/** Where the map opens for the EV District: between its first rows. */
const EV_LOOK: [number, number, number] = [evBlocks[11].x, evBlocks[11].y, 0];
const rivalAt = drivers.map((who, i) => ({ who, ...driverBlocks[i] })), ARENA: [number, number, number] = [arena.x, arena.y, 0];
const teamAt = f1Drivers.map((who, i) => ({ who, ...teamBlocks[i] })), FORMULA: [number, number, number] = [f1Arena.x, f1Arena.y, 0], MY_F1 = myF1Block!;
const part = (v: number) => `${v * 100}%`, art = (name: string) => `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}city/${name}.webp)`, fade = "linear-gradient(to right, transparent, #000 5%, #000 95%, transparent), linear-gradient(to bottom, transparent, #000 5%, #000 95%, transparent)";

/** The town is one photo of a model in 3D (`npm run city`), with a small one behind it until the large one is there. Your own businesses lie on top. */
const Ground = memo(function Ground({ own }: { /** Your businesses as id:spot:step, joined, so it is only made again when that changes. */ own: string }) {
  const mine = (own ? own.split(",") : []).map((x) => { const [id, spot, step] = x.split(":"); return { id: id as LandId, spot: +spot, step: +step }; }).sort((a, b) => lots[a.spot].row - lots[b.spot].row);
  return <div aria-hidden className="pointer-events-none absolute inset-0">
    <div data-testid="town-picture" className="absolute" style={{ left: part((PICTURE.x - VIEW.x) / VIEW.w), top: part((PICTURE.y - VIEW.y) / VIEW.h), width: part(PICTURE.w / VIEW.w), height: part(PICTURE.h / VIEW.h), backgroundImage: `${art("town")}, ${art("town-small")}`, backgroundSize: "100% 100%", maskImage: fade, maskComposite: "intersect" }} />
    {mine.map((m) => <OnSpot key={m.id} {...m} />)}
  </div>;
});

/** S54. The town from above: your own place, everybody you can visit, and the dealer. Every pin is a button; the drawing under it is only a picture. */
export function CityMap({ here, show, onClose, onVisit, onFriends, onPassport, onBiz, onDream, onStickers, onCinema, onTow, onSchool, onTaxi, onTravel, onAid, onTruck, onAngkot, onBus, onWash, onInsure, onGifts }: { onInsure: () => void; onTruck: () => void; onAngkot: () => void; onBus: () => void; onWash: () => void; onAid: () => void; onTravel: () => void; onTaxi: () => void; onSchool: () => void; onTow: () => void; onGifts: () => void; onCinema: () => void; onStickers: () => void; onDream: () => void; onBiz: () => void; /** Where you are now. */ here?: string; /** A business of yours to open the map at. */ show?: LandId | "ev" | "nascar" | "f1"; /** Only from your own garage. */ onPassport?: () => void; onClose: () => void; onVisit: (id: string) => void; onFriends: () => void }) {
  const [site, setSite] = useState<LandId | undefined>(), /* The second half of a double click on Finish now would land on the map behind it. */ [hold, setHold] = useState(false);
  useEffect(() => { if (!hold) return; const id = setTimeout(() => setHold(false), 1500); return () => clearTimeout(id); }, [hold]);
  const [ev, setEv] = useState<string | null>(null), [seen, setSeen] = useState<"" | "ev" | "nascar" | "f1">(show === "ev" || show === "nascar" || show === "f1" ? show : ""), [formula, setFormula] = useState<null | { tab?: "cars"; model?: string }>(null), [team, setTeam] = useState<string | null>(null), [race, setRace] = useState(false), [rival, setRival] = useState<string | null>(null), [plug, setPlug] = useState(false), [fair, setFair] = useState(false);
  const { state, act } = useGame(), { lang, t } = useLang(), now = useNow(1000), report = monthReport(state, now), dealer = dealerNow(now), wanted = needHelp(state, dayOf(now));
  const put = ([x, y, z]: [number, number, number]) => { const p = iso(x, y, z); return { left: `${((p.x - VIEW.x) / VIEW.w) * 100}%`, top: `${((p.y - VIEW.y) / VIEW.h) * 100}%` }; };
  const middle = ([x, y]: [number, number, number]) => { const p = iso(x, y, 0.5); return { x: (p.x - VIEW.x) / VIEW.w, y: (p.y - VIEW.y) / VIEW.h }; };
  const /* The whole map at once is small, so the pins shrink with it and leave out their names. */ pin = "origin-bottom in-data-[step=0]:scale-60 max-md:in-data-[step=0]:scale-45 absolute flex -translate-x-1/2 -translate-y-full flex-col items-center", ball = "relative grid size-11 place-items-center rounded-pill border-3 shadow-pop transition group-hover:-translate-y-1 md:size-14 short:size-10!";
  const tag = (text: ReactNode) => <span aria-hidden className="-mt-1 flex in-data-[step=0]:hidden items-center gap-0.5 rounded-pill border-2 border-surface bg-hud px-1.5 text-xs leading-4 font-bold whitespace-nowrap text-on-hud md:px-2 md:text-sm md:leading-5 short:text-xs! short:leading-4!">{text}</span>;
  const icons: Record<LandId, typeof BizIcon> = { taxi: TaxiIcon, travel: TravelIcon, tow: TowIcon, hospital: AmbulanceIcon, truck: TruckIcon, angkot: AngkotIcon, bus: BusIcon, wash: SpongeIcon };
  /** A building site has a pin too, with the time it still needs. */
  const works = (p: Plot, name: string) => { const Icon = icons[p.id], left = formatTime((p.ready - now) / 1000, lang); return (
    <button type="button" data-works={p.id} onClick={() => setSite(p.id)} style={put(pinAt(p))} className={clsx("group", pin)} aria-label={t(`${name}, sedang dibangun, selesai dalam ${left}`, `${name}, being built, done in ${left}`)}>
      <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-cta-top to-cta")}><Icon className="size-8 opacity-60 md:size-10 short:size-7!" /><span className="absolute -right-1.5 -bottom-1 grid size-6 place-items-center rounded-pill border-2 border-surface bg-hud text-on-hud"><Hammer className="size-3.5" strokeWidth={2.75} /></span></span>{tag(<span className="tabular-nums">{left}</span>)}</button>); };
  const open = site && plotOf(state, site), from = plotOf(state, site ?? (show === "ev" || show === "nascar" || show === "f1" ? undefined : show) ?? "taxi");
  if (open && now < open.ready) return <SiteWindow plot={open} onClose={() => setSite(undefined)} onRush={() => setHold(true)} />;
  if (formula) return <F1Window tab={formula.tab} model={formula.model} onClose={() => setFormula(null)} />;
  if (team === "me") return <MyF1Window onCar={(model) => { setTeam(null); setFormula({ tab: "cars", model }); }} onArena={() => { setTeam(null); setFormula({}); }} onClose={() => setTeam(null)} />;
  if (team) return <F1DriverWindow id={team} onPick={setTeam} onClose={() => setTeam(null)} />;
  if (race) return <NascarWindow onClose={() => setRace(false)} />;
  if (rival) return <DriverWindow id={rival} onPick={setRival} onClose={() => setRival(null)} />;
  if (fair) return <FairWindow onClose={() => setFair(false)} />;
  if (ev) return <EvDealer brand={ev} onBrand={setEv} onClose={() => setEv(null)} />;
  if (plug) return <SpkluWindow onClose={() => setPlug(false)} onDealers={() => setPlug(false)} />;
  const star = dealer.offers[dealer.offers.length - 1], car = iso(blockOf.dealer.x, blockOf.dealer.y + 1.55, 0.17), wide = (SPRITE.w / VIEW.w) * 62;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Peta kunjungan", "Places to visit")} size="xl">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 short:mb-1.5 short:justify-end"><p className="min-w-0 grow basis-60 short:hidden">{t("Mau ke mana hari ini? Geser petanya, lalu ketuk tempatnya.", "Where to today? Drag the map, then tap a place.")}</p><div className="flex flex-wrap gap-2">{(["ev", "nascar", "f1"] as const).map((to) => seen === to ? <Button key={to} size="sm" onClick={() => setSeen("")}><Home aria-hidden className="size-5" />{t("Ke kota", "To the town")}</Button> : <Button key={to} size="sm" onClick={() => setSeen(to)}>{to === "ev" ? <Zap aria-hidden className="size-5 fill-current" /> : <Flag aria-hidden className="size-5 fill-current" />}{to === "ev" ? t("Distrik EV", "EV District") : to === "f1" ? t("Arena F1", "F1 arena") : t("Arena NASCAR", "NASCAR arena")}</Button>)}<Button size="sm" variant="secondary" className="relative" disabled={state.level < GIFT.level} aria-label={state.level < GIFT.level ? t(`Kado, terbuka di level ${GIFT.level}`, `Gifts, open at level ${GIFT.level}`) : giftCalls(state, dayAt(now)) ? t("Kado, ada tetangga yang sedang bahagia", "Gifts, a neighbor is having a happy day") : t("Kado", "Gifts")} onClick={onGifts}><GiftIcon className="size-6" />{t("Kado", "Gifts")}{giftCalls(state, dayAt(now)) && <span aria-hidden className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</Button><Button size="sm" variant="secondary" onClick={onStickers}><StickerIcon className="size-6" />{t("Stiker", "Stickers")}</Button><Button size="sm" variant="secondary" className="relative" disabled={state.level < DREAM.level} aria-label={state.level < DREAM.level ? t(`Garasi impian, terbuka di level ${DREAM.level}`, `Dream garage, opens at level ${DREAM.level}`) : dreamCalls(state, dayOf(now)) ? t("Garasi impian, ada yang menunggu", "Dream garage, something is waiting") : t("Garasi impian", "Dream garage")} onClick={onDream}><PaletteIcon className="size-6" />{t("Garasi impian", "Dream garage")}{dreamCalls(state, dayOf(now)) && <span aria-hidden className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</Button>{onPassport && <Button size="sm" variant="secondary" onClick={onPassport}><PassportIcon className="size-6" />{t("Paspor", "Passport")} {stamped(state)}/{places.length}</Button>}</div></div>
      {seen === "ev" && state.hrd.seen < report.month && <p data-testid="hrd-news" role="status" className="mb-2 flex items-center gap-2 rounded-md border-2 border-coins bg-coins/20 px-2 py-1 text-sm leading-4.5"><NeighborIcon className="size-7 shrink-0" /><span className="min-w-0 grow"><b>{t(`Kabar HRD bulan ke-${report.month}:`, `Staff news, month ${report.month}:`)}</b> {t(`${report.out} karyawan dealer resign, ${report.open} pelamar menunggu nego gaji. Buka tab HRD di dealer mana pun.`, `${report.out} people left the dealers and ${report.open} applicants wait to talk about pay. Open the Staff tab at any dealer.`)}</span><Button size="sm" variant="secondary" onClick={() => act("hrdSeen", {}, "hrd-seen")}>{t("Oke", "OK")}</Button></p>}
      <div inert={hold}><DragMap ratio={VIEW.w / VIEW.h} home={middle(at[here && at[here] ? here : "home"])} key={seen || "town"} start={seen ? middle(seen === "ev" ? EV_LOOK : seen === "f1" ? FORMULA : ARENA) : (site || show) && from && middle(pinAt(from))} className="h-[min(50dvh,40rem)] md:h-[min(62dvh,40rem)] short:h-[calc(100dvh-7.5rem)]">
        <Ground own={state.land.map((p) => `${p.id}:${p.spot}:${stepOf(p, now)}`).join()} />
        <div aria-hidden className="pointer-events-none absolute" style={{ width: `${wide}%`, left: `${((car.x - VIEW.x) / VIEW.w) * 100}%`, top: `${((car.y - VIEW.y) / VIEW.h) * 100}%`, transform: `translate(-50%, -${SPRITE.ground * 100 / 0.875}%)` }}><CarSprite model={star.model} paint={star.paint} rim={star.rim} view="front" /></div>
        <p className={clsx(pin, "pointer-events-none")} style={put(at.home)}><span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent text-on-accent")}><Home className="size-6" strokeWidth={2.75} /></span>{tag(t("Garasimu", "You"))}<span className="sr-only">{t("Garasimu", "Your garage")}</span></p>
        {neighbors.map((n) => { const locked = state.level < n.level, wants = wanted.includes(n); return (
          <button key={n.id} type="button" disabled={locked} aria-current={n.id === here ? "location" : undefined} onClick={() => onVisit(n.id)} style={put(at[n.id])} className={clsx("group", pin)}
            aria-label={locked ? t(`${n.name}, terbuka di level ${n.level}`, `${n.name}, opens at level ${n.level}`) : wants ? t(`${n.name}, butuh bantuan`, `${n.name}, needs a hand`) : n.name}>
            <span aria-hidden className={clsx(ball, "bg-sky", n.id === here ? "border-coins" : "border-surface")}><Avatar look={n.look} crop="face" className={clsx("size-full rounded-pill", locked && "opacity-50 grayscale")} />{wants && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>
            {tag(locked ? <><Lock className="size-3" strokeWidth={3} />Lv {n.level}</> : n.name)}</button>); })}
        <button type="button" onClick={onFriends} style={put(at.friends)} className={clsx("group", pin)} aria-label={state.pals.length ? t(`Teman, ${state.pals.length} garasi`, `Friends, ${state.pals.length} ${state.pals.length > 1 ? "garages" : "garage"}`) : t("Teman", "Friends")}>
          <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-cta-top to-cta text-on-cta")}><UserPlus className="size-6" strokeWidth={2.75} /></span>{tag(t("Teman", "Friends"))}</button>
        {(() => { const low = state.level < JUNK.level, calls = yardCalls(state, now); return (
          <button type="button" disabled={low} aria-current={here === YARD ? "location" : undefined} onClick={() => onVisit(YARD)} style={put(at[YARD])} className={clsx("group", pin)} aria-label={low ? t(`Tempat rongsokan, terbuka di level ${JUNK.level}`, `Junkyard, opens at level ${JUNK.level}`) : calls ? t("Tempat rongsokan, ada pencarian gratis", "Junkyard, free searches waiting") : t("Tempat rongsokan", "Junkyard")}>
            <span aria-hidden className={clsx(ball, "bg-linear-to-b from-sky to-accent", here === YARD ? "border-coins" : "border-surface")}><JunkIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {JUNK.level}</> : t("Rongsokan", "Junkyard"))}</button>); })()}
        {(() => { const low = state.level < AUCTION.level, calls = hallCalls(state, now); return (
          <button type="button" disabled={low} aria-current={here === HALL ? "location" : undefined} onClick={() => onVisit(HALL)} style={put(at[HALL])} className={clsx("group", pin)} aria-label={low ? t(`Balai lelang, terbuka di level ${AUCTION.level}`, `Auction hall, opens at level ${AUCTION.level}`) : calls ? t("Balai lelang, hasilnya sudah ada", "Auction hall, a result is waiting") : t("Balai lelang", "Auction hall")}>
            <span aria-hidden className={clsx(ball, "bg-linear-to-b from-sky to-accent", here === HALL ? "border-coins" : "border-surface")}><GavelIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {AUCTION.level}</> : t("Balai Lelang", "Auction"))}</button>); })()}
        {(() => { const low = state.level < KOPDAR.level, calls = cafeCalls(state, now); return (
          <button type="button" disabled={low} aria-current={here === CAFE ? "location" : undefined} onClick={() => onVisit(CAFE)} style={put(at[CAFE])} className={clsx("group z-20", pin)} aria-label={low ? t(`Kedai kopi, terbuka di level ${KOPDAR.level}`, `Coffee shop, opens at level ${KOPDAR.level}`) : calls ? t("Kedai kopi, hari ini ada kopdar", "Coffee shop, there is a meet today") : t("Kedai kopi", "Coffee shop")}>
            <span aria-hidden className={clsx(ball, "bg-linear-to-b from-sky to-accent", here === CAFE ? "border-coins" : "border-surface")}><CoffeeIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {KOPDAR.level}</> : CAFE_NAME)}</button>); })()}
        {(() => { const low = state.level < CINEMA.level, calls = cinemaCalls(state, dayOf(now)); return (
          <button type="button" disabled={low} onClick={onCinema} style={put(at.cinema)} className={clsx("group", pin)} aria-label={low ? t(`Bioskop drive-in, terbuka di level ${CINEMA.level}`, `Drive-in cinema, opens at level ${CINEMA.level}`) : calls ? t("Bioskop drive-in, penonton sudah menunggu", "Drive-in cinema, the audience is waiting") : t("Bioskop drive-in", "Drive-in cinema")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><CinemaIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {CINEMA.level}</> : t("Bioskop", "Cinema"))}</button>); })()}
        {(() => { const plot = plotOf(state, "angkot"); if (!plot) return null; if (!standing(state, "angkot", now)) return works(plot, t("Garasi Angkot", "Angkot Garage")); const calls = angkotCalls(state, now); return (
          <button type="button" onClick={onAngkot} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={calls ? t("Garasi Angkot, ada yang menunggu", "Angkot Garage, something is waiting") : t("Garasi Angkot", "Angkot Garage")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><AngkotIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag("Angkot")}</button>); })()}
        {(() => { const plot = plotOf(state, "bus"); if (!plot) return null; if (!standing(state, "bus", now)) return works(plot, t("Terminal Bus", "Bus Terminal")); const calls = busCalls(state, now); return (
          <button type="button" onClick={onBus} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={calls ? t("Terminal Bus, ada yang menunggu", "Bus Terminal, something is waiting") : t("Terminal Bus", "Bus Terminal")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><BusIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag("Terminal")}</button>); })()}
        {(() => { const plot = plotOf(state, "wash"); if (!plot) return null; if (!standing(state, "wash", now)) return works(plot, t("Cuci mobil", "Car wash")); const calls = washCalls(state, now); return (
          <button type="button" onClick={onWash} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={calls ? t("Cuci mobil, ada yang menunggu", "Car wash, something is waiting") : t("Cuci mobil", "Car wash")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><SpongeIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(t("Cuci mobil", "Car wash"))}</button>); })()}
        {(() => { const plot = plotOf(state, "truck"); if (!plot) return null; if (!standing(state, "truck", now)) return works(plot, "Nadh Truck"); const calls = truckCalls(state, now); return (
          <button type="button" onClick={onTruck} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={calls ? t("Nadh Truck, ada yang menunggu", "Nadh Truck, something is waiting") : "Nadh Truck"}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><TruckIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag("Nadh Truck")}</button>); })()}
        {(() => { const plot = plotOf(state, "hospital"); if (!plot) return null; if (!standing(state, "hospital", now)) return works(plot, t("Rumah sakit", "Hospital")); const calls = aidCalls(state, now); return (
          <button type="button" onClick={onAid} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={calls ? t("Rumah sakit, ada yang menunggu", "Hospital, something is waiting") : t("Rumah sakit", "Hospital")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><AmbulanceIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(t("Rumah sakit", "Hospital"))}</button>); })()}
        {(() => { const plot = plotOf(state, "travel"); if (!plot) return null; if (!standing(state, "travel", now)) return works(plot, t("Kantor travel", "Travel office")); const calls = travelCalls(state, now); return (
          <button type="button" onClick={onTravel} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={calls ? t("Kantor travel, ada yang menunggu", "Travel office, something is waiting") : t("Kantor travel", "Travel office")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><TravelIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag("Travel")}</button>); })()}
        {(() => { const plot = plotOf(state, "taxi"); if (!plot) return null; if (!standing(state, "taxi", now)) return works(plot, t("Kantor taxi online", "Online taxi office")); const calls = !state.taxi.rides; return (
          <button type="button" onClick={onTaxi} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={t("Kantor taxi online", "Online taxi office")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><TaxiIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag("Taxi")}</button>); })()}
        {(() => { const low = state.level < SCHOOL.level, calls = schoolCalls(state); return (
          <button type="button" disabled={low} onClick={onSchool} style={put(at.school)} className={clsx("group", pin)} aria-label={low ? t(`Sekolah mengemudi, terbuka di level ${SCHOOL.level}`, `Driving school, opens at level ${SCHOOL.level}`) : calls ? t("Sekolah mengemudi, ada pelajaran baru", "Driving school, a new lesson waits") : t("Sekolah mengemudi", "Driving school")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><SchoolIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {SCHOOL.level}</> : t("Sekolah", "School"))}</button>); })()}
        {(() => { const plot = plotOf(state, "tow"); if (!plot) return null; if (!standing(state, "tow", now)) return works(plot, t("Garasi derek", "Tow truck yard")); const calls = towCalls(state, now); return (
          <button type="button" onClick={onTow} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={calls ? t("Mobil derek, ada mobil mogok", "Tow truck, a car broke down") : t("Mobil derek", "Tow truck")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><TowIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(t("Derek", "Tow truck"))}</button>); })()}
        {(() => { const low = state.level < INSURE.level, calls = insureCalls(state); return (
          <button type="button" disabled={low} onClick={onInsure} style={put(at.insure)} className={clsx("group", pin)} aria-label={low ? t(`Menara Asuransi, terbuka di level ${INSURE.level}`, `Insurance Tower, opens at level ${INSURE.level}`) : calls ? t("Menara Asuransi, ada klaim yang bisa diajukan", "Insurance Tower, a claim is waiting") : t("Menara Asuransi", "Insurance Tower")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><InsureIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {INSURE.level}</> : t("Asuransi", "Insurance"))}</button>); })()}
        {(() => { const low = state.level < BIZ.level, calls = townWaits(state, now); return (
          <button type="button" disabled={low} onClick={onBiz} style={put(at.biz)} className={clsx("group z-10", pin)} aria-label={low ? t(`Kota usaha, terbuka di level ${BIZ.level}`, `Business town, opens at level ${BIZ.level}`) : calls ? t("Kota usaha, ada yang menunggu", "Business town, something is waiting") : t("Kota usaha", "Business town")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><BizIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {BIZ.level}</> : t("Kota usaha", "Your shops"))}</button>); })()}
        <button type="button" aria-current={here === DEALER ? "location" : undefined} onClick={() => onVisit(DEALER)} style={put(at[DEALER])} className={clsx("group z-10", pin)} aria-label={t("Dealer Ferrari", "Ferrari dealer")}>
          <span aria-hidden className={clsx(ball, "bg-linear-to-b from-sky to-accent max-md:size-13! md:size-17! short:size-12!", here === DEALER ? "border-coins" : "border-surface")}><DealerIcon className="size-9 md:size-12 short:size-8!" /></span>{tag(t("Dealer Ferrari", "Ferrari dealer"))}</button>
        {(() => { const calls = state.cars.some((c) => isElectric(c) && carStop(state, c, now) === "fuel"); return (
          <button type="button" onClick={() => { setSeen("ev"); setPlug(true); }} style={put(at.spklu)} className={clsx("group z-20", pin)} aria-label={calls ? t("SPKLU, ada mobil listrik yang perlu dicas", "Charging station, an electric car needs charging") : t("SPKLU, cas mobil listrik", "Charging station for electric cars")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><SpkluIcon className="size-8 md:size-10 short:size-7!" />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(t("SPKLU", "Charging"))}</button>); })()}
        {(() => { const calls = fairCalls(state, now), on = fairAt(now).open; return (
          <button type="button" data-fair={on} onClick={() => { setSeen("ev"); setFair(true); }} style={put(at.fair)} className={clsx("group z-20", pin)} aria-label={on ? calls ? t("Pameran Mobil, sedang buka dan mencari kru", "Motor show, open now and looking for crew") : t("Pameran Mobil, sedang buka", "Motor show, open now") : t("Pameran Mobil, sedang tutup", "Motor show, closed now")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><FairIcon className="size-8 md:size-10 short:size-7!" />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(t("Pameran", "Motor show"))}</button>); })()}
        {evAt.map(({ brand: b, x, y }) => <button key={b.id} type="button" data-dealer={b.id} onClick={() => { setSeen("ev"); setEv(b.id); }} style={put([x + 2.75, y + 2.75, -0.1])} className="group absolute z-10 flex h-[max(1.9rem,5.2%)] -translate-x-1/2 -translate-y-full items-end justify-center in-data-[step=0]:scale-75 max-md:in-data-[step=0]:scale-45" aria-label={t(`Dealer ${b.name}, ${evToday(b.id, dayOf(now)).length} mobil listrik hari ini`, `${b.name} dealer, ${evToday(b.id, dayOf(now)).length} electric cars today`)}><span aria-hidden className="flex items-center gap-0.5 rounded-pill border-2 border-surface px-1.5 text-xs leading-4 font-bold whitespace-nowrap text-on-hud shadow-pop group-hover:brightness-125 bg-hud"><i className="size-2 rounded-pill" style={{ background: b.color }} />{b.name}</span></button>)}
        <button type="button" data-f1-arena onClick={() => { setSeen("f1"); setFormula({}); }} style={put([f1Arena.x, f1Arena.y, 2.6])} className={clsx("group z-20", pin)} aria-label={state.f1.open ? t("Arena F1, balapanmu belum selesai", "F1 arena, your race is not finished") : t("Arena F1", "F1 arena")}>
          <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent max-md:size-13! md:size-17! short:size-12!")}><FlagIcon className="size-9 md:size-12 short:size-8!" />{state.f1.open && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(t("Arena F1", "F1 arena"))}</button>
        {f1Gallery.filter((m) => state.f1.cars.some((c) => c.model === m)).map((m, i) => { const p = iso(MY_F1.x + F1_BAYS[i].x, MY_F1.y + F1_BAYS[i].y, 0.1); return <div key={m} aria-hidden data-on-map={m} className="pointer-events-none absolute" style={{ width: `${(SPRITE.w / VIEW.w) * 34}%`, left: `${((p.x - VIEW.x) / VIEW.w) * 100}%`, top: `${((p.y - VIEW.y) / VIEW.h) * 100}%`, transform: `translate(-50%, -${(SPRITE.ground * 100) / 0.875}%)` }}><CarSprite small model={m} paint={paintFor(m)} view="front" /></div>; })}
        <button type="button" data-my-f1 onClick={() => { setSeen("f1"); setTeam("me"); }} style={put([MY_F1.x, MY_F1.y - 1.75, 0.9])} className={clsx("group z-20", pin)} aria-label={t(`Garasi F1-mu, ${state.f1.cars.length} mobil`, `Your F1 garage, ${state.f1.cars.length} ${state.f1.cars.length === 1 ? "car" : "cars"}`)}>
          <span aria-hidden className={clsx(ball, "border-coins bg-linear-to-b from-sky to-accent")}><TrophyIcon className="size-8 md:size-10 short:size-7!" /></span>{tag(t("Garasi F1-mu", "Your F1 garage"))}</button>
        {teamAt.map(({ who, x, y }) => <button key={who.id} type="button" data-team={who.id} onClick={() => { setSeen("f1"); setTeam(who.id); }} style={put([x + 2.75, y + 2.75, -0.1])} className="group absolute z-10 flex h-[max(1.9rem,5.2%)] -translate-x-1/2 -translate-y-full items-end justify-center in-data-[step=0]:scale-75 max-md:in-data-[step=0]:scale-45" aria-label={t(`Garasi F1 ${who.name}`, `F1 garage of ${who.name}`)}><span aria-hidden className="flex items-center gap-1 rounded-pill border-2 border-surface bg-hud pr-1.5 pl-0.5 text-xs leading-4 font-bold whitespace-nowrap text-on-hud shadow-pop group-hover:brightness-125"><NumberChip model={f1CarOf(who.id)} className="h-4 w-6 text-[0.65rem]!" />{who.name.split(" ")[0]}</span></button>)}
        <button type="button" data-arena onClick={() => { setSeen("nascar"); setRace(true); }} style={put([arena.x, arena.y, 3.2])} className={clsx("group z-20", pin)} aria-label={state.nascar.open ? t("Arena NASCAR, balapanmu belum selesai", "NASCAR arena, your race is not finished") : t("Arena NASCAR", "NASCAR arena")}>
          <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent max-md:size-13! md:size-17! short:size-12!")}><TrophyIcon className="size-9 md:size-12 short:size-8!" />{state.nascar.open && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(t("Arena NASCAR", "NASCAR arena"))}</button>
        {rivalAt.map(({ who, x, y }) => <button key={who.id} type="button" data-driver={who.id} onClick={() => { setSeen("nascar"); setRival(who.id); }} style={put([x + 2.75, y + 2.75, -0.1])} className="group absolute z-10 flex h-[max(1.9rem,5.2%)] -translate-x-1/2 -translate-y-full items-end justify-center in-data-[step=0]:scale-75 max-md:in-data-[step=0]:scale-45" aria-label={t(`Garasi pembalap ${who.name}`, `Garage of the driver ${who.name}`)}><span aria-hidden className="flex items-center gap-1 rounded-pill border-2 border-surface bg-hud pr-1.5 pl-0.5 text-xs leading-4 font-bold whitespace-nowrap text-on-hud shadow-pop group-hover:brightness-125"><NumberChip model={carOf(who.id)} className="h-4 w-6 text-[0.65rem]!" />{who.name.split(" ")[0]}</span></button>)}
      </DragMap></div>
      <p className="mt-2 text-sm text-muted select-none">{t(`Dealer Ferrari memajang 5 mobil. Susunannya ganti dalam ${formatDays((dealer.ends - now) / 1000, lang)}.`, `The Ferrari dealer has 5 cars on show. The line-up changes in ${formatDays((dealer.ends - now) / 1000, lang)}.`)} {state.level >= AUCTION.level && t(`Balai lelang membawa 4 mobil baru dalam ${formatDays((hallNow(state, now).ends - now) / 1000, lang)}.`, `The auction hall gets 4 new cars in ${formatDays((hallNow(state, now).ends - now) / 1000, lang)}.`)}</p>
    </GameWindow>
  );
}
