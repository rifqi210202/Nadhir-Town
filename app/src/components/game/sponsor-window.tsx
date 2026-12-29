"use client";
import clsx from "clsx";
import { Check, Clock, Lock, Plus, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatDays } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { SponsorLogo } from "@/components/ui/sponsor-logo";
import { useToast } from "@/components/ui/toast";
import * as cat from "@/game/catalog";
import { carStop, TUTORIAL_DONE, type Outcome, type State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { weekEnd, weekOf } from "@/game/league";
import { brand, brands, deals, goalText, offersNow, reached, slotsAt, SPONSOR, takenNow, termsOf, trustOf, wearer, weekEnds, weekIn, type Deal, type Offer } from "@/game/sponsor";
import { useRaceCars } from "./race-kind";
import { useGame, useNow } from "@/game/store";

type Car = State["cars"][number];
const nameOf = (c: Car) => cat.carModel(c.model).name;
const Trust = ({ n, className }: { n: number; className?: string }) => { const { t } = useLang(); return <span role="img" aria-label={t(`${n} dari ${SPONSOR.stars} bintang kepercayaan`, `${n} of ${SPONSOR.stars} stars of trust`)} className={clsx("inline-flex", className)}>{Array.from({ length: SPONSOR.stars }, (_, i) => <Star key={i} aria-hidden className={clsx("size-4", i < n ? "fill-coins text-cta-edge" : "text-line-input")} />)}</span>; };
const Bar = ({ d, className }: { d: Deal; className?: string }) => { const { target } = termsOf(d), { t } = useLang(), n = d.got ? target : d.n; return <div role="progressbar" aria-label={t(`Target ${brand(d.brand).name}`, `Goal of ${brand(d.brand).name}`)} aria-valuemin={0} aria-valuemax={target} aria-valuenow={n} className={clsx("h-3 overflow-hidden rounded-pill border border-line-input bg-surface", className)}><div className="h-full rounded-pill bg-tile-valid" style={{ width: `${(n / target) * 100}%` }} /></div>; };
/** A week can end while the window is open. The game writes that down with the next action, so this asks for one. */
function useWeeks() { const { state, act } = useGame(), now = useNow(1000), late = state.sponsor.deals.some((d) => weekIn(d, now) > d.week); useEffect(() => { if (late) act("checkSponsors", {}, "sponsors"); }, [late, act]); return now; }
function useClaim() {
  const { state, act } = useGame(), { lang, t } = useLang(), toast = useToast();
  return async (d: Deal) => {
    const b = brand(d.brand), before = trustOf(state, d.brand), out = await act("claimSponsor", { deal: d.id, week: d.week }, `pay-${d.id}`), got = out?.reward; if (!got || !out.deal) return; const { end } = out.deal, paid = `${formatAmount(got.coins!, lang)}`;
    toast({ tone: "reward", title: end === "full" ? t(`Kontrak ${b.name} selesai!`, `Contract with ${b.name} done!`) : t(`${b.name} membayarmu`, `${b.name} has paid you`), detail: end === "full" ? t(`Kamu dapat ${paid} koin dan ${got.credits} gems.${before < SPONSOR.stars ? " Kepercayaannya naik satu bintang." : ""}`, `You got ${paid} coins and ${got.credits} ${got.credits === 1 ? "gem" : "gems"}.${before < SPONSOR.stars ? " One more star of trust." : ""}`) : t(`Kamu dapat ${paid} koin.`, `You got ${paid} coins.`) });
  };
}

/** The brands you race for, in one line above the rivals. Nothing to see before they know you. */
export function SponsorRow({ car, onUse, onOpen }: { /** The one that is about to race. */ car?: string; onUse: (id: string) => void; onOpen: () => void }) {
  const { state } = useGame(), { t } = useLang(), now = useWeeks(), list = state.sponsor.deals, cars = useRaceCars(); if (state.level < SPONSOR.level || state.tutorial < TUTORIAL_DONE) return null;
  const busy = list.filter((d) => !d.got && !reached(d)), ride = busy.some((d) => wearer(state.cars, d.brand)?.id === car) ? undefined : busy.map((d) => wearer(cars, d.brand)).find((c) => c && !carStop(state, c, now));
  const pay = list.filter(reached), bare = list.filter((d) => !wearer(state.cars, d.brand)), going = busy.find((d) => wearer(state.cars, d.brand)?.id === car) ?? busy[0] ?? list[0], open = list.length < slotsAt(state.level) && offersNow(state.level, now).some((o) => !takenNow(state, o.brand, now) && !list.some((d) => d.brand === o.brand));
  return (
    <section aria-label="Sponsor" className={clsx("mb-3 flex items-center gap-2 rounded-md border-2 py-1.5 pr-2 pl-3", pay.length ? "border-credits bg-accent-soft" : "border-line bg-surface-sunken")}>
      {list.length ? <div aria-hidden className="flex shrink-0 -space-x-6">{list.map((d) => <SponsorLogo key={d.id} id={d.brand} quiet className="w-16 drop-shadow-sm" />)}</div> : <span aria-hidden className="grid h-10 w-16 shrink-0 place-items-center rounded-md border-2 border-dashed border-line-input bg-surface text-muted"><Plus className="size-5" /></span>}
      <p className="min-w-0 grow text-sm leading-4.5"><b className="block">Sponsor</b>{pay.length ? <span className="font-semibold text-success">{t("Targetnya tercapai, ambil bayarannya!", "Goal reached, collect your pay!")}</span> : bare.length ? <span className="font-semibold text-warning">{t("Stikernya belum menempel di mobil", "A sticker is not on any car")}</span>
        : going ? (going.got ? <span className="text-muted">{t("Target minggu ini beres", "Done for this week")}</span> : <>{t(...goalText(going.goal, termsOf(going).target))}: <b className="whitespace-nowrap">{going.n}/{termsOf(going).target}</b></>) : <span className="text-muted">{open ? t("Ada 3 tawaran minggu ini", "3 offers this week") : t("Tawaran baru datang hari Senin", "New offers come on Monday")}</span>}
        {ride && <button type="button" onClick={() => onUse(ride.id)} className="block text-left font-bold text-accent underline underline-offset-2">{t(`Pakai ${nameOf(ride)}, stikernya di sana`, `Take the ${nameOf(ride)}, it has the sticker`)}</button>}</p>
      <Button size="sm" variant={pay.length ? "primary" : "secondary"} className="shrink-0" aria-label={t("Buka sponsor", "Open sponsors")} onClick={onOpen}>{list.length ? t("Lihat", "View") : t("Cari", "Find one")}</Button>
    </section>
  );
}

/** What a race did for the brands on the cars. */
export function AdReport({ ads }: { ads: Outcome["ads"] }) {
  const { state } = useGame(), { t } = useLang(); if (!ads?.length) return null;
  return <ul aria-label="Sponsor" className="mt-3 space-y-2">{ads.map((a) => { const d = state.sponsor.deals.find((x) => x.id === a.deal); if (!d) return null; const { target } = termsOf(d); return (
    <li key={a.deal} data-ad={d.brand} className={clsx("flex items-center gap-3 rounded-md border-2 p-2", a.full ? "border-credits bg-accent-soft" : "border-line")}><SponsorLogo id={d.brand} className="w-18 shrink-0" />
      <div className="min-w-0 grow text-sm leading-4.5"><p>{a.full ? <b className="text-success">{t("Target minggu ini tercapai! Ambil bayarannya di Sponsor.", "Goal of the week reached! Collect your pay at Sponsors.")}</b> : <>{t(...goalText(d.goal, target))}{a.add > 0 && <b className="text-success"> +{a.add}</b>}</>}</p><p className="mt-1 flex items-center gap-2"><Bar d={d} className="grow" /><b className="tabular-nums">{d.n}/{target}</b></p></div></li>); })}</ul>;
}

const card = "relative w-30 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-line bg-surface select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:-outline-offset-4 has-focus-visible:outline-accent has-disabled:cursor-default has-disabled:opacity-55";
/** Every car you own, to put a sticker on. One that carries another brand is taken. */
function CarPick({ value, own, onChange }: { value?: string; /** The brand that may move. */ own: string; onChange: (id: string) => void }) {
  const { state } = useGame(), { t } = useLang();
  return <fieldset className="min-w-0"><legend className="mb-1 text-sm font-semibold">{t("Tempel stikernya di mobil", "Put the sticker on")}</legend><div className="flex gap-2 overflow-x-auto pb-1">{state.cars.map((c) => { const taken = !!c.fit?.sponsor && c.fit.sponsor !== own; return (
    <label key={c.id} className={card}><input type="radio" name="sponsored" className="sr-only top-6 left-6" disabled={taken} checked={value === c.id} onChange={() => onChange(c.id)} /><CarStage model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} /><span className="block truncate px-2 py-1 text-xs font-bold">{nameOf(c)}{taken && <span className="block truncate font-normal">{brand(c.fit!.sponsor!).name}</span>}</span></label>); })}</div></fieldset>;
}
/** The car with the sticker, from the side of the hood. */
const Dressed = ({ car, id, className }: { car: Car; id: string; className?: string }) => { const { t } = useLang(); return <CarStage tall model={car.model} paint={car.paint} rim={car.rim} fit={{ ...car.fit, sponsor: id }} label={t(`${nameOf(car)} dengan stiker ${brand(id).name}`, `${nameOf(car)} with the sticker of ${brand(id).name}`)} className={clsx("rounded-md", className)} carClass="max-w-64 md:max-w-80 short:max-w-48" />; };

