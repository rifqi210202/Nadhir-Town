"use client";
import { isEv } from "@/game/ev";
import clsx from "clsx";
import { ArrowDown, ArrowUp, ChartColumn, Equal, Table2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { formatAmount } from "@/components/ui/format";
import { BagIcon, BookIcon, CameraIcon, CarIcon, CoffeeIcon, CoinIcon, FlagIcon, GearIcon, GemIcon, HammerIcon, MapIcon, NeighborIcon, PaletteIcon, PowerIcon, StarIcon, TireIcon, TrophyIcon, TurboIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { track } from "@/game/drift";
import { oval } from "@/game/oval";
import { carPower, carWorth, type State } from "@/game/engine";
import { BOWS, bowsFor, dayAt } from "@/game/gifts";
import { useLang, type Text } from "@/game/i18n";
import { members, rankOf as fameRank, ranks } from "@/game/kopdar";
import { hearts, strongest } from "@/game/profile";
import { carSets } from "@/game/sets";
import { bestIds, carLogs, compare, habitsOf, lastDays, STATS, type Best, type BestId, type Measure } from "@/game/stats";
import { useGame, useNow } from "@/game/store";
import { tireClass } from "@/game/tires";

type Icon = (p: { className?: string; "aria-hidden"?: boolean }) => ReactNode;
const habitIcon: Record<string, Icon> = { race: FlagIcon, work: HammerIcon, drive: MapIcon, style: PaletteIcon, people: NeighborIcon, shop: BagIcon, fun: CoffeeIcon };
/** Days count in UTC, like everything else that happens once a day. */
const dateOf = (d: number, lang: "id" | "en", how: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) => new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { ...how, timeZone: "UTC" }).format(d * 86_400_000);
const useShow = () => { const { lang, t } = useLang(), n = (x: number) => formatAmount(x, lang), /** Like on the result of a race. */ part = (ms: number, digits: number) => `${(ms / 1000).toFixed(digits)} s`; return { lang, t, n, part }; };
/** How your car of this model looks, or how it left the factory. */
const lookOf = (s: State, model: string) => { const c = s.cars.find((x) => x.model === model); return c ? { model, paint: c.paint, rim: c.rim, fit: c.fit } : { model, paint: cat.carModel(model).paint }; };
const Tile = ({ Icon, label, value, note }: { Icon: Icon; label: string; value: ReactNode; note?: ReactNode }) => <div className="flex min-w-0 items-center gap-2 rounded-md border-2 border-line bg-surface p-2 shadow-card"><Icon className="size-9 shrink-0 short:size-7" /><div className="min-w-0"><dt className="text-xs leading-4 text-muted">{label}</dt><dd><span className="block text-lg leading-6 font-bold">{value}</span>{note && <span className="block text-xs leading-4 text-muted">{note}</span>}</dd></div></div>;
const Title = ({ children }: { children: ReactNode }) => <h3 className="wide text-lg leading-6 text-accent">{children}</h3>;

/** Who you are in this game, by what you do most. Stands on the profile too. */
export function TypeCard({ state, onHud }: { state: State; onHud?: boolean }) {
  const { t } = useLang(), top = habitsOf(state)[0], known = top.n > 0, Icon = known ? habitIcon[top.h.id] : StarIcon;
  return (
    <section aria-label={t("Tipe pemain", "Kind of player")} data-type={known ? top.h.id : "new"} className={clsx("relative flex items-end gap-3 overflow-hidden rounded-md border-2 bg-linear-to-br from-accent to-sky pr-3 text-on-accent", onHud ? "border-hud-line" : "border-accent")}>
      <Icon className="absolute -top-3 -right-3 size-28 rotate-12 opacity-25 max-sm:-top-6 max-sm:-right-7 max-sm:opacity-20" /><Avatar look={state.avatar} crop="hat" className="relative -mb-1 h-24 shrink-0 short:h-20" />
      <div className="relative min-w-0 self-center py-2"><p className="text-sm font-semibold">{t("Tipe pemainmu", "Your kind of player")}</p><p className="wide lettering text-xl leading-7 short:text-lg">{known ? t(...top.h.type) : t("Pendatang Baru", "Newcomer")}</p><p className="text-sm leading-4.5">{known ? t(...top.h.says) : t("Mainkan apa saja dulu, nanti ketahuan.", "Play anything you like, and we will see.")}</p></div>
    </section>);
}
/** The numbers everybody asks for first. */
export function KeyTiles({ state, className }: { state: State; className?: string }) {
  const { t, n } = useShow(), c = state.counts, k = (e: cat.EventName) => c[e] ?? 0, x = state.stats, runs = k("race_run"), wins = k("race_won"), logs = carLogs(x);
  return (
    <dl className={clsx("grid gap-2", className)}>
      <Tile Icon={TrophyIcon} label={t("Balapan dimenangkan", "Races won")} value={n(wins)} note={runs > 0 ? t(`${Math.round((100 * wins) / runs)}% dari ${n(runs)} balapan`, `${Math.round((100 * wins) / runs)}% of ${n(runs)} races`) : t("Belum pernah balapan", "No races yet")} />
      <Tile Icon={HammerIcon} label={t("Pekerjaan selesai", "Jobs finished")} value={n(k("job_collected"))} />
      <Tile Icon={CoinIcon} label={t("Koin didapat", "Coins earned")} value={n(x.money.in)} note={x.since ? t(`sejak ${dateOf(x.since, "id")}`, `since ${dateOf(x.since, "en")}`) : undefined} />
      <Tile Icon={CarIcon} label={t("Model pernah dimiliki", "Models ever owned")} value={n(state.known.filter((x) => !isEv(x)).length)} note={t(`dari ${cat.allCars.length} model`, `of ${cat.allCars.length} models`)} />
      <Tile Icon={BookIcon} label={t("Hari bermain", "Days played")} value={n(x.played)} note={x.row > 1 ? t(`${x.row} hari berturut-turut`, `${x.row} days in a row`) : undefined} />
      <Tile Icon={GearIcon} label={t("Mobil andalan", "Busiest car")} value={logs[0] ? <span className="block text-base leading-5">{cat.carModel(logs[0].model).name}</span> : "–"} note={logs[0] && t(`${n(logs[0].races)} balapan, ${n(logs[0].trips)} antaran`, `${n(logs[0].races)} races, ${n(logs[0].trips)} errands`)} />
    </dl>);
}

const measures: { id: Measure; name: Text; unit: Text }[] = [{ id: "races", name: ["Balapan", "Races"], unit: ["balapan", "races"] }, { id: "jobs", name: ["Pekerjaan", "Jobs"], unit: ["pekerjaan", "jobs"] }, { id: "coins", name: ["Koin", "Coins"], unit: ["koin", "coins"] }, { id: "xp", name: ["XP", "XP"], unit: ["XP", "XP"] }];
/** The first round number that is high enough and has a whole number for its half. */
const roof = (v: number) => { for (let k = 1; ; k *= 10) for (const x of k > 1 ? [1.2, 1.6, 2, 3, 4, 6, 8, 10] : [2, 4, 6, 8, 10]) if (v <= x * k) return Math.round(x * k); };
const chip = "flex h-10 cursor-pointer items-center rounded-pill border-2 border-line-input bg-surface px-3 text-sm font-bold text-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";
/** A column for every day. One color, because there is only one thing in it at a time. */
function DayChart({ state, today }: { state: State; today: number }) {
  const { lang, t, n } = useShow(), [what, setWhat] = useState<Measure>("races"), [span, setSpan] = useState<7 | 30>(7), [table, setTable] = useState(false), [at, setAt] = useState<number | null>(null), m = measures.find((x) => x.id === what)!;
  const days = lastDays(state.stats, today, span), top = roof(Math.max(1, ...days.map((x) => x.day?.[what] ?? 0))), cmp = compare(state.stats, today, 7, what), of = (x: (typeof days)[number]) => x.day?.[what] ?? null, high = days.reduce((b, x, i) => ((of(x) ?? 0) > (of(days[b]) ?? 0) ? i : b), 0);
  const label = (d: number, long?: boolean) => (d === today && !long ? t("Hari ini", "Today") : dateOf(d, lang, long ? { weekday: "long", day: "numeric", month: "long" } : span === 7 ? { weekday: "short" } : { day: "numeric", month: "short" })), say = (x: (typeof days)[number]) => (x.day ? `${n(of(x)!)} ${t(...m.unit)}` : t("belum dicatat", "not written down yet")), extra = (x: (typeof days)[number]) => (what === "races" && x.day?.races ? t(`${n(x.day.wins)} menang`, `${n(x.day.wins)} won`) : null);
  const near = (e: { clientX: number; currentTarget: HTMLElement }) => { const b = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(span - 1, Math.floor(((e.clientX - b.left) / b.width) * span)))); }, on = at === null ? null : days[at], diff = cmp.was === null ? null : cmp.is - cmp.was, Trend = !diff ? Equal : diff > 0 ? ArrowUp : ArrowDown;
  return (
    <section aria-label={t("Hari demi hari", "Day by day")} className="min-w-0 rounded-md border-2 border-line bg-surface p-3 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2"><Title>{t("Hari demi hari", "Day by day")}</Title><Button size="sm" variant="secondary" aria-pressed={table} onClick={() => setTable(!table)}>{table ? <ChartColumn aria-hidden className="size-4" /> : <Table2 aria-hidden className="size-4" />}{table ? t("Grafik", "Chart") : t("Tabel", "Table")}</Button></div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2"><fieldset className="flex gap-1.5"><legend className="sr-only">{t("Berapa hari", "How many days")}</legend>{([7, 30] as const).map((x) => <label key={x} className={chip}><input type="radio" name="stats-span" className="sr-only" checked={span === x} onChange={() => { setSpan(x); setAt(null); }} />{t(`${x} hari`, `${x} days`)}</label>)}</fieldset>
        <fieldset className="flex flex-wrap gap-1.5"><legend className="sr-only">{t("Yang dihitung", "What to count")}</legend>{measures.map((x) => <label key={x.id} className={chip}><input type="radio" name="stats-what" className="sr-only" checked={what === x.id} onChange={() => setWhat(x.id)} />{t(...x.name)}</label>)}</fieldset></div>
      {table ? <div tabIndex={0} role="group" aria-label={t("Tabel", "Table")} className="mt-3 max-h-60 overflow-y-auto rounded-sm border border-line"><table className="w-full text-sm"><thead className="sticky top-0 bg-accent-soft"><tr className="text-left [&_th]:px-2 [&_th]:py-1.5"><th scope="col">{t("Hari", "Day")}</th>{measures.map((x) => <th key={x.id} scope="col" className="text-right">{t(...x.name)}</th>)}</tr></thead>
        <tbody>{[...days].reverse().map((x) => <tr key={x.d} className="border-t border-line [&_td]:px-2 [&_td]:py-1 [&_td]:text-right [&_td]:tabular-nums"><th scope="row" className="px-2 py-1 text-left font-semibold whitespace-nowrap">{label(x.d) === t("Hari ini", "Today") ? label(x.d) : dateOf(x.d, lang, { day: "numeric", month: "short" })}</th>{measures.map((y) => <td key={y.id}>{x.day ? n(x.day[y.id]) : "–"}</td>)}</tr>)}</tbody></table></div>
      : <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
        <div aria-hidden className="flex h-40 flex-col justify-between text-right text-xs leading-none text-muted tabular-nums short:h-30">{[top, top / 2, 0].map((x) => <span key={x} className="-my-1.5">{n(x)}</span>)}</div>
        <div role="group" tabIndex={0} data-chart={what} aria-label={t(`${m.name[0]} per hari, ${span} hari terakhir. Panah kiri dan kanan membaca hari demi hari.`, `${m.name[1]} per day, the last ${span} days. The left and right arrows read them one by one.`)} onPointerMove={near} onPointerDown={near} onPointerLeave={(e) => e.pointerType === "mouse" && setAt(null)} onBlur={() => setAt(null)}
          onKeyDown={(e) => { const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!step) return; e.preventDefault(); setAt((x) => (x === null ? span - 1 : Math.max(0, Math.min(span - 1, x + step)))); }} className="relative h-40 rounded-xs short:h-30">
          {[0, 50, 100].map((y) => <i key={y} aria-hidden className={clsx("absolute inset-x-0 h-px", y ? "bg-line/60" : "bg-line-input")} style={{ bottom: `${y}%` }} />)}
          <div className="absolute inset-0 flex">{days.map((x, i) => { const v = of(x); return <div key={x.d} data-day={x.d} data-value={v ?? undefined} className={clsx("relative flex h-full min-w-0 flex-1 items-end justify-center px-px", at === i && "bg-accent-soft/70")}>
            {v !== null && v > 0 && <span className={clsx("w-full max-w-6 rounded-t-xs transition-[height] duration-300", at === i ? "bg-accent-hover" : "bg-accent")} style={{ height: `${Math.max(2, (100 * v) / top)}%` }} />}
            {v !== null && v > 0 && i === high && at === null && <span className="absolute text-xs leading-none font-bold whitespace-nowrap" style={{ bottom: `calc(${(100 * v) / top}% + 4px)` }}>{n(v)}</span>}</div>; })}</div>
          {on && <div role="status" className="pointer-events-none absolute -top-2 z-10 w-max rounded-sm bg-hud px-2.5 py-1.5 text-center text-on-hud shadow-pop" style={{ left: `${((at! + 0.5) / span) * 100}%`, transform: `translateX(-${((at! + 0.5) / span) * 100}%)` }}><b className="block leading-5">{say(on)}</b><span className="block text-xs">{label(on.d, true)}</span>{extra(on) && <span className="block text-xs">{extra(on)}</span>}</div>}
        </div>
        <span /><div aria-hidden className="mt-1.5 flex text-xs leading-4 text-muted">{days.map((x, i) => { const show = span === 7 || i % 7 === 1; return <span key={x.d} className={clsx("relative h-4 min-w-0 flex-1", x.d === today && "font-bold text-ink")}>{show && <span className={clsx("absolute whitespace-nowrap", span === 30 && x.d === today ? "right-0" : "left-1/2 -translate-x-1/2")}>{label(x.d)}</span>}</span>; })}</div>
      </div>}
      <p className="mt-2.5 flex items-start gap-1.5 text-sm" data-week={cmp.is}>{diff !== null && <Trend aria-hidden className={clsx("mt-0.5 size-4 shrink-0", diff > 0 ? "text-success" : "text-muted")} strokeWidth={3} />}<span>{t(`7 hari terakhir: ${n(cmp.is)} ${m.unit[0]}.`, `The last 7 days: ${n(cmp.is)} ${m.unit[1]}.`)} {cmp.was === null ? t(`Dicatat sejak ${dateOf(state.stats.since || today, "id")}.`, `Written down since ${dateOf(state.stats.since || today, "en")}.`) : t(`7 hari sebelumnya: ${n(cmp.was)}.`, `The 7 days before: ${n(cmp.was)}.`)}</span></p>
    </section>);
}
/** What fills your days, the most first. */
function Habits({ state }: { state: State }) {
  const { t, n } = useShow(), list = habitsOf(state), top = Math.max(1, list[0].n);
  return <section aria-label={t("Paling sering kamu lakukan", "What you do most")} className="min-w-0 rounded-md border-2 border-line bg-surface p-3 shadow-card"><Title>{t("Paling sering kamu lakukan", "What you do most")}</Title>
    <dl className="mt-2 space-y-2">{list.map(({ h, n: v }) => { const Icon = habitIcon[h.id]; return <div key={h.id} data-habit={h.id} className="flex items-center gap-2"><Icon className="size-7 shrink-0" /><div className="min-w-0 grow"><dt className="text-sm leading-5 font-semibold">{t(...h.name)}</dt><dd className="flex items-center gap-1.5"><span aria-hidden className="h-3 min-w-0.5 rounded-r-xs bg-accent" style={{ width: `calc((100% - 3.5rem) * ${v / top})` }} /><span className="text-sm leading-4 font-bold">{n(v)}</span></dd></div></div>; })}</dl></section>;
}

