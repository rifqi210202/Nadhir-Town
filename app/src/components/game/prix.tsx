"use client";
import clsx from "clsx";
import { useKind, useRaceCars } from "./race-kind";
import { useEnergy } from "./energy";
import { ArrowLeft, Check, Lock, Trophy, Wand2 } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { newSeed } from "@/game/api";
import { carPower, carStop, tank, type Outcome, type OwnedCar } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { weekEnd, weekOf } from "@/game/league";
import { cup, cupsFor, PRIX, prixNow, prixPay, rivalAt, trackFor, worthOf, type Cup, type Open, type Rival } from "@/game/prix";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { CarCare, useStopText } from "./car-care";
import { PitReport, PitRow } from "./pit-crew";
import { AdReport } from "./sponsor-window";
import { PrixRace, pushNames } from "./prix-race";
import { picture } from "./race-street";
import { classNames } from "./windows";
import { XpGain } from "./xp-gain";

/** The cup itself, in the colors of its race. */
export function CupIcon({ color: [light, dark], className, faded }: { color: readonly [string, string]; className?: string; faded?: boolean }) {
  const id = useId();
  return (
    <svg aria-hidden viewBox="0 0 96 104" className={clsx(faded && "opacity-60 grayscale", className)} strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id={`${id}a`} x1="0" x2="1"><stop offset="0" stopColor={dark} /><stop offset=".28" stopColor={light} /><stop offset=".42" stopColor="#fff" /><stop offset=".56" stopColor={light} /><stop offset="1" stopColor={dark} /></linearGradient><linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8622e" /><stop offset="1" stopColor="#5b2d10" /></linearGradient></defs>
      <path d="M26 16H10c0 20 7 31 22 34m38-34h16c0 20-7 31-22 34" fill="none" stroke="#3a1c00" strokeWidth="11" /><path d="M26 16H10c0 20 7 31 22 34m38-34h16c0 20-7 31-22 34" fill="none" stroke={dark} strokeWidth="6" /><path d="M26 15H11c0 18 6 29 19 33" fill="none" stroke={light} strokeWidth="2.500" />
      <path d="M41 58h14l3 20H38Z" fill={`url(#${id}a)`} stroke="#3a1c00" strokeWidth="3" /><ellipse cx="48" cy="62" rx="10" ry="4" fill={light} stroke="#3a1c00" strokeWidth="2.500" />
      <path d="M22 8h52v18c0 22-11 34-26 34S22 48 22 26Z" fill={`url(#${id}a)`} stroke="#3a1c00" strokeWidth="3" /><ellipse cx="48" cy="9" rx="26" ry="5.500" fill={dark} stroke="#3a1c00" strokeWidth="3" />
      <path d="m48 21 4.200 8.600 9.400 1.300-6.800 6.600 1.600 9.300-8.400-4.400-8.400 4.400 1.600-9.300-6.800-6.600 9.400-1.300Z" fill="#fff" stroke={dark} strokeWidth="2" />
      <path d="M30 78h36l4 20H26Z" fill={`url(#${id}b)`} stroke="#3a1c00" strokeWidth="3" /><path d="M36 84h24v8H36Z" fill={light} stroke="#3a1c00" strokeWidth="2" />
    </svg>
  );
}

/** Who drives next to whom, and how strong that is on this track. */
const strengthOf = (cars: OwnedCar[], track: cat.CarClass) => cars.reduce((n, c) => n + worthOf(c.model, carPower(c), track), 0);

