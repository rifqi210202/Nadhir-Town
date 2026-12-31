"use client";
import clsx from "clsx";
import { Check, Clock, Lock, RefreshCw, TrendingUp } from "lucide-react";
import { useState } from "react";
import { AmbulancePicture, YardPicture } from "@/components/ui/ambulance-art";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { AmbulanceIcon } from "@/components/ui/game-icons";
import { CrowdSign } from "@/components/ui/crowd-sign";
import { GameWindow } from "@/components/ui/game-window";
import { AID, aidBack, aidJob, aidKinds, aidOffer, aidCount, aidOrders, aidRank, aidRanks, aidStories, bays, rentalProfit, stepOf, type Ambulance, type AidOrder } from "@/game/ambulance";
import { crowdOf } from "@/game/crowd";
import { TUTORIAL_DONE, type Outcome } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { ShopTools, useShopName } from "./shop-corner";

/** The bar that shows how many rentals are still missing. */
function Missing({ have, needs }: { have: number; needs: number }) {
  const { t } = useLang();
  return <div className="w-full"><p className="flex items-center justify-center gap-1 text-sm font-semibold"><Lock aria-hidden className="size-4" />{t(`Sewa ${have}/${needs} kali`, `${have}/${needs} rentals`)}</p><div className="mt-1 h-2.5 overflow-hidden rounded-pill bg-surface-sunken"><div className="h-full rounded-pill bg-coins" style={{ width: `${(have / needs) * 100}%` }} /></div></div>;
}

/** One ambulance: where it is, and the next car of the ladder. */
function CarCard({ c, now }: { c: Ambulance; now: number }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), a = state.aid, step = stepOf(c.kind), k = aidKinds[step], next = aidKinds[step + 1], x = c.job, home = x && now >= x.end;
  return (
    <li data-card={c.id} data-kind={c.kind} data-state={home ? "in" : x ? "out" : "stands"} className="flex flex-col overflow-hidden rounded-lg border-2 border-line shadow-card">
      <div className="relative bg-linear-to-b from-sky to-surface-sunken px-3 pt-2"><AmbulancePicture kind={c.kind} className="mx-auto w-40 max-w-full short:w-28" /><span className="absolute top-2 left-2 rounded-pill bg-hud px-2 text-xs leading-5 font-bold text-on-hud">{t(`Ambulans ${c.id}`, `Ambulance ${c.id}`)}</span><span className="absolute top-2 right-2 rounded-pill bg-surface px-2 text-xs leading-5 font-bold">{t("Bayaran", "Pay")} ×{k.pay.toLocaleString(lang)}</span></div>
      <div className="flex grow flex-col gap-2 p-3"><h4 className="font-bold">{k.name}</h4>
        {x ? <><p className="text-sm font-semibold">{t(...aidJob(x.job).name)}</p><p className="text-sm">{t("Untung", "Profit")} <Price amount={rentalProfit(x) - (home ? 0 : x.tip)} currency="coins" /></p>
          {home ? <p className="mt-auto flex items-center gap-1.5 rounded-md bg-success-soft px-2 py-1.5 font-bold"><Check aria-hidden className="size-5" strokeWidth={3} />{t("Sudah kembali", "It is back")}</p>
            : <div className="mt-auto"><div className="h-2.5 overflow-hidden rounded-pill bg-surface-sunken"><div className="h-full rounded-pill bg-accent" style={{ width: `${Math.min(100, ((now - x.start) / (x.end - x.start)) * 100)}%` }} /></div><p className="mt-1 flex items-center gap-1 text-sm tabular-nums"><Clock aria-hidden className="size-4" />{t("Kembali dalam", "Back in")} {formatTime((x.end - now) / 1000, lang)}</p></div>}
        </> : <><p className="text-sm text-muted">{t(...k.says)}</p>
          {next ? <div className="mt-auto flex items-center gap-2 rounded-md bg-accent-soft p-2"><AmbulancePicture kind={next.id} className={clsx("w-16 shrink-0", a.rentals < next.rentals && "opacity-60 grayscale")} /><div className="min-w-0 grow"><p className="text-sm leading-4 font-bold">{next.name}</p>
            {a.rentals < next.rentals ? <Missing have={a.rentals} needs={next.rentals} /> : <Button size="sm" className="mt-1" loading={pending === `aid-up-${c.id}`} aria-label={t(`Ganti ambulans ${c.id} jadi ${next.name}, ${next.price} koin`, `Trade ambulance ${c.id} for a ${next.name}, ${next.price} coins`)} onClick={async () => { if (await act("upgradeAmbulance", { car: c.id, to: next.id }, `aid-up-${c.id}`)) play("prize"); }}><TrendingUp aria-hidden className="size-4" />{t("Ganti", "Trade up")}<Price amount={next.price} currency="coins" className="text-on-cta!" /></Button>}</div></div>
            : <p className="mt-auto rounded-md bg-warning-soft px-2 py-1.5 text-sm font-bold">{t("Ambulans terbaik di kota", "The best ambulance in town")}</p>}</>}
      </div>
    </li>
  );
}

