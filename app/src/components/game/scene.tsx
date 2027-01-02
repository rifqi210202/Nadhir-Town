"use client";
import clsx from "clsx";
import { ArrowDown, Brush, Search, Camera, Check, Droplets, House, Lock, MessageCircle, Star, Minus, Plus, Sparkles, SprayCan, Wrench, CircleDot } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { BayMarker, type BayState } from "@/components/ui/bay-marker";
import { CarSprite } from "@/components/ui/car-sprite";
import { CoinIcon, FuelIcon, MapIcon, ParcelIcon, RentIcon, SpongeIcon, DentIcon, WrenchIcon } from "@/components/ui/game-icons";
import { Glow } from "@/components/ui/car-stage";
import { presets } from "@/components/ui/color-picker";
import { pagesReady } from "@/game/album";
import { specialOf } from "@/game/bays";
import * as cat from "@/game/catalog";
import { carStop, footprint, isBay, lotSize, quickBonus, runStatus, sideways, type Place, type State } from "@/game/engine";
import { markAt, type Chore, type ChoreId } from "@/game/hood";
import { useLang } from "@/game/i18n";
import { worker } from "@/game/people";
import { formatAmount } from "@/components/ui/format";
import { depthSort, iso, points, SPRITE, TILE } from "@/game/iso";
import { climateNow, type ClimateId } from "@/game/climate";
import { useDayPart } from "@/game/daytime";
import { seasonOn } from "@/game/season";
import type { Stuck } from "@/game/stickers";
import { useStopText } from "./car-care";
import { lookOf, veiled } from "./climate-looks";
import { Weather } from "./weather";
import { Fireworks } from "./festive";
import { dirtLevel } from "@/game/wash";
import { earnerIn, full, tillSum } from "@/game/till";
import { TillButton } from "./till-window";
import { BayPad, ItemArt, Mess, Room, WALL_PX } from "./art";
import { useEnergy } from "./energy";
import { f1Model } from "@/game/f1";
import { stockModel } from "@/game/nascar";

/** Which render shows a car that faces along +x (0), +y (90), -x (180) or -y (270). */
export const facing = { 0: { view: "front", flip: false }, 90: { view: "front", flip: true }, 180: { view: "rear", flip: true }, 270: { view: "rear", flip: false } } as const;
export const GroundCar = ({ model, paint, rim, fit, turn, dirt }: { dirt?: number; model: string; paint: string; rim?: string; fit?: cat.Fit; turn: Place["turn"] }) => (
  <div className="absolute" style={{ width: SPRITE.w, left: -SPRITE.w / 2, top: -SPRITE.w * SPRITE.ground }}><CarSprite model={model} paint={paint} rim={rim} fit={fit} dirt={dirt} {...facing[turn]} /></div>
);
/** The customer whose car is in the bay. Always the same one for the same job. */
export function customer(run: string) {
  let h = 7; for (const c of run) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { model: cat.cars[h % cat.cars.length].id, paint: presets[(h >>> 5) % presets.length][2] };
}

export function RoundTool({ label, onPress, dot, children }: { label: string; onPress: () => void; /** Something waits behind it. Say so in the label too. */ dot?: boolean; children: ReactNode }) {
  return <button type="button" data-tool aria-label={label} title={label} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onPress(); }}
    className="gloss-blue on-hud relative grid size-12 max-md:size-11 short:size-10 short:[&>svg]:scale-88 place-items-center rounded-pill border-2 border-surface text-on-hud shadow-pop hover:brightness-110">{children}{dot && <span aria-hidden className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</button>;
}

export type EditProps = { selected: string | null; bad: Set<string>; onSelect: (id: string | null) => void; onMove: (id: string, p: Place) => void; onTurn: (id: string) => void };
/** Somebody else's garage: the owner and you on the driveway, and the chores on the things they are about. */
export type VisitProps = { /** Stickers on their garage door. */ door?: Stuck[]; guest: cat.Look; chores: (Chore & { done: boolean })[]; /** People you can walk up to, on their feet in the room. */ people?: { id: string; look: cat.Look; at: { x: number; y: number }; label: string; /** A rare guest, with a star. */ rare?: string; /** A talk is waiting. */ open: boolean; done: boolean }[]; onPerson?: (id: string) => void; /** The chore you did last. You stand next to it. */ last?: string; tip: number; onChore: (id: string) => void; /** Things to search, by id. A sign with a magnifying glass hangs over each. */ dig?: { on: string[]; label: string; off?: boolean; /** The one you searched last. You stand next to it. */ last?: string; onDig: (id: string) => void } };
const choreIcons: Record<ChoreId, typeof Brush> = { wash: Sparkles, water: Droplets, air: CircleDot, sort: Wrench, mop: SprayCan, sweep: Brush };
type Props = { /** Shows another season than the one of now. */ climate?: ClimateId; visit?: VisitProps; state: State; now: number; onBay: (id: string) => void; onCar: (id: string) => void; onTrip?: (car: string) => void; onAvatar?: () => void; onPhoto?: () => void; onLand?: () => void; /** Opens the stickers on the garage door. */ onDoor?: () => void; /** Takes the coins out of the things that earn them. */ onTill?: () => void; /** More round buttons, under the camera. */ tools?: ReactNode; /** The round buttons are grouped, so the corners are empty. */ roomy?: boolean; edit?: EditProps; point?: "bay" | "car" | null; children?: ReactNode };
type Thing = { id: string; name: string; place: Place; x: number; y: number; w: number; d: number; car?: { dirt?: number; model: string; paint: string; rim?: string; fit?: cat.Fit }; away?: boolean; item?: string };

