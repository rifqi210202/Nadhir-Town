"use client";
import clsx from "clsx";
import { Check, ChevronLeft, ChevronRight, Clock, Lock, MapPin, Plus, RefreshCw, TrendingUp } from "lucide-react";
import { useState } from "react";
import { AngkotPicture, AngkotYard, FuelBadge } from "@/components/ui/angkot-art";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { AngkotIcon } from "@/components/ui/game-icons";
import { CrowdSign } from "@/components/ui/crowd-sign";
import { GameWindow } from "@/components/ui/game-window";
import { ANGKOT, angkotJob, angkotKinds, angkotModel, angkotOffer, angkotOrders, angkotRank, angkotRanks, angkotRoute, angkotShown, angkotsBack, angkotStories, areaName, newAngkotPrice, PAGE, runProfit, tradePrice, wayOf, type Angkot, type AngkotJobId, type AngkotOrder, type Fuel, type RouteId } from "@/game/angkot";
import { crowdOf } from "@/game/crowd";
import { TUTORIAL_DONE, type Outcome } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { inGems } from "@/game/trucks";
import { ShopTools, useShopName } from "./shop-corner";

/** Where it drives, how often, and in which town. */
function Way({ job, route }: { job: AngkotJobId; route: RouteId }) {
  const { t } = useLang(), r = angkotRoute(route), { trips, km } = wayOf(angkotJob(job), r);
  return <p data-route={route} data-area={r.area} className="flex items-start gap-1 text-sm"><MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" /><span><b>{r.from} – {r.to}</b><br />{t(...areaName[r.area])} · {trips > 1 ? t(`${trips} rit, ${km} km`, `${trips} trips, ${km} km`) : `${km} km`}</span></p>;
}

/** One angkot of yours: what it does, and the way to a better model. */
function CarCard({ c, now, onTrade }: { c: Angkot; now: number; onTrade: () => void }) {
  const { t, lang } = useLang(), k = angkotModel(c.kind), x = c.job, home = x && now >= x.end, better = angkotKinds.some((m) => tradePrice(c.kind, m.id) > 0);
  return (
    <li data-card={c.id} data-kind={c.kind} data-state={home ? "in" : x ? "out" : "stands"} className="flex flex-col overflow-hidden rounded-lg border-2 border-line shadow-card">
      <div className="relative bg-linear-to-b from-sky to-surface-sunken px-3 pt-6"><AngkotPicture kind={c.kind} className="mx-auto w-40 max-w-full short:w-28" /><span className="absolute top-2 left-2 rounded-pill bg-hud px-2 text-xs leading-5 font-bold text-on-hud">Angkot {c.id}</span><FuelBadge fuel={k.fuel} className="absolute top-2 right-2" /></div>
      <div className="flex grow flex-col gap-2 p-3"><h4 className="leading-5 font-bold">{k.name}</h4><p className="text-sm">{t("Bayaran", "Pay")} ×{k.pay.toLocaleString(lang)} · {t(`${k.seats} kursi`, `${k.seats} seats`)}</p>
        {x ? <><p className="text-sm font-semibold">{t(...angkotJob(x.job).name)}</p><Way job={x.job} route={x.route} /><p className="text-sm">{t("Untung", "Profit")} <Price amount={runProfit(x) - (home ? 0 : x.tip)} currency="coins" /></p>
          {home ? <p className="mt-auto flex items-center gap-1.5 rounded-md bg-success-soft px-2 py-1.5 font-bold"><Check aria-hidden className="size-5" strokeWidth={3} />{t("Sudah kembali", "It is back")}</p>
            : <div className="mt-auto"><div className="h-2.5 overflow-hidden rounded-pill bg-surface-sunken"><div className="h-full rounded-pill bg-accent" style={{ width: `${Math.min(100, ((now - x.start) / (x.end - x.start)) * 100)}%` }} /></div><p className="mt-1 flex items-center gap-1 text-sm tabular-nums"><Clock aria-hidden className="size-4" />{t("Disewa, kembali dalam", "Rented out, back in")} {formatTime((x.end - now) / 1000, lang)}</p></div>}
        </> : <><p className="text-sm text-muted">{t(...k.says)}</p>
          {better ? <Button size="sm" variant="secondary" className="mt-auto" aria-label={t(`Tukar tambah angkot ${c.id}`, `Trade up angkot ${c.id}`)} onClick={onTrade}><TrendingUp aria-hidden className="size-4" />{t("Tukar tambah", "Trade up")}</Button> : <p className="mt-auto rounded-md bg-warning-soft px-2 py-1.5 text-sm font-bold">{t("Angkot terbaik di kota", "The best angkot in town")}</p>}</>}
      </div>
    </li>
  );
}

