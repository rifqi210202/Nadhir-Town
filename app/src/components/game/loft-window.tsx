"use client";
import clsx from "clsx";
import { ArrowRight, Lock, PackageOpen, RotateCw, Warehouse } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import * as cat from "@/game/catalog";
import { tripOf, type Place, type State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { iso, SPRITE, TILE } from "@/game/iso";
import { forLoft, lofts, spotOf, spotsOf, upstairs } from "@/game/loft";
import { useGame } from "@/game/store";
import { ItemPicture, WALL_PX } from "./art";
import { BELOW, LIFT, LoftRoom, Rail, Stand } from "./loft-room";
import { spotName } from "./loft";

/** The floor as it will be, with the player's own cars on the first stands. */
function LoftPicture({ size, state }: { size: number; state: State }) {
  const n = lofts[size - 1].n, w = (n + 0.8) * 2 * TILE, up = WALL_PX + 8, h = up + n * TILE + BELOW * 39 + 8, list = spotsOf(size), room = state.loft.size ? state.loft.room : state.room;
  const cars = list.filter((x) => x.kind === "car").flatMap((x, i) => { const c = state.cars[i]; return c ? [{ x, c }] : []; });
  const box = `${-w / 2} ${-up} ${w} ${h}`, layer = "absolute inset-0 size-full";
  return (
    <div aria-hidden className="relative mx-auto h-60 max-w-full" style={{ aspectRatio: w / h }}>
      <svg viewBox={box} className={layer}><LoftRoom n={n} room={room} />{list.map((x) => { const p = iso(x.x, x.y); return <g key={x.id} transform={`translate(${p.x} ${p.y})`}><Stand kind={x.kind} empty={!cars.some((y) => y.x === x)} /></g>; })}</svg>
      {[...cars].sort((a, b) => a.x.x + a.x.y - b.x.x - b.x.y).map(({ x, c }) => { const p = iso(x.x, x.y); return <div key={c.id} className="absolute" style={{ width: `${(SPRITE.w / w) * 100}%`, left: `${((p.x - SPRITE.w / 2 + w / 2) / w) * 100}%`, top: `${((p.y - LIFT - SPRITE.w * SPRITE.ground + up) / h) * 100}%` }}><CarSprite model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} view="front" /></div>; })}
      <svg viewBox={box} className={layer}><Rail n={n} /></svg>
    </div>
  );
}
/** Builds the second floor, or makes it bigger. */
export function LoftWindow({ onClose, onBuilt }: { onClose: () => void; onBuilt: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast(), { size } = state.loft, next = lofts[size]; if (!next) return null;
  const low = state.level < next.level, poor = state.coins < next.price, count = (k: number, kind: "car" | "item") => spotsOf(k).filter((x) => x.kind === kind).length, cars = count(size + 1, "car"), items = count(size + 1, "item");
  const buy = async () => { if (await act("buildLoft", { to: size + 1 }, "loft")) { onBuilt(); toast({ tone: "reward", title: size ? t("Lantai 2 bertambah luas", "The second floor has grown") : t("Lantai 2 selesai dibangun", "The second floor is ready"), detail: t("Tekan tempat kosong untuk memajang mobil atau barang.", "Press an empty place to put a car or a thing on show.") }); } };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={size ? t("Perluas lantai 2", "Expand the second floor") : t("Bangun lantai 2", "Build a second floor")}
      footer={<><Price amount={next.price} currency="coins" className="mr-auto text-lg" /><Button confirm={!low && !poor} disabled={low || poor} loading={pending === "loft"} onClick={buy}>{low ? <><Lock aria-hidden className="size-4" />{t(`Butuh level ${next.level}`, `Needs level ${next.level}`)}</> : poor ? t("Koin kurang", "Not enough coins") : size ? t("Perluas", "Expand") : t("Bangun", "Build")}</Button></>}>
      <div className="space-y-3">
        <div className="overflow-hidden rounded-md border-2 border-line bg-scene-ground py-1"><LoftPicture size={size + 1} state={state} /></div>
        <p className="wide flex flex-wrap items-center gap-2 text-lg">{size > 0 && <><span>{t(`${count(size, "car")} mobil`, `${count(size, "car")} cars`)}</span><ArrowRight aria-hidden className="size-5 text-accent" /><span className="sr-only">{t("menjadi", "to")}</span></>}<span className="text-accent">{t(`${cars} mobil dan ${items} pajangan`, `${cars} cars and ${items} displays`)}</span></p>
        <p>{size ? t("Mobil dan barang yang sudah dipajang tetap di tempatnya.", "The cars and things on show stay where they are.") : t("Ruang pamer di atas garasimu. Mobil dari gudang bisa dipajang di sini tanpa memakan tempat di bawah.", "A showroom on top of your garage. Show cars from storage here, without using space downstairs.")}</p>
        <p className="text-sm text-muted">{t("Lapak servis dan barang penghasil koin tetap di lantai 1.", "Work bays and things that earn coins stay on the first floor.")}</p>
      </div>
    </GameWindow>
  );
}
/** One place upstairs: what is on it, and what could be. */
export function SpotWindow({ spot: id, onClose, onCar, onShop }: { spot: string; onClose: () => void; onCar: (car: string) => void; onShop: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), spot = spotOf(state, id); if (!spot) return null;
  const on = state.loft.spots[id], big = spot.kind === "car", turn = on && (((on.turn + 90) % 360) as Place["turn"]);
  const where = (x: { id: string; place: Place | null }) => { const up = upstairs(state, x.id); return up ? t(`Lantai 2, tempat ${up.no}`, `Second floor, place ${up.no}`) : x.place ? t("Di lantai 1", "On the first floor") : t("Di gudang", "In storage"); };
  const rank = (x: { id: string; place: Place | null }) => (upstairs(state, x.id) ? 2 : x.place ? 1 : 0), picture = (x: State["cars"][number] | State["items"][number]) => "model" in x ? <CarStage model={x.model} paint={x.paint} rim={x.rim} fit={x.fit} /> : <ItemPicture item={x.item} />;
  const nameOf = (x: State["cars"][number] | State["items"][number]) => "model" in x ? cat.carModel(x.model).name : t(...cat.item(x.item).name);
  const mine = on && (big ? state.cars : state.items).find((x) => x.id === on.id), seen = new Set<string>();
  // Of twenty cones in storage one is enough to choose from.
  const list = (big ? state.cars.filter((c) => c.id !== on?.id) : state.items.filter((i) => i.id !== on?.id && forLoft(i.item))).map((x) => ({ x, r: rank(x) })).sort((a, b) => a.r - b.r).filter(({ x, r }) => { if ("model" in x) return true; const k = `${x.item}${r}`; return !seen.has(k) && !!seen.add(k); });
  const put = async (thing: string | null) => { if (await act("showUp", { spot: id, id: thing }, `up-${thing}`)) onClose(); };
  const card = (x: State["cars"][number] | State["items"][number]): ReactNode => { const out = !!tripOf(state, x.id); return (
    <li key={x.id}><button type="button" disabled={out || !!pending} onClick={() => put(x.id)} className="flex h-full w-full flex-col overflow-hidden rounded-md border-2 border-line bg-surface pb-2 text-center shadow-card hover:border-accent disabled:opacity-60 disabled:hover:border-line"><span className={clsx("block w-full", out && "grayscale")}>{picture(x)}</span><span className="mt-1.5 px-1 leading-5 font-bold">{nameOf(x)}</span><span className="px-1 text-sm text-muted">{out ? t("Sedang di jalan", "On the road") : where(x)}</span></button></li>); };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(...spotName(spot))}>
      {mine && on && <div className="mb-4 rounded-md bg-accent-soft p-3 sm:flex sm:items-center sm:gap-4"><div className="mx-auto w-44 shrink-0 overflow-hidden rounded-md">{picture(mine)}</div>
        <div className="grow max-sm:mt-2 max-sm:text-center"><p className="wide text-lg">{nameOf(mine)}</p><div className="mt-2 flex flex-wrap gap-2 max-sm:justify-center">
          {big && <Button size="sm" onClick={() => onCar(mine.id)}>{t("Buka mobil", "Open car")}</Button>}
          <Button size="sm" variant="secondary" loading={pending === `turn-${turn}`} onClick={() => act("turnUp", { spot: id, turn }, `turn-${turn}`)}><RotateCw aria-hidden className="size-4" />{t("Putar", "Rotate")}</Button>
          <Button size="sm" variant="secondary" loading={pending === "up-null"} onClick={() => put(null)}><Warehouse aria-hidden className="size-4" />{t("Ke gudang", "To storage")}</Button></div></div></div>}
      {list.length ? <><h3 className="wide mb-2 text-base">{mine ? t("Ganti dengan", "Swap for") : big ? t("Pilih mobil yang dipajang", "Pick a car to show") : t("Pilih barang yang dipajang", "Pick a thing to show")}</h3><ul className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3">{list.map(({ x }) => card(x))}</ul>{!big && <p className="mt-3 text-sm text-muted">{t("Lapak servis dan barang penghasil koin tetap di lantai 1.", "Work bays and things that earn coins stay on the first floor.")}</p>}</>
        : !mine && <EmptyState icon={PackageOpen} title={big ? t("Belum ada mobil lain", "No other car yet") : t("Belum ada barang pajangan", "Nothing to show yet")} action={big ? <Button onClick={onShop}>{t("Beli mobil", "Buy a car")}</Button> : undefined}>{big ? t("Beli mobil dulu, lalu pajang di sini.", "Buy a car first, then show it here.") : t("Beli barang lewat Tata, lalu pajang di sini.", "Buy something in Edit, then show it here.")}</EmptyState>}
    </GameWindow>
  );
}
