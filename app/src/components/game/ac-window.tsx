"use client";
import clsx from "clsx";
import { CalendarDays, Check, Clock, Lock, Percent, Snowflake, Users, Warehouse } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { AcView, ToolPicture, VehiclePicture } from "@/components/ui/ac-art";
import { Button } from "@/components/ui/button";
import { CrowdSign } from "@/components/ui/crowd-sign";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatDays, formatTime } from "@/components/ui/format";
import { AcIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { Stars } from "@/components/ui/stars";
import { AC, acBooks, acRank, acRanks, activeBays, classOf, crewFor, crewOf, crews, crowdAt, crowdLevel, freeBays, freeHands, gasOf, promoOf, promoOn, promosAhead, queueOf, quote, roomFor, serviceOf, services, specs, speedOf, starsFor, takings, tillOf, vehicleOf, type Crew, type Customer, type Promo, vehicles, type ServiceId, type SpecId } from "@/game/ac";
import { stopped, unpaid } from "@/game/audio";
import { TUTORIAL_DONE, type Outcome } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { RunningCosts } from "./money-window";
import { ShopTools, useShopName } from "./shop-corner";
import { StaffRoom } from "./staff-room";

type W = ReturnType<typeof useGame>["state"]["ac"];
const chip = "relative grid h-11 min-w-11 cursor-pointer place-items-center rounded-pill border-2 px-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45", radio = "border-line-input bg-surface text-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

/** Somebody who waits: the vehicle, what it needs, and what it brings. Press to choose. */
function Waiting({ c, w, on, crew, now, full, onPick }: { c: Customer; w: W; on: boolean; crew: Crew; now: number; full: boolean; onPick: () => void }) {
  const { t, lang } = useLang(), x = vehicleOf(c.v), k = classOf(x.cls), s = serviceOf(c.service), q = quote(w, c.v, c.service, crew, c.cut), gas = s.freon ? gasOf(c.v) : "";
  return (
    <li><button type="button" data-customer={c.id} data-class={x.cls} data-service={c.service} aria-pressed={on} disabled={full && !on} onClick={onPick} aria-label={t(`${x.name}, ${k.name[0]}, ${s.name[0]}, bayar ${q.price} koin`, `${x.name}, ${k.name[1]}, ${s.name[1]}, pays ${q.price} coins`)}
      className={clsx("relative flex h-full w-full flex-col rounded-lg border-3 bg-surface p-2 text-left shadow-card disabled:cursor-not-allowed disabled:opacity-60", on ? "border-success" : "border-line hover:border-line-input")}>
      <span className="relative mb-1 block h-24 w-full overflow-hidden rounded-md bg-linear-to-b from-sky to-[#e6f6ff]"><span className="absolute inset-0 grid place-items-center"><span className="w-[7.5rem] max-w-full"><VehiclePicture v={c.v} paint={c.paint} /></span></span><ToolPicture id={s.tool} className="absolute right-0 bottom-0 size-11 drop-shadow" />
        {on && <span aria-hidden className="absolute top-1 left-1 grid size-6 place-items-center rounded-pill bg-success text-on-success shadow-pop"><Check className="size-4" strokeWidth={4} /></span>}{c.cut > 0 && <span className="absolute top-1 right-1 rounded-pill bg-danger px-1.5 text-xs leading-5 font-bold text-on-danger">−{c.cut}%</span>}</span>
      <b className="line-clamp-1 leading-5">{x.name}</b><span className="line-clamp-2 text-sm leading-4.5">{t(...s.name)}{gas && <span className="text-muted"> · {gas}</span>}</span>
      <span className="mt-auto flex flex-wrap items-center justify-between gap-x-2 pt-1"><Price amount={q.price} currency="coins" /><span className="flex items-center gap-0.5 text-xs text-muted tabular-nums"><Clock aria-hidden className="size-3" />{formatTime(q.ms / 1000, lang)}</span></span>
      <span className="text-xs text-muted">{t(`Menunggu ${formatTime(Math.max(0, c.leaves - now) / 1000, lang)} lagi`, `Waits ${formatTime(Math.max(0, c.leaves - now) / 1000, lang)} more`)}</span></button></li>
  );
}

/** What is on sale now, or when the next promotion starts. */
function PromoSign({ promo, on, now }: { promo: Promo; on: boolean; now: number }) {
  const { t, lang } = useLang(), p = promoOf(promo.id), left = (on ? promo.to : promo.from) - now;
  return <section aria-label={t("Promo", "Promotion")} data-promo={promo.id} data-on={on} className={clsx("mt-2 flex items-center gap-3 rounded-lg border-2 px-3 py-2", on ? "border-danger bg-danger-soft" : "border-line bg-surface-sunken")}><span aria-hidden className={clsx("wide grid h-10 min-w-14 shrink-0 place-items-center rounded-md px-1.5", on ? "bg-danger text-on-danger" : "bg-line-input text-surface")}>−{promo.cut}%</span><p className="min-w-0 grow leading-5"><b>{t(...p.name)}</b><span className="block text-sm">{t(...p.says)}. {on ? t(`Selesai dalam ${formatDays(left / 1000, lang)}.`, `Ends in ${formatDays(left / 1000, lang)}.`) : t(`Mulai dalam ${formatDays(left / 1000, lang)}.`, `Starts in ${formatDays(left / 1000, lang)}.`)}</span></p></section>;
}

function Workshop({ onOut }: { onOut: (o: Outcome) => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), now = useNow(1000), w = state.ac, [picked, setPicked] = useState<number[]>([]), level = crowdLevel(crowdAt(w.seed, now)), [want, setWant] = useState<0 | Crew>(0), crew = want || crewFor(level);
  // The shop that runs by itself is worked out when you come in, and again every half minute while you watch.
  const beat = Math.floor(now / 30_000); useEffect(() => { if (w.run) void act("runAc", {}, `run-ac-${beat}`); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [w.run, beat]);
  const queue = queueOf(w, now), room = roomFor(w, crew, now), off = stopped(acBooks(w, now), now), bays = activeBays(w), chosen = queue.filter((c) => picked.includes(c.id)).slice(0, room), most = Math.min(room, queue.length), quotes = chosen.map((c) => quote(w, c.v, c.service, crew, c.cut)), total = (f: (q: (typeof quotes)[number]) => number) => quotes.reduce((n, q) => n + f(q), 0), till = tillOf(w, now), money = takings(till), promo = promoOn(w.seed, now), soon = promo ?? promosAhead(w.seed, now)[0], stars = chosen.length ? chosen.reduce((n, c) => n + starsFor(w, c, crew), 0) / chosen.length : 0;
  const collect = async () => { const r = await act("collectAc", {}, "collect-ac"); if (r?.ac) { onOut(r); play(r.ac.rank !== undefined ? "prize" : "win"); } };
  const start = async () => { if (await act("startAc", { ids: chosen.map((c) => c.id), crew }, `ac-${chosen.map((c) => c.id).join("-")}`)) { setPicked([]); play("shift"); } };
  const mode = async (run: boolean) => { if (run !== w.run && (await act("setAc", { run, crew: want }, `ac-mode-${run}`))) { setPicked([]); play("shift"); } };
  const hands = async (n: 0 | Crew) => { setWant(n); if (w.run) await act("setAc", { run: true, crew: n }, `ac-hands-${n}`); };
  const stat = (Icon: typeof Users, name: string, value: string, id: string) => <div data-stat={id} className="flex items-center gap-2 rounded-md bg-surface-sunken p-2"><Icon aria-hidden className="size-6 shrink-0 text-accent" /><span className="min-w-0 leading-4.5"><span className="block text-xs text-muted">{name}</span><b className="text-sm">{value}</b></span></div>;
  const hand: 0 | Crew = w.run ? w.crew : want;
  return (<>
    <AcView sign={state.names.ac} jobs={w.jobs} now={now} />
    {till.n > 0 && <div data-till={money} className="anim-pop mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-coins bg-warning-soft p-3"><p className="font-bold">{t(`${till.n} kendaraan sudah dingin`, `${till.n} ${till.n === 1 ? "vehicle is" : "vehicles are"} cold again`)}</p><Button loading={pending === "collect-ac"} onClick={collect}>{t("Ambil bayaran", "Collect")}<Price amount={money} currency="coins" className="text-on-cta!" /></Button></div>}
    {!w.done && !w.jobs.length && !till.n && <p className="anim-pop mt-3 rounded-lg border-2 border-coins bg-warning-soft p-3 font-semibold">{t("Bengkel AC-nya sudah buka! Pilih kendaraan yang antre lalu tekan Kerjakan, atau nyalakan mode Otomatis.", "The AC shop is open! Choose vehicles from the queue and press Start, or switch on Automatic.")}</p>}
    {off && <p className="mt-3 rounded-lg border-2 border-danger bg-danger-soft p-3 font-bold">{t("Listriknya diputus karena tagihannya telat. Bayar dulu di tab Keuangan.", "The power is off because a bill is late. Pay it in the Finances tab first.")}</p>}
    <CrowdSign id="ac" at={(x) => crowdLevel(crowdAt(w.seed, x))} now={now} className="mt-3" />
    {soon && <PromoSign promo={soon} on={!!promo} now={now} />}
    <div className="mt-2 grid grid-cols-3 gap-2">{stat(Snowflake, t("Antrean", "Waiting"), `${queue.length}`, "queue")}{stat(Warehouse, t("Tempat kosong", "Free bays"), `${freeBays(w).length}/${bays}`, "bays")}{stat(Users, t("Teknisi bebas", "Free hands"), `${Math.max(0, freeHands(w, now))}/${bays}`, "hands")}</div>
    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
      <div role="group" aria-label={t("Cara kerja", "How it works")}><p className="mb-1 text-sm font-semibold">{t("Cara kerja", "How it works")}</p><div className="flex gap-1.5">{[false, true].map((on) => <button key={String(on)} type="button" data-mode={on ? "auto" : "hand"} aria-pressed={w.run === on} onClick={() => mode(on)} className={clsx(chip, w.run === on ? "border-accent bg-accent text-on-accent" : "border-line-input bg-surface text-accent")}>{on ? t("Otomatis", "Automatic") : t("Manual", "By hand")}</button>)}</div></div>
      <fieldset><legend className="mb-1 text-sm font-semibold">{t("Teknisi per kendaraan", "People on each vehicle")}</legend><div className="flex flex-wrap gap-1.5"><label className={clsx(chip, radio)}><input type="radio" name="ac-crew" className="sr-only" checked={hand === 0} onChange={() => hands(0)} aria-label={t(`Ikut keramaian, sekarang 1-${crewFor(level)}`, `By the crowd, now 1-${crewFor(level)}`)} /><span aria-hidden>{t("Pas", "Fit")} (1–{crewFor(level)})</span></label>{crews.map((k) => <label key={k.n} className={clsx(chip, radio)}><input type="radio" name="ac-crew" className="sr-only" checked={hand === k.n} onChange={() => hands(k.n)} aria-label={t(`1 kendaraan, ${k.n} teknisi`, `1 vehicle, ${k.n} ${k.n === 1 ? "person" : "people"}`)} /><span aria-hidden>1–{k.n}</span></label>)}</div></fieldset>
      {!w.run && <div role="group" aria-label={t("Berapa sekaligus", "How many at once")}><p className="mb-1 text-sm font-semibold">{t("Berapa sekaligus", "How many at once")}</p><div className="flex flex-wrap gap-1.5">{[...new Set([1, 5, 10, 15, most].filter((n) => n && n <= Math.max(1, most)))].sort((a, b) => a - b).map((n) => <button key={n} type="button" data-count={n} disabled={n > most} aria-pressed={chosen.length === n} onClick={() => setPicked(chosen.length === n ? [] : queue.slice(0, n).map((c) => c.id))} className={clsx(chip, chosen.length === n ? "border-accent bg-accent text-on-accent" : "border-line-input bg-surface text-accent")}>{n === most && n > 1 ? t(`Semua (${n})`, `All (${n})`) : n}</button>)}</div></div>}
    </div>
    {w.run ? <p data-auto-note className="mt-3 rounded-lg border-2 border-success bg-success-soft p-3 leading-5"><b>{t("Bengkelnya jalan sendiri.", "The shop runs by itself.")}</b> {t(`Teknisi mengambil antrean terus-menerus, juga waktu gamenya ditutup, paling lama ${AC.auto / 3_600_000} jam. Datang lagi untuk mengambil uangnya.`, `The crew keeps taking the next customer, also while the game is closed, for ${AC.auto / 3_600_000} hours at most. Come back to collect the money.`)}</p> : !room && !off && <p className="mt-3 rounded-md bg-surface-sunken p-2.5 text-sm font-semibold">{freeBays(w).length ? t("Teknisi yang bebas tidak cukup. Tunggu satu selesai, atau kurangi teknisi per kendaraan.", "Not enough free people. Wait until one is done, or put fewer people on each vehicle.") : t("Semua tempat terisi. Ambil dulu bayaran yang sudah selesai, atau rekrut kru supaya tempatnya bertambah.", "Every bay is taken. Collect from those that are done first, or hire people to open more bays.")}</p>}
    <h3 className="mt-4 mb-2 text-lg font-bold">{t("Antrean", "The queue")} <span className="tabular-nums">{queue.length}</span></h3>
    {queue.length ? <ul className="grid grid-cols-2 gap-2 min-[34rem]:grid-cols-3 lg:grid-cols-5 short:grid-cols-4">{queue.map((c) => { const on = chosen.some((x) => x.id === c.id); return <Waiting key={c.id} c={c} w={w} on={on} crew={crew} now={now} full={w.run || chosen.length >= room} onPick={() => setPicked(on ? chosen.filter((x) => x.id !== c.id).map((x) => x.id) : [...chosen.map((x) => x.id), c.id])} />; })}</ul> : <p className="rounded-lg bg-surface-sunken p-4 text-center">{t("Antreannya habis. Pelanggan berikutnya datang sebentar lagi.", "The queue is empty. The next customers will be here soon.")}</p>}
    {!w.run && <div className={clsx("mt-3 flex items-center justify-between gap-2 rounded-lg border-2 border-line bg-surface p-3", chosen.length > 0 && "sticky -bottom-4 z-10 shadow-pop")}><div className="min-w-0 text-sm"><p className="flex flex-wrap items-center gap-x-1.5 font-bold">{chosen.length ? <>{t("Perkiraan untung", "Expected profit")} <Price amount={total((q) => q.profit)} currency="coins" /><Stars n={Math.round(stars)} /></> : t("Pilih kendaraan di antrean", "Choose vehicles from the queue")}</p>{chosen.length > 0 && <p data-costs className="text-muted">{t(`Bayar ${formatAmount(total((q) => q.price), "id")} − part ${formatAmount(total((q) => q.parts), "id")} − freon ${total((q) => q.freon)} − listrik ${formatAmount(Math.ceil(total((q) => q.power)), "id")}`, `Pay ${formatAmount(total((q) => q.price), "en")} − parts ${formatAmount(total((q) => q.parts), "en")} − freon ${total((q) => q.freon)} − power ${formatAmount(Math.ceil(total((q) => q.power)), "en")}`)}</p>}</div>
      <Button data-ac-go className="shrink-0" disabled={!chosen.length} loading={!!pending?.startsWith("ac-") && !pending.startsWith("ac-mode") && !pending.startsWith("ac-hands")} onClick={start}><AcIcon className="size-6" />{chosen.length ? t(`Kerjakan ${chosen.length}`, `Start ${chosen.length}`) : t("Kerjakan", "Start")}</Button></div>}
    <Name w={w} />
  </>);
}
/** The name of the shop, which grows with the stars it got. */
function Name({ w }: { w: W }) {
  const { t, lang } = useLang(), rank = acRank(w.stars), next = acRanks[rank + 1], rate = w.done ? w.stars / w.done : 0;
  return <section aria-label={t("Usahamu", "Your business")} data-rate={rate.toFixed(2)} className="mt-4 flex items-center gap-3 rounded-lg border-3 border-surface bg-linear-to-br from-[#1b86c4] to-[#0c4f86] p-3 text-on-hud shadow-pop"><AcIcon className="size-14 shrink-0" /><div className="min-w-0 grow"><p className="wide text-lg leading-6">{t(...acRanks[rank].name)}</p><p className="flex flex-wrap items-center gap-x-1.5 font-semibold">{t(`${formatAmount(w.done, "id")} kendaraan`, `${formatAmount(w.done, "en")} ${w.done === 1 ? "vehicle" : "vehicles"}`)}{w.done > 0 && <> · <Stars n={Math.round(rate)} /> {rate.toFixed(1)}</>}</p>
    {next ? <><div className="mt-1.5 h-2.5 overflow-hidden rounded-pill bg-black/30"><div className="h-full rounded-pill bg-coins" style={{ width: `${((w.stars - acRanks[rank].at) / (next.at - acRanks[rank].at)) * 100}%` }} /></div><p className="mt-1 text-sm">{t(`${formatAmount(next.at - w.stars, "id")} bintang lagi: ${next.name[0]}, harga +${Math.round((next.pay - 1) * 100)}%`, `${formatAmount(next.at - w.stars, lang)} more stars: ${next.name[1]}, prices +${Math.round((next.pay - 1) * 100)}%`)}</p></> : <p className="mt-1 text-sm">{t("Tidak ada kabin panas lagi di kota ini.", "There is not a hot cabin left in town.")}</p>}</div></section>;
}

/** What every service is, for whom, how long and how much. */
function Services({ w }: { w: W }) {
  const { t, lang } = useLang(), now = useNow(30_000), ahead = promosAhead(w.seed, now), day = (at: number) => new Date(at).toLocaleDateString(t("id-ID", "en-GB"), { weekday: "short", day: "numeric", month: "short" }), clock = (at: number) => new Date(at).toLocaleTimeString(t("id-ID", "en-GB"), { hour: "2-digit", minute: "2-digit" });
  return (<>
    <h3 className="mb-2 flex items-center gap-2 text-lg font-bold"><CalendarDays aria-hidden className="size-5 text-accent" />{t("Promo minggu ini", "Promotions this week")}</h3>
    {ahead.length ? <ul className="grid gap-2 md:grid-cols-2" data-testid="ac-promos">{ahead.map((p) => { const on = now >= p.from; return <li key={p.from} className={clsx("flex items-center gap-3 rounded-md border-2 p-2", on ? "border-danger bg-danger-soft" : "border-line")}><span className="wide grid h-10 min-w-14 shrink-0 place-items-center rounded-md bg-danger px-1.5 text-on-danger">−{p.cut}%</span><span className="min-w-0 leading-5"><b className="block">{t(...promoOf(p.id).name)}</b><span className="text-sm">{on ? t("Sekarang", "Now") : day(p.from)}, {clock(p.from)}–{clock(p.to)}</span></span></li>; })}</ul> : <p className="rounded-md bg-surface-sunken p-3">{t("Belum ada promo minggu ini.", "No promotions this week.")}</p>}
    <p className="mt-2 text-sm text-muted">{t("Harinya, jamnya, dan potongannya acak. Waktu promo harganya lebih murah, tapi pelanggannya jauh lebih banyak.", "The day, the hours and the discount come by chance. A promotion means lower prices, but many more customers.")}</p>
    <h3 className="mt-4 mb-2 text-lg font-bold">{t("Empat belas layanan", "Fourteen services")}</h3>
    <ul className="grid gap-2 md:grid-cols-2" data-testid="ac-services">{services.map((s) => { const id = SMALLEST[s.id] ?? "honda-brio-2019", q = quote(w, id, s.id, 1); return (
      <li key={s.id} data-service={s.id} className="flex items-center gap-3 rounded-lg border-2 border-line p-2"><ToolPicture id={s.tool} className="size-16 shrink-0 rounded-md bg-linear-to-b from-sky to-[#e6f6ff]" /><span className="min-w-0 grow leading-5"><b className="block">{t(...s.name)}</b><span className="text-sm text-muted">{t(...s.says)}</span><span className="flex flex-wrap items-center gap-x-3 text-sm"><Price amount={q.price} currency="coins" /><span className="flex items-center gap-1 tabular-nums"><Clock aria-hidden className="size-3.5" />{formatTime(q.ms / 1000, lang)}</span>{s.for && <span className="font-semibold">{t(`Hanya ${s.for.map((c) => classOf(c).name[0]).join(", ")}`, `Only ${s.for.map((c) => classOf(c).name[1]).join(", ")}`)}</span>}</span></span></li>); })}</ul>
    <p className="mt-3 text-sm text-muted">{t("Harga dan lamanya untuk kendaraan terkecil yang bisa memakainya, dengan satu teknisi. Kendaraan besar bayarnya lebih mahal dan lebih lama. Mobil baru memakai R1234yf, yang freonnya lebih mahal.", "Prices and times are for the smallest vehicle that can have it, with one person. Bigger ones pay more and take longer. Newer cars use R1234yf, a dearer gas.")}</p>
  </>);
}
/** The vehicle a price is shown for, where not everybody can have the service. */
const SMALLEST: Partial<Record<ServiceId, string>> = { double: "suzuki-jimny-2018", coach: vehicles.find((x) => x.cls === "bus")!.v, overhaul: "w:angkot:oplet" };

function Team({ w }: { w: W }) {
  const { t } = useLang(), bays = activeBays(w);
  return <StaffRoom id="ac"><p data-bays={bays} className="rounded-lg bg-accent-soft p-3 leading-5"><b>{t(`${bays} dari ${AC.bays} tempat servis aktif.`, `${bays} of ${AC.bays} bays are active.`)}</b> {t(`Setiap teknisi yang kamu rekrut membuka ${AC.more} tempat lagi. Keahliannya membuat jenis kendaraannya selesai lebih cepat dan bintangnya lebih banyak.`, `Everybody you hire opens ${AC.more} more bays. What they know best gets done faster and earns more stars.`)}</p>
    <ul className="mt-2 grid gap-2 sm:grid-cols-3">{specs.map((x) => { const fast = Math.round(speedOf(w, x.id as SpecId) * 100); return <li key={x.id} data-spec={x.id} className="rounded-md border-2 border-line p-2 leading-5"><b>{t(...x.name)}</b> <span className="tabular-nums">×{crewOf(w, x.id).length}</span> <span className={clsx("block text-sm font-semibold", fast ? "text-success" : "text-muted")}>{fast ? t(`${fast}% lebih cepat`, `${fast}% faster`) : t("Belum ada ahlinya", "Nobody yet")}</span></li>; })}</ul></StaffRoom>;
}

export type AcTab = "shop" | "services" | "team" | "money";
/** S190 to S193. The AC specialist: twenty bays in 3D, services and promotions, the crew, and the bills. */
export function AcWindow({ onClose, start = "shop" }: { onClose: () => void; start?: AcTab }) {
  const { state } = useGame(), { t, lang } = useLang(), now = useNow(5000), [tab, setTab] = useState<AcTab>(start), [out, setOut] = useState<Outcome | null>(null), title = useShopName("ac"), w = state.ac, bills = unpaid(acBooks(w, now)).length;
  if (state.tutorial < TUTORIAL_DONE || state.level < AC.level) return <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={title}><p className="flex items-center justify-center gap-1.5 py-8 text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${AC.level}`, `Opens at level ${AC.level}`)}</p></GameWindow>;
  if (out?.ac) {
    const d = out.ac, gift = d.rank !== undefined ? acRanks[d.rank] : null, row = (k: ReactNode, coins: number, credits = 0) => <div className="flex items-center justify-between gap-3 py-1"><dt>{k}</dt><dd className="flex gap-2">{coins < 0 ? <span className="font-bold tabular-nums">−{formatAmount(-coins, lang)}</span> : <Price amount={coins} currency="coins" />}{!!credits && <Price amount={credits} currency="credits" />}</dd></div>;
    return (
      <GameWindow key="till" open onOpenChange={(o) => !o && setOut(null)} size="sm" title={t("Hasil servis AC", "What the AC shop brought")} footer={<Button onClick={() => setOut(null)}>{t("Kembali ke bengkel", "Back to the shop")}</Button>}>
        <div data-testid="ac-result" data-profit={d.profit} data-count={d.n}>
          {gift && <div data-rank={d.rank} className="anim-pop mb-3 rounded-md border-2 border-coins bg-warning-soft p-3 text-center"><b className="wide text-lg">{t(`Naik nama: ${gift.name[0]}!`, `A better name: ${gift.name[1]}!`)}</b><p className="text-sm">{t(`Harga servismu sekarang +${Math.round((gift.pay - 1) * 100)}%.`, `Your prices are now +${Math.round((gift.pay - 1) * 100)}%.`)}</p></div>}
          <p className="mb-2 flex flex-wrap items-center justify-center gap-x-2 text-center font-bold">{t(`${d.n} kendaraan`, `${d.n} ${d.n === 1 ? "vehicle" : "vehicles"}`)}<Stars n={Math.round(d.stars / d.n)} />{(d.stars / d.n).toFixed(1)}</p>
          <ul className="grid gap-2">{d.jobs.slice(0, 6).map((j) => <li key={j.id} className="flex items-center gap-2 rounded-md bg-accent-soft p-2"><span className="w-14 shrink-0"><VehiclePicture v={j.v} paint={j.paint} /></span><ToolPicture id={serviceOf(j.service).tool} className="size-10 shrink-0" /><span className="min-w-0 grow leading-5"><b className="block">{vehicleOf(j.v).name}</b><Stars n={j.stars} /></span><Price amount={j.price + j.tip} currency="coins" /></li>)}</ul>{d.n > Math.min(6, d.jobs.length) && <p className="mt-1 text-center text-sm text-muted">{t(`dan ${d.n - Math.min(6, d.jobs.length)} lagi`, `and ${d.n - Math.min(6, d.jobs.length)} more`)}</p>}
          <dl className="mt-3 rounded-md bg-success-soft p-3">{row(t("Uang servis", "Services"), d.pay)}{!!d.tips && row(t("Tip", "Tips"), d.tips)}{row(t("Modal spare part", "Spare parts"), -d.parts)}{gift && row(t("Hadiah nama baru", "Prize for the new name"), gift.coins, gift.credits)}<div className="mt-1 flex items-center justify-between border-t-2 border-surface pt-1.5 font-bold"><dt>{t("Total", "Total")}</dt><dd className="flex items-center gap-2"><span className="tabular-nums">{out.reward?.xp} XP</span><Price amount={out.reward?.coins ?? 0} currency="coins" /></dd></div></dl>
          <p className="mt-2 flex items-start gap-1.5 text-sm text-muted"><Percent aria-hidden className="mt-0.5 size-4 shrink-0" />{t("Freon, listrik tegangan tinggi, alat, sewa lahan, dan gaji datang lewat tagihan bulanan di tab Keuangan.", "Freon, high-voltage power, tools, land rent and wages come with the monthly bill in the Finances tab.")}</p>
        </div></GameWindow>);
  }
  return <GameWindow key="ac" open onOpenChange={(o) => !o && onClose()} size="xl" title={title} tools={<ShopTools id="ac" />} tab={tab} onTab={(v) => setTab(v as AcTab)} tabs={[{ value: "shop", label: t("Bengkel", "Workshop"), content: <Workshop onOut={setOut} /> }, { value: "services", label: t("Layanan & promo", "Services & deals"), content: <Services w={w} /> }, { value: "team", label: t("Kru", "Crew"), content: <Team w={w} /> }, { value: "money", label: bills ? t(`Keuangan (${bills})`, `Finances (${bills})`) : t("Keuangan", "Finances"), content: <RunningCosts shop="ac" /> }]} />;
}