/** One request, with a button for the three models that earn the most with it. The others are one press away. */
function Order({ o, pick, free }: { o: AngkotOrder; pick: number; free: Angkot[] }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), [all, setAll] = useState(false), a = state.angkot, j = angkotJob(o.job), can = (c: Angkot) => angkotOffer(a, c.kind, o), able = free.filter((c, i) => can(c).able && free.findIndex((x) => x.kind === c.kind) === i).sort((x, y) => can(y).profit - can(x).profit);
  const long = j.min >= 60 ? t(`${(j.min / 60).toLocaleString("id")} jam`, `${j.min / 60} ${j.min === 60 ? "hour" : "hours"}`) : t(`${j.min} menit`, `${j.min} minutes`), wants = j.ev ? t("Khusus angkot listrik", "Electric angkots only") : j.max ? t(`Hanya angkot tua, tingkat ${j.max === 1 ? "1" : `1–${j.max}`}`, `Old ones only, tier ${j.max === 1 ? "1" : `1–${j.max}`}`) : j.need > 1 ? t(`Minimal tingkat ${j.need}`, `Tier ${j.need} or better`) : t("Semua angkot boleh", "Any angkot will do");
  return (
    <li data-order={o.job} data-ev={j.ev} className={clsx("flex flex-col gap-1.5 rounded-lg border-2 p-3 shadow-card", j.ev ? "border-success bg-success-soft" : "border-line")}><div className="flex items-start justify-between gap-2"><h4 className="leading-5 font-bold">{t(...j.name)}</h4><span className="flex shrink-0 items-center gap-1 rounded-pill bg-surface-sunken px-2 text-sm leading-6 font-semibold"><Clock aria-hidden className="size-4" />{long}</span></div>
      <Way job={o.job} route={o.route} /><p className="grow text-sm text-muted">{t(...j.says)}</p>
      <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">{j.ev && <FuelBadge fuel="ev" />}{wants}</p>
      {(all ? able : able.slice(0, 3)).map((c) => { const f = can(c), k = angkotModel(c.kind), ev = k.fuel === "ev"; return <div key={c.id}><Button size="sm" className="w-full" loading={pending === `angkot-${pick}-${c.id}`} aria-label={t(`Sewakan angkot ${c.id}, ${k.name}: ${j.name[0]}, untung ${f.profit} koin`, `Rent out angkot ${c.id}, ${k.name}: ${j.name[1]}, ${f.profit} coins of profit`)} onClick={async () => { if (await act("rentAngkot", { n: a.n, pick, car: c.id }, `angkot-${pick}-${c.id}`)) play("shift"); }}>{t(`Sewakan ${c.id}`, `Rent out ${c.id}`)}<Price amount={f.profit} currency="coins" className="text-on-cta!" /></Button><p className="mt-0.5 text-center text-xs text-muted">{k.name}: {ev ? t(`listrik ${f.kwh} kWh −${formatAmount(f.cost, lang)}, bonus hijau +${ANGKOT.green * 100}%`, `power ${f.kwh} kWh −${formatAmount(f.cost, lang)}, green bonus +${ANGKOT.green * 100}%`) : t(`bensin −${formatAmount(f.cost, lang)}`, `gasoline −${formatAmount(f.cost, lang)}`)}</p></div>; })}
      {!all && able.length > 3 && <Button size="sm" variant="secondary" onClick={() => setAll(true)}>{t(`${able.length - 3} model lain`, `${able.length - 3} other models`)}</Button>}
      {!able.length && <p className="flex items-center gap-1.5 rounded-md bg-surface-sunken px-2 py-1.5 text-sm font-semibold"><Lock aria-hidden className="size-4 shrink-0" />{a.cars.some((c) => can(c).able) ? t("Angkotnya sedang keluar", "The angkot is out") : t("Belum punya angkot yang cocok", "You have no angkot for this yet")}</p>}
    </li>
  );
}

