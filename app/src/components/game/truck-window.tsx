"use client";
import clsx from "clsx";
import { Check, ChevronLeft, ChevronRight, Clock, Lock, RefreshCw, TrendingUp } from "lucide-react";
import { useState } from "react";
import { DepotPicture, TruckPicture } from "@/components/ui/truck-art";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { TruckIcon } from "@/components/ui/game-icons";
import { CrowdSign } from "@/components/ui/crowd-sign";
import { GameWindow } from "@/components/ui/game-window";
import { crowdOf } from "@/game/crowd";
import { TUTORIAL_DONE, type Outcome } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { bodyName, HAUL, haulProfit, inGems, isBig, isFood, ROW, trucksBack, truckBays, truckJob, truckKinds, truckOffer, truckCount, truckOrders, truckRank, truckRanks, truckStep, truckStories, type Truck, type TruckOrder } from "@/game/trucks";
import { ShopTools, useShopName } from "./shop-corner";

/** The two ways to pay for a truck, coins or gems. Each needs a press of its own. */
function PayTwo({ price, tag, what, go, children }: { price: number; tag: string; what: [string, string]; go: (gems: boolean, tag: string) => Promise<unknown>; children: React.ReactNode }) {
  const { pending } = useGame(), { t } = useLang(), gems = inGems(price), pay = async (g: boolean) => { if (await go(g, tag)) play("prize"); };
  return <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5"><Button size="sm" loading={pending === tag} aria-label={t(`${what[0]}, ${price} koin`, `${what[1]}, ${price} coins`)} onClick={() => pay(false)}>{children}<Price amount={price} currency="coins" className="text-on-cta!" /></Button><span className="flex items-center gap-1.5 text-sm text-muted">{t("atau", "or")}<Button size="sm" variant="secondary" disabled={pending === tag} aria-label={t(`${what[0]}, ${gems} gems`, `${what[1]}, ${gems} gems`)} onClick={() => pay(true)}><Price amount={gems} currency="credits" /></Button></span></div>;
}

/** One truck: where it is, and the next car of the ladder. */
function CarCard({ c, now }: { c: Truck; now: number }) {
  const { act } = useGame(), { t, lang } = useLang(), step = truckStep(c.kind), k = truckKinds[step], next = truckKinds[step + 1], x = c.job, home = x && now >= x.end;
  return (
    <li data-card={c.id} data-kind={c.kind} data-state={home ? "in" : x ? "out" : "stands"} className="flex flex-col overflow-hidden rounded-lg border-2 border-line shadow-card">
      <div className="relative bg-linear-to-b from-sky to-surface-sunken px-3 pt-2"><TruckPicture kind={c.kind} body={c.body} className="mx-auto w-40 max-w-full short:w-28" /><span className="absolute top-2 left-2 rounded-pill bg-hud px-2 text-xs leading-5 font-bold text-on-hud">{t(`Truk ${c.id}`, `Truck ${c.id}`)}</span><span className="absolute top-2 right-2 rounded-pill bg-surface px-2 text-xs leading-5 font-bold">{t("Bayaran", "Pay")} ×{k.pay.toLocaleString(lang)}</span></div>
      <div className="flex grow flex-col gap-2 p-3"><h4 className="font-bold">{k.name}</h4>
        {x ? <><p className="text-sm font-semibold">{t(...truckJob(x.job).name)}</p><p className="text-sm">{t("Untung", "Profit")} <Price amount={haulProfit(x) - (home ? 0 : x.tip)} currency="coins" /></p>
          {home ? <p className="mt-auto flex items-center gap-1.5 rounded-md bg-success-soft px-2 py-1.5 font-bold"><Check aria-hidden className="size-5" strokeWidth={3} />{t("Sudah kembali", "It is back")}</p>
            : <div className="mt-auto"><div className="h-2.5 overflow-hidden rounded-pill bg-surface-sunken"><div className="h-full rounded-pill bg-accent" style={{ width: `${Math.min(100, ((now - x.start) / (x.end - x.start)) * 100)}%` }} /></div><p className="mt-1 flex items-center gap-1 text-sm tabular-nums"><Clock aria-hidden className="size-4" />{t("Kembali dalam", "Back in")} {formatTime((x.end - now) / 1000, lang)}</p></div>}
        </> : <><p className="text-sm text-muted">{t(...k.says)}</p>
          {next ? <div className="mt-auto flex items-center gap-2 lg:flex-col lg:text-center rounded-md bg-accent-soft p-2"><TruckPicture kind={next.id} className="w-16 shrink-0" /><div className="min-w-0 grow"><p className="text-sm leading-4 font-bold">{next.name}</p>
            <PayTwo price={next.price} tag={`truck-up-${c.id}`} what={[`Ganti truk ${c.id} jadi ${next.name}`, `Trade truck ${c.id} for a ${next.name}`]} go={(gems, tag) => act("upgradeTruck", { car: c.id, to: next.id, gems }, tag)}><TrendingUp aria-hidden className="size-4" />{t("Ganti", "Trade up")}</PayTwo></div></div>
            : <p className="mt-auto rounded-md bg-warning-soft px-2 py-1.5 text-sm font-bold">{t("Truk terbaik di kota", "The best truck in town")}</p>}</>}
      </div>
    </li>
  );
}

