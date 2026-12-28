"use client";
import clsx from "clsx";
import { Check, Lock } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { coatOf, plateSpots } from "@/components/ui/car-layers";
import { filmOf, liftOf, neons } from "@/components/ui/car-look";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { DynoChart, paintScreen } from "@/components/ui/dyno-chart";
import { DynoIcon, TurnIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { liverySheet } from "@/components/ui/livery-paint";
import { plateSheet } from "@/components/ui/plate-art";
import * as cat from "@/game/catalog";
import { driveOf } from "@/game/drift";
import { DYNO, dynoCoins, dynoLeft, hpAt, judgePull, marks, newPull, nmAt, nmTop, pullStep, rpmOf, type Verdict } from "@/game/dyno";
import { carPower, carStop, dayOf, TUTORIAL_DONE, type Outcome, type OwnedCar, type State } from "@/game/engine";
import { useLang, type Text } from "@/game/i18n";
import { bang, enterRace, leaveRace, play, revs } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { CarSelect, nextCar, useStopText } from "./car-care";
import { Stars } from "./drift-window";

type Scene = Awaited<ReturnType<typeof import("../../../scripts/dyno/live.js")["createDyno"]>>;
/** An old or thirsty car may stand on the rollers. Only one that is somewhere else may not. */
const away = (s: State, c: OwnedCar, now: number) => { const x = carStop(s, c, now, 0); return x === "fuel" || x === "care" ? null : x; };
const verdicts: Record<Verdict, Text> = { short: ["Terlalu sebentar. Tahan gasnya lebih lama.", "Too short. Hold the gas for longer."], early: ["Terlalu cepat dilepas. Mesinnya belum sampai puncak.", "You let go too soon. The engine was not at its best yet."], soon: ["Sedikit terlalu cepat. Tunggu sampai kotak hijau.", "A little too soon. Wait for the green box."], clean: ["Pas di kotak hijau! Uji yang bersih.", "Right in the green box! A clean test."], late: ["Sedikit terlambat, tapi mesinnya selamat.", "A little late, but the engine is fine."], hot: ["Mesin kena pembatas putaran. Lepas sebelum merah.", "The engine hit its limiter. Let go before the red."] };
const useNumber = () => { const { lang } = useLang(); return (v: number) => Math.round(v).toLocaleString(lang === "id" ? "id-ID" : "en-US"); };

/** S132. Which car goes on the rollers, what it showed last time, and the marks that pay a prize. */
export function DynoTab({ first, onGo, onEngine }: { first?: string; onGo: (car: string) => void; onEngine: (car: string) => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), n = useNumber(), say = useStopText(), low = state.level < DYNO.level || state.tutorial < TUTORIAL_DONE, { dyno } = state;
  const [pick, setPick] = useState(() => (first && state.cars.some((c) => c.id === first) ? first : (nextCar(state.cars, (c) => !away(state, c, now)) ?? state.cars[0]).id)), car = state.cars.find((c) => c.id === pick) ?? state.cars[0], sheet = dyno.sheets[car.id], stop = away(state, car, now), left = dynoLeft(state, dayOf(now)), fresh = sheet && Math.abs(cat.tuned(car) - sheet.stage) > 0.001;
  return (
    <>
      <div className="mb-3 flex items-center gap-3 rounded-md border-2 border-accent bg-accent-soft p-3"><DynoIcon className="size-14 shrink-0 max-sm:size-11" /><div className="min-w-0"><h3 className="wide text-lg text-accent">{t("Berapa tenaga mobilmu sebenarnya?", "How strong is your car really?")}</h3>
        <p className="text-sm">{t("Mobilmu naik ke atas rol. Tahan gasnya, lepas di kotak hijau, lalu lihat grafik tenaganya. Uji lagi setelah upgrade untuk melihat bedanya.", "Your car goes on the rollers. Hold the gas, let go in the green box, and see its power chart. Test again after an upgrade to see the difference.")}</p>
        <p data-left={left} className={clsx("mt-1 text-sm font-bold", !left && "text-warning")}>{left ? t(`Hari ini ${left} uji lagi berhadiah koin.`, `${left} more ${left === 1 ? "test pays" : "tests pay"} coins today.`) : t("Koin uji hari ini habis. Menguji tetap boleh sesukamu.", "No more coins for tests today. You can still test as often as you like.")}</p></div></div>
      {low ? <p className="wide flex items-center justify-center gap-1.5 py-8 text-lg"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${DYNO.level}`, `Opens at level ${DYNO.level}`)}</p> : (
        <div className="items-start gap-4 md:grid md:grid-cols-2 short:grid short:grid-cols-2">
          <section aria-label={t("Mobil yang diuji", "The car to test")}><CarSelect value={car.id} onChange={setPick} />
            <CarStage model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} label={cat.carModel(car.model).name} className="mt-2 rounded-md" carClass="max-w-52 md:max-w-64" />
            <p className="mt-2 text-center text-sm">{fresh ? <b className="text-success">{t("Mesinnya sudah berubah. Uji lagi untuk melihat bedanya!", "Its engine has changed. Test again to see the difference!")}</b> : sheet ? t("Hasil terakhirnya ada di grafik.", "The chart shows its last test.") : t("Mobil ini belum pernah diuji.", "This car has not been tested yet.")}</p>
            <div className="mt-2 flex gap-2"><Button variant="secondary" className="grow" onClick={() => onEngine(car.id)}>{t("Upgrade mesin", "Upgrade engine")}</Button><Button className="grow" disabled={!!stop} onClick={() => onGo(car.id)}>{stop ? say(stop, car) : t("Naik ke rol", "On the rollers")}</Button></div></section>
          <section aria-label={t("Hasil terakhir", "Last test")} className="max-md:mt-4">{sheet ? <><p className="mb-2 flex items-baseline gap-2"><span data-sheet={sheet.hp} className="wide text-2xl">{n(sheet.hp)} HP</span><span className="text-sm text-muted">{n(sheet.nm)} Nm</span>{sheet.was && sheet.hp > sheet.was.hp && <b className="ml-auto rounded-pill bg-success px-2.5 text-sm leading-6 text-on-success">+{n(sheet.hp - sheet.was.hp)} HP</b>}</p><DynoChart model={car.model} power={cat.powerAt(car.model, sheet.stage)} was={sheet.was && cat.powerAt(car.model, sheet.was.stage)} /></>
            : <div className="grid place-items-center rounded-md border-2 border-dashed border-line-input bg-surface-sunken p-6 text-center text-muted"><DynoIcon className="size-16 opacity-60" /><p className="mt-2 text-sm">{t("Grafik tenaga mobil ini muncul di sini setelah diuji.", "The power chart of this car shows up here after a test.")}</p></div>}</section>
        </div>)}
      <h3 className="wide mt-4 mb-1 text-lg">{t("Tangga tenaga", "Power ladder")}</h3><p className="mb-2 text-sm text-muted">{dyno.top ? t(`Rekormu ${n(dyno.top)} HP dengan ${cat.carModel(dyno.topCar).name}. ${dyno.models.length} model sudah diuji.`, `Your record is ${n(dyno.top)} HP in the ${cat.carModel(dyno.topCar).name}. ${dyno.models.length} ${dyno.models.length === 1 ? "model" : "models"} tested.`) : t("Hadiah dibayar saat mobilmu pertama kali menunjukkan tenaga sebesar ini.", "Each prize is paid the first time a car of yours shows this much power.")}</p>
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7 short:grid-cols-4">{marks.map((m, i) => { const got = i < dyno.marks; return (
        <li key={m.hp} data-mark={m.hp} data-got={got} className={clsx("rounded-md border-2 p-2 text-center", got ? "border-success bg-success-soft" : "border-line bg-surface")}><b className="wide block text-lg leading-6">{m.hp} HP</b><span className="block text-sm leading-4.5">{t(...m.name)}</span><span className="mt-1 flex min-h-6 flex-wrap items-center justify-center gap-x-2">{got ? <span className="flex items-center gap-1 text-sm font-semibold text-success"><Check aria-hidden className="size-4" />{t("Diambil", "Taken")}</span> : <><Price amount={m.coins} currency="coins" className="text-sm" />{!!m.credits && <Price amount={m.credits} currency="credits" className="text-sm" />}</>}</span></li>); })}</ol>
    </>
  );
}

const dress = async (c: OwnedCar) => { const f = c.fit ?? {}, word = coatOf(f), [skin, plate] = await Promise.all([word ? liverySheet(c.model, word, 1).catch(() => null) : null, f.plate && f.plate !== "standard" ? plateSheet(f.plate).catch(() => null) : null]); return { look: { model: c.model, paint: c.paint, rim: c.rim, body: f.body, lights: f.lights, tires: f.tires, lift: liftOf(f.suspension), film: filmOf(f.glass), neon: neons[f.lights ?? ""] }, skin, plate, spots: plateSpots(c.model) }; };

/** S133. The car on the rollers. The gas is held by finger, mouse or space bar, and only how long it was held is told to the engine of the game. */
function DynoRun({ car, was, onDone }: { car: OwnedCar; was?: number; onDone: (held: number) => void }) {
  const { t } = useLang(), n = useNumber(), [power] = useState(() => carPower(car)), { model } = car, name = cat.carModel(model).name, canvas = useRef<HTMLCanvasElement>(null), pedal = useRef<HTMLButtonElement>(null), done = useRef(onDone);
  const live = useRef({ pull: newPull(), held: false, over: 0, u: 0.06, v: 0, load: 0, owed: 0, from: 0, scene: null as Scene | null }), finger = useRef<{ id: number; x: number; y: number } | null>(null), [ready, setReady] = useState<"" | "3d" | "flat">(""), [view, setView] = useState({ u: 0.06, hp: 0, best: 0, at: 0, tick: 0, held: false, over: false, hot: false }), [say, setSay] = useState<Verdict | "">("");
  const sign = t("UJI TENAGA", "POWER TEST"), best = t("Tertinggi", "Best");
  useEffect(() => { done.current = onDone; });
  useEffect(() => { enterRace({ model, engine: Math.min(5, cat.tuned(car)) }, undefined, true); return leaveRace; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let off = false; const l = live.current, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => { const [look, { createDyno }] = await Promise.all([dress(car), import("../../../scripts/dyno/live.js"), document.fonts.load('40px "Lilita One"').catch(() => null)]); if (off) return; const scene = await createDyno(canvas.current!, { car: look, drive: driveOf(model), sign, calm }); if (off) return scene.dispose(); l.scene = scene; setReady("3d"); })().catch((e) => { if (off) return; console.warn(e); setReady("flat"); });
    return () => { off = true; l.scene?.dispose(); l.scene = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /** Runs the engine up to this moment, so letting go counts at its own time and not at that of the next picture. */
  const advance = (now: number) => { const l = live.current, dt = Math.min(0.25, Math.max(0, (now - l.from) / 1000)); l.from = now; if (l.held && !l.over) { l.owed += dt; while (l.owed >= 1 / DYNO.hz) { l.owed -= 1 / DYNO.hz; pullStep(model, power, l.pull); } } return dt; };
  const release = () => { const l = live.current; if (!l.held || l.over) return; const now = performance.now(); advance(now); l.held = false; const { stars, how } = judgePull(model, l.pull); setSay(how); if (!stars) { l.pull = newPull(); play("lose"); return; } l.over = now; play(stars === 3 ? "perfect" : stars === 2 ? "shift" : "lose"); };
  const push = () => { const l = live.current; if (!ready || l.held || l.over) return; advance(performance.now()); l.pull = newPull(); l.owed = 0; l.held = true; setSay(""); };
  const acts = useRef({ release, push }); useEffect(() => { acts.current = { release, push }; });
  useEffect(() => {
    if (!ready) return; const l = live.current, calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let id = 0, sent = false, popped = 0; l.from = performance.now(); pedal.current?.focus({ preventScroll: true });
    const tick = () => {
      const now = performance.now(), dt = advance(now), { pull } = l; if (pull.done) acts.current.release(); const pull2 = l.pull, on = l.held && !l.over, pop = on && pull2.hot > 0, idle = 0.1 + (calm ? 0 : 0.006 * Math.sin(now / 170));
      l.u = on ? l.u + (pull2.u - l.u) * Math.min(1, dt * 14) : l.u + (idle - l.u) * Math.min(1, dt * (l.u > 0.2 ? 1.3 : 3)); l.v = on ? l.v + (l.u * 30 - l.v) * Math.min(1, dt * 6) : l.v * Math.max(0, 1 - dt * 1.1); l.load += ((on ? 1 : 0) - l.load) * Math.min(1, dt * 7);
      if (pop && now - popped > 130) { popped = now; bang(0); } const hp = on ? hpAt(model, power, Math.max(DYNO.from, l.u)) : 0; revs([Math.max(0.15, Math.min(0.99, l.u)), l.load, 0.5]);
      l.scene?.draw({ now, u: l.u, v: l.v, load: l.load, pop, paint: (g, w, h) => paintScreen(g, w, h, { model, power, pull: pull2, now: on ? hp : pull2.hp, was, name, best }) });
      setView({ u: l.u, hp, best: pull2.hp, at: pull2.at, tick: pull2.tick, held: on, over: !!l.over, hot: pop }); if (l.over && !sent && now - l.over > (calm ? 500 : 1700)) { sent = true; done.current(pull2.tick); return; } id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const up = (e: Event) => { if (!(e instanceof globalThis.KeyboardEvent) || e.key === " " || e.key === "Enter") acts.current.release(); }, on = ["pointerup", "pointercancel", "keyup", "blur"]; on.forEach((k) => window.addEventListener(k, up)); return () => on.forEach((k) => window.removeEventListener(k, up)); }, []);
  const keys = (e: KeyboardEvent) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) push(); };
  const look = (e: PointerEvent) => { const f = finger.current; if (f?.id !== e.pointerId) return; live.current.scene?.drag(e.clientX - f.x, e.clientY - f.y); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
  const [a, b] = DYNO.green, green = view.held && view.u >= a && view.u <= b, part = (u: number) => `${Math.max(0, Math.min(1, u)) * 100}%`;
  return (
    <div className="space-y-3 short:grid short:h-full short:grid-cols-[minmax(0,1fr)_minmax(13rem,30%)] short:gap-3 short:space-y-0">
      <div className="relative h-[clamp(15rem,calc(100dvh-24rem),32rem)] overflow-hidden rounded-lg border-3 border-hud bg-hud select-none sm:h-[clamp(14rem,calc(100dvh-34rem),38rem)] short:h-full!">
        <canvas ref={canvas} role="img" aria-label={t(`${name} di atas rol uji tenaga`, `${name} on the rollers of the dyno`)} data-dyno={!ready ? "loading" : view.over ? "over" : view.held ? "pull" : "wait"} data-show={ready} data-u={view.u.toFixed(3)} data-tick={view.tick} className={clsx("absolute inset-0 size-full cursor-grab touch-none active:cursor-grabbing", ready === "flat" && "hidden")}
          onPointerDown={(e) => { if (finger.current) return; e.currentTarget.setPointerCapture(e.pointerId); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }} onPointerMove={look} onPointerUp={() => { finger.current = null; }} onPointerCancel={() => { finger.current = null; }} />
        {ready === "flat" && <div className="stage absolute inset-0 grid content-center"><CarStage model={model} paint={car.paint} rim={car.rim} fit={car.fit} label={name} carClass="max-w-72" /><p className="absolute inset-x-2 bottom-2 rounded-md bg-surface/90 px-2 py-1 text-center text-sm">{t("Browser ini tidak bisa menampilkan 3D, jadi mobilnya tampil sebagai gambar.", "This browser cannot show 3D, so the car appears as a picture.")}</p></div>}
        {!ready && <p role="status" className="wide absolute inset-0 z-20 grid place-items-center bg-hud/85 text-lg text-on-hud">{t("Mobil naik ke atas rol...", "The car goes on the rollers...")}</p>}
        <div className="on-hud pointer-events-none absolute top-2 left-2 z-10 flex flex-col items-stretch gap-1.5 text-on-hud"><p className="rounded-md border-2 border-surface bg-hud/90 px-3 py-1 leading-none"><span className="block text-xs font-semibold text-on-hud-muted">{t("Tenaga", "Power")}</span><span className="wide text-xl whitespace-nowrap tabular-nums sm:text-2xl">{n(view.held ? view.hp : view.best)} HP</span></p>
          <p className="rounded-md border-2 border-surface bg-hud/90 px-3 py-1 leading-none"><span className="block text-xs font-semibold text-on-hud-muted">{t("Torsi", "Torque")}</span><span className="wide text-xl whitespace-nowrap tabular-nums sm:text-2xl">{n(view.held ? nmAt(model, power, Math.max(DYNO.from, view.u)) : view.tick ? nmTop(model, power, view.at) : 0)} Nm</span></p></div>
        {say && <p role="status" data-verdict={say} className={clsx("anim-pop wide absolute inset-x-3 bottom-3 z-10 mx-auto w-fit rounded-md border-2 border-surface px-4 py-1.5 text-center leading-5 shadow-pop", say === "clean" ? "bg-light-go text-hud" : say === "soon" || say === "late" ? "bg-coins text-hud" : "bg-danger text-on-danger")}>{t(...verdicts[say])}</p>}
        {ready === "3d" && !say && <button type="button" aria-label={t("Lihat dari sisi lain", "Look from another side")} title={t("Lihat dari sisi lain", "Look from another side")} onClick={() => live.current.scene?.drag(-100, 0)} className="gloss-cta absolute right-2 bottom-2 z-10 grid h-11 w-13 place-items-center rounded-[50%] text-on-cta hover:brightness-108 active:translate-y-0.5"><TurnIcon className="size-7" /></button>}
      </div>
      <div className="on-hud gloss-blue rounded-lg border-2 border-hud p-3 text-on-hud short:flex short:min-h-0 short:flex-col short:p-2.5">
        <div className="flex items-baseline justify-between text-sm"><span className="font-semibold">{t("Putaran mesin", "Engine speed")}</span><span className="wide text-lg whitespace-nowrap tabular-nums">{n(rpmOf(model, view.u))} rpm</span></div>
        <div aria-hidden className="relative mt-1 h-10 overflow-hidden rounded-sm border-2 border-surface bg-hud"><div className="absolute inset-y-0 left-0 bg-linear-to-r from-xp via-coins to-light-early" style={{ width: part(view.u) }} /><div className="absolute inset-y-0 right-0 bg-danger/70" style={{ width: part(1 - b) }} /><div className="absolute inset-y-0 rounded-sm border-3 border-light-go bg-light-go/35" style={{ left: part(a), width: part(b - a) }} /></div>
        <button ref={pedal} type="button" data-gas disabled={!ready || view.over} onPointerDown={(e) => { if (e.button) return; e.preventDefault(); push(); }} onContextMenu={(e) => e.preventDefault()} onKeyDown={keys} onKeyUp={(e) => e.key === " " && e.preventDefault()} onClick={(e) => { if (e.detail === 0) (live.current.held ? release : push)(); }}
          className={clsx("wide mt-3 h-18 w-full touch-none rounded-md border-3 border-surface text-xl select-none [-webkit-touch-callout:none] active:translate-y-0.5 disabled:bg-hud-raised disabled:text-on-hud-muted short:h-auto short:min-h-14 short:grow", view.hot ? "bg-danger text-on-danger" : green ? "bg-light-go text-hud" : "bg-coins text-hud")}>
          {view.over ? t("Mencetak hasil...", "Printing the sheet...") : view.hot ? t("Lepas!", "Let go!") : green ? t("Lepas sekarang!", "Let go now!") : view.held ? t("Tahan terus...", "Keep holding...") : t("Tahan gas", "Hold the gas")}</button>
        <p className="mt-2 text-center text-sm text-on-hud-muted short:hidden">{t("Tahan sampai jarumnya masuk kotak hijau, lalu lepas. Papan ketik: spasi. Geser gambarnya untuk melihat dari sisi lain.", "Hold until the bar is in the green box, then let go. Keyboard: space. Drag the picture to look from another side.")}</p></div>
    </div>
  );
}

/** S134. The sheet, what the upgrade brought, and what it paid. */
function DynoSheet({ out, onClose, onAgain, onEngine }: { out: Outcome; onClose: () => void; onAgain: () => void; onEngine: () => void }) {
  const { state, pending } = useGame(), { t } = useLang(), n = useNumber(), d = out.dyno!, stage = cat.carModel(d.model).name, more = d.was ? d.hp - d.was.hp : 0, full = cat.powerAt(d.model, cat.tunes.length), left = dynoLeft(state, dayOf(useNow(5000)));
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(`Hasil uji ${stage}`, `Test of the ${stage}`)} footer={<><Button variant="secondary" onClick={onEngine}>{t("Upgrade mesin", "Upgrade engine")}</Button><Button loading={!!pending} onClick={onAgain}>{t("Uji lagi", "Test again")}</Button></>}>
      <div data-testid="dyno-result" data-stars={d.stars} data-how={d.how} data-hp={d.hp} className="items-start gap-4 md:grid md:grid-cols-[1fr_1.35fr] short:grid short:grid-cols-[1fr_1.35fr]">
        <div>
          <div className="rounded-md bg-accent-soft p-3 text-center"><Stars n={d.stars} /><p className="wide mt-1 text-[2.6rem]! leading-11! tabular-nums">{n(d.hp)} HP</p><p className="text-sm">{t(`di ${n(d.rpm)} rpm, torsi ${n(d.nm)} Nm`, `at ${n(d.rpm)} rpm, ${n(d.nm)} Nm of torque`)}</p><p className="mt-1 text-sm font-semibold">{t(...verdicts[d.how])}</p></div>
          {more > 0 && <p data-more={more} className="mt-3 rounded-md border-2 border-success bg-success-soft p-3 text-center"><b className="wide block text-xl text-success">+{n(more)} HP</b><span className="text-sm">{t(`Sebelum upgrade ${n(d.was!.hp)} HP`, `${n(d.was!.hp)} HP before the upgrade`)}</span></p>}
          {(out.reward?.coins || out.reward?.credits) ? <p className="mt-3 flex flex-wrap items-center gap-x-3 rounded-md bg-success-soft p-3">{t("Hadiah", "Reward")} {!!out.reward.xp && <b className="tabular-nums">{out.reward.xp} XP</b>}{!!out.reward.coins && <Price amount={out.reward.coins} currency="coins" />}{!!out.reward.credits && <Price amount={out.reward.credits} currency="credits" />}</p> : d.stars === 1 ? <p className="mt-3 rounded-md bg-warning-soft p-3 text-sm text-warning">{t("Dua bintang atau lebih dibayar koin. Coba lagi, menguji tidak memakai bensin.", "Two stars or more pay coins. Try again, a test uses no fuel.")}</p> : <p className="mt-3 rounded-md bg-surface-sunken p-3 text-sm">{t("Koin uji hari ini sudah habis. Besok ada lagi.", "The coins for tests are gone for today. They return tomorrow.")}</p>}
          {d.marks.map((k) => <p key={k} data-mark-won className="mt-2 rounded-md border-2 border-coins bg-warning-soft p-2 text-sm"><b className="wide block text-base">{marks[k].hp} HP: {t(...marks[k].name)}</b>{t("Anak tangga baru di tangga tenaga!", "A new step on the power ladder!")}</p>)}
          {d.record && <p className="mt-2 w-fit rounded-pill bg-success px-3 text-sm leading-6 font-bold text-on-success">{t("Mobil terkuatmu sejauh ini!", "Your strongest car so far!")}</p>}
          <p className="mt-2 text-sm text-muted">{d.power < full ? t(`Dengan semua bagian mesin di level tertinggi, mobil ini bisa sampai ${n(full)} HP.`, `With every engine part at its highest level this car reaches ${n(full)} HP.`) : t("Mesinnya sudah sekuat mungkin.", "Its engine is as strong as it gets.")}{left ? t(` Hari ini ${left} uji lagi berhadiah koin.`, ` ${left} more ${left === 1 ? "test pays" : "tests pay"} coins today.`) : ""}</p>
        </div>
        <DynoChart className="max-md:mt-3" model={d.model} power={d.power} to={Math.min(1, Math.max(0.55, d.how === "early" ? d.rpm / rpmOf(d.model, 1) : 1))} was={d.was && cat.powerAt(d.model, d.was.stage)} />
      </div>
    </GameWindow>
  );
}

/** One visit to the dyno: the pull, and then its sheet. */
export function DynoWindow({ car, onClose, onAgain, onEngine }: { car: string; onClose: () => void; onAgain: () => void; onEngine: () => void }) {
  const { state, act } = useGame(), { t } = useLang(), [own] = useState(() => state.cars.find((c) => c.id === car)), [out, setOut] = useState<Outcome | null>(null), [n] = useState(() => state.dyno.n), had = own && state.dyno.sheets[own.id];
  if (!own) return null; if (out) return <DynoSheet out={out} onClose={onClose} onAgain={onAgain} onEngine={onEngine} />;
  // The dashed line is the engine from before the last upgrade.
  const stage = had && (Math.abs(had.stage - cat.tuned(own)) > 0.001 ? had.stage : had.was?.stage), finish = async (held: number) => { const r = await act("finishDyno", { n, car, held }, "finish-dyno"); if (r?.dyno) { setOut(r); play(r.dyno.marks.length ? "prize" : r.dyno.stars === 3 ? "win" : "shift"); } else onClose(); };
  return <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t(`Uji tenaga ${cat.carModel(own.model).name}`, `Power test: ${cat.carModel(own.model).name}`)}><DynoRun car={own} was={stage === undefined ? undefined : cat.powerAt(own.model, stage)} onDone={finish} /></GameWindow>;
}
