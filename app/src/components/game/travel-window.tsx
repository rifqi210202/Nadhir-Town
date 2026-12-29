"use client";
import clsx from "clsx";
import { LandGate } from "./plot-window";
import { ArrowRight, Check, Clock, Lock, Tag, TrendingUp, Users } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { TravelIcon } from "@/components/ui/game-icons";
import { RoadPicture, VanPicture, type RoadVan } from "@/components/ui/travel-art";
import { TUTORIAL_DONE, type Outcome } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { across, arrived, calendar, cities, days, fareOf, kinds, offerOf, profitOf, rankOf, ranks, spots, stories, TRAVEL, waiting, wib, type CityId, type DayInfo, type DayKind, type Van } from "@/game/travel";

const tone: Record<DayKind, string> = { work: "bg-success-soft", weekend: "bg-warning-soft", holiday: "bg-danger-soft" };
const percent = (off: number) => `${Math.round(off * 100)}%`;

/** The full fare, crossed out next to the new one when there is a promo. */
function Fare({ d, kind, big }: { d: DayInfo; kind: Van["kind"]; big?: boolean }) {
  const { state } = useGame(), { t } = useLang(), f = fareOf(state.travel, kind, d);
  return <span className="inline-flex items-center gap-1">{f.now < f.full && <><span className="sr-only">{t("tadinya", "was")} </span><s className="text-sm font-semibold text-muted">{f.full}</s></>}<Price amount={f.now} currency="coins" className={big ? "text-xl" : undefined} /></span>;
}