/** The next free place in the yard. The very first one is the capital the business starts with. */
function NextCar() {
  const { state, act, pending } = useGame(), { t } = useLang(), n = state.aid.cars.length, x = bays[n]; if (!x) return null; const open = state.aid.rentals >= x.rentals;
  return (
    <li data-next={n + 1} className="flex flex-col items-center justify-center gap-2 rounded-lg border-3 border-dashed border-line-input p-3 text-center"><AmbulancePicture kind="l300" className={clsx("w-36", !open && "opacity-40 grayscale")} /><h4 className="font-bold">{n ? t(`Tambah ambulans ke-${n + 1}`, `Add ambulance number ${n + 1}`) : t("Ambulans pertamamu", "Your first ambulance")}</h4>
      {open ? <Button size="sm" loading={pending === "buy-aid"} onClick={async () => { if (await act("buyAmbulance", { to: n + 1 }, "buy-aid")) play("prize"); }}>{t("Beli Colt L300", "Buy a Colt L300")}<Price amount={x.price} currency="coins" className="text-on-cta!" /></Button> : <><div className="w-full max-w-44"><Missing have={state.aid.rentals} needs={x.rentals} /></div><p className="text-sm text-muted">{t("Harganya", "It costs")} <Price amount={x.price} currency="coins" /></p></>}</li>
  );
}

/** One request, with a button for every ambulance that stands still and may do it. */
function Order({ o, pick, free }: { o: AidOrder; pick: number; free: Ambulance[] }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), a = state.aid, j = aidJob(o.job), able = free.filter((c) => aidOffer(a, c, o).able), long = j.min >= 60 ? t(`${(j.min / 60).toLocaleString("id")} jam`, `${j.min / 60} ${j.min === 60 ? "hour" : "hours"}`) : t(`${j.min} menit`, `${j.min} minutes`);
  return (
    <li data-order={o.job} className="flex flex-col gap-1.5 rounded-lg border-2 border-line p-3 shadow-card"><div className="flex items-start justify-between gap-2"><h4 className="leading-5 font-bold">{t(...j.name)}</h4><span className="flex shrink-0 items-center gap-1 rounded-pill bg-surface-sunken px-2 text-sm leading-6 font-semibold"><Clock aria-hidden className="size-4" />{long}</span></div>
      <p className="grow text-sm text-muted">{t(...j.says)}</p>
      <p className="text-sm">{t("Bensin dan kru", "Fuel and crew")} −{formatAmount(j.cost, lang)}{j.need > 0 && <> · {t(`minimal ${aidKinds[j.need].name}`, `at least a ${aidKinds[j.need].name}`)}</>}</p>
      {able.map((c) => { const f = aidOffer(a, c, o); return <Button key={c.id} size="sm" loading={pending === `rent-${pick}-${c.id}`} aria-label={t(`Sewakan ambulans ${c.id}, ${aidKinds[stepOf(c.kind)].name}: ${j.name[0]}, untung ${f.profit} koin`, `Rent out ambulance ${c.id}, ${aidKinds[stepOf(c.kind)].name}: ${j.name[1]}, ${f.profit} coins of profit`)} onClick={async () => { if (await act("rentAmbulance", { n: a.n, pick, car: c.id }, `rent-${pick}-${c.id}`)) play("shift"); }}>{t(`Sewakan ambulans ${c.id}`, `Rent out ambulance ${c.id}`)}<Price amount={f.profit} currency="coins" className="text-on-cta!" /></Button>; })}
      {!able.length && <p className="flex items-center gap-1.5 rounded-md bg-surface-sunken px-2 py-1.5 text-sm font-semibold"><Lock aria-hidden className="size-4 shrink-0" />{!a.cars.length ? t("Beli ambulans dulu", "Buy an ambulance first") : a.cars.some((c) => stepOf(c.kind) >= j.need) ? t("Ambulansnya sedang keluar", "The ambulance is out") : t(`Butuh ${aidKinds[j.need].name}`, `Needs a ${aidKinds[j.need].name}`)}</p>}
    </li>
  );
}

