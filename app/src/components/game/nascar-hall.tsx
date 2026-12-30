"use client";
import clsx from "clsx";
import { CarFront, ChevronLeft, ChevronRight, Hand, House, Minus, Plus, Trophy as Cup } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useLang, type Lang } from "@/game/i18n";
import { f1Model, isF1, type F1Trophy } from "@/game/f1";
import { diffOf, stockModel, type Trophy as Won } from "@/game/nascar";
import { track } from "@/game/nascar-sim";
import { CARS, pagesOf, PAGE } from "../../../scripts/nascar/hall.js";

type Trophy = Won | F1Trophy;
type View = "all" | "cars" | "cups";
type Hall = { set: (o: { view: View | "near"; cars: string[]; cups: Trophy[]; page?: number; words: (t: Trophy) => string; pick?: string }) => void; look: (t: number) => void; drag: (x: number, y: number) => void; zoom: (k: number) => void; readonly lost: boolean; dispose: () => void };
const metals = { 1: ["Emas", "Gold"], 2: ["Perak", "Silver"], 3: ["Perunggu", "Bronze"], world: ["Juara dunia", "World champion"], champ: ["Juara", "Champion"] } as const;
export const metalTone = { 1: "bg-coins text-hud", 2: "bg-line text-ink", 3: "bg-[#d98b4a] text-hud", world: "bg-coins text-hud", champ: "bg-coins text-hud" } as const;
const top = (c: Trophy) => c.metal === "world" || c.metal === "champ";
/** What a trophy is called. */
export function cupName(c: Trophy, lang: Lang): string { const k = lang === "id" ? 0 : 1, d = c.d ? ` ${diffOf(c.d).name[k]}` : ""; return c.metal === "world" || c.metal === "champ" ? `${metals[c.metal][k]}${d}` : `${track(c.track).name[k]}${d}`; }
/** What stands on the small plate under it. */
const plate = (c: Trophy, lang: Lang) => { const k = lang === "id" ? 0 : 1, n = c.n > 1 ? ` ×${c.n}` : ""; return c.metal === "champ" ? `${["JUARA", "CHAMPION"][k]} ${c.d ? diffOf(c.d).name[1].toUpperCase() : ""}${n}` : c.metal === "world" ? `${["JUARA DUNIA", "WORLD CHAMPION"][k]}${c.d ? ` ${diffOf(c.d).name[1].toUpperCase()}` : ""}${n}` : `${track(c.track).name[k].toUpperCase()}${n}`; };