/** S93. The contracts you have, the three offers of the week, and every brand in town. */
export function SponsorWindow({ onBack }: { onBack: () => void }) {
  const { state } = useGame(), { t } = useLang(), now = useWeeks(), [offer, setOffer] = useState<Offer | null>(null), [moving, setMoving] = useState<string | null>(null), [tab, setTab] = useState("deals"), back = useRef(-1e9), deal = state.sponsor.deals.find((d) => d.id === moving);
  // The second half of a double click on "Sign it" lands on this window. It means nothing here.
  const calm = (f: () => void) => { if (performance.now() - back.current > 450) f(); }, home = () => { back.current = performance.now(); setOffer(null); setMoving(null); };
  if (offer) return <Sign offer={offer} onBack={home} />;
  if (deal) return <Move deal={deal} onBack={home} />;
  return <GameWindow open onOpenChange={(o) => !o && calm(onBack)} size="xl" title={t("Sponsor", "Sponsors")} tab={tab} onTab={setTab} footer={<Button onClick={() => calm(onBack)}>{t("Kembali ke balapan", "Back to the races")}</Button>} tabs={[
    { value: "deals", label: t("Kontrak", "Contracts"), content: <Contracts now={now} onOffer={(o) => calm(() => setOffer(o))} onMove={(id) => calm(() => setMoving(id))} /> }, { value: "brands", label: t("Semua merek", "All brands"), content: <Brands /> }]} />;
}

