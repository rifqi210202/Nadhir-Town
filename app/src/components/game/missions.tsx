"use client";
import clsx from "clsx";
import { CalendarCheck, Check, Lock } from "lucide-react";
import { BatteryIcon } from "@/components/ui/game-icons";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { formatTime } from "@/components/ui/format";
import { InsureIcon, TravelIcon, AmbulanceIcon, AngkotIcon, BusIcon, TruckIcon, TaxiIcon, SchoolIcon, BizIcon, RentIcon, TowIcon, BookIcon, CameraIcon, CarIcon, CinemaIcon, CoffeeIcon, CrateIcon, EngineIcon, FlagIcon, GalleryIcon, GavelIcon, GiftIcon, JunkIcon, ListIcon, MapIcon, NeighborIcon, PaintIcon, ParcelIcon, PlateIcon, SpongeIcon, AudioIcon, InteriorIcon, AcIcon, VoltIcon, RepairIcon, DealIcon, BillIcon, StarIcon, TireIcon, TrophyIcon, TurnIcon, WrenchIcon, StoryIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { Mechanic } from "@/components/ui/mechanic";
import { ProgressRow } from "@/components/ui/progress-row";
import * as cat from "@/game/catalog";
import { chainState, dailyMissions, type State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { questsWait, weekly } from "@/game/quest";
import { sideReady } from "@/game/sidejob";
import { SideJobs } from "./side-jobs";
import { useGame, useNow } from "@/game/store";

const reached = (s: State, m: cat.Mission) => !s.claimed.includes(m.id) && (s.counts[m.event] ?? 0) >= m.target;
/** Rewards that wait, per tab. */
function waiting(s: State, now: number) {
  const d = dailyMissions(s, now);
  return { today: [...d.list, ...d.goals].filter((x) => x.done && !x.claimed).length, week: questsWait(s, now), chains: cat.chains.filter((c) => chainState(s, c).ready).length, always: cat.missions.filter((m) => reached(s, m)).length };
}
export const claimable = (s: State, now: number) => Object.values(waiting(s, now)).reduce((a, b) => a + b, 0);

/** S15. Opens on the tab that has something to collect. */
export function MissionsWindow({ onClose }: { onClose: () => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), n = waiting(state, now);
  const [first] = useState(() => (["today", "week", "chains", "always"] as const).find((k) => n[k]) ?? "today"), label = (text: string, count: number) => (count ? `${text} (${count})` : text);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Misi", "Missions")} defaultTab={first} tabs={[
      { value: "today", label: label(t("Harian", "Daily"), n.today), content: <Daily /> },
      { value: "week", label: label(t("Mingguan", "Weekly"), n.week), content: <Weekly /> },
      { value: "chains", label: label(t("Berantai", "Chains"), n.chains), content: <Chains /> },
      { value: "always", label: label(t("Tetap", "Long-term"), n.always), content: <Always /> },
      { value: "side", label: label(t("Side job", "Side jobs"), sideReady(state, now) ? 1 : 0), content: <SideJobs /> },
    ]} />
  );
}

