import clsx from "clsx";
import type { AidKind } from "@/game/ambulance";
import { trucks } from "@/game/tow";
import type { VanKind } from "@/game/travel";
import type { AngkotKind } from "@/game/angkot";
import type { TruckBody, TruckKind } from "@/game/trucks";
import type { Work, WorkType } from "@/game/works";
import { AngkotPicture } from "./angkot-art";
import { BusPicture } from "./bus-art";
import busSheet from "./bus-sheet.json";
import { hullNo, type SkinId } from "@/game/bus";
import { AmbulancePicture } from "./ambulance-art";
import { TowTruck } from "./tow-art";
import tow from "./tow-sheet.json";
import angkotSheet from "./angkot-sheet.json";
import { VanPicture } from "./travel-art";
import { TruckPicture } from "./truck-art";
import sheet from "./work-sheet.json";

const angkots = angkotSheet.cars, buses = busSheet.cars;
export type WorkLook = { type: WorkType; kind: string; body?: TruckBody; paint?: string; /** Only a coach: its livery, and the number on its side. */ skin?: SkinId; no?: string };
export const workLook = (w: Pick<Work, "type" | "kind" | "skin">, body?: TruckBody, skin?: SkinId, n = 1): WorkLook => ({ type: w.type, kind: w.kind, body, ...(w.type === "tow" && { paint: trucks[Number(w.kind) - 1].paint }), ...(w.type === "bus" && { skin: skin ?? w.skin, no: hullNo(n) }) });

/** Any vehicle of a business, from the front corner: the picture its own business uses. */
export function WorkPicture({ type, kind, body, skin, className }: WorkLook & { className?: string }) {
  return type === "travel" ? <VanPicture kind={kind as VanKind} className={className} /> : type === "ambulance" ? <AmbulancePicture kind={kind as AidKind} className={className} /> : type === "angkot" ? <AngkotPicture kind={kind as AngkotKind} className={className} /> : type === "bus" ? <BusPicture kind={kind} skin={skin} className={className} /> : type === "truck" ? <TruckPicture kind={kind as TruckKind} body={body} className={className} /> : <TowTruck level={Number(kind)} className={className} />;
}

/** How wide each picture is in metres, its height as a share of its width, and where the middle of the vehicle meets the ground in it. */
export const cut: Record<WorkType, { wide: number; tall: number; x: number; y: number }> = {
  travel: { wide: 3.7, tall: 0.8, x: 0.5, y: 0.782 }, ambulance: { wide: 3.5, tall: 0.875, x: 0.5, y: 0.791 }, truck: { wide: 4.75, tall: 411 / 420, x: 0.5, y: 0.833 },
  angkot: { wide: angkots.wide, tall: angkots.frame[1] / angkots.frame[0], x: 0.5, y: angkots.foot },
  bus: { wide: buses.wide, tall: buses.frame[1] / buses.frame[0], x: 0.5, y: buses.foot },
  tow: { wide: tow.box[2] / tow.metre, tall: tow.box[3] / tow.box[2], x: (tow.mid[0] - tow.box[0]) / tow.box[2], y: (tow.mid[1] - tow.box[1]) / tow.box[3] },
};
const { size: [W, H], places, metre } = sheet, part = (v: number) => `${v * 100}%`;
/** Made by scripts/works/render.mjs: the business garage with three places. A vehicle that somebody rents stays in sight, with a tag on it. */
export function WorkHall({ list, onPick }: { list: { key: string; look: WorkLook; label: string; tag?: string }[]; onPick: (key: string) => void }) {
  return (
    <div className="relative mx-auto w-full max-w-[calc(46dvh*var(--shape))] overflow-hidden rounded-lg border-3 border-hud bg-surface-sunken bg-cover short:max-w-[calc(62dvh*var(--shape))]" style={{ ["--shape" as string]: W / H, aspectRatio: `${W} / ${H}`, backgroundImage: `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}works/hall.webp)` }}>
      {places.map(([x, y], i) => { const o = list[i]; if (!o) return null; const c = cut[o.look.type], w = metre * c.wide * 1.04, h = (w * c.tall * W) / H; return (
        <button key={o.key} type="button" data-stands={o.key} aria-label={o.label} onClick={() => onPick(o.key)} className="anim-pop absolute rounded-md hover:brightness-108" style={{ width: part(w), left: part(x - w * c.x), top: part(y - h * c.y) }}>
          <WorkPicture {...o.look} className={clsx("w-full")} />
          {o.tag && <span aria-hidden className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-pill border-2 border-surface bg-danger px-2 text-xs leading-5 font-bold whitespace-nowrap text-on-danger shadow-pop">{o.tag}</span>}</button>); })}
    </div>
  );
}
