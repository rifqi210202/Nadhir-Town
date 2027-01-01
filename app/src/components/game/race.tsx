"use client";
import clsx from "clsx";
import { Check, Lock, Trophy } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { CarSprite } from "@/components/ui/car-sprite";
import { slipOf, type Roll } from "@/components/ui/wheel-art";
import { Price } from "@/components/ui/currency";
import { WrenchIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { calls as callNames, RaceControls, type RacePhase } from "@/components/ui/race-controls";
import { newSeed } from "@/game/api";
import * as cat from "@/game/catalog";
import { carPower, carStop, dayOf, inShop, type Outcome, type State } from "@/game/engine";
import { dareId, dareNow, dareRace, type DareId } from "@/game/dare";
import { duelId, duelRace } from "@/game/duel";
import { uid, useLang } from "@/game/i18n";
import { biteHalf, countAt, callFor, course, gearMs, judge, perfectHalf, rpmAt, seconds, speedAt, startFor, type Call, type RaceInputs, type Start } from "@/game/race";
import { announce, bang, cheer, enterRace, leaveRace, play, revs, setMood, squeal } from "@/game/sound";
import { chapters, racerOf, storyNow, storyRace, type StorySpot } from "@/game/story";
import { useGame, useNow } from "@/game/store";
import { KindRoom, openKind, RaceKind, useFreeCars, useKind, useRaceKind } from "./race-kind";
import { BetTab } from "./bet-tab";
import { CarCare, CarSelect, nextCar, useStopText } from "./car-care";
import { DarePick, DareRow, Says } from "./dare";
import { DuelScore, DuelTab, type DuelPick } from "./duel";
import { PitReport, PitRow, PitSide, PitWindow } from "./pit-crew";
import { AdReport, SponsorRow, SponsorWindow } from "./sponsor-window";
import { helpOf } from "@/game/pit";
import { STATS } from "@/game/stats";
import { StoryGains, StoryNext, StoryPage } from "./story-page";
import { TownMap } from "./town-map";
import { TireSmoke } from "./tire-smoke";
import { Souvenir } from "./trail-window";
import { climateNow } from "@/game/climate";
import { lightOf, useDayPart } from "@/game/daytime";
import { RaceStreet, streetTown, type Ride } from "./race-street";
import { Weather } from "./weather";
import { PrixTab, usePrix } from "./prix";
import { DriftTab, useDrift } from "./drift-window";
import { OvalTab, useOval } from "./oval-window";
import { StripTab, useStrip } from "./strip-window";
import { ChampResult, ChampTab } from "./champ";
import { champRace } from "@/game/champ";
import { PotResult, PotTab } from "./pot";
import { potRace } from "@/game/pot";
import { XpGain } from "./xp-gain";
import { useEnergy, useWorn } from "./energy";

const startNames: Record<Start, [string, string]> = { bite: ["Menggigit", "They bit"], safe: ["Aman", "Safe"], slip: ["Selip", "They spun"] };
type Open = NonNullable<State["race"]>;
const SPEED = [0, 0.05, 0.1, 0.15, 0.18], RUN_OUT = STATS.runOut;   // track lengths per second in each gear, then the last stretch

/** S13. Shows the race and records four moments. It decides nothing: the engine replays the moments. */
function Track({ race, state, onDone }: { race: Open; state: State; onDone: (i: RaceInputs) => void }) {
  const { t } = useLang(), [car] = useState(() => state.cars.find((c) => c.id === race.car)!), power = carPower(car), top = cat.topAt(car.model, cat.tuned(car)), who = racerOf(state, race.rival), street = cat.streetOf(race.rival), scene = storyRace(state, race.rival), series = champRace(race.rival), pot = potRace(race.rival), them = { power: cat.rivalPower(who), skill: who.skill };
  const [help] = useState(() => helpOf(race.crew ?? [], state.pit.races)), half = biteHalf(help);
  const light = lightOf(useDayPart(useNow(60_000)));   // a race at home happens at the hour of the garage
  const { green, shiftAt, biteAt } = course(race.seed), [climate] = useState(() => climateNow(Date.now()).climate.id);
  const g = useRef({ t0: 0, last: 0, launch: null as number | null, lift: null as number | null, start: "safe" as Start, shifts: [] as number[], me: 0, foe: 0, end: null as null | { at: number; me: number; foe: number; to: [number, number] }, sent: false, lit: false, said: 0, gear: 1 }), count = countAt(green);
  const [view, setView] = useState({ time: 0, phase: "wait" as RacePhase, gear: 1 as 1 | 2 | 3 | 4, rpm: 0.15, me: 0, foe: 0, speed: 0, smoke: 0 as 0 | 1 | 2, foeSmoke: 0 as 0 | 1 | 2, tilt: 0 }), rolls = [useRef<Roll>({ v: 0, slip: 0 }), useRef<Roll>({ v: 0, slip: 0 })] as const, ride = useRef<Ride>({ v: 0, left: -1 }), [call, setCall] = useState<Call | Start>();
  const done = useRef(onDone); useEffect(() => { done.current = onDone; });

  // The list before it may have been scrolled down. The race starts at the top, so the town and the button are both in view.
  const start = useRef<HTMLDivElement>(null); useEffect(() => { start.current?.parentElement?.scrollTo(0, 0); }, []);
  useEffect(() => { enterRace({ model: car.model, engine: Math.min(5, cat.tuned(car)) }, { model: who.car, engine: Math.min(5, who.engine ?? 0) }); return leaveRace; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const r = g.current; r.t0 ||= performance.now(); let id = 0;
    const foeTop = cat.topAt(who.car, who.engine), foeRun = { launch: green + 260, shifts: [1, 2, 3].map((k) => green + 260 + [1, 2, 3].slice(0, k).reduce((n, x) => n + gearMs(them.power, x) * 0.76, 0)) };
    const tick = () => {
      const now = performance.now() - r.t0, dt = Math.min(0.1, (now - r.last) / 1000), early = r.launch !== null && r.launch < green; r.last = now;
      let left = now - green - 260, gear = 1; while (gear < 4 && left > gearMs(them.power, gear) * 0.76) left -= gearMs(them.power, gear++) * 0.76;
      if (r.end) {
        const k = Math.min(1, (now - r.end.at) / RUN_OUT), e = k * (2 - k);
        r.me = r.end.me + (r.end.to[0] - r.end.me) * e; r.foe = r.end.foe + (r.end.to[1] - r.end.foe) * e;
        if (k === 1 && !r.sent) { r.sent = true; if (!early) cheer(); done.current(inputs()); return; }
      } else {
        // Tires that spin push less, and tires that bite throw the car forward. Only for the eye: the engine gives the points.
        if (r.launch !== null) r.me = Math.min(0.75, r.me + SPEED[r.shifts.length + 1] * dt * (holding(now) ? (spinning(now) ? 0.25 : 0.7) : r.start === "bite" && now - r.lift! < 450 ? 2 : 1));
        if (now > green + 260) r.foe = Math.min(0.75, r.foe + SPEED[gear] * dt);
      }
      while (r.said < 3 && now >= count[r.said]) { if (!early && now - count[r.said] < 150) announce((["one", "two", "three"] as const)[r.said]); r.said++; }
      const from = r.shifts.at(-1) ?? r.launch ?? now, racing = r.launch !== null && !early && !r.end;
      if (now >= green && !r.lit) { r.lit = true; if (!early) { play("green"); announce("go"); } }
      // On the line both drivers play with the pedal. After that you hear what the rev bar shows, and the other car has gears of its own.
      const blip = (beat: number, at: number) => 0.15 + 0.38 * Math.max(0, Math.sin((now / 1000 + at) * beat)) ** 6, off = now > green + 260;
      if (off && gear !== r.gear) { r.gear = gear; bang(1); }
      const hold = holding(now), spin = spinning(now), after = r.lift === null ? Infinity : now - r.lift; squeal(hold ? (spin ? 0.5 : 0.2) : 0);
      revs(early ? [0.15, 0, r.me] : r.launch === null ? [blip(3.1, 0), 0.25, r.me] : [r.end ? Math.min(0.95, rpmAt(power, 4, now - from)) : rpmAt(power, r.shifts.length + 1, now - from), 1, r.me], off ? [rpmAt(them.power, gear, left), 1, r.foe] : [blip(2.6, 0.9), 0.25, r.foe]);
      const speed = r.launch === null || early ? 0 : speedAt(power, top, { launch: r.launch, shifts: r.shifts }, now), smoke = spin || (r.start === "slip" && after < 350) ? 2 : hold ? 1 : 0, foeSmoke = off && now < green + 900 ? 1 : 0;
      // The wheels follow the speed on the meter. On the line only the driven ones turn.
      rolls[0].current = { v: hold ? 0 : speed / 3.6, slip: slipOf(smoke) }; rolls[1].current = { v: off ? speedAt(them.power, foeTop, foeRun, now) / 3.6 : 0, slip: slipOf(foeSmoke) };
      ride.current = { v: Math.min(rolls[0].current.v, rolls[1].current.v), left: r.end && !early ? Math.max(0, RUN_OUT - (now - r.end.at)) : -1 };
      setView({ time: now, me: r.me, foe: r.foe, speed, gear: (r.shifts.length + 1) as 1, rpm: racing ? rpmAt(power, r.shifts.length + 1, now - from) : r.end && !early ? 0.6 : 0.15, smoke, foeSmoke, tilt: spin ? -1.5 + Math.sin(now / 18) : hold ? -1.5 : r.start === "bite" && after < 400 ? -4 : 0,
        phase: early ? "early" : r.end ? "done" : hold ? "hold" : r.launch !== null ? "shift" : now < green ? "wait" : "go" });
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const inputs = (): RaceInputs => { const r = g.current; return { launch: r.launch!, shifts: r.shifts, ...(r.lift !== null && { lift: r.lift }) }; };
  const holding = (now: number) => { const r = g.current; return r.launch !== null && r.launch >= green && r.lift === null && !r.end && now >= r.launch; };
  const spinning = (now: number) => holding(now) && rpmAt(power, 1, now - g.current.launch!) > biteAt + half;
  const lift = () => {
    const r = g.current, now = performance.now() - r.t0; if (!holding(now)) return;
    r.lift = now; r.start = startFor(rpmAt(power, 1, now - r.launch!), biteAt, help).start; setCall(r.start); if (r.start === "bite") play("perfect");
  };
  // On the window, so letting go counts when the finger slid off the button or the game lost the screen.
  const letGo = useRef(lift); useEffect(() => { letGo.current = lift; });
  useEffect(() => {
    const up = (e: Event) => { if (!(e instanceof KeyboardEvent) || e.key === " " || e.key === "Enter") letGo.current(); }, on = ["pointerup", "pointercancel", "keyup", "blur"];
    on.forEach((x) => window.addEventListener(x, up)); return () => on.forEach((x) => window.removeEventListener(x, up));
  }, []);
  const press = () => {
    // The pedal appears where the start button was, so the second half of a double click is not a jumped start. Green is never this soon.
    const r = g.current, now = performance.now() - r.t0; if (r.end || now < 500) return;
    const finish = () => { const v = judge(race.seed, power, them, inputs(), help), gap = Math.max(0.04, Math.min(0.3, Math.abs(v.score - v.rivalScore) / 1200)); r.end = { at: now, me: r.me, foe: r.foe, to: v.falseStart ? [0, 1] : v.won ? [1, 1 - gap] : [1 - gap, 1] }; };
    if (r.launch === null) { r.launch = now; if (now < green) finish(); return; }
    const last = r.shifts.at(-1) ?? r.launch; if (now - last < 200) return;   // a bounce, not a shift
    lift();
    const gear = r.shifts.length; const how = callFor(rpmAt(power, gear + 1, now - last), shiftAt[gear], help); setCall(how); bang(0); play(how === "Perfect" ? "perfect" : "shift"); r.shifts.push(now);
    if (r.shifts.length === 3) finish();
  };
  const lane = (roll: RefObject<Roll>, label: string, at: number, model: string, paint: string, rim?: string, fit?: cat.Fit, smoke: 0 | 1 | 2 = 0, tilt = 0) => (
    <div className="relative flow-root pb-5">
      <p className="absolute bottom-1 left-2 z-10 rounded-pill bg-hud px-2 text-xs text-on-hud">{label}</p>
      <div className="w-32 sm:w-[clamp(5.5rem,calc(44vh-194px),11rem)] short:w-[calc((100dvh-78px)*0.46)]" style={{ transform: `translateX(calc(${at} * (100cqw - 100%)))` }}><div className="relative origin-[22%_85%] transition-transform duration-150" style={{ transform: `rotate(${tilt}deg)` }}><CarSprite model={model} paint={paint} rim={rim} fit={fit} view="side" roll={roll} className="-mt-[14%] -mb-[7%]" /></div><TireSmoke level={smoke} /></div>
    </div>
  );
  return (
    <div ref={start} className="space-y-3 short:grid short:h-full short:grid-cols-[minmax(0,1fr)_minmax(13.5rem,32%)] short:gap-3 short:space-y-0">
      <div className="@container relative overflow-hidden rounded-lg border-3 border-hud bg-road pt-[clamp(2.5rem,calc(100dvh-616px),5rem)] sm:pt-[clamp(2.5rem,calc(36vh-190px),7rem)] short:self-start short:pt-[calc((100dvh-78px)*0.235)]">
        <RaceStreet climate={climate} ride={ride} shift={view.me} town={pot ? pot.table.place : series ? series.stop.place : scene ? chapters[scene.chapter].place : streetTown(street?.spot.time ?? light)} />
        {lane(rolls[1], race.practice ? t("Pemandu", "Pacer") : who.name, view.foe, who.car, who.paint, who.rim, who.fit, view.foeSmoke)}
        {race.crew && <PitSide ids={race.crew} cheer={view.phase === "done" || (view.phase === "shift" && view.me < 0.3)} />}
        {lane(rolls[0], t("Kamu", "You"), view.me, car.model, car.paint, car.rim, car.fit, view.smoke, view.tilt)}
        <Weather climate={climate} race className="z-20" />
      </div>
      <div className="space-y-3 short:flex short:min-h-0 short:flex-col short:gap-1.5 short:space-y-0"><RaceControls phase={view.phase} gear={view.gear} rpm={view.rpm} speed={view.speed} top={top} shiftAt={shiftAt[Math.min(2, view.gear - 1)]} bite={view.phase === "wait" || view.phase === "go" || view.phase === "hold" ? { at: biteAt, half } : undefined} perfect={help.shift ? perfectHalf(help) : undefined} call={call} onAction={press} onLift={lift} />
      <p className="text-center text-sm text-muted short:text-xs [@media(max-height:20.5rem)]:hidden">{t("Tekan saat lampu hijau, tahan, lepas di kotak hijau, lalu oper gigi di garis putih. Bisa pakai spasi.", "Press on green, hold, let go in the green box, then shift on the white line. The space bar works too.")}</p></div>
    </div>
  );
}

export function RacerRow({ who, faded, note, children }: { who: Omit<cat.Rival, "level">; faded?: boolean; note?: ReactNode; children: ReactNode }) {
  const { t } = useLang(), power = cat.rivalPower(who);
  return (
    <li className="flex items-center gap-3 border-b border-line py-2 last:border-0">
      <CarSprite model={who.car} paint={who.paint} rim={who.rim} fit={who.fit} view="side" className={clsx("w-20! shrink-0", faded && "opacity-50")} />
      <div className="min-w-0 grow"><p className="font-semibold">{who.name}</p><p className="text-sm text-muted">{cat.carModel(who.car).name}, {t(`tenaga ${power} HP`, `${power} HP`)}</p>{note}</div>
      {children}
    </li>
  );
}
const LockedAt = ({ level }: { level: number }) => <p className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold whitespace-nowrap text-muted"><Lock aria-hidden className="size-4" />Level {level}</p>;

type RaceProps = { car?: string; /** Opens at the races against friends, with this car of theirs. */ pal?: { id: string; car?: number }; /** Answers the challenger who is waiting. */ dare?: boolean; onDare?: () => void; /** Opens the story instead of the town. */ story?: boolean; /** Someone who blocks the road on the map adventure. */ boss?: string; onBack?: () => void; /** Where the cars of this kind are sold. */ onBuy?: (ev: boolean) => void; onClose: () => void };
/** S12, S13 and S14: the town map, the list of rivals, the race and its result. Around them stands which kind of car is racing. */
export function RaceWindow(props: RaceProps) {
  const { state } = useGame(), [tab, setTab] = useState(props.pal ? "duel" : state.prix.open ? "prix" : state.pot.open ? "pot" : state.bet.open ? "bet" : "map");
  const kind = useRaceKind(state, props.car, props.story || props.dare || props.boss ? null : openKind(state, tab), props.onBuy);
  return <RaceKind value={kind}><RaceRoom {...props} tab={tab} setTab={setTab} /></RaceKind>;
}
function RaceRoom({ car, pal, boss, story, dare, onDare, onBack, onClose, tab, setTab }: RaceProps & { tab: string; setTab: (tab: string) => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), ev = !!useKind()?.ev, worn = useWorn(), energy = useEnergy(), now = useNow(1000);
  const free = useFreeCars(), say = useStopText(), [mine, setMine] = useState(() => car ?? (nextCar(free, (c) => !carStop(state, c, now)) ?? free[0])?.id), [race, setRace] = useState<Open | null>(null), [result, setResult] = useState<{ race: Open; out: Outcome } | null>(null);
  const [chapter, setChapter] = useState<StorySpot | null>(null), spots = cat.spotsFor(ev), [spotId, setSpot] = useState<string | null>(null);
  const [duel, setDuel] = useState<DuelPick>({ pal: pal?.id, car: pal?.car, way: "real" });
  const waiting = dareNow(state, now), [level, setLevel] = useState<DareId>("medium");
  const own = free.find((c) => c.id === mine) ?? nextCar(free, (c) => !carStop(state, c, now)) ?? free[0], power = own ? carPower(own) : 0, stop = own ? carStop(state, own, now) : null, stuck = !own || !!stop, why = stop && say(stop, own);
  const [picking, setPicking] = useState(false), [sponsors, setSponsors] = useState(false);
  const begin = (out: Outcome | null) => { if (out?.race) { setResult(null); setRace(out.race); } };
  const start = async (rival: string, practice: boolean, using = own?.id) => { if (!using) return; if (!story && !dare) setTab(cat.plainId(rival).startsWith("pal:") ? "duel" : champRace(rival) ? "champ" : cat.isBettor(rival) ? "bet" : cat.streetOf(rival) || practice ? "map" : "list"); const out = await act("openRace", { id: uid(), car: using, rival, practice, seed: newSeed() }, practice ? "practice" : rival); begin(out); };
  const finish = async (r: Open, inputs: RaceInputs) => { const out = await act("finishRace", { id: r.id, inputs }); setRace(null); if (out) { setResult({ race: r, out }); play(out.pot ? (out.pot.coins ? "prize" : out.pot.won ? "win" : "lose") : out.champ ? (out.champ.end && out.champ.end.place < 3 ? "prize" : out.champ.place < 3 ? "win" : "lose") : out.verdict?.won ? (out.prize || out.bet || (out.story && !out.story.again) ? "prize" : "win") : "lose"); } };
  const close = (open: boolean) => { if (!open) onClose(); };
  useEffect(() => { setMood("race"); return () => setMood("garage"); }, []);

  const [table, setTable] = useState<string | null>(null);
  const [series, setSeries] = useState<string | null>(null);
  const prix = usePrix({ onClose, onTab: () => setTab("prix") });

  const drift = useDrift({ onClose, onTab: () => setTab("drift") });

  const strip = useStrip({ onClose, onTab: () => setTab("strip") });

  const oval = useOval({ onClose, onTab: () => setTab("oval") });

  if (sponsors) return <SponsorWindow onBack={() => setSponsors(false)} />;
  if (picking) return <PitWindow onBack={() => setPicking(false)} />;
  if (prix.window) return prix.window;
  if (drift.window) return drift.window;
  if (oval.window) return oval.window;
  if (strip.window) return strip.window;
  if (race) return <GameWindow open onOpenChange={close} title={race.practice ? t("Latihan", "Practice") : potRace(race.rival) ? (potRace(race.rival)!.stage ? t(`Final, lawan ${racerOf(state, race.rival).name}`, `Final, against ${racerOf(state, race.rival).name}`) : t(`Semifinal, lawan ${racerOf(state, race.rival).name}`, `Semifinal, against ${racerOf(state, race.rival).name}`)) : champRace(race.rival) ? t(`Seri ${champRace(race.rival)!.round + 1}, lawan ${racerOf(state, race.rival).name}`, `Race ${champRace(race.rival)!.round + 1}, against ${racerOf(state, race.rival).name}`) : t(`Lawan ${racerOf(state, race.rival).name}`, `Against ${racerOf(state, race.rival).name}`)}><Track key={race.id} race={race} state={state} onDone={(i) => finish(race, i)} /></GameWindow>;
  if (result?.out.pot) return <PotResult out={result.out} onClose={onClose} onNext={() => { setTable(null); setTab("pot"); setResult(null); }} />;
  if (result?.out.champ) return <ChampResult out={result.out} onClose={onClose} onNext={() => { if (result.out.champ!.end) setSeries(null); setTab("champ"); setResult(null); }} />;
  if (result?.out.bet) {
    const { won, car: x } = result.out.bet, v = result.out.verdict!, name = cat.carModel(x.model).name, who = cat.racer(result.race.rival).name;
    return (
      <GameWindow open onOpenChange={close} size="sm" title={t("Hasil taruhan", "Result of the bet")} footer={<Button onClick={() => { setTab("bet"); setResult(null); }}>{t("Selesai", "Done")}</Button>}>
        <div className="flex items-center gap-3"><Avatar look={{ ...state.avatar, face: won ? "grin" : "calm" }} crop="face" className="size-18 shrink-0 rounded-pill bg-sky" /><h3 role="status" className="wide flex items-center gap-2 text-xl">{won && <Trophy aria-hidden className="size-7 text-coins-ink" />}{won ? t("Kamu menang!", "You won!") : v.falseStart ? t("Start terlalu cepat", "You jumped the start") : t("Kamu kalah", "You lost")}</h3></div>
        <CarStage tall model={x.model} paint={x.paint} rim={x.rim} fit={x.fit} label={name} className={clsx("mt-3 rounded-md", !won && "opacity-60 grayscale")} carClass="max-w-72" />
        <p className={clsx("mt-3 rounded-md p-3 font-semibold", won ? "bg-success-soft text-success" : "bg-danger-soft text-danger")}>{won ? t(`${name} milik ${who} sekarang jadi milikmu.`, `The ${name} of ${who} is now yours.`) : t(`${who} membawa pulang ${name} milikmu.`, `${who} takes your ${name} home.`)}{won && !x.place && ` ${t("Garasi penuh, jadi mobilnya ada di gudang.", "The garage is full, so it is in storage.")}`}</p>
        {!v.falseStart && <p className="mt-2 flex justify-between text-sm text-muted"><span>{t("Waktumu", "Your time")} {seconds(v.score).toFixed(2)} s</span><span>{who} {seconds(v.rivalScore).toFixed(2)} s</span></p>}
        <XpGain out={result.out} won={won} />
        {result.out.pit && <PitReport pit={result.out.pit} />}
        <AdReport ads={result.out.ads} />
      </GameWindow>
    );
  }
  if (result?.out.verdict) {
    const { race: r, out } = result, v = out.verdict!, from = dareRace(state, r.rival), friend = duelRace(state, r.rival), time = (n: number) => seconds(n).toFixed(2);
    const title = v.falseStart ? t("Start terlalu cepat", "You jumped the start") : v.won ? t("Kamu menang", "You won") : t("Belum menang", "Not this time");
    return (
      <GameWindow open onOpenChange={close} size="sm" title={t("Hasil", "Result")} footer={from ? <Button onClick={onClose}>{t("Selesai", "Done")}</Button> : out.story && !out.story.again ? <Button onClick={() => { setChapter(null); setResult(null); }}>{t("Lanjut cerita", "On with the story")}</Button> : boss && v.won ? <Button onClick={onBack}>{t("Lanjut jalan", "Drive on")}</Button> : <><Button variant="secondary" onClick={() => (boss ? onBack!() : setResult(null))}>{story ? t("Kembali ke cerita", "Back to the story") : boss ? t("Kembali ke peta", "Back to the map") : t("Ganti lawan", "Other rivals")}</Button><Button loading={!!pending} disabled={!own || (r.practice ? !!inShop(own, now) : !!stop)} onClick={() => start(friend && own ? duelId(friend.pal.id, friend.car, friend.way, carPower(own), ev) : r.rival, r.practice, cat.isBettor(r.rival) ? r.car : undefined)}>{!r.practice && why ? why : t("Balapan lagi", "Race again")}</Button></>}>
        <div className="flex items-center gap-3"><Avatar look={{ ...state.avatar, face: v.won ? "grin" : "calm" }} crop="face" className="size-18 shrink-0 rounded-pill bg-sky" /><h3 role="status" className="wide flex items-center gap-2 text-xl">{v.won && <Trophy aria-hidden className="size-7 text-coins-ink" />}{title}</h3></div>
        {from && <div className="mt-3"><Says who={from.person} line={v.won ? from.person.lost : from.person.won} /></div>}
        {/* What it paid comes first, the numbers after it. */}
        {out.story && <StoryGains race={storyRace(state, r.rival)!} got={out.story} />}
        {out.reward?.coins && !out.story && <p className="mt-3 flex items-center gap-2 rounded-md bg-success-soft p-3">{t("Hadiah", "Reward")} <Price amount={out.reward.coins} currency="coins" />{out.reward.credits && <Price amount={out.reward.credits} currency="credits" />}</p>}
        {friend && <DuelScore race={friend} won={v.won} coins={!!out.reward?.coins} />}
        <XpGain out={out} won={v.won} />
        {out.pit && <PitReport pit={out.pit} />}
        <AdReport ads={out.ads} />
        {v.falseStart ? <p className="mt-2 text-muted">{t("Tunggu sampai lampunya hijau, baru tekan.", "Wait until the light is green, then press.")}</p> : (
          <dl className="mt-3 divide-y divide-line">
            {[[t("Waktumu", "Your time"), `${time(v.score)} s`], [r.practice ? t("Pemandu", "Pacer") : racerOf(state, r.rival).name, `${time(v.rivalScore)} s`], [t("Reaksi", "Reaction"), `${(v.reaction / 1000).toFixed(2)} s`], [t("Ban saat start", "Tires at the start"), `${t(...startNames[v.start])}${v.grip ? `, ${v.grip > 0 ? "−" : "+"}${(Math.abs(v.grip) / 220).toFixed(2)} s` : ""}`],
              ...v.calls.map((c, i) => [t(`Oper ke gigi ${i + 2}`, `Shift to gear ${i + 2}`), t(callNames[c][0], callNames[c][1])])].map(([k, x]) => <div key={k} className="flex justify-between gap-3 py-2"><dt className="text-muted">{k}</dt><dd className="font-semibold">{x}</dd></div>)}
          </dl>)}
        {out.prize && <Souvenir prize={out.prize} />}
        {out.reward?.credits && cat.streetOf(r.rival) && <p className="mt-3 rounded-md bg-accent-soft p-3 text-sm font-bold">{t(`${cat.streetOf(r.rival)!.spot.name[0]} sudah kamu taklukkan.`, `You have cleared the ${cat.streetOf(r.rival)!.spot.name[1]}.`)}</p>}
        {out.strain && <p className="mt-3 flex items-center gap-2 rounded-md bg-warning-soft p-3 text-sm text-warning"><WrenchIcon className="size-7 shrink-0" />{out.strain.tight ? t("Balapan ketat!", "A close race!") : t("Lawan yang berat!", "A tough rival!")} {worn(out.strain)}</p>}
        {!r.practice && own && stop && <div className="mt-3"><CarCare car={own} onUse={setMine} /></div>}
        {out.capped && <p className="mt-3 rounded-md bg-warning-soft p-3 text-sm text-warning">{t(`Kamu sudah menang ${cat.RACE.perDay} kali dari lawan ini hari ini. Koinnya ada lagi besok, XP tetap kamu dapat.`, `You have beaten this rival ${cat.RACE.perDay} times today. The coins return tomorrow, the XP stays.`)}</p>}
        {r.practice && <p className="mt-3 text-sm text-muted">{t(`Latihan hanya memberi sedikit XP, untuk ${cat.PRACTICE.perDay} latihan pertama setiap hari.`, `Practice gives a little XP, for the first ${cat.PRACTICE.perDay} runs of a day.`)}</p>}
      </GameWindow>
    );
  }
  const go = (who: { id: string; name: string }, label = t("Tantang", "Race"), quiet = false) => <Button size="sm" variant={quiet ? "secondary" : "primary"} disabled={stuck} loading={pending === who.id} aria-label={t(`${label} ${who.name}`, `${label} ${who.name}`)} onClick={() => start(who.id, false)}>{label}</Button>;
  const strong = (who: { car: string; engine?: number; power?: number }) => cat.rivalPower(who) > power * 1.3 && <p className="text-sm text-warning">{t("Jauh lebih kuat dari mobilmu", "Much stronger than your car")}</p>;
  const top = (
    <>
      <div className="items-start gap-4 lg:grid lg:grid-cols-2"><div className="mb-3 flex items-end gap-2">
        <CarSelect value={own?.id} onChange={setMine} />
        <Button variant="secondary" disabled={!own || !!inShop(own, now)} loading={pending === "practice"} onClick={() => start(cat.raceId("sari", ev), true)}>{t("Latihan", "Practice")}</Button>
      </div>
      {own && <CarCare car={own} onUse={setMine} />}</div>
      <div className="lg:grid lg:auto-cols-fr lg:grid-flow-col lg:gap-4 short:grid short:auto-cols-fr short:grid-flow-col short:gap-3"><PitRow onPick={() => setPicking(true)} /><SponsorRow car={own?.id} onUse={setMine} onOpen={() => setSponsors(true)} /></div>
    </>
  );
  const road = story && <StoryPage own={own} spot={chapter} onSpot={setChapter} stuck={stuck} onRace={(id) => start(id, false)}>{top}</StoryPage>;
  if (story) return <GameWindow open onOpenChange={close} size="xl" title={t("Mode cerita", "Story mode")} footer={state.story.seed && storyNow(state, chapter).next ? <StoryNext own={own} spot={chapter} stuck={stuck} why={why} onRace={(r) => { setChapter({ mode: r.mode, chapter: r.chapter }); start(cat.raceId(r.id, ev), false); }} /> : undefined}>{state.story.seed ? <KindRoom>{road}</KindRoom> : road}</GameWindow>;
  if (boss) {
    const who = cat.racer(cat.raceId(boss, ev));
    return (
      <GameWindow open onOpenChange={(o) => !o && onBack!()} title={t(`${who.name} menghadang`, `${who.name} blocks the road`)} footer={<><Button variant="secondary" onClick={onBack}>{t("Kembali ke peta", "Back to the map")}</Button><Button disabled={stuck} loading={pending === who.id} onClick={() => start(who.id, false)}>{why ?? t("Balapan", "Race")}</Button></>}>
        <p>{t("Menangkan satu balapan untuk membuka jalan. Kalau kalah, kamu boleh mencoba lagi.", "Win one race to open the road. If you lose you can try again.")}</p>
        <div className="mt-3"><KindRoom><ul className="my-2"><RacerRow who={who} note={strong(who)}>{null}</RacerRow></ul>
        {top}
        <p className="text-sm text-muted">{t(`Satu balapan memakai ${cat.FUEL.perRace} ${energy(own).word}. Latihan gratis.`, `A race uses ${cat.FUEL.perRace} ${energy(own).word}. Practice uses none.`)}</p></KindRoom></div>
      </GameWindow>
    );
  }
  if (dare) {
    const id = waiting && own ? dareId(waiting.n, level, carPower(own), ev) : null;
    return (
      <GameWindow open onOpenChange={close} title={waiting ? t(`Tantangan dari ${waiting.who.name}`, `A challenge from ${waiting.who.name}`) : t("Tantangan", "Challenge")} footer={waiting ? <><Button variant="secondary" loading={pending === "refuse"} onClick={async () => { if (await act("refuseDare", { n: waiting.n }, "refuse")) onClose(); }}>{t("Tolak", "Decline")}</Button><Button disabled={stuck || !id} loading={pending === id} onClick={() => start(id!, false)}>{why ?? t("Mulai balapan", "Start the race")}</Button></> : undefined}>
        {waiting ? <KindRoom><DarePick now={now} dare={waiting} own={own} value={level} onChange={setLevel} />{top}</KindRoom> : <p>{t("Penantangnya sudah pergi. Tunggu yang berikutnya.", "The challenger has left. Wait for the next one.")}</p>}
      </GameWindow>
    );
  }
  const cost = <p className="mt-3 text-sm text-muted">{t(`Satu balapan memakai ${cat.FUEL.perRace} ${energy(own).word}. Latihan gratis. Menang atau kalah, kamu selalu dapat XP.`, `A race uses ${cat.FUEL.perRace} ${energy(own).word}. Practice uses none. Win or lose, you always earn XP.`)}</p>;
  const spot = spots.find((s) => cat.plainId(s.id) === spotId) ?? spots.filter((s) => state.level >= s.level).find((s) => (state.street[s.id] ?? 0) < 3) ?? spots[0], won = state.street[spot.id] ?? 0, closed = state.level < spot.level;
  const map = (
    <div>
      {waiting && onDare && <DareRow who={waiting.who} onOpen={onDare} />}
      {top}
      <div className="items-start gap-4 max-lg:space-y-3 lg:grid lg:grid-cols-[17fr_10fr]">
        <TownMap spots={spots} level={state.level} won={state.street} selected={spot.id} onSelect={(id) => setSpot(cat.plainId(id))} />
        <section aria-labelledby="spot">
          <h3 id="spot" className="wide text-lg">{t(...spot.name)}</h3>
          <p role="status" className="text-sm text-muted">{closed ? t(`Terbuka di level ${spot.level}.`, `Opens at level ${spot.level}.`) : won === 3 ? t("Sudah kamu taklukkan. Tanding ulang tetap boleh.", "You have cleared this place. Rematches are open.") : <>{t("Kalahkan ketiganya untuk bonus", "Beat all three for a bonus of")} <Price amount={spot.credits} currency="credits" className="align-middle" /></>}</p>
          <ul>{spot.racers.map((r, i) => (
            <RacerRow key={r.id} who={r} faded={closed || i > won} note={<>{i < won ? <p className="flex items-center gap-1 text-sm font-semibold text-success"><Check aria-hidden className="size-4" strokeWidth={3} />{t("Kalah olehmu", "Beaten")}</p> : <Price amount={r.prize} currency="coins" className="text-sm" />}{!closed && i === won && strong(r)}</>}>
              {closed || i > won ? <Lock aria-label={t("Terkunci", "Locked")} className="mx-3 size-5 shrink-0 text-muted" /> : i < won ? go(r, t("Ulang", "Rematch"), true) : go(r)}
            </RacerRow>))}</ul>
        </section>
      </div>
      {cost}
      <p className="mt-1 text-sm text-muted">{t(`Hadiah penuh hanya untuk kemenangan pertama. Tanding ulang memberi ${cat.STREET.rematchCoins} koin.`, `Full prizes are for the first win. A rematch pays ${cat.STREET.rematchCoins} coins.`)}</p>
    </div>
  );
  const list = (
    <div>
      {top}
      <ul>{cat.rivalsFor(ev).map((r) => { const locked = state.level < r.level, left = cat.RACE.perDay - (state.wins.day === dayOf(now) ? state.wins.by[r.id] ?? 0 : 0); return (
        <RacerRow key={r.id} who={r} faded={locked} note={<>{!locked && strong(r)}{left <= 0 && <p className="text-sm text-warning">{t("Hadiah hari ini habis", "No rewards left today")}</p>}</>}>{locked ? <LockedAt level={r.level} /> : go(r)}</RacerRow>); })}</ul>
      {cost}
      <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-muted">{t("Menang memberi", "A win pays")} <Price amount={cat.RACE.coins} currency="coins" />, {t(`paling banyak ${cat.RACE.perDay} kali sehari per lawan.`, `up to ${cat.RACE.perDay} times a day per rival.`)}</p>
    </div>
  );
  return <GameWindow open onOpenChange={close} size="xl" title={t("Balapan", "Races")} defaultTab={tab} onTab={setTab} tabs={[{ value: "map", label: t("Peta kota", "Town map"), content: map }, { value: "duel", label: t("Lawan teman", "Friends"), content: <DuelTab pick={duel} onPick={setDuel} own={own} onOwn={setMine} stuck={stuck} why={why} onRace={(id) => start(id, false)}><PitRow onPick={() => { setTab("duel"); setPicking(true); }} /><SponsorRow car={own?.id} onUse={setMine} onOpen={() => { setTab("duel"); setSponsors(true); }} /></DuelTab> }, { value: "strip", label: t("Drag jarak", "Distance drag"), content: <StripTab onGo={strip.go} onSponsors={() => { setTab("strip"); setSponsors(true); }}><PitRow onPick={() => { setTab("strip"); setPicking(true); }} /></StripTab> }, { value: "drift", label: "Drift", content: <DriftTab onGo={drift.go} onSponsors={() => { setTab("drift"); setSponsors(true); }} /> }, { value: "oval", label: "Oval", content: <OvalTab onGo={oval.go} onSponsors={() => { setTab("oval"); setSponsors(true); }}><PitRow onPick={() => { setTab("oval"); setPicking(true); }} /></OvalTab> }, { value: "prix", label: t("Grand Prix tim", "Team Grand Prix"), content: <PrixTab onGo={prix.go} onCrew={() => setPicking(true)} pick={prix.pick} onPick={prix.setPick} /> }, { value: "champ", label: t("Kejuaraan", "Championship"), content: <ChampTab pick={series} onPick={setSeries} onCrew={() => setPicking(true)} onRace={(rival, c) => start(rival, false, c)} /> }, { value: "list", label: t("Lawan harian", "Daily rivals"), content: list }, { value: "pot", label: t("Taruhan koin", "Race for coins"), content: <PotTab pick={table} onPick={setTable} onCrew={() => { setTab("pot"); setPicking(true); }} onEnter={async (x, c) => begin(await act("openPot", { id: uid(), table: x, car: c, seed: newSeed() }, "pot"))} onRace={async (c) => begin(await act("racePot", { id: uid(), car: c, seed: newSeed() }, "pot"))} onResume={async () => begin(await act("resumePot", { id: state.pot.open!.run!.id }, "resume-pot"))} /> }, { value: "bet", label: t("Taruhan mobil", "Race for cars"), content: <><PitRow onPick={() => setPicking(true)} /><BetTab onPractice={(rival, c) => start(rival, true, c)} onBet={async (rival, c) => begin(await act("openBet", { id: uid(), car: c, rival, seed: newSeed() }, "bet"))} onResume={async () => begin(await act("resumeBet", { id: state.bet.open!.id }, "resume"))} /></> }].map((x) => ({ ...x, content: <KindRoom>{x.content}</KindRoom> }))} />;
}