/** The race and its result take the whole window, the tab only asks for them. */
export function usePrix({ onClose, onTab }: { onClose: () => void; onTab: () => void }) {
  const { state, act } = useGame(), { t } = useLang(), [on, setOn] = useState<Open | null>(null), [result, setResult] = useState<{ open: Open; out: Outcome } | null>(null), [pick, setPick] = useState<string | null>(null);
  const [wanted, setWanted] = useState<string | null>(null), open = state.prix.open;
  // The engine writes the race down first, then it starts from what is written there. Before the picture changes, so the tab never flashes in between.
  useLayoutEffect(() => { if (wanted && open?.id === wanted) { setOn(open); setWanted(null); setResult(null); } }, [wanted, open]); // eslint-disable-line react-hooks/set-state-in-effect
  const go = async (what?: { cup: string; cars: string[] }) => { onTab(); if (!what) { if (open) { setPick(open.cup); setWanted(open.id); } return; } const x = { id: uid(), seed: newSeed() }; setWanted(x.id); if (!(await act("startPrix", { ...x, ...what }, "prix"))) setWanted((w) => (w === x.id ? null : w)); };
  const finish = async (o: Open, pushes: (number | null)[]) => { const out = await act("finishPrix", { id: o.id, pushes }); setOn(null); if (out?.prix) { setResult({ open: o, out }); play(out.prix.cup ? "prize" : out.prix.won ? "win" : "lose"); if (out.prix.cup) setPick(null); } };
  const shut = (x: boolean) => { if (!x) onClose(); };
  const window = on ? <GameWindow open onOpenChange={shut} title={`${t(...cup(on.cup).name)}, ${t(`lawan ${rivalAt(on.cup, on.week, on.stage).team.name[0]}`, `against ${rivalAt(on.cup, on.week, on.stage).team.name[1]}`)}`}><PrixRace key={on.id} open={on} state={state} onDone={(p) => finish(on, p)} /></GameWindow>
    : result ? <PrixResult {...result} onClose={onClose} onNext={() => { onTab(); setResult(null); }} /> : null;
  return { window, go, pick, setPick };
}

const Dots = ({ won }: { won: number }) => { const { t } = useLang(); return <span role="img" aria-label={t(`${won} dari ${PRIX.races} tim dikalahkan`, `${won} of ${PRIX.races} teams beaten`)} className="flex gap-1">{Array.from({ length: PRIX.races }, (_, i) => <span key={i} className={clsx("grid size-5 place-items-center rounded-pill border-2", i < won ? "border-success bg-success text-on-success" : "border-line-input bg-surface")}>{i < won && <Check className="size-3.5" strokeWidth={4} />}</span>)}</span>; };

