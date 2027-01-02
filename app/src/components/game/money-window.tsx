"use client";
import clsx from "clsx";
import { Building2, Car, Check, Clock, Droplets, Gem, Gift, MapPinned, Package, Recycle, ScanLine, Landmark, Snowflake, Signpost, Store, TriangleAlert, Users, Zap } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount } from "@/components/ui/format";
import { AcIcon, AudioIcon, InteriorIcon, VoltIcon, RepairIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import { AC, acBooks, costsOf as acCosts, promoOf as acPromo, promosAhead } from "@/game/ac";
import { AUDIO, billSum, booksNow, costsOf, fineFor, promoOn, stopped, unpaid, type Bill, type AnyJob } from "@/game/audio";
import { carModel } from "@/game/catalog";
import { dayOf, TUTORIAL_DONE, type State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { INTERIOR, promoOn as interiorPromo } from "@/game/interior";
import { nameOf } from "@/game/names";
import { paydayOf, payFine, plainIds, STAFF, staffNow, teamOf, unpaidWages, type PlainId } from "@/game/staff";
import { costsOf as voltCosts, promoOf as voltPromo, promosAhead as voltAhead, VOLT, voltBooks } from "@/game/volt";
import { costsOf as repairCosts, promoOf as repairPromo, promosAhead as repairAhead, REPAIR, repairBooks } from "@/game/repair";
import { standing } from "@/game/land";
import { weekEnd, weekOf } from "@/game/league";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { carTax, fineOf, income, luxuryOf, nextBill, owed, TAX, taxes, taxNow, taxSum, type TaxBill, type TaxId } from "@/game/tax";

type Text = readonly [string, string];
const icons: Record<TaxId, typeof Car> = { car: Car, land: Building2, biz: Store, sign: Signpost, luxury: Gem };
/** The shops with running costs of their own, see audio.ts and interior.ts. */
type Shop = { name: Text; short: Text; parts: Text; icon: typeof AudioIcon; bill: "payAudioBill" | "payInteriorBill" | "payAcBill" | "payVoltBill" | "payRepairBill" };
const shops: Record<"audio" | "interior" | "ac" | "volt" | "repair", Shop> = {
  audio: { name: ["Spesialis Audio Mobil", "Car audio shop"], short: ["Audio Mobil", "Car audio"], parts: ["Modal alat audio", "Audio parts"], icon: AudioIcon, bill: "payAudioBill" },
  interior: { name: ["Spesialis Interior Mobil", "Car interior shop"], short: ["Interior Mobil", "Car interior"], parts: ["Modal bahan interior", "Interior materials"], icon: InteriorIcon, bill: "payInteriorBill" },
  ac: { name: ["Spesialis AC Mobil & Bus", "Car & coach AC specialist"], short: ["Spesialis AC", "AC specialist"], parts: ["Modal spare part AC", "AC spare parts"], icon: AcIcon, bill: "payAcBill" },
  volt: { name: ["Spesialis Kelistrikan Mobil", "Car electrics specialist"], short: ["Kelistrikan", "Electrics"], parts: ["Modal lampu & spare part", "Lamps and spare parts"], icon: VoltIcon, bill: "payVoltBill" },
  repair: { name: ["Bengkel Mobil", "Car workshop"], short: ["Bengkel Mobil", "Workshop"], parts: ["Modal oli & spare part", "Oil and spare parts"], icon: RepairIcon, bill: "payRepairBill" },
};
export type ShopId = keyof typeof shops;
const shopIds = Object.keys(shops) as ShopId[], books = (s: State, k: ShopId, now: number) => (k === "ac" ? acBooks(s.ac, now) : k === "volt" ? voltBooks(s.volt, now) : k === "repair" ? repairBooks(s.repair, now) : booksNow<AnyJob>(s[k], now));
/** What a shop has cost this month. Only the AC shop has freon, and only the electrics shop a tax of its own, a scanner and old batteries. */
const costsHere = (s: State, k: ShopId, now: number): { power: number; care: number; wage: number; total: number; freon?: number; rent?: number; tax?: number; scan?: number; waste?: number; bonus?: number; token?: number } => (k === "ac" ? acCosts(acBooks(s.ac, now), now) : k === "volt" ? voltCosts(voltBooks(s.volt, now), now) : k === "repair" ? repairCosts(repairBooks(s.repair, now), now) : costsOf(booksNow<AnyJob>(s[k], now), now));
/** What still has to be paid, taxes and the shops together. */
export function billsOf(s: State, now: number) {
  const tax = owed(taxNow(s, now)), shop = shopIds.flatMap((k) => unpaid(books(s, k, now))), pay = unpaidWages(staffNow(s, now)).map((x) => x.b), sum = tax.reduce((n, b) => n + taxSum(b) + fineOf(b, now), 0) + shop.reduce((n, b) => n + billSum(b) + fineFor(b, now), 0) + pay.reduce((n, b) => n + b.wage + payFine(b, now), 0);
  return { count: tax.length + shop.length + pay.length, sum, late: pay.some((b) => now > b.due) || tax.some((b) => now > b.due) || shop.some((b) => now > b.due) };
}
/** The wages of this month in the businesses with a payday of their own. */
const wagesNow = (s: State, now: number) => { const x = staffNow(s, now); return plainIds.reduce((n, id) => n + paydayOf(x.hr.houses[id], id, x.hr.week || weekOf(now), now).wage, 0); };
const costsNow = (s: State, now: number) => shopIds.reduce((n, k) => n + costsHere(s, k, now).total, 0) + wagesNow(s, now);
/** Coins that will be needed: the open bills and what this month has cost so far. */
const ahead = (s: State, now: number) => { const t = taxNow(s, now); return billsOf(s, now).sum + costsNow(s, now) + (s.level >= TAX.level ? taxSum(nextBill({ ...s, tax: t }, now)) : 0); };
/** Nearly nothing left, or less than what is coming. */
export const cashLow = (s: State, now: number) => { const need = ahead(s, now); return need > 0 && s.coins < Math.max(need, 200); };

const useDay = () => { const { t } = useLang(); return (at: number) => t(new Date(at).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" }), new Date(at).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })); };
const useMonth = () => { const day = useDay(); return (week: number) => `${day(weekEnd(week - 1) + 1000)} – ${day(weekEnd(week) - 1000)}`; };
const Line = ({ icon: Icon, name, says, coins, minus, strong }: { icon?: typeof Car; name: ReactNode; says?: ReactNode; coins: number; minus?: boolean; strong?: boolean }) => { const { lang } = useLang(); return (
  <div className={clsx("flex items-center gap-2.5 py-1.5", strong && "border-t-2 border-line font-bold")}>{Icon && <Icon aria-hidden className="size-5 shrink-0 text-accent" />}<dt className="min-w-0 grow leading-5">{name}{says && <span className="block text-sm font-normal text-muted">{says}</span>}</dt><dd className="shrink-0">{minus && coins > 0 ? <span className="font-bold tabular-nums">−{formatAmount(coins, lang)}</span> : <Price amount={coins} currency="coins" />}</dd></div>); };

/** Whether bills are paid by themselves. */
function Auto({ what, on }: { what: ShopId | "tax" | "hr"; on: boolean }) {
  const { act, pending } = useGame(), { t } = useLang();
  return <button type="button" role="switch" aria-checked={on} data-auto={what} disabled={pending === `auto-${what}`} onClick={() => act("autoPay", { what, on: !on }, `auto-${what}`)} className="mt-3 flex min-h-12 w-full items-center gap-3 rounded-lg border-2 border-line bg-surface p-2.5 text-left hover:border-line-input">
    <span aria-hidden className={clsx("flex h-7 w-12 shrink-0 items-center rounded-pill p-1 transition", on ? "justify-end bg-success" : "bg-line-input")}><span className="size-5 rounded-pill bg-surface shadow-card" /></span>
    <span className="min-w-0 leading-5"><b className="block">{t("Bayar otomatis", "Pay by itself")}</b><span className="text-sm text-muted">{on ? t("Dibayar sendiri begitu koinnya cukup, tanpa denda.", "Paid as soon as you have the coins, without a fine.") : t("Mati: kamu bayar sendiri sebelum jatuh tempo.", "Off: you pay yourself before the due date.")}</span></span></button>;
}
/** One bill that waits, with the day it is due and the fine once it is late. */
function Open({ id, title, sum, fine, due, now, note, onPay }: { id: string; title: string; sum: number; fine: number; due: number; now: number; note?: string; onPay: () => void }) {
  const { state, pending } = useGame(), { t, lang } = useLang(), day = useDay(), late = now > due, short = sum + fine - state.coins;
  return (
    <section data-bill={id} data-late={late} aria-label={title} className={clsx("mt-3 flex flex-wrap items-center gap-3 rounded-lg border-2 p-3", late ? "border-danger bg-danger-soft" : "border-coins bg-warning-soft")}><Clock aria-hidden className={clsx("size-7 shrink-0", late ? "text-danger" : "text-accent")} /><div className="min-w-0 grow basis-48 leading-5"><p className="font-bold">{title}</p><p className="text-sm">{late ? t(`Telat! Jatuh temponya ${day(due - 1000)}. Denda ${formatAmount(fine, "id")} koin.`, `Late! It was due on ${day(due - 1000)}. A fine of ${formatAmount(fine, "en")} coins.`) : t(`Jatuh tempo ${day(due - 1000)}. Lewat itu kena denda.`, `Due on ${day(due - 1000)}. After that there is a fine.`)}</p>{note && <p className="text-sm font-semibold">{note}</p>}</div>
      <Button disabled={short > 0} loading={pending === `pay-${id}`} onClick={onPay}>{short > 0 ? t(`Kurang ${formatAmount(short, lang)}`, `${formatAmount(short, lang)} short`) : t("Bayar", "Pay")}<Price amount={sum + fine} currency="coins" className={short > 0 ? undefined : "text-on-cta!"} /></Button></section>);
}
const usePay = () => { const { act } = useGame(), toast = useToast(), { t } = useLang(), done = (coins: number) => { play("coins"); toast({ tone: "reward", title: t("Lunas", "Paid"), detail: t(`${formatAmount(coins, "id")} koin dibayar.`, `${formatAmount(coins, "en")} coins paid.`) }); }; return {
  shop: async (shop: ShopId, week: number) => { const r = await act(shops[shop].bill, { week }, `pay-${shop}-${week}`); if (r?.paid) done(r.paid.coins); }, tax: async (week: number) => { const r = await act("payTax", { week }, `pay-tax-${week}`); if (r?.paid) done(r.paid.coins); } }; };

/** S162. What a shop costs to run: power, water and tools, wages, and what came in. Also a tab in the shop itself. */
export function RunningCosts({ shop }: { shop: ShopId }) {
  const { state } = useGame(), { t, lang } = useLang(), now = useNow(1000), pay = usePay(), month = useMonth(), x = shops[shop], w = books(state, shop, now), u = w.use, c = costsHere(state, shop, now), week = u.week || weekOf(now);
  const spent = u.parts + c.total + (c.token ?? 0), own = shop === "ac" || shop === "volt" || shop === "repair", most = Math.max(u.in, spent, 1), bar = (name: string, n: number, look: string) => <div className="flex items-center gap-2 py-0.5"><span className="w-24 shrink-0 text-sm font-semibold">{name}</span><span className="h-4 grow overflow-hidden rounded-pill bg-surface-sunken"><span className={clsx("block h-full rounded-pill", look)} style={{ width: `${(n / most) * 100}%` }} /></span><b className="w-16 shrink-0 text-right text-sm tabular-nums">{formatAmount(n, lang)}</b></div>;
  return (
    <div data-testid="running-costs" data-shop={shop} data-total={c.total}>
      {stopped(w, now) && <p className="flex items-center gap-2 rounded-lg border-2 border-danger bg-danger-soft p-3 font-bold"><Zap aria-hidden className="size-6 shrink-0 text-danger" />{t("Listriknya diputus karena tagihannya telat. Mobil baru belum bisa dikerjakan sampai dibayar.", "The power is off because a bill is late. No new car can start until it is paid.")}</p>}
      {unpaid(w).map((b) => <Open key={b.week} id={`${shop}-${b.week}`} title={t(`Tagihan operasional ${month(b.week)}`, `Running costs ${month(b.week)}`)} sum={billSum(b)} fine={fineFor(b, now)} due={b.due} now={now} note={[shop !== "repair" && t(`Listrik ${b.power}`, `Power ${b.power}`), b.freon !== undefined && `Freon ${b.freon}`, own ? t(`Alat ${b.care}`, `Tools ${b.care}`) : t(`Air dan alat ${b.care}`, `Water and tools ${b.care}`), b.rent !== undefined && t(`Lahan ${b.rent}`, `Land ${b.rent}`), b.tax !== undefined && t(`Pajak ${b.tax}`, `Tax ${b.tax}`), b.scan !== undefined && `Scanner ${b.scan}`, !!b.waste && t(`Limbah ${b.waste}`, `Waste ${b.waste}`), !!b.bonus && `Bonus ${b.bonus}`, t(`Gaji ${b.wage}`, `Wages ${b.wage}`)].filter(Boolean).join(" · ")} onPay={() => pay.shop(shop, b.week)} />)}
      <h3 className="mt-3 text-lg font-bold">{t("Bulan ini", "This month")} <span className="text-sm font-normal text-muted">{month(week)}</span></h3>
      <div className="mt-1">{bar(t("Pemasukan", "Income"), u.in, "bg-success")}{bar(t("Pengeluaran", "Expenses"), spent, "bg-danger")}</div>
      <dl className="mt-2">
        <Line icon={Package} name={t(...x.parts)} says={t("Sudah dipotong saat bayaran diambil", "Already taken off when you collect")} coins={u.parts} minus />
        {c.token !== undefined ? <Line icon={Zap} name={t("Token listrik", "Electricity tokens")} says={t(`Dibayar di muka. Alat memakai ${u.kwh} kWh, lampu dan kompresor sekitar ${Math.round(REPAIR.drain * 1.44)} kWh sehari`, `Paid in advance. Tools used ${u.kwh} kWh, lights and compressors about ${Math.round(REPAIR.drain * 1.44)} kWh a day`)} coins={c.token} minus /> : <Line icon={Zap} name={shop === "ac" ? t("Listrik tegangan tinggi", "High-voltage power") : t("Listrik & Utilitas", "Power & Utilities")} says={t(`${u.kwh} kWh alat, ditambah toko dan ${w.staff.length} karyawan`, `${u.kwh} kWh of tools, plus the shop and ${w.staff.length} staff`)} coins={c.power} minus />}
        {c.freon !== undefined && <Line icon={Snowflake} name={t("Stok freon", "Freon")} says={t("R134a dan R1234yf yang terpakai", "The R134a and R1234yf you used")} coins={c.freon} minus />}
        <Line icon={Droplets} name={own ? t("Perawatan alat", "Tool care") : t("Air, kebersihan & perawatan alat", "Water, cleaning & tool care")} says={t(`${u.jobs} mobil dikerjakan`, `${u.jobs} ${u.jobs === 1 ? "car" : "cars"} worked on`)} coins={c.care} minus />
        {c.rent !== undefined && <Line icon={MapPinned} name={t("Sewa & pajak lahan", "Land rent & tax")} says={t("Dihitung per hari", "Counted by the day")} coins={c.rent} minus />}
        {c.tax !== undefined && <Line icon={Landmark} name={t("Pajak usaha", "Business tax")} says={t(`${(shop === "repair" ? REPAIR : VOLT).tax * 100}% dari pemasukan`, `${(shop === "repair" ? REPAIR : VOLT).tax * 100}% of what came in`)} coins={c.tax} minus />}
        {c.scan !== undefined && <Line icon={ScanLine} name={t("Lisensi scanner & internet", "Scanner licence and internet")} says={t("Supaya komputer mobil baru bisa dibaca", "To read the computers of new cars")} coins={c.scan} minus />}
        {c.waste !== undefined && <Line icon={Recycle} name={shop === "repair" ? t("Limbah oli & part bekas", "Used oil and old parts") : t("Limbah aki bekas", "Old batteries")} says={t("Diangkut ke tempat daur ulang", "Taken away to be recycled")} coins={c.waste} minus />}
        {c.bonus !== undefined && <Line icon={Gift} name={t("Bonus akhir bulan", "Bonus at the end of the month")} says={t("Untuk yang kerjanya bagus, bisa dimatikan di tab Karyawan", "For good work, can be switched off on the Team tab")} coins={c.bonus} minus />}
        <Line icon={Users} name={t("Gaji Karyawan", "Wages")} says={t(`${w.staff.length} orang, dihitung per hari kerja`, `${w.staff.length} ${w.staff.length === 1 ? "person" : "people"}, counted by the day`)} coins={c.wage} minus />
        <Line strong name={u.in >= spent ? t("Laba sejauh ini", "Profit so far") : t("Rugi sejauh ini", "Loss so far")} coins={Math.abs(u.in - spent)} minus={u.in < spent} /></dl>
      <Auto what={shop} on={w.auto} />
      <p className="mt-3 text-sm text-muted">{t("Satu bulan di game adalah satu minggu, Senin sampai Minggu. Tagihannya datang tiap Senin dan dibayar paling lambat hari Rabu; telat kena denda 10%. Kalau sebulan tidak ada mobil yang dikerjakan, usahanya dianggap libur dan tidak ada tagihan.", "A month of the game is one week, Monday to Sunday. The bill comes on Monday and is due on Wednesday; late means a fine of 10%. In a month without a single car the shop is on holiday, and there is no bill.")}</p>
    </div>
  );
}

/** The running costs of every shop that stands, one at a time. */
function AllCosts() {
  const { state } = useGame(), { t } = useLang(), now = useNow(5000), here = shopIds.filter((k) => standing(state, k, now)), [want, setWant] = useState<ShopId>(), late = here.find((k) => unpaid(books(state, k, now)).length), shop = want ?? late ?? here[0];
  if (!shop) return <p className="flex flex-col items-center gap-2 rounded-lg bg-surface-sunken p-6 text-center"><span className="flex gap-2"><AudioIcon className="size-14" /><InteriorIcon className="size-14" /><AcIcon className="size-14" /><VoltIcon className="size-14" /><RepairIcon className="size-14" /></span>{t("Biaya operasional muncul setelah Spesialis Audio, Interior, AC, Kelistrikan, atau Bengkel Mobil berdiri. Lahannya dijual di Toko, tab Lahan usaha.", "Running costs appear once the audio, interior, AC or electrics shop or the workshop stands. Their land is sold in the Shop, tab Business land.")}</p>;
  return <>{here.length > 1 && <div role="group" aria-label={t("Pilih usaha", "Choose a business")} className={clsx("mb-3 grid gap-2", here.length > 2 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2")}>{here.map((k) => { const { icon: Icon, short } = shops[k], open = unpaid(books(state, k, now)).length; return <button key={k} type="button" data-shop-pick={k} aria-pressed={k === shop} onClick={() => setWant(k)} className={clsx("flex min-h-12 items-center gap-2 rounded-md border-2 px-2 py-1 text-left leading-5 font-bold", k === shop ? "border-accent bg-accent-soft" : "border-line bg-surface")}><Icon className="size-8 shrink-0" />{t(...short)}{open > 0 && ` (${open})`}</button>; })}</div>}<RunningCosts key={shop} shop={shop} /></>;
}

/** Payday at one of the businesses without a monthly bill: what it costs now, and what still waits. */
export function PaydayCard({ id }: { id: PlainId }) {
  const { state, act } = useGame(), { t, lang } = useLang(), now = useNow(5000), toast = useToast(), month = useMonth(), s = staffNow(state, now), h = s.hr.houses[id], d = paydayOf(h, id, s.hr.week || weekOf(now), now), name = t(...nameOf(state, id));
  const pay = async (week: number) => { const r = await act("payWages", { id, week }, `pay-hr-${id}-${week}`); if (!r?.payday) return; play("coins"); toast({ tone: "reward", title: t("Gajian beres", "Everybody is paid"), detail: r.payday.perk ? t(`${r.payday.wage} koin gaji, dan pelanggan tetap membawa ${r.payday.perk} koin.`, `${r.payday.wage} coins in wages, and the regulars brought ${r.payday.perk} coins.`) : t(`${r.payday.wage} koin gaji dibayar.`, `${r.payday.wage} coins paid in wages.`) }); };
  return <div data-payday={id}>{h.bills.filter((b) => b.paid === undefined).map((b) => <Open key={b.week} id={`hr-${id}-${b.week}`} title={t(`Gajian ${name}, ${month(b.week)}`, `Payday at ${name}, ${month(b.week)}`)} sum={b.wage} fine={payFine(b, now)} due={b.due} now={now} note={b.perk ? t(`Kalau tepat waktu, pelanggan tetap membawa ${b.perk} koin`, `Paid in time, the regulars bring ${b.perk} coins`) : undefined} onPay={() => pay(b.week)} />)}
    <p className="mt-2 rounded-md bg-accent-soft p-2.5 text-sm leading-5">{h.took ? t(`Bulan ini usahanya menghasilkan ${formatAmount(h.took, "id")} koin. Gajian Senin nanti ${formatAmount(d.wage, "id")} koin, dan pelanggan tetap membawa ${formatAmount(d.perk, "id")} koin.`, `The business made ${formatAmount(h.took, "en")} coins this month. Payday on Monday costs ${formatAmount(d.wage, "en")} coins, and the regulars bring ${formatAmount(d.perk, lang)} coins.`) : t("Bulan ini belum ada pemasukan, jadi belum ada gaji yang harus dibayar.", "Nothing came in this month yet, so there are no wages to pay.")}</p></div>;
}
/** S207. Payday in every business that stands. */
function Payday() {
  const { state } = useGame(), { t } = useLang(), now = useNow(5000), day = useDay(), s = staffNow(state, now), plain = plainIds.filter((id) => standing(state, id, now)), big = shopIds.filter((id) => standing(state, id, now)), week = s.hr.week || weekOf(now), sum = plain.reduce((n, id) => n + paydayOf(s.hr.houses[id], id, week, now).wage, 0) + big.reduce((n, id) => n + costsHere(state, id, now).wage, 0);
  if (!plain.length && !big.length) return <p className="rounded-lg bg-surface-sunken p-6 text-center">{t("Belum ada usaha yang berdiri, jadi belum ada karyawan.", "No business stands yet, so nobody works for you.")}</p>;
  return <div data-testid="payday" data-sum={sum}><p className="rounded-lg bg-accent-soft p-3 leading-5">{t("Satu bulan di game adalah satu minggu. Semua usahamu gajian setiap Senin. Yang berikutnya", "A month of the game is one week. Every business pays its people on Monday. The next one is")} <b>{day(weekEnd(weekOf(now)))}</b>.</p>
    {plain.flatMap((id) => (s.hr.houses[id].bills.some((b) => b.paid === undefined) ? [<PaydayCard key={id} id={id} />] : []))}
    <dl className="mt-3">{[...big, ...plain].map((id) => { const own = id in shops, n = teamOf(s, id).length, wage = own ? costsHere(state, id as ShopId, now).wage : paydayOf(s.hr.houses[id as PlainId], id as PlainId, week, now).wage; return <Line key={id} icon={Users} name={t(...nameOf(state, id))} says={`${t(`${n} karyawan`, `${n} ${n === 1 ? "person" : "people"}`)}${own ? t(", ikut tagihan operasional", ", part of the running costs") : ""}`} coins={wage} />; })}<Line strong name={t("Gaji bulan ini", "Wages this month")} coins={sum} /></dl>
    <Auto what="hr" on={state.hr.auto} />
    <p className="mt-3 text-sm text-muted">{t(`Delapan usaha sewa tidak pernah membayar gaji lebih dari ${STAFF.cap * 100}% pemasukannya. Karyawan yang jago dan betah membawa pelanggan tetap. Gaji telat kena denda 10% dan membuat orang ingin pergi.`, `The eight hire businesses never pay more than ${STAFF.cap * 100}% of what they made. Skilled, happy people bring regular customers. Late wages cost 10% more and make people want to leave.`)}</p></div>;
}

function Taxes() {
  const { state } = useGame(), { t, lang } = useLang(), now = useNow(1000), pay = usePay(), day = useDay(), month = useMonth(), tax = taxNow(state, now), s = { ...state, tax }, b = nextBill(s, now), cars = [...state.cars].sort((x, y) => carModel(x.model).price - carModel(y.model).price);
  if (state.level < TAX.level) return <p className="rounded-lg bg-surface-sunken p-6 text-center">{t(`Pajak baru mulai di level ${TAX.level}.`, `Taxes start at level ${TAX.level}.`)}</p>;
  return (
    <div data-testid="taxes" data-next={taxSum(b)}>
      {owed(tax).map((x) => <Open key={x.week} id={`tax-${x.week}`} title={t(`Pajak ${month(x.week)}`, `Taxes ${month(x.week)}`)} sum={taxSum(x)} fine={fineOf(x, now)} due={x.due} now={now} note={taxes.filter((k) => x[k.id]).map((k) => `${t(...k.short)} ${formatAmount(x[k.id], lang)}`).join(" · ")} onPay={() => pay.tax(x.week)} />)}
      <h3 className="mt-3 text-lg font-bold">{t("Perkiraan bulan ini", "This month so far")}</h3><p className="text-sm text-muted">{t(`Tagihannya keluar ${day(weekEnd(b.week))}, dibayar paling lambat ${day(b.due - 1000)}.`, `The bill comes on ${day(weekEnd(b.week))} and is due on ${day(b.due - 1000)}.`)}</p>
      <dl className="mt-2">{taxes.map((k) => <Line key={k.id} icon={icons[k.id]} name={t(...k.name)} says={t(...k.says)} coins={b[k.id]} />)}
        {b.off > 0 && <Line name={t("Keringanan", "Relief")} says={t(`Pajak sebulan paling banyak ${TAX.cap * 100}% dari koin yang masuk (${formatAmount(income(s), "id")})`, `A month never costs more than ${TAX.cap * 100}% of the coins that came in (${formatAmount(income(s), "en")})`)} coins={b.off} minus />}
        <Line strong name={t("Jumlah", "Total")} coins={taxSum(b)} /></dl>
      <details className="mt-2 rounded-lg border-2 border-line p-3"><summary className="cursor-pointer font-bold">{t(`Pajak tiap mobil (${cars.length})`, `Tax for each car (${cars.length})`)}</summary><ul className="mt-1 text-sm">{cars.map((c, i) => <li key={c.id} className="flex justify-between gap-2 border-b border-line py-1 last:border-0"><span>{carModel(c.model).name}</span><span className="tabular-nums">{formatAmount(carTax(c.model, i), lang)}{luxuryOf(c) > 0 && ` + ${formatAmount(luxuryOf(c), lang)} ${t("mewah", "luxury")}`}</span></li>)}</ul></details>
      <Auto what="tax" on={tax.auto} />
      <p className="mt-3 text-sm text-muted">{t(`Telat bayar kena denda ${TAX.late * 100}% untuk setiap minggu, paling banyak ${TAX.most * 100}%. Mobil dan usahamu tidak pernah disita. Kalau sebulan tidak ada koin yang masuk, pajaknya nol.`, `Late means a fine of ${TAX.late * 100}% for every week, ${TAX.most * 100}% at most. Your cars and businesses are never taken away. In a month without any income the taxes are zero.`)}</p>
    </div>
  );
}

function Summary({ onTab }: { onTab: (tab: string) => void }) {
  const { state } = useGame(), { t, lang } = useLang(), now = useNow(1000), tax = taxNow(state, now), s = { ...state, tax }, open = billsOf(state, now), next = state.level >= TAX.level ? taxSum(nextBill(s, now)) : 0, costs = costsNow(state, now), need = open.sum + next + costs, low = cashLow(state, now), got = income(s), share = need ? Math.min(1, state.coins / need) : 1;
  return (
    <div data-testid="money-summary" data-low={low}>
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-3 border-surface bg-linear-to-br from-[#1b86c4] to-[#0c4f86] p-3 text-on-hud shadow-pop"><div><p className="text-sm font-semibold">{t("Koinmu sekarang", "Your coins now")}</p><p className="wide text-xl tabular-nums">{formatAmount(state.coins, lang)}</p></div><div className="text-right"><p className="text-sm font-semibold">{t("Masuk bulan ini", "Came in this month")}</p><p className="wide text-xl tabular-nums">+{formatAmount(got, lang)}</p></div></section>
      {low && <p role="alert" className="anim-pop mt-3 flex items-start gap-2 rounded-lg border-2 border-danger bg-danger-soft p-3 font-semibold"><TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-danger" />{t("Kasmu hampir habis! Koinmu belum cukup untuk biaya yang akan datang. Kerjakan beberapa pesanan dulu sebelum belanja.", "You are nearly out of cash! Your coins do not cover what is coming. Do a few jobs before you go shopping.")}</p>}
      <dl className="mt-3 rounded-lg border-2 border-line p-3"><Line icon={Clock} name={t("Tagihan yang belum dibayar", "Bills not paid yet")} says={open.count ? (open.late ? t(`${open.count} tagihan, ada yang telat`, `${open.count} open, and one is late`) : t(`${open.count} tagihan`, `${open.count} open`)) : t("Semua lunas", "All paid")} coins={open.sum} /><Line icon={Store} name={t("Operasional bulan ini", "Running costs this month")} says={t("Listrik, freon, perawatan, lahan, dan gaji", "Power, freon, tool care, land and wages")} coins={costs} /><Line icon={Car} name={t("Perkiraan pajak bulan ini", "Taxes this month, so far")} coins={next} /><Line strong name={t("Perlu disiapkan", "To keep aside")} coins={need} /></dl>
      <div className="mt-2 h-3 overflow-hidden rounded-pill bg-surface-sunken" aria-hidden><div className={clsx("h-full rounded-pill", low ? "bg-danger" : "bg-success")} style={{ width: `${share * 100}%` }} /></div><p className="mt-1 text-sm text-muted">{need ? t(`Koinmu menutup ${Math.floor(share * 100)}% dari yang perlu disiapkan.`, `Your coins cover ${Math.floor(share * 100)}% of what to keep aside.`) : t("Belum ada yang perlu dibayar.", "Nothing to pay yet.")}</p>
      <div className="mt-3 grid grid-cols-2 gap-2"><Button variant="secondary" onClick={() => onTab("ops")}>{t("Operasional", "Running costs")}</Button><Button variant="secondary" onClick={() => onTab("tax")}>{t("Pajak", "Taxes")}</Button></div>
    </div>
  );
}

function History() {
  const { state } = useGame(), { t, lang } = useLang(), now = useNow(5000), month = useMonth(), tax = taxNow(state, now).bills;
  const status = (b: TaxBill | Bill, fine: number) => <span className={clsx("inline-flex items-center gap-1 text-sm font-semibold", b.paid === undefined ? "text-danger" : "text-success")}>{b.paid !== undefined && <Check aria-hidden className="size-4" strokeWidth={3} />}{b.paid === undefined ? t("Belum dibayar", "Not paid") : fine ? t(`Lunas, denda ${fine}`, `Paid, fine ${fine}`) : t("Lunas", "Paid")}</span>;
  const row = (key: string, title: string, sum: number, detail: string, end: ReactNode) => <li key={key} className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-0"><span className="min-w-0 leading-5"><b className="block">{title}</b><span className="text-sm text-muted">{detail}</span></span><span className="shrink-0 text-right"><b className="block tabular-nums">{formatAmount(sum, lang)}</b>{end}</span></li>;
  return (
    <div data-testid="money-history"><h3 className="text-lg font-bold">{t("Pajak", "Taxes")}</h3>{tax.length ? <ul>{tax.map((b) => row(`t${b.week}`, month(b.week), taxSum(b) + fineOf(b, now), taxes.filter((k) => b[k.id]).map((k) => `${t(...k.short)} ${b[k.id]}`).join(" · "), status(b, b.fine ?? 0)))}</ul> : <p className="py-2 text-muted">{t("Belum ada. Tagihan pertama keluar hari Senin.", "None yet. The first bill comes on Monday.")}</p>}
      {shopIds.map((k) => { const shop = books(state, k, now).bills; return <section key={k}><h3 className="mt-4 text-lg font-bold">{t(...shops[k].name)}</h3>{shop.length ? <ul>{shop.map((b) => row(`${k}${b.week}`, month(b.week), billSum(b) + fineFor(b, now), t(`${b.jobs} mobil · masuk ${formatAmount(b.in, "id")} · laba ${formatAmount(b.in - b.parts - billSum(b), "id")}`, `${b.jobs} ${b.jobs === 1 ? "car" : "cars"} · in ${formatAmount(b.in, "en")} · profit ${formatAmount(b.in - b.parts - billSum(b), "en")}`), status(b, b.fine ?? 0)))}</ul> : <p className="py-2 text-muted">{t("Belum ada tagihan operasional.", "No running costs yet.")}</p>}</section>; })}</div>
  );
}

export type MoneyTab = "sum" | "ops" | "pay" | "tax" | "past";
/** S161. Money that goes out: the summary, the running costs of the shops, taxes, and what was paid before. */
export function MoneyWindow({ tab, onTab, onClose }: { tab: MoneyTab; onTab: (tab: MoneyTab) => void; onClose: () => void }) {
  const { t } = useLang(), go = (v: string) => onTab(v as MoneyTab);
  return <GameWindow open onOpenChange={(o) => !o && onClose()} size="lg" title={t("Keuangan & Operasional", "Finances")} tab={tab} onTab={go} tabs={[{ value: "sum", label: t("Ringkasan", "Summary"), content: <Summary onTab={go} /> }, { value: "ops", label: t("Operasional", "Running costs"), content: <AllCosts /> }, { value: "pay", label: t("Gajian", "Payday"), content: <Payday /> }, { value: "tax", label: t("Pajak", "Taxes"), content: <Taxes /> }, { value: "past", label: t("Riwayat", "History"), content: <History /> }]} />;
}

const KEY = "garage-audio-news";
/** Tells once a day about the promotions of the shops, and about bills that wait. */
export function useMoneyNews(now: number, free: boolean) {
  const { state } = useGame(), { t } = useLang(), toast = useToast(), today = dayOf(now), audio = standing(state, "audio", now) && state.level >= AUDIO.level, cabin = standing(state, "interior", now) && state.level >= INTERIOR.level, ice = standing(state, "ac", now) && state.level >= AC.level, spark = standing(state, "volt", now) && state.level >= VOLT.level, fix = standing(state, "repair", now) && state.level >= REPAIR.level, learnt = state.tutorial >= TUTORIAL_DONE;
  useEffect(() => {
    if (!free || !learnt) return; let seen = ""; try { seen = localStorage.getItem(KEY) ?? ""; } catch {} if (seen === today || seen === "off") return;
    const bills = billsOf(state, now), news = [{ on: audio, promo: promoOn(now), name: ["Spesialis Audio", "Audio shop"] }, { on: cabin, promo: interiorPromo(now), name: ["Spesialis Interior", "Interior shop"] }, ...(() => { const p = ice ? promosAhead(state.ac.seed, now)[0] : undefined; return p && dayOf(p.from) === today ? [{ on: true, promo: { name: [`${acPromo(p.id).name[0]} −${p.cut}%`, `${acPromo(p.id).name[1]} −${p.cut}%`], says: acPromo(p.id).says }, name: ["Spesialis AC", "AC specialist"] }] : []; })(), ...(() => { const p = spark ? voltAhead(state.volt.seed, now)[0] : undefined; return p && dayOf(p.from) === today ? [{ on: true, promo: { name: [`${voltPromo(p.id).name[0]} −${p.cut}%`, `${voltPromo(p.id).name[1]} −${p.cut}%`], says: voltPromo(p.id).says }, name: ["Spesialis Kelistrikan", "Electrics shop"] }] : []; })(), ...(() => { const p = fix ? repairAhead(state.repair.seed, now)[0] : undefined; return p && dayOf(p.from) === today ? [{ on: true, promo: { name: [`${repairPromo(p.id).name[0]} −${p.cut}%`, `${repairPromo(p.id).name[1]} −${p.cut}%`], says: repairPromo(p.id).says }, name: ["Bengkel Mobil", "Workshop"] }] : []; })()].filter((x) => x.on && x.promo); if (!bills.count && !news.length) return;
    try { localStorage.setItem(KEY, today); } catch {}
    for (const { promo, name } of news) toast({ tone: "reward", title: t(`${name[0]}: ${promo!.name[0]}`, `${name[1]}: ${promo!.name[1]}`), detail: t(`${promo!.says[0]}. Pelanggan lebih ramai hari ini!`, `${promo!.says[1]}. More customers today!`) });
    if (bills.count) toast({ tone: bills.late ? "error" : "info", title: bills.late ? t("Tagihanmu telat!", "A bill is late!") : t("Ada tagihan baru", "There is a new bill"), detail: t("Buka Keuangan di garasi untuk membayar.", "Open Finances in the garage to pay.") });
  }, [free, learnt, today, audio, cabin, ice, spark, state, now, t, toast]);
}
