"use client";
import clsx from "clsx";
import { Check, Clock, Lock, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { Mascot, TowerPicture } from "@/components/ui/insure-art";
import * as cat from "@/game/catalog";
import { inShop, TUTORIAL_DONE, type OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { calmNext, canInsure, companies, company, covered, hits, INSURE, premium, terms, valueFor, type Company, type Days } from "@/game/insure";
import { useGame, useNow } from "@/game/store";
import { HitPanel } from "./hit-panel";

const nameOf = (c: OwnedCar) => cat.carModel(c.model).name;
/** Who insures this car and for how long, in a few words. */
export function usePolicyText() {
  const { t } = useLang();
  return (c: OwnedCar, now: number) => { const p = covered(c, now); if (!p) return null; const days = Math.ceil((p.until - now) / 86_400_000); return { name: company(p.co).name, left: t(`${days} hari lagi`, `${days} ${days === 1 ? "day" : "days"} left`) }; };
}

/** One company: what it covers, what it asks, and what it costs for the car that was picked. */
function Offer({ co, car, days, now }: { co: Company; car: OwnedCar; days: Days; now: number }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), low = state.level < co.level, p = covered(car, now), mine = p?.co === co.id, open = canInsure(car, now) && !car.hit, price = premium(car, co, days), poor = state.coins < price;
  return (
    <li data-company={co.id} data-mine={mine} className={clsx("flex flex-col overflow-hidden rounded-lg border-3 bg-surface shadow-card", low && "opacity-75")} style={{ borderColor: co.color }}>
      <div className="flex items-center gap-2 px-3 pt-2" style={{ background: `linear-gradient(${co.color}33, transparent)` }}><Mascot id={co.id} className={clsx("w-24 shrink-0 short:w-20", low && "grayscale")} /><div className="min-w-0 grow"><h4 className="leading-5 font-bold">{co.name}</h4><p className="text-sm leading-4 font-semibold">{t(...co.kind)}</p><p className="mt-1 text-sm leading-4 text-muted">{t(...co.says)}</p></div></div>
      <div className="flex grow flex-col gap-2 p-3 pt-2">
        <ul aria-label={t("Yang ditanggung", "What it covers")} className="flex flex-wrap gap-1">{hits.map((h) => { const on = co.covers.includes(h.id); return <li key={h.id} className={clsx("flex items-center gap-0.5 rounded-pill px-2 text-xs leading-5 font-semibold", on ? "bg-success-soft" : "bg-surface-sunken text-muted line-through")}>{on ? <Check aria-hidden className="size-3" strokeWidth={4} /> : <X aria-hidden className="size-3" strokeWidth={3} />}{t(...h.name)}{!on && <span className="sr-only">{t(", tidak ditanggung", ", not covered")}</span>}</li>; })}</ul>
        <dl className="grid grid-cols-3 gap-1 text-center text-xs">{([[t("Kamu bayar", "You pay"), co.own ? `${co.own * 100}%` : t("Tidak ada", "Nothing")], [t("Lama klaim", "Claim takes"), formatTime(co.ms / 1000, lang)], [t("Batas klaim", "Claims"), `${co.claims}×`]] as const).map(([k, v]) => <div key={k} className="rounded-md bg-surface-sunken px-1 py-1"><dt className="text-muted">{k}</dt><dd className="text-sm font-bold">{v}</dd></div>)}</dl>
        {co.extra && <p className="text-sm font-semibold">{t(`Setiap klaim ditambah uang jajan ${co.extra * 100}% dari ongkos bengkel.`, `Every claim brings pocket money: ${co.extra * 100}% of the bill.`)}</p>}
        <div className="mt-auto">{low ? <p className="flex items-center justify-center gap-1.5 rounded-md bg-surface-sunken py-2 text-sm font-bold"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${co.level}`, `Opens at level ${co.level}`)}</p>
          : mine && !open ? <p className="flex items-center justify-center gap-1.5 rounded-md bg-success-soft py-2 text-sm font-bold"><Check aria-hidden className="size-4" strokeWidth={3.5} />{t("Asuransi mobil ini", "Insures this car")}</p>
          : <Button size="sm" className="w-full" disabled={!open || poor} loading={pending === `insure-${co.id}`} aria-label={t(`${mine ? "Perpanjang" : "Pilih"} ${co.name}, ${price} koin untuk ${days} hari`, `${mine ? "Renew" : "Choose"} ${co.name}, ${price} coins for ${days} days`)} onClick={() => act("insureCar", { car: car.id, co: co.id, days }, `insure-${co.id}`)}>{poor && open ? t("Koin kurang", "Not enough coins") : mine ? t("Perpanjang", "Renew") : t("Pilih", "Choose")}<Price amount={price} currency="coins" className={open && !poor ? "text-on-cta!" : undefined} /></Button>}</div>
      </div>
    </li>
  );
}

/** S148. Insurance Tower: six companies, your cars, and what happened to them. It belongs to other people, so there is nothing to build or to earn here. */
export function InsureWindow({ car, onClose }: { car?: string; onClose: () => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), say = usePolicyText(), [pick, setPick] = useState(car ?? state.cars.find((c) => c.hit)?.id ?? state.cars.find((c) => !covered(c, now))?.id ?? state.cars[0].id), [days, setDays] = useState<Days>(7), title = t("Menara Asuransi", "Insurance Tower"), own = state.cars.find((c) => c.id === pick) ?? state.cars[0];
  if (state.tutorial < TUTORIAL_DONE || state.level < INSURE.level) return <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={title}><p className="flex items-center justify-center gap-1.5 py-8 text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${INSURE.level}`, `Opens at level ${INSURE.level}`)}</p></GameWindow>;
  const p = covered(own, now), text = say(own, now), calm = calmNext(own), a = state.insure, shop = inShop(own, now);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={title}>
      <TowerPicture />
      <h3 className="mt-3 mb-1 text-lg font-bold">{t("Mobil yang mau diasuransikan", "The car to insure")}</h3>
      <fieldset className="min-w-0"><legend className="sr-only">{t("Pilih mobil", "Pick a car")}</legend><div className="-mx-1 flex gap-2 overflow-x-auto px-1 pt-1 pb-2">{state.cars.map((c) => { const x = say(c, now); return (
        <label key={c.id} data-car={c.id} className="relative w-34 shrink-0 cursor-pointer rounded-md border-2 border-line bg-surface px-1.5 pb-1.5 text-center select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:-outline-offset-4 has-focus-visible:outline-accent">
          <input type="radio" name="insure" className="sr-only top-6 left-6" checked={own.id === c.id} onChange={() => setPick(c.id)} /><CarSprite model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} className="w-full" /><span className="block truncate text-sm leading-5 font-bold">{nameOf(c)}</span>
          <span className={clsx("block text-xs leading-4 font-semibold", c.hit ? "text-danger" : x ? "text-success" : "text-muted")}>{c.hit ? t("Rusak", "Damaged") : x ? <>{x.name}<br />{x.left}</> : t("Belum diasuransikan", "Not insured")}</span></label>); })}</div></fieldset>
      <HitPanel car={own} title={nameOf(own)} />
      {shop?.what === "fix" && <p className="mb-3 flex items-center gap-2 rounded-md bg-accent-soft px-3 py-2 font-semibold"><Clock aria-hidden className="size-5" />{t(`${nameOf(own)} sedang diperbaiki.`, `The ${nameOf(own)} is being repaired.`)}</p>}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-md border-2 border-line bg-surface-sunken p-3"><div className="min-w-0 grow basis-56 leading-5"><p className="font-bold">{nameOf(own)}</p>
        <p className="text-sm">{own.hit ? t("Perbaiki dulu, baru bisa diasuransikan.", "Have it fixed first, then it can be insured.") : p && text ? t(`Diasuransikan ${text.name}, ${text.left}. Sudah klaim ${p.claims} dari ${company(p.co).claims}.${canInsure(own, now) ? " Sudah bisa diperpanjang." : " Bisa diperpanjang atau ganti perusahaan 2 hari sebelum habis."}`, `Insured by ${text.name}, ${text.left}. ${p.claims} of ${company(p.co).claims} claims used.${canInsure(own, now) ? " It can be renewed now." : " Renew or change company in the last 2 days."}`) : <span className="inline-flex flex-wrap items-center gap-x-1">{t("Belum diasuransikan. Nilai untuk asuransi:", "Not insured. Its value for the insurance:")} <Price amount={valueFor(own)} currency="coins" /></span>}</p>
        {calm > 0 && canInsure(own, now) && <p className="text-sm font-semibold text-success">{t(`Bonus tanpa klaim: potongan ${calm * INSURE.calm * 100}%`, `No-claim bonus: ${calm * INSURE.calm * 100}% off`)}</p>}</div>
        <fieldset className="flex gap-1 rounded-pill border-2 border-line-input bg-surface p-1"><legend className="sr-only">{t("Lama asuransi", "How long")}</legend>{terms.map((x) => <label key={x.days} className="relative cursor-pointer rounded-pill px-3 py-1.5 text-sm font-bold select-none has-checked:bg-hud has-checked:text-on-hud has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" name="days" className="sr-only" checked={days === x.days} onChange={() => setDays(x.days)} />{t(`${x.days} hari`, `${x.days} days`)}{x.days === 30 && t(", lebih murah", ", cheaper")}</label>)}</fieldset></div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{companies.map((co) => <Offer key={co.id} co={co} car={own} days={days} now={now} />)}</ul>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">{([[t("Klaim", "Claims"), <b key="n">{a.claims}</b>], [t("Dibayar ke asuransi", "Paid in"), <Price key="p" amount={a.paid} currency="coins" />], [t("Dibayar asuransi", "Paid out"), <Price key="g" amount={a.got} currency="coins" />]] as const).map(([k, v]) => <div key={k} className="rounded-md bg-surface-sunken p-2"><dt className="text-sm text-muted">{k}</dt><dd className="flex justify-center">{v}</dd></div>)}</dl>
      <p className="mt-3 text-sm text-muted">{t(`Kira-kira sekali setiap ${INSURE.every[0]} sampai ${INSURE.every[1]} kali antar barang, jalan-jalan, atau balapan, satu mobilmu kena musibah. Itu hanya terjadi kalau kamu punya ${INSURE.cars} mobil atau lebih. Mobil yang disewakan, latihan, dan mobil taruhan aman. Tanpa asuransi pun mobilnya selalu bisa diperbaiki sendiri, gratis tapi lama.`, `About once every ${INSURE.every[0]} to ${INSURE.every[1]} deliveries, trips or races, something happens to a car of yours. That is only so when you own ${INSURE.cars} cars or more. Rented-out cars, practice and cars at stake are safe. Even without insurance you can always fix a car yourself, for free but slowly.`)}</p>
    </GameWindow>
  );
}
