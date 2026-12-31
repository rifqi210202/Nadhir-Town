"use client";
import clsx from "clsx";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { carFacts } from "@/game/car-facts";
import { carModel } from "@/game/catalog";
import { useLang } from "@/game/i18n";
import { colorOf, materials, parts, type CarInterior, type Job, type MaterialId, type PartId } from "@/game/interior";
import { ShopView, type ShopKit } from "./audio-art";
import { CarSprite } from "./car-sprite";

type Live = typeof import("../../../scripts/interior/live.js");
type Cabin = ReturnType<Live["createCabin"]>;
type Seen = Parameters<Cabin["show"]>[0];
const url = (file: string) => `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}interior/${file}.webp)`;

/** One part in one material, photographed from its 3D model. */
export function PartPicture({ part, material, className }: { part: PartId; material: MaterialId; className?: string }) {
  const n = materials.length - 1, m = parts.length - 1; return <span aria-hidden className={clsx("block aspect-square", className)} style={{ backgroundImage: url("pieces"), backgroundSize: `${(n + 1) * 100}% ${(m + 1) * 100}%`, backgroundPosition: `${(materials.findIndex((x) => x.id === material) / n) * 100}% ${(parts.findIndex((x) => x.id === part) / m) * 100}%` }} />;
}
const kit: ShopKit<Job> = { id: "interior", photo: url("station"), name: ["Spesialis Interior Mobil 3D", "The car interior shop in 3D"], load: async () => (await import("../../../scripts/interior/live.js")).createInteriorShop, ware: (j) => ({ item: j.part, mat: j.material, color: colorOf(j.color).hex, tier: 0 }), piece: (j, className) => <PartPicture part={j.part} material={j.material} className={className} /> };
/** S163. The interior shop in 3D, see ShopView. */
export const InteriorShopView = (p: Omit<Parameters<typeof ShopView<Job>>[0], "kit">) => <ShopView kit={kit} {...p} />;

/** S164. The cabin of a real car in 3D with its roof open, wearing everything in `wear`. It turns to the part that is being chosen; drag to look around. */
export function CabinStage({ look, dress, wear, part, className, children }: { look: Seen["look"]; /** Everything a car of yours wears on the outside. */ dress?: () => Promise<{ look: Seen["look"]; skin?: HTMLCanvasElement | null }>; wear: CarInterior; part: PartId | "all"; className?: string; children?: ReactNode }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Cabin | null>(null), finger = useRef<{ id: number; x: number; y: number } | null>(null), [show, setShow] = useState<"" | "3d" | "flat">(""), latest = useRef<Seen | null>(null), at = useRef(part), clothes = useRef(dress), key = JSON.stringify([look, wear]), name = carModel(look.model).name;
  useEffect(() => { clothes.current = dress; });
  useEffect(() => {
    let off = false; const [look, wear] = JSON.parse(key) as [Seen["look"], CarInterior], worn = Object.fromEntries(Object.entries(wear).map(([k, [mat, color]]) => [k, { mat, hex: colorOf(color).hex }])), two = carFacts[look.model]?.sits === "middle";
    const put = (d?: { look: Seen["look"]; skin?: HTMLCanvasElement | null } | null) => { if (off) return; latest.current = { look: d?.look ?? look, skin: d?.skin, wear: worn, two }; scene.current?.show(latest.current); };
    const own = clothes.current; if (own) own().then(put, () => put()); else put(); return () => { off = true; };
  }, [key]);
  useEffect(() => { at.current = part; scene.current?.focus(part); }, [part]);
  useEffect(() => {
    let off = false, id = 0; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => { const { createCabin } = await import("../../../scripts/interior/live.js"); if (off || !canvas.current) return; const s = await createCabin(canvas.current, { calm }); if (off) return s.dispose(); scene.current = s; s.focus(at.current); if (latest.current) s.show(latest.current); const tick = (frame: number) => { s.draw(frame); id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); setShow("3d"); })().catch((e) => { if (off) return; console.warn(e); setShow("flat"); });
    return () => { off = true; cancelAnimationFrame(id); scene.current?.dispose(); scene.current = null; };
  }, []);
  const stop = () => { finger.current = null; scene.current?.hold(false); }, tool = "gloss-plain grid size-11 place-items-center rounded-pill text-ink shadow-pop hover:brightness-97 short:size-10", fitted = Object.entries(wear) as [PartId, [MaterialId, string]][];
  return (
    <div data-testid="cabin-stage" data-show={show} data-part={part} className={clsx("relative overflow-hidden rounded-lg border-3 border-surface bg-[#e8dccb] bg-radial-[at_50%_35%] from-white to-[#dccbb4] shadow-card select-none", className)}>
      <canvas ref={canvas} role="img" aria-label={t(`Kabin ${name} dalam 3D`, `The cabin of the ${name} in 3D`)} className={clsx("absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing", show !== "3d" && "opacity-0")}
        onPointerDown={(e) => { if (finger.current || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; scene.current?.hold(true); }} onPointerMove={(e) => { const f = finger.current; if (f?.id !== e.pointerId) return; scene.current?.drag((e.clientX - f.x) * 0.4, (e.clientY - f.y) * 0.3); finger.current = { id: f.id, x: e.clientX, y: e.clientY }; }} onPointerUp={stop} onPointerCancel={stop} />
      {show !== "3d" && <div className="flex h-full flex-col items-center justify-center gap-1 p-2"><CarSprite model={look.model} paint={look.paint} className="min-h-0 w-2/3 max-w-56" />{show === "flat" && <><span className="flex flex-wrap justify-center">{fitted.map(([k, [m]]) => <PartPicture key={k} part={k} material={m} className="size-12" />)}</span><span className="text-center text-xs text-muted">{t("Browser ini tidak bisa menampilkan 3D, jadi kabinnya tampil sebagai gambar.", "This browser cannot show 3D, so you see pictures.")}</span></>}</div>}
      {show === "3d" && <div className="absolute right-2 bottom-2 flex gap-1.5"><button type="button" className={tool} aria-label={t("Perkecil kabin", "Zoom out of the cabin")} onClick={() => scene.current?.zoom(1 / 1.3)}><ZoomOut aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Perbesar kabin", "Zoom into the cabin")} onClick={() => scene.current?.zoom(1.3)}><ZoomIn aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Lihat seluruh mobil", "See the whole car")} onClick={() => scene.current?.home()}><RotateCcw aria-hidden className="size-5" /></button></div>}
      {children}
    </div>
  );
}