type Pay = { coins: number; credits?: number; xp?: number };
const Prize = ({ pay }: { pay: Pay }) => <span className="flex flex-wrap gap-x-2">{pay.coins > 0 && <Price amount={pay.coins} currency="coins" />}{!!pay.credits && <Price amount={pay.credits} currency="credits" />}{!!pay.xp && <b className="text-sm tabular-nums">+{pay.xp} XP</b>}</span>;
const icons: Partial<Record<cat.EventName, typeof GiftIcon>> = { f1_run: FlagIcon, f1_podium: TrophyIcon, f1_won: TrophyIcon, f1_title: TrophyIcon, nascar_run: FlagIcon, nascar_podium: TrophyIcon, nascar_won: TrophyIcon, nascar_title: TrophyIcon, ev_charged: BatteryIcon, goods_filled: CrateIcon, till_taken: BizIcon, shop_task: ListIcon, car_insured: InsureIcon, claim_paid: InsureIcon, truck_rented: TruckIcon, angkot_rented: AngkotIcon, carwash_done: SpongeIcon, audio_done: AudioIcon, audio_fitted: AudioIcon, ac_done: AcIcon, volt_done: VoltIcon, repair_done: RepairIcon, repair_big: RepairIcon, repair_judged: RepairIcon, staff_bonus: RepairIcon, volt_lamp: VoltIcon, volt_ev: VoltIcon, volt_fitted: VoltIcon, volt_gear: VoltIcon, staff_hired: NeighborIcon, staff_kept: NeighborIcon, ac_bus: AcIcon, ac_promo: AcIcon, ac_hired: AcIcon, side_done: DealIcon, side_deal: DealIcon, dealer_served: WrenchIcon, hrd_hired: NeighborIcon, interior_done: InteriorIcon, interior_fitted: InteriorIcon, tax_paid: BillIcon, bus_trip: BusIcon, food_truck: TruckIcon, truck_upgraded: TruckIcon, ambulance_rented: AmbulanceIcon, ambulance_upgraded: AmbulanceIcon, travel_trip: TravelIcon, travel_full: TravelIcon, taxi_ride: TaxiIcon, taxi_perfect: TaxiIcon, lesson_done: SchoolIcon, lesson_perfect: SchoolIcon, license_earned: SchoolIcon, job_collected: WrenchIcon, job_started: WrenchIcon, delivery_done: ParcelIcon, story_won: StoryIcon, story_chapter: StoryIcon, race_won: FlagIcon, race_run: FlagIcon, street_won: MapIcon, perfect_shift: EngineIcon, neighbor_helped: NeighborIcon, photo_taken: CameraIcon, box_opened: GiftIcon, tour_done: CarIcon, show_joined: TrophyIcon, daily_done: ListIcon,
  quick_collected: WrenchIcon, special_job: WrenchIcon, tires_changed: TireIcon, tires_gold: TireIcon, pit_perfect: TireIcon, celeb_ride: StarIcon, celeb_perfect: StarIcon, duel_run: FlagIcon, duel_won: FlagIcon, pot_entered: FlagIcon, oval_run: FlagIcon, oval_podium: TrophyIcon, prix_won: TrophyIcon, champ_race: TrophyIcon, pit_raced: FlagIcon,
  drift_run: TurnIcon, drift_won: TurnIcon, drift_perfect: TurnIcon, car_washed: SpongeIcon, car_painted: PaintIcon, plate_on: PlateIcon, item_bought: CrateIcon, car_photo: CameraIcon, chest_opened: CrateIcon, junk_dug: JunkIcon, chore_done: NeighborIcon, meet_joined: CoffeeIcon, dream_done: GalleryIcon, dream_perfect: GalleryIcon, dream_memory: GalleryIcon,
  biz_collected: BizIcon, quiz_done: BookIcon, quiz_right: BookIcon, show_done: CinemaIcon, show_full: CinemaIcon, snack_sold: CinemaIcon, auction_won: GavelIcon, car_rented: RentIcon, engine_built: EngineIcon, engine_perfect: EngineIcon, tow_done: TowIcon, tow_perfect: TowIcon };
