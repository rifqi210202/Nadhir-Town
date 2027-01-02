"use client";
import { Avatar } from "@/components/ui/avatar";
import { Portrait } from "@/components/ui/portrait";
import clsx from "clsx";
import { ChevronRight, Flag, Music, Tag, Volume2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { CarStage } from "@/components/ui/car-stage";
import { BodyIcon, Car3dIcon, EngineIcon, GlassIcon, LampIcon, LiveryIcon, MapIcon, MarketIcon, SpringIcon, PaintIcon, ParcelIcon, PlateIcon, RentIcon, SpongeIcon, AudioIcon, InteriorIcon, VoltIcon, TireIcon, WheelIcon, WrenchIcon } from "@/components/ui/game-icons";
import { ColorPicker } from "@/components/ui/color-picker";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { formatAmount, formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { ShopCard, type ShopState } from "@/components/ui/shop-card";
import { useToast } from "@/components/ui/toast";
import { RarityBadge } from "@/components/ui/rarity-badge";
import { upstairs } from "@/game/loft";
import { INSURE } from "@/game/insure";
import { usePolicyText } from "./insure-window";
import { InsureIcon } from "@/components/ui/game-icons";
import * as cat from "@/game/catalog";
import { isElectric } from "@/game/charge";
import { carStop, carPower, sellsFor, dayOf, marketPays, TUTORIAL_DONE, salePrice, tripOf } from "@/game/engine";
import { uid, useLang, type Lang } from "@/game/i18n";
import { member } from "@/game/kopdar";
import type { LandId } from "@/game/land";
import { LandShelf } from "./plot-window";
import { guest } from "@/game/people";
import { RENT } from "@/game/rent";
import { chooseSound, useSongs, useSoundChoice } from "@/game/sound";
import { ScreenChoices } from "./screen-tools";
import { standing } from "@/game/land";
import { glowName, glowOf, VOLT } from "@/game/volt";
import { AUDIO, soundName, soundOf } from "@/game/audio";
import { comfortName, comfortOf, INTERIOR } from "@/game/interior";
import { useGame, useNow } from "@/game/store";
import { canWash, dirtLevel, washPay } from "@/game/wash";
import { EngineWork } from "./engine-parts";
import { CarCare } from "./car-care";
import { chapters } from "@/game/story";
import { useCollect } from "./rent-window";
import { BackupButton, RestoreButton } from "./backup";
import type { Kind } from "./parts";

type Win = { onClose: () => void };
const closer = (f: () => void) => (open: boolean) => { if (!open) f(); };
export const classNames: Record<cat.CarClass, readonly [string, string]> = { street: ["Jalanan", "Street"], classic: ["Klasik", "Classic"], muscle: ["Muscle", "Muscle"], sport: ["Sport", "Sport"] };

/** S07. */
export function CarWindow({ onInsure, car, onClose, onPaint, onLivery, onPlate, onPart, onEngine, onRace, onDeliver, onTour, onLook, onCare, onWash, onAudio, onInterior, onLamps, onMarket, onRent }: Win & { onAudio: () => void; onInterior: () => void; onLamps: () => void; onInsure: () => void; onRent: () => void; onWash: () => void; car: string; onMarket: () => void; onLook: () => void; onCare: () => void; onPaint: () => void; onLivery: () => void; onPlate: () => void; onPart: (kind: Kind) => void; onEngine: () => void; onRace: () => void; onDeliver: () => void; onTour: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(), [selling, setSelling] = useState(false), toast = useToast(), collect = useCollect(), say = usePolicyText();
  const own = state.cars.find((c) => c.id === car); if (!own) return null;
  const m = cat.carModel(own.model), last = state.cars.length === 1, back = sellsFor(own), offer = marketPays(state, own, now), power = carPower(own), trip = tripOf(state, car), out = !!trip && now < trip.endsAt, learning = state.tutorial < TUTORIAL_DONE;
  const policy = say(own, now), dirty = canWash(own), washable = dirty && !learning && !["trip", "bet", "pump", "workshop"].includes(carStop(state, own, now) ?? "");
  return (
    <GameWindow open onOpenChange={closer(onClose)} size="md" title={m.name}>
      <div className="short:grid short:grid-cols-[1fr_1.3fr] short:items-start short:gap-3"><div className="short:sticky short:top-0">
      <div className="relative"><CarStage tall model={own.model} paint={own.paint} rim={own.rim} fit={own.fit} dirt={dirtLevel(own)} label={m.name} className="mb-3 rounded-md short:mb-1.5" carClass="max-w-80 short:max-w-[calc((100dvh-8.5rem)*1.3)]" />
        {washable && <Button className="absolute right-2 bottom-5" onClick={onWash}><SpongeIcon className="size-7" />{t("Cuci", "Wash")} <Price amount={washPay(own, state.level).coins} currency="coins" className="text-on-cta" /></Button>}</div>
      <div className="mb-1 flex justify-center"><RarityBadge rarity={m.rarity} /></div>
      <p className="text-center text-muted">{m.year} · {t(...classNames[m.class])} · {t(`Tenaga ${power} HP`, `${power} HP`)}{!own.place && ` · ${upstairs(state, own.id) ? t("di lantai 2", "on the second floor") : t("di gudang", "in storage")}`}</p>
      </div><div className="min-w-0 short:[&>*:first-child]:mt-0">
      {trip ? (
        <div className="mt-3 rounded-md bg-accent-soft p-3 text-center">
          <p className="flex items-center justify-center gap-2 font-bold">{trip.rent ? <RentIcon className="size-7" /> : trip.ride || trip.convoy ? <MapIcon className="size-7" /> : <ParcelIcon className="size-7" />}{t(...cat.delivery(trip.delivery).name)}</p>
          {trip.rent && <p className="my-2 flex items-center justify-center gap-2"><Avatar look={member(trip.rent.who).look} crop="face" className="size-12 rounded-pill border-2 border-surface bg-sky" />{member(trip.rent.who).name}</p>}
          {trip.convoy && <p className="my-2 flex items-center justify-center gap-2 font-semibold"><span className="flex -space-x-2">{trip.convoy.friends.map((id) => <Avatar key={id} look={member(id).look} crop="face" label={member(id).name} className="size-10 rounded-pill border-2 border-surface bg-sky" />)}</span>{t(...chapters.find((c) => c.place === trip.convoy!.town)!.town)}</p>}
          {trip.ride && <ul aria-label={t("Penumpang", "Passengers")} className="my-2 flex flex-wrap justify-center gap-1">{trip.ride.map(guest).map((g) => <li key={g.id}><Avatar look={g.look} crop="face" label={g.name} className="size-10 rounded-pill border-2 border-surface bg-sky" /></li>)}</ul>}
          <p role="status" className="mt-1">{out ? t(`Kembali dalam ${formatTime((trip.endsAt - now) / 1000, lang)}`, `Back in ${formatTime((trip.endsAt - now) / 1000, lang)}`) : t("Mobil sudah kembali", "The car is back")}</p>
          {out ? <p className="mt-1 flex items-center justify-center gap-2 text-sm">{t("Bayaran", "Pay")} <Price amount={trip.coins} currency="coins" /> +{trip.xp} XP</p>
            : <Button className="mt-3 w-full" loading={pending === trip.id} onClick={() => collect(trip)}>{t("Ambil bayaran", "Collect pay")} <Price amount={trip.coins} currency="coins" className="text-on-cta" /></Button>}
        </div>
      ) : selling ? (
        <div className="mt-4 rounded-md bg-danger-soft p-3">
          <p className="flex flex-wrap items-center gap-x-1 font-semibold">{t("Jual mobil ini seharga", "Sell this car for")} <Price amount={back} currency="coins" />?</p>
          <p className="text-sm">{t("Cat, part, dan mesinnya ikut terjual. Ini tidak bisa dibatalkan.", "Its paint, parts and engine go with it. This cannot be undone.")}</p>
          {!learning && <button type="button" onClick={onMarket} className="mt-2 flex min-h-11 w-full flex-wrap items-center gap-x-2 rounded-md border-2 border-accent bg-surface px-3 text-left font-semibold hover:bg-accent-soft"><MarketIcon className="size-8" />{t("Pasar mobil membayar", "The car market pays")}<span className="ml-auto flex gap-2">{offer.credits > 0 && <Price amount={offer.credits} currency="credits" />}{offer.coins > 0 && <Price amount={offer.coins} currency="coins" />}</span></button>}
          <div className="mt-3 flex gap-2"><Button variant="secondary" className="grow" onClick={() => setSelling(false)}>{t("Batal", "Cancel")}</Button>
            <Button variant="danger" className="grow" loading={pending === "sell"} onClick={async () => { if (await act("sellCar", { car }, "sell")) { onClose(); toast({ tone: "reward", title: t(`${m.name} terjual`, `${m.name} sold`), detail: t(`${formatAmount(back, lang)} koin masuk.`, `${formatAmount(back, lang)} coins added.`) }); } }}>{t("Jual mobil", "Sell car")}</Button></div>
        </div>
      ) : (
        <><div className="mt-3"><EngineWork car={own} /><CarCare car={own} />{state.level >= INSURE.level && !learning && !own.hit && <button type="button" onClick={onInsure} className="mb-3 flex min-h-11 w-full items-center gap-2 rounded-md border-2 border-line bg-surface px-3 py-1 text-left hover:border-accent hover:bg-accent-soft"><InsureIcon className="size-8 shrink-0" /><span className="min-w-0 grow leading-5"><b className="block">{t("Asuransi", "Insurance")}</b><span className="block text-sm text-muted">{policy ? `${policy.name}, ${policy.left}` : t("Belum diasuransikan", "Not insured")}</span></span><ChevronRight aria-hidden className="size-5 shrink-0" /></button>}{/* Side by side, so that the round of buttons below stays in view on a phone on its side. */}{!learning && <div className="mb-3 flex flex-wrap gap-2 empty:hidden [&>*]:basis-36!">{standing(state, "audio", now) && state.level >= AUDIO.level && <button type="button" onClick={onAudio} className="flex min-h-11 min-w-0 grow basis-0 items-center gap-2 rounded-md border-2 border-line bg-surface px-2 py-1 text-left hover:border-accent hover:bg-accent-soft"><AudioIcon className="size-8 shrink-0" /><span className="min-w-0 grow leading-5"><b className="block">Audio <span className="font-normal text-muted">{soundOf(own.audio)}/100</span></b><span className="block text-sm text-muted">{t(...soundName(soundOf(own.audio)))}</span></span></button>}{standing(state, "interior", now) && state.level >= INTERIOR.level && <button type="button" onClick={onInterior} className="flex min-h-11 min-w-0 grow basis-0 items-center gap-2 rounded-md border-2 border-line bg-surface px-2 py-1 text-left hover:border-accent hover:bg-accent-soft"><InteriorIcon className="size-8 shrink-0" /><span className="min-w-0 grow leading-5"><b className="block">Interior <span className="font-normal text-muted">{comfortOf(own.interior)}/100</span></b><span className="block text-sm text-muted">{t(...comfortName(comfortOf(own.interior)))}</span></span></button>}{standing(state, "volt", now) && state.level >= VOLT.level && <button type="button" onClick={onLamps} className="flex min-h-11 min-w-0 grow basis-0 items-center gap-2 rounded-md border-2 border-line bg-surface px-2 py-1 text-left hover:border-accent hover:bg-accent-soft"><VoltIcon className="size-8 shrink-0" /><span className="min-w-0 grow leading-5"><b className="block">{t("Lampu", "Lamps")} <span className="font-normal text-muted">{glowOf(own.lamps)}/100</span></b><span className="block text-sm text-muted">{t(...glowName(glowOf(own.lamps)))}</span></span></button>}</div>}</div><div className="grid grid-cols-4 gap-2">
          {([[PaintIcon, t("Cat", "Paint"), onPaint], [BodyIcon, t("Bodi", "Body"), () => onPart("body")], [GlassIcon, t("Kaca", "Windows"), () => onPart("glass")], [LampIcon, t("Lampu", "Lights"), () => onPart("lights")], [WheelIcon, t("Pelek", "Rims"), () => onPart("rims")], [TireIcon, t("Ban", "Tires"), () => onPart("tires")], [SpringIcon, t("Suspensi", "Ride"), () => onPart("suspension")], [EngineIcon, t("Mesin", "Engine"), onEngine]] as const).map(([Icon, name, open]) =>
            <Button key={name} className="h-18! flex-col gap-0.5! px-0! text-sm! short:h-15! short:gap-0!" onClick={open}><Icon className="size-8" />{name}</Button>)}
          <Button className="col-span-2 px-2!" disabled={!cat.wearsLivery(m.id)} onClick={onLivery}><LiveryIcon className="size-8" />Livery</Button>
          <Button className="col-span-2 px-2!" onClick={onPlate}><PlateIcon className="size-8" />{t("Pelat nomor", "Number plate")}</Button>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button variant="secondary" disabled={learning || !own.place} onClick={onDeliver}><ParcelIcon className="size-6" />{t("Antar barang", "Deliveries")}</Button>
          <Button variant="secondary" disabled={learning || !own.place} onClick={onTour}><MapIcon className="size-6" />{t("Jalan-jalan", "Long trip")}</Button>
          <Button variant="secondary" onClick={onRace}><Flag aria-hidden className="size-5" />{t("Balapan", "Race")}</Button>
          <Button variant="secondary" onClick={onLook}><Car3dIcon className="size-6" />{t("Lihat 3D", "See in 3D")}</Button>
          <Button variant="secondary" className="px-2!" onClick={onCare}><WrenchIcon className="size-6" />{isElectric(own) ? t("Baterai dan servis", "Battery, service") : t("Bensin dan servis", "Fuel, service")}</Button>
          <Button variant="secondary" disabled={!washable} onClick={onWash}><SpongeIcon className="size-6" />{dirty ? t("Cuci mobil", "Wash car") : t("Masih bersih", "Still clean")}</Button>
          <Button variant="secondary" className={clsx(last && "col-span-2")} disabled={learning || state.level < RENT.level} onClick={onRent}><RentIcon className="size-6" />{state.level < RENT.level ? t(`Sewakan, level ${RENT.level}`, `Rent out, level ${RENT.level}`) : t("Sewakan", "Rent out")}</Button>
          <Button variant="ghost" className={clsx(last && "col-span-2")} disabled={last} onClick={() => setSelling(true)}><Tag aria-hidden className="size-5" />{last ? t("Mobil terakhir tidak bisa dijual", "Your last car cannot be sold") : t("Jual", "Sell")}</Button>
          {(learning || !own.place) && <p className="col-span-2 text-center text-sm text-muted">{learning ? t("Antar barang dan jalan-jalan terbuka setelah panduan.", "Deliveries and trips open after the tutorial.") : t("Taruh mobil ini di garasi dulu supaya bisa mengantar dan jalan-jalan.", "Park this car in the garage before it can go out.")}</p>}
        </div></>
      )}</div></div>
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
      <div className="grid items-center gap-4 md:grid-cols-2"><CarStage model={own.model} paint={hex} rim={own.rim} fit={own.fit} label={t(`Pratinjau ${name}`, `Preview of ${name}`)} className="rounded-md" carClass="max-w-70 md:max-w-none" /><div><ColorPicker value={hex} onChange={setHex} />{own.fit?.livery && <p className="mt-3 text-sm text-muted">{t("Mobil ini memakai livery, jadi catnya hanya terlihat di bagian yang tidak tertutup.", "This car wears a livery, so the paint only shows where the livery leaves it free.")}</p>}</div></div>
    </GameWindow>
  );
}

/** S08 and S143, with the land for your businesses, and your own cars on the last tab so stored cars stay reachable. */
export function CarShop({ tab, onClose, onCar, onMarket, onMap }: Win & { /** The shelf it opens on. */ tab?: string; /** Shows a business of yours on the map. */ onMap: (id: LandId) => void; onMarket: () => void; onCar: (id: string) => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast();
  const buy = async (m: cat.CarModel) => {
    const id = uid(); if (!(await act("buyCar", { id, model: m.id }, m.id))) return;
    toast({ tone: "reward", title: t(`${m.name} jadi milikmu`, `${m.name} is yours`), detail: t("Mobil diparkir di tempat kosong. Kalau garasi penuh, mobil masuk gudang.", "It is parked in a free spot. If the garage is full, it goes to storage.") });
  };
  const card = (m: cat.CarModel) => {
    const own = state.cars.filter((c) => c.model === m.id).length;
    const st: ShopState = state.level < m.level ? { status: "locked", level: m.level } : pending === m.id ? { status: "buying" } : state.coins < m.price ? { status: "short", missing: m.price - state.coins } : { status: "available" };
    return <ShopCard key={m.id} badge={<RarityBadge rarity={m.rarity} />} name={m.name} detail={`${m.year} · ${t(`Tenaga ${m.power} HP`, `${m.power} HP`)} · ${t(`Tangki ${m.tank}`, `Tank ${m.tank}`)}${own ? ` · ${t(`Punya ${own}`, `${own} owned`)}` : ""}`} image={<CarStage model={m.id} paint={m.paint} />} price={m.price} currency="coins" state={st} onBuy={() => buy(m)} />;
  };
  const grid = "grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3 short:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] short:gap-2";
  const shop = (list: cat.CarModel[]) => <div className={grid}>{list.map(card)}</div>;
  return (
    <GameWindow open onOpenChange={closer(onClose)} title={t("Toko", "Shop")} footer={state.tutorial < TUTORIAL_DONE ? undefined : <><p className="mr-auto text-sm">{t("Harga di toko selalu tetap. Di pasar bisa lebih murah.", "Shop prices never change. The market can be cheaper.")}</p><Button size="sm" variant="secondary" onClick={onMarket}><MarketIcon className="size-7" />{t("Pasar mobil", "Car market")}</Button></>} defaultTab={tab} tabs={[
      { value: "all", label: t("Semua", "All"), content: shop(cat.cars) },
      ...(state.tutorial < TUTORIAL_DONE ? [] : [{ value: "land", label: t("Lahan usaha", "Land"), content: <LandShelf onMap={onMap} /> }]),
      ...(["street", "classic", "muscle", "sport"] as const).map((c) => ({ value: c, label: t(...classNames[c]), content: shop(cat.cars.filter((m) => m.class === c)) })),
      { value: "mine", label: t(`Mobilku (${state.cars.length})`, `My cars (${state.cars.length})`), content: (
        <ul className={grid}>{state.cars.map((c) => { const m = cat.carModel(c.model); return (
          <li key={c.id}><button type="button" onClick={() => onCar(c.id)} className="w-full overflow-hidden rounded-md border-2 border-line bg-surface pb-2 text-left shadow-card hover:border-accent"><span className="relative block"><CarStage model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} /><RarityBadge rarity={m.rarity} className="absolute top-1.5 left-1.5" /></span><span className="block px-3 pt-2 leading-5 font-bold">{m.name}</span><span className="px-3 text-sm text-muted">{c.place ? t("Di garasi", "In the garage") : t("Di gudang", "In storage")}</span></button></li>); })}</ul>) },
    ]} />
  );
}

export function LanguageChoice() {
  const { lang, setLang, t } = useLang();
  return (
    <fieldset><legend className="mb-2 text-sm font-semibold">{t("Bahasa", "Language")}</legend>
      <div className="flex gap-4">{([["id", "Indonesia"], ["en", "English"]] as [Lang, string][]).map(([v, label]) => <label key={v} lang={v} className="flex h-11 cursor-pointer items-center gap-2"><input type="radio" name="lang" className="size-5 accent-accent" checked={lang === v} onChange={() => setLang(v)} />{label}</label>)}</div></fieldset>
  );
}
function SoundChoices({ onMusic }: { onMusic: () => void }) {
  const { t } = useLang(), sound = useSoundChoice(), own = useSongs()?.find((s) => s.id === sound.song);
  return (
    <fieldset className="mt-4"><legend className="wide mb-1.5 text-base">{t("Suara", "Sound")}</legend>
      <div className="flex flex-wrap gap-2">{([["music", t("Musik", "Music"), Music], ["effects", t("Efek suara", "Sound effects"), Volume2]] as const).map(([k, label, Icon]) => (
        <label key={k} className="flex h-11 cursor-pointer items-center gap-2 rounded-md border-2 border-line px-3 font-semibold select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
          <input type="checkbox" checked={sound[k]} onChange={(e) => chooseSound({ [k]: e.target.checked })} className="size-5 accent-accent" /><Icon aria-hidden className="size-5 text-accent" />{label}</label>))}</div>
      <div className="mt-2 flex items-center gap-3 rounded-md bg-surface-sunken p-2 pl-3"><p className="min-w-0 flex-1 leading-5"><span className="block text-sm text-muted">{t("Lagu", "Song")}</span><span className="line-clamp-2 font-semibold wrap-anywhere">{own?.name ?? t("Lagu bawaan game", "The game's own tunes")}</span></p>
        <Button size="sm" variant="secondary" onClick={onMusic}>{t("Ganti lagu", "Change song")}</Button></div>
    </fieldset>
  );
}
export function SettingsWindow({ onClose, onMusic }: Win & { onMusic: () => void }) {
  const { state, reset, restore, act } = useGame(), { t } = useLang(), [asking, setAsking] = useState(false);
  return (
    <GameWindow open onOpenChange={closer(onClose)} size="sm" title={t("Pengaturan", "Settings")}>
      <p className="flex items-center gap-3 font-semibold break-all"><Portrait who={state} className="mx-1 size-14" />{state.name}</p>
      <p className="mb-4 text-sm text-muted">{t("Progres tersimpan di browser ini saja. Menghapus data browser ikut menghapus garasimu.", "Progress is saved in this browser only. Clearing browser data also clears your garage.")}</p>
      <LanguageChoice />
      <SoundChoices onMusic={onMusic} />
      <ScreenChoices />
      <section aria-labelledby="backup" className="mt-4 border-t border-line pt-4"><h3 id="backup" className="wide text-base">{t("Cadangan", "Backup")}</h3>
        <p className="mb-3 text-sm text-muted">{t("Simpan progresmu sebagai file, lalu pulihkan di browser atau perangkat lain.", "Save your progress as a file, then restore it in another browser or on another device.")}</p>
        <div className="flex flex-wrap gap-2"><BackupButton /><RestoreButton variant="secondary" label={t("Pulihkan", "Restore")} replaces={state} onRestore={async (s, p) => { const ok = await restore(s, p); if (ok) onClose(); return ok; }} /></div></section>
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
