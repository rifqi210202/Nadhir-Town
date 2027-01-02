import clsx from "clsx";
import type { CSSProperties } from "react";
import { LotSign } from "@/components/ui/shop-sign";
import { iso } from "@/game/iso";
import { landOf, type LandId, type Plot } from "@/game/land";
import { CUT, lots, VIEW } from "../../../scripts/city/plan.js";

/** In the order of public/city/lots.webp: the finished businesses, then the three steps of a building site. */
const sheet: LandId[] = ["travel", "taxi", "tow", "hospital", "truck", "angkot", "bus", "wash", "audio", "interior", "ac", "volt", "repair"];
const picture = (id: LandId, step: number): CSSProperties => { const i = step > 2 ? sheet.indexOf(id) : sheet.length + step; return { backgroundImage: `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}city/lots.webp)`, backgroundSize: "500% 400%", backgroundPosition: `${((i % 5) / 4) * 100}% ${(Math.floor(i / 5) / 3) * 100}%` }; };
/** Lets the tests see what stands there. */
const mark = (id: LandId, step: number) => (step > 2 ? { "data-building": id } : { "data-site": id, "data-step": step });

const high: Record<LandId, number> = { taxi: 3.5, travel: 2.9, tow: 2.4, hospital: 3.2, truck: 2.3, angkot: 2.4, bus: 2.5, wash: 2.6, audio: 3.7, interior: 3.6, ac: 3.9, volt: 3.9, repair: 3.9 };
/** The last four lots have the name of a rival right behind their roofs, so there the pin hangs in front of the building. */
const LOW = 9;
/** Where the pin of a business floats. */
export const pinAt = (p: Plot): [number, number, number] => [lots[p.spot].x - 0.5, lots[p.spot].y - 0.5, p.spot >= LOW ? 0.4 : high[p.id]];

/** Your business on the lot it got: the finished building, or the site as far as it is. */
export function OnSpot({ id, spot, step, name }: { /** The name you gave it. */ name?: string; id: LandId; spot: number; /** 3 is done. */ step: number }) {
  const p = iso(lots[spot].x, lots[spot].y);
  return <div data-spot={spot} className="absolute" style={{ left: `${((p.x + CUT.x - VIEW.x) / VIEW.w) * 100}%`, top: `${((p.y + CUT.y - VIEW.y) / VIEW.h) * 100}%`, width: `${(CUT.w / VIEW.w) * 100}%`, height: `${(CUT.h / VIEW.h) * 100}%` }}><div {...mark(id, step)} className="size-full" style={picture(id, step)} />{step > 2 && <LotSign id={id} name={name} />}</div>;
}

/** One lot by itself, for the shop and for the window that shows how far the builders are. */
export function LandPicture({ id, step = 3, name, className }: { name?: string; id: LandId; step?: number; className?: string }) {
  return <div role="img" aria-label={landOf(id).name[0]} {...mark(id, step)} className={clsx("relative", className)} style={{ aspectRatio: CUT.w / CUT.h, ...picture(id, step) }}>{step > 2 && <LotSign id={id} name={name} />}</div>;
}