/** Missions with a deadline, and the extras for finishing several of them. What can be collected comes first, then what is still open. */
function Board({ title, left, list, full, goals, tag, onClaim, onAll }: { title: string; left: string; full: number; list: { m: cat.Mission; n: number; done: boolean; claimed: boolean; pay: Pay }[]; goals: { id: string; at: number; pay: Pay; done: boolean; claimed: boolean }[]; /** Before the id, to know which button waits. */ tag: string; onClaim: (id: string) => void; onAll: () => void }) {
  const { pending } = useGame(), { t } = useLang(), rank = (x: { done: boolean; claimed: boolean }) => (x.claimed ? 2 : x.done ? 0 : 1), ready = [...list, ...goals].filter((x) => x.done && !x.claimed).length;
  const [order] = useState(() => [...list].sort((a, b) => rank(a) - rank(b)).map((x) => x.m.id)), rows = [...list].sort((a, b) => order.indexOf(a.m.id) - order.indexOf(b.m.id));   // fixed while the window is open, so nothing jumps after a claim
  return (
    <section aria-label={title}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3"><h3 className="wide text-xl text-accent">{title}</h3><p className="text-sm">{left}</p></div>
      <div role="progressbar" aria-label={t("Misi selesai", "Missions finished")} aria-valuemin={0} aria-valuemax={list.length} aria-valuenow={full} className="mt-1 flex gap-1">{list.map((x, i) => <span key={x.m.id} className={clsx("h-3 grow rounded-pill border border-line-input", i < full ? "bg-tile-valid" : "bg-surface-sunken")} />)}</div>
      <ul className="mt-2 grid grid-cols-2 gap-2">{goals.map((g) => (
        <li key={g.id} className={clsx("flex items-center gap-2.5 rounded-md border-2 p-2 max-sm:flex-col max-sm:items-start max-sm:gap-1", g.claimed ? "border-line bg-success-soft" : g.done ? "border-cta bg-warning-soft" : "border-accent bg-accent-soft")}><GiftIcon className={clsx("size-10 shrink-0 max-sm:hidden", g.done && !g.claimed && "anim-bob")} />
          <div className="min-w-0 grow"><p className="leading-5 font-bold">{t(`${g.at} misi selesai`, `${g.at} missions done`)}</p><Prize pay={g.pay} /></div>
          {g.claimed ? <span className="inline-flex items-center gap-1 text-sm font-semibold text-success"><Check aria-hidden className="size-4" strokeWidth={3} />{t("Sudah", "Claimed")}</span>
            : g.done ? <Button size="sm" loading={pending === tag + g.id} aria-label={t(`Ambil hadiah ${g.at} misi selesai`, `Claim reward for ${g.at} missions done`)} onClick={() => onClaim(g.id)}>{t("Ambil", "Claim")}</Button>
            : <span className="pr-1 text-sm font-bold whitespace-nowrap">{t(`${full} dari ${g.at}`, `${full} of ${g.at}`)}</span>}</li>))}</ul>
      {ready > 1 && <Button className="mt-3 w-full" loading={pending === `${tag}all-ready`} onClick={onAll}>{t(`Ambil semua hadiah (${ready})`, `Claim all rewards (${ready})`)}</Button>}
      <ul className="mt-2">{rows.map(({ m, n, done, claimed, pay }) => { const Icon = icons[m.event] ?? GiftIcon; return (
        <ProgressRow key={m.id} icon={<span className="-mr-1 grid size-12 shrink-0 place-items-center rounded-md bg-accent-soft"><Icon className="size-9" /></span>} title={t(...m.title)} progress={n} target={m.target} status={claimed ? "claimed" : done ? "claimable" : "active"} claiming={pending === tag + m.id} onClaim={() => onClaim(m.id)} reward={<Prize pay={pay} />} />); })}</ul>
    </section>
  );
}
function Daily() {
  const { state, act } = useGame(), { lang, t } = useLang(), now = useNow(1000), d = dailyMissions(state, now), left = formatTime(Math.ceil((d.endsAt - now) / 60000) * 60, lang);
  return <Board {...d} title={t("Misi harian", "Daily missions")} left={t(`Berganti dalam ${left}`, `New ones in ${left}`)} tag="day-" onClaim={(mission) => act("claimToday", { mission }, `day-${mission}`)} onAll={() => act("claimAllToday", {}, "day-all-ready")} />;
}
function Weekly() {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), w = weekly(state, now), hours = (w.endsAt - now) / 3_600_000, days = Math.floor(hours / 24), left = hours >= 48 ? t(`${days} hari`, `${days} days`) : formatTime(Math.ceil(hours * 60) * 60, lang);
  return (
    <>
      {w.left.coins + w.left.credits > 0 && <section aria-label={t("Hadiah minggu lalu", "Rewards of last week")} className="mb-3 flex items-center gap-3 rounded-md border-2 border-cta bg-warning-soft p-3"><div className="min-w-0 grow basis-0"><p className="font-bold">{t("Hadiah minggu lalu yang belum diambil", "Rewards of last week, not yet collected")}</p><Prize pay={w.left} /></div>
        <Button size="sm" loading={pending === "week-left"} aria-label={t("Ambil hadiah minggu lalu", "Claim the rewards of last week")} onClick={() => act("claimWeekLeft", {}, "week-left")}>{t("Ambil", "Claim")}</Button></section>}
      <Board {...w} title={t("Misi mingguan", "Weekly missions")} left={t(`Berganti dalam ${left}`, `New ones in ${left}`)} tag="week-" onClaim={(mission) => act("claimWeek", { week: w.week, mission }, `week-${mission}`)} onAll={() => act("claimAllWeek", { week: w.week }, "week-all-ready")} />
      <p className="mt-2 text-sm text-muted">{t("Misi baru datang setiap Senin pukul 07.00 WIB. Hadiah yang lupa diambil tetap disimpan.", "New missions come every Monday at 00:00 UTC. Rewards you forget to collect are kept.")}</p>
    </>
  );
}