function Contracts({ now, onOffer, onMove }: { now: number; onOffer: (o: Offer) => void; onMove: (deal: string) => void }) {
  const { state } = useGame(), { lang, t } = useLang(), places = slotsAt(state.level), list = state.sponsor.deals, next = SPONSOR.slots[places], offers = offersNow(state.level, now), full = list.length >= places;
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-3"><h3 className="wide text-lg">{t("Kontrakmu", "Your contracts")}</h3><p className="text-sm text-muted">{list.length} {t("dari", "of")} {places}{next && <>. {t(`Satu tempat lagi di level ${next}`, `One more at level ${next}`)}</>}</p></div>
      {list.length ? <ul className={clsx("mt-2 grid gap-3", list.length > 1 && "lg:grid-cols-2")}>{list.map((d) => <Contract key={d.id} d={d} now={now} onMove={() => onMove(d.id)} />)}</ul>
        : <p className="mt-2 rounded-md bg-accent-soft p-3 text-sm">{t("Belum ada kontrak. Pilih satu tawaran di bawah, tempel stikernya di mobilmu, lalu balapan dengan mobil itu. Setiap minggu yang targetnya tercapai dibayar.", "No contract yet. Pick an offer below, put the sticker on your car, and race with that car. Every week that reaches the goal is paid.")}</p>}
      <div className="mt-4 flex flex-wrap items-baseline gap-x-3"><h3 className="wide text-lg">{t("Tawaran minggu ini", "Offers this week")}</h3><p className="text-sm text-muted">{t(`Berganti dalam ${formatDays((weekEnd(weekOf(now)) - now) / 1000, lang)}`, `New ones in ${formatDays((weekEnd(weekOf(now)) - now) / 1000, lang)}`)}</p></div>
      <ul className="mt-2 grid gap-3 md:grid-cols-3 short:grid-cols-3 short:gap-2">{offers.map((o) => {
        const b = brand(o.brand), stars = trustOf(state, o.brand), x = termsOf({ ...o, level: state.level, stars }), on = list.some((d) => d.brand === o.brand), taken = on || takenNow(state, o.brand, now); return (
          <li key={o.brand} data-offer={o.brand} className={clsx("flex flex-col rounded-md border-2 p-3 shadow-card short:p-2", taken ? "border-line bg-surface-sunken" : o.size === "big" ? "border-credits" : "border-line")}>
            <div className="flex items-center gap-3 md:flex-col md:items-stretch md:gap-2"><SponsorLogo id={o.brand} className={clsx("w-28 shrink-0 md:mx-auto md:w-40 short:w-28", taken && "opacity-60")} /><div className="min-w-0 grow md:text-center"><p className="text-sm font-bold">{t(...deals[o.size].name)}</p><Trust n={stars} /></div></div>
            <p className="mt-2 leading-5 font-semibold md:text-center">{t(...goalText(o.goal, x.target))}</p><p className="mb-2 text-sm text-muted md:text-center">{x.weeks > 1 ? t(`setiap minggu, selama ${x.weeks} minggu`, `every week, for ${x.weeks} weeks`) : t("dalam 1 minggu", "within 1 week")}</p>
            <Gains x={x} />
            <Button className="mt-3 w-full short:mt-2" size="sm" variant={taken || full ? "secondary" : "primary"} disabled={taken} aria-label={t(`Lihat tawaran ${b.name}`, `See the offer of ${b.name}`)} onClick={() => onOffer(o)}>{on ? t("Sedang berjalan", "Running") : taken ? t("Sudah diambil", "Taken") : t("Lihat tawaran", "See the offer")}</Button>
          </li>); })}</ul>
      <p className="mt-3 text-sm text-muted">{t("Semua merek ini karangan. Latihan tidak dihitung. Kalau target meleset, tidak ada denda, hanya minggu itu tidak dibayar.", "All of these brands are made up. Practice does not count. There is no fine for missing a goal, only no pay for that week.")}</p>
    </>
  );
}
function Gains({ x }: { x: ReturnType<typeof termsOf> }) {
  const { t } = useLang(), row = "flex items-center justify-between gap-2";
  return <dl className="mt-auto space-y-0.5 border-t-2 border-line pt-2 text-sm"><div className={row}><dt>{t("Saat tanda tangan", "When you sign")}</dt><dd><Price amount={x.fee} currency="coins" className="text-sm" /></dd></div><div className={row}><dt className="font-bold">{t("Setiap minggu", "Every week")}</dt><dd><Price amount={x.pay} currency="coins" className="text-sm" /></dd></div><div className={row}><dt>{x.weeks > 1 ? t("Bonus tanpa bolong", "Bonus, no week missed") : t("Bonus selesai", "Bonus at the end")}</dt><dd><Price amount={x.credits} currency="credits" className="text-sm" /></dd></div></dl>;
}