/** One van: where it is, what the next trip brings, and the way to a Hiace. */
function VanCard({ v, now }: { v: Van; now: number }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), s = state.travel, o = offerOf(s, v, now), k = kinds[v.kind], x = v.trip, home = x && now >= x.end, to = across(v.at), up = TRAVEL.upgrade, open = s.profit >= up.profit, short = o.fewest - o.riders;
  return (
    <li data-card={v.id} data-kind={v.kind} data-state={home ? "in" : x ? "road" : "stands"} className="flex flex-col overflow-hidden rounded-lg border-2 border-line shadow-card">
      <div className="relative bg-linear-to-b from-sky to-surface-sunken px-3 pt-2"><VanPicture kind={v.kind} className="mx-auto w-44 max-w-full short:w-32" /><span className="absolute top-2 left-2 rounded-pill bg-hud px-2 text-xs leading-5 font-bold text-on-hud">{t(`Travel ${v.id}`, `Van ${v.id}`)}</span><span className="absolute top-2 right-2 flex items-center gap-1 rounded-pill bg-surface px-2 text-xs leading-5 font-bold"><Users aria-hidden className="size-3.5" />{k.seats}<span className="sr-only"> {t("kursi", "seats")}</span></span></div>
      <div className="flex grow flex-col gap-2 p-3"><div className="flex flex-wrap items-baseline justify-between gap-x-2"><h4 className="font-bold">{k.name}</h4><span className="text-sm text-muted">{k.min} {t("menit", "minutes")}</span></div>
        {x ? <>
          <p className="flex items-center gap-1.5 font-semibold">{t(...cities[x.from])}<ArrowRight aria-hidden className="size-4" /><span className="sr-only">{t("ke", "to")} </span>{t(...cities[across(x.from)])}</p>
          <p className="text-sm">{t(`${x.riders} penumpang, untung`, `${x.riders} riders, profit`)} <Price amount={profitOf(x) - (home ? 0 : x.tip)} currency="coins" /></p>
          {home ? <p className="mt-auto flex items-center gap-1.5 rounded-md bg-success-soft px-2 py-1.5 font-bold"><Check aria-hidden className="size-5" strokeWidth={3} />{t("Sudah sampai", "It has arrived")}</p>
            : <div className="mt-auto"><div className="h-2.5 overflow-hidden rounded-pill bg-surface-sunken"><div className="h-full rounded-pill bg-accent" style={{ width: `${Math.min(100, ((now - x.start) / (x.end - x.start)) * 100)}%` }} /></div><p className="mt-1 flex items-center gap-1 text-sm tabular-nums"><Clock aria-hidden className="size-4" />{t("Sampai dalam", "Arrives in")} {formatTime((x.end - now) / 1000, lang)}</p></div>}
        </> : <>
          <dl className="text-sm"><div className="flex justify-between gap-2"><dt>{t(`${o.riders} penumpang`, `${o.riders} ${o.riders === 1 ? "rider" : "riders"}`)} × {o.fare.now}</dt><dd className="tabular-nums">{o.riders * o.fare.now}</dd></div><div className="flex justify-between gap-2 text-muted"><dt>{t("Bensin, tol, sopir", "Fuel, toll, driver")}</dt><dd className="tabular-nums">−{o.cost}</dd></div><div className="mt-0.5 flex justify-between gap-2 border-t-2 border-line pt-0.5 font-bold"><dt>{t("Untung", "Profit")}</dt><dd>{o.ready ? <Price amount={o.profit} currency="coins" /> : "–"}</dd></div></dl>
          {!o.ready && <p className="text-sm font-semibold text-danger">{t(`Tunggu ${short} penumpang lagi supaya tidak rugi.`, `Wait for ${short} more ${short === 1 ? "rider" : "riders"}, or it costs more than it brings.`)}</p>}
          <Button size="sm" className="mt-auto" disabled={!o.ready} loading={pending === `depart-${v.id}`} onClick={async () => { if (await act("departVan", { van: v.id }, `depart-${v.id}`)) play("shift"); }}>{t(`Berangkat ke ${cities[to][0]}`, `Leave for ${cities[to][1]}`)}</Button>
          {v.kind === "elf" && <Button size="sm" variant="secondary" disabled={!open} loading={pending === `upgrade-${v.id}`} aria-label={open ? t(`Ganti travel ${v.id} jadi Toyota Hiace, ${up.price} koin`, `Trade van ${v.id} for a Toyota Hiace, ${up.price} coins`) : t(`Toyota Hiace, terbuka setelah untung ${up.profit} koin`, `Toyota Hiace, opens after ${up.profit} coins of profit`)} onClick={async () => { if (await act("upgradeVan", { van: v.id }, `upgrade-${v.id}`)) play("prize"); }}>{open ? <><TrendingUp aria-hidden className="size-4" />Hiace<Price amount={up.price} currency="coins" /></> : <><Lock aria-hidden className="size-4" />{t(`Hiace: untung ${formatAmount(up.profit, lang)}`, `Hiace: ${formatAmount(up.profit, lang)} profit`)}</>}</Button>}
        </>}
      </div>
    </li>
  );
}

/** The next free place in the yard. */
function NextVan() {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), n = state.travel.vans.length, x = spots[n]; if (!x) return null; const open = state.travel.profit >= x.profit;
  return (
    <li data-next={n + 1} className="flex flex-col items-center justify-center gap-2 rounded-lg border-3 border-dashed border-line-input p-3 text-center"><VanPicture kind="elf" className={clsx("w-36", !open && "opacity-40 grayscale")} /><h4 className="font-bold">{t(`Tambah travel ke-${n + 1}`, `Add van number ${n + 1}`)}</h4>
      {open ? <Button size="sm" loading={pending === "buy-van"} onClick={async () => { if (await act("buyVan", { to: n + 1 }, "buy-van")) play("prize"); }}>{t("Beli Elf", "Buy an Elf")}<Price amount={x.price} currency="coins" className="text-on-cta!" /></Button>
        : <><p className="flex items-center gap-1 text-sm font-semibold"><Lock aria-hidden className="size-4" />{t("Butuh total untung", "Needs a total profit of")} {formatAmount(x.profit, lang)}</p><div className="h-2.5 w-full max-w-44 overflow-hidden rounded-pill bg-surface-sunken"><div className="h-full rounded-pill bg-coins" style={{ width: `${(state.travel.profit / x.profit) * 100}%` }} /></div><p className="text-sm text-muted">{t("Harganya", "It costs")} <Price amount={x.price} currency="coins" /></p></>}</li>
  );
}