const records: Record<BestId, { Icon: Icon; name: Text; how: Text }> = {
  time: { Icon: FlagIcon, name: ["Waktu tercepat", "Fastest time"], how: ["Selesaikan satu drag race", "Finish one drag race"] }, speed: { Icon: TurboIcon, name: ["Kecepatan tertinggi", "Top speed"], how: ["Selesaikan satu drag race", "Finish one drag race"] },
  react: { Icon: PowerIcon, name: ["Reaksi tercepat", "Quickest start"], how: ["Tekan gas begitu lampu hijau", "Press the gas on green"] }, streak: { Icon: TrophyIcon, name: ["Menang beruntun", "Wins in a row"], how: ["Menangkan satu balapan", "Win one race"] },
  margin: { Icon: StarIcon, name: ["Kemenangan paling tipis", "Closest win"], how: ["Menangkan satu drag race", "Win one drag race"] }, coins: { Icon: CoinIcon, name: ["Koin terbanyak sehari", "Most coins in a day"], how: ["Dapatkan koin", "Earn some coins"] },
  races: { Icon: TireIcon, name: ["Balapan terbanyak sehari", "Most races in a day"], how: ["Ikut satu balapan", "Run one race"] }, jobs: { Icon: HammerIcon, name: ["Pekerjaan terbanyak sehari", "Most jobs in a day"], how: ["Selesaikan satu pekerjaan", "Finish one job"] },
};
export const recordName = (id: BestId) => records[id].name;
export function useRecord() { const { t, n, part } = useShow(); return (id: BestId, b: Best) => (id === "time" ? part(b.v, 2) : id === "react" || id === "margin" ? part(b.v, 3) : id === "speed" ? `${n(b.v)} km/h` : id === "coins" ? t(`${n(b.v)} koin`, `${n(b.v)} ${b.v === 1 ? "coin" : "coins"}`) : id === "streak" ? t(`${n(b.v)} kali`, `${n(b.v)} ${b.v === 1 ? "win" : "wins"}`) : id === "races" ? t(`${n(b.v)} balapan`, `${n(b.v)} ${b.v === 1 ? "race" : "races"}`) : t(`${n(b.v)} pekerjaan`, `${n(b.v)} ${b.v === 1 ? "job" : "jobs"}`)); }
function Records({ state }: { state: State }) {
  const { lang, t, n, part } = useShow(), show = useRecord(), x = state.stats, drift = Object.entries(state.drift.best).sort((a, b) => b[1] - a[1])[0], round = Object.entries(state.oval.lap).sort((a, b) => a[1] - b[1])[0], tire = Object.entries(state.tires.best).sort((a, b) => a[1] - b[1])[0];
  const plate = (id: string, Icon: Icon, name: string, value: string | null, note: string, model?: string) => (
    <li key={id} data-record={id} data-set={value !== null} className={clsx("relative flex min-w-0 flex-col overflow-hidden rounded-md border-2 p-2.5", value ? "border-coins-ink/45 bg-linear-to-b from-warning-soft to-surface shadow-card" : "border-dashed border-line-input bg-surface-sunken")}>
      <p className="flex items-center gap-1.5 text-sm leading-4.5 font-semibold"><Icon className={clsx("size-6 shrink-0", !value && "opacity-45 grayscale")} />{name}</p>
      {value ? <><p className="wide mt-1 text-lg leading-7">{value}</p>{model && <CarSprite {...lookOf(state, model)} view="side" className="-my-[8%] mx-auto w-[82%]!" />}{!model && <Icon aria-hidden className="mx-auto my-2 size-16 opacity-90 drop-shadow-md short:size-12" />}<p className="mt-auto pt-1 text-xs leading-4 text-muted">{model && <b className="block text-ink">{cat.carModel(model).name}</b>}{note}</p></> : <p className="mt-1 text-sm text-muted">{note}</p>}</li>);
  return (
    <div className="space-y-3"><p>{t("Rekor pribadimu. Rekor balapan yang pecah juga muncul di layar hasil.", "Your personal records. When a race breaks one, the result says so too.")}</p>
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4 short:grid-cols-4">{bestIds.map((id) => { const b = x.best[id], r = records[id]; return plate(id, r.Icon, t(...r.name), b ? show(id, b) : null, b ? dateOf(b.d, lang) : t(`${r.how[0]}.`, `${r.how[1]}.`), b?.model); })}
        {plate("drift", TireIcon, t("Poin drift terbaik", "Best drift"), drift ? t(`${n(drift[1])} poin`, `${n(drift[1])} points`) : null, drift ? t(...track(drift[0]).name) : t("Selesaikan satu balapan drift.", "Finish one drift race."))}
        {plate("oval", FlagIcon, t("Putaran oval tercepat", "Fastest oval lap"), round ? part(round[1] / 60, 2) : null, round ? t(...oval(round[0]).name) : t("Selesaikan satu balapan oval.", "Finish one oval race."))}
        {plate("tires", TireIcon, t("Ganti ban tercepat", "Fastest tire change"), tire ? part(tire[1], 2) : null, tire ? t(...tireClass(tire[0]).name) : t("Selesaikan satu lomba ganti ban.", "Finish one tire change."))}
        {plate("row", BookIcon, t("Hari main beruntun", "Days in a row"), x.bestRow ? t(`${n(x.bestRow)} hari`, `${n(x.bestRow)} ${x.bestRow === 1 ? "day" : "days"}`) : null, x.row ? t(`Sekarang ${n(x.row)} hari`, `${n(x.row)} right now`) : t("Main hari ini.", "Play today."))}
        {plate("strong", PowerIcon, t("Mobil paling bertenaga", "Strongest car"), `${n(carPower(strongest(state)[0]))} HP`, t("Di garasimu sekarang", "In your garage now"), strongest(state)[0].model)}</ul></div>);
}