function Contract({ d, now, onMove }: { d: Deal; now: number; onMove: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), claim = useClaim(), [asking, setAsking] = useState(false), b = brand(d.brand), x = termsOf(d), car = wearer(state.cars, d.brand), ready = reached(d), left = formatDays((weekEnds(d) - now) / 1000, lang);
  return (
    <li data-deal={d.brand} className={clsx("rounded-md border-2 p-3 shadow-card", ready ? "border-credits bg-accent-soft" : "border-line")}>
      <div className="flex gap-3"><div className="w-28 shrink-0 md:w-36"><SponsorLogo id={d.brand} />{car ? <CarStage model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} label={nameOf(car)} className="mt-1.5 rounded-md" /> : <p className="mt-1.5 rounded-md bg-warning-soft p-2 text-xs font-semibold text-warning">{t("Belum ada mobil yang memakai stikernya.", "The sticker is not on any car.")}</p>}</div>
        <div className="min-w-0 grow"><p className="flex flex-wrap items-center gap-x-2 leading-5 font-bold">{b.name}<Trust n={trustOf(state, d.brand)} /></p>
          <p className="mt-1.5 inline-block rounded-pill bg-accent px-2.5 text-xs leading-5 font-bold text-on-accent">{t(`Minggu ${d.week + 1} dari ${x.weeks}`, `Week ${d.week + 1} of ${x.weeks}`)}</p>
          <p className="mt-2 text-sm leading-4.5 font-semibold">{t(...goalText(d.goal, x.target))}</p><p className="mt-1 flex items-center gap-2 text-sm"><Bar d={d} className="grow" /><b className="tabular-nums">{d.got ? x.target : d.n}/{x.target}</b></p>
          <p className="mt-1.5 flex items-center gap-1 text-sm text-muted">{d.got ? <><Check aria-hidden className="size-4 shrink-0 text-success" strokeWidth={4} />{t(`Sudah dibayar. Target baru dalam ${left}`, `Paid. New goal in ${left}`)}</> : <><Clock aria-hidden className="size-4 shrink-0" />{t(`Sisa ${left}`, `${left} left`)}</>}</p>
          {!d.got && <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm">{t("Bayaran", "Pay")} <Price amount={x.pay} currency="coins" className="text-sm" />{d.week === x.weeks - 1 && d.paid === d.week && <Price amount={x.credits} currency="credits" className="text-sm" />}</p>}</div></div>
      {asking ? <div role="group" aria-label={t("Berhenti dari kontrak", "End the contract")} className="mt-3 rounded-md bg-warning-soft p-2.5 text-sm"><p>{t("Berhenti sekarang? Bayaran yang belum diambil hilang, dan merek ini baru bisa dipilih lagi minggu depan.", "End it now? Pay you have not collected is lost, and you can pick this brand again next week at the earliest.")}</p><div className="mt-2 flex justify-end gap-2"><Button size="sm" variant="secondary" onClick={() => setAsking(false)}>{t("Lanjutkan kontrak", "Keep it")}</Button><Button size="sm" variant="danger" loading={pending === `quit-${d.id}`} onClick={() => act("quitSponsor", { deal: d.id }, `quit-${d.id}`)}>{t("Ya, berhenti", "Yes, end it")}</Button></div></div>
        : <div className="mt-3 flex flex-wrap items-center justify-end gap-2"><Button size="sm" variant="ghost" className="mr-auto px-2!" onClick={() => setAsking(true)}>{t("Berhenti", "End")}</Button><Button size="sm" variant="secondary" onClick={onMove}>{car ? t("Pindahkan stiker", "Move the sticker") : t("Tempel stiker", "Put it on")}</Button>{ready && <Button size="sm" loading={pending === `pay-${d.id}`} onClick={() => claim(d)}>{t("Ambil bayaran", "Collect the pay")}</Button>}</div>}
    </li>
  );
}