/** Two weeks of fares. A promo shows up here before its day comes. */
function Calendar({ list }: { list: DayInfo[] }) {
  const { t, lang } = useLang(), name = (day: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { timeZone: "UTC", ...o }).format(new Date(day));
  return (
    <section aria-label={t("Kalender ongkos", "Fare calendar")} className="mt-4"><h3 className="text-lg font-bold">{t("Ongkos 14 hari ke depan", "Fares for the next 14 days")}</h3><p className="mb-2 text-sm text-muted">{t("Harga satu kursi Elf. Tanggal dan potongan promonya acak, tidak ada yang tahu sebelum muncul di sini.", "The price of one seat in the Elf. Promo dates and discounts are drawn at random, and show up here first.")}</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7 short:grid-cols-7">{list.map((d, i) => (
        <li key={d.day} data-day={d.day} data-kind={d.kind} data-off={d.promo?.off} className={clsx("relative flex flex-col rounded-md border-2 p-2", tone[d.kind], i ? "border-transparent" : "border-accent")}>
          <p className="flex flex-wrap items-baseline gap-x-1 leading-5"><b>{i ? name(d.day, { weekday: "short" }) : t("Hari ini", "Today")}</b><span className="text-sm">{name(d.day, { day: "numeric", month: "short" })}</span></p>
          <p className="grow text-xs leading-4">{t(...(d.holiday ?? days[d.kind].name))}</p><Fare d={d} kind="elf" />
          {d.promo && <span className="mt-1 inline-flex items-center gap-1 self-start rounded-pill bg-danger px-2 text-xs leading-5 font-bold text-on-danger"><Tag aria-hidden className="size-3" />−{percent(d.promo.off)}</span>}
        </li>))}</ul></section>
  );
}

