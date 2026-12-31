"use client";
import clsx from "clsx";
import { Check, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { api } from "@/game/api";
import { brandOf, brands, itemOf, items, type BrandId, type ItemId, type Job, type AnyJob } from "@/game/audio";
import type { OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { CarSprite } from "./car-sprite";
import sheet from "./audio-sheet.json";
import { PhotoSign } from "./shop-sign";

type Live = typeof import("../../../scripts/audio/live.js");
type Shop = ReturnType<Live["createAudioShop"]>;
type Seen = Parameters<Shop["show"]>[0][number];
const url = (file: string) => `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}audio/${file}.webp)`, part = (v: number) => `${v * 100}%`, [W, H] = sheet.size;
/** A picture of a car is 3.3 metres wide, and its middle stands at 70.4% of the height, see tow-art.tsx. */
const WIDE = 3.3 * sheet.metre, HIGH = WIDE * 0.875 * (W / H), GROUND = 0.704;

/** One kind of gear from one brand, photographed from its 3D model. */
export function GearPicture({ item, brand, className }: { item: ItemId; brand: BrandId; className?: string }) {
  return <span aria-hidden className={clsx("block aspect-square", className)} style={{ backgroundImage: url("gear"), backgroundSize: `800% ${items.length * 100}%`, backgroundPosition: `${(brands.findIndex((b) => b.id === brand) / 7) * 100}% ${(items.findIndex((x) => x.id === item) / (items.length - 1)) * 100}%` }} />;
}

/** The same gear as a 3D model that turns, and that a finger can turn. */
export function GearStage({ item, brand, className }: { item: ItemId; brand: BrandId; className?: string }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<ReturnType<Live["createGear"]> | null>(null), finger = useRef<{ id: number; x: number; y: number } | null>(null), [show, setShow] = useState<"" | "3d" | "flat">(""), b = brandOf(brand), latest = useRef({ item, brand });
  useEffect(() => { latest.current = { item, brand }; const q = brandOf(brand); scene.current?.show(item, q.color, q.tier); }, [item, brand]);
  useEffect(() => {
    let off = false, id = 0; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => { const { createGear } = await import("../../../scripts/audio/live.js"); if (off || !canvas.current) return; const s = await createGear(canvas.current, { calm }); if (off) return s.dispose(); scene.current = s; const now = latest.current, q = brandOf(now.brand); s.show(now.item, q.color, q.tier); const tick = (frame: number) => { s.draw(frame); id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); setShow("3d"); })().catch((e) => { if (off) return; console.warn(e); setShow("flat"); });
    return () => { off = true; cancelAnimationFrame(id); scene.current?.dispose(); scene.current = null; };
  }, []);
  const stop = () => { finger.current = null; scene.current?.hold(false); };
  return (
    <div data-testid="gear-stage" data-show={show} className={clsx("relative overflow-hidden rounded-lg bg-radial-[at_50%_35%] from-white to-[#cfc4ee]", className)}>
      <canvas ref={canvas} role="img" aria-label={t(`${itemOf(item).name[0]} ${b.name} dalam 3D`, `${b.name} ${itemOf(item).name[1].toLowerCase()} in 3D`)} className={clsx("absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing", show !== "3d" && "opacity-0")}
        onPointerDown={(e) => { if (finger.current || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; scene.current?.hold(true); }} onPointerMove={(e) => { const f = finger.current; if (f?.id !== e.pointerId) return; scene.current?.drag(e.clientX - f.x, e.clientY - f.y); finger.current = { id: f.id, x: e.clientX, y: e.clientY }; }} onPointerUp={stop} onPointerCancel={stop} />
      {show !== "3d" && <GearPicture item={item} brand={brand} className="mx-auto h-full" />}
    </div>
  );
}

/** What differs between the shops that have four bays in a room of their own: the room in 3D, its picture, and what is fitted. */
export type ShopKit<J> = { id: "audio" | "interior"; /** The picture of the empty room. */ photo: string; name: readonly [string, string]; load: () => Promise<Live["createAudioShop"]>; ware: (j: J) => Pick<Seen, "item" | "color" | "tier"> & { mat?: string }; piece: (j: J, className: string) => ReactNode };
const kit: ShopKit<Job> = { id: "audio", photo: url("station"), name: ["Spesialis Audio Mobil 3D", "The car audio shop in 3D"], load: async () => (await import("../../../scripts/audio/live.js")).createAudioShop, ware: (j) => { const b = brandOf(j.brand); return { item: j.item, color: b.color, tier: b.tier }; }, piece: (j, className) => <GearPicture item={j.item} brand={j.brand} className={className} /> };
/** S159. The audio shop in 3D. */
export const AudioShopView = (p: Omit<ShopProps<Job>, "kit">) => <ShopView kit={kit} {...p} />;

/** The shop without a graphics card: its picture, with the cars and the gear on it. */
function ShopPhoto<J extends AnyJob>({ jobs, cars, kit, sign }: { sign?: string; jobs: J[]; cars: OwnedCar[]; kit: ShopKit<J> }) {
  return <div aria-hidden className="relative w-full bg-cover" style={{ aspectRatio: `${W} / ${H}`, backgroundImage: kit.photo }}><PhotoSign id={kit.id} name={sign} />{[...jobs].sort((a, b) => sheet.bays[a.bay - 1][1] - sheet.bays[b.bay - 1][1]).map((j) => { const [x, y] = sheet.bays[j.bay - 1], own = cars.find((c) => c.id === j.car); return (
    <div key={j.bay} className="absolute" style={{ left: part(x - WIDE / 2), top: part(y - HIGH * GROUND), width: part(WIDE) }}><CarSprite small model={j.model} paint={j.paint} rim={own?.rim} fit={own?.fit} view="front" />{kit.piece(j, "absolute top-[52%] left-[2%] w-[34%]")}</div>); })}</div>;
}

type ShopProps<J> = { kit: ShopKit<J>; /** The name you gave it. */ sign?: string; jobs: J[]; /** Your own cars, for those that are in the shop. */ cars: OwnedCar[]; now: number; /** Everything a car of yours wears. */ dress: (c: OwnedCar) => Promise<{ look: Seen["look"]; skin?: HTMLCanvasElement | null }>; className?: string };
/** A shop in 3D with the real cars, what goes into them and the team, and the progress of every bay over it. Drag to look around. */
export function ShopView<J extends AnyJob>({ kit, sign, jobs, cars, now, dress, className }: ShopProps<J>) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Shop | null>(null), latest = useRef<Seen[]>([]), finger = useRef<{ id: number; x: number; y: number } | null>(null), [show, setShow] = useState<"" | "3d" | "flat">(""), [spots, setSpots] = useState<{ x: number; y: number }[]>([]);
  const fresh = useRef({ kit, jobs, cars, dress }), key = JSON.stringify(jobs); useEffect(() => { fresh.current = { kit, jobs, cars, dress }; });
  const word = useRef(sign); useEffect(() => { word.current = sign; scene.current?.name(sign); }, [sign]);
  useEffect(() => {
    let off = false; const { kit, jobs, cars, dress } = fresh.current;
    Promise.all(jobs.map(async (j): Promise<Seen> => { const own = cars.find((c) => c.id === j.car), worn = own && (await dress(own).catch(() => null)); return { key: `${j.bay}-${j.start}`, bay: j.bay, look: worn?.look ?? { model: j.model, paint: j.paint }, skin: worn?.skin, ...kit.ware(j), by: j.by, start: j.start, end: j.end }; })).then((list) => { if (off) return; latest.current = list; scene.current?.show(list); });
    return () => { off = true; };
  }, [key]);
  useEffect(() => {
    let off = false, id = 0; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => {
      const [create] = await Promise.all([fresh.current.kit.load(), document.fonts.load('40px "Lilita One"').catch(() => null)]); if (off || !canvas.current) return;
      const s = await create(canvas.current, { calm, onView: (l) => !off && setSpots(l) }); if (off) return s.dispose(); scene.current = s; s.name(word.current); s.show(latest.current);
      const tick = (frame: number) => { s.draw(api.now(), frame); id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); setShow("3d");
    })().catch((e) => { if (off) return; console.warn(e); setShow("flat"); });
    return () => { off = true; cancelAnimationFrame(id); scene.current?.dispose(); scene.current = null; };
  }, []);
  const move = (e: PointerEvent) => { const f = finger.current; if (f?.id !== e.pointerId) return; scene.current?.drag((e.clientX - f.x) * 0.35, (e.clientY - f.y) * 0.3); finger.current = { id: f.id, x: e.clientX, y: e.clientY }; }, stop = () => { finger.current = null; };
  const live = show === "3d" && spots.length > 0, tool = "gloss-plain grid size-11 place-items-center rounded-pill text-ink shadow-pop hover:brightness-97 short:size-10", busy = jobs.filter((j) => now < j.end).length;
  return (<>
    <div data-testid={`${kit.id}-view`} data-show={show} className={clsx("relative overflow-hidden rounded-lg border-3 border-hud bg-[#86d45a] select-none", show === "3d" && "h-[clamp(15rem,44dvh,30rem)] short:h-[62dvh]", className)}>
      <canvas ref={canvas} role="img" aria-label={t(`${kit.name[0]}: ${busy} mobil sedang dikerjakan`, `${kit.name[1]}: ${busy} ${busy === 1 ? "car is" : "cars are"} being worked on`)} className={clsx("absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing", show === "flat" && "hidden")}
        onPointerDown={(e) => { if (finger.current || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} />
      {show !== "3d" && <ShopPhoto sign={sign} jobs={jobs} cars={cars} kit={kit} />}
      {jobs.map((j) => { const [x, y] = live ? [spots[j.bay - 1].x, spots[j.bay - 1].y] : [sheet.bays[j.bay - 1][0], sheet.bays[j.bay - 1][1] - 0.22], done = now >= j.end, p = Math.max(0, Math.min(1, (now - j.start) / (j.end - j.start))); if (x < 0.02 || x > 0.98 || y < 0.02 || y > 0.98) return null; return (
        <span key={j.bay} aria-hidden data-bay={j.bay} data-state={done ? "done" : "work"} className={clsx("pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-pill border-2 border-surface px-1.5 text-xs leading-5 font-bold shadow-pop", done ? "bg-success text-on-success" : "bg-hud text-on-hud")} style={{ left: part(x), top: part(y) }}>{done ? <Check className="size-3.5" strokeWidth={4} /> : <span className="h-1.5 w-7 overflow-hidden rounded-pill bg-white/30 md:w-9"><span className="block h-full rounded-pill bg-coins" style={{ width: part(p) }} /></span>}{j.bay}</span>); })}
      {show === "3d" && <div className="absolute right-2 bottom-2 flex gap-1.5"><button type="button" className={tool} aria-label={t("Perkecil", "Zoom out")} onClick={() => scene.current?.zoom(1 / 1.35)}><ZoomOut aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Perbesar", "Zoom in")} onClick={() => scene.current?.zoom(1.35)}><ZoomIn aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Kembali ke pandangan awal", "Back to the first view")} onClick={() => scene.current?.home()}><RotateCcw aria-hidden className="size-5" /></button></div>}
    </div>
    {show === "flat" && <p className="mt-1 text-center text-xs text-muted">{t("Browser ini tidak bisa menampilkan 3D, jadi tempatnya tampil sebagai gambar.", "This browser cannot show 3D, so you see a picture.")}</p>}
  </>);
}
