import clsx from "clsx";
import { Fuel as Pump, Zap } from "lucide-react";
import { useLang } from "@/game/i18n";
import type { AngkotKind, Fuel } from "@/game/angkot";
import sheet from "./angkot-sheet.json";
import { PhotoSign } from "./shop-sign";

/** Made by scripts/angkot/render.mjs: nineteen angkots on one sheet, and the yard of the garage with four places. */
const { cars: { frame: [W, H], cols, ids, wide, foot }, yard: { size, places, metre } } = sheet, lines = Math.ceil(ids.length / cols);
const picture = (name: string) => `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}angkot/${name}.webp`, part = (v: number) => `${v * 100}%`;

export function AngkotPicture({ kind, className }: { kind: AngkotKind; className?: string }) {
  const i = ids.indexOf(kind);
  return <div aria-hidden data-angkot={kind} className={clsx("bg-no-repeat", className)} style={{ aspectRatio: `${W} / ${H}`, backgroundImage: `url(${picture("cars")})`, backgroundSize: `${cols * 100}% ${lines * 100}%`, backgroundPosition: `${((i % cols) / (cols - 1)) * 100}% ${(Math.floor(i / cols) / (lines - 1)) * 100}%` }} />;
}
/** The yard. An angkot that is out leaves its place empty. */
export function AngkotYard({ sign, cars, first = 1 }: { /** The name you gave it. */ sign?: string; cars: (AngkotKind | null)[]; /** The number of the one on the first place. */ first?: number }) {
  const w = metre * wide * 1.12, h = (w * H * size[0]) / (W * size[1]);
  return (
    <div className="relative mx-auto w-full max-w-[calc(46dvh*var(--shape))] overflow-hidden rounded-lg border-3 border-hud bg-[#8fd266] bg-cover short:max-w-[calc(62dvh*var(--shape))]" style={{ ["--shape" as string]: size[0] / size[1], aspectRatio: `${size[0]} / ${size[1]}`, backgroundImage: `url(${picture("yard")})` }}><PhotoSign id="angkot" name={sign} />
      {places.map(([x, y], i) => { const c = cars[i]; return c && <div key={first + i} data-place={first + i} className="anim-pop absolute" style={{ width: part(w), left: part(x - w / 2), top: part(y - h * foot) }}><AngkotPicture kind={c} className="w-full" /></div>; })}
    </div>
  );
}
/** What it runs on: the two kinds of angkot do not work alike. */
export function FuelBadge({ fuel, className }: { fuel: Fuel; className?: string }) {
  const { t } = useLang(), ev = fuel === "ev", Icon = ev ? Zap : Pump;
  return <span data-fuel={fuel} className={clsx("inline-flex items-center gap-1 rounded-pill px-2 text-xs leading-5 font-bold", ev ? "bg-success text-on-success" : "bg-hud text-on-hud", className)}><Icon aria-hidden className="size-3.5" strokeWidth={2.75} />{ev ? t("Listrik", "EV") : t("Bensin", "Gasoline")}</span>;
}