/** S141 and S142. The travel business: the road with your vans on it, the fares of the day, every van, and the calendar with the promos. */
function TravelRoom({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), now = useNow(1000), [out, setOut] = useState<Outcome | null>(null), title = "Gembul Travel", s = state.travel;
  if (state.tutorial < TUTORIAL_DONE || state.level < TRAVEL.level) return <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={title}><p className="flex items-center justify-center gap-1.5 py-8 text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${TRAVEL.level}`, `Opens at level ${TRAVEL.level}`)}</p></GameWindow>;
  if (out?.travel) {
    const d = out.travel, gift = d.rank !== undefined ? ranks[d.rank] : null, row = (k: string, coins: number, credits = 0) => <div className="flex items-center justify-between gap-3 py-1"><dt>{k}</dt><dd className="flex gap-2">{coins < 0 ? <span className="font-bold tabular-nums">−{formatAmount(-coins, lang)}</span> : <Price amount={coins} currency="coins" />}{!!credits && <Price amount={credits} currency="credits" />}</dd></div>;
    return (
      <GameWindow open onOpenChange={(o) => !o && setOut(null)} size="sm" title={t("Hasil perjalanan", "What the trips brought")} footer={<Button onClick={() => setOut(null)}>{t("Kembali ke kantor", "Back to the office")}</Button>}>
        <div data-testid="travel-result" data-profit={d.profit}>
          {gift && <div data-rank={d.rank} className="anim-pop mb-3 rounded-md border-2 border-coins bg-warning-soft p-3 text-center"><b className="wide text-lg">{t(`Naik nama: ${gift.name[0]}!`, `A better name: ${gift.name[1]}!`)}</b><p className="text-sm">{t(`Ongkos semua travelmu sekarang +${Math.round((gift.fare - 1) * 100)}%.`, `All your fares are now +${Math.round((gift.fare - 1) * 100)}%.`)}</p></div>}
          <ul className="grid gap-2">{d.trips.map((x, i) => <li key={i} className="rounded-md bg-accent-soft p-2.5"><p className="flex flex-wrap items-center justify-between gap-x-3 font-bold"><span>{t(...cities[x.from])} → {t(...cities[across(x.from)])}</span><Price amount={profitOf(x)} currency="coins" /></p><p className="text-sm">{t(...stories[x.story].says)}</p></li>)}</ul>
          <dl className="mt-3 rounded-md bg-success-soft p-3">{row(t(`Ongkos ${d.riders} penumpang`, `Fares of ${d.riders} riders`), d.income)}{!!d.tips && row(t("Tip penumpang", "Tips"), d.tips)}{row(t("Bensin, tol, sopir", "Fuel, toll, driver"), -d.cost)}{gift && row(t("Hadiah nama baru", "Prize for the new name"), gift.coins, gift.credits)}<div className="mt-1 flex items-center justify-between border-t-2 border-surface pt-1.5 font-bold"><dt>{t("Total", "Total")}</dt><dd className="flex items-center gap-2"><span className="tabular-nums">{out.reward?.xp} XP</span><Price amount={out.reward?.coins ?? 0} currency="coins" /></dd></div></dl>
        </div></GameWindow>);
  }
  const list = calendar(s.seed, now), today = list[0], rank = rankOf(s.riders), next = ranks[rank + 1], inn = arrived(s, now), sum = inn.reduce((n, v) => n + profitOf(v.trip!), 0), rows: Record<CityId, number> = { jakarta: 0, bandung: 0 };
  // A van that came in stands at the far end until its money is taken; the others at the same stop line up behind it.
  const onRoad: RoadVan[] = s.vans.map((v) => { const x = v.trip, home = !!x && now >= x.end, stands = x ? (home ? across(v.at) : null) : v.at; return { id: v.id, kind: v.kind, to: v.at === "jakarta" ? "right" : "left", done: x ? Math.min(1, Math.max(0, (now - x.start) / (x.end - x.start))) : 0, back: stands ? (home ? 1 : -1) * rows[stands]++ : 0, moving: !!x && !home }; });
  const collect = async () => { const r = await act("collectVans", {}, "collect-vans"); if (r?.travel) { setOut(r); play(r.travel.rank !== undefined ? "prize" : "win"); } };
  const people = (c: CityId) => { const n = Math.floor(waiting(s, c, now) + 1e-6); return <p data-waiting={c} data-n={n} className={clsx("absolute top-1.5 rounded-md bg-hud px-2 py-0.5 text-on-hud md:top-2.5 md:px-3 md:py-1", c === "jakarta" ? "left-1.5 md:left-2.5" : "right-1.5 text-right md:right-2.5")}><b className="block leading-5">{t(...cities[c])}</b><span className="flex items-center gap-1 text-xs leading-4 md:text-sm"><Users aria-hidden className="size-3.5" />{t(`${n} menunggu`, `${n} waiting`)}</span></p>; };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={title}>
      <RoadPicture vans={onRoad} className="max-h-[46dvh] short:max-h-[62dvh]">{people("jakarta")}{people("bandung")}</RoadPicture>
      {inn.length > 0 && <div className="anim-pop mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-coins bg-warning-soft p-3"><p className="font-bold">{t(`${inn.length} travel sudah sampai`, `${inn.length} ${inn.length === 1 ? "van has" : "vans have"} arrived`)}</p><Button loading={pending === "collect-vans"} onClick={collect}>{t("Ambil hasil", "Collect")}<Price amount={sum} currency="coins" className="text-on-cta!" /></Button></div>}
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <section aria-label={t("Usahamu", "Your business")} className="flex items-center gap-3 rounded-lg border-3 border-surface bg-linear-to-br from-[#12808d] to-[#0a4d57] p-3 text-on-hud shadow-pop"><TravelIcon className="size-14 shrink-0" /><div className="min-w-0 grow"><p className="wide text-lg leading-6">{t(...ranks[rank].name)}</p><p className="font-semibold">{t(`${formatAmount(s.riders, lang)} penumpang`, `${formatAmount(s.riders, lang)} ${s.riders === 1 ? "rider" : "riders"}`)} · <span data-total={s.profit}>{t("untung", "profit")} {formatAmount(s.profit, lang)}</span></p>
          {next ? <><div className="mt-1.5 h-2.5 overflow-hidden rounded-pill bg-black/30"><div className="h-full rounded-pill bg-coins" style={{ width: `${((s.riders - ranks[rank].at) / (next.at - ranks[rank].at)) * 100}%` }} /></div><p className="mt-1 text-sm">{t(`${formatAmount(next.at - s.riders, lang)} penumpang lagi: ${next.name[0]}, ongkos +${Math.round((next.fare - 1) * 100)}%`, `${formatAmount(next.at - s.riders, lang)} more riders: ${next.name[1]}, fares +${Math.round((next.fare - 1) * 100)}%`)}</p></> : <p className="mt-1 text-sm">{t("Tidak ada travel yang lebih terkenal.", "No travel company is better known.")}</p>}</div></section>
        <section aria-label={t("Ongkos hari ini", "Fares today")} data-today={today.kind} className={clsx("rounded-lg p-3", tone[today.kind])}><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{t("Ongkos hari ini", "Fares today")}: {t(...(today.holiday ?? days[today.kind].name))}</h3>{today.promo && <span className="inline-flex items-center gap-1 rounded-pill bg-danger px-2.5 text-sm leading-6 font-bold text-on-danger"><Tag aria-hidden className="size-4" />{t(...today.promo.name)} −{percent(today.promo.off)}</span>}</div>
          <dl className="mt-1.5 grid grid-cols-2 gap-2">{(["elf", "hiace"] as const).map((k) => <div key={k} className="rounded-md bg-surface px-2.5 py-1.5"><dt className="text-sm">{kinds[k].name}</dt><dd><Fare d={today} kind={k} big /></dd></div>)}</dl>
          <p className="mt-1.5 text-sm">{today.promo ? t("Ongkosnya dipotong, jadi yang mau berangkat lebih banyak.", "The fare is cut, so more people want to go.") : today.kind === "work" ? t("Hari biasa: ongkos murah, penumpang datang pelan-pelan.", "A normal day: low fares, and people come slowly.") : t("Semua orang mau liburan: ongkos mahal, penumpang cepat datang.", "Everybody wants to get away: high fares, and people come quickly.")}</p></section>
      </div>
      <h3 className="mt-4 mb-2 text-lg font-bold">{t("Mobil travelmu", "Your vans")} {s.vans.length}/{spots.length}</h3>
      <ul className="grid gap-3 min-[26rem]:grid-cols-2 md:grid-cols-3 short:grid-cols-3">{s.vans.map((v) => <VanCard key={v.id} v={v} now={now} />)}<NextVan /></ul>
      <Calendar list={list} />
      <p className="mt-3 text-sm text-muted">{t(`Rutenya baru Jakarta–Bandung dan sebaliknya. Penumpang di setiap kota terkumpul sampai ${TRAVEL.queue} orang, juga waktu gamenya ditutup. Tanggal mengikuti waktu Jakarta (${wib(now).split("-").reverse().join("-")}).`, `The only route so far is Jakarta–Bandung and back. Up to ${TRAVEL.queue} people gather in each city, also while the game is closed. Dates follow the time of Jakarta (${wib(now)}).`)}</p>
    </GameWindow>
  );
}

/** The same window, or the offer for the land as long as it is not yours. */
export const TravelWindow = (p: Parameters<typeof TravelRoom>[0]) => <LandGate id="travel" onClose={p.onClose}><TravelRoom {...p} /></LandGate>;
