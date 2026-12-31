"use client";
import clsx from "clsx";
import { Megaphone, Music } from "lucide-react";
import { useEffect, useState } from "react";
import { busModel, type SkinId } from "@/game/bus";
import { useLang } from "@/game/i18n";
import { honk } from "@/game/sound";
import { Button } from "./button";
import sheet from "./bus-sheet.json";
import { PhotoSign } from "./shop-sign";

/** Made by scripts/bus/render.mjs: twenty bodies on one sheet for every livery, once for gasoline and once for electricity, and the platforms of the terminal with four places. */
const { cars: { frame: [W, H], cols, ids, wide, foot }, yard: { size, places, metre } } = sheet, lines = Math.ceil(ids.length / cols);
const picture = (name: string) => `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}bus/${name}.webp`, part = (v: number) => `${v * 100}%`;

/** `kind` is a body on a chassis; only the body and the livery can be seen. */
export function BusPicture({ kind, skin, className }: { kind: string; skin?: SkinId; className?: string }) {
  const m = busModel(kind), i = ids.indexOf(m.body), look = skin ?? m.skin;
  return <div aria-hidden data-bus={kind} data-skin={look} className={clsx("bg-no-repeat", className)} style={{ aspectRatio: `${W} / ${H}`, backgroundImage: `url(${picture(m.fuel === "ev" ? `${look}-ev` : look)})`, backgroundSize: `${cols * 100}% ${lines * 100}%`, backgroundPosition: `${((i % cols) / (cols - 1)) * 100}% ${(Math.floor(i / cols) / (lines - 1)) * 100}%` }} />;
}
/** The platforms. A coach on the road leaves its place empty. */
export function BusYard({ sign, buses, first = 1 }: { /** The name you gave it. */ sign?: string; buses: ({ kind: string; skin: SkinId } | null)[]; /** The number of the one on the first place. */ first?: number }) {
  const w = metre * wide * 1.16, h = (w * H * size[0]) / (W * size[1]);
  return (
    <div className="relative mx-auto w-full max-w-[calc(46dvh*var(--shape))] overflow-hidden rounded-lg border-3 border-hud bg-[#8fd266] bg-cover short:max-w-[calc(62dvh*var(--shape))]" style={{ ["--shape" as string]: size[0] / size[1], aspectRatio: `${size[0]} / ${size[1]}`, backgroundImage: `url(${picture("yard")})` }}><PhotoSign id="bus" name={sign} />
      {places.map(([x, y], i) => { const c = buses[i]; return c && <div key={first + i} data-place={first + i} className="anim-pop absolute" style={{ width: part(w), left: part(x - w / 2), top: part(y - h * foot) }}><BusPicture {...c} className="w-full" /></div>; })}
    </div>
  );
}
/** The horn of many notes. Every press plays the next tune, one at a time. */
export function TeloletButton({ label, className }: { /** What a screen reader says, when there is more than one. */ label?: string; className?: string }) {
  const { t } = useLang(), [on, setOn] = useState(0);
  useEffect(() => { if (!on) return; const id = setTimeout(() => setOn(0), on * 1000); return () => clearTimeout(id); }, [on]);
  return <Button size="sm" variant="secondary" data-telolet={on ? "on" : "off"} aria-label={label} className={className} onClick={() => { const s = honk(); if (s) setOn(s); }}>{on ? <Music aria-hidden className="size-4 motion-safe:animate-bounce" strokeWidth={2.75} /> : <Megaphone aria-hidden className="size-4" strokeWidth={2.75} />}{on ? "Telolet!" : t("Bunyikan telolet", "Sound the telolet")}</Button>;
}
