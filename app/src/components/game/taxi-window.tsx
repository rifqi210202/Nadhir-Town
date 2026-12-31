"use client";
import clsx from "clsx";
import { ArrowLeft, ArrowRight, Eye, Lock, RefreshCw, Star, Zap } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { TaxiIcon } from "@/components/ui/game-icons";
import { CrowdSign } from "@/components/ui/crowd-sign";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { crowdOf } from "@/game/crowd";
import { dayOf, TUTORIAL_DONE, type Outcome, type OwnedCar } from "@/game/engine";
import { useLang, type Text } from "@/game/i18n";
import { BRAKE, GAS, LEFT, middle, press, RIGHT, SCHOOL, type Pose } from "@/game/school";
import { enterRace, leaveRace, play, revs, squeal } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { carPose, costs, driverRating, facing, fareOf, goalCoins, goalOf, goals, kmOf, lateOf, lights, LINE, looks, newRide, orderCount, ordersOf, placeAt, places, rankOf, ranks, ratingOf, riders, routeTo, signal, step, surgeNow, TAXI, town, usedOn, wayOf, type FaultId, type Mood, type Order, type Ride } from "@/game/taxi";
import { CarSelect } from "./car-care";
import { picture } from "./race-street";
import { dress } from "./school-window";
import { ShopTools, useShopName } from "./shop-corner";