/** S94. One offer up close, with the sticker on the car you choose. */
function Sign({ offer, onBack }: { offer: Offer; onBack: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), now = useNow(1000), [week] = useState(() => weekOf(now)), b = brand(offer.brand), stars = trustOf(state, offer.brand), x = termsOf({ ...offer, level: state.level, stars });
  const free = state.cars.filter((c) => !c.fit?.sponsor), [pick, setPick] = useState(() => (free.find((c) => c.place) ?? free[0])?.id), car = free.find((c) => c.id === pick), full = state.sponsor.deals.length >= slotsAt(state.level), next = SPONSOR.slots[slotsAt(state.level)];
  const sign = async () => { const out = await act("signSponsor", { brand: offer.brand, week, car: pick! }, `sign-${offer.brand}`); if (!out) return; toast({ tone: "reward", title: t(`Kontrak dengan ${b.name}!`, `A contract with ${b.name}!`), detail: t(`Kamu dapat ${formatAmount(x.fee, lang)} koin. Stikernya menempel di ${nameOf(car!)}.`, `You got ${formatAmount(x.fee, lang)} coins. The sticker is on your ${nameOf(car!)}.`) }); onBack(); };
  return (
    <GameWindow open onOpenChange={(o) => !o && onBack()} title={b.name} footer={<><Button variant="secondary" onClick={onBack}>{t("Tawaran lain", "Other offers")}</Button><Button confirm disabled={full || !car} loading={pending === `sign-${offer.brand}`} onClick={sign}>{full ? (next ? t(`Penuh sampai level ${next}`, `Full until level ${next}`) : t("Tempat penuh", "All places full")) : car ? t("Tanda tangani", "Sign it") : t("Semua mobil sudah berstiker", "Every car has a sticker")}</Button></>}>
      <div className="grid items-start gap-4 md:grid-cols-2 short:grid-cols-2 short:gap-3">
        <div className="min-w-0">{car && <Dressed car={car} id={b.id} />}<div className="mt-3"><CarPick value={pick} own={b.id} onChange={setPick} /></div></div>
        <div className="min-w-0"><div className="flex items-center gap-3"><SponsorLogo id={b.id} quiet className="w-32 shrink-0" /><div className="min-w-0 text-sm"><p className="font-bold">{t(...b.makes)}</p><Trust n={stars} /></div></div>
          <p className="mt-2 rounded-md bg-accent-soft px-3 py-2 font-semibold">{t(`“${b.says[0]}”`, `“${b.says[1]}”`)}</p>
          <h3 className="wide mt-3 text-lg">{t(...deals[offer.size].name)}</h3><p className="leading-5">{t(...goalText(offer.goal, x.target))}, {x.weeks > 1 ? t(`setiap minggu selama ${x.weeks} minggu.`, `every week for ${x.weeks} weeks.`) : t("dalam 1 minggu.", "within 1 week.")}</p><p className="mb-2 text-sm text-muted">{t("Yang dihitung hanya balapan dengan mobil yang memakai stikernya.", "Only races with the car that carries the sticker count.")}</p>
          <Gains x={x} /><p className="mt-2 flex items-center justify-between gap-2 border-t-2 border-line pt-2 font-bold">{t("Paling banyak", "At most")}<span className="flex gap-3"><Price amount={x.total} currency="coins" /><Price amount={x.credits} currency="credits" /></span></p>
          {stars > 0 && <p className="mt-1 text-sm text-muted">{t(`Sudah termasuk ${Math.round(stars * SPONSOR.more * 100)}% karena mereka percaya padamu.`, `Includes ${Math.round(stars * SPONSOR.more * 100)}% because they trust you.`)}</p>}</div>
      </div>
    </GameWindow>
  );
}