/** All nineteen models: to buy one for the next free place, or, with `car`, to trade that one up. Coins and gems each need a press of their own. */
function Showroom({ car, onDone }: { car?: Angkot; onDone: () => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), [fuel, setFuel] = useState<Fuel | "all">("all"), a = state.angkot, n = a.cars.length;
  const buy = async (id: (typeof angkotKinds)[number]["id"], gems: boolean, tag: string) => { const ok = car ? await act("upgradeAngkot", { car: car.id, from: car.kind, to: id, gems }, tag) : await act("buyAngkot", { to: n + 1, kind: id, gems }, tag); if (ok) { play("prize"); onDone(); } };
  return (
    <>
      <p className="mb-2">{car ? t(`Angkot ${car.id}, ${angkotModel(car.kind).name}, dihitung penuh. Kamu hanya membayar selisihnya.`, `Angkot ${car.id}, a ${angkotModel(car.kind).name}, counts in full. You pay only the difference.`) : t(`Untuk tempat ke-${n + 1} dari ${ANGKOT.most}. Harganya sudah termasuk tempatnya. Bayar dengan koin atau gems.`, `For place ${n + 1} of ${ANGKOT.most}, which is in the price. Pay with coins or with gems.`)}</p>
      <fieldset className="mb-3 flex flex-wrap gap-2"><legend className="sr-only">{t("Tenaga", "Runs on")}</legend>{([["all", t("Semua", "All")], ["bensin", t("Bensin", "Gasoline")], ["ev", t("Listrik", "Electric")]] as const).map(([id, name]) => <label key={id} className="relative flex h-11 cursor-pointer items-center rounded-pill border-2 border-line-input bg-surface px-3 text-sm font-bold text-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"><input type="radio" name="angkot-fuel" className="sr-only" checked={fuel === id} onChange={() => setFuel(id)} />{name}</label>)}</fieldset>
      <ul className="grid gap-3 min-[34rem]:grid-cols-2 lg:grid-cols-4 short:grid-cols-3">{angkotKinds.filter((k) => fuel === "all" || k.fuel === fuel).map((k) => { const price = car ? tradePrice(car.kind, k.id) : newAngkotPrice(n, k.id), have = a.cars.filter((c) => c.kind === k.id).length, tag = `angkot-buy-${k.id}`; if (price <= 0) return null; return (
        <li key={k.id} data-model={k.id} className="flex flex-col overflow-hidden rounded-lg border-2 border-line shadow-card"><div className="relative bg-linear-to-b from-sky to-surface-sunken px-3 pt-6"><AngkotPicture kind={k.id} className="mx-auto w-40 max-w-full short:w-28" /><span className="absolute top-2 left-2 rounded-pill bg-hud px-2 text-xs leading-5 font-bold text-on-hud">{t(`Tingkat ${k.tier}`, `Tier ${k.tier}`)}</span><FuelBadge fuel={k.fuel} className="absolute top-2 right-2" /></div>
          <div className="flex grow flex-col gap-1.5 p-3"><h4 className="leading-5 font-bold">{k.name}</h4><p className="text-sm">{t("Bayaran", "Pay")} ×{k.pay.toLocaleString(lang)} · {t(`${k.seats} kursi`, `${k.seats} seats`)}{have > 0 && <> · <b>{t(`punya ${have}`, `${have} owned`)}</b></>}</p><p className="grow text-sm text-muted">{t(...k.says)}</p>
            <Button size="sm" loading={pending === tag} aria-label={t(`Beli ${k.name}, ${price} koin`, `Buy a ${k.name}, ${price} coins`)} onClick={() => buy(k.id, false, tag)}>{car ? t("Tukar", "Trade") : t("Beli", "Buy")}<Price amount={price} currency="coins" className="text-on-cta!" /></Button>
            <Button size="sm" variant="secondary" disabled={pending === tag} aria-label={t(`Beli ${k.name}, ${inGems(price)} gems`, `Buy a ${k.name}, ${inGems(price)} gems`)} onClick={() => buy(k.id, true, tag)}>{t("atau", "or")}<Price amount={inGems(price)} currency="credits" /></Button></div></li>); })}</ul>
    </>
  );
}