type Scene = Awaited<ReturnType<typeof import("../../../scripts/taxi/live.js")["createTaxi"]>>;
const says: Record<FaultId, Text> = { crash: ["Menabrak", "Crash"], red: ["Menerobos lampu merah", "Ran a red light"], curb: ["Naik trotoar", "Drove on the sidewalk"], fast: ["Terlalu kencang", "Too fast"] };
const moods: Record<Exclude<Mood, "plain">, { name: Text; note: Text; look: string }> = { hurry: { name: ["Buru-buru", "In a hurry"], note: ["Waktunya lebih ketat, tipnya dua kali", "Less time, twice the tip"], look: "bg-danger text-on-danger" }, calm: { name: ["Minta santai", "Easy, please"], note: ["Jangan lebih dari 40 km/jam, tipnya dua kali", "Never over 40 km/h, twice the tip"], look: "bg-accent text-on-accent" } };
const dot = (n: number, lang: string) => { const s = (n / 10).toFixed(1); return lang === "id" ? s.replace(".", ",") : s; };
/** Five stars, filled up to the rating. */
const Five = ({ of, big }: { of: number; big?: boolean }) => <span aria-hidden className="inline-flex gap-0.5">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="relative"><Star className={clsx(big ? "size-9" : "size-4", "fill-surface-sunken text-muted")} strokeWidth={2} /><span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, of / 10 - i)) * 100}%` }}><Star className={clsx(big ? "size-9" : "size-4", "max-w-none fill-coins text-warning")} strokeWidth={2} /></span></span>)}</span>;

const line = (p: { x: number; z: number }[]) => (p.length ? `M${p.filter((_, i) => i % 4 === 0 || i === p.length - 1).map((q) => `${q.x.toFixed(1)} ${q.z.toFixed(1)}`).join("L")}` : "");
/** The town from above. With `ride` it follows the car, as a navigator. */
function Plan({ way, extra, pins, ride, paint = "#22b573", zoom = 60, className }: { way: { x: number; z: number }[]; extra?: { x: number; z: number }[]; pins: { at: number; color: string }[]; ride?: Ride; paint?: string; zoom?: number; className?: string }) {
  const B = TAXI.block, W = town.wide, D = town.deep, m = ride && middle(ride), v = m ? [m.x - zoom / 2, m.z - zoom / 2, zoom, zoom] : [-9, -9, W + 18, D + 18];
  return (
    <svg aria-hidden viewBox={v.join(" ")} preserveAspectRatio={m ? "xMidYMid slice" : "xMidYMid meet"} className={className}>
      <rect x="-60" y="-60" width={W + 120} height={D + 120} fill="#cfe6bd" />
      {Array.from({ length: TAXI.cols }, (_, c) => <rect key={c} x={c * B - TAXI.road} y={-TAXI.road} width={TAXI.road * 2} height={D + TAXI.road * 2} fill="#8a97a5" />)}{Array.from({ length: TAXI.rows }, (_, r) => <rect key={r} x={-TAXI.road} y={r * B - TAXI.road} width={W + TAXI.road * 2} height={TAXI.road * 2} fill="#8a97a5" />)}
      {Array.from({ length: (TAXI.cols - 1) * (TAXI.rows - 1) }, (_, i) => { const c = i % (TAXI.cols - 1), r = Math.floor(i / (TAXI.cols - 1)), park = (c === 1 && r === 1) || (c === 4 && r === 2); return <rect key={i} x={c * B + town.wall} y={r * B + town.wall} width={B - 2 * town.wall} height={B - 2 * town.wall} rx="1.5" fill={park ? "#7ccf55" : "#f3e3c4"} stroke="#e4e9ee" strokeWidth="1.6" />; })}
      {extra && <path d={line(extra)} fill="none" stroke="#fff" strokeWidth={2.2} strokeDasharray="3 2.4" strokeLinecap="round" />}<path d={line(way)} fill="none" stroke="#1f7fe0" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
      {ride && lights.flatMap(([c, r]) => [true, false].map((x) => <g key={`${c}${r}${x}`}>{[-1, 1].map((k) => <circle key={k} cx={c * B + (x ? k * (LINE + 0.4) : -k * 3)} cy={r * B + (x ? k * 3 : k * (LINE + 0.4))} r={1.3} fill={{ red: "#e8352b", yellow: "#ffc21a", green: "#22c55e" }[signal([c, r], ride.tick, x)]} stroke="#fff" strokeWidth=".2" />)}</g>))}
      {ride?.cars.map((c) => { const p = carPose(c); return <rect key={c.loop} x="-1.25" y="-.82" width="2.5" height="1.64" rx=".5" transform={`translate(${p.x} ${p.z}) rotate(${(p.h * 180) / Math.PI}) scale(1.5)`} fill={looks[c.look][1]} stroke="#26333f" strokeWidth=".14" />; })}
      {pins.map(({ at, color }, i) => { const p = placeAt(places[at]), k = ride ? 0.75 : 1; return <g key={i} transform={`translate(${p.x} ${p.z}) scale(${k})`}><path d="M0 0C-5 -6 -5 -12 0 -12S5 -6 0 0Z" fill={color} stroke="#fff" strokeWidth="1.2" /><circle cy="-7.6" r="1.7" fill="#fff" /></g>; })}
      {ride && m && <g transform={`translate(${m.x} ${m.z}) rotate(${(ride.h * 180) / Math.PI}) scale(2.1)`}><rect x="-1.25" y="-.82" width="2.5" height="1.64" rx=".5" fill={paint} stroke="#08264a" strokeWidth=".2" /><rect x=".1" y="-.6" width=".55" height="1.2" rx=".2" fill="#c4ecff" /></g>}
    </svg>
  );
}

/** One order in the app. */
function OrderCard({ o, i, onGo }: { o: Order; i: number; onGo: () => void }) {
  const { state } = useGame(), { t } = useLang(), p = riders[o.rider], surge = surgeNow(useNow(30000)), mood = o.mood !== "plain" && moods[o.mood], ways = useMemo(() => { const ride = newRide(o, { ...state.taxi }), to = routeTo(ride, places[o.from]), first = wayOf(ride, to), e = first[first.length - 1], start: Pose = { x: e.x - Math.cos(e.h) * 0.65, z: e.z - Math.sin(e.h) * 0.65, h: e.h }; return { first, trip: wayOf(start, routeTo(start, places[o.to])) }; }, [o, state.taxi]);
  return (
    <li data-order={i} data-mood={o.mood} className="flex flex-col overflow-hidden rounded-md border-2 border-line shadow-card">
      <div className="relative h-32 bg-[#cfe6bd]"><Plan way={ways.trip} extra={ways.first} pins={[{ at: o.from, color: "#22b573" }, { at: o.to, color: "#e8443a" }]} className="absolute inset-0 size-full" /><span className="absolute top-1 left-1 rounded-pill bg-hud px-2 text-xs leading-5 font-bold text-on-hud">{t(`${String(kmOf(o.far)).replace(".", ",")} km`, `${kmOf(o.far)} km`)}</span></div>
      <div className="flex grow flex-col gap-2 p-2.5"><div className="flex items-center gap-2"><Avatar look={p.look} crop="face" className="size-11 shrink-0 rounded-pill border-2 border-surface bg-sky" /><div className="min-w-0 grow"><h4 className="truncate leading-5 font-bold">{p.name}</h4><Price amount={fareOf(state, o, surge)} currency="coins" /></div></div>
        <p className="text-sm leading-5"><span aria-hidden className="mr-1.5 inline-block size-2.5 rounded-pill bg-[#22b573]" /><span className="sr-only">{t("Dari", "From")} </span>{t(...places[o.from].name)}<br /><span aria-hidden className="mr-1.5 inline-block size-2.5 rounded-pill bg-[#e8443a]" /><span className="sr-only">{t("Ke", "To")} </span><b>{t(...places[o.to].name)}</b></p>
        <p className="min-h-10 grow text-sm leading-4.5">{mood ? <><span className={clsx("mr-1 rounded-pill px-2 text-xs leading-5 font-bold", mood.look)}>{t(...mood.name)}</span>{t(...mood.note)}</> : <span className="text-muted">{t("Perjalanan biasa", "A normal ride")}</span>}</p>
        <Button size="sm" onClick={onGo} aria-label={t(`Terima order ${p.name}`, `Accept ${p.name}`)}>{t("Terima", "Accept")}</Button></div></li>
  );
}

/** S138. The office: your rating and rank, the prizes of the day, and three people who want a ride now. */
function Office({ car, onCar, onGo }: { car: string; onCar: (id: string) => void; onGo: (i: number) => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), now = useNow(30000), d = state.taxi, rank = rankOf(d.good), next = ranks[rank + 1], used = usedOn(state, dayOf(now)), surge = surgeNow(now), crowd = crowdOf("taxi", d.seed, now), orders = useMemo(() => ordersOf({ seed: d.seed, n: d.n, at: d.at }, orderCount[crowd]), [d.seed, d.n, d.at, crowd]);
  return (
    <>
      <div className="grid gap-3 md:grid-cols-2">
        <section aria-label={t("Kartu mitra", "Partner card")} className="flex items-center gap-3 rounded-lg border-3 border-surface bg-linear-to-br from-[#1fae6e] to-[#0b6b42] on-hud p-3 text-on-hud shadow-pop"><Avatar look={state.avatar} crop="face" className="size-16 shrink-0 rounded-md border-2 border-white bg-sky" /><div className="min-w-0 grow"><p className="wide flex items-center justify-between gap-2 text-lg leading-6">{t(...ranks[rank].name)}<TaxiIcon className="size-8 shrink-0" /></p><p data-rating={driverRating(d)} className="flex items-center gap-1.5 font-bold"><Star aria-hidden className="size-4 fill-coins text-coins" />{d.rides ? dot(driverRating(d), lang) : t("Belum ada rating", "No rating yet")}<span className="font-semibold">· {t(`${d.rides} penumpang`, `${d.rides} ${d.rides === 1 ? "passenger" : "passengers"}`)}</span></p>
          {next ? <><div className="mt-1.5 h-2.5 overflow-hidden rounded-pill bg-black/30"><div className="h-full rounded-pill bg-coins" style={{ width: `${((d.good - ranks[rank].at) / (next.at - ranks[rank].at)) * 100}%` }} /></div><p className="mt-1 text-sm">{t(`${next.at - d.good} rating 4,5 ke atas lagi: ${next.name[0]}, tarif +${Math.round((next.pay - 1) * 100)}%`, `${next.at - d.good} more at 4.5 or better: ${next.name[1]}, fares +${Math.round((next.pay - 1) * 100)}%`)}</p></> : <p className="mt-1 text-sm">{t("Pangkat tertinggi. Tarifmu paling mahal di kota.", "The highest rank. Nobody in town earns more per ride.")}</p>}</div></section>
        <section aria-label={t("Bonus hari ini", "Bonus today")} className="rounded-lg border-2 border-line p-3"><h3 className="font-bold">{t(`Bonus hari ini: ${used} penumpang`, `Bonus today: ${used} ${used === 1 ? "passenger" : "passengers"}`)}</h3><ul className="mt-1.5 grid grid-cols-3 gap-2 text-center text-sm">{goals.map((g) => <li key={g.rides} data-done={used >= g.rides} className={clsx("rounded-md p-1.5", used >= g.rides ? "bg-success-soft" : "bg-surface-sunken")}><b className="block">{used >= g.rides ? t("Diambil", "Taken") : t(`${g.rides} orang`, `${g.rides} people`)}</b><Price amount={goalCoins(state.level, g.coins)} currency="coins" />{!!g.credits && <Price amount={g.credits} currency="credits" />}</li>)}</ul></section>
      </div>
      {surge > 1 && <p data-surge={surge} className="mt-3 flex items-center gap-2 rounded-md bg-warning-soft px-3 py-2 font-bold"><Zap aria-hidden className="size-5 shrink-0 fill-coins" />{surge === 1.5 ? t("Jam sibuk: semua tarif naik 50%", "Rush hour: all fares are up 50%") : t("Malam hari: semua tarif naik 25%", "Night time: all fares are up 25%")}</p>}
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3"><div className="max-w-md min-w-60 grow"><CarSelect value={car} onChange={onCar} /></div><p className="min-w-52 flex-1 text-sm text-muted">{t("Bensin ditanggung aplikasi dan mobilmu tidak rusak. Order selalu ada, siang dan malam.", "The app pays for the fuel and your car takes no harm. There is always an order, day and night.")}</p></div>
      <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">{t(`Order di dekat ${places[d.at].name[0]}`, `Orders near: ${places[d.at].name[1]}`)}</h3><Button size="sm" variant="secondary" loading={pending === "pass-taxi"} onClick={() => act("passTaxi", { n: d.n }, "pass-taxi")}><RefreshCw aria-hidden className="size-4" />{t("Cari order lain", "Look for others")}</Button></div>
      <CrowdSign id="taxi" at={(x) => crowdOf("taxi", d.seed, x)} now={now} className="mb-3" />
      <ul className="grid gap-3 sm:grid-cols-3 short:grid-cols-3">{orders.map((o, i) => <OrderCard key={`${d.n}-${i}`} o={o} i={i} onGo={() => onGo(i)} />)}</ul>
    </>
  );
}

/** S139. The ride. Like in the driving school every change of the keys is written down, and the engine of the game drives it again from that. */
function Drive({ o, car, from, onDone, onFail }: { o: Order; car: OwnedCar; from: { seed: number; n: number; at: number }; onDone: (moves: number[]) => void; onFail: (r: Ride) => void }) {
  const { t, lang } = useLang(), name = cat.carModel(car.model).name, rider = riders[o.rider], canvas = useRef<HTMLCanvasElement>(null), plain = useRef<HTMLCanvasElement>(null), [fresh] = useState(() => newRide(o, from)), live = useRef({ run: fresh, moves: [] as number[], owed: 0, from: 0, on: false, over: 0, scene: null as Scene | null, soft: null as (() => void) | null, above: false, key: "", way: [] as Pose[], left: 0 }), held = useRef(new Map<number | string, number>());
  const [ready, setReady] = useState<"" | "3d" | "soft">(""), [view, setView] = useState<Ride>(() => ({ ...fresh })), [above, setAbove] = useState(false), [way, setWay] = useState<Pose[]>([]), [note, setNote] = useState<{ n: number; text: Text; cost: number } | null>(null), acts = useRef({ onDone, onFail }), roof = t("TAKSI", "TAXI");
  useEffect(() => { acts.current = { onDone, onFail }; });
  useEffect(() => { enterRace({ model: car.model, engine: Math.min(5, cat.tuned(car)) }, undefined, true); return leaveRace; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let off = false; const l = live.current, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => {
      const [look] = await Promise.all([dress(car).catch(() => ({ look: { model: car.model, paint: car.paint, lift: 0 } })), document.fonts.load('40px "Lilita One"').catch(() => null)]); if (off) return;
      const o = { town: { ...town, block: TAXI.block, road: TAXI.road, line: LINE, cols: TAXI.cols, rows: TAXI.rows }, lights, places: places.map((p) => ({ name: t(...p.name), ...placeAt(p), color: p.color, along: p.along, side: p.side })), looks: [...looks], picture: picture("home-back").slice(4, -1), roof, rider: rider.look, car: look, calm };
      // Without the graphics card the same town is painted by hand, also when the card gives up in the middle of a ride.
      const soft = async () => { const [{ createSoft }, { makeShell }] = await Promise.all([import("../../../scripts/taxi/soft.js"), import("../../../scripts/cars/shell.js")]), scene = await createSoft(plain.current!, { ...o, makeShell, folder: `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}cars/` }); if (off) return scene.dispose(); l.scene?.dispose(); l.scene = scene; setReady("soft"); }; l.soft = () => { l.soft = null; soft().catch(console.warn); };
      try { const { createTaxi } = await import("../../../scripts/taxi/live.js"); if (off) return; const scene = await createTaxi(canvas.current!, o); if (off) return scene.dispose(); l.scene = scene; setReady("3d"); } catch (e) { if (off) return; console.warn(e); l.soft(); }
    })();
    return () => { off = true; l.scene?.dispose(); l.scene = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /** Drives up to this moment, so a key counts at its own time and not at that of the next picture. The clock starts with the first key. */
  const advance = (now: number) => { const l = live.current; if (!l.on) { l.from = now; return; } l.owed += Math.min(0.25, Math.max(0, (now - l.from) / 1000)); l.from = now; while (l.owed >= 1 / TAXI.hz) { l.owed -= 1 / TAXI.hz; step(o, l.run); } };
  const keys = () => { const l = live.current, k = [...held.current.values()].reduce((a, b) => a | b, 0); if (l.run.over || k === l.run.keys || !ready) return; advance(performance.now()); l.on = true; if (l.run.over) return; press(l.run, k); l.moves.push(l.run.tick, k); };
  const sync = useRef(keys); useEffect(() => { sync.current = keys; });
  const flip = () => { live.current.above = !live.current.above; setAbove(live.current.above); }, tools = useRef(flip); useEffect(() => { tools.current = flip; });
  useEffect(() => {
    if (!ready) return; const l = live.current; let id = 0, sent = false, count = 0, stage = 0, said = 0; l.from = performance.now();
    const tick = () => {
      const now = performance.now(); advance(now); const r = l.run, m = middle(r), fast = Math.abs(r.v), at = facing(r), key = `${r.stage}/${at.node}/${at.d}`;
      // The navigator thinks again at every junction and when you turn around.
      if (key !== l.key) { l.key = key; l.way = wayOf(r, routeTo(r, goalOf(o, r))); setWay(l.way); } let near = 0, best = 1e9; l.way.forEach((p, i) => { const d = Math.hypot(p.x - m.x, p.z - m.z); if (d < best) { best = d; near = i; } }); l.left = (l.way.length - 1 - near) * 0.25;
      if (r.faults.length > count) { count = r.faults.length; const f = r.faults[count - 1]; said = now; setNote({ n: now, text: says[f.id], cost: costs[f.id] }); play(f.id === "crash" ? "boom" : "no"); } if (r.stage > stage) { stage = r.stage; play("perfect"); } if (said && now - said > 1600) { said = 0; setNote(null); }
      if (r.over && !l.over) { l.over = now; held.current.clear(); play(r.over === "done" ? "perfect" : "lose"); }
      revs([Math.min(0.9, 0.14 + (fast / SCHOOL.top) * 0.62), r.keys & GAS && !r.over ? 0.8 : 0.25, 0.5]); squeal(r.keys & BRAKE && !r.rev && fast > 4.5 && !r.over ? 0.3 : 0);
      if (l.scene?.lost) l.soft?.();
      l.scene?.draw({ now, x: m.x, z: m.z, h: r.h, v: l.on && !r.over ? r.v : 0, steer: r.steer, above: l.above, way: l.way, goal: r.stage ? o.to : o.from, aboard: !!r.stage, over: r.over === "done" ? (now - l.over) / 1000 : 0, lit: (n, x) => signal(n, r.tick, x), cars: r.cars.map((c) => ({ ...carPose(c), v: r.over ? 0 : c.v, look: c.look })) }); setView({ ...r });
      if (l.over && !sent && now - l.over > 1500) { sent = true; if (r.over === "done") acts.current.onDone(l.moves); else acts.current.onFail(r); }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const of = (e: KeyboardEvent) => ({ arrowup: GAS, w: GAS, arrowdown: BRAKE, s: BRAKE, arrowleft: LEFT, a: LEFT, arrowright: RIGHT, d: RIGHT })[e.key.toLowerCase()];
    const down = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = of(e); if (k) { e.preventDefault(); if (!e.repeat) { held.current.set(e.key.toLowerCase(), k); sync.current(); } } else if (!e.repeat && e.key.toLowerCase() === "v") tools.current(); };
    // Only the finger or key that was lifted lets go, so one thumb can steer while the other brakes.
    const up = (e: KeyboardEvent) => { if (held.current.delete(e.key.toLowerCase())) sync.current(); }, lift = (e: PointerEvent) => { if (held.current.delete(e.pointerId)) sync.current(); }, none = () => { held.current.clear(); sync.current(); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("pointerup", lift); window.addEventListener("pointercancel", lift); window.addEventListener("blur", none);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("pointerup", lift); window.removeEventListener("pointercancel", lift); window.removeEventListener("blur", none); };
  }, []);
  const rating = ratingOf(o, view), secs = Math.floor(view.tick / TAXI.hz), kmh = Math.round(Math.abs(view.v) * SCHOOL.kmh), back = view.rev || (Math.abs(view.v) < 0.12 && !(view.keys & BRAKE)), goal = goalOf(o, view), color = view.stage ? "#e8443a" : "#22b573", here = view.still > 0, talk = view.stage && view.tick - view.met < 420 && !view.over, over40 = view.stage && o.mood === "calm" && Math.abs(view.v) > TAXI.calm * 0.94, km = `${dot(Math.round(live.current.left / 5), lang)} km`; // eslint-disable-line react-hooks/refs
  const order = here ? t("Tahan sebentar...", "Hold it there...") : view.stage ? t(`Antar ke ${goal.name[0]}`, `Drive to: ${goal.name[1]}`) : t(`Jemput di ${goal.name[0]}`, `Pick up at: ${goal.name[1]}`);
  const pedal = (k: number, id: string, label: string, look: string, body: ReactNode) => (
    <button type="button" data-key={id} aria-label={label} aria-pressed={!!(view.keys & k)} disabled={!ready || !!view.over} onPointerDown={(e) => { if (e.button) return; e.preventDefault(); held.current.set(e.pointerId, k); keys(); }} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) { held.current.set(e.key.toLowerCase(), k); keys(); } }} onClick={(e) => e.preventDefault()}
      className={clsx("wide grid h-18 min-w-0 touch-none place-items-center rounded-md border-3 border-surface text-base leading-5 select-none [-webkit-touch-callout:none] disabled:opacity-60 sm:text-lg short:h-auto short:min-h-14 short:grow", look, view.keys & k && "translate-y-0.5 brightness-110 ring-3 ring-surface")}>{body}</button>);
  return (
    <div className="grid grid-cols-2 gap-3 short:h-full short:grid-cols-[6.5rem_minmax(0,1fr)_6.5rem] short:gap-2">
      <div className="relative col-span-2 h-[clamp(15rem,calc(100dvh-18rem),40rem)] overflow-hidden rounded-lg border-3 border-hud bg-sky select-none sm:h-[clamp(14rem,calc(100dvh-25rem),40rem)] short:col-span-1 short:col-start-2 short:row-start-1 short:h-full!">
        <canvas ref={canvas} role="img" aria-label={t(`${name} sebagai taxi di jalan kota`, `${name} as a taxi in the streets of the town`)} data-taxi={!ready ? "loading" : view.over || (view.tick ? "drive" : "wait")} data-show={ready} data-view={above ? "above" : "back"} data-tick={view.tick} data-stage={view.stage} data-points={rating} data-pose={`${view.x.toFixed(2)} ${view.z.toFixed(2)} ${view.h.toFixed(3)} ${view.v.toFixed(2)}`} className={clsx("absolute inset-0 size-full", ready === "soft" && "hidden")} />
        <canvas ref={plain} role="img" aria-label={t(`${name} sebagai taxi di jalan kota`, `${name} as a taxi in the streets of the town`)} data-soft className={clsx("absolute inset-0 size-full", ready !== "soft" && "hidden")} />
        {!ready && <p role="status" className="wide absolute inset-0 z-20 grid place-items-center bg-hud/85 text-lg text-on-hud">{t("Membangun kota...", "Building the town...")}</p>}
        <div className="on-hud pointer-events-none absolute inset-x-2 top-2 z-10 text-on-hud"><div data-top className="flex items-start gap-2">
          <p className={clsx("flex min-w-0 grow items-center gap-2 rounded-md border-2 border-surface px-2 py-1.5", here ? "bg-light-go text-hud" : "bg-hud/90")}><Avatar look={rider.look} crop="face" className="size-9 shrink-0 rounded-pill border-2 border-surface bg-sky short:size-7" /><span role="status" data-goal className="wide min-w-0 leading-5 short:text-sm">{order}</span></p>
          <p className="shrink-0 rounded-md border-2 border-surface bg-hud/90 px-2 py-1 leading-none"><span className="sr-only">Rating </span><span className={clsx("wide flex items-center gap-1 text-base leading-5 tabular-nums", rating >= TAXI.good ? "text-light-go" : rating >= 35 ? "text-coins" : "text-light-early")}><Star aria-hidden className="size-4 fill-current" />{dot(rating, lang)}</span></p></div>
          {/* The map hangs under the row above, however high that is, so the two never touch. */}
          <div className="mt-2 flex items-start gap-2">
          {!!talk && <p data-talk className="min-w-0 rounded-md border-2 border-surface bg-surface px-3 py-1.5 text-sm font-semibold text-ink shadow-pop sm:max-w-72">“{t(...rider.says)}”</p>}
          {ready && !view.tick && <p className="min-w-0 rounded-md border-2 border-surface bg-hud/90 px-3 py-2 text-sm font-semibold text-on-hud sm:max-w-80">{t("Ikuti panah biru, di jalur kiri. Berhenti di kotak hijau.", "Follow the blue arrows and keep left. Stop in the green box.")}<span className="mt-1 block text-on-hud-muted short:hidden">{o.mood === "calm" ? t("Penumpang ini minta santai: jangan lebih dari 40 km/jam.", "This passenger likes it easy: never over 40 km/h.") : t("Waktunya mulai saat kamu menekan tombol.", "The clock starts when you press a button.")}</span></p>}
          {!!ready && <div data-map className="relative ml-auto size-28 shrink-0 overflow-hidden rounded-lg border-3 border-surface shadow-pop sm:size-36 short:size-22"><Plan way={way} pins={[{ at: view.stage ? o.to : o.from, color }]} ride={view} zoom={62} className="size-full" /><p className="absolute inset-x-0 bottom-0 bg-hud/85 text-center text-xs leading-4.5 font-bold text-on-hud tabular-nums">{km}</p></div>}
          </div></div>
        <div className="on-hud pointer-events-none absolute bottom-2 left-2 z-10 flex max-w-[calc(100%-4rem)] flex-wrap gap-1.5 text-on-hud"><p className={clsx("rounded-md border-2 border-surface px-2.5 py-1 leading-none", over40 ? "bg-danger" : "bg-hud/90")}><span className="wide text-xl tabular-nums">{kmh}</span> <span className="text-xs font-semibold">km/{t("jam", "h")}</span></p><p className="rounded-md border-2 border-surface bg-hud/90 px-2.5 py-1 leading-none"><span className={clsx("wide text-xl tabular-nums", secs > o.par && "text-light-early")}>{secs}</span> <span className="text-xs font-semibold text-on-hud-muted">/ {o.par} {t("dtk", "s")}</span></p></div>
        {!!ready && <button type="button" onClick={flip} aria-label={above ? t("Lihat dari belakang mobil", "Look from behind the car") : t("Lihat dari atas", "Look from above")} title={t("Ganti kamera (V)", "Change the camera (V)")} className="gloss-cta absolute right-2 bottom-2 z-10 grid size-11 place-items-center rounded-pill text-on-cta hover:brightness-108"><Eye aria-hidden className="size-6" strokeWidth={2.5} /></button>}
        {note && !view.over && <p key={note.n} role="status" data-fault className="anim-pop wide pointer-events-none absolute bottom-16 left-1/2 z-20 w-max max-w-[92%] -translate-x-1/2 rounded-pill border-2 border-surface bg-danger px-4 py-1 text-center text-on-danger shadow-pop">{t(...note.text)} −{dot(note.cost, lang)}</p>}
        {view.over && <p className="anim-pop wide outlined pointer-events-none absolute inset-x-2 top-1/3 z-20 text-center text-[2.4rem]! leading-10!">{view.over === "done" ? t("Sampai!", "We are there!") : t("Penumpang turun", "The passenger got out")}</p>}
      </div>
      <div className="flex gap-2 *:flex-1 short:col-start-1 short:row-start-1 short:flex-col">{pedal(LEFT, "left", t("Belok kiri", "Steer left"), "gloss-blue text-on-hud", <ArrowLeft className="size-9" strokeWidth={3.5} />)}{pedal(RIGHT, "right", t("Belok kanan", "Steer right"), "gloss-blue text-on-hud", <ArrowRight className="size-9" strokeWidth={3.5} />)}</div>
      <div className="flex gap-2 *:flex-1 short:col-start-3 short:row-start-1 short:flex-col">{pedal(BRAKE, "brake", back ? t("Mundur", "Reverse") : t("Rem", "Brake"), back ? "bg-coins text-hud" : "bg-danger text-on-danger", back ? t("Mundur", "Reverse") : t("Rem", "Brake"))}{pedal(GAS, "gas", t("Gas", "Gas"), "bg-light-go text-hud", t("Gas", "Gas"))}</div>
      <p className="col-span-2 text-right text-sm text-muted max-md:hidden short:hidden">{t("Papan ketik: tombol panah atau WASD, dan V untuk kamera.", "Keyboard: arrow keys or WASD, and V for the camera.")}</p>
    </div>
  );
}

/** What the rating is made of. */
function Bill({ faults, late, rating }: { faults: { id: FaultId }[]; late: number; rating: number }) {
  const { t, lang } = useLang(), rows = (Object.keys(costs) as FaultId[]).flatMap((id) => { const n = faults.filter((f) => f.id === id).length; return n ? [[`${t(...says[id])}${n > 1 ? ` × ${n}` : ""}`, `−${dot(n * costs[id], lang)}`] as const] : []; }); if (late) rows.push([t("Terlambat", "Late"), `−${dot(late, lang)}`]);
  return <dl className="mt-3 divide-y divide-line">{[...(rows.length ? rows : [[t("Tanpa kesalahan", "Not one mistake"), "0"] as const]), ["Rating", dot(rating, lang)] as const].map(([k, v], i, l) => <div key={k} className={clsx("flex justify-between gap-3 py-1.5", i === l.length - 1 && "font-bold")}><dt className={i === l.length - 1 ? "" : "text-muted"}>{k}</dt><dd className={clsx("font-semibold tabular-nums", v.startsWith("−") && "text-danger")}>{v}</dd></div>)}</dl>;
}
const thanks = (rating: number): Text => (rating >= 50 ? ["Bintang lima! Besok aku pesan lagi.", "Five stars! I will order again tomorrow."] : rating >= 45 ? ["Enak perjalanannya. Terima kasih!", "That was a nice ride. Thank you!"] : rating >= 35 ? ["Lumayan. Yang penting sampai.", "Not bad. We got here, that is what counts."] : ["Aku jalan kaki dulu sebentar, ya. Pusing.", "I will walk for a bit. My head is spinning."]);

/** S138 to S140. The online taxi, from the office to the receipt. */
export function TaxiWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), [pick, setPick] = useState(() => (state.cars.find((c) => c.place) ?? state.cars[0]).id), car = state.cars.find((c) => c.id === pick) ?? state.cars[0];
  const [on, setOn] = useState<{ o: Order; i: number; key: number; from: { seed: number; n: number; at: number } } | null>(null), [out, setOut] = useState<Outcome | null>(null), [lost, setLost] = useState<{ r: Ride; o: Order } | null>(null), title = useShopName("taxi"), close = (o: boolean) => { if (!o) onClose(); }, office = () => { setOn(null); setOut(null); setLost(null); }, back = (o: boolean) => { if (!o) office(); };
  if (state.tutorial < TUTORIAL_DONE || state.level < TAXI.level) return <GameWindow open onOpenChange={close} size="sm" title={title}><p className="flex items-center justify-center gap-1.5 py-8 text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${TAXI.level}`, `Opens at level ${TAXI.level}`)}</p></GameWindow>;
  const go = (i: number) => { const { seed, n, at } = state.taxi; setOut(null); setLost(null); setOn((was) => ({ o: ordersOf(state.taxi, orderCount[3])[i], i, key: (was?.key ?? 0) + 1, from: { seed, n, at } })); }, face = (o: Order, text: Text) => <div className="mt-3 flex items-center gap-3 rounded-md bg-accent-soft p-2"><Avatar look={riders[o.rider].look} crop="face" className="size-11 shrink-0 rounded-pill bg-sky" /><p className="text-sm"><b>{riders[o.rider].name}</b><br />“{t(...text)}”</p></div>;
  if (out?.taxi) {
    const d = out.taxi, row = (k: string, coins: number, credits = 0) => <div className="flex items-center justify-between gap-3 py-1"><dt>{k}</dt><dd className="flex gap-2"><Price amount={coins} currency="coins" />{!!credits && <Price amount={credits} currency="credits" />}</dd></div>;
    return (
      <GameWindow open onOpenChange={back} size="sm" title={t("Struk perjalanan", "Ride receipt")} footer={<><Button variant="secondary" onClick={onClose}>{t("Pulang", "Go home")}</Button><Button loading={!!pending} onClick={office}>{t("Order berikutnya", "Next order")}</Button></>}>
        <div data-testid="taxi-result" data-points={d.rating} className="rounded-md bg-accent-soft p-3 text-center"><Five of={d.rating} big /><p className="wide mt-1 text-[2.6rem]! leading-11! tabular-nums">{dot(d.rating, lang)}</p><p className="text-sm font-semibold">{t(...places[d.order.from].name)} → {t(...places[d.order.to].name)}</p></div>
        {d.rank !== undefined && <div data-rank={d.rank} className="anim-pop mt-3 rounded-md border-2 border-coins bg-warning-soft p-3 text-center"><b className="wide text-lg">{t(`Naik pangkat: ${ranks[d.rank].name[0]}!`, `New rank: ${ranks[d.rank].name[1]}!`)}</b><p className="text-sm">{t(`Tarifmu sekarang +${Math.round((ranks[d.rank].pay - 1) * 100)}%.`, `Your fares are now +${Math.round((ranks[d.rank].pay - 1) * 100)}%.`)}</p></div>}
        <dl className="mt-3 rounded-md bg-success-soft p-3">{row(d.surge > 1 ? t(`Tarif, naik ${Math.round((d.surge - 1) * 100)}%`, `Fare, up ${Math.round((d.surge - 1) * 100)}%`) : t("Tarif", "Fare"), d.fare)}{!!d.tip && row(t("Tip", "Tip"), d.tip)}{d.goal && row(t(`Bonus ${d.goal.rides} penumpang`, `Bonus for ${d.goal.rides} passengers`), d.goal.coins, d.goal.credits)}{d.rank !== undefined && row(t("Hadiah pangkat", "Prize for the rank"), ranks[d.rank].coins, ranks[d.rank].credits)}<div className="mt-1 flex items-center justify-between border-t-2 border-surface pt-1.5 font-bold"><dt>{t("Total", "Total")}</dt><dd className="flex items-center gap-2"><span className="tabular-nums">{out.reward?.xp} XP</span><Price amount={out.reward?.coins ?? 0} currency="coins" /></dd></div></dl>
        {face(d.order, thanks(d.rating))}<Bill faults={d.faults} late={d.late} rating={d.rating} />
      </GameWindow>);
  }
  if (lost) return (
    <GameWindow open onOpenChange={back} size="sm" title={t("Perjalanan batal", "Ride cancelled")} footer={<Button onClick={office}>{t("Kembali ke kantor", "Back to the office")}</Button>}>
      <div data-testid="taxi-lost" className="rounded-md bg-warning-soft p-3 text-center"><p className="wide text-xl">{lost.r.over === "time" ? t("Kelamaan di jalan", "Too long on the road") : t("Penumpangnya turun duluan", "The passenger got out early")}</p><p className="mt-1 text-sm">{t("Tidak dibayar, tetapi rating dan mobilmu aman. Pelan-pelan saja, terutama di tikungan.", "No pay, but your rating and your car are safe. Take it easy, above all in the bends.")}</p></div>
      {face(lost.o, ["Aku pesan yang lain saja, ya.", "I think I will order another one."])}<Bill faults={lost.r.faults} late={lateOf(lost.o, lost.r.tick)} rating={ratingOf(lost.o, lost.r)} />
    </GameWindow>);
  if (!on) return <GameWindow open onOpenChange={close} size="lg" title={title} tools={<ShopTools id="taxi" />}><Office car={car.id} onCar={setPick} onGo={go} /></GameWindow>;
  const finish = async (moves: number[]) => { const r = await act("finishTaxi", { n: on.from.n, pick: on.i, moves }, "finish-taxi"); if (r?.taxi) { setOut(r); play(r.taxi.rank !== undefined || r.taxi.goal ? "prize" : r.taxi.rating >= TAXI.good ? "win" : "shift"); } else office(); };
  return <GameWindow open onOpenChange={back} size="xl" title={t(`${riders[on.o.rider].name} ke ${places[on.o.to].name[0]}`, `${riders[on.o.rider].name}, to: ${places[on.o.to].name[1]}`)}><Drive key={on.key} o={on.o} car={car} from={on.from} onDone={finish} onFail={(r) => setLost({ r, o: on.o })} /></GameWindow>;
}