/** The next free place in the yard. The very first one is the capital the business starts with. */
function NextCar() {
  const { state, act } = useGame(), { t } = useLang(), n = state.fleet.cars.length, x = truckBays[n]; if (!x) return null;
  return (
    <li data-next={n + 1} className="flex flex-col items-center justify-center gap-2 rounded-lg border-3 border-dashed border-line-input p-3 text-center"><TruckPicture kind="l300" className="w-36" /><h4 className="font-bold">{t(`Tambah truk ke-${n + 1}`, `Add truck number ${n + 1}`)}</h4>
      <PayTwo price={x} tag="buy-truck" what={["Beli Colt L300", "Buy a Colt L300"]} go={(gems, tag) => act("buyTruck", { to: n + 1, gems }, tag)}>{t("Beli", "Buy")}</PayTwo></li>
  );
}

/** One request, with a button for every kind of truck that stands still and may do it: with twenty trucks a button for each would be too many. */
function Order({ o, pick, free }: { o: TruckOrder; pick: number; free: Truck[] }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), a = state.fleet, j = truckJob(o.job), able = free.filter((c, i) => truckOffer(a, c, o).able && free.findIndex((x) => x.kind === c.kind) === i).sort((x, y) => truckStep(y.kind) - truckStep(x.kind)), shown = able[0]?.kind ?? truckKinds[Math.max(j.need, a.top)].id, long = j.min >= 60 ? t(`${(j.min / 60).toLocaleString("id")} jam`, `${j.min / 60} ${j.min === 60 ? "hour" : "hours"}`) : t(`${j.min} menit`, `${j.min} minutes`);
  return (
    <li data-order={o.job} data-body={j.body} className="flex flex-col gap-1.5 rounded-lg border-2 border-line p-3 shadow-card"><div className={clsx("relative -mx-3 -mt-3 rounded-t-md bg-linear-to-b px-3", isFood(j.body) ? "from-warning-soft to-accent-soft" : "from-sky to-surface-sunken")}><TruckPicture kind={shown} body={j.body} className="mx-auto w-36 short:w-24" /><span className="absolute bottom-1 left-2 rounded-pill bg-hud px-2 text-xs leading-5 font-bold text-on-hud">{t(...bodyName(j.body, isBig(shown)))}</span></div><div className="flex items-start justify-between gap-2"><h4 className="leading-5 font-bold">{t(...j.name)}</h4><span className="flex shrink-0 items-center gap-1 rounded-pill bg-surface-sunken px-2 text-sm leading-6 font-semibold"><Clock aria-hidden className="size-4" />{long}</span></div>
      <p className="grow text-sm text-muted">{t(...j.says)}</p>
      <p className="text-sm">{isFood(j.body) ? t("Solar, kru, dan bahan", "Fuel, crew and supplies") : t("Solar dan kru", "Fuel and crew")} −{formatAmount(j.cost, lang)}{j.need > 0 && <> · {t(`minimal ${truckKinds[j.need].name}`, `at least a ${truckKinds[j.need].name}`)}</>}</p>
      {able.map((c) => { const f = truckOffer(a, c, o); return <Button key={c.id} size="sm" loading={pending === `haul-${pick}-${c.id}`} aria-label={t(`Sewakan truk ${c.id}, ${truckKinds[truckStep(c.kind)].name}: ${j.name[0]}, untung ${f.profit} koin`, `Rent out truck ${c.id}, ${truckKinds[truckStep(c.kind)].name}: ${j.name[1]}, ${f.profit} coins of profit`)} onClick={async () => { if (await act("rentTruck", { n: a.n, pick, car: c.id }, `haul-${pick}-${c.id}`)) play("shift"); }}>{t(`Sewakan truk ${c.id}`, `Rent out truck ${c.id}`)}<Price amount={f.profit} currency="coins" className="text-on-cta!" /></Button>; })}
      {!able.length && <p className="flex items-center gap-1.5 rounded-md bg-surface-sunken px-2 py-1.5 text-sm font-semibold"><Lock aria-hidden className="size-4 shrink-0" />{a.cars.some((c) => truckStep(c.kind) >= j.need) ? t("Truknya sedang keluar", "The truck is out") : t(`Butuh ${truckKinds[j.need].name}`, `Needs a ${truckKinds[j.need].name}`)}</p>}
    </li>
  );
}