/** S144 and S145. The hospital: the yard with your ambulances, what people ask for, every car, and the ladder up to the Alphard. */
export function AmbulanceWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), now = useNow(1000), [out, setOut] = useState<Outcome | null>(null), title = useShopName("hospital"), a = state.aid, crowd = crowdOf("hospital", a.seed, now);
  if (state.tutorial < TUTORIAL_DONE || state.level < AID.level) return <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={title}><p className="flex items-center justify-center gap-1.5 py-8 text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${AID.level}`, `Opens at level ${AID.level}`)}</p></GameWindow>;
  if (out?.aid) {
    const d = out.aid, gift = d.rank !== undefined ? aidRanks[d.rank] : null, row = (k: string, coins: number, credits = 0) => <div className="flex items-center justify-between gap-3 py-1"><dt>{k}</dt><dd className="flex gap-2">{coins < 0 ? <span className="font-bold tabular-nums">−{formatAmount(-coins, lang)}</span> : <Price amount={coins} currency="coins" />}{!!credits && <Price amount={credits} currency="credits" />}</dd></div>;
    return (
      <GameWindow open onOpenChange={(o) => !o && setOut(null)} size="sm" title={t("Hasil sewa", "What the rentals brought")} footer={<Button onClick={() => setOut(null)}>{t("Kembali ke rumah sakit", "Back to the hospital")}</Button>}>
        <div data-testid="aid-result" data-profit={d.profit}>
          {gift && <div data-rank={d.rank} className="anim-pop mb-3 rounded-md border-2 border-coins bg-warning-soft p-3 text-center"><b className="wide text-lg">{t(`Naik nama: ${gift.name[0]}!`, `A better name: ${gift.name[1]}!`)}</b><p className="text-sm">{t(`Bayaran semua ambulansmu sekarang +${Math.round((gift.pay - 1) * 100)}%.`, `All your ambulances now earn +${Math.round((gift.pay - 1) * 100)}%.`)}</p></div>}
          <ul className="grid gap-2">{d.rentals.map((x) => <li key={x.car} className="rounded-md bg-accent-soft p-2.5"><p className="flex flex-wrap items-center justify-between gap-x-3 font-bold"><span>{t(...aidJob(x.job).name)}</span><Price amount={rentalProfit(x)} currency="coins" /></p><p className="text-sm">{t(...aidStories[x.story].says)}</p></li>)}</ul>
          <dl className="mt-3 rounded-md bg-success-soft p-3">{row(t("Uang sewa", "Rent"), d.pay)}{!!d.tips && row(t("Tip", "Tips"), d.tips)}{row(t("Bensin dan kru", "Fuel and crew"), -d.cost)}{gift && row(t("Hadiah nama baru", "Prize for the new name"), gift.coins, gift.credits)}<div className="mt-1 flex items-center justify-between border-t-2 border-surface pt-1.5 font-bold"><dt>{t("Total", "Total")}</dt><dd className="flex items-center gap-2"><span className="tabular-nums">{out.reward?.xp} XP</span><Price amount={out.reward?.coins ?? 0} currency="coins" /></dd></div></dl>
        </div></GameWindow>);
  }
  const rank = aidRank(a.rentals), next = aidRanks[rank + 1], back = aidBack(a, now), sum = back.reduce((n, c) => n + rentalProfit(c.job!), 0), free = a.cars.filter((c) => !c.job), best = Math.max(-1, ...a.cars.map((c) => stepOf(c.kind)));
  const collect = async () => { const r = await act("collectAmbulances", {}, "collect-aid"); if (r?.aid) { setOut(r); play(r.aid.rank !== undefined ? "prize" : "win"); } };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={title} tools={<ShopTools id="hospital" />}>
      <YardPicture sign={state.names.hospital} cars={bays.map((_, i) => { const c = a.cars[i]; return c && (!c.job || now >= c.job.end) ? c.kind : null; })} />
      {!a.cars.length && <p className="anim-pop mt-3 rounded-lg border-2 border-coins bg-warning-soft p-3 font-semibold">{t("Rumah sakitnya siap, tapi halamannya masih kosong. Beli Colt L300 sebagai modal pertama, lalu sewakan ke yang butuh.", "The hospital is ready, but the yard is empty. Buy a Colt L300 to start with, and rent it out to whoever needs it.")}</p>}
      {back.length > 0 && <div className="anim-pop mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-coins bg-warning-soft p-3"><p className="font-bold">{t(`${back.length} ambulans sudah kembali`, `${back.length} ${back.length === 1 ? "ambulance is" : "ambulances are"} back`)}</p><Button loading={pending === "collect-aid"} onClick={collect}>{t("Ambil hasil", "Collect")}<Price amount={sum} currency="coins" className="text-on-cta!" /></Button></div>}
      {a.cars.length > 0 && <section aria-label={t("Usahamu", "Your business")} className="mt-3 flex items-center gap-3 rounded-lg border-3 border-surface bg-linear-to-br from-[#1f63c4] to-[#0d346f] p-3 text-on-hud shadow-pop"><AmbulanceIcon className="size-14 shrink-0" /><div className="min-w-0 grow"><p className="wide text-lg leading-6">{t(...aidRanks[rank].name)}</p><p className="font-semibold">{t(`${formatAmount(a.rentals, lang)} kali disewa`, `Rented out ${formatAmount(a.rentals, lang)} ${a.rentals === 1 ? "time" : "times"}`)} · <span data-total={a.profit}>{t("untung", "profit")} {formatAmount(a.profit, lang)}</span></p>
        {next ? <><div className="mt-1.5 h-2.5 overflow-hidden rounded-pill bg-black/30"><div className="h-full rounded-pill bg-coins" style={{ width: `${((a.rentals - aidRanks[rank].at) / (next.at - aidRanks[rank].at)) * 100}%` }} /></div><p className="mt-1 text-sm">{t(`${next.at - a.rentals} kali lagi: ${next.name[0]}, bayaran +${Math.round((next.pay - 1) * 100)}%`, `${next.at - a.rentals} more: ${next.name[1]}, pay +${Math.round((next.pay - 1) * 100)}%`)}</p></> : <p className="mt-1 text-sm">{t("Tidak ada ambulans yang lebih dipercaya.", "No ambulance is trusted more.")}</p>}</div></section>}
      <h3 className="mt-4 mb-2 text-lg font-bold">{t("Ambulansmu", "Your ambulances")} {a.cars.length}/{bays.length}</h3>
      <ul className="grid gap-3 min-[34rem]:grid-cols-2 md:grid-cols-3 short:grid-cols-3">{a.cars.map((c) => <CarCard key={c.id} c={c} now={now} />)}<NextCar /></ul>
      <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">{t("Yang mau menyewa", "Who wants to rent")}</h3><Button size="sm" variant="secondary" loading={pending === "pass-aid"} onClick={() => act("passAid", { n: a.n }, "pass-aid")}><RefreshCw aria-hidden className="size-4" />{t("Cari yang lain", "Look for others")}</Button></div>
      <CrowdSign id="hospital" at={(x) => crowdOf("hospital", a.seed, x)} now={now} pays className="mb-3" />
      <ul className="grid gap-3 md:grid-cols-3 short:grid-cols-3">{aidOrders(a, crowd).slice(0, aidCount[crowd]).map((o, i) => <Order key={`${a.n}-${o.job}`} o={o} pick={i} free={free} />)}</ul>
      <section aria-label={t("Tangga ambulans", "The ladder")} className="mt-4"><h3 className="text-lg font-bold">{t("Dari Colt L300 sampai Alphard", "From the Colt L300 to the Alphard")}</h3><p className="mb-2 text-sm text-muted">{t("Setiap ambulans diganti selangkah demi selangkah. Mobil yang lebih bagus dibayar lebih mahal dan boleh ambil pesanan yang lebih besar.", "Every ambulance goes up one step at a time. A better car is paid more, and may take bigger requests.")}</p>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6 short:grid-cols-6">{aidKinds.map((k, i) => <li key={k.id} data-step={k.id} data-owned={i <= best} className={clsx("flex flex-col items-center rounded-md border-2 p-2 text-center", i <= best ? "border-success bg-success-soft" : "border-line")}><AmbulancePicture kind={k.id} className="w-full max-w-32" /><b className="text-sm leading-4">{k.name}</b><span className="grow text-sm">×{k.pay.toLocaleString(lang)}</span>{i <= best ? <span className="flex items-center gap-1 text-sm font-bold"><Check aria-hidden className="size-4" strokeWidth={3} />{t("Punya", "Yours")}</span> : <Price amount={k.price || bays[0].price} currency="coins" />}{k.rentals > 0 && i > best && <span className="text-xs text-muted">{t(`${k.rentals} kali sewa`, `${k.rentals} rentals`)}</span>}</li>)}</ol></section>
      <p className="mt-3 text-sm text-muted">{t("Ambulans tetap bekerja waktu gamenya ditutup. Uangnya menunggu sampai kamu ambil.", "Ambulances keep working while the game is closed. The money waits until you collect it.")}</p>
    </GameWindow>
  );
}