/** S71. The six cups of the week, then the team for one of them. */
export function PrixTab({ onGo, onCrew, pick, onPick }: { onGo: (what?: { cup: string; cars: string[] }) => void; onCrew: () => void; pick: string | null; onPick: (cup: string | null) => void }) {
  const { state } = useGame(), { lang, t } = useLang(), now = useNow(1000), mine = prixNow(state.prix, now), week = weekOf(now), left = formatTime(Math.ceil((weekEnd(week) - now) / 60000) * 60, lang), ev = !!useKind()?.ev, have = useRaceCars().length, { open } = state.prix;
  if (open) { const c = cup(open.cup), foe = rivalAt(open.cup, open.week, open.stage); return (
    <section aria-labelledby="open-prix" className="mx-auto max-w-130 rounded-md border-2 border-cta bg-warning-soft p-4 text-center"><CupIcon color={c.color} className="mx-auto h-24" /><h3 id="open-prix" className="wide mt-2 text-lg">{t("Balapan belum selesai", "This race is not finished")}</h3>
      <p className="mt-1">{t(`Timmu masih ditunggu ${foe.team.name[0]} di ${c.name[0]}. Bensin atau baterainya sudah terpakai, jadi melanjutkan tidak memakainya lagi.`, `${foe.team.name[1]} are still waiting for your team at the ${c.name[1]}. The fuel or charge is already used, so going on takes no more of it.`)}</p><Button className="mt-4" onClick={() => onGo()}>{t("Lanjutkan balapan", "Go on with the race")}</Button></section>); }
  const chosen = pick && !!cup(pick).ev === ev && state.level >= cup(pick).level && (mine.won[pick] ?? 0) < PRIX.races ? cup(pick) : null; if (chosen) return <TeamPick key={`${chosen.id}${mine.won[chosen.id] ?? 0}`} c={chosen} stage={mine.won[chosen.id] ?? 0} week={week} onBack={() => onPick(null)} onCrew={onCrew} onStart={(cars) => onGo({ cup: chosen.id, cars })} />;
  const list = cupsFor(ev), total = list.reduce((sum, x) => sum + (mine.cups[x.id] ?? 0), 0);
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border-2 border-accent bg-accent-soft p-3"><div className="min-w-60 grow basis-0"><h3 className="wide text-lg text-accent">{t("Adu tim, rebut pialanya", "Team against team, for the cup")}</h3>
        <p className="text-sm">{t(`Bentuk tim dari mobilmu, lalu kalahkan ${PRIX.races} tim. Kalah tidak menghapus kemenanganmu. Semua piala bisa direbut lagi mulai Senin, ${left} lagi.`, `Make a team of your own cars and beat ${PRIX.races} teams. A loss takes no win away. Every cup is up again on Monday, in ${left}.`)}</p></div>
        <p className="flex items-center gap-2 font-bold"><Trophy aria-hidden className="size-5 text-coins-ink" />{t(`${total} piala`, total === 1 ? "1 cup" : `${total} cups`)}</p></div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 short:grid-cols-3">{list.map((c) => { const won = mine.won[c.id] ?? 0, low = state.level < c.level, few = have < c.cars, done = won >= PRIX.races, times = mine.cups[c.id] ?? 0, track = trackFor(c.id, week); return (
        <li key={c.id} className={clsx("flex flex-col overflow-hidden rounded-md border-2 shadow-card", done ? "border-success" : "border-line")}>
          <div className="relative h-26 bg-cover bg-[50%_45%] short:h-20" style={{ backgroundImage: picture(`${c.place}-wide`) }}><div className="absolute inset-0 bg-linear-to-t from-hud/75 to-transparent" /><CupIcon color={c.color} faded={low} className="absolute right-2 bottom-1 h-22 drop-shadow-[0_3px_0_rgb(0_0_0/.35)] short:h-17" />
            {times > 0 && <span aria-label={t(`Sudah direbut ${times} kali`, `Won ${times} times`)} role="img" className="absolute right-1.5 bottom-1 rounded-pill border-2 border-surface bg-hud px-1.5 text-xs leading-4 font-bold text-on-hud">x{times}</span>}
            <h4 className="wide lettering absolute bottom-1.5 left-3 max-w-[60%] text-lg leading-5 text-surface">{t(...c.name)}</h4></div>
          <div className="flex grow flex-col gap-2 p-3 short:p-2"><p className="flex items-center justify-between gap-2 text-sm"><b>{t(`Tim ${c.cars} mobil`, `Team of ${c.cars}`)}</b><Dots won={won} /></p>
            <p className="text-sm leading-4.5 text-muted">{t("Lintasan minggu ini cocok untuk", "This week's track suits")} <b className="text-ink">{t(...classNames[track])}</b></p>
            <p className="flex grow flex-wrap items-center gap-x-2 text-sm">{t("Bonus piala", "Cup bonus")} <Price amount={c.bonus} currency="coins" className="text-sm" />{!times && <Price amount={c.credits} currency="credits" className="text-sm" />}</p>
            {done ? <p className="flex h-9 items-center gap-1 font-semibold text-success"><Check aria-hidden className="size-5" strokeWidth={3} />{t("Juara minggu ini", "Won this week")}</p> : low ? <p className="flex h-9 items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {c.level}</p>
              : few ? <p className="flex h-9 items-center text-sm font-semibold text-warning">{t(`Kamu baru punya ${have} mobil ${ev ? "listrik" : "bensin"}`, `You only have ${have} ${ev ? "electric" : "gasoline"} ${have === 1 ? "car" : "cars"}`)}</p> : <Button size="sm" aria-label={`${won ? t("Lanjut", "Go on") : t("Bentuk tim", "Pick a team")}, ${t(...c.name)}`} onClick={() => onPick(c.id)}>{won ? t("Lanjut", "Go on") : t("Bentuk tim", "Pick a team")}</Button>}</div></li>); })}</ul>
      <p className="mt-3 text-sm text-muted">{t(`Setiap mobil di tim memakai ${cat.FUEL.perRace} bensin atau baterai per balapan. Gems hanya untuk kemenangan pertama tiap piala. Semua tim lawan tokoh buatan.`, `Every car in the team uses ${cat.FUEL.perRace} fuel or charge a race. Gems come with the first win of each cup. All rival teams are made up.`)}</p>
    </>
  );
}

const Side = ({ title, children, tone }: { title: ReactNode; children: ReactNode; tone: string }) => <section className={clsx("min-w-0 rounded-md border-2 p-2", tone)}><div className="mb-1 flex items-center gap-2">{title}</div>{children}</section>;
const Slot = ({ children, name, hp, fit }: { children?: ReactNode; name?: string; hp?: number; fit?: boolean }) => <li className="w-[calc((100%-0.75rem)/3)] min-w-0 rounded-sm bg-surface/80 px-1 pb-1 text-center text-xs leading-3.5"><div className="overflow-hidden">{children}</div>{name && <span className="block truncate font-semibold">{name}</span>}{hp !== undefined && <span className={clsx("font-bold", fit && "text-success")}>{hp}{fit && " ★"}</span>}</li>;