function Cars({ state }: { state: State }) {
  const { t, n } = useShow(), logs = carLogs(state.stats), [all, setAll] = useState(false), top = logs.slice(0, 3), shown = all ? logs : logs.slice(0, 10), rate = (c: { races: number; wins: number }) => (c.races ? `${Math.round((100 * c.wins) / c.races)}%` : "–");
  if (!logs.length) return <div className="py-6 text-center"><CarSprite {...lookOf(state, state.cars[0].model)} className="mx-auto w-52! opacity-60" /><p className="font-bold">{t("Belum ada mobil yang dicatat", "No car in the book yet")}</p><p className="text-muted">{t("Balapan atau antar barang dulu, lalu lihat lagi di sini.", "Race or run an errand, then look here again.")}</p></div>;
  return (
    <div className="space-y-3">
      <ol aria-label={t("Tiga mobil tersibuk", "The three busiest cars")} className="grid grid-cols-3 items-end gap-2">{[1, 0, 2].map((i) => { const c = top[i]; return c ? <li key={c.model} data-top={i + 1} className="min-w-0 text-center"><CarSprite {...lookOf(state, c.model)} className={clsx("mx-auto", i ? "w-[88%]! max-w-40 short:max-w-24" : "w-full! max-w-48 short:max-w-28")} /><div className={clsx("on-hud rounded-t-md px-1.5 pt-1.5 pb-2 text-on-hud", i === 0 ? "gloss-blue min-h-26 short:min-h-20" : i === 1 ? "bg-accent min-h-22 short:min-h-18" : "bg-hud-raised min-h-18")}><b className="wide block text-lg leading-6">{i + 1}</b><b className="line-clamp-2 text-sm leading-4.5">{cat.carModel(c.model).name}</b><span className="block text-xs leading-4 text-on-hud-muted">{t(`${n(c.races)} balapan`, `${n(c.races)} ${c.races === 1 ? "race" : "races"}`)}</span><span className="block text-xs leading-4 text-on-hud-muted">{t(`${n(c.trips)} antaran`, `${n(c.trips)} ${c.trips === 1 ? "errand" : "errands"}`)}</span></div></li> : <li key={i} aria-hidden />; })}</ol>
      <table className="w-full text-sm"><thead><tr className="border-b-2 border-accent bg-accent-soft [&_th]:px-2 [&_th]:py-1.5"><th scope="col" className="text-left">{t("Mobil", "Car")}</th><th scope="col" className="text-right">{t("Balapan", "Races")}</th><th scope="col" className="text-right">{t("Menang", "Won")}</th><th scope="col" className="text-right max-sm:hidden">{t("Persen", "Rate")}</th><th scope="col" className="text-right">{t("Antaran", "Errands")}</th></tr></thead>
        <tbody>{shown.map((c) => <tr key={c.model} data-car={c.model} className="border-b border-line [&_td]:px-2 [&_td]:text-right [&_td]:tabular-nums"><th scope="row" className="py-1 pl-1 text-left font-semibold"><span className="flex items-center gap-2"><CarSprite small {...lookOf(state, c.model)} className="w-14! shrink-0" /><span className="leading-4.5">{cat.carModel(c.model).name}</span></span></th><td>{n(c.races)}</td><td>{n(c.wins)}</td><td className="max-sm:hidden">{rate(c)}</td><td>{n(c.trips)}</td></tr>)}</tbody></table>
      {logs.length > 10 && <Button variant="secondary" size="sm" onClick={() => setAll(!all)}>{all ? t("Tampilkan 10 teratas", "Show the top 10") : t(`Tampilkan semua ${logs.length} mobil`, `Show all ${logs.length} cars`)}</Button>}
      <p className="text-sm text-muted">{t(`Dihitung per model sejak ${dateOf(state.stats.since, "id")}. Mobil yang sudah dijual tetap ada di sini.`, `Counted per model since ${dateOf(state.stats.since, "en")}. Cars you sold stay in the list.`)}</p>
    </div>);
}

