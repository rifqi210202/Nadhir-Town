"use client";
import clsx from "clsx";
import { House, Minus, PaintRoller, Plus } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/components/ui/format";
import { FloorsIcon, ParcelIcon, RentIcon } from "@/components/ui/game-icons";
import * as cat from "@/game/catalog";
import { climateNow, type ClimateId } from "@/game/climate";
import { useDayPart } from "@/game/daytime";
import { footprint, tripOf, type State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { iso, TILE } from "@/game/iso";
import { lofts, spotsOf, type Spot } from "@/game/loft";
import { ItemArt, Room, WALL_PX } from "./art";
import { lookOf, veiled } from "./climate-looks";
import { BELOW, LIFT, LoftRoom, Rail, Stand } from "./loft-room";
import { dirtLevel } from "@/game/wash";
import { GroundCar } from "./scene";
import { Weather } from "./weather";

/** What a place is called, in both languages. */
export const spotName = (s: Spot): [string, string] => s.kind === "car" ? [`Tempat mobil ${s.no}`, `Car stand ${s.no}`] : [`Tempat pajangan ${s.no}`, `Display ${s.no}`];
/** Where an item stands on its place: in the middle, but never in the wall. */
const corner = (spot: Spot, w: number, d: number) => ({ x: Math.max(0.2, spot.x - w / 2), y: Math.max(0.2, spot.y - d / 2) });
const down = BELOW * 39;

/** S57, the second floor. Look around, press a place to fill it. */
export function LoftScene({ state, now, climate: other, tools, onSpot, onRoom, onGrow }: { state: State; now: number; climate?: ClimateId; tools?: ReactNode; onSpot: (id: string) => void; onRoom: () => void; onGrow: () => void }) {
  const sky = useDayPart(now), { t, lang } = useLang(), { size, spots, room } = state.loft, n = lofts[size - 1].n, list = spotsOf(size), climate = other ?? climateNow(now).climate.id, frame = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 }), [zoom, setZoom] = useState(1), [pan, setPan] = useState({ x: 0, y: 0 });
  useEffect(() => { const o = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height })); o.observe(frame.current!); return () => o.disconnect(); }, []);
  const short = box.h < 480 && box.w > box.h, pad = short ? { top: 40, bottom: 58 } : { top: 70, bottom: box.w < 640 ? 190 : 165 }, high = n * TILE + WALL_PX + down, fit = Math.min(1.5, (box.w - 16) / (n * 2 * TILE + 24), (box.h - pad.top - pad.bottom) / high), s = Math.max(0.1, fit * zoom), closest = Math.max(3, 1.6 / fit);
  const limit = (p: { x: number; y: number }, k = s) => { const mx = n * TILE * k, my = (high * k) / 2; return { x: Math.max(-mx, Math.min(mx, p.x)), y: Math.max(-my, Math.min(my, p.y)) }; };
  const scaleBy = (f: number) => { const next = Math.max(1, Math.min(closest, zoom * f)); setPan((p) => (next === 1 ? { x: 0, y: 0 } : limit({ x: (p.x * next) / zoom, y: (p.y * next) / zoom }, fit * next))); setZoom(next); };
  const origin = { x: box.w / 2 + pan.x, y: pad.top + (box.h - pad.top - pad.bottom - high * s) / 2 + WALL_PX * s + pan.y };
  const reveal = (m: { x: number; y: number }) => { const x = origin.x + m.x * s, y = origin.y + m.y * s; if (x < 40 || x > box.w - 40 || y < pad.top || y > box.h - pad.bottom) setPan((p) => limit({ x: p.x + box.w / 2 - x, y: p.y + box.h / 2 - y })); };

  // Drag to look around, pinch or scroll to zoom. A drag never counts as a press.
  const fingers = useRef(new Map<number, { x: number; y: number }>()), dragged = useRef(false);
  const press = (e: PointerEvent) => { if (!fingers.current.size) dragged.current = false; fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
  const move = (e: PointerEvent) => {
    const from = fingers.current.get(e.pointerId); if (!from) return; const to = { x: e.clientX, y: e.clientY };
    if (!dragged.current) { if (Math.hypot(to.x - from.x, to.y - from.y) < 6) return; dragged.current = true; frame.current!.setPointerCapture(e.pointerId); }
    const o = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1];
    if (o) { const a = Math.hypot(from.x - o.x, from.y - o.y), b = Math.hypot(to.x - o.x, to.y - o.y); if (a > 0) scaleBy(b / a); } else setPan((p) => limit({ x: p.x + to.x - from.x, y: p.y + to.y - from.y }));
    fingers.current.set(e.pointerId, to);
  };
  const lift = (e: PointerEvent) => { fingers.current.delete(e.pointerId); };
  const cars = list.filter((x) => x.kind === "car"), shown = cars.filter((x) => spots[x.id]).length, at = { transform: `translate(${origin.x}px, ${origin.y}px) scale(${s})` };
  return (
    <div ref={frame} data-loft className="absolute inset-0 touch-none overflow-clip bg-scene-ground select-none" style={{ backgroundColor: veiled(lookOf(climate).ground, sky) }} onPointerDown={press} onPointerMove={move} onPointerUp={lift} onPointerCancel={lift} onWheel={(e) => scaleBy(e.deltaY < 0 ? 1.12 : 1 / 1.12)}
      onClickCapture={(e) => { if (dragged.current) { e.stopPropagation(); e.preventDefault(); dragged.current = false; } }}>
      {/* The same street as downstairs, one floor lower. */}
      {box.w > 0 && <div className="absolute origin-top-left" style={at}><svg aria-hidden className="pointer-events-none absolute size-px overflow-visible"><g transform={`translate(0 ${down})`}><Room n={n} grid={false} name="" floor={room.floor} wall={room.wall} climate={climate} sky={sky} part="street" /></g></svg></div>}
      <Weather climate={climate} sky={sky} />
      {box.w > 0 && <div className="absolute origin-top-left" style={at}>
        <svg aria-hidden className="pointer-events-none absolute size-px overflow-visible"><LoftRoom n={n} room={room} sky={sky} />{list.map((x) => { const p = iso(x.x, x.y); return <g key={x.id} transform={`translate(${p.x} ${p.y})`}><Stand kind={x.kind} empty={!spots[x.id]} /></g>; })}</svg>
        {[...list].sort((a, b) => a.x + a.y - b.x - b.y).map((x, i) => {
          const p = iso(x.x, x.y), on = spots[x.id], car = on && x.kind === "car" ? state.cars.find((c) => c.id === on.id) : undefined, own = on && x.kind === "item" ? state.items.find((c) => c.id === on.id) : undefined, name = car ? cat.carModel(car.model).name : own ? t(...cat.item(own.item).name) : null, big = x.kind === "car", gone = car && tripOf(state, car.id), home = gone && now >= gone.endsAt;
          const size = own && footprint(cat.item(own.item), { x: 0, y: 0, turn: on.turn }), foot = size && corner(x, size.w, size.d), base = foot && iso(foot.x, foot.y);
          return (
            <div key={x.id} data-spot={x.id} className="group absolute top-0 left-0" style={{ zIndex: i + 1 }}>
              {car && !gone && <div className="pointer-events-none absolute" style={{ left: p.x, top: p.y - LIFT }}><GroundCar model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} dirt={dirtLevel(car)} turn={on.turn} /></div>}
              {own && base && <svg aria-hidden className="pointer-events-none absolute size-px overflow-visible" style={{ left: base.x, top: base.y - LIFT }}><ItemArt item={own.item} turn={on.turn} /></svg>}
              <button type="button" aria-label={`${t(...spotName(x))}, ${name ?? t("kosong", "empty")}${gone ? `, ${home ? t("mobil kembali, ambil bayaran", "the car is back, collect the pay") : t("sedang keluar", "out on the road")}` : ""}`} onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal(p)} onClick={(e) => { e.stopPropagation(); onSpot(x.id); }}
                className="absolute rounded-pill outline-offset-0 focus-visible:outline-4 focus-visible:outline-accent" style={big ? { left: p.x - 72, top: p.y - (name ? 66 : 36), width: 144, height: name ? 98 : 72 } : { left: p.x - 48, top: p.y - (name ? 62 : 26), width: 96, height: name ? 84 : 52 }}>
                {!name && <span aria-hidden className="absolute top-1/2 left-1/2" style={{ transform: `translate(-50%,-50%) scale(${Math.min(1.7, 1 / s)})` }}><span className={clsx("gloss-cta grid place-items-center rounded-pill border-2 border-surface text-on-cta shadow-pop group-hover:brightness-105", big ? "size-10" : "size-7")}><Plus className={big ? "size-6" : "size-4"} strokeWidth={3.5} /></span></span>}
                {gone && <span aria-hidden className="absolute top-1/2 left-1/2 w-max" style={{ transform: `translate(-50%,-50%) scale(${Math.min(1.7, 1 / s)})` }}><span className={clsx("flex items-center gap-1 rounded-pill border-2 px-2.5 py-1 text-sm font-bold shadow-pop group-hover:brightness-105", home ? "gloss-cta border-surface text-on-cta" : "border-accent bg-surface")}>{gone.rent ? <RentIcon className="size-6" /> : <ParcelIcon className="size-6" />}{home ? t("Ambil", "Collect") : formatTime((gone.endsAt - now) / 1000, lang)}</span></span>}
              </button>
            </div>);
        })}
        <svg aria-hidden className="pointer-events-none absolute size-px overflow-visible" style={{ zIndex: 99 }}><Rail n={n} /></svg>
      </div>}
      <div role="group" aria-label={t("Perbesaran", "Zoom")} className="absolute top-[calc(4.5rem+var(--st))] right-3 z-10 gloss-blue on-hud flex flex-col overflow-hidden rounded-pill border-2 border-surface text-on-hud shadow-pop md:top-20 md:right-4 short:top-auto! short:right-auto! short:bottom-[calc(4.1rem+var(--sb))] short:left-[calc(max(0.5rem,var(--sl))+6.4rem)] short:[@media(max-height:345px)]:left-[calc(max(0.5rem,var(--sl))+9.5rem)]! short:flex-row">
        {([[Plus, t("Perbesar", "Zoom in"), 1.35], [Minus, t("Perkecil", "Zoom out"), 1 / 1.35], [House, t("Lihat semua", "Show all"), 0.001]] as const).map(([Icon, label, f]) => <button key={label} type="button" aria-label={label} title={label} onPointerDown={(e) => e.stopPropagation()} onClick={() => scaleBy(f)} className="grid size-11 short:size-9 place-items-center -outline-offset-4 hover:bg-hud-raised"><Icon aria-hidden className="size-5" strokeWidth={3} /></button>)}
      </div>
      {/* On a phone held upright they would hide half the stands. They are all downstairs too. */}
      <div className="absolute top-[calc(14rem+var(--st))] right-3 z-10 hidden md:flex short:flex max-h-[calc(100dvh-324px-var(--st)-var(--sb))] flex-col flex-wrap-reverse content-start gap-2 md:top-58 md:gap-3 md:right-4 short:top-2 short:right-[max(0.5rem,var(--sr))] short:max-h-[calc(100dvh-4.75rem)] short:gap-1.5">{tools}</div>
      <section aria-label={t("Lantai 2", "Second floor")} onPointerDown={(e) => e.stopPropagation()} className="absolute bottom-[calc(6.75rem+var(--sb))] left-1/2 z-10 flex w-max -translate-x-1/2 items-center gap-2 rounded-lg border-3 border-accent bg-surface px-3 py-2 shadow-pop sm:flex-row sm:gap-3 short:bottom-[calc(4.1rem+var(--sb))] short:left-[calc(max(0.5rem,var(--sl))+14.25rem)] short:translate-x-0 short:gap-2 short:px-2 short:py-0.5">
        <p className="flex items-center gap-1.5 text-sm leading-4 font-bold"><FloorsIcon className="size-7 max-md:hidden short:hidden" /><span>{t("Lantai 2", "Second floor")}<span className="block font-semibold text-muted">{t(`${shown} dari ${cars.length} mobil`, `${shown} of ${cars.length} cars`)}</span></span></p>
        <div className="flex gap-2"><Button size="sm" variant="secondary" onClick={onRoom}><PaintRoller aria-hidden className="size-4" />{t("Ruangan", "Room")}</Button>{lofts[size] && <Button size="sm" onClick={onGrow}>{t("Perluas", "Expand")}</Button>}</div>
      </section>
    </div>
  );
}