function Move({ deal, onBack }: { deal: Deal; onBack: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), on = wearer(state.cars, deal.brand), [pick, setPick] = useState(on?.id ?? state.cars.find((c) => !c.fit?.sponsor)?.id), car = state.cars.find((c) => c.id === pick);
  return (
    <GameWindow open onOpenChange={(o) => !o && onBack()} title={t(`Stiker ${brand(deal.brand).name}`, `Sticker of ${brand(deal.brand).name}`)} footer={<><Button variant="secondary" onClick={onBack}>{t("Kembali", "Back")}</Button><Button confirm disabled={!car || car === on} loading={pending === `move-${deal.id}`} onClick={async () => { if (await act("moveSponsor", { deal: deal.id, car: pick! }, `move-${deal.id}`)) onBack(); }}>{car === on ? t("Sudah di mobil ini", "On this car") : t("Tempel di mobil ini", "Put it on this car")}</Button></>}>
      {car && <Dressed car={car} id={deal.brand} />}<div className="mt-3"><CarPick value={pick} own={deal.brand} onChange={setPick} /></div><p className="mt-2 text-sm text-muted">{t("Yang sudah tercapai minggu ini tetap dihitung.", "What you reached this week still counts.")}</p>
    </GameWindow>
  );
}

/** S95. Who they are, how much they trust you, and when the others will know you. */
function Brands() {
  const { state } = useGame(), { t } = useLang();
  return (
    <>
      <p className="mb-3 text-sm">{t(`Setiap kontrak tanpa minggu yang terlewat memberi satu bintang kepercayaan. Setiap bintang menambah bayaran merek itu ${Math.round(SPONSOR.more * 100)}%.`, `Every contract without a missed week earns one star of trust. Every star adds ${Math.round(SPONSOR.more * 100)}% to what that brand pays.`)}</p>
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-5 short:grid-cols-4">{brands.map((b) => { const locked = state.level < b.level; return (
        <li key={b.id} data-brand={b.id} className="flex flex-col items-center rounded-md border-2 border-line p-2 text-center shadow-card"><SponsorLogo id={b.id} className={clsx("w-full max-w-40", locked && "opacity-45 grayscale")} /><p className="mt-1.5 text-sm font-bold">{t(...b.makes)}</p>
          {locked ? <p className="mt-1 flex items-center gap-1 text-sm text-muted"><Lock aria-hidden className="size-4" />Level {b.level}</p> : <Trust n={trustOf(state, b.id)} className="mt-1" />}<p className="mt-1 text-xs leading-4 text-muted">{t(...b.says)}</p></li>); })}</ul>
    </>
  );
}
