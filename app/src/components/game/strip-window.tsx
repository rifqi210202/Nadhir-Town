"use client";
import clsx from "clsx";
import { Lock, Star, Trophy, Zap } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { coatOf, plateSpots } from "@/components/ui/car-layers";
import { filmOf, liftOf, neons } from "@/components/ui/car-look";
import { CarSprite } from "@/components/ui/car-sprite";
import { slipOf, type Roll } from "@/components/ui/wheel-art";
import { Price } from "@/components/ui/currency";
import { WrenchIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { liverySheet } from "@/components/ui/livery-paint";
import { plateSheet } from "@/components/ui/plate-art";
import { calls } from "@/components/ui/race-controls";
import { Speedometer } from "@/components/ui/speedometer";
import { newSeed } from "@/game/api";
import * as cat from "@/game/catalog";
import { climateNow } from "@/game/climate";
import { carStop, dayOf, tripOf, type Outcome, type OwnedCar } from "@/game/engine";
import { uid, useLang, type Text } from "@/game/i18n";
import { biteHalf, countAt } from "@/game/race";
import { announce, bang, cheer, enterRace, leaveRace, play, revs, squeal } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { BOOST, foeOf, GAS, LAST, lastTick, LIFT, LINE, machineOf, NITRO, newRun, perfectHalf, personOf, press, rungNow, rungs, step, STRIP, strip, strips, stripsLeft, coinsOf, type OpenStrip, type Run } from "@/game/strip";
import { ItemPicture } from "./art";
import { CarCare, CarSelect, nextCar, useStopText } from "./car-care";
import { picture, RaceStreet } from "./race-street";
import { AdReport, SponsorRow } from "./sponsor-window";
import { TireSmoke } from "./tire-smoke";
import { Weather } from "./weather";
import { XpGain } from "./xp-gain";
import { useEnergy } from "./energy";

type Scene = Awaited<ReturnType<typeof import("../../../scripts/strip/live.js")["createStrip"]>>;
/** 750 m, 1 km, 1,25 km. */
export const useMeters = () => { const { lang } = useLang(); return (m: number) => (m < 1000 ? `${m}\u00a0m` : `${(m / 1000).toLocaleString(lang === "id" ? "id-ID" : "en-US")}\u00a0km`); };
const useSeconds = () => { const { lang } = useLang(); return (ms: number, digits = 2) => (ms / 1000).toLocaleString(lang === "id" ? "id-ID" : "en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits }); };
const Stars = ({ n }: { n: number }) => <span className="flex">{rungs.map((_, i) => <Star key={i} aria-hidden className={clsx("size-5", i < n ? "fill-coins text-hud" : "fill-surface/60 text-hud/50")} strokeWidth={2} />)}</span>;

/** S129. Seven distances, each with three rivals. */
export function StripTab({ onGo, onSponsors, children }: { onGo: (id: string, car: string) => void; onSponsors: () => void; /** The row of the race crew. */ children: ReactNode }) {
  const { state, pending } = useGame(), { t } = useLang(), energy = useEnergy(), far = useMeters(), sec = useSeconds(), now = useNow(1000), say = useStopText(), free = state.cars.filter((c) => !tripOf(state, c.id) && state.bet.open?.car !== c.id), [mine, setMine] = useState(() => (nextCar(free, (c) => !carStop(state, c, now)) ?? free[0])?.id);
  const own = free.find((c) => c.id === mine) ?? free[0], stop = own ? carStop(state, own, now) : null, left = stripsLeft(state, dayOf(now)), all = strips.reduce((n, x) => n + (state.strip.won[x.id] ?? 0), 0), most = strips.length * rungs.length, trophy = cat.item(STRIP.trophy);
  return (
    <>
      <div className="mb-3 flex items-center gap-3 rounded-md border-2 border-accent bg-accent-soft p-3"><div className="min-w-0 grow"><h3 className="wide text-lg text-accent">{t("Pilih jaraknya: 500 m sampai 2 km", "Pick your distance: 500 m to 2 km")}</h3>
        <p className="text-sm">{t("Jarak pendek dimenangkan saat start, jarak jauh dimenangkan oleh kecepatan puncak. Mobilmu punya enam gigi dan tabung nitro. Kalahkan tiga lawan di setiap jarak.", "Short races are won at the start, long ones by the top speed. Your car has six gears and bottles of nitro. Beat three rivals on every distance.")}</p>
        <p role="status" data-left={left} className={clsx("mt-1 text-sm font-bold", !left && "text-warning")}>{left ? t(`Hari ini ${left} tanding ulang lagi berhadiah koin. Lawan baru selalu dibayar penuh.`, `${left} more ${left === 1 ? "rematch pays" : "rematches pay"} coins today. A new rival always pays in full.`) : t("Koin tanding ulang hari ini habis. Lawan baru tetap dibayar penuh.", "No more coins for rematches today. A new rival still pays in full.")}</p></div>
        <div className="w-24 shrink-0 text-center max-sm:w-20"><div className="mx-auto w-20 max-sm:w-16"><ItemPicture item={trophy.id} /></div><p data-stars={all} className="text-sm leading-4 font-bold">{state.items.some((x) => x.item === trophy.id) ? t(...trophy.name) : t(`${all} dari ${most} bintang`, `${all} of ${most} stars`)}</p></div></div>
      <div className="items-start gap-4 lg:grid lg:grid-cols-2"><div className="mb-3"><CarSelect value={own?.id} onChange={setMine} /></div>{own && <CarCare car={own} onUse={setMine} />}</div>
      <SponsorRow car={own?.id} onUse={setMine} onOpen={onSponsors} />{children}
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 short:grid-cols-2">{strips.map((x) => { const low = state.level < x.level, won = state.strip.won[x.id] ?? 0, rung = rungNow(state, x.id), who = personOf(x.id, rung), first = won < rungs.length, best = state.strip.best[x.id], name = far(x.meters); return (
        <li key={x.id} data-strip-card={x.id} data-won={won} className="flex flex-col overflow-hidden rounded-md border-2 border-line shadow-card"><div className={clsx("relative h-24 bg-cover bg-[50%_70%]", low && "opacity-60 grayscale")} style={{ backgroundImage: picture(`${x.town}-back`) }}><p className="wide outlined absolute inset-x-3 bottom-1 text-4xl">{name}</p><span role="img" aria-label={t(`${won} dari 3 lawan kalah`, `${won} of 3 rivals beaten`)} className="absolute top-2 right-2 rounded-pill bg-hud/70 px-1.5 py-0.5"><Stars n={won} /></span></div>
          <div className="flex grow items-center gap-2 p-3 short:p-2"><Avatar look={who.look} crop="face" className={clsx("size-12 shrink-0 rounded-pill bg-sky", low && "grayscale")} /><div className="min-w-0 grow text-sm leading-5"><p className="truncate font-bold">{first ? t(`Lawan ${rung + 1}: ${who.name}`, `Rival ${rung + 1}: ${who.name}`) : t(`Ulang: ${who.name}`, `Again: ${who.name}`)}</p><p className="flex flex-wrap items-center gap-x-1.5"><Price amount={coinsOf(x, rung, first)} currency="coins" className="text-sm" />{won === rungs.length - 1 && <Price amount={x.gems} currency="credits" className="text-sm" />}</p>{best && <p className="text-muted">{t(`Rekor ${sec(best)} detik`, `Best ${sec(best)} s`)}</p>}</div>
            {low ? <p className="flex shrink-0 items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {x.level}</p> : <Button size="sm" disabled={!own || !!stop} loading={pending === `strip-${x.id}`} aria-label={t(`Balapan ${name}`, `Race ${name}`)} onClick={() => onGo(x.id, own.id)}>{t("Balapan", "Race")}</Button>}</div></li>); })}</ul>
      {own && stop && <p className="mt-2 text-sm font-semibold text-warning">{say(stop, own)}</p>}
      <p className="mt-3 text-sm text-muted">{t(`Satu balapan memakai ${cat.FUEL.perRace} ${energy(own).word}. Mobil lawan dipilih yang secepat mobilmu di jarak itu, jadi mobil apa pun bisa menang. Mobil yang lebih kencang membuat rekormu lebih cepat.`, `A race uses ${cat.FUEL.perRace} ${energy(own).word}. The rival brings a car that is as quick as yours over that distance, so any car can win. A faster car gives you faster records.`)}</p>
    </>
  );
}

const lookOf = (c: { model: string; paint: string; rim?: string; fit?: cat.Fit }) => { const f = c.fit ?? {}; return { model: c.model, paint: c.paint, rim: c.rim, body: f.body, lights: f.lights, tires: f.tires, lift: liftOf(f.suspension), film: filmOf(f.glass), neon: neons[f.lights ?? ""] }; };
const dress = async (c: { model: string; paint: string; rim?: string; fit?: cat.Fit }) => { const f = c.fit ?? {}, word = coatOf(f), [skin, plate] = await Promise.all([word ? liverySheet(c.model, word, 1).catch(() => null) : null, f.plate && f.plate !== "standard" ? plateSheet(f.plate).catch(() => null) : null]); return { look: lookOf(c), skin, plate, spots: plateSpots(c.model) }; };

/** S130. The race itself. Everything pressed is written down, and the engine drives the race again from that. */
function StripRun({ open, car, onDone }: { open: OpenStrip; car: OwnedCar; onDone: (moves: number[]) => void }) {
  const { t, lang } = useLang(), far = useMeters(), sec = useSeconds(), x = strip(open.strip), [m] = useState(() => machineOf(open)), [foe] = useState(() => foeOf(open)), canvas = useRef<HTMLCanvasElement>(null), pedal = useRef<HTMLButtonElement>(null), [climate] = useState(() => climateNow(Date.now()).climate.id), stop = lastTick(foe);
  const rolls = [useRef<Roll>({ v: 0, slip: 0 }), useRef<Roll>({ v: 0, slip: 0 })] as const;
  const [fresh] = useState(() => ({ me: newRun(open.seed, x), foe: newRun(open.seed, x) })), live = useRef({ ...fresh, moves: [] as number[], at: 0, owed: 0, i: 0, from: 0, go: false, scene: null as Scene | null }), [ready, setReady] = useState<"" | "3d" | "flat">(""), [view, setView] = useState<{ me: Run; foe: Run }>(() => ({ me: { ...fresh.me }, foe: { ...fresh.foe } })), [note, setNote] = useState<{ n: number; text: Text; bad: boolean } | null>(null), notes = useRef(0), until = useRef(0), done = useRef(onDone);
  useEffect(() => { done.current = onDone; }); const finish = t("FINIS", "FINISH");
  useEffect(() => { enterRace({ model: car.model, engine: Math.min(5, cat.tuned(car)) }, { model: foe.car, engine: Math.min(5, foe.engine) }); return leaveRace; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let off = false; const l = live.current, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => { const [mine, theirs, { createStrip }] = await Promise.all([dress(car), dress({ model: foe.car, paint: foe.paint, rim: foe.rim, fit: foe.fit }), import("../../../scripts/strip/live.js"), document.fonts.load('40px "Lilita One"').catch(() => null)]); if (off) return;
      const scene = await createStrip(canvas.current!, { town: x.town, picture: picture(`${x.town}-back`).slice(4, -1), meters: x.meters, finish, cars: [mine, theirs], calm, wet: climate === "rain", white: climate === "snow" }); if (off) return scene.dispose(); l.scene = scene; setReady("3d"); })().catch((e) => { if (off) return; console.warn(e); setReady("flat"); });
    return () => { off = true; l.scene?.dispose(); l.scene = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tell = (text: Text, bad = false) => { until.current = performance.now() + 1100; setNote({ n: ++notes.current, text, bad }); };
  /** Drives both cars up to this moment. Also called right before something is pressed, so a press counts at its own time and not at that of the next picture. */
  const advance = (now: number) => {
    const l = live.current; l.owed += Math.min(0.25, Math.max(0, (now - l.from) / 1000)); l.from = now;
    while (l.owed >= 1 / STRIP.hz) { l.owed -= 1 / STRIP.hz; while (l.i < foe.moves.length && foe.moves[l.i] === l.foe.tick) { press(foe.machine, l.foe, foe.moves[l.i + 1]); l.i += 2; } step(foe.machine, l.foe, x.meters); step(m, l.me, x.meters, open.help); }
  };
  useEffect(() => {
    if (!ready) return; const l = live.current, count = countAt((l.me.green * 1000) / STRIP.hz), calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let said = 0, lit = false, gear = 1, ended = 0, id = 0, sent = false, home = false, start = l.me.start, nose = [0, 0], before = [0, 0]; l.from = performance.now();
    const tick = () => {
      const now = performance.now(); advance(now); const { me, foe: f } = l, ms = (me.tick * 1000) / STRIP.hz; if (until.current && now > until.current) { until.current = 0; setNote(null); }
      if (me.early && !ended) { ended = now; play("lose"); }
      while (said < 3 && ms >= count[said]) { if (!me.early) announce((["one", "two", "three"] as const)[said]); said++; } if (!lit && me.tick >= me.green) { lit = true; if (!me.early) { play("green"); announce("go"); } }
      if (me.start !== start) { start = me.start; if (start) { tell(calls[start] as unknown as Text, start === "slip"); if (start === "bite") play("perfect"); } }
      if (f.gear > gear) { gear = f.gear; bang(1); } if (!home && (me.end !== null || f.end !== null)) { home = true; cheer(); }
      if (!ended && (me.end !== null || me.tick >= stop)) ended = now; if (ended && !sent && now - ended > (me.early ? 1300 : calm ? 900 : 2600)) { sent = true; done.current(l.moves); return; }
      const slip = (r: Run) => (r.start === "slip" && r.since < 55 ? 2 : r.held ? (r.rpm > r.biteAt + biteHalf(open.help) ? 2 : 1) : r.boost && r.v < 16 ? 1 : 0), quiet = me.launch === null || me.early;
      squeal(slip(me) * 0.25); revs(quiet ? [0.15 + 0.38 * Math.max(0, Math.sin(now / 330)) ** 6, 0.3, 0.5] : [Math.min(0.97, me.rpm), me.rest ? 0.3 : 1, 0.5], f.launch === null ? [0.15 + 0.38 * Math.max(0, Math.sin(now / 370 + 1)) ** 6, 0.25, 0.4] : [Math.min(0.97, f.rpm), 1, Math.max(0, Math.min(1, 0.5 + (f.s - me.s) / 80))]);
      const pair = [me, f]; nose = nose.map((n, i) => n + (Math.max(-0.4, Math.min(1.4, ((pair[i].v - before[i]) * 60) / 7)) * Math.min(1, 1) - n) * 0.12); before = pair.map((r) => r.v);
      pair.forEach((r, i) => { rolls[i].current = { v: r.v, slip: r.held || r.start === "slip" && r.since < 55 ? slipOf(slip(r) as 0 | 1 | 2) : 0 }; });
      l.scene?.draw({ now, lights: me.early ? 5 : lit ? 4 : said, over: me.end !== null ? Math.max(0.001, (now - ended) / 1000) : 0, cars: pair.map((r, i) => ({ s: r.s, ...rolls[i].current, boost: r.boost > 0, smoke: slip(r), lift: Math.max(0, nose[i]) })) });
      setView({ me: { ...me }, foe: { ...f } }); id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const send = (what: number) => {
    const l = live.current; if (!ready || l.me.tick < 30) return; advance(performance.now()); if (l.me.end !== null || l.me.tick >= stop) return; const n = l.me.calls.length; if (!press(m, l.me, what, open.help)) return; l.moves.push(l.me.tick, what);
    if (l.me.calls.length > n) { const how = l.me.calls[n]; tell(calls[how] as unknown as Text, how === "Late" || how === "Too early"); bang(0); play(how === "Perfect" ? "perfect" : "shift"); } if (what === BOOST) { play("whistle"); tell(["NITRO!", "NITRO!"]); }
  };
  const act = useRef(send); useEffect(() => { act.current = send; });
  useEffect(() => {
    const up = (e: Event) => { if (!(e instanceof globalThis.KeyboardEvent) || e.key === " " || e.key === "Enter") act.current(LIFT); }, down = (e: globalThis.KeyboardEvent) => { if (!e.repeat && !e.ctrlKey && !e.metaKey && (e.key === "n" || e.key === "N")) act.current(BOOST); }, on = ["pointerup", "pointercancel", "keyup", "blur"];
    on.forEach((k) => window.addEventListener(k, up)); window.addEventListener("keydown", down); return () => { on.forEach((k) => window.removeEventListener(k, up)); window.removeEventListener("keydown", down); };
  }, []);
  useEffect(() => { if (ready) pedal.current?.focus({ preventScroll: true }); }, [ready]);
  const keys = (e: KeyboardEvent) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) send(GAS); };
  const { me, foe: f } = view, green = me.tick >= me.green, over = me.end !== null || me.early || me.tick >= stop, staged = me.launch === null || me.held, half = staged ? biteHalf(open.help) : perfectHalf(open.help), aim = staged ? me.biteAt : LINE, last = me.gear >= LAST && !staged, hot = me.held ? (me.rpm > aim + half ? "slip" : me.rpm >= aim - half ? "bite" : "") : !staged && !last && me.rpm >= LINE - half ? "shift" : "", part = (s: number) => Math.min(1, s / x.meters), gap = me.s - f.s, left = Math.max(0, x.meters - me.s), kmh = me.v * 3.6;
  const flat = (roll: RefObject<Roll>, r: Run, c: { model: string; paint: string; rim?: string; fit?: cat.Fit }, name: string) => { const at = r === me ? part(me.s) : Math.max(-0.4, Math.min(1.1, part(me.s) + (r.s - me.s) / 60)); return <div className="relative flow-root pb-2 sm:pb-4"><p className="absolute bottom-1 left-2 z-10 rounded-pill bg-hud px-2 text-xs text-on-hud">{name}</p><div className="w-23 sm:w-40 short:w-23" style={{ transform: `translateX(calc(${at} * (100cqw - 100%)))` }}><CarSprite model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} view="side" roll={roll} className="-mt-[14%] -mb-[7%]" /><TireSmoke level={r.held ? 1 : r.start === "slip" && r.since < 55 ? 2 : 0} /></div></div>; };
  return (
    <div className="space-y-3 short:grid short:h-full short:grid-cols-[minmax(0,1fr)_minmax(14rem,32%)] short:gap-3 short:space-y-0">
      <div className="@container relative h-[clamp(14rem,calc(100dvh-28rem),30rem)] overflow-hidden rounded-lg border-3 border-hud bg-sky select-none sm:h-[clamp(13rem,calc(100dvh-30.5rem),38rem)] short:h-full!">
        <canvas ref={canvas} role="img" aria-label={t(`Balapan lurus ${far(x.meters)} lawan ${foe.who.name}`, `A straight race of ${far(x.meters)} against ${foe.who.name}`)} data-strip={!ready ? "loading" : over ? "over" : green ? "go" : "wait"} data-show={ready} data-tick={me.tick} data-gear={me.gear} data-rpm={me.rpm.toFixed(3)} data-bite={me.biteAt.toFixed(3)} data-held={me.held ? "yes" : "no"} data-bottles={me.bottles} data-meters={Math.round(me.s)} className={clsx("absolute inset-0 size-full", ready === "flat" && "hidden")} />
        {ready === "flat" && <><RaceStreet climate={climate} shift={part(me.s)} town={x.town} /><div className="absolute inset-x-0 bottom-0">{flat(rolls[1], f, { model: foe.car, paint: foe.paint, rim: foe.rim, fit: foe.fit }, foe.who.name)}{flat(rolls[0], me, car, t("Kamu", "You"))}</div></>}
        <Weather climate={climate} race className="z-10" />
        <div className="on-hud pointer-events-none absolute inset-x-2 top-2 z-20 flex items-stretch gap-2 text-on-hud">
          <p className="w-21 shrink-0 rounded-md border-2 sm:w-32 border-surface bg-hud/90 px-2 py-1 leading-none"><span className="block text-xs font-semibold text-on-hud-muted">{t("Sisa", "To go")}</span><span className="wide text-base whitespace-nowrap tabular-nums sm:text-xl">{Math.ceil(left)} m</span></p>
          <div className="relative min-w-0 grow rounded-md border-2 border-surface bg-hud/90 px-5" aria-hidden><div className="absolute inset-x-5 top-1/2 h-1.5 -translate-y-1/2 rounded-pill bg-hud-raised"><div className="h-full rounded-pill bg-light-go" style={{ width: `${part(me.s) * 100}%` }} /></div><div className="absolute top-1/2 right-3 h-7 w-2 -translate-y-1/2 rounded-sm border border-surface bg-danger" />
            <div className="absolute inset-x-5 inset-y-0"><span className="absolute top-1/2 size-7 -translate-1/2" style={{ left: `${part(f.s) * 100}%` }}><Avatar look={foe.who.look} crop="face" className="size-7 rounded-pill border-2 border-danger bg-sky" /></span><span className="absolute top-1/2 size-5 -translate-1/2 rounded-pill border-2 border-surface bg-light-go" style={{ left: `${part(me.s) * 100}%` }} /></div></div>
          <p className={clsx("w-21 shrink-0 rounded-md border-2 sm:w-32 border-surface bg-hud/90 px-2 py-1 text-right leading-none")}><span className="block truncate text-xs font-semibold text-on-hud-muted">{foe.who.name}</span><span className={clsx("wide text-base whitespace-nowrap tabular-nums sm:text-xl", gap >= 0 ? "text-light-go" : "text-light-early")}>{gap >= 0 ? "+" : "−"}{Math.abs(gap).toLocaleString(lang === "id" ? "id-ID" : "en-US", { minimumFractionDigits: gap > -9.95 && gap < 9.95 ? 1 : 0, maximumFractionDigits: gap > -9.95 && gap < 9.95 ? 1 : 0 })} m</span></p></div>
        {!ready && <p role="status" className="wide absolute inset-0 z-20 grid place-items-center bg-hud/85 text-lg text-on-hud">{t("Mobil masuk ke garis start...", "Cars to the line...")}</p>}
        {note && !over && <p key={note.n} role="status" className={clsx("anim-pop wide pointer-events-none absolute top-17 left-1/2 z-20 w-max -translate-x-1/2 rounded-pill border-2 border-surface px-4 py-1 text-lg shadow-pop", note.bad ? "bg-danger text-on-danger" : note.text[0] === "NITRO!" ? "bg-xp text-hud" : "bg-coins text-hud")}>{t(...note.text)}</p>}
        {over && <p className="anim-pop wide outlined pointer-events-none absolute inset-x-0 top-15 z-20 text-center text-[2.6rem]! leading-11!">{me.early ? t("Start terlalu cepat!", "Jumped the start!") : me.end === null ? t("Lawan sudah finis", "The rival is home") : <>{f.end === null || me.end < f.end ? t("Kamu duluan!", "You are first!") : t("Lawan duluan", "The rival is first")}<span className="block text-[1.9rem] leading-9 tabular-nums">{sec(((me.end - me.green) * 1000) / STRIP.hz)} {t("detik", "s")}</span></>}</p>}
      </div>
      <div className="on-hud gloss-blue grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-lg border-2 border-hud p-3 text-on-hud sm:gap-x-5 short:min-h-0 short:grid-rows-[auto_auto_1fr] short:p-2.5">
        <Speedometer speed={kmh} top={m.top * 1.1} className="w-24 sm:row-span-3 sm:w-40 short:row-span-1! short:w-20!" />
        <div className="flex min-w-0 items-center justify-between gap-2">
          <ol aria-hidden className="flex gap-1">{Array.from({ length: LAST }, (_, i) => <li key={i} className={clsx("wide grid size-7 place-items-center rounded-sm text-sm sm:size-8 short:size-5 short:text-xs", me.gear === i + 1 ? "bg-coins text-hud" : i < me.gear ? "bg-light-go/70 text-hud" : "bg-hud-raised text-on-hud-muted")}>{i + 1}</li>)}</ol><p className="sr-only">{t(`Gigi ${me.gear}`, `Gear ${me.gear}`)}</p>
          <p aria-hidden className="flex items-baseline gap-1 rounded-sm bg-hud px-2 py-1 max-sm:hidden short:hidden"><span className="wide inline-block w-[1.75em] text-right text-xl leading-none! tabular-nums">{Math.round(kmh)}</span><span className="text-sm leading-none! font-semibold text-on-hud-muted">km/h</span></p></div>
        <div aria-hidden className="relative col-span-2 h-9 overflow-hidden rounded-sm border-2 border-surface bg-hud sm:col-span-1 short:col-span-2! short:h-7">
          <div data-bar className="absolute inset-y-0 left-0 bg-linear-to-r from-xp via-coins to-light-early" style={{ width: `${me.rpm * 100}%` }} />
          {!last && <div className="absolute inset-y-0 rounded-sm border-3 border-light-go bg-light-go/35 shadow-[0_0_0_2px_var(--c-hud)]" style={{ left: `${(aim - half) * 100}%`, width: `${half * 200}%` }} />}</div>
        <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_minmax(6rem,28%)] gap-2 sm:col-span-1 short:col-span-2! short:h-full">
          <button ref={pedal} type="button" data-pedal disabled={over || !ready} onPointerDown={(e) => { e.preventDefault(); send(GAS); }} onContextMenu={(e) => e.preventDefault()} onKeyDown={keys} onKeyUp={(e) => e.key === " " && e.preventDefault()} onClick={(e) => { if (e.detail === 0) { send(GAS); send(LIFT); } }}
            className={clsx("wide h-16 touch-none rounded-md border-3 border-surface text-lg leading-5 select-none [-webkit-touch-callout:none] active:translate-y-0.5 disabled:bg-hud-raised disabled:text-on-hud-muted short:h-full short:min-h-12", !green || hot === "slip" ? "bg-danger text-on-danger" : hot || me.launch === null ? "bg-light-go text-hud" : "bg-coins text-hud")}>
            {over ? t("Selesai", "Finished") : me.launch === null ? (green ? t("Gas!", "Go!") : t("Tunggu hijau", "Wait for green")) : me.held ? (hot === "bite" ? t("Lepas!", "Let go!") : hot === "slip" ? t("Selip! Lepas!", "Wheelspin! Let go!") : t("Tahan...", "Hold...")) : last ? t("Gas pol!", "Flat out!") : hot ? t("Oper gigi!", "Shift now!") : t("Oper gigi", "Shift")}</button>
          <button type="button" data-nitro disabled={over || !ready || me.launch === null || me.held || !me.bottles || me.boost > 0} onPointerDown={(e) => { e.preventDefault(); send(BOOST); }} onClick={(e) => { if (e.detail === 0) send(BOOST); }} aria-label={t(`Nitro, sisa ${me.bottles}`, `Nitro, ${me.bottles} left`)} className="wide relative flex h-16 touch-none flex-col items-center justify-center overflow-hidden rounded-md border-3 border-surface bg-xp leading-5 text-hud select-none active:translate-y-0.5 disabled:bg-hud-raised disabled:text-on-hud-muted short:h-full short:min-h-12">
            {me.boost > 0 && <span aria-hidden className="absolute inset-y-0 left-0 bg-xp/60" style={{ width: `${(me.boost / NITRO) * 100}%` }} />}<span className="relative flex items-center gap-1 text-base"><Zap aria-hidden className="size-5 fill-current" />Nitro</span><span aria-hidden className="relative mt-1 flex gap-1">{Array.from({ length: x.bottles }, (_, i) => <i key={i} className={clsx("h-2.5 w-4 rounded-sm border border-hud", i < me.bottles ? "bg-coins" : "bg-hud/30")} />)}</span></button></div>
      </div>
      <p className="text-center text-sm text-muted short:hidden">{t("Tekan saat hijau, tahan, lepas di kotak hijau, lalu oper gigi di kotak hijau. Nitro paling berguna mulai gigi 3. Papan ketik: spasi dan N.", "Press on green, hold, let go in the green box, then shift in the green box. Nitro helps most from third gear. Keyboard: space and N.")}</p>
    </div>
  );
}

/** S131. Both times, your shifts, and what it paid. */
function StripResult({ out, onClose, onNext, onAgain, stuck }: { out: Outcome; onClose: () => void; onNext: () => void; onAgain: () => void; stuck: string | null }) {
  const { state, pending } = useGame(), { t } = useLang(), far = useMeters(), sec = useSeconds(), d = out.strip!, x = strip(d.strip), who = d.foe.who, trophy = cat.item(STRIP.trophy), next = d.won && d.first && !d.cleared, good = d.calls.filter((c) => c === "Perfect").length;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={t(`Hasil ${far(x.meters)}`, `Result, ${far(x.meters)}`)} footer={<><Button variant="secondary" onClick={onNext}>{t("Pilih jarak", "Other distances")}</Button><Button disabled={stuck !== null} loading={!!pending} onClick={onAgain}>{stuck || (next ? t("Lawan berikutnya", "Next rival") : t("Balapan lagi", "Race again"))}</Button></>}>
      <div className="flex items-center gap-3"><Avatar look={{ ...state.avatar, face: d.won ? "grin" : "calm" }} crop="face" className="size-18 shrink-0 rounded-pill bg-sky" /><div><h3 role="status" data-final={d.won ? "won" : "lost"} className="wide flex items-center gap-2 text-xl">{d.won && <Trophy aria-hidden className="size-7 text-coins-ink" />}{d.early ? t("Start terlalu cepat", "You jumped the start") : d.won ? t("Kamu menang", "You won") : t("Belum menang", "Not this time")}</h3><span className="mt-1 flex w-fit rounded-pill bg-hud/70 px-1.5 py-0.5"><Stars n={state.strip.won[x.id] ?? 0} /></span></div></div>
      <div className="mt-3 flex items-center gap-3 rounded-md bg-accent-soft p-2"><Avatar look={who.look} crop="face" className="size-11 shrink-0 rounded-pill bg-sky" /><p className="text-sm">“{t(...(d.won ? who.lost : who.won))}”</p></div>
      {(out.reward?.coins || out.reward?.credits) ? <p className="mt-3 flex flex-wrap items-center gap-x-3 rounded-md bg-success-soft p-3">{t("Hadiah", "Reward")} {!!out.reward.coins && <Price amount={out.reward.coins} currency="coins" />}{!!out.reward.credits && <Price amount={out.reward.credits} currency="credits" />}{d.cleared && <span className="text-sm font-semibold">{t(`Jarak ${far(x.meters)} tuntas!`, `${far(x.meters)} is complete!`)}</span>}</p> : d.won && <p className="mt-3 rounded-md bg-warning-soft p-3 text-sm text-warning">{t("Koin tanding ulang hari ini sudah habis. Besok ada lagi.", "The coins for rematches are gone for today. They return tomorrow.")}</p>}
      {d.trophy && <div data-trophy className="mt-3 flex items-center gap-3 rounded-md border-2 border-coins bg-warning-soft p-3"><div className="w-24 shrink-0"><ItemPicture item={trophy.id} /></div><p className="text-sm"><b className="wide block text-base">{t(...trophy.name)}</b>{t("Semua lawan di semua jarak kalah. Pajang di garasimu!", "Every rival on every distance is beaten. Put it in your garage!")}</p></div>}
      <XpGain out={out} won={d.won} /><AdReport ads={out.ads} />
      {d.early ? <p className="mt-2 text-muted">{t("Tunggu sampai lampunya hijau, baru tekan.", "Wait until the light is green, then press.")}</p> : (
        <dl className="mt-3 divide-y divide-line">{[[t("Waktumu", "Your time"), d.ms === null ? t("Belum sampai finis", "Did not finish") : `${sec(d.ms, 3)} ${t("detik", "s")}`], [who.name, `${sec(d.foeMs, 3)} ${t("detik", "s")}`], [t("Kecepatan tertinggi", "Top speed"), `${d.fast} km/h`], [t("Reaksi", "Reaction"), `${sec(d.reaction)} ${t("detik", "s")}`], [t("Ban saat start", "Tires at the start"), d.start ? t(...(calls[d.start] as unknown as Text)) : "-"], [t("Oper gigi sempurna", "Perfect shifts"), t(`${good} dari ${d.calls.length}`, `${good} of ${d.calls.length}`)]].map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2"><dt className="text-muted">{k}</dt><dd className="font-semibold tabular-nums">{v}</dd></div>)}</dl>)}
      {d.record && <p className="mt-1 w-fit rounded-pill bg-success px-3 text-sm leading-6 font-bold text-on-success">{t("Rekor barumu di jarak ini!", "Your new record on this distance!")}</p>}
      {out.strain && <p className="mt-3 flex items-center gap-2 rounded-md bg-warning-soft p-3 text-sm text-warning"><WrenchIcon className="size-7 shrink-0" />{t("Balapan ketat! Oli, busi, rem, dan saringan udara mobilmu ikut aus.", "A close race! It wore on the oil, plugs, brakes and air filter of your car.")}</p>}
    </GameWindow>
  );
}

/** Everything about distance races that is a window of its own. The tab starts it with `go`. */
export function useStrip({ onClose, onTab }: { onClose: () => void; onTab: () => void }) {
  const { state, act } = useGame(), { t } = useLang(), far = useMeters(), now = useNow(1000), say = useStopText(), [on, setOn] = useState<{ id: string; car: OwnedCar } | null>(null), [result, setResult] = useState<{ open: OpenStrip; out: Outcome } | null>(null), open = on && state.strip.open?.id === on.id ? state.strip.open : null;
  const go = async (id: string, car: string) => { const own = state.cars.find((x) => x.id === car); if (!own) return; const run = { id: uid(), strip: id, car, seed: newSeed() % 2 ** 31 }; onTab(); if (await act("startStrip", run, `strip-${id}`)) { setResult(null); setOn({ id: run.id, car: own }); } };
  const finish = async (was: OpenStrip, moves: number[]) => { const out = await act("finishStrip", { id: was.id, moves }); setOn(null); if (out?.strip) { setResult({ open: was, out }); play(out.strip.won ? (out.strip.cleared ? "prize" : "win") : "lose"); } };
  const own = result && state.cars.find((x) => x.id === result.open.car), stop = own ? carStop(state, own, now) : null;
  const window = on && open ? <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t(`${far(strip(open.strip).meters)} lawan ${personOf(open.strip, open.rung).name}`, `${far(strip(open.strip).meters)} against ${personOf(open.strip, open.rung).name}`)}><StripRun key={on.id} open={open} car={on.car} onDone={(m) => finish(open, m)} /></GameWindow>
    : result ? <StripResult out={result.out} stuck={own ? (stop ? say(stop, own) : null) : t("Mobilnya tidak ada", "That car is gone")} onClose={onClose} onNext={() => { onTab(); setResult(null); }} onAgain={() => go(result.open.strip, result.open.car)} /> : null;
  return { window, go };
}