/** S181. A racing garage in 3D: the cars on the floor and the trophies on the rack. The same one for you and for every other driver, in their own colors. */
export function HallStage({ name, color, cars, cups, view: from = "all", pick: first = "", shelf = true, className }: { name: string; color: string; cars: string[]; cups: Trophy[]; view?: View; /** The key of a trophy to look at from near by. */ pick?: string; /** The buttons and the list of trophies under the picture. */ shelf?: boolean; className?: string }) {
  const { lang, t } = useLang(), three = useRef<HTMLCanvasElement>(null), plain = useRef<HTMLCanvasElement>(null), hall = useRef<Hall | null>(null), fingers = useRef(new Map<number, { x: number; y: number }>()), [show, setShow] = useState<"" | "3d" | "soft">(""), [view, setView] = useState<View>(from), [page, setPage] = useState(0), [lot, setLot] = useState(0), [pick, setPick] = useState(first);
  const box = useRef<HTMLDivElement>(null);
  const pages = pagesOf(cups), at = Math.min(page, pages - 1), lots = Math.max(1, Math.ceil(cars.length / CARS)), parked = cars.slice((lot % lots) * CARS, (lot % lots) * CARS + CARS), key = JSON.stringify([view, parked, cups, at, pick, lang]);
  const put = (h: Hall) => h.set({ view: view === "all" && box.current && box.current.clientWidth < box.current.clientHeight * 2.1 ? "near" : view, cars: parked, cups, page: at, words: (c) => plate(c, lang), pick }), latest = useRef(put); useEffect(() => { latest.current = put; });
  useEffect(() => {
    let off = false, id = 0, given = false; const o = { color, name, calm: matchMedia("(prefers-reduced-motion: reduce)").matches };
    const start = (h: Hall, kind: "3d" | "soft") => { if (off) return h.dispose(); hall.current?.dispose(); hall.current = h; latest.current(h); setShow(kind); };
    const soft = async () => { given = true; const [{ createHallSoft }, { makeShell }] = await Promise.all([import("../../../scripts/nascar/hall-soft.js"), import("../../../scripts/cars/shell.js")]); if (off || !plain.current) return; start(await createHallSoft(plain.current, { ...o, makeShell, folder: `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}cars/` }), "soft"); };
    const tick = (now: number) => { id = requestAnimationFrame(tick); if (hall.current?.lost && !given) void soft().catch(console.warn); hall.current?.look(now); };
    (async () => { await document.fonts.load('40px "Lilita One"').catch(() => null); try { const { createHall } = await import("../../../scripts/nascar/hall-live.js"); if (off || !three.current) return; start(await createHall(three.current, o), "3d"); } catch (e) { if (off) return; console.warn(e); await soft(); } id = requestAnimationFrame(tick); })().catch(console.warn);
    return () => { off = true; cancelAnimationFrame(id); hall.current?.dispose(); hall.current = null; };
  }, [color, name]);
  useEffect(() => { if (hall.current) latest.current(hall.current); }, [key]);
  // Two fingers or the wheel come closer. The wheel has to be heard by hand, because the window would scroll with it.
  useEffect(() => { const el = box.current!, wheel = (e: WheelEvent) => { e.preventDefault(); hall.current?.zoom(Math.exp(-e.deltaY / 600)); }; el.addEventListener("wheel", wheel, { passive: false }); return () => el.removeEventListener("wheel", wheel); }, []);
  const spread = () => { const [a, b] = [...fingers.current.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  const down = (e: PointerEvent) => { if ((e.target as Element).closest("button")) return; e.currentTarget.setPointerCapture(e.pointerId); fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); }, up = (e: PointerEvent) => { fingers.current.delete(e.pointerId); };
  const move = (e: PointerEvent) => { const was = fingers.current.get(e.pointerId); if (!was) return; const two = fingers.current.size === 2, before = two ? spread() : 0; fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (two) hall.current?.zoom(spread() / before); else hall.current?.drag((e.clientX - was.x) * 0.18, (e.clientY - was.y) * 0.12); };
  const go = (v: View) => { setView(v); setPick(""); }, shown = [...cups.filter(top), ...cups.filter((c) => !top(c)).slice(at * PAGE, at * PAGE + PAGE)], count = (m: Trophy["metal"]) => cups.reduce((n, c) => n + (c.metal === m ? c.n : 0), 0), said = name, turns = view === "cups" ? pages : lots;
  const arrow = "gloss-blue on-hud grid size-11 shrink-0 place-items-center rounded-pill border-2 border-surface text-on-hud shadow-pop hover:brightness-110 disabled:opacity-45", key3 = "grid size-11 place-items-center rounded-pill hover:brightness-110";
  return (
    <div className="min-w-0">
      <div ref={box} data-testid="nascar-hall" data-show={show} data-view={pick ? "cup" : view} tabIndex={0} role="group" aria-label={t(`Garasi ${said}, geser untuk melihat sekeliling`, `The garage of ${said}, drag to look around`)} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => { if (e.target !== e.currentTarget) return; const d = { ArrowLeft: [30, 0], ArrowRight: [-30, 0], ArrowUp: [0, 20], ArrowDown: [0, -20] }[e.key], z = { "+": 1.2, "=": 1.2, "-": 1 / 1.2 }[e.key]; if (d) { e.preventDefault(); hall.current?.drag(d[0] * 0.3, d[1] * 0.3); } else if (z) hall.current?.zoom(z); }}
        className={clsx("relative cursor-grab touch-none overflow-hidden rounded-lg border-4 bg-accent-soft select-none active:cursor-grabbing", className ?? "h-[min(40dvh,24rem)] md:h-[min(48dvh,28rem)] short:h-[calc(100dvh-9rem)]")} style={{ borderColor: color }}>
        <canvas ref={three} aria-hidden className={clsx("absolute inset-0 size-full", show === "soft" && "hidden")} /><canvas ref={plain} data-soft aria-hidden className={clsx("absolute inset-0 size-full", show !== "soft" && "hidden")} />
        {!show && <p role="status" className="absolute inset-0 grid place-items-center text-sm font-bold">{t("Membuka pintu garasi...", "Opening the garage...")}</p>}
        <div role="group" aria-label={t("Perbesar atau perkecil", "Zoom")} className="on-hud gloss-blue absolute right-2 bottom-2 flex rounded-pill border-2 border-surface text-on-hud shadow-pop"><button type="button" aria-label={t("Perkecil", "Zoom out")} onClick={() => hall.current?.zoom(1 / 1.35)} className={key3}><Minus aria-hidden className="size-5" strokeWidth={3} /></button><button type="button" aria-label={t("Perbesar", "Zoom in")} onClick={() => hall.current?.zoom(1.35)} className={key3}><Plus aria-hidden className="size-5" strokeWidth={3} /></button></div>
        {shelf && turns > 1 && !pick && <div className="absolute bottom-2 left-2 flex items-center gap-1"><button type="button" aria-label={t("Halaman sebelumnya", "Previous page")} onClick={() => (view !== "cups" ? setLot((x) => (x + lots - 1) % lots) : setPage((at + pages - 1) % pages))} className={arrow}><ChevronLeft aria-hidden className="size-6" strokeWidth={3} /></button><span className="on-hud rounded-pill bg-hud/85 px-2 text-sm leading-7 font-bold text-on-hud tabular-nums">{(view !== "cups" ? lot % lots : at) + 1}/{turns}</span><button type="button" aria-label={t("Halaman berikutnya", "Next page")} onClick={() => (view !== "cups" ? setLot((x) => (x + 1) % lots) : setPage((at + 1) % pages))} className={arrow}><ChevronRight aria-hidden className="size-6" strokeWidth={3} /></button></div>}
      </div>
      <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-sm text-muted short:hidden"><Hand aria-hidden className="size-4 shrink-0" />{t("Geser untuk melihat, cubit untuk zoom.", "Drag to look, pinch to zoom.")}</p>
      {shelf && <>
        <div role="group" aria-label={t("Lihat bagian garasi", "Look at a part of the garage")} className="mt-2 grid grid-cols-3 gap-2">{([["all", t("Garasi", "Garage"), House], ["cars", t("Mobil", "Cars"), CarFront], ["cups", t("Galeri Piala", "Trophy Gallery"), Cup]] as const).map(([id, text, Icon]) => <button key={id} type="button" data-look={id} aria-pressed={view === id && !pick} onClick={() => go(id)} className={clsx("flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-md border-2 px-2 text-sm leading-4 font-bold", view === id ? "border-accent bg-accent text-on-accent" : "border-line-input bg-surface text-accent hover:bg-accent-soft")}><Icon aria-hidden className="size-5 shrink-0" />{text}</button>)}</div>
        {view === "cups" && <section aria-label={t("Daftar piala", "List of trophies")} className="mt-3"><p className="flex flex-wrap gap-1.5 text-sm font-bold">{(["world", "champ", 1, 2, 3] as const).filter((m) => m !== "champ" || count(m)).map((m) => <span key={m} className={clsx("rounded-pill px-2 leading-6", metalTone[m])}>{t(metals[m][0], metals[m][1])} {count(m)}</span>)}</p>
          {shown.length ? <ul className="mt-2 flex flex-wrap gap-1.5">{shown.map((c) => <li key={c.key}><button type="button" data-cup={c.key} aria-pressed={pick === c.key} aria-label={`${t("Lihat piala", "Look at the trophy")} ${t(metals[c.metal][0], metals[c.metal][1])} ${cupName(c, lang)}`} onClick={() => setPick(pick === c.key ? "" : c.key)} className={clsx("flex min-h-11 items-center gap-1.5 rounded-md border-2 px-2 text-left text-sm leading-4", pick === c.key ? "border-accent bg-accent-soft" : "border-line bg-surface hover:bg-accent-soft")}><span aria-hidden className={clsx("grid size-6 shrink-0 place-items-center rounded-pill", metalTone[c.metal])}><Cup className="size-3.5" strokeWidth={3} /></span><span>{cupName(c, lang)}{c.n > 1 && <b> ×{c.n}</b>}</span></button></li>)}</ul>
            : <p className="mt-2 text-sm text-muted">{t("Raknya masih kosong. Finis tiga besar di balapan karier, dan pialanya langsung berdiri di sini.", "The rack is still empty. Finish in the first three of a career race, and the trophy goes right here.")}</p>}</section>}</>}
    </div>
  );
}
export const paintFor = (model: string) => (isF1(model) ? f1Model(model).livery.colors[0] : stockModel(model).livery.base);