/** S153 and S154. The Angkot Garage: the yard, what people want, every angkot of yours, and the showroom with all models. */
export function AngkotWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), now = useNow(1000), [out, setOut] = useState<Outcome | null>(null), [shop, setShop] = useState<{ car?: number } | null>(null), [page, setPage] = useState(0), title = useShopName("angkot"), a = state.angkot, crowd = crowdOf("angkot", a.seed, now), requests = angkotOrders(a, crowd);
  if (state.tutorial < TUTORIAL_DONE || state.level < ANGKOT.level) return <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={title}><p className="flex items-center justify-center gap-1.5 py-8 text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${ANGKOT.level}`, `Opens at level ${ANGKOT.level}`)}</p></GameWindow>;
  if (out?.angkot) {
    const d = out.angkot, gift = d.rank !== undefined ? angkotRanks[d.rank] : null, row = (k: string, coins: number, credits = 0) => <div className="flex items-center justify-between gap-3 py-1"><dt>{k}</dt><dd className="flex gap-2">{coins < 0 ? <span className="font-bold tabular-nums">−{formatAmount(-coins, lang)}</span> : <Price amount={coins} currency="coins" />}{!!credits && <Price amount={credits} currency="credits" />}</dd></div>;
    return (
      <GameWindow open onOpenChange={(o) => !o && setOut(null)} size="sm" title={t("Hasil sewa", "What the rentals brought")} footer={<Button onClick={() => setOut(null)}>{t(`Kembali ke ${title}`, `Back to ${title}`)}</Button>}>
        <div data-testid="angkot-result" data-profit={d.profit}>
          {gift && <div data-rank={d.rank} className="anim-pop mb-3 rounded-md border-2 border-coins bg-warning-soft p-3 text-center"><b className="wide text-lg">{t(`Naik nama: ${gift.name[0]}!`, `A better name: ${gift.name[1]}!`)}</b><p className="text-sm">{t(`Bayaran semua angkotmu sekarang +${Math.round((gift.pay - 1) * 100)}%.`, `All your angkots now earn +${Math.round((gift.pay - 1) * 100)}%.`)}</p></div>}
          <ul className="grid gap-2">{d.rentals.map((x) => { const r = angkotRoute(x.route); return <li key={x.car} className="rounded-md bg-accent-soft p-2.5"><p className="flex flex-wrap items-center justify-between gap-x-3 font-bold"><span>Angkot {x.car}: {t(...angkotJob(x.job).name)}</span><Price amount={runProfit(x)} currency="coins" /></p><p className="text-sm">{r.from} – {r.to}. {t(...angkotStories[x.story].says)}</p></li>; })}</ul>
          <dl className="mt-3 rounded-md bg-success-soft p-3">{row(t("Uang sewa", "Rent"), d.pay)}{!!d.tips && row(t("Tip", "Tips"), d.tips)}{row(t("Bensin dan listrik", "Gasoline and power"), -d.cost)}{gift && row(t("Hadiah nama baru", "Prize for the new name"), gift.coins, gift.credits)}<div className="mt-1 flex items-center justify-between border-t-2 border-surface pt-1.5 font-bold"><dt>{t("Total", "Total")}</dt><dd className="flex items-center gap-2"><span className="tabular-nums">{out.reward?.xp} XP</span><Price amount={out.reward?.coins ?? 0} currency="coins" /></dd></div></dl>
        </div></GameWindow>);
  }
  if (shop) return <GameWindow key="shop" open onOpenChange={(o) => !o && setShop(null)} size="xl" title={shop.car ? t(`Tukar tambah angkot ${shop.car}`, `Trade up angkot ${shop.car}`) : t("Tambah angkot", "Add an angkot")} footer={<Button variant="secondary" onClick={() => setShop(null)}>{t("Kembali", "Back")}</Button>}><Showroom car={a.cars.find((c) => c.id === shop.car)} onDone={() => setShop(null)} /></GameWindow>;
  const rank = angkotRank(a.rentals), next = angkotRanks[rank + 1], back = angkotsBack(a, now), sum = back.reduce((n, c) => n + runProfit(c.job!), 0), free = a.cars.filter((c) => !c.job), room = a.cars.length < ANGKOT.most;
  const pages = Math.ceil(Math.min(ANGKOT.most, a.cars.length + 1) / PAGE), at = Math.min(page, pages - 1), from = at * PAGE, shown = a.cars.slice(from, from + PAGE);
  const collect = async () => { const r = await act("collectAngkots", {}, "collect-angkots"); if (r?.angkot) { setOut(r); play(r.angkot.rank !== undefined ? "prize" : "win"); } };
  return (
    <GameWindow key="yard" open onOpenChange={(o) => !o && onClose()} size="xl" title={title} tools={<ShopTools id="angkot" />}>
      <AngkotYard sign={state.names.angkot} first={from + 1} cars={shown.map((c) => (!c.job || now >= c.job.end ? c.kind : null))} />
      {!a.rentals && a.cars.every((c) => !c.job) && <p className="anim-pop mt-3 rounded-lg border-2 border-coins bg-warning-soft p-3 font-semibold">{t("Garasinya siap, dan Oplet Morris pertamamu sudah menunggu. Pilih penyewa di bawah, lalu tambah angkot kalau koin atau gemsnya cukup.", "The garage is ready, and your first Morris oplet is waiting. Pick a renter below, and add more angkots once you have the coins or the gems.")}</p>}
      {back.length > 0 && <div className="anim-pop mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-coins bg-warning-soft p-3"><p className="font-bold">{t(`${back.length} angkot sudah kembali`, `${back.length} ${back.length === 1 ? "angkot is" : "angkots are"} back`)}</p><Button loading={pending === "collect-angkots"} onClick={collect}>{t("Ambil hasil", "Collect")}<Price amount={sum} currency="coins" className="text-on-cta!" /></Button></div>}
      <section aria-label={t("Usahamu", "Your business")} className="mt-3 flex items-center gap-3 rounded-lg border-3 border-surface bg-linear-to-br from-[#1f9d63] to-[#0b5a3b] p-3 text-on-hud shadow-pop"><AngkotIcon className="size-14 shrink-0" /><div className="min-w-0 grow"><p className="wide text-lg leading-6">{t(...angkotRanks[rank].name)}</p><p className="font-semibold">{t(`${formatAmount(a.rentals, lang)} kali disewa`, `Rented out ${formatAmount(a.rentals, lang)} ${a.rentals === 1 ? "time" : "times"}`)} · <span data-total={a.profit}>{t("untung", "profit")} {formatAmount(a.profit, lang)}</span></p>
        {next ? <><div className="mt-1.5 h-2.5 overflow-hidden rounded-pill bg-black/30"><div className="h-full rounded-pill bg-coins" style={{ width: `${((a.rentals - angkotRanks[rank].at) / (next.at - angkotRanks[rank].at)) * 100}%` }} /></div><p className="mt-1 text-sm">{t(`${next.at - a.rentals} kali lagi: ${next.name[0]}, bayaran +${Math.round((next.pay - 1) * 100)}%`, `${next.at - a.rentals} more: ${next.name[1]}, pay +${Math.round((next.pay - 1) * 100)}%`)}</p></> : <p className="mt-1 text-sm">{t("Semua orang di terminal mengenalmu.", "Everybody at the terminal knows you.")}</p>}</div></section>
      <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">{t("Yang mau menyewa", "Who wants to rent")}</h3><Button size="sm" variant="secondary" loading={pending === "pass-angkots"} onClick={() => act("passAngkots", { n: a.n }, "pass-angkots")}><RefreshCw aria-hidden className="size-4" />{t("Cari yang lain", "Look for others")}</Button></div>
      <CrowdSign id="angkot" at={(x) => crowdOf("angkot", a.seed, x)} now={now} pays className="mb-3" />
      <ul className="grid gap-3 min-[34rem]:grid-cols-2 lg:grid-cols-4 short:grid-cols-2">{angkotShown[crowd].map((i) => <Order key={`${a.n}-${requests[i].job}`} o={requests[i]} pick={i} free={free} />)}</ul>
      <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">{t("Angkotmu", "Your angkots")} {a.cars.length}/{ANGKOT.most}</h3>
        {pages > 1 && <div data-page={at + 1} className="flex items-center gap-2"><Button size="sm" variant="secondary" disabled={!at} aria-label={t("Angkot sebelumnya", "Earlier angkots")} onClick={() => setPage(at - 1)}><ChevronLeft aria-hidden className="size-5" /></Button><span className="text-sm font-bold tabular-nums">{t("Halaman", "Page")} {at + 1}/{pages}</span><Button size="sm" variant="secondary" disabled={at === pages - 1} aria-label={t("Angkot berikutnya", "More angkots")} onClick={() => setPage(at + 1)}><ChevronRight aria-hidden className="size-5" /></Button></div>}
        {room && <Button size="sm" onClick={() => setShop({})}><Plus aria-hidden className="size-4" strokeWidth={3} />{t("Tambah angkot", "Add an angkot")}</Button>}</div>
      <ul className="grid gap-3 min-[34rem]:grid-cols-2 lg:grid-cols-4 short:grid-cols-2">{shown.map((c) => <CarCard key={c.id} c={c} now={now} onTrade={() => setShop({ car: c.id })} />)}
        {room && at === pages - 1 && shown.length < PAGE && <li data-next={a.cars.length + 1}><button type="button" onClick={() => setShop({})} className="flex h-full min-h-40 w-full flex-col items-center justify-center gap-1 rounded-lg border-3 border-dashed border-line-input p-3 text-center hover:border-accent"><AngkotPicture kind="hiace" className="w-32 opacity-60" /><b>{t(`Tempat ke-${a.cars.length + 1} masih kosong`, `Place ${a.cars.length + 1} is still free`)}</b><span className="flex items-center gap-1 text-sm">{t("mulai", "from")} <Price amount={newAngkotPrice(a.cars.length, "oplet")} currency="coins" /></span></button></li>}</ul>
      <p className="mt-3 text-sm text-muted">{t(`Bensin dibayar ${ANGKOT.km} koin per km. Angkot listrik jauh lebih hemat, dapat bonus hijau +${ANGKOT.green * 100}%, dan hanya dia yang boleh ambil pesanan khusus listrik. Semua tetap bekerja waktu gamenya ditutup.`, `Gasoline costs ${ANGKOT.km} coins per km. An electric angkot runs for far less, earns a green bonus of +${ANGKOT.green * 100}%, and is the only kind that may take the electric requests. All of them keep working while the game is closed.`)}</p>
    </GameWindow>
  );
}