/** S146 and S147. Nadh Truck: the yard with your trucks, what people want to rent them for, every truck, and the ladder up to the UD. */
export function TruckWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), now = useNow(1000), [out, setOut] = useState<Outcome | null>(null), title = useShopName("truck"), a = state.fleet, crowd = crowdOf("truck", a.seed, now), [page, setPage] = useState(0);
  if (state.tutorial < TUTORIAL_DONE || state.level < HAUL.level) return <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={title}><p className="flex items-center justify-center gap-1.5 py-8 text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${HAUL.level}`, `Opens at level ${HAUL.level}`)}</p></GameWindow>;
  if (out?.fleet) {
    const d = out.fleet, gift = d.rank !== undefined ? truckRanks[d.rank] : null, row = (k: string, coins: number, credits = 0) => <div className="flex items-center justify-between gap-3 py-1"><dt>{k}</dt><dd className="flex gap-2">{coins < 0 ? <span className="font-bold tabular-nums">−{formatAmount(-coins, lang)}</span> : <Price amount={coins} currency="coins" />}{!!credits && <Price amount={credits} currency="credits" />}</dd></div>;
    return (
      <GameWindow open onOpenChange={(o) => !o && setOut(null)} size="sm" title={t("Hasil sewa", "What the rentals brought")} footer={<Button onClick={() => setOut(null)}>{t(`Kembali ke ${title}`, `Back to ${title}`)}</Button>}>
        <div data-testid="truck-result" data-profit={d.profit}>
          {gift && <div data-rank={d.rank} className="anim-pop mb-3 rounded-md border-2 border-coins bg-warning-soft p-3 text-center"><b className="wide text-lg">{t(`Naik nama: ${gift.name[0]}!`, `A better name: ${gift.name[1]}!`)}</b><p className="text-sm">{t(`Bayaran semua trukmu sekarang +${Math.round((gift.pay - 1) * 100)}%.`, `All your trucks now earn +${Math.round((gift.pay - 1) * 100)}%.`)}</p></div>}
          <ul className="grid gap-2">{d.rentals.map((x) => <li key={x.car} className="rounded-md bg-accent-soft p-2.5"><p className="flex flex-wrap items-center justify-between gap-x-3 font-bold"><span>{t(`Truk ${x.car}`, `Truck ${x.car}`)}: {t(...truckJob(x.job).name)}</span><Price amount={haulProfit(x)} currency="coins" /></p><p className="text-sm">{t(...truckStories[x.story].says)}</p></li>)}</ul>
          <dl className="mt-3 rounded-md bg-success-soft p-3">{row(t("Uang sewa", "Rent"), d.pay)}{!!d.tips && row(t("Tip", "Tips"), d.tips)}{row(t("Solar, kru, dan bahan", "Fuel, crew and supplies"), -d.cost)}{gift && row(t("Hadiah nama baru", "Prize for the new name"), gift.coins, gift.credits)}<div className="mt-1 flex items-center justify-between border-t-2 border-surface pt-1.5 font-bold"><dt>{t("Total", "Total")}</dt><dd className="flex items-center gap-2"><span className="tabular-nums">{out.reward?.xp} XP</span><Price amount={out.reward?.coins ?? 0} currency="coins" /></dd></div></dl>
        </div></GameWindow>);
  }
  const rank = truckRank(a.rentals), next = truckRanks[rank + 1], back = trucksBack(a, now), sum = back.reduce((n, c) => n + haulProfit(c.job!), 0), free = a.cars.filter((c) => !c.job), best = Math.max(-1, ...a.cars.map((c) => truckStep(c.kind)));
  const pages = Math.ceil(Math.min(truckBays.length, a.cars.length + 1) / ROW), at = Math.min(page, pages - 1), from = at * ROW, shown = a.cars.slice(from, from + ROW);
  const collect = async () => { const r = await act("collectTrucks", {}, "collect-trucks"); if (r?.fleet) { setOut(r); play(r.fleet.rank !== undefined ? "prize" : "win"); } };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={title} tools={<ShopTools id="truck" />}>
      <DepotPicture sign={state.names.truck} first={from + 1} cars={shown.map((c) => (!c.job || now >= c.job.end ? { kind: c.kind, body: c.body } : null))} />
      {!a.rentals && a.cars.every((c) => !c.job) && <p className="anim-pop mt-3 rounded-lg border-2 border-coins bg-warning-soft p-3 font-semibold">{t("Gudangnya siap, dan Colt L300 pertamamu sudah menunggu. Sewakan dulu, lalu ganti ke truk yang lebih besar kalau koin atau gemsnya cukup.", "The warehouse is ready, and your first Colt L300 is waiting. Rent it out, and trade up to a bigger truck once you have the coins or the gems.")}</p>}
      {back.length > 0 && <div className="anim-pop mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-coins bg-warning-soft p-3"><p className="font-bold">{t(`${back.length} truk sudah kembali`, `${back.length} ${back.length === 1 ? "truck is" : "trucks are"} back`)}</p><Button loading={pending === "collect-trucks"} onClick={collect}>{t("Ambil hasil", "Collect")}<Price amount={sum} currency="coins" className="text-on-cta!" /></Button></div>}
      <section aria-label={t("Usahamu", "Your business")} className="mt-3 flex items-center gap-3 rounded-lg border-3 border-surface bg-linear-to-br from-[#ff8a1c] to-[#b8480a] p-3 text-on-hud shadow-pop"><TruckIcon className="size-14 shrink-0" /><div className="min-w-0 grow"><p className="wide text-lg leading-6">{t(...truckRanks[rank].name)}</p><p className="font-semibold">{t(`${formatAmount(a.rentals, lang)} kali disewa`, `Rented out ${formatAmount(a.rentals, lang)} ${a.rentals === 1 ? "time" : "times"}`)} · <span data-total={a.profit}>{t("untung", "profit")} {formatAmount(a.profit, lang)}</span></p>
        {next ? <><div className="mt-1.5 h-2.5 overflow-hidden rounded-pill bg-black/30"><div className="h-full rounded-pill bg-coins" style={{ width: `${((a.rentals - truckRanks[rank].at) / (next.at - truckRanks[rank].at)) * 100}%` }} /></div><p className="mt-1 text-sm">{t(`${next.at - a.rentals} kali lagi: ${next.name[0]}, bayaran +${Math.round((next.pay - 1) * 100)}%`, `${next.at - a.rentals} more: ${next.name[1]}, pay +${Math.round((next.pay - 1) * 100)}%`)}</p></> : <p className="mt-1 text-sm">{t("Tidak ada truk yang lebih disegani.", "No truck is respected more.")}</p>}</div></section>
      <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">{t("Trukmu", "Your trucks")} {a.cars.length}/{truckBays.length}</h3>
        {pages > 1 && <div data-page={at + 1} className="flex items-center gap-2"><Button size="sm" variant="secondary" disabled={!at} aria-label={t("Truk sebelumnya", "Earlier trucks")} onClick={() => setPage(at - 1)}><ChevronLeft aria-hidden className="size-5" /></Button><span className="text-sm font-bold tabular-nums">{t("Halaman", "Page")} {at + 1}/{pages}</span><Button size="sm" variant="secondary" disabled={at === pages - 1} aria-label={t("Truk berikutnya", "More trucks")} onClick={() => setPage(at + 1)}><ChevronRight aria-hidden className="size-5" /></Button></div>}</div>
      <ul className="grid gap-3 min-[34rem]:grid-cols-2 lg:grid-cols-4 short:grid-cols-2">{shown.map((c) => <CarCard key={c.id} c={c} now={now} />)}{at === pages - 1 && shown.length < ROW && <NextCar />}</ul>
      <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">{t("Yang mau menyewa", "Who wants to rent")}</h3><Button size="sm" variant="secondary" loading={pending === "pass-trucks"} onClick={() => act("passTrucks", { n: a.n }, "pass-trucks")}><RefreshCw aria-hidden className="size-4" />{t("Cari yang lain", "Look for others")}</Button></div>
      <CrowdSign id="truck" at={(x) => crowdOf("truck", a.seed, x)} now={now} pays className="mb-3" />
      <ul className="grid gap-3 min-[34rem]:grid-cols-2 lg:grid-cols-4 short:grid-cols-2">{truckOrders(a, crowd).slice(0, truckCount[crowd]).map((o, i) => <Order key={`${a.n}-${o.job}`} o={o} pick={i} free={free} />)}</ul>
      <section aria-label={t("Tangga truk", "The ladder")} className="mt-4"><h3 className="text-lg font-bold">{t("Dari Colt L300 sampai UD Trucks", "From the Colt L300 to the UD")}</h3><p className="mb-2 text-sm text-muted">{t("Setiap truk diganti selangkah demi selangkah. Truk yang lebih besar dibayar lebih mahal dan boleh ambil pesanan yang lebih besar.", "Every truck goes up one step at a time. A bigger truck is paid more, and may take bigger requests.")}</p>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-7 short:grid-cols-7">{truckKinds.map((k, i) => <li key={k.id} data-step={k.id} data-owned={i <= best} className={clsx("flex flex-col items-center rounded-md border-2 p-2 text-center", i <= best ? "border-success bg-success-soft" : "border-line")}><TruckPicture kind={k.id} className="-mt-5 w-full max-w-32" /><b className="text-sm leading-4">{k.name}</b><span className="grow text-sm">×{k.pay.toLocaleString(lang)}</span>{i <= best ? <span className="flex items-center gap-1 text-sm font-bold"><Check aria-hidden className="size-4" strokeWidth={3} />{t("Punya", "Yours")}</span> : <span className="flex flex-wrap justify-center gap-x-2"><Price amount={k.price} currency="coins" /><Price amount={inGems(k.price)} currency="credits" /></span>}</li>)}</ol></section>
      <p className="mt-3 text-sm text-muted">{t("Truk tetap bekerja waktu gamenya ditutup. Uangnya menunggu sampai kamu ambil.", "Trucks keep working while the game is closed. The money waits until you collect it.")}</p>
    </GameWindow>
  );
}