export function Scene({ state, now, onBay, onCar, onTrip, onAvatar, onPhoto, onLand, onTill, onDoor, tools, roomy, edit, point, visit, climate: other }: Props) {
  const sky = useDayPart(now), { lang, t } = useLang(), energy = useEnergy(), say = useStopText(), n = lotSize(state), plot = visit ? undefined : cat.lots[state.lot + 1], view = edit || !plot ? n : plot.size, frame = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 }), [zoom, setZoom] = useState(1), [pan, setPan] = useState({ x: 0, y: 0 });
  useEffect(() => { const o = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height })); o.observe(frame.current!); return () => o.disconnect(); }, []);
  // Room for the counters on top and the menu below.
  const side = box.h < 480 && box.w > box.h, pad = side ? { top: visit || edit ? 48 : 36, bottom: visit ? 64 : 52 } : { top: 60, bottom: visit ? (visit.dig ? 320 : 230) : 100 }, high = view * TILE + WALL_PX + 40, fit = Math.min(1.7, (box.w - 16) / (view * 2 * TILE + 24), (box.h - pad.top - pad.bottom) / high), s = Math.max(0.1, fit * zoom), closest = Math.max(3.5, 1.7 / fit);
  const limit = (p: { x: number; y: number }, k = s) => { const mx = (view * TILE * k), my = (high * k) / 2; return { x: Math.max(-mx, Math.min(mx, p.x)), y: Math.max(-my, Math.min(my, p.y)) }; };
  const scaleBy = (f: number) => { const next = Math.max(1, Math.min(closest, zoom * f)); setPan((p) => (next === 1 ? { x: 0, y: 0 } : limit({ x: (p.x * next) / zoom, y: (p.y * next) / zoom }, fit * next))); setZoom(next); };
  const origin = { x: box.w / 2 + (side && visit ? 160 : 0) + pan.x, y: pad.top + (box.h - pad.top - pad.bottom - high * s) / 2 + (WALL_PX + 10) * s + pan.y };

  // Editing on a phone starts closer, so one tile is big enough for a finger. A big garage on a small screen opens on the things in it.
  // Turning the phone starts the view afresh, because the old one was meant for the other shape.
  const seen = useRef<boolean>(undefined), wide = box.w > box.h;
  useEffect(() => { if (box.w > 0 && seen.current !== wide) { const turned = seen.current !== undefined; seen.current = wide; const want = edit ? 0.8 : 0.34; if (turned) { setZoom(1); setPan({ x: 0, y: 0 }); } if (fit >= want) return;
    setZoom(want / fit); if (edit || !things.length) return;
    const mid = things.map((x) => iso(x.x + x.w / 2, x.y + x.d / 2)), avg = (k: "x" | "y") => mid.reduce((a, m) => a + m[k], 0) / mid.length;
    setPan(limit({ x: -avg("x") * want, y: (high / 2 - WALL_PX - 10 - avg("y")) * want }, want));
  } }, [box.w, edit, fit]); // eslint-disable-line react-hooks/exhaustive-deps
  /** Brings something into view when the keyboard reaches it off screen. */
  const reveal = (m: { x: number; y: number }) => { const x = origin.x + m.x * s, y = origin.y + m.y * s; if (x < 40 || x > box.w - 40 || y < pad.top + 30 || y > box.h - pad.bottom - 60) setPan((p) => limit({ x: p.x + box.w / 2 - x, y: p.y + box.h / 2 - y })); };

  // Drag to look around, pinch or scroll to zoom. A drag never counts as a click.
  const fingers = useRef(new Map<number, { x: number; y: number }>()), dragged = useRef(false);
  const down = (e: PointerEvent) => { if (fingers.current.size === 0) dragged.current = false; fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
  const move = (e: PointerEvent) => {
    const from = fingers.current.get(e.pointerId); if (!from) return;
    const to = { x: e.clientX, y: e.clientY }, others = [...fingers.current].filter(([id]) => id !== e.pointerId);
    if (!dragged.current && Math.hypot(to.x - from.x, to.y - from.y) < 6) return;
    if (!dragged.current) { dragged.current = true; frame.current!.setPointerCapture(e.pointerId); }
    if (others.length) { const o = others[0][1], a = Math.hypot(from.x - o.x, from.y - o.y), b = Math.hypot(to.x - o.x, to.y - o.y); if (a > 0) scaleBy(b / a); }
    else setPan((p) => limit({ x: p.x + to.x - from.x, y: p.y + to.y - from.y }));
    fingers.current.set(e.pointerId, to);
  };
  const up = (e: PointerEvent) => { fingers.current.delete(e.pointerId); };

  const count = new Map<string, number>();
  const things: Thing[] = [
    ...state.cars.flatMap((c) => (c.place ? [{ id: c.id, name: cat.carModel(c.model).name, place: c.place, x: c.place.x, y: c.place.y, ...footprint(cat.CAR_SIZE, c.place), car: { model: c.model, paint: c.paint, rim: c.rim, fit: c.fit, dirt: dirtLevel(c) }, away: !edit && state.trips.some((x) => x.car === c.id && now < x.endsAt) }] : [])),
    ...state.nascar.cars.flatMap((c) => (c.place ? [{ id: c.id, name: `NASCAR ${stockModel(c.model).name}`, place: c.place, x: c.place.x, y: c.place.y, ...footprint(cat.CAR_SIZE, c.place), car: { model: c.model, paint: stockModel(c.model).livery.base } }] : [])),
    ...state.f1.cars.flatMap((c) => (c.place ? [{ id: c.id, name: `F1 ${f1Model(c.model).name}`, place: c.place, x: c.place.x, y: c.place.y, ...footprint(cat.CAR_SIZE, c.place), car: { model: c.model, paint: f1Model(c.model).livery.colors[0] } }] : [])),
    ...state.items.flatMap((i) => {
      const m = cat.item(i.item), k = (count.get(i.item) ?? 0) + 1; count.set(i.item, k);
      return i.place ? [{ id: i.id, name: `${t(...m.name)} ${k}`, place: i.place, x: i.place.x, y: i.place.y, ...footprint(m, i.place), item: i.item }] : [];
    }),
  ];
  const shape = things.map((x) => `${x.id}:${x.x},${x.y},${x.w},${x.d}`).join("|");
  const order = useMemo(() => new Map(depthSort(things.map((x) => ({ id: x.id, x: x.x, y: x.y, w: x.w, d: x.d }))).map((x, i) => [x.id, i + 1])), [shape]); // eslint-disable-line react-hooks/exhaustive-deps

  const grab = useRef<{ id: string; at: { x: number; y: number }; place: Place } | null>(null);
  const clampPlace = (x: Thing, p: Place): Place => ({ ...p, x: Math.max(0, Math.min(n - x.w, p.x)), y: Math.max(0, Math.min(n - x.d, p.y)) });
  const drag = (x: Thing) => edit && {
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => { e.stopPropagation(); dragged.current = false; e.currentTarget.setPointerCapture(e.pointerId); edit.onSelect(x.id); grab.current = { id: x.id, at: { x: e.clientX, y: e.clientY }, place: x.place }; },
    onPointerMove: (e: PointerEvent) => {
      const g = grab.current; if (g?.id !== x.id) return;
      const dx = (e.clientX - g.at.x) / s / TILE, dy = (e.clientY - g.at.y) / s / (TILE / 2), p = clampPlace(x, { ...g.place, x: g.place.x + Math.round((dx + dy) / 2), y: g.place.y + Math.round((dy - dx) / 2) });
      if (p.x !== x.place.x || p.y !== x.place.y) edit.onMove(x.id, p);
    },
    onPointerUp: () => { grab.current = null; }, onPointerCancel: () => { grab.current = null; },
    onKeyDown: (e: KeyboardEvent) => {
      const step = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
      if (step) { e.preventDefault(); edit.onSelect(x.id); edit.onMove(x.id, clampPlace(x, { ...x.place, x: x.place.x + step[0], y: x.place.y + step[1] })); }
      if (e.key === "r" || e.key === "R") { edit.onSelect(x.id); edit.onTurn(x.id); }
    },
  };

  // Where each chore is, and what still looks neglected because of it.
  const jobs = visit?.chores.map((c) => { const on = things.find((x) => x.id === c.thing), mark = markAt(state, c), at = c.spot ? iso(c.spot.x + 0.5, c.spot.y + 0.5) : mark; return { ...c, at, mark, front: on ? iso(on.x + on.w * 0.4, on.y + on.d + 0.5) : iso(c.spot!.x + 0.1, c.spot!.y + 1) }; }) ?? [];
  const dull = (id: string) => (jobs.some((j) => j.thing === id && !j.done && (j.id === "wash" || j.id === "water")) ? "sepia-[.45] saturate-[.45] brightness-[.8]" : ""), beside = jobs.find((j) => j.done && j.id === visit?.last) ?? (() => { const h = things.find((x) => x.id === visit?.dig?.last); return h && { front: iso(h.x + h.w * 0.5, h.y + h.d + 0.7) }; })();
  const bays = state.items.filter((i) => isBay(i) && i.place);
  const bayState = (id: string): BayState => {
    const run = state.runs.find((r) => r.bay === id); if (!run) return { status: "idle" };
    const status = runStatus(run, now), job = t(...cat.job(run.job).name), quick = quickBonus(run, now);
    return status === "working" ? { status, job, secondsLeft: (run.endsAt - now) / 1000, duration: (run.endsAt - run.startedAt) / 1000 } : status === "ready" && quick ? { status, job, quick: { coins: quick.coins, share: (quick.until - now) / (quick.until - run.endsAt) } } : { status, job };
  };
  const season = seasonOn(now)?.season.id, climate = other ?? climateNow(now).climate.id, room = { n, next: plot?.size, grid: !!edit, name: state.names.garage ?? state.name, floor: state.room.floor, wall: state.room.wall, season, climate, sky, door: visit ? visit.door : state.stickers.door };
  // Cars that can not go out: at the pump, in the workshop, or waiting for either.
  const own = (id: string) => state.cars.find((c) => c.id === id), stops = new Map(edit || visit ? [] : state.cars.map((c) => [c.id, carStop(state, c, now)] as const)), ill = (id: string) => { const x = stops.get(id); return x === "care" || x === "fuel" || x === "hit" ? x : null; };
  const Pointer = () => <ArrowDown aria-hidden className="anim-bob mx-auto mb-1 size-12 text-danger drop-shadow-[0_0_2px_white]" strokeWidth={4} />;
  const ripe = onTill && !edit && !visit ? full(state, now) : [];
  const firstCar = state.cars.find((c) => c.place)?.id;

  return (
    <div ref={frame} className="absolute inset-0 touch-none overflow-clip bg-scene-ground select-none" style={{ backgroundColor: veiled(lookOf(climate).ground, sky) }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={(e) => scaleBy(e.deltaY < 0 ? 1.12 : 1 / 1.12)}
      onClickCapture={(e) => { if (dragged.current) { e.stopPropagation(); e.preventDefault(); dragged.current = false; } }}
      onClick={() => edit?.onSelect(null)}>
      {/* The street lies under the weather and the garage on top of it, so it stays dry inside. */}
      {box.w > 0 && <div className="absolute origin-top-left" style={{ transform: `translate(${origin.x}px, ${origin.y}px) scale(${s})` }}><svg aria-hidden className="pointer-events-none absolute size-px overflow-visible"><Room {...room} part="street" /></svg></div>}
      {!edit && <Weather climate={climate} sky={sky} />}
      {box.w > 0 && (
        <div className="absolute origin-top-left" style={{ transform: `translate(${origin.x}px, ${origin.y}px) scale(${s})` }}>
          <svg aria-hidden className="pointer-events-none absolute size-px overflow-visible">
            <Room {...room} part="garage" />
            {things.filter((x) => x.item && cat.item(x.item).kind === "bay").map((x) => { const p = iso(x.x, x.y); return <g key={x.id} transform={`translate(${p.x} ${p.y})`}><BayPad item={x.item!} w={x.w} d={x.d} /></g>; })}
            {jobs.filter((j) => j.spot && !j.done).map((j) => <g key={j.id} transform={`translate(${j.at.x} ${j.at.y})`}><Mess kind={j.id === "mop" ? "oil" : "leaves"} /></g>)}
            {edit && things.filter((x) => edit.bad.has(x.id) || edit.selected === x.id).map((x) => (
              <polygon key={x.id} points={points([x.x, x.y], [x.x + x.w, x.y], [x.x + x.w, x.y + x.d], [x.x, x.y + x.d])} className={edit.bad.has(x.id) ? "fill-tile-invalid" : "fill-tile-valid"} fillOpacity={0.55} />
            ))}
          </svg>
          {season === "newyear" && !edit && <Fireworks n={n} />}
          {onDoor && !edit && !visit && (() => { const left = -TILE * (n / 2 + 2), top = TILE * (n / 4 - 1) - 2.3 * 39, W = 4 * TILE, H = 2 * TILE + 2.3 * 39, high = 2.3 * 39; return (
            <button type="button" aria-label={t("Pintu garasi, tempel stiker", "Garage door, put stickers on it")} title={t("Tempel stiker", "Stickers")} onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal({ x: left + W / 2, y: top + H / 2 })} onClick={(e) => { e.stopPropagation(); onDoor(); }}
              className="absolute outline-none hover:bg-white/20 focus-visible:bg-accent/40" style={{ left, top, width: W, height: H, clipPath: `polygon(0 ${2 * TILE}px, ${W}px 0, ${W}px ${high}px, 0 ${H}px)` }} />); })()}
          {things.map((x) => {
            const at = iso(x.x, x.y), mid = iso(x.x + x.w / 2, x.y + x.d / 2), bay = !!x.item && cat.item(x.item).kind === "bay", run = bay && state.runs.find((r) => r.bay === x.id), guest = run && customer(run.id);
            const tall = x.car ? 58 : bay ? 14 : 44, corners = [iso(x.x, x.y), iso(x.x + x.w, x.y), iso(x.x + x.w, x.y + x.d), iso(x.x, x.y + x.d)];
            const left = corners[3].x, topY = at.y - tall, W = corners[1].x - left, H = corners[2].y - topY;
            const clip = [corners[3], corners[0], corners[1]].map((c) => `${c.x - left}px ${c.y - tall - topY}px`).concat([corners[1], corners[2], corners[3]].map((c) => `${c.x - left}px ${c.y - topY}px`)).join(",");
            const clickable = edit || (x.car && !x.away);   // the marker opens a car that is away
            return (
              <div key={x.id} className="group absolute top-0 left-0" style={{ zIndex: order.get(x.id) }}>
                {clickable && <svg aria-hidden className="pointer-events-none absolute size-px overflow-visible">
                  <polygon points={points([x.x, x.y], [x.x + x.w, x.y], [x.x + x.w, x.y + x.d], [x.x, x.y + x.d])} strokeWidth={3} className="fill-none stroke-accent opacity-0 group-has-focus-visible:opacity-100" />
                </svg>}
                {x.item && <svg aria-hidden className={clsx("pointer-events-none absolute size-px overflow-visible transition duration-500", dull(x.id))} style={{ left: at.x, top: at.y }}><ItemArt item={x.item} turn={x.place.turn} /></svg>}
                {x.away && <svg aria-hidden className="pointer-events-none absolute size-px overflow-visible"><polygon points={points([x.x + 0.1, x.y + 0.1], [x.x + x.w - 0.1, x.y + 0.1], [x.x + x.w - 0.1, x.y + x.d - 0.1], [x.x + 0.1, x.y + x.d - 0.1])} strokeWidth={3} strokeDasharray="10 7" className="fill-accent/10 stroke-accent" /></svg>}
                {((x.car && !x.away) || guest) && <div className={clsx("pointer-events-none absolute transition duration-500", dull(x.id))} style={{ left: mid.x, top: mid.y }}>{x.car && !edit && <div className="opacity-0 transition-opacity group-hover:opacity-100 group-has-focus-visible:opacity-100"><div className="absolute" style={{ width: SPRITE.w, height: SPRITE.w * 0.875, left: -SPRITE.w / 2, top: -SPRITE.w * SPRITE.ground }}><Glow className="bg-cta" /></div></div>}<GroundCar {...(x.car ?? (guest as { model: string; paint: string }))} turn={bay && sideways(x.place) ? 90 : bay ? 0 : x.place.turn} /></div>}
                {run && run.crew && !edit && runStatus(run, now) === "working" && (() => { const at = iso(x.x + 0.5, x.y + x.d - 0.2); return <div aria-hidden className="pointer-events-none absolute w-14" style={{ left: at.x - 28, top: at.y - 78 }}><Avatar look={worker(run.crew!).look} className="anim-work block w-full" /></div>; })()}
                {clickable && (
                  <button type="button" aria-label={ill(x.id) ? `${x.name}, ${say(ill(x.id)!, own(x.id)).toLowerCase()}` : edit ? t(`${x.name}, kolom ${x.x + 1} baris ${x.y + 1}`, `${x.name}, column ${x.x + 1} row ${x.y + 1}`) : x.name} aria-pressed={edit ? edit.selected === x.id : undefined} aria-description={!edit && x.car?.dirt ? t("Kotor, bisa dicuci", "Dirty, can be washed") : undefined}
                    className={clsx("absolute outline-none", edit && "cursor-grab touch-none active:cursor-grabbing")} style={{ left, top: topY, width: W, height: H, clipPath: `polygon(${clip})` }}
                    onFocus={(e) => e.currentTarget.matches(":focus-visible") && !grab.current && reveal(mid)} onClick={(e) => { e.stopPropagation(); if (edit) edit.onSelect(x.id); else onCar(x.id); }} {...drag(x)} />
                )}
                {point === "car" && x.id === firstCar && <div className="pointer-events-none absolute" style={{ left: mid.x, top: mid.y - 88, transform: `translate(-50%,-100%) scale(${1 / s})`, transformOrigin: "bottom center" }}><Pointer /></div>}
              </div>
            );
          })}
          {/* The player, on the driveway in front of everything. */}
          {onAvatar && (() => { const at = iso(n / 2 - 1, n + 1.1); return (
            <button type="button" aria-label={t(`${state.name}, ubah avatar`, `${state.name}, change avatar`)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal({ x: at.x, y: at.y - 40 })} onClick={(e) => { e.stopPropagation(); onAvatar(); }}
              className="absolute w-16 rounded-md transition-transform duration-150 hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-accent" style={{ left: at.x - 32, top: at.y - 90, zIndex: 900 }}><Avatar look={state.avatar} className="block w-full" /></button>); })()}
          {visit && [{ look: state.avatar, at: iso(n / 2 + 0.6, n + 1.1), busy: false }, { look: visit.guest, at: beside?.front ?? iso(n / 2 - 1.6, n + 1.1), busy: !!beside }].map((p, i) => <div key={i} aria-hidden className="pointer-events-none absolute w-16 transition-all duration-500" style={{ left: p.at.x - 32, top: p.at.y - 90, zIndex: 900 }}><Avatar look={p.look} className={clsx("block w-full", p.busy && "anim-work")} /></div>)}
          {jobs.map((j) => { const Icon = j.done ? Check : choreIcons[j.id]; return (
            <div key={j.id} className="absolute" style={{ left: j.mark.x, top: j.mark.y, zIndex: 1000, transform: `translate(-50%,-100%) scale(${1 / s})`, transformOrigin: "bottom center" }}>
              {j.done ? <span aria-hidden className="anim-pop grid size-12 place-items-center rounded-pill border-3 border-surface bg-success text-on-hud shadow-pop"><Icon className="size-7" strokeWidth={3.5} /></span>
                : <button type="button" aria-label={t(`${j.name[0]}, dapat ${visit!.tip} koin`, `${j.name[1]}, pays ${visit!.tip} coins`)} title={t(...j.name)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal(j.at)} onClick={(e) => { e.stopPropagation(); visit!.onChore(j.id); }} className="gloss-cta anim-bob grid size-12 place-items-center rounded-pill border-3 border-surface text-on-cta shadow-pop hover:brightness-105"><Icon aria-hidden className="size-7" strokeWidth={2.75} /></button>}</div>); })}
          {visit?.people?.map((p) => { const c = iso(p.at.x, p.at.y); return (
            <div key={p.id} className="absolute w-16" style={{ left: c.x - 32, top: c.y - 90, zIndex: 850 + Math.round(c.y / 8) }}>
              <button type="button" aria-label={p.label} title={p.label} onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal(c)} onClick={(e) => { e.stopPropagation(); visit.onPerson?.(p.id); }} className="relative block w-full rounded-md hover:brightness-110">{p.rare && <span aria-hidden className="secret-aura absolute top-1 -left-4 size-24 rounded-pill" style={{ background: `repeating-conic-gradient(color-mix(in srgb, ${p.rare} 55%, white) 0 12deg, #ffd23f 12deg 24deg)` }} />}<Avatar look={p.look} className="relative block w-full" />
                {(p.open || p.done) && <span aria-hidden className={clsx("absolute -top-5 left-1/2 -ml-4 grid size-8 place-items-center rounded-pill border-3 border-surface shadow-pop", p.done ? "bg-success text-surface" : "gloss-cta anim-bob text-on-cta")}>{p.done ? <Check className="size-4.5" strokeWidth={5} /> : p.rare ? <Star className="size-4.5 fill-current" strokeWidth={3} /> : <MessageCircle className="size-4.5" strokeWidth={3} />}</span>}</button></div>); })}
          {visit?.dig && visit.dig.on.map((id) => { const x = things.find((y) => y.id === id); if (!x) return null; const c = iso(x.x + x.w / 2, x.y + x.d / 2); return (
            <div key={`dig-${id}`} className="absolute" style={{ left: c.x, top: c.y - 44, zIndex: 1000, transform: `translate(-50%,-100%) scale(${1 / s})`, transformOrigin: "bottom center" }}>
              <button type="button" disabled={visit.dig!.off} aria-label={visit.dig!.label} title={visit.dig!.label} onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal(c)} onClick={(e) => { e.stopPropagation(); visit.dig!.onDig(id); }} className="gloss-cta anim-bob grid size-12 place-items-center rounded-pill border-3 border-surface text-on-cta shadow-pop hover:brightness-105 disabled:animate-none disabled:opacity-60 disabled:grayscale"><Search aria-hidden className="size-7" strokeWidth={3} /></button></div>); })}
          {/* The plot next door. The button is the sign on it. */}
          {!edit && plot && onLand && (() => { const mid = side || box.w < 480 ? plot.size - 0.4 : (n + plot.size) / 2 /* on a phone it keeps off the cars */, at = iso(mid, mid), low = state.level < plot.level; return (
            <div className="absolute w-max" style={{ left: at.x, top: at.y, zIndex: 950, transform: `translate(-50%,-100%) scale(${1 / s})`, transformOrigin: "bottom center" }}>
              <button type="button" onClick={(e) => { e.stopPropagation(); onLand(); }} aria-label={low ? t(`Lahan dijual, terbuka di level ${plot.level}`, `Land for sale, opens at level ${plot.level}`) : t(`Lahan dijual, ${formatAmount(plot.price, "id")} koin`, `Land for sale, ${formatAmount(plot.price, "en")} coins`)} className="group/sign flex origin-bottom flex-col items-center rounded-md outline-offset-4 upright:scale-78 short:scale-78">
                <span aria-hidden className="rounded-md border-3 border-[#7a4a28] bg-[#fff3d6] px-3 pt-0.5 pb-1 text-center leading-5 text-ink shadow-pop transition group-hover/sign:-translate-y-0.5 group-hover/sign:brightness-105">
                  <span className="wide block text-base text-danger">{t("DIJUAL", "FOR SALE")}</span>
                  <span className="flex items-center justify-center gap-1 text-sm font-bold">{low ? <><Lock className="size-4" strokeWidth={3} />Level {plot.level}</> : <><CoinIcon className="size-5" />{formatAmount(plot.price, lang)}</>}</span></span>
                <span aria-hidden className="h-4 w-2.5 bg-[#7a4a28]" /></button>
            </div>); })()}
          {!edit && state.trips.map((trip) => {
            const x = things.find((y) => y.id === trip.car); if (!x) return null;
            const c = iso(x.x + x.w / 2, x.y + x.d / 2), out = now < trip.endsAt, job = t(...cat.delivery(trip.delivery).name);
            return (
              <div key={trip.id} className="absolute w-max" style={{ left: c.x, top: c.y - (out ? -10 : 66), zIndex: 1001, transform: `translate(-50%,-100%) scale(${1 / s})`, transformOrigin: "bottom center" }}>
                <BayMarker bay={x.name} icon={trip.rent ? RentIcon : trip.ride || trip.convoy ? MapIcon : ParcelIcon} state={out ? { status: "working", job, secondsLeft: (trip.endsAt - now) / 1000, duration: (trip.endsAt - trip.startedAt) / 1000 } : { status: "ready", job }} onPress={() => onTrip?.(x.id)} />
              </div>
            );
          })}
          {!edit && !visit && things.map((x) => {
            const stop = x.car && stops.get(x.id), c = iso(x.x + x.w / 2, x.y + x.d / 2), shop = own(x.id)?.shop;
            if (!stop && x.car && (x.car.dirt ?? 0) > 1) return <div key={`dirt-${x.id}`} aria-hidden className="pointer-events-none absolute w-max" style={{ left: c.x, top: c.y - 44, zIndex: 999, transform: `translate(-50%,-100%) scale(${1 / s})`, transformOrigin: "bottom center" }}><span className="grid size-8 place-items-center rounded-pill border-2 border-accent bg-surface shadow-pop"><SpongeIcon className="size-6" /></span></div>;
            if (!stop || stop === "trip" || stop === "bet") return null; const Icon = stop === "fuel" || stop === "pump" ? energy(x.car).Icon : stop === "hit" ? DentIcon : WrenchIcon;
            return (
              <div key={`care-${x.id}`} className={clsx("absolute w-max", ill(x.id) && "pointer-events-none")} style={{ left: c.x, top: c.y - 44, zIndex: 999, transform: `translate(-50%,-100%) scale(${1 / s})`, transformOrigin: "bottom center" }}>
                {ill(x.id) ? <span aria-hidden className="grid size-10 place-items-center rounded-pill border-3 border-danger bg-surface shadow-pop"><Icon className="size-6" /></span>
                  : <BayMarker bay={x.name} icon={Icon} state={{ status: "working", job: stop === "pump" ? (energy(x.car).electric ? t("mengecas", "charging") : t("isi bensin", "filling up")) : shop!.what === "fix" ? t("perbaikan", "repair") : shop!.what === "audio" ? "audio" : shop!.what === "interior" ? "interior" : shop!.what === "volt" ? t("lampu", "lamps") : t("servis", "service"), secondsLeft: (shop!.endsAt - now) / 1000, duration: (shop!.endsAt - shop!.startedAt) / 1000 }} onPress={() => onCar(x.id)} />}
              </div>);
          })}
          {/* A coin over everything that is full. It hangs over the front corner of a tall thing. */}
          {ripe.map((e) => {
            const x = things.find((y) => y.id === earnerIn(state, e.id)?.id); if (!x) return null; const c = iso(x.x + x.w / 2, x.y + x.d / 2);
            return <div key={`till-${e.id}`} className="absolute w-max" style={{ left: c.x, top: c.y - 62, zIndex: 998, transform: `translate(-50%,-100%) scale(${1 / s})`, transformOrigin: "bottom center" }}><TillButton name={t(...e.name)} coins={e.earns.coins} total={tillSum(ripe)} small={s < 0.8} onFocus={() => reveal(c)} onPress={onTill!} /></div>;
          })}
          {!edit && !visit && bays.map((b, i) => {
            const f = footprint(cat.item(b.item), b.place!), c = iso(b.place!.x + f.w / 2, b.place!.y + f.d / 2), st = bayState(b.id);
            return (
              <div key={b.id} className="absolute w-max text-center" style={{ left: c.x, top: c.y - (st.status === "idle" ? -10 : 70), zIndex: 1000, transform: `translate(-50%,-100%) scale(${1 / s})`, transformOrigin: "bottom center" }}>
                {point === "bay" && i === 0 && <Pointer />}
                <BayMarker bay={specialOf(b.item) ? `${t(...cat.item(b.item).name)} ${i + 1}` : t(`Lapak ${i + 1}`, `Bay ${i + 1}`)} state={st} onPress={() => onBay(b.id)} />
              </div>
            );
          })}
        </div>
      )}
      <div role="group" aria-label={t("Perbesaran", "Zoom")} className={clsx("absolute right-3 z-10 gloss-blue on-hud flex overflow-hidden rounded-pill border-2 border-surface text-on-hud shadow-pop md:top-20 md:right-4 short:right-[max(0.5rem,var(--sr))]", visit ? "top-[calc(4rem+var(--st))] md:flex-col short:top-13 short:flex-col" : edit ? "top-[calc(4.5rem+var(--st))] flex-col short:top-13" : onLand && roomy ? "max-md:right-auto max-md:left-2 max-md:bottom-[calc(6.75rem+var(--sb))] md:flex-col short:top-auto! short:right-auto! short:bottom-[calc(4.1rem+var(--sb))] short:left-[max(0.5rem,var(--sl))] short:flex-row!" : onLand ? "max-md:right-16 max-md:bottom-[calc(6.75rem+var(--sb))] md:flex-col short:top-auto! short:right-auto! short:bottom-[calc(4.1rem+var(--sb))] short:left-[calc(max(0.5rem,var(--sl))+6.4rem)] short:[@media(max-height:345px)]:left-[calc(max(0.5rem,var(--sl))+9.5rem)]! short:flex-row!" : "top-[calc(4.5rem+var(--st))] flex-col short:top-auto short:right-auto short:bottom-[calc(4.1rem+var(--sb))] short:left-[max(0.5rem,var(--sl))]")}>
        {([[Plus, t("Perbesar", "Zoom in"), 1.35], [Minus, t("Perkecil", "Zoom out"), 1 / 1.35], [House, t("Lihat semua", "Show all"), 0]] as const).map(([Icon, label, f]) => (
          <button key={label} type="button" aria-label={label} title={label} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); scaleBy(f || 0.001); }} className="grid size-11 short:size-9 place-items-center -outline-offset-4 hover:bg-hud-raised"><Icon aria-hidden className="size-5" strokeWidth={3} /></button>
        ))}
      </div>
      {/* A tall phone has them in one column along the edge, so the garage stays in view. On a short screen they continue in a second column, away from the menu. */}
      <div className={clsx(visit ? "top-[calc(8rem+var(--st))] short:top-48" : onLand ? "top-[calc(7.25rem+var(--st))] max-md:right-2 max-md:max-h-[calc(100dvh-13.5rem-var(--st)-var(--sb))] max-md:gap-1.5 tall:top-[calc(4.4rem+var(--st))] tall:max-h-[calc(100dvh-10.25rem-var(--st)-var(--sb))] short:top-2" : "top-[calc(14rem+var(--st))] short:top-2", "pointer-events-none absolute right-3 z-10 flex [&>*]:pointer-events-auto max-h-[calc(100dvh-324px-var(--st)-var(--sb))] flex-col flex-wrap-reverse content-start gap-2 md:top-58 md:gap-3 md:right-4 short:right-[max(0.5rem,var(--sr))] short:max-h-[calc(100dvh-4.75rem)] short:gap-1.5")}>
        {onPhoto && <RoundTool label={pagesReady(state) ? t("Foto garasi, ada hadiah album", "Garage photo, an album reward is waiting") : t("Foto garasi", "Garage photo")} dot={pagesReady(state) > 0} onPress={onPhoto}><Camera aria-hidden className="size-6" strokeWidth={2.5} /></RoundTool>}{tools}</div>
    </div>
  );
}
