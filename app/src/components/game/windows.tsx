"use client";
import { Avatar } from "@/components/ui/avatar";
import clsx from "clsx";
import { CalendarCheck, Clock, Flag, Lock, Tag, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { CarStage } from "@/components/ui/car-stage";
import { BodyIcon, EngineIcon, GlassIcon, LampIcon, SpringIcon, PaintIcon, ParcelIcon, TireIcon, WheelIcon, WrenchIcon } from "@/components/ui/game-icons";
import { ColorPicker } from "@/components/ui/color-picker";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { formatAmount, formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { ProgressRow } from "@/components/ui/progress-row";
import { ShopCard, type ShopState } from "@/components/ui/shop-card";
import { useToast } from "@/components/ui/toast";
import * as cat from "@/game/catalog";
import { carPower, carWorth, dayOf, runStatus, dailyMissions, TUTORIAL_DONE, salePrice, tripOf, workersBusy } from "@/game/engine";
import { uid, useLang, type Lang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import type { Kind } from "./parts";

type Win = { onClose: () => void };
const closer = (f: () => void) => (open: boolean) => { if (!open) f(); };
export const classNames: Record<cat.CarClass, readonly [string, string]> = { street: ["Jalanan", "Street"], classic: ["Klasik", "Classic"], muscle: ["Muscle", "Muscle"], sport: ["Sport", "Sport"] };

/** S06. Pick a job, or look at the one that is running. */
export function JobsWindow({ bay, onClose }: Win & { bay: string }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow();
  const run = state.runs.find((r) => r.bay === bay), busy = workersBusy(state, now), cap = cat.workersAt(state.level), full = busy >= cap;
  if (run && runStatus(run, now) === "working") {
    const left = (run.endsAt - now) / 1000;
    return (
      <GameWindow open onOpenChange={closer(onClose)} size="sm" title={t(...cat.job(run.job).name)}
        footer={<Button variant="secondary" loading={pending === "rush"} disabled={state.credits < cat.RUSH_CREDITS} onClick={async () => { if (await act("finishNow", { run: run.id }, "rush")) onClose(); }}>{t("Selesaikan sekarang", "Finish now")} <Price amount={cat.RUSH_CREDITS} currency="credits" /></Button>}>
        <p className="text-muted">{t("Sisa waktu", "Time left")}</p>
        <p className="wide text-xl">{formatTime(left, lang)}</p>
        <p className="mt-3 flex items-center gap-2">{t("Bayaran", "Pay")} <Price amount={run.coins} currency="coins" /> <span className="text-sm text-muted">+{run.xp} XP</span></p>
        <p className="mt-2 text-sm text-muted">{t(`Ambil dalam ${formatTime((run.expiresAt - run.endsAt) / 1000, lang)} setelah selesai. Lewat dari itu, bayarannya hangus.`, `Collect within ${formatTime((run.expiresAt - run.endsAt) / 1000, lang)} after it finishes. After that the pay is lost.`)}</p>
      </GameWindow>
    );
  }
  return (
    <GameWindow open onOpenChange={closer(onClose)} title={t("Pilih pekerjaan", "Pick a job")}>
      <p className="mb-2 flex items-center gap-2 text-sm text-muted"><Users aria-hidden className="size-4" />{t(`${busy} dari ${cap} pekerja sibuk`, `${busy} of ${cap} workers busy`)}</p>
      {full && <p role="status" className="mb-2 rounded-md bg-warning-soft p-3 text-sm text-warning">{t("Semua pekerja sibuk. Tunggu satu selesai, atau naik level untuk menambah pekerja.", "All workers are busy. Wait for one to finish, or level up to get more.")}</p>}
      <ul>
        {cat.jobs.map((j) => {
          const locked = state.level < j.level, short = state.coins < j.cost, name = t(...j.name);
          return (
            <li key={j.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
              <WrenchIcon className={clsx("size-9 shrink-0", locked && "opacity-40 grayscale")} />
              <div className="min-w-0 grow">
                <p className="font-semibold">{name}</p>
                <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted"><span className="inline-flex items-center gap-1"><Clock aria-hidden className="size-4" />{formatTime(j.ms / 1000, lang)}</span><span>{t("Modal", "Costs")} {formatAmount(j.cost, lang)}</span><span>+{j.xp} XP</span></p>
              </div>
              <Price amount={j.coins} currency="coins" />
              {locked ? <p className="inline-flex w-24 shrink-0 items-center justify-end whitespace-nowrap gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {j.level}</p>
                : <Button size="sm" className="w-24" disabled={short || full || !!run} loading={pending === j.id} aria-label={short ? t(`${name}, koin kurang`, `${name}, not enough coins`) : t(`Mulai ${name}`, `Start ${name}`)} onClick={async () => { if (await act("startJob", { id: uid(), job: j.id, bay }, j.id)) onClose(); }}>{t("Mulai", "Start")}</Button>}
            </li>
          );
        })}
      </ul>
    </GameWindow>
  );
}

/** S07. */
export function CarWindow({ car, onClose, onPaint, onPart, onEngine, onRace, onDeliver }: Win & { car: string; onPaint: () => void; onPart: (kind: Kind) => void; onEngine: () => void; onRace: () => void; onDeliver: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(), [selling, setSelling] = useState(false), toast = useToast();
  const own = state.cars.find((c) => c.id === car); if (!own) return null;
  const m = cat.carModel(own.model), last = state.cars.length === 1, back = salePrice(carWorth(own)), power = carPower(own), trip = tripOf(state, car), out = !!trip && now < trip.endsAt, learning = state.tutorial < TUTORIAL_DONE;
  return (
    <GameWindow open onOpenChange={closer(onClose)} size="sm" title={m.name}>
      <CarStage tall model={own.model} paint={own.paint} rim={own.rim} fit={own.fit} label={m.name} className="mb-3 rounded-md" carClass="max-w-80" />
      <p className="text-center text-muted">{m.year} · {t(...classNames[m.class])} · {t(`Tenaga ${power}`, `${power} power`)}{!own.place && ` · ${t("di gudang", "in storage")}`}</p>
      {trip ? (
        <div className="mt-3 rounded-md bg-accent-soft p-3 text-center">
          <p className="flex items-center justify-center gap-2 font-bold"><ParcelIcon className="size-7" />{t(...cat.delivery(trip.delivery).name)}</p>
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
          <Button variant="secondary" onClick={onRace}><Flag aria-hidden className="size-5" />{t("Balapan", "Race")}</Button>
          <Button variant="ghost" className="col-span-2" disabled={last} onClick={() => setSelling(true)}><Tag aria-hidden className="size-5" />{last ? t("Mobil terakhir tidak bisa dijual", "Your last car cannot be sold") : t("Jual", "Sell")}</Button>
          {(learning || !own.place) && <p className="col-span-2 text-center text-sm text-muted">{learning ? t("Antar barang terbuka setelah panduan.", "Deliveries open after the tutorial.") : t("Taruh mobil ini di garasi dulu supaya bisa mengantar.", "Park this car in the garage before it can deliver.")}</p>}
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
          {same ? t("Pilih warna baru", "Pick a new color") : short ? (pay === "coins" ? t("Koin kurang", "Not enough coins") : t("Kredit kurang", "Not enough credits")) : t("Cat mobil", "Paint car")}</Button>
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

export const claimable = (s: ReturnType<typeof useGame>["state"], now: number) => {
  const d = dailyMissions(s, now);
  return cat.missions.filter((m) => !s.claimed.includes(m.id) && (s.counts[m.event] ?? 0) >= m.target).length + d.list.filter((x) => !x.claimed && x.done >= x.m.target).length + (d.all.ready && !d.all.claimed ? 1 : 0);
};
/** S15. */
export function MissionsWindow({ onClose }: Win) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), today = dailyMissions(state, now), three = today.list.filter((x) => x.claimed).length;
  const list = cat.missions.map((m) => ({ m, done: state.counts[m.event] ?? 0, claimed: state.claimed.includes(m.id) })), rank = (x: (typeof list)[number]) => (x.claimed ? 2 : x.done >= x.m.target ? 0 : 1);
  const left = list.filter((x) => !x.claimed);
  return (
    <GameWindow open onOpenChange={closer(onClose)} title={t("Misi", "Missions")}>
      <section aria-labelledby="today" className="mb-5 rounded-md border-2 border-accent bg-accent-soft px-3 pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3"><h3 id="today" className="wide text-lg text-accent">{t("Misi hari ini", "Today's missions")}</h3><p className="text-sm">{t(`Berganti dalam ${formatTime(Math.ceil((today.endsAt - now) / 60000) * 60, lang)}`, `New ones in ${formatTime(Math.ceil((today.endsAt - now) / 60000) * 60, lang)}`)}</p></div>
        <ul>{today.list.map(({ m, done, claimed, coins }) => (
          <ProgressRow key={m.id} title={t(...m.title)} progress={done} target={m.target} status={claimed ? "claimed" : done >= m.target ? "claimable" : "active"} claiming={pending === m.id} onClaim={() => act("claimToday", { mission: m.id }, m.id)} reward={<Price amount={coins} currency="coins" />} />))}
          <ProgressRow title={t("Bonus tiga misi", "All three bonus")} progress={three} target={3} status={today.all.claimed ? "claimed" : today.all.ready ? "claimable" : "active"} claiming={pending === "all"} onClaim={() => act("claimToday", { mission: "all" }, "all")} reward={<Price amount={cat.DAILY_ALL.credits} currency="credits" />} />
        </ul>
      </section>
      <h3 className="wide text-lg">{t("Misi tetap", "Long-term missions")}</h3>
      {!left.length && <EmptyState icon={CalendarCheck} title={t("Semua misi beres", "Every mission is done")}>{t("Misi baru menyusul. Sementara itu, kejar mobil berikutnya.", "New ones will follow. Until then, go for your next car.")}</EmptyState>}
      <ul>{list.sort((a, b) => rank(a) - rank(b)).map(({ m, done, claimed }) => (
        <ProgressRow key={m.id} title={t(...m.title)} progress={done} target={m.target} status={claimed ? "claimed" : done >= m.target ? "claimable" : "active"} claiming={pending === m.id} onClaim={() => act("claimMission", { mission: m.id }, m.id)}
          reward={<span className="flex gap-2"><Price amount={m.coins} currency="coins" />{m.credits && <Price amount={m.credits} currency="credits" />}</span>} />
      ))}</ul>
    </GameWindow>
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
export function SettingsWindow({ onClose }: Win) {
  const { state, reset, act } = useGame(), { t } = useLang(), [asking, setAsking] = useState(false);
  return (
    <GameWindow open onOpenChange={closer(onClose)} size="sm" title={t("Pengaturan", "Settings")}>
      <p className="flex items-center gap-3 font-semibold break-all"><Avatar look={state.avatar} crop="face" className="size-14 shrink-0 rounded-pill bg-sky" />{state.name}</p>
      <p className="mb-4 text-sm text-muted">{t("Progres tersimpan di browser ini saja. Menghapus data browser ikut menghapus garasimu.", "Progress is saved in this browser only. Clearing browser data also clears your garage.")}</p>
      <LanguageChoice />
      <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
        <Link href="/how-to-play" className="inline-flex h-11 items-center font-semibold text-accent underline">{t("Cara bermain", "How to play")}</Link>
        {state.tutorial < TUTORIAL_DONE && <Button variant="ghost" onClick={() => act("skipTutorial", {})}>{t("Lewati panduan", "Skip the tutorial")}</Button>}
      </div>
      {asking ? <div className="mt-4 rounded-md bg-danger-soft p-3"><p className="font-semibold">{t("Hapus garasi ini?", "Delete this garage?")}</p><p className="text-sm">{t("Semua mobil, koin, dan level hilang. Ini tidak bisa dibatalkan.", "All cars, coins and levels are lost. This cannot be undone.")}</p>
        <div className="mt-3 flex gap-2"><Button variant="secondary" onClick={() => setAsking(false)}>{t("Batal", "Cancel")}</Button><Button variant="danger" onClick={reset}>{t("Hapus garasi", "Delete garage")}</Button></div></div>
        : <Button variant="ghost" className="mt-2 -ml-4 text-danger" onClick={() => setAsking(true)}>{t("Hapus garasi dan mulai lagi", "Delete garage and start over")}</Button>}
    </GameWindow>
  );
}
