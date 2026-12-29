"use client";
import clsx from "clsx";
import { ArrowDown, ArrowLeft, ArrowUp, Lock, TimerOff } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { WrenchIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { CHAMP, champId, league, leaguesFor, orderOf, over, placeOf, runNow, seasonOf, sideOf, tableOf, type League, type Run } from "@/game/champ";
import { carPower, carStop, type Outcome, type State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { weekEnd, weekOf } from "@/game/league";
import { seconds } from "@/game/race";
import { useGame, useNow } from "@/game/store";
import { chapters } from "@/game/story";
import { useKind, useRaceCars } from "./race-kind";
import { CarCare, CarSelect, nextCar, useStopText } from "./car-care";
import { PitReport, PitRow } from "./pit-crew";
import { AdReport } from "./sponsor-window";
import { picture } from "./race-street";
import { XpGain } from "./xp-gain";
import { useEnergy, useWorn } from "./energy";

const metals = [["#ffe36b", "#d18a00"], ["#f2f6fa", "#8497a8"], ["#f0a96b", "#9c5423"]] as const;
/** Gold, silver or bronze on a ribbon in the color of the class. */
export function Medal({ place, ribbon = ["#4d9be0", "#1557a3"], className, faded }: { place: 0 | 1 | 2; ribbon?: readonly [string, string]; className?: string; faded?: boolean }) {
  const id = useId(), [light, dark] = metals[place];
  return (
    <svg aria-hidden viewBox="0 0 64 84" className={clsx(faded && "opacity-35 grayscale", className)} strokeLinejoin="round">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor={light} /><stop offset="1" stopColor={dark} /></linearGradient></defs>
      <path d="M10 2h17l12 30-14 8Z" fill={ribbon[1]} stroke="#08264a" strokeWidth="2.500" /><path d="M54 2H37L25 32l14 8Z" fill={ribbon[0]} stroke="#08264a" strokeWidth="2.500" />
      <circle cx="32" cy="56" r="25" fill={dark} stroke="#08264a" strokeWidth="3" /><circle cx="32" cy="55" r="20" fill={`url(#${id})`} stroke={dark} strokeWidth="1.500" /><path d="M18 50a16 16 0 0 1 12-10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85" />
      <text x="32" y="65" textAnchor="middle" fontSize="28" fontWeight="900" fill="#3a1c00" className="wide">{place + 1}</text>
    </svg>
  );
}

const useDriver = () => { const { state } = useGame(), { t } = useLang(); return (l: League, run: Run, who: string) => { const d = seasonOf(l.id, run.week).drivers.find((x) => x.m.id === who); return d ? { name: d.m.name, look: d.m.look, d } : { name: t("Kamu", "You"), look: state.avatar, d: undefined }; }; };
const PlaceTag = ({ place }: { place: number }) => <span className={clsx("wide grid size-7 shrink-0 place-items-center rounded-pill text-sm", place === 0 ? "bg-coins text-on-cta" : place < 3 ? "bg-hud text-on-hud" : "bg-surface-sunken text-ink")}>{place + 1}</span>;

/** The table of the season. `moved` shows who climbed in the last race. */
function Standings({ l, run, moved }: { l: League; run: Run; moved?: boolean }) {
  const { t } = useLang(), driver = useDriver(), now = tableOf(l.id, run), was = moved && run.rounds.length > 1 ? tableOf(l.id, run, run.rounds.length - 1) : null, begun = run.rounds.length > 0;
  return (
    <ol aria-label={t("Klasemen", "Standings")} className="overflow-hidden rounded-md border-2 border-line">{now.map((p, i) => { const { name, look, d } = driver(l, run, p.who), up = was ? placeOf(was, p.who) - i : 0; return (
      <li key={p.who} className={clsx("flex min-h-11 items-center gap-2 border-b border-line px-2 py-0.5 last:border-0", !d && "bg-warning-soft")}>
        <PlaceTag place={i} /><Avatar look={look} crop="face" className="size-9 shrink-0 rounded-pill bg-sky" />
        <span className="min-w-0 grow leading-4"><b className="block truncate text-sm">{name}</b>{d && <span className="block truncate text-xs text-muted">{cat.carModel(d.car).name}, {d.power} HP</span>}</span>
        {d && <span aria-hidden className="w-13 shrink-0"><CarSprite small model={d.car} paint={d.m.car.paint} rim={d.m.car.rim} view="side" className="-my-[8%]" /></span>}
        {up !== 0 && <span className={clsx("flex shrink-0 items-center text-xs font-bold", up > 0 ? "text-success" : "text-danger")} role="img" aria-label={up > 0 ? t(`naik ${up}`, `up ${up}`) : t(`turun ${-up}`, `down ${-up}`)}>{up > 0 ? <ArrowUp className="size-4" strokeWidth={3} /> : <ArrowDown className="size-4" strokeWidth={3} />}{Math.abs(up)}</span>}
        <span className="w-14 shrink-0 text-right text-sm tabular-nums">{begun ? <><b className="text-base">{p.points}</b> {t("poin", "pts")}</> : "-"}</span></li>); })}</ol>
  );
}
/** The five towns, with your place in the ones that are done. */
const Stops = ({ l, run }: { l: League; run: Run }) => { const { t } = useLang(), { stops } = seasonOf(l.id, run.week); return (
  <ol aria-label={t("Lima seri musim ini", "The five races of this season")} className="grid grid-cols-5 gap-1.5">{stops.map((s, k) => { const done = k < run.rounds.length, here = k === run.rounds.length, place = done ? placeOf(orderOf(l.id, run, k)) : -1; return (
    <li key={s} className={clsx("relative overflow-hidden rounded-md border-2 text-center", here ? "border-cta" : "border-line")}><div aria-hidden className={clsx("h-12 bg-cover bg-center short:h-9", !done && !here && "opacity-55")} style={{ backgroundImage: picture(`${chapters[s].place}-card`) }} />
      <p className="truncate px-0.5 text-xs leading-5 font-semibold">{t(...chapters[s].town)}</p>{done && <span className={clsx("absolute top-1 left-1/2 -translate-x-1/2 rounded-pill border-2 border-surface px-1.5 text-sm leading-6 font-bold", place === 0 ? "bg-coins text-on-cta" : "bg-hud text-on-hud")}>{run.rounds[k].score === null ? <TimerOff aria-label={t("start terlalu cepat", "jumped the start")} className="my-1 size-4" /> : `#${place + 1}`}</span>}</li>); })}</ol>); };

const Medals = ({ l, state }: { l: League; state: State }) => { const { t } = useLang(), have = state.champ.medals[l.id] ?? [0, 0, 0]; return <span role="img" aria-label={t(`${have[0]} emas, ${have[1]} perak, ${have[2]} perunggu`, `${have[0]} gold, ${have[1]} silver, ${have[2]} bronze`)} className="flex gap-1">{([0, 1, 2] as const).map((p) => <span key={p} className="relative"><Medal place={p} ribbon={l.color} faded={!have[p]} className="h-12 drop-shadow-[0_2px_0_rgb(0_0_0/.3)] short:h-9" />{have[p] > 1 && <span className="absolute -right-1 -bottom-1 rounded-pill border border-surface bg-hud px-1 text-xs leading-4 font-bold text-on-hud">x{have[p]}</span>}</span>)}</span>; };

/** S72. The four classes, then the season of one of them. */
export function ChampTab({ pick, onPick, onRace, onCrew }: { pick: string | null; onPick: (id: string | null) => void; onRace: (rival: string, car: string) => void; onCrew: () => void }) {
  const { state } = useGame(), { lang, t } = useLang(), energy = useEnergy(), now = useNow(1000), left = formatTime(Math.ceil((weekEnd(weekOf(now)) - now) / 60000) * 60, lang), ev = !!useKind()?.ev, cars = useRaceCars();
  if (pick && !!league(pick).ev === ev && state.level >= league(pick).level) return <Season key={pick} l={league(pick)} now={now} left={left} onBack={() => onPick(null)} onRace={onRace} onCrew={onCrew} />;
  return (
    <>
      <div className="mb-3 rounded-md border-2 border-accent bg-accent-soft p-3"><h3 className="wide text-lg text-accent">{t("Lima seri, satu juara umum", "Five races, one champion")}</h3>
        <p className="text-sm">{t(`Setiap musim kamu melawan tujuh pembalap yang sama di ${CHAMP.rounds} kota. Catatan waktumu memberi poin, dan poin terbanyak jadi juara umum. Mobil yang boleh ikut dibatasi tenaganya, jadi mobil kecilmu juga bisa juara. Musim baru dibuka ${left} lagi.`, `Every season you race the same seven drivers in ${CHAMP.rounds} towns. Your time gives points, and the most points win the season. Every class has a power limit, so your small cars can win too. A new season opens in ${left}.`)}</p></div>
      <ul className="grid gap-3 sm:grid-cols-2">{leaguesFor(ev).map((l) => { const run = runNow(state, l.id, now), low = state.level < l.level, n = run.rounds.length, end = over(run), place = placeOf(tableOf(l.id, run)), fits = cars.some((c) => carPower(c) <= l.max), town = chapters[seasonOf(l.id, run.week).stops[Math.min(n, CHAMP.rounds - 1)]]; return (
        <li key={l.id} className={clsx("flex flex-col overflow-hidden rounded-md border-2 shadow-card", end ? "border-success" : "border-line")}>
          <div className="relative h-26 bg-cover bg-center short:h-20" style={{ backgroundImage: picture(`${town.place}-wide`) }}><div className={clsx("absolute inset-0 bg-linear-to-t from-hud/80 to-hud/5", low && "backdrop-grayscale")} />
            <span className="wide absolute top-2 left-3 rounded-pill border-2 border-surface px-2.5 text-sm leading-6 text-hud" style={{ background: `linear-gradient(${l.color[0]}, #fff)` }}>{t(`maks ${l.max} HP`, `max ${l.max} HP`)}</span><span className="absolute top-2 right-2"><Medals l={l} state={state} /></span>
            <h4 className="wide lettering absolute bottom-1.5 left-3 text-lg leading-5 text-surface">{t(...l.name)}</h4></div>
          <div className="flex grow flex-wrap items-center gap-x-3 gap-y-2 p-3 short:p-2"><div className="min-w-40 grow basis-0 text-sm leading-5">
            <p className="font-bold">{end ? t(`Musim selesai, peringkat ${place + 1}`, `Season over, place ${place + 1}`) : n ? t(`Seri ${n + 1} dari ${CHAMP.rounds}, kamu peringkat ${place + 1}`, `Race ${n + 1} of ${CHAMP.rounds}, you are in place ${place + 1}`) : t(`Seri pertama di ${town.town[0]}`, `First race in ${town.town[1]}`)}</p>
            <p className="flex flex-wrap items-center gap-x-2">{t("Juara umum", "Champion")} <Price amount={l.prize[0]} currency="coins" className="text-sm" />{!state.champ.medals[l.id]?.[0] && <Price amount={l.credits} currency="credits" className="text-sm" />}</p></div>
            {low ? <p className="flex h-9 items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {l.level}</p> : <Button size="sm" variant={end ? "secondary" : "primary"} aria-label={`${end ? t("Lihat hasil", "See the result") : n ? t("Lanjut", "Go on") : t("Ikut", "Join")}, ${t(...l.name)}`} onClick={() => onPick(l.id)}>{end ? t("Lihat hasil", "See the result") : n ? t("Lanjut", "Go on") : t("Ikut", "Join")}</Button>}
            {!low && !fits && !end && <p className="w-full text-sm font-semibold text-warning">{t(`Belum ada mobilmu yang tenaganya ${l.max} HP atau kurang.`, `None of your cars has ${l.max} HP or less.`)}</p>}</div></li>); })}</ul>
      <p className="mt-3 text-sm text-muted">{t(`Ikut kejuaraan gratis. Satu seri memakai ${cat.FUEL.perRace} ${energy().word}. Gems hanya untuk gelar pertama di setiap kelas. Lawannya orang-orang dari kedai kopi, dan mereka tokoh buatan.`, `Joining is free. A race uses ${cat.FUEL.perRace} ${energy().word}. Gems come with the first title of each class. The rivals are the people from the coffee shop, and they are made up.`)}</p>
    </>
  );
}

function Season({ l, now, left, onBack, onRace, onCrew }: { l: League; now: number; left: string; onBack: () => void; onRace: (rival: string, car: string) => void; onCrew: () => void }) {
  const { state, pending } = useGame(), { t } = useLang(), say = useStopText(), driver = useDriver(), run = runNow(state, l.id, now), n = run.rounds.length, end = over(run), place = placeOf(tableOf(l.id, run)), allowed = useRaceCars().filter((c) => carPower(c) <= l.max);
  const [mine, setMine] = useState(() => (nextCar(allowed, (c) => !carStop(state, c, now)) ?? nextCar(allowed, () => true))?.id), own = allowed.find((c) => c.id === mine) ?? allowed[0], stop = own ? carStop(state, own, now) : null, power = own ? carPower(own) : 0;
  const side = end ? null : sideOf(l.id, run), rival = side && champId(l.id, run), town = chapters[seasonOf(l.id, run.week).stops[Math.min(n, CHAMP.rounds - 1)]];
  const start = useRef<HTMLDivElement>(null); useEffect(() => { start.current?.parentElement?.scrollTo(0, 0); }, []);
  const line = (p: number) => <li key={p} className="flex items-center gap-1.5"><Medal place={p as 0} ribbon={l.color} className="h-8" /><span className="flex flex-col"><Price amount={l.prize[p]} currency="coins" className="text-sm" />{!p && !state.champ.medals[l.id]?.[0] && <Price amount={l.credits} currency="credits" className="text-sm" />}</span></li>;
  return (
    <>
      <div ref={start} className="mb-3 flex items-center gap-3"><Button size="sm" variant="secondary" onClick={onBack}><ArrowLeft aria-hidden className="size-4" />{t("Semua kelas", "All classes")}</Button><div className="min-w-0"><h3 className="wide text-lg leading-5">{t(...l.name)}</h3><p className="text-sm text-muted">{t(`Tenaga paling banyak ${l.max} HP`, `At most ${l.max} HP`)}</p></div></div>
      <Stops l={l} run={run} />
      <div className="mt-3 grid items-start gap-3 md:grid-cols-[11fr_10fr] short:grid-cols-2">
        <section aria-labelledby="table"><h4 id="table" className="wide mb-1 text-base">{end ? t("Klasemen akhir", "The final table") : n ? t("Klasemen sementara", "The table") : t("Peserta musim ini", "The drivers this season")}</h4><Standings l={l} run={run} /></section>
        <section aria-label={end ? t("Musim selesai", "The season is over") : t("Seri berikutnya", "The next race")} className="rounded-md border-2 border-line bg-surface-sunken p-3 max-md:order-first">
          {end ? <div className="text-center">{place < 3 && <Medal place={place as 0} ribbon={l.color} className="mx-auto h-24" />}<p className="wide mt-1 text-lg">{t(`Kamu peringkat ${place + 1}`, `You came in place ${place + 1}`)}</p><p className="text-sm">{t(`Musim baru dibuka ${left} lagi, dengan lawan dan kota yang baru.`, `A new season opens in ${left}, with new rivals and towns.`)}</p></div> : (
            <>
              <div className="relative mb-3 h-24 overflow-hidden rounded-md bg-cover bg-center short:h-16" style={{ backgroundImage: picture(`${town.place}-wide`) }}><div className="absolute inset-0 bg-linear-to-t from-hud/80 to-transparent" /><p className="wide lettering absolute bottom-1 left-3 text-lg text-surface">{t(`Seri ${n + 1}: ${town.town[0]}`, `Race ${n + 1}: ${town.town[1]}`)}</p></div>
              <div className="mb-3 flex items-center gap-2"><Avatar look={side!.m.look} crop="face" className="size-12 shrink-0 rounded-pill bg-sky" /><p className="min-w-0 grow text-sm leading-4.5">{t("Di lajur sebelahmu", "In the lane beside you")} <b className="block text-base">{driver(l, run, side!.m.id).name}</b>{cat.carModel(side!.car).name}, {side!.power} HP</p><span aria-hidden className="w-24 shrink-0"><CarSprite small model={side!.car} paint={side!.m.car.paint} rim={side!.m.car.rim} view="side" className="-my-[8%]" /></span></div>
              {own ? <><div className="mb-2 flex items-end gap-2"><CarSelect value={own.id} onChange={setMine} max={l.max} /></div><CarCare car={own} onUse={(id) => { if (allowed.some((c) => c.id === id)) setMine(id); }} /><PitRow onPick={onCrew} />{power < l.max * 0.8 && <p className="mb-2 text-sm font-semibold text-warning">{t(`Mobil ini ${l.max - power} HP di bawah batas. Lawanmu hampir semuanya di atas ${Math.round(l.max * 0.84)} HP.`, `This car is ${l.max - power} HP below the limit. Nearly all rivals have more than ${Math.round(l.max * 0.84)} HP.`)}</p>}</>
                : <p className="mb-2 rounded-md bg-warning-soft p-3 text-sm text-warning">{t(`Belum ada mobilmu yang tenaganya ${l.max} HP atau kurang. Cari mobil kecil di toko atau pasar mobil.`, `None of your cars has ${l.max} HP or less. Look for a small car in the shop or on the car market.`)}</p>}
              <Button className="w-full" disabled={!own || !!stop} loading={pending === rival} onClick={() => onRace(rival!, own!.id)}>{own && stop ? say(stop, own) : t(`Mulai seri ${n + 1}`, `Start race ${n + 1}`)}</Button>
            </>)}
          <div className="mt-3 border-t-2 border-line pt-2"><p className="mb-1 text-sm font-bold">{t("Hadiah akhir musim", "Prizes at the end")}</p><ul className="flex flex-wrap gap-x-4 gap-y-1">{[0, 1, 2].map(line)}</ul></div>
        </section>
      </div>
      <p className="mt-3 text-sm text-muted">{t(`Pembalap turun berdua-dua, tapi urutannya ditentukan waktu kedelapannya. Poin dari posisi 1 sampai 8: ${CHAMP.points.join(", ")}. Start terlalu cepat tidak dapat poin. Tiga besar setiap seri juga dapat koin.`, `Two drivers start at a time, but the clock decides over all eight. Points from place 1 to 8: ${CHAMP.points.join(", ")}. A jumped start gets none. The first three of every race also get coins.`)}</p>
    </>
  );
}

/** First the times of this race, then the table. After the last race, the podium. */
export function ChampResult({ out, onNext, onClose }: { out: Outcome; onNext: () => void; onClose: () => void }) {
  const { state } = useGame(), { t } = useLang(), worn = useWorn(), driver = useDriver(), { id, run, place, end } = out.champ!, l = league(id), k = run.rounds.length - 1, order = orderOf(id, run, k), early = run.rounds[k].score === null, [page, setPage] = useState<"race" | "table" | "end">("race"), table = tableOf(id, run);
  const town = chapters[seasonOf(id, run.week).stops[k]], best = order[0].score!, shut = (x: boolean) => { if (!x) onClose(); };
  if (page === "table") return (
    <GameWindow open onOpenChange={shut} size="sm" title={t(`Klasemen setelah seri ${k + 1}`, `The table after race ${k + 1}`)} footer={<Button onClick={end ? () => setPage("end") : onNext}>{end ? t("Ke podium", "To the podium") : t("Seri berikutnya", "Next race")}</Button>}><Standings l={l} run={run} moved /></GameWindow>);
  if (page === "end" && end) return (
    <GameWindow open onOpenChange={shut} size="sm" title={t(...l.name)} footer={<Button onClick={onNext}>{t("Selesai", "Done")}</Button>}>
      <div className="relative overflow-hidden rounded-md bg-cover bg-center px-3 pt-3" style={{ backgroundImage: picture(`${town.place}-wide`) }}><div className="absolute inset-0 bg-linear-to-t from-hud/60 to-hud/20" />
        <h3 role="status" className="wide lettering relative text-center text-xl text-surface">{end.place === 0 ? t("Kamu juara umum!", "You are the champion!") : end.place < 3 ? t("Kamu naik podium!", "You made the podium!") : t(`Kamu peringkat ${end.place + 1}`, `You came in place ${end.place + 1}`)}</h3>
        <ol aria-label="Podium" className="relative mt-2 grid grid-cols-3 items-end gap-1.5">{[1, 0, 2].map((p) => { const x = driver(l, run, table[p].who); return (
          <li key={p} className="anim-rise text-center" style={{ order: p === 1 ? 0 : p === 0 ? 1 : 2, animationDelay: `${(2 - p) * 180}ms` }}><Avatar look={{ ...x.look, face: "grin" }} crop="face" className={clsx("mx-auto rounded-pill border-3 border-surface bg-sky", p ? "size-15 short:size-11" : "size-19 short:size-14")} />
            <div className="mt-1 rounded-t-md border-3 border-b-0 border-hud px-1 pt-1" style={{ height: [104, 78, 62][p], background: `linear-gradient(${metals[p][0]}, ${metals[p][1]})` }}><p className="truncate text-sm leading-4 font-bold text-hud">{x.name}</p><p className="wide text-xl leading-7 text-hud">{p + 1}</p>{p < 2 && <p className="text-xs leading-4 font-bold text-hud">{table[p].points} {t("poin", "pts")}</p>}</div></li>); })}</ol></div>
      {end.place < 3 && <div className="mt-3 flex items-center gap-3"><Medal place={end.place as 0} ribbon={l.color} className="anim-pop h-20 shrink-0" /><p className="font-semibold">{end.place === 0 ? t("Medali emas untukmu.", "A gold medal for you.") : end.place === 1 ? t("Medali perak untukmu.", "A silver medal for you.") : t("Medali perunggu untukmu.", "A bronze medal for you.")}{end.first && <span className="block text-sm font-normal">{t("Gelar pertamamu di kelas ini.", "Your first title in this class.")}</span>}</p></div>}
      {end.place < 3 ? <p className="mt-3 flex flex-wrap items-center gap-2 rounded-md bg-success-soft p-3">{t("Hadiah musim", "Prize of the season")} <Price amount={l.prize[end.place]} currency="coins" />{end.first && <Price amount={l.credits} currency="credits" />}</p> : <p className="mt-3 text-sm text-muted">{t("Tiga besar dapat medali. Upgrade mobilmu sampai dekat batas kelasnya, lalu coba lagi musim depan.", "The first three get a medal. Tune your car close to the limit of the class and try again next season.")}</p>}
    </GameWindow>);
  const coins = early ? 0 : l.round[place] ?? 0;
  return (
    <GameWindow open onOpenChange={shut} size="sm" title={t(`Hasil seri ${k + 1}, ${town.town[0]}`, `Race ${k + 1}, ${town.town[1]}`)} footer={<Button onClick={() => setPage("table")}>{t("Lihat klasemen", "See the table")}</Button>}>
      <div className="flex items-center gap-3"><Avatar look={{ ...state.avatar, face: place < 3 ? "grin" : "calm" }} crop="face" className="size-18 shrink-0 rounded-pill bg-sky" /><div><h3 role="status" className="wide text-xl">{early ? t("Start terlalu cepat", "You jumped the start") : place === 0 ? t("Kamu tercepat!", "You were the fastest!") : t(`Posisi ${place + 1} dari ${CHAMP.drivers}`, `Place ${place + 1} of ${CHAMP.drivers}`)}</h3><p className="font-semibold">{t(`+${order[place].points} poin`, `+${order[place].points} points`)}{coins > 0 && <Price amount={coins} currency="coins" className="ml-2 align-middle" />}</p></div></div>
      <XpGain out={out} won={place < 3 && !early} />
      <ol aria-label={t("Catatan waktu", "The times")} className="mt-3">{order.map((x, i) => { const { name, look, d } = driver(l, run, x.who); return (
        <li key={x.who} className={clsx("flex items-center gap-2 border-b border-line px-1 py-1 text-sm last:border-0", !d && "rounded-sm bg-warning-soft font-bold")}><PlaceTag place={i} /><Avatar look={look} crop="face" className="size-7 shrink-0 rounded-pill bg-sky" /><span className="min-w-0 grow truncate">{name}{x.who === run.rounds[k].side && <span className="font-normal text-muted"> ({t("di sebelahmu", "beside you")})</span>}</span>
          <span className="tabular-nums">{x.score === null ? "-" : i ? `+${(seconds(x.score) - seconds(best)).toFixed(2)} s` : `${seconds(x.score).toFixed(2)} s`}</span><b className="w-8 text-right tabular-nums">{x.points}</b></li>); })}</ol>
      {out.pit && <PitReport pit={out.pit} />}
      <AdReport ads={out.ads} />
      {out.strain && <p className="mt-3 flex items-center gap-2 rounded-md bg-warning-soft p-3 text-sm text-warning"><WrenchIcon className="size-7 shrink-0" />{t("Balapan berat!", "A hard race!")} {worn(out.strain)}</p>}
    </GameWindow>
  );
}
