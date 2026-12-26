"use client";
import { Avatar } from "@/components/ui/avatar";
import clsx from "clsx";
import { Flag, Music, Tag, Volume2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { CarStage } from "@/components/ui/car-stage";
import { BodyIcon, EngineIcon, GlassIcon, LampIcon, MapIcon, SpringIcon, PaintIcon, ParcelIcon, TireIcon, WheelIcon } from "@/components/ui/game-icons";
import { ColorPicker } from "@/components/ui/color-picker";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { formatAmount, formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { ShopCard, type ShopState } from "@/components/ui/shop-card";
import { useToast } from "@/components/ui/toast";
import * as cat from "@/game/catalog";
import { carPower, carWorth, dayOf, TUTORIAL_DONE, salePrice, tripOf } from "@/game/engine";
import { uid, useLang, type Lang } from "@/game/i18n";
import { guest } from "@/game/people";
import { chooseSound, useSoundChoice } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { BackupButton, RestoreButton } from "./backup";
import type { Kind } from "./parts";

type Win = { onClose: () => void };
const closer = (f: () => void) => (open: boolean) => { if (!open) f(); };
export const classNames: Record<cat.CarClass, readonly [string, string]> = { street: ["Jalanan", "Street"], classic: ["Klasik", "Classic"], muscle: ["Muscle", "Muscle"], sport: ["Sport", "Sport"] };

/** S07. */
export function CarWindow({ car, onClose, onPaint, onPart, onEngine, onRace, onDeliver, onTour }: Win & { car: string; onPaint: () => void; onPart: (kind: Kind) => void; onEngine: () => void; onRace: () => void; onDeliver: () => void; onTour: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(), [selling, setSelling] = useState(false), toast = useToast();
  const own = state.cars.find((c) => c.id === car); if (!own) return null;
  const m = cat.carModel(own.model), last = state.cars.length === 1, back = salePrice(carWorth(own)), power = carPower(own), trip = tripOf(state, car), out = !!trip && now < trip.endsAt, learning = state.tutorial < TUTORIAL_DONE;
  return (
    <GameWindow open onOpenChange={closer(onClose)} size="sm" title={m.name}>
      <CarStage tall model={own.model} paint={own.paint} rim={own.rim} fit={own.fit} label={m.name} className="mb-3 rounded-md" carClass="max-w-80" />
      <p className="text-center text-muted">{m.year} · {t(...classNames[m.class])} · {t(`Tenaga ${power}`, `${power} power`)}{!own.place && ` · ${t("di gudang", "in storage")}`}</p>
      {trip ? (
        <div className="mt-3 rounded-md bg-accent-soft p-3 text-center">
          <p className="flex items-center justify-center gap-2 font-bold">{trip.ride ? <MapIcon className="size-7" /> : <ParcelIcon className="size-7" />}{t(...cat.delivery(trip.delivery).name)}</p>
          {trip.ride && <ul aria-label={t("Penumpang", "Passengers")} className="my-2 flex flex-wrap justify-center gap-1">{trip.ride.map(guest).map((g) => <li key={g.id}><Avatar look={g.look} crop="face" label={g.name} className="size-10 rounded-pill border-2 border-surface bg-sky" /></li>)}</ul>}
          <p role="status" className="mt-1">{out ? t(`Kembali dalam ${formatTime((trip.endsAt - now) / 1000, lang)}`, `Back in ${formatTime((trip.endsAt - now) / 1000, lang)}`) : t("Mobil sudah kembali", "The car is back")}</p>
          {out ? <p className="mt-1 flex items-center justify-center gap-2 text-sm">{t("Bayaran", "Pay")} <Price amount={trip.coins} currency="coins" /> +{trip.xp} XP</p>
            : <Button className="mt-3 w-full" loading={pending === trip.id} onClick={() => act("collectDelivery", { trip: trip.id }, trip.id)}>{t("Ambil bayaran", "Collect pay")} <Price amount={trip.coins} currency="coins" className="text-on-cta" /></Button>}
        </div>
      ) : selling ? (
        <div className="mt-4 rounded-md bg-danger-soft p-3">
          <p className="flex flex-wrap items-center gap-x-1 font-semibold">{t("Jual mobil ini seharga", "Sell this car for")} <Price amount={back} currency="coins" />?</p>
          <p className="text-sm">{t("Cat, part, dan mesinnya ikut terjual. Ini tidak bisa dibatalkan.", "Its paint, parts and engine go with it. This cannot be undone.")}</p>
          <div className="mt-3 flex gap-2"><Button variant="secondary" className="grow" onClick={() => setSelling(false)}>{t("Batal", "Cancel")}</Button>
            <Button variant="danger" className="grow" loading={pending === "sell"} onClick={async () => { if (await act("sellCar", { car }, "sell")) { onClose(); toast({ tone: "reward", title: t(`${m.name} terjual`, `${m.name} sold`), detail: t(`${formatAmount(back, lang)} koin masuk.`, `${formatAmount(back, lang)} coins added.`) }); } }}>{t("Jual mobil", "Sell car")}</Button></div>
        </div>
      ) : (
        <><div className="mt-4 grid grid-cols-4 gap-2">
          {([[PaintIcon, t("Cat", "Paint"), onPaint], [BodyIcon, t("Bodi", "Body"), () => onPart("body")], [GlassIcon, t("Kaca", "Windows"), () => onPart("glass")], [LampIcon, t("Lampu", "Lights"), () => onPart("lights")], [WheelIcon, t("Pelek", "Rims"), () => onPart("rims")], [TireIcon, t("Ban", "Tires"), () => onPart("tires")], [SpringIcon, t("Suspensi", "Ride"), () => onPart("suspension")], [EngineIcon, t("Mesin", "Engine"), onEngine]] as const).map(([Icon, name, open]) =>
            <Button key={name} className="h-18! flex-col gap-0.5! px-0! text-sm!" onClick={open}><Icon className="size-8" />{name}</Button>)}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button variant="secondary" disabled={learning || !own.place} onClick={onDeliver}><ParcelIcon className="size-6" />{t("Antar barang", "Deliveries")}</Button>
          <Button variant="secondary" disabled={learning || !own.place} onClick={onTour}><MapIcon className="size-6" />{t("Jalan-jalan", "Long trip")}</Button>
          <Button variant="secondary" className="col-span-2" onClick={onRace}><Flag aria-hidden className="size-5" />{t("Balapan", "Race")}</Button>
          <Button variant="ghost" className="col-span-2" disabled={last} onClick={() => setSelling(true)}><Tag aria-hidden className="size-5" />{last ? t("Mobil terakhir tidak bisa dijual", "Your last car cannot be sold") : t("Jual", "Sell")}</Button>
          {(learning || !own.place) && <p className="col-span-2 text-center text-sm text-muted">{learning ? t("Antar barang dan jalan-jalan terbuka setelah panduan.", "Deliveries and trips open after the tutorial.") : t("Taruh mobil ini di garasi dulu supaya bisa mengantar dan jalan-jalan.", "Park this car in the garage before it can go out.")}</p>}
        </div></>
      )}
    </GameWindow>
  );
}

/** S09, paint only. The preview is free; paying happens on the check button. */
export function PaintWindow({ car, onClose }: Win & { car: string }) {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast(), own = state.cars.find((c) => c.id === car);
  const [hex, setHex] = useState(own?.paint ?? "#c0c4c8"), [pay, setPay] = useState<"coins" | "credits">("coins");
  if (!own) return null;
  const free = state.tutorial === 2, price = cat.PAINT[pay], short = !free && state[pay] < price, same = hex === own.paint, name = cat.carModel(own.model).name;
  return (
    <GameWindow open onOpenChange={closer(onClose)} title={t(`Cat ${name}`, `Paint ${name}`)}
      footer={<>
        {free ? <p className="mr-auto font-semibold text-success">{t("Cat pertama gratis", "Your first coat is free")}</p> : (
          <fieldset className="mr-auto flex gap-4"><legend className="sr-only">{t("Bayar dengan", "Pay with")}</legend>
            {(["coins", "credits"] as const).map((c) => <label key={c} className="flex h-11 cursor-pointer items-center gap-2"><input type="radio" name="pay" className="size-5 accent-accent" checked={pay === c} onChange={() => setPay(c)} /><Price amount={cat.PAINT[c]} currency={c} /></label>)}
          </fieldset>)}
        <Button confirm disabled={same || short} loading={pending === "paint"} onClick={async () => { if (await act("paint", { car, hex, with: pay }, "paint")) { onClose(); toast({ tone: "reward", title: t("Cat baru sudah kering", "The new paint is dry") }); } }}>
          {same ? t("Pilih warna baru", "Pick a new color") : short ? (pay === "coins" ? t("Koin kurang", "Not enough coins") : t("Gems kurang", "Not enough gems")) : t("Cat mobil", "Paint car")}</Button>
      </>}>
      <div className="grid items-center gap-4 md:grid-cols-2"><CarStage model={own.model} paint={hex} rim={own.rim} fit={own.fit} label={t(`Pratinjau ${name}`, `Preview of ${name}`)} className="rounded-md" carClass="max-w-70 md:max-w-none" /><ColorPicker value={hex} onChange={setHex} /></div>
    </GameWindow>
  );
}

/** S08, with your own cars on the last tab so stored cars stay reachable. */
export function CarShop({ onClose, onCar }: Win & { onCar: (id: string) => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast();
  const buy = async (m: cat.CarModel) => {
    const id = uid(); if (!(await act("buyCar", { id, model: m.id }, m.id))) return;
    toast({ tone: "reward", title: t(`${m.name} jadi milikmu`, `${m.name} is yours`), detail: t("Mobil diparkir di tempat kosong. Kalau garasi penuh, mobil masuk gudang.", "It is parked in a free spot. If the garage is full, it goes to storage.") });
  };
  const card = (m: cat.CarModel) => {
    const own = state.cars.filter((c) => c.model === m.id).length;
    const st: ShopState = state.level < m.level ? { status: "locked", level: m.level } : pending === m.id ? { status: "buying" } : state.coins < m.price ? { status: "short", missing: m.price - state.coins } : { status: "available" };
    return <ShopCard key={m.id} name={m.name} detail={`${m.year} · ${t(`Tenaga ${m.power}`, `${m.power} power`)}${own ? ` · ${t(`Punya ${own}`, `${own} owned`)}` : ""}`} image={<CarStage model={m.id} paint={m.paint} />} price={m.price} currency="coins" state={st} onBuy={() => buy(m)} />;
  };
  const grid = "grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3";
  const shop = (list: cat.CarModel[]) => <div className={grid}>{list.map(card)}</div>;
  return (
    <GameWindow open onOpenChange={closer(onClose)} title={t("Toko mobil", "Car shop")} tabs={[
      { value: "all", label: t("Semua", "All"), content: shop(cat.cars) },
      ...(["street", "classic", "muscle", "sport"] as const).map((c) => ({ value: c, label: t(...classNames[c]), content: shop(cat.cars.filter((m) => m.class === c)) })),
      { value: "mine", label: t(`Mobilku (${state.cars.length})`, `My cars (${state.cars.length})`), content: (
        <ul className={grid}>{state.cars.map((c) => { const m = cat.carModel(c.model); return (
          <li key={c.id}><button type="button" onClick={() => onCar(c.id)} className="w-full overflow-hidden rounded-md border-2 border-line bg-surface pb-2 text-left shadow-card hover:border-accent"><CarStage model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} /><span className="block px-3 pt-2 leading-5 font-bold">{m.name}</span><span className="px-3 text-sm text-muted">{c.place ? t("Di garasi", "In the garage") : t("Di gudang", "In storage")}</span></button></li>); })}</ul>) },
    ]} />
  );
}

export const dailyReady = (s: ReturnType<typeof useGame>["state"], now: number) => s.daily.day !== dayOf(now);
/** S22. */
export function DailyWindow({ onClose }: Win) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000);
  const kept = state.daily.day === dayOf(now - 86_400_000), streak = kept ? state.daily.streak + 1 : 1, lost = !kept && state.daily.streak > 1;
  return (
    <GameWindow open onOpenChange={closer(onClose)} size="sm" title={t("Bonus harian", "Daily bonus")} footer={<Button loading={pending === "daily"} onClick={async () => { if (await act("claimDaily", {}, "daily")) onClose(); }}>{t(`Ambil ${cat.dailyCoins(streak)} koin`, `Claim ${cat.dailyCoins(streak)} coins`)}</Button>}>
      <p>{lost ? t("Kemarin terlewat, jadi hitungan mulai lagi dari hari pertama.", "You missed a day, so the count starts again at day one.") : streak === 1 ? t("Datang lagi besok, bonusnya naik setiap hari.", "Come back tomorrow, the bonus grows every day.") : t(`Sudah ${streak} hari berturut-turut.`, `${streak} days in a row.`)}</p>
      <ol className="mt-4 grid grid-cols-7 gap-1">{[1, 2, 3, 4, 5, 6, 7].map((d) => { const on = d === Math.min(streak, 7), past = d < streak; return (
        <li key={d} aria-current={on || undefined} className={clsx("rounded-md border py-2 text-center text-sm", on ? "border-accent bg-accent font-semibold text-on-accent" : past ? "border-line bg-success-soft text-success" : "border-line text-muted")}><span className="block text-xs"><span className="sr-only">{t("Hari", "Day")} </span>{d === 7 ? "7+" : d}</span>{formatAmount(cat.dailyCoins(d), lang)}</li>); })}</ol>
      <p className="mt-3 text-sm text-muted">{t("Hari berganti pukul 07.00 WIB (00.00 UTC).", "The day changes at 00:00 UTC.")}</p>
    </GameWindow>
  );
}

export function LanguageChoice() {
  const { lang, setLang, t } = useLang();
  return (
    <fieldset><legend className="mb-2 text-sm font-semibold">{t("Bahasa", "Language")}</legend>
      <div className="flex gap-4">{([["id", "Indonesia"], ["en", "English"]] as [Lang, string][]).map(([v, label]) => <label key={v} lang={v} className="flex h-11 cursor-pointer items-center gap-2"><input type="radio" name="lang" className="size-5 accent-accent" checked={lang === v} onChange={() => setLang(v)} />{label}</label>)}</div></fieldset>
  );
}
function SoundChoices() {
  const { t } = useLang(), sound = useSoundChoice();
  return (
    <fieldset className="mt-4"><legend className="wide mb-1.5 text-base">{t("Suara", "Sound")}</legend>
      <div className="flex flex-wrap gap-2">{([["music", t("Musik", "Music"), Music], ["effects", t("Efek suara", "Sound effects"), Volume2]] as const).map(([k, label, Icon]) => (
        <label key={k} className="flex h-11 cursor-pointer items-center gap-2 rounded-md border-2 border-line px-3 font-semibold select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
          <input type="checkbox" checked={sound[k]} onChange={(e) => chooseSound({ [k]: e.target.checked })} className="size-5 accent-accent" /><Icon aria-hidden className="size-5 text-accent" />{label}</label>))}</div>
    </fieldset>
  );
}
export function SettingsWindow({ onClose }: Win) {
  const { state, reset, restore, act } = useGame(), { t } = useLang(), [asking, setAsking] = useState(false);
  return (
    <GameWindow open onOpenChange={closer(onClose)} size="sm" title={t("Pengaturan", "Settings")}>
      <p className="flex items-center gap-3 font-semibold break-all"><Avatar look={state.avatar} crop="face" className="size-14 shrink-0 rounded-pill bg-sky" />{state.name}</p>
      <p className="mb-4 text-sm text-muted">{t("Progres tersimpan di browser ini saja. Menghapus data browser ikut menghapus garasimu.", "Progress is saved in this browser only. Clearing browser data also clears your garage.")}</p>
      <LanguageChoice />
      <SoundChoices />
      <section aria-labelledby="backup" className="mt-4 border-t border-line pt-4"><h3 id="backup" className="wide text-base">{t("Cadangan", "Backup")}</h3>
        <p className="mb-3 text-sm text-muted">{t("Simpan progresmu sebagai file, lalu pulihkan di browser atau perangkat lain.", "Save your progress as a file, then restore it in another browser or on another device.")}</p>
        <div className="flex flex-wrap gap-2"><BackupButton /><RestoreButton variant="secondary" label={t("Pulihkan", "Restore")} replaces={state} onRestore={async (s) => { const ok = await restore(s); if (ok) onClose(); return ok; }} /></div></section>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
        <Link href="/how-to-play" className="inline-flex h-11 items-center font-semibold text-accent underline">{t("Cara bermain", "How to play")}</Link>
        <Link href="/versions" className="ml-3 inline-flex h-11 items-center font-semibold text-accent underline">{t("Riwayat versi", "Version history")}</Link>
        {state.tutorial < TUTORIAL_DONE && <Button variant="ghost" onClick={() => act("skipTutorial", {})}>{t("Lewati panduan", "Skip the tutorial")}</Button>}
      </div>
      {asking ? <div className="mt-4 rounded-md bg-danger-soft p-3"><p className="font-semibold">{t("Hapus garasi ini?", "Delete this garage?")}</p><p className="text-sm">{t("Semua mobil, koin, dan level hilang. Ini tidak bisa dibatalkan.", "All cars, coins and levels are lost. This cannot be undone.")}</p>
        <div className="mt-3 flex gap-2"><Button variant="secondary" onClick={() => setAsking(false)}>{t("Batal", "Cancel")}</Button><Button variant="danger" onClick={reset}>{t("Hapus garasi", "Delete garage")}</Button></div></div>
        : <Button variant="ghost" className="mt-2 -ml-4 text-danger" onClick={() => setAsking(true)}>{t("Hapus garasi dan mulai lagi", "Delete garage and start over")}</Button>}
    </GameWindow>
  );
}