function Money({ state }: { state: State }) {
  const { t, n } = useShow(), m = state.stats.money, worth = state.cars.reduce((a, x) => a + carWorth(x), 0), since = state.stats.since;
  const pair = (Icon: Icon, name: string, into: number, out: number, now: number) => { const top = Math.max(1, into, out), row = (label: string, v: number) => <div className="mt-2"><dt className="text-sm leading-5 text-muted">{label}</dt><dd className="flex items-center gap-2"><span aria-hidden className="h-4 min-w-0.5 rounded-r-xs bg-accent" style={{ width: `calc((100% - 6rem) * ${v / top})` }} /><b>{n(v)}</b></dd></div>;
    return <section aria-label={name} className="min-w-0 rounded-md border-2 border-line bg-surface p-3 shadow-card"><div className="flex items-center gap-2"><Icon className="size-9" /><div><Title>{name}</Title><p className="text-sm leading-4.5">{t(`Sekarang punya ${n(now)}`, `You have ${n(now)} now`)}</p></div></div><dl>{row(t("Masuk", "In"), into)}{row(t("Keluar", "Out"), out)}</dl><p className="mt-2 border-t border-line pt-2 text-sm font-semibold">{into === out ? t("Masuk dan keluar sama banyak.", "As much came in as went out.") : into > out ? t(`${n(into - out)} lebih banyak masuk daripada keluar.`, `${n(into - out)} more came in than went out.`) : t(`${n(out - into)} lebih banyak keluar daripada masuk.`, `${n(out - into)} more went out than came in.`)}</p></section>; };
  return (
    <div className="space-y-3"><div className="grid gap-3 md:grid-cols-2 short:grid-cols-2">{pair(CoinIcon, t("Koin", "Coins"), m.in, m.out, state.coins)}{pair(GemIcon, t("Gems", "Gems"), m.gemsIn, m.gemsOut, state.credits)}</div>
      <dl className="grid grid-cols-2 gap-2 max-md:*:last:col-span-2 md:grid-cols-3 short:grid-cols-3 short:*:last:col-span-1!"><Tile Icon={CarIcon} label={t("Nilai koleksi mobil", "What your cars are worth")} value={n(worth)} /><Tile Icon={BagIcon} label={t("Barang dibeli", "Things bought")} value={n(state.counts.item_bought ?? 0)} /><Tile Icon={CoinIcon} label={t("Rata-rata koin sehari", "Coins on an average day")} value={n(Math.round(state.stats.days.reduce((a, d) => a + d.coins, 0) / Math.max(1, state.stats.days.length)))} note={t(`${STATS.days} hari main terakhir`, `the last ${STATS.days} days played`)} /></dl>
      <p className="text-sm text-muted">{since ? t(`Dicatat sejak ${dateOf(since, "id")}. Koin yang hanya ditahan di balai lelang tidak dihitung.`, `Written down since ${dateOf(since, "en")}. Coins that are only held in the auction hall do not count.`) : null}</p></div>);
}

