"use client";
import clsx from "clsx";
import { Lock, Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { FuelIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { calls as callNames, RaceControls, type RacePhase } from "@/components/ui/race-controls";
import { newSeed } from "@/game/api";
import * as cat from "@/game/catalog";
import { carPower, dayOf, tank, type Outcome, type State } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { callFor, course, gearMs, judge, rpmAt, seconds, type Call, type RaceInputs } from "@/game/race";
import { useGame, useNow } from "@/game/store";
import { TownView } from "./town-view";

type Open = NonNullable<State["race"]>;
const SPEED = [0, 0.05, 0.1, 0.15, 0.18], RUN_OUT = 1500;   // track lengths per second in each gear, then the last stretch

/** S13. Shows the race and records four moments. It decides nothing: the engine replays the moments. */
function Track({ race, state, onDone }: { race: Open; state: State; onDone: (i: RaceInputs) => void }) {
  const { t } = useLang(), car = state.cars.find((c) => c.id === race.car)!, power = carPower(car), who = cat.rival(race.rival), them = { power: cat.carModel(who.car).power, skill: who.skill };
  const { green, shiftAt } = course(race.seed);
  const g = useRef({ t0: 0, last: 0, launch: null as number | null, shifts: [] as number[], me: 0, foe: 0, end: null as null | { at: number; me: number; foe: number; to: [number, number] }, sent: false });
  const [view, setView] = useState({ time: 0, phase: "wait" as RacePhase, gear: 1 as 1 | 2 | 3 | 4, rpm: 0.15, me: 0, foe: 0 }), [call, setCall] = useState<Call>();
  const done = useRef(onDone); useEffect(() => { done.current = onDone; });

  useEffect(() => {
    const r = g.current; r.t0 ||= performance.now(); let id = 0;
    const tick = () => {
      const now = performance.now() - r.t0, dt = Math.min(0.1, (now - r.last) / 1000), early = r.launch !== null && r.launch < green; r.last = now;
      if (r.end) {
        const k = Math.min(1, (now - r.end.at) / RUN_OUT), e = k * (2 - k);
        r.me = r.end.me + (r.end.to[0] - r.end.me) * e; r.foe = r.end.foe + (r.end.to[1] - r.end.foe) * e;
        if (k === 1 && !r.sent) { r.sent = true; done.current({ launch: r.launch!, shifts: r.shifts }); return; }
      } else {
        if (r.launch !== null) r.me = Math.min(0.75, r.me + SPEED[r.shifts.length + 1] * dt);
        let left = now - green - 260, gear = 1; while (gear < 4 && left > gearMs(them.power, gear) * 0.76) left -= gearMs(them.power, gear++) * 0.76;
        if (now > green + 260) r.foe = Math.min(0.75, r.foe + SPEED[gear] * dt);
      }
      const from = r.shifts.at(-1) ?? r.launch ?? now, racing = r.launch !== null && !early && !r.end;
      setView({ time: now, me: r.me, foe: r.foe, gear: (r.shifts.length + 1) as 1, rpm: racing ? rpmAt(power, r.shifts.length + 1, now - from) : r.end && !early ? 0.6 : 0.15, phase: early ? "early" : r.end ? "done" : r.launch !== null ? "shift" : now < green ? "wait" : "go" });
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const press = () => {
    const r = g.current, now = performance.now() - r.t0; if (r.end) return;
    const finish = () => { const v = judge(race.seed, power, them, { launch: r.launch!, shifts: r.shifts }), gap = Math.max(0.04, Math.min(0.3, Math.abs(v.score - v.rivalScore) / 1200)); r.end = { at: now, me: r.me, foe: r.foe, to: v.falseStart ? [0, 1] : v.won ? [1, 1 - gap] : [1 - gap, 1] }; };
    if (r.launch === null) { r.launch = now; if (now < green) finish(); return; }
    const last = r.shifts.at(-1) ?? r.launch; if (now - last < 200) return;   // a bounce, not a shift
    const gear = r.shifts.length; setCall(callFor(rpmAt(power, gear + 1, now - last), shiftAt[gear])); r.shifts.push(now);
    if (r.shifts.length === 3) finish();
  };
  const lane = (label: string, at: number, model: string, paint: string, rim?: string) => (
    <div className="relative flow-root pb-5">
      <p className="absolute bottom-1 left-2 z-10 rounded-pill bg-hud px-2 text-xs text-on-hud">{label}</p>
      <div className="w-32 sm:w-44" style={{ transform: `translateX(calc(${at} * (100cqw - 100%)))` }}><CarSprite model={model} paint={paint} rim={rim} view="side" className="-mt-[14%] -mb-[7%]" /></div>
    </div>
  );
  return (
    <div className="space-y-3">
      <div className="@container relative overflow-hidden rounded-lg border-3 border-hud pt-14 sm:pt-20">
        <TownView road={34} shift={view.me} />
        <div aria-hidden className="absolute inset-x-0 top-[66%] h-1 bg-[repeating-linear-gradient(90deg,var(--c-coins)_0_32px,transparent_32px_56px)]" />
        <div aria-hidden className="absolute top-[34%] right-6 bottom-0 w-6 bg-[conic-gradient(var(--c-on-hud)_25%,var(--c-text)_0_50%,var(--c-on-hud)_0_75%,var(--c-text)_0)] bg-size-[12px_12px]" />
        {lane(race.practice ? t("Pemandu", "Pacer") : who.name, view.foe, who.car, who.paint)}{lane(t("Kamu", "You"), view.me, car.model, car.paint, car.rim)}
      </div>
      <RaceControls phase={view.phase} gear={view.gear} rpm={view.rpm} shiftAt={shiftAt[Math.min(2, view.gear - 1)]} call={call} onAction={press} />
      <p className="text-center text-sm text-muted">{t("Tekan saat lampu hijau, lalu oper gigi tepat di garis putih. Bisa pakai spasi.", "Press on green, then shift right on the white line. The space bar works too.")}</p>
    </div>
  );
}

/** S12 for now (a list instead of a town map), S13 and S14. */
export function RaceWindow({ car, onClose }: { car?: string; onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000);
  const [mine, setMine] = useState(car ?? state.cars[0].id), [race, setRace] = useState<Open | null>(null), [result, setResult] = useState<{ race: Open; out: Outcome } | null>(null);
  const own = state.cars.find((c) => c.id === mine) ?? state.cars[0], power = carPower(own), fuel = tank(state, now), dry = fuel.amount < cat.FUEL.perRace;
  const start = async (rival: string, practice: boolean) => { const out = await act("openRace", { id: uid(), car: own.id, rival, practice, seed: newSeed() }, practice ? "practice" : rival); if (out?.race) { setResult(null); setRace(out.race); } };
  const finish = async (r: Open, inputs: RaceInputs) => { const out = await act("finishRace", { id: r.id, inputs }); setRace(null); if (out) setResult({ race: r, out }); };
  const close = (open: boolean) => { if (!open) onClose(); };

  if (race) return <GameWindow open onOpenChange={close} title={race.practice ? t("Latihan", "Practice") : t(`Lawan ${cat.rival(race.rival).name}`, `Against ${cat.rival(race.rival).name}`)}><Track key={race.id} race={race} state={state} onDone={(i) => finish(race, i)} /></GameWindow>;
  if (result?.out.verdict) {
    const { race: r, out } = result, v = out.verdict!, time = (n: number) => seconds(n).toFixed(2);
    const title = v.falseStart ? t("Start terlalu cepat", "You jumped the start") : v.won ? t("Kamu menang", "You won") : t("Belum menang", "Not this time");
    return (
      <GameWindow open onOpenChange={close} size="sm" title={t("Hasil", "Result")} footer={<><Button variant="secondary" onClick={() => setResult(null)}>{t("Ganti lawan", "Other rivals")}</Button><Button loading={!!pending} disabled={!r.practice && dry} onClick={() => start(r.rival, r.practice)}>{!r.practice && dry ? t("Bensin habis", "Out of fuel") : t("Balapan lagi", "Race again")}</Button></>}>
        <h3 role="status" className="wide flex items-center gap-2 text-xl">{v.won && <Trophy aria-hidden className="size-7 text-coins-ink" />}{title}</h3>
        {v.falseStart ? <p className="mt-2 text-muted">{t("Tunggu sampai lampunya hijau, baru tekan.", "Wait until the light is green, then press.")}</p> : (
          <dl className="mt-3 divide-y divide-line">
            {[[t("Waktumu", "Your time"), `${time(v.score)} s`], [r.practice ? t("Pemandu", "Pacer") : cat.rival(r.rival).name, `${time(v.rivalScore)} s`], [t("Reaksi", "Reaction"), `${(v.reaction / 1000).toFixed(2)} s`],
              ...v.calls.map((c, i) => [t(`Oper ke gigi ${i + 2}`, `Shift to gear ${i + 2}`), t(callNames[c][0], callNames[c][1])])].map(([k, x]) => <div key={k} className="flex justify-between gap-3 py-2"><dt className="text-muted">{k}</dt><dd className="font-semibold">{x}</dd></div>)}
          </dl>)}
        {out.reward && <p className="mt-3 flex items-center gap-2 rounded-md bg-success-soft p-3">{t("Hadiah", "Reward")} <Price amount={out.reward.coins ?? 0} currency="coins" /> <span className="text-sm">+{out.reward.xp} XP</span></p>}
        {out.capped && <p className="mt-3 rounded-md bg-warning-soft p-3 text-sm text-warning">{t(`Kamu sudah menang ${cat.RACE.perDay} kali dari lawan ini hari ini. Hadiahnya ada lagi besok.`, `You have beaten this rival ${cat.RACE.perDay} times today. Rewards return tomorrow.`)}</p>}
        {r.practice && <p className="mt-3 text-sm text-muted">{t("Latihan tidak memberi hadiah.", "Practice pays nothing.")}</p>}
      </GameWindow>
    );
  }
  return (
    <GameWindow open onOpenChange={close} title={t("Balapan", "Races")}>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="min-w-0 grow"><span className="mb-1 block text-sm font-semibold">{t("Mobilmu", "Your car")}</span>
          <select value={own.id} onChange={(e) => setMine(e.target.value)} className="h-11 w-full rounded-md border-2 border-line-input bg-surface px-3">{state.cars.map((c, i) => { const m = cat.carModel(c.model), p = carPower(c); return <option key={c.id} value={c.id}>{i + 1}. {m.name}, {t(`tenaga ${p}`, `${p} power`)}</option>; })}</select></label>
        <Button variant="secondary" loading={pending === "practice"} onClick={() => start("sari", true)}>{t("Latihan", "Practice")}</Button>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border-2 border-line bg-surface-sunken p-3">
        <FuelIcon className="size-9 shrink-0" />
        <div className="min-w-32 grow">
          <p className="font-bold">{t(`Bensin ${fuel.amount} dari ${fuel.cap}`, `Fuel ${fuel.amount} of ${fuel.cap}`)}</p>
          <p className={clsx("text-sm", dry ? "text-danger" : "text-muted")}>{fuel.next ? t(`Tambah 1 dalam ${formatTime((fuel.next - now) / 1000, lang)}`, `One more in ${formatTime((fuel.next - now) / 1000, lang)}`) : t("Tangki penuh", "The tank is full")}</p>
        </div>
        {fuel.next && <Button size="sm" variant="secondary" disabled={state.credits < cat.FUEL.refillCredits} loading={pending === "refuel"} onClick={() => act("refuel", {})}>{t("Isi penuh", "Fill up")} <Price amount={cat.FUEL.refillCredits} currency="credits" /></Button>}
      </div>
      <h3 className="font-semibold">{t("Lawan komputer", "Computer rivals")}</h3>
      <ul>{cat.rivals.map((r) => { const m = cat.carModel(r.car), locked = state.level < r.level, left = cat.RACE.perDay - (state.wins.day === dayOf(now) ? state.wins.by[r.id] ?? 0 : 0); return (
        <li key={r.id} className="flex items-center gap-3 border-b border-line py-2 last:border-0">
          <CarSprite model={r.car} paint={r.paint} view="side" className={clsx("w-20! shrink-0", locked && "opacity-50")} />
          <div className="min-w-0 grow"><p className="font-semibold">{r.name}</p><p className="text-sm text-muted">{m.name}, {t(`tenaga ${m.power}`, `${m.power} power`)}{m.power > power * 1.3 && `. ${t("Jauh lebih kuat", "Much stronger")}`}</p>{left <= 0 && <p className="text-sm text-warning">{t("Hadiah hari ini habis", "No rewards left today")}</p>}</div>
          {locked ? <p className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold whitespace-nowrap text-muted"><Lock aria-hidden className="size-4" />Level {r.level}</p> : <Button size="sm" disabled={dry} loading={pending === r.id} aria-label={t(`Tantang ${r.name}`, `Race ${r.name}`)} onClick={() => start(r.id, false)}>{t("Tantang", "Race")}</Button>}
        </li>); })}</ul>
      <p className="mt-3 text-sm text-muted">{t(`Satu balapan memakai ${cat.FUEL.perRace} bensin. Latihan tidak memakai bensin.`, `A race uses ${cat.FUEL.perRace} fuel. Practice uses none.`)}</p>
      <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-muted">{t("Menang memberi", "A win pays")} <Price amount={cat.RACE.coins} currency="coins" />, {t(`paling banyak ${cat.RACE.perDay} kali sehari per lawan.`, `up to ${cat.RACE.perDay} times a day per rival.`)}</p>
    </GameWindow>
  );
}