/** Your team against the one that waits. A car that needs fuel or service can be helped right here. */
function TeamPick({ c, stage, week, onBack, onStart, onCrew }: { c: Cup; stage: number; week: number; onBack: () => void; onStart: (cars: string[]) => void; onCrew: () => void }) {
  const { state, pending } = useGame(), { t } = useLang(), energy = useEnergy(), now = useNow(1000), say = useStopText(), track = trackFor(c.id, week), [foe] = useState<Rival>(() => rivalAt(c.id, week, stage)), worth = (x: OwnedCar) => worthOf(x.model, carPower(x), track), suits = (model: string) => cat.carModel(model).class === track;
  const cars = useRaceCars().map((x) => ({ x, stop: carStop(state, x, now) })).sort((a, b) => worth(b.x) - worth(a.x)), ready = cars.filter((y) => !y.stop).map((y) => y.x);
  const [ids, setIds] = useState<string[]>(() => ready.slice(0, c.cars).map((x) => x.id)), [help, setHelp] = useState<string | null>(null);
  const team = ids.flatMap((id) => ready.find((x) => x.id === id) ?? []), sum = strengthOf(team, track), full = team.length === c.cars, stuck = help ? cars.find((y) => y.x.id === help && y.stop) : undefined, ratio = sum / foe.strength, most = Math.max(sum, foe.strength);
  const best = ready.slice(0, c.cars).map((x) => x.id), isBest = best.length === team.length && best.every((id) => ids.includes(id)), name = (m: string) => cat.carModel(m).name;
  const toggle = (id: string) => { const on = team.map((x) => x.id); setIds(on.includes(id) ? on.filter((x) => x !== id) : on.length < c.cars ? [...on, id] : [...on.slice(0, -1), id]); };
  const chance = !full ? t(`Pilih ${c.cars - team.length} mobil lagi`, `Pick ${c.cars - team.length} more`) : ratio >= 1.06 ? t("Timmu lebih kuat", "Your team is stronger") : ratio >= 0.98 ? t("Seimbang, dorongan menentukan", "Even, your push decides") : ratio >= 0.93 ? t("Lawan sedikit lebih kuat, dorong tepat waktu", "They are a bit stronger, time your push") : t("Lawan jauh lebih kuat", "They are much stronger");
  const bar = (n: number, look: string) => <div className="h-4 overflow-hidden rounded-pill border-2 border-hud bg-surface"><div className={clsx("h-full rounded-pill transition-[width] duration-300", look)} style={{ width: `${(100 * n) / most}%` }} /></div>;
  // The list of cups may have been scrolled down.
  const start = useRef<HTMLDivElement>(null); useEffect(() => { start.current?.parentElement?.scrollTo(0, 0); }, []);
  return (
    <>
      <div ref={start} className="mb-3 flex items-center gap-3"><Button size="sm" variant="secondary" onClick={onBack}><ArrowLeft aria-hidden className="size-4" />{t("Semua piala", "All cups")}</Button><CupIcon color={c.color} className="h-11 shrink-0" /><div className="min-w-0"><h3 className="wide text-lg leading-5">{t(...c.name)}</h3><p className="text-sm text-muted">{t(`Tim lawan ${stage + 1} dari ${PRIX.races}`, `Team ${stage + 1} of ${PRIX.races}`)}</p></div></div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Side tone="border-accent bg-accent-soft" title={<><Avatar look={state.avatar} crop="face" className="size-11 shrink-0 rounded-pill bg-sky" /><h4 className="min-w-0 grow leading-5 font-bold">{t("Timmu", "Your team")}</h4><b data-testid="team-power" className="wide text-lg">{sum} HP</b></>}>
          <ul className="flex flex-wrap gap-1.5">{Array.from({ length: c.cars }, (_, i) => { const x = team[i]; return x ? <Slot key={x.id} name={name(x.model)} hp={worth(x)} fit={suits(x.model)}><CarSprite small model={x.model} paint={x.paint} rim={x.rim} fit={x.fit} view="side" className="-mt-[14%] -mb-[7%]" /></Slot> : <Slot key={i}><span className="grid aspect-[8/5] place-items-center rounded-sm border-2 border-dashed border-line-input text-lg text-muted">?</span></Slot>; })}</ul></Side>
        <Side tone="border-danger bg-danger-soft" title={<><Avatar look={foe.team.look} crop="face" className="size-11 shrink-0 rounded-pill bg-sky" /><h4 className="min-w-0 grow leading-5 font-bold">{t(...foe.team.name)}<span className="block text-sm leading-4 font-normal">{t(`Kapten ${foe.team.captain}`, `Captain ${foe.team.captain}`)}</span></h4><b className="wide text-lg">{foe.strength} HP</b></>}>
          <ul className="flex flex-wrap gap-1.5">{foe.cars.map((x) => <Slot key={x.model} name={name(x.model)} hp={worthOf(x.model, cat.powerAt(x.model, x.engine), track)} fit={suits(x.model)}><CarSprite small model={x.model} paint={x.paint} rim={x.rim} view="side" className="-mt-[14%] -mb-[7%]" /></Slot>)}</ul></Side>
      </div>
      <p className="mt-2 text-sm italic">{t(`${foe.team.captain}: “${foe.team.says[0][0]}”`, `${foe.team.captain}: “${foe.team.says[0][1]}”`)}</p>
      <div className="mt-2 rounded-md border-2 border-line bg-surface-sunken p-2"><div className="grid grid-cols-2 gap-2">{bar(sum, "bg-accent")}{bar(foe.strength, "bg-danger")}</div>
        <p role="status" className={clsx("mt-1 text-center text-sm font-bold", !full ? "text-warning" : ratio >= 0.98 ? "text-success" : ratio >= 0.93 ? "text-warning" : "text-danger")}>{chance}</p></div>
      <div className="mt-3"><PitRow onPick={onCrew} /></div>
      <fieldset><legend className="sr-only">{t("Pilih mobil untuk tim", "Pick cars for the team")}</legend>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><p className="text-sm"><b className="wide block text-base">{t(`Pilih ${c.cars} mobil`, `Pick ${c.cars} cars`)}</b>{t(`Mobil ${classNames[track][0]} (★) dapat +10% di lintasan ini.`, `${classNames[track][1]} cars (★) get +10% on this track.`)}</p><Button size="sm" variant="secondary" disabled={isBest || !best.length} onClick={() => setIds(best)}><Wand2 aria-hidden className="size-4" />{t("Tim terkuat", "Strongest team")}</Button></div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6 short:grid-cols-6">{cars.map(({ x, stop }) => { const helped = stop === "fuel" || stop === "care", on = team.some((y) => y.id === x.id), f = tank(x); return (
          <button key={x.id} type="button" aria-pressed={on} disabled={!!stop && !helped} onClick={() => (stop ? setHelp(help === x.id ? null : x.id) : (setHelp(null), toggle(x.id)))} className={clsx("relative min-w-0 overflow-hidden rounded-md border-2 px-1 pb-1.5 text-center text-xs leading-4 select-none disabled:opacity-55", on ? "border-accent bg-accent-soft" : stop ? "border-line bg-surface-sunken" : "border-line bg-surface hover:border-accent")}>
            <CarSprite small model={x.model} paint={x.paint} rim={x.rim} fit={x.fit} view="side" className={clsx("-mt-[8%] -mb-[7%]", stop && "opacity-60")} />{on && <span aria-hidden className="absolute top-1 right-1 grid size-6 place-items-center rounded-pill bg-accent text-on-accent"><Check className="size-4" strokeWidth={4} /></span>}
            <span className="block truncate font-semibold">{name(x.model)}</span>{stop ? <span className="block font-semibold text-danger">{say(stop, x)}</span> : <span className="block"><b className={clsx("block", suits(x.model) && "text-success")}>{worth(x)} HP{suits(x.model) && " ★"}</b><span className="block text-muted">{`${energy(x).word} ${f.amount}`}</span></span>}</button>); })}</div>
      </fieldset>
      {stuck && <div className="mt-3"><CarCare car={stuck.x} /></div>}
      <div className="sticky -bottom-4 -mx-4 mt-3 -mb-4 flex flex-wrap items-center justify-end gap-x-4 gap-y-1 border-t-2 border-line bg-surface p-3 short:-bottom-3 short:-mb-3"><p className="flex grow flex-wrap items-center gap-x-2 text-sm">{t("Hadiahnya", "A win pays")} <Price amount={prixPay(c, stage)} currency="coins" className="text-sm" />{stage === PRIX.races - 1 && <span className="inline-flex items-center gap-1 font-semibold">{t("dan pialanya", "and the cup")} <Price amount={c.bonus} currency="coins" className="text-sm" /></span>}</p>
        <Button disabled={!full} loading={pending === "prix"} onClick={() => onStart(team.map((x) => x.id))}>{full ? t("Mulai Grand Prix", "Start the race") : chance}</Button></div>
    </>
  );
}