/** Every number there is, by topic. */
function Everything({ state }: { state: State }) {
  const { t, n } = useShow(), c = state.counts, k = (e: cat.EventName) => n(c[e] ?? 0), of = (a: number, b: number) => `${n(a)}/${n(b)}`;
  const groups: [string, Icon, [string, ReactNode][]][] = [
    [t("Balapan", "Races"), FlagIcon, [[t("Ikut balapan", "Races run"), k("race_run")], [t("Menang", "Won"), k("race_won")], [t("Oper gigi sempurna", "Perfect shifts"), k("perfect_shift")], [t("Menang di peta", "Won on the map"), k("street_won")], [t("Bab cerita tamat", "Chapters finished"), k("story_chapter")], [t("Taruhan mobil dimenangkan", "Races for cars won"), k("bet_won")], [t("Taruhan koin dimenangkan", "Coin races won"), k("pot_won")], [t("Piala Grand Prix", "Grand Prix cups"), k("prix_cup")], [t("Juara umum kejuaraan", "Championships won"), k("champ_won")], [t("Balapan drift dimenangkan", "Drift races won"), k("drift_won")], [t("Drag jarak dimenangkan", "Distance drag races won"), k("strip_won")], [t("Balapan oval dimenangkan", "Oval races won"), k("oval_won")], [t("Menang lawan teman", "Won against friends"), k("duel_won")]]],
    [t("Mobil", "Cars"), CarIcon, [[t("Mobil dimiliki", "Cars owned"), n(state.cars.length)], [t("Model pernah dimiliki", "Models ever owned"), of(state.known.filter((x) => !isEv(x)).length, cat.allCars.length)], [t("Koleksi lengkap", "Sets completed"), of(state.sets.length, carSets.length)], [t("Mobil dicat", "Cars painted"), k("car_painted")], [t("Mobil dicuci", "Cars washed"), k("car_washed")], [t("Bagian mesin di-upgrade", "Engine parts upgraded"), k("engine_upgraded")], [t("Rongsokan diperbaiki", "Wrecks restored"), k("car_restored")], [t("Lelang dimenangkan", "Auctions won"), k("auction_won")], [t("Juara kontes mobil", "Car shows won"), k("show_won")]]],
    [t("Garasi dan kerja", "Garage and work"), HammerIcon, [[t("Pekerjaan selesai", "Jobs finished"), k("job_collected")], [t("Servis di dealer", "Services at a dealer"), k("dealer_served")], [t("Tukar tambah", "Trade-ins"), k("car_traded")], [t("Mobil dari pameran", "Cars from the motor show"), k("fair_bought")], [t("Shift kru pameran", "Shifts at the motor show"), k("fair_shift")], [t("Karyawan dealer diterima", "Dealer staff hired"), k("hrd_hired")], [t("Uji tenaga", "Power tests"), k("dyno_run")], [t("Mobil listrik dicas", "Electric cars charged"), k("ev_charged")], [t("Mobil diasuransikan", "Cars insured"), k("car_insured")], [t("Klaim asuransi", "Insurance claims"), k("claim_paid")], [t("Truk disewakan", "Trucks rented out"), k("truck_rented")], [t("Angkot disewakan", "Angkots rented out"), k("angkot_rented")], [t("Mobil pelanggan dicuci", "Customers' cars washed"), k("carwash_done")], [t("Bus berangkat", "Coaches sent out"), k("bus_trip")], [t("Food truck dibuka", "Food trucks opened"), k("food_truck")], [t("Ambulans disewakan", "Ambulances rented out"), k("ambulance_rented")], [t("Travel berangkat", "Travel vans sent out"), k("travel_trip")], [t("Penumpang taxi online", "Online taxi passengers"), k("taxi_ride")], [t("Pelajaran mengemudi", "Driving lessons"), k("lesson_done")], [t("Antaran selesai", "Deliveries finished"), k("delivery_done")], [t("Mobil disewakan", "Cars rented out"), k("car_rented")], [t("Mobil diderek", "Cars towed"), k("tow_done")], [t("Mesin dirakit", "Engines built"), k("engine_built")], [t("Jalan-jalan", "Long trips"), k("tour_done")], [t("Titik petualangan", "Adventure stops"), k("trail_step")], [t("Rintangan dibereskan", "Obstacles cleared"), k("block_cleared")], [t("Usaha dikumpulkan", "Business visits"), k("biz_collected")], [t("Tamu istimewa diantar", "Special guests driven"), k("celeb_ride")], [t("Film diputar", "Films shown"), k("show_done")], [t("Kontrak sponsor selesai", "Sponsor contracts done"), k("sponsor_done")], [t("Hari bonus diambil", "Bonus days taken"), n(state.daily.days)]]],
    [t("Tetangga dan teman", "Neighbors and friends"), NeighborIcon, [[t("Tetangga dibantu", "Neighbors helped"), k("neighbor_helped")], [t("Hati dari tetangga", "Hearts from neighbors"), n(hearts(state))], [t("Kado dikirim", "Gifts sent"), k("gift_sent")], [t("Pita persahabatan", "Bows of friendship"), n(Object.values(state.gifts.points).reduce((a, p) => a + Math.min(BOWS.length, bowsFor(p)), 0))], [t("Mobil impian dibuat", "Dream cars made"), k("dream_done")], [t("Kopdar dan Sunmori", "Car meets"), k("meet_joined")], [t("Koneksi", "Connections"), of(Object.keys(state.kopdar.friends).length, members.length)], [t("Dikenal sebagai", "Known as"), t(...ranks[fameRank(state.kopdar.fame)].name)]]],
    [t("Santai dan koleksi", "Fun and collecting"), CameraIcon, [[t("Kuis booth pameran", "Quizzes at the motor show"), k("fair_quiz")], [t("Soal kuis benar", "Quiz answers right"), k("quiz_right")], [t("Medali emas ganti ban", "Gold tire changes"), k("tires_gold")], [t("Cap paspor", "Passport stamps"), k("stamp_made")], [t("Stiker dibeli", "Stickers bought"), k("sticker_bought")], [t("Foto diambil", "Photos taken"), k("photo_taken")], [t("Kotak kejutan dibuka", "Surprise boxes opened"), k("box_opened")], [t("Tarikan gacha", "Gacha pulls"), n(state.gacha.pulls)], [t("Petualangan peta selesai", "Map adventures finished"), k("trail_done")]]],
  ];
  return <div className="gap-3 max-md:space-y-3 md:columns-2 short:columns-2 short:space-y-0">{groups.map(([name, Icon, rows]) => <section key={name} className="mb-3 break-inside-avoid rounded-md border-2 border-line bg-surface p-3 shadow-card"><h3 className="wide flex items-center gap-2 text-lg leading-6 text-accent"><Icon className="size-7" />{name}</h3><dl className="mt-1.5">{rows.map(([label, value]) => <div key={label} className="flex items-baseline justify-between gap-3 border-t border-line py-1 first:border-0"><dt className="text-sm leading-5">{label}</dt><dd className="text-right font-bold">{value}</dd></div>)}</dl></section>)}</div>;
}

/** S109 to S113. The book with everything the game knows about you. It changes nothing. */
export function StatsWindow({ onClose }: { onClose: () => void }) {
  const { state } = useGame(), { t } = useLang(), today = dayAt(useNow(60_000));
  return <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t("Statistik", "Statistics")} tabs={[
    { value: "sum", label: t("Ringkasan", "Overview"), content: <div className="grid gap-3 md:grid-cols-2 md:items-start short:grid-cols-2 short:items-start"><div className="min-w-0 space-y-3"><TypeCard state={state} /><KeyTiles state={state} className="grid-cols-2" /></div><DayChart state={state} today={today} /><div className="md:col-span-2 short:col-span-2"><Habits state={state} /></div></div> },
    { value: "best", label: t("Rekor", "Records"), content: <Records state={state} /> }, { value: "cars", label: t("Mobil", "Cars"), content: <Cars state={state} /> }, { value: "money", label: t("Uang", "Money"), content: <Money state={state} /> }, { value: "all", label: t("Semua angka", "All numbers"), content: <Everything state={state} /> },
  ]} />;
}
