"use client";
import clsx from "clsx";
import { Check, Clock, Droplets, Lock, Users, Warehouse, Zap } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { CarWashView } from "@/components/ui/carwash-art";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { SpongeIcon } from "@/components/ui/game-icons";
import { CrowdSign } from "@/components/ui/crowd-sign";
import { GameWindow } from "@/components/ui/game-window";
import { billOf, carSize, CARWASH, crews, crowdAt, crowdLevel, freeBays, freeWorkers, packOf, packs, powerOff, queueOf, quote, roomFor, sizeOf, sizes, takings, washed, washRank, washRanks, type Crew, type Customer } from "@/game/carwash";
import { carModel } from "@/game/catalog";
import { TUTORIAL_DONE, type Outcome } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { ShopTools, useShopName } from "./shop-corner";

/** Somebody who waits: the car, what it wants, and what it brings. Press to choose. */
function Waiting({ c, on, crew, washes, now, full, onPick }: { c: Customer; on: boolean; crew: Crew; washes: number; now: number; full: boolean; onPick: () => void }) {
  const { t, lang } = useLang(), q = quote(washes, c.model, c.pack, crew), size = sizeOf(carSize(c.model)), name = carModel(c.model).name;
  return (
    <li><button type="button" data-customer={c.id} data-size={size.id} data-pack={c.pack} aria-pressed={on} disabled={full && !on} onClick={onPick} aria-label={t(`${name}, mobil ${size.name[0].toLowerCase()}, ${packOf(c.pack).name[0]}, bayar ${q.price} koin`, `${name}, a ${size.name[1].toLowerCase()} car, ${packOf(c.pack).name[1]}, pays ${q.price} coins`)}
      className={clsx("relative flex h-full w-full flex-col rounded-lg border-3 p-2 text-left shadow-card transition disabled:opacity-60", on ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-line-input")}>
      <span className={clsx("absolute top-2 right-2 grid size-6 place-items-center rounded-pill border-2", on ? "border-accent bg-accent text-on-accent" : "border-line-input bg-surface")}>{on && <Check aria-hidden className="size-4" strokeWidth={4} />}</span>
      <CarSprite small model={c.model} paint={c.paint} view="front" className="mx-auto -mt-1 max-w-28" />
      <span className="text-sm leading-4 font-bold">{name}</span><span className="mt-0.5 text-sm">{t(...size.name)} · <b>{t(...packOf(c.pack).name)}</b></span>
      <span className="mt-auto flex flex-wrap items-center justify-between gap-x-2 pt-1"><Price amount={q.price} currency="coins" /><span className="flex items-center gap-1 text-sm tabular-nums"><Clock aria-hidden className="size-3.5" />{formatTime(q.ms / 1000, lang)}</span></span>
      <span className="text-xs text-muted">{t(`Pergi ${formatTime((c.leaves - now) / 1000, "id")} lagi`, `Leaves in ${formatTime((c.leaves - now) / 1000, "en")}`)}</span></button></li>
  );
}

/** What every package costs for every size of car. */
function Prices({ washes }: { washes: number }) {
  const { t, lang } = useLang(), example = { s: "honda-brio-2019", m: "toyota-ae86", l: "toyota-kijang-1992", xl: "toyota-alphard-2026" } as const;
  return (
    <details className="group mt-4 rounded-lg border-2 border-line p-3"><summary className="cursor-pointer font-bold">{t("Daftar harga dan paket", "Prices and packages")}</summary>
      <div className="mt-2 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b-2 border-line text-left"><th className="py-1.5 pr-2">{t("Paket", "Package")}</th>{sizes.map((z) => <th key={z.id} className="px-2 text-right">{t(...z.name)}</th>)}</tr></thead>
        <tbody>{packs.map((p) => <tr key={p.id} className="border-b border-line align-top"><th scope="row" className="py-1.5 pr-2 text-left"><span className="font-bold">{t(...p.name)}</span><span className="block font-normal text-muted max-md:hidden">{t(...p.says)}</span></th>{sizes.map((z) => { const q = quote(washes, example[z.id], p.id, 1); return <td key={z.id} className="px-2 py-1.5 text-right whitespace-nowrap tabular-nums"><b>{formatAmount(q.price, lang)}</b><span className="block text-muted">{t(`${Math.round(q.ms / 60_000)} mnt`, `${Math.round(q.ms / 60_000)}m`)}</span></td>; })}</tr>)}</tbody></table></div>
      <p className="mt-2 text-sm text-muted">{t("Harga dalam koin, waktunya untuk satu pekerja.", "Prices in coins. The times are for one worker.")}</p></details>
  );
}

/** S157 and S158. The car wash: ten bays in 3D, the customers who wait, and the bills. */
export function CarWashWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), now = useNow(1000), [out, setOut] = useState<Outcome | null>(null), [picked, setPicked] = useState<number[]>([]), [crew, setCrew] = useState<Crew>(1), title = useShopName("wash"), w = state.carwash;
  if (state.tutorial < TUTORIAL_DONE || state.level < CARWASH.level) return <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={title}><p className="flex items-center justify-center gap-1.5 py-8 text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${CARWASH.level}`, `Opens at level ${CARWASH.level}`)}</p></GameWindow>;
  if (out?.wash) {
    const d = out.wash, gift = d.rank !== undefined ? washRanks[d.rank] : null, row = (k: string, coins: number, credits = 0) => <div className="flex items-center justify-between gap-3 py-1"><dt>{k}</dt><dd className="flex gap-2">{coins < 0 ? <span className="font-bold tabular-nums">−{formatAmount(-coins, lang)}</span> : <Price amount={coins} currency="coins" />}{!!credits && <Price amount={credits} currency="credits" />}</dd></div>;
    return (
      <GameWindow key="till" open onOpenChange={(o) => !o && setOut(null)} size="sm" title={t("Hasil cuci", "What the wash brought")} footer={<Button onClick={() => setOut(null)}>{t("Kembali ke tempat cuci", "Back to the car wash")}</Button>}>
        <div data-testid="carwash-result" data-profit={d.profit}>
          {gift && <div data-rank={d.rank} className="anim-pop mb-3 rounded-md border-2 border-coins bg-warning-soft p-3 text-center"><b className="wide text-lg">{t(`Naik nama: ${gift.name[0]}!`, `A better name: ${gift.name[1]}!`)}</b><p className="text-sm">{t(`Harga cucimu sekarang +${Math.round((gift.pay - 1) * 100)}%.`, `Your prices are now +${Math.round((gift.pay - 1) * 100)}%.`)}</p></div>}
          <ul className="grid gap-2">{d.cars.map((c) => <li key={c.id} className="flex items-center gap-2 rounded-md bg-accent-soft p-2"><span className="w-14 shrink-0"><CarSprite small model={c.model} paint={c.paint} view="front" /></span><span className="min-w-0 grow leading-5"><b className="block">{carModel(c.model).name}</b><span className="text-sm">{t(...packOf(c.pack).name)}{c.tip > 0 && ` · tip ${c.tip}`}</span></span><Price amount={c.price + c.tip} currency="coins" /></li>)}</ul>
          <dl className="mt-3 rounded-md bg-success-soft p-3">{row(t("Uang cuci", "Washes"), d.pay)}{!!d.tips && row(t("Tip", "Tips"), d.tips)}{row(t("Sabun dan air", "Soap and water"), -d.soap)}{row(t("Upah pekerja", "Wages"), -d.wage)}{gift && row(t("Hadiah nama baru", "Prize for the new name"), gift.coins, gift.credits)}<div className="mt-1 flex items-center justify-between border-t-2 border-surface pt-1.5 font-bold"><dt>{t("Total", "Total")}</dt><dd className="flex items-center gap-2"><span className="tabular-nums">{out.reward?.xp} XP</span><Price amount={out.reward?.coins ?? 0} currency="coins" /></dd></div></dl>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><Zap aria-hidden className="size-4 shrink-0" />{t(`Listriknya ${d.kwh} kWh sudah tercatat di meteran, dibayar lewat tagihan.`, `The ${d.kwh} kWh of power is on the meter and comes with the bill.`)}</p>
        </div></GameWindow>);
  }
  const rank = washRank(w.washes), next = washRanks[rank + 1], done = washed(w, now), sum = done.reduce((n, c) => n + takings(c), 0), queue = queueOf(w, now), room = roomFor(w, crew, now), dark = powerOff(w), bill = billOf(w, state.coins), used = Math.min(1, w.meter / CARWASH.meter), workers = freeWorkers(w, now), free = freeBays(w).length;
  // Who left or was served is not chosen any more, and more hands on each car can mean fewer cars.
  const chosen = queue.filter((c) => picked.includes(c.id)).slice(0, room), most = Math.min(room, queue.length), quotes = chosen.map((c) => quote(w.washes, c.model, c.pack, crew)), total = (f: (q: (typeof quotes)[number]) => number) => quotes.reduce((n, q) => n + f(q), 0);
  const collect = async () => { const r = await act("collectWash", {}, "collect-wash"); if (r?.wash) { setOut(r); play(r.wash.rank !== undefined ? "prize" : "win"); } };
  const start = async () => { if (await act("startWash", { ids: chosen.map((c) => c.id), crew }, `wash-${chosen.map((c) => c.id).join("-")}`)) { setPicked([]); play("shift"); } };
  const stat = (Icon: typeof Users, name: string, value: string, id: string) => <div data-stat={id} className="flex items-center gap-2 rounded-md bg-surface-sunken p-2"><Icon aria-hidden className="size-6 shrink-0 text-accent" /><span className="min-w-0 leading-4.5"><span className="block text-xs text-muted">{name}</span><b className="text-sm">{value}</b></span></div>;
  const chip = "relative grid h-11 min-w-11 cursor-pointer place-items-center rounded-pill border-2 px-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45";
  return (
    <GameWindow key="wash" open onOpenChange={(o) => !o && onClose()} size="xl" title={title} tools={<ShopTools id="wash" />}>
      <CarWashView sign={state.names.wash} cars={w.cars} now={now} />
      {done.length > 0 && <div className="anim-pop mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-coins bg-warning-soft p-3"><p className="font-bold">{t(`${done.length} mobil sudah kinclong`, `${done.length} ${done.length === 1 ? "car is" : "cars are"} shiny clean`)}</p><Button loading={pending === "collect-wash"} onClick={collect}>{t("Ambil bayaran", "Collect")}<Price amount={sum} currency="coins" className="text-on-cta!" /></Button></div>}
      {!w.washes && !w.cars.length && <p className="anim-pop mt-3 rounded-lg border-2 border-coins bg-warning-soft p-3 font-semibold">{t("Tempat cucinya sudah buka! Pilih mobil yang antre, tentukan jumlah pekerjanya, lalu tekan Cuci.", "The car wash is open! Choose cars from the queue, decide how many workers they get, then press Wash.")}</p>}
      <CrowdSign id="wash" at={(x) => crowdLevel(crowdAt(w.seed, x))} now={now} className="mt-3" />
    <div className="mt-2 grid grid-cols-3 gap-2">{stat(Droplets, t("Antrean", "Waiting"), `${queue.length}`, "queue")}{stat(Warehouse, t("Tempat kosong", "Free bays"), `${free}/${CARWASH.bays}`, "bays")}{stat(Users, t("Pekerja bebas", "Free workers"), `${workers}/${CARWASH.workers}`, "workers")}</div>
      <section aria-label={t("Tagihan listrik", "Electricity bill")} data-meter={w.meter} className={clsx("mt-3 flex flex-wrap items-center gap-3 rounded-lg border-2 p-3", dark ? "border-danger bg-danger-soft" : "border-line")}><Zap aria-hidden className={clsx("size-8 shrink-0", dark ? "text-danger" : "text-accent")} /><div className="min-w-0 grow basis-52"><p className="font-bold">{dark ? t("Listriknya padam! Bayar tagihannya dulu.", "The power is off! Pay the bill first.") : t("Tagihan listrik", "Electricity bill")}</p><div className="my-1 h-2.5 overflow-hidden rounded-pill bg-surface-sunken"><div className={clsx("h-full rounded-pill", used > 0.8 ? "bg-danger" : "bg-accent")} style={{ width: `${used * 100}%` }} /></div><p className="text-sm">{t(`${w.meter} dari ${CARWASH.meter} kWh. Kalau penuh, listrik padam sampai dibayar.`, `${w.meter} of ${CARWASH.meter} kWh. When it is full, the power goes off until you pay.`)}</p></div>
        <Button variant="secondary" disabled={!bill.kwh} loading={pending === `wash-bill-${w.meter}`} onClick={async () => { if (await act("payWashBill", { meter: w.meter }, `wash-bill-${w.meter}`)) play("coins"); }}>{bill.kwh < w.meter && bill.kwh > 0 ? t("Bayar sebagian", "Pay a part") : t("Bayar listrik", "Pay the bill")}<Price amount={bill.kwh ? bill.coins : bill.all} currency="coins" /></Button></section>
      <h3 className="mt-4 mb-2 text-lg font-bold">{t("Antrean", "The queue")} <span className="tabular-nums">{queue.length}</span></h3>
      <div className="mb-3 flex flex-wrap gap-x-6 gap-y-3">
        <fieldset><legend className="mb-1 text-sm font-semibold">{t("Pekerja per mobil", "Workers on each car")}</legend><div className="flex flex-wrap gap-1.5">{crews.map((k) => <label key={k.n} className={clsx(chip, "border-line-input bg-surface text-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent")}><input type="radio" name="wash-crew" className="sr-only" checked={crew === k.n} onChange={() => setCrew(k.n)} aria-label={t(`1 mobil, ${k.n} pekerja`, `1 car, ${k.n} ${k.n === 1 ? "worker" : "workers"}`)} /><span aria-hidden>1–{k.n}</span></label>)}</div></fieldset>
        <div role="group" aria-label={t("Berapa mobil sekaligus", "How many cars at once")}><p className="mb-1 text-sm font-semibold">{t("Berapa mobil sekaligus", "How many cars at once")}</p><div className="flex flex-wrap gap-1.5">{Array.from({ length: Math.max(3, most) }, (_, i) => i + 1).map((n) => <button key={n} type="button" data-count={n} disabled={n > most} aria-pressed={chosen.length === n} onClick={() => setPicked(chosen.length === n ? [] : queue.slice(0, n).map((c) => c.id))} className={clsx(chip, chosen.length === n ? "border-accent bg-accent text-on-accent" : "border-line-input bg-surface text-accent")}>{n}</button>)}</div></div>
      </div>
      {!room && !dark && <p className="mb-3 rounded-md bg-surface-sunken p-2.5 text-sm font-semibold">{free ? t("Pekerja yang bebas tidak cukup. Tunggu satu mobil selesai, atau kurangi pekerja per mobil.", "Not enough free workers. Wait until a car is done, or put fewer workers on each car.") : t("Semua tempat terisi. Ambil dulu bayaran mobil yang sudah selesai.", "Every bay is taken. Collect from the cars that are done first.")}</p>}
      {queue.length ? <ul className="grid grid-cols-2 gap-2 min-[34rem]:grid-cols-3 lg:grid-cols-5 short:grid-cols-4">{queue.map((c) => { const on = chosen.some((x) => x.id === c.id); return <Waiting key={c.id} c={c} on={on} crew={crew} washes={w.washes} now={now} full={chosen.length >= room} onPick={() => setPicked(on ? chosen.filter((x) => x.id !== c.id).map((x) => x.id) : [...chosen.map((x) => x.id), c.id])} />; })}</ul> : <p className="rounded-lg bg-surface-sunken p-4 text-center">{t("Antreannya habis. Pelanggan berikutnya datang sebentar lagi.", "The queue is empty. The next customers will be here soon.")}</p>}
      <div className={clsx("mt-3 flex items-center justify-between gap-2 rounded-lg border-2 border-line bg-surface p-3", chosen.length > 0 && "sticky -bottom-4 z-10 shadow-pop")}><div className="min-w-0 text-sm"><p className="flex flex-wrap items-center gap-x-1.5 font-bold">{chosen.length ? <>{t("Untung bersih", "Profit after all costs")} <Price amount={total((q) => q.profit)} currency="coins" /></> : t("Pilih mobil di antrean", "Choose cars from the queue")}</p>{chosen.length > 0 && <p data-costs className="text-muted">{t(`Bayar ${formatAmount(total((q) => q.price), "id")} − sabun ${total((q) => q.soap)} − upah ${total((q) => q.wage)} − listrik ${Math.ceil(total((q) => q.power))}`, `Pay ${formatAmount(total((q) => q.price), "en")} − soap ${total((q) => q.soap)} − wages ${total((q) => q.wage)} − power ${Math.ceil(total((q) => q.power))}`)}</p>}</div>
        <Button data-wash-go className="shrink-0" disabled={!chosen.length} loading={!!pending?.startsWith("wash-") && !pending.startsWith("wash-bill")} onClick={start}><SpongeIcon className="size-6" />{chosen.length ? t(`Cuci ${chosen.length} mobil`, `Wash ${chosen.length} ${chosen.length === 1 ? "car" : "cars"}`) : t("Cuci", "Wash")}</Button></div>
      <section aria-label={t("Usahamu", "Your business")} className="mt-4 flex items-center gap-3 rounded-lg border-3 border-surface bg-linear-to-br from-[#1b86c4] to-[#0c4f86] p-3 text-on-hud shadow-pop"><SpongeIcon className="size-14 shrink-0" /><div className="min-w-0 grow"><p className="wide text-lg leading-6">{t(...washRanks[rank].name)}</p><p className="font-semibold">{t(`${formatAmount(w.washes, lang)} mobil dicuci`, `${formatAmount(w.washes, lang)} ${w.washes === 1 ? "car" : "cars"} washed`)} · <span data-total={w.profit - w.billed}>{t("untung", "profit")} {formatAmount(w.profit - w.billed, lang)}</span></p>
        {next ? <><div className="mt-1.5 h-2.5 overflow-hidden rounded-pill bg-black/30"><div className="h-full rounded-pill bg-coins" style={{ width: `${((w.washes - washRanks[rank].at) / (next.at - washRanks[rank].at)) * 100}%` }} /></div><p className="mt-1 text-sm">{t(`${next.at - w.washes} mobil lagi: ${next.name[0]}, harga +${Math.round((next.pay - 1) * 100)}%`, `${next.at - w.washes} more: ${next.name[1]}, prices +${Math.round((next.pay - 1) * 100)}%`)}</p></> : <p className="mt-1 text-sm">{t("Tidak ada mobil kotor lagi di kota ini.", "There is not a dirty car left in town.")}</p>}</div></section>
      <Prices washes={w.washes} />
      <p className="mt-3 text-sm text-muted">{t(`Mobil yang lebih besar bayarnya lebih mahal, tapi lebih lama dan lebih boros sabun. Dua atau tiga pekerja membuat satu mobil selesai lebih cepat, dengan upah sedikit lebih banyak: ${CARWASH.wage} koin per pekerja per menit. Paling ramai sore hari dan akhir pekan, dan sepi waktu hujan. Mobil tetap dicuci waktu gamenya ditutup.`, `Bigger cars pay more, but take longer and use more soap. Two or three workers finish a car sooner for slightly more in wages: ${CARWASH.wage} coins for each worker and minute. Late afternoons and weekends are the busiest, and rain keeps people away. Washing goes on while the game is closed.`)}</p>
    </GameWindow>
  );
}