function PrixResult({ open, out, onNext, onClose }: { open: Open; out: Outcome; onNext: () => void; onClose: () => void }) {
  const { state } = useGame(), { t } = useLang(), v = out.prix!, c = cup(v.id), foe = rivalAt(open.cup, open.week, open.stage).team, time = (n: number) => n.toFixed(2);
  return (
    <GameWindow open onOpenChange={(x) => !x && onClose()} size="sm" title={v.cup ? t(...c.name) : t("Hasil Grand Prix", "Grand Prix result")} footer={<Button onClick={onNext}>{v.cup ? t("Simpan pialanya", "Take the cup home") : v.won ? t("Tim berikutnya", "Next team") : t("Atur tim lagi", "Back to the team")}</Button>}>
      {v.cup ? <div className="relative overflow-hidden rounded-md bg-cover bg-center p-3 text-center" style={{ backgroundImage: picture(`${c.place}-wide`) }}><div className="absolute inset-0 bg-hud/45" /><CupIcon color={c.color} className="anim-pop relative mx-auto h-36 drop-shadow-[0_6px_0_rgb(0_0_0/.35)] short:h-24" /><h3 role="status" className="wide lettering relative mt-1 text-xl text-surface">{t(`${c.name[0]} jadi milikmu!`, `The ${c.name[1]} is yours!`)}</h3>{v.first && <p className="relative font-semibold text-on-hud">{t("Kemenangan pertamamu di piala ini.", "Your first win of this cup.")}</p>}</div>
        : <div className="flex items-center gap-3"><Avatar look={{ ...state.avatar, face: v.won ? "grin" : "calm" }} crop="face" className="size-18 shrink-0 rounded-pill bg-sky" /><h3 role="status" className="wide text-xl">{v.won ? t("Timmu menang!", "Your team won!") : t("Belum menang", "Not this time")}</h3></div>}
      <div className="mt-3 flex items-center gap-3"><Avatar look={{ ...foe.look, face: v.won ? "calm" : "grin" }} crop="face" className="size-13 shrink-0 rounded-pill border-3 border-accent bg-sky" /><p className="rounded-md bg-accent-soft px-3 py-2 text-sm font-semibold">{t(`“${foe.says[v.won ? 1 : 2][0]}”`, `“${foe.says[v.won ? 1 : 2][1]}”`)}</p></div>
      {!!out.reward?.coins && <p className="mt-3 flex flex-wrap items-center gap-2 rounded-md bg-success-soft p-3">{t("Hadiah", "Reward")} <Price amount={out.reward.coins} currency="coins" />{!!out.reward.credits && <Price amount={out.reward.credits} currency="credits" />}</p>}
      <XpGain out={out} won={v.won} />
      {out.pit && <PitReport pit={out.pit} />}
      <AdReport ads={out.ads} />
      <table className="mt-3 w-full text-sm tabular-nums"><thead><tr className="border-b-2 border-line text-left"><th className="py-1 font-semibold">{t("Putaran", "Lap")}</th><th className="font-semibold">{t("Timmu", "Yours")}</th><th className="font-semibold">{t("Lawan", "Theirs")}</th><th className="font-semibold">{t("Dorongan", "Push")}</th></tr></thead>
        <tbody>{v.laps.map((l, i) => <tr key={i} className="border-b border-line"><td className="py-1.5">{i + 1}</td><td className={clsx(l.me < l.foe && "font-bold text-success")}>{time(l.me)}</td><td className={clsx(l.foe < l.me && "font-bold text-danger")}>{time(l.foe)}</td><td>{t(...pushNames[l.push]).replace("!", "")}</td></tr>)}</tbody>
        <tfoot><tr className="font-bold"><td className="py-1.5">Total</td><td>{time(v.me)} s</td><td>{time(v.foe)} s</td><td /></tr></tfoot></table>
      {!v.won && <p className="mt-2 text-sm text-muted">{t("Upgrade mesin, pilih mobil yang cocok dengan lintasannya, atau dorong saat jarum di bagian hijau.", "Upgrade engines, pick cars that suit the track, or push while the needle is on the green part.")}</p>}
    </GameWindow>
  );
}