/** Stories in steps. Only the open step is shown in full. */
function Chains() {
  const { state, act, pending } = useGame(), { t } = useLang(), rank = (c: cat.Chain) => { const x = chainState(state, c); return !x.step ? 3 : !x.open ? 2 : x.ready ? 0 : 1; };
  const [order] = useState(() => [...cat.chains].sort((a, b) => rank(a) - rank(b)));   // fixed while the window is open, so nothing jumps after a claim
  return (
    <ul className="space-y-3">{order.map((c) => {
      const { at, step, open, done, ready } = chainState(state, c), total = c.steps.length, tag = `${c.id}-${at}`, style = c.style && cat.roomStyle(c.style);
      return (
        <li key={c.id} className={clsx("rounded-md border-2 px-3 pt-2 pb-3 shadow-card", !open ? "border-line bg-surface-sunken" : step ? "border-accent bg-surface" : "border-line bg-success-soft")}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="wide text-lg">{t(...c.name)}</h3>
            <span className="ml-auto flex items-center gap-1.5">
              <span className="sr-only">{t(`${Math.min(at, total)} dari ${total} langkah selesai`, `${Math.min(at, total)} of ${total} steps done`)}</span>
              {c.steps.map((s, i) => <span key={s.title[1]} aria-hidden className={clsx("grid size-6 place-items-center rounded-pill text-xs font-bold", i < at ? "bg-success text-on-accent" : i === at && open ? "bg-accent text-on-accent" : "bg-line text-ink")}>{i < at ? <Check className="size-3.5" strokeWidth={4} /> : i + 1}</span>)}
            </span>
          </div>
          {!step ? <p className="mt-1 flex items-center gap-1.5 font-semibold text-success"><Check aria-hidden className="size-5" strokeWidth={3} />{style ? t(`Tamat. ${style.name[0]} sudah milikmu.`, `Finished. ${style.name[1]} is yours.`) : t("Tamat.", "Finished.")}</p>
            : !open ? <p className="mt-1 flex items-center gap-1.5 font-semibold text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${c.level}`, `Opens at level ${c.level}`)}</p>
            : <><p className="mt-1 flex items-center gap-2 text-sm"><Mechanic className="size-10 shrink-0" /><span>{t(...step.note)}</span></p>
              <ul key={tag}><ProgressRow title={t(...step.title)} progress={done} target={step.target} status={ready ? "claimable" : "active"} claiming={pending === tag} onClaim={() => act("claimChain", { chain: c.id, step: at }, tag)} reward={<Price amount={step.coins} currency="coins" />} /></ul></>}
          {step && <p className="flex flex-wrap items-center gap-x-2 border-t border-line pt-2 text-sm font-semibold"><span className="text-muted">{t("Hadiah akhir", "Final reward")}</span><Price amount={c.credits} currency="credits" />{style && <span>{style.kind === "floor" ? t(`Lantai: ${style.name[0]}`, `Floor: ${style.name[1]}`) : t(`Dinding: ${style.name[0]}`, `Wall: ${style.name[1]}`)}</span>}</p>}
        </li>);
    })}</ul>
  );
}

function Always() {
  const { state, act, pending } = useGame(), { t } = useLang();
  const list = cat.missions.map((m) => ({ m, done: state.counts[m.event] ?? 0, claimed: state.claimed.includes(m.id) })), rank = (x: (typeof list)[number]) => (x.claimed ? 2 : x.done >= x.m.target ? 0 : 1);
  return (
    <>
      {list.every((x) => x.claimed) && <EmptyState icon={CalendarCheck} title={t("Semua misi beres", "Every mission is done")}>{t("Misi baru menyusul. Sementara itu, kejar mobil berikutnya.", "New ones will follow. Until then, go for your next car.")}</EmptyState>}
      <ul>{list.sort((a, b) => rank(a) - rank(b)).map(({ m, done, claimed }) => (
        <ProgressRow key={m.id} title={t(...m.title)} progress={done} target={m.target} status={claimed ? "claimed" : done >= m.target ? "claimable" : "active"} claiming={pending === m.id} onClaim={() => act("claimMission", { mission: m.id }, m.id)}
          reward={<span className="flex gap-2"><Price amount={m.coins} currency="coins" />{m.credits && <Price amount={m.credits} currency="credits" />}</span>} />))}</ul>
    </>
  );
}
