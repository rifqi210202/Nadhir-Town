"use client";
import { Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { DentIcon } from "@/components/ui/game-icons";
import { Mascot } from "@/components/ui/insure-art";
import type { OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { billFor, claimFor, hitOf } from "@/game/insure";
import { useGame } from "@/game/store";

/** What happened to this car, and the three ways to put it right: on the insurance, at the body shop, or at home for free. */
export function HitPanel({ car, title }: { car: OwnedCar; title?: string }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), h = car.hit; if (!h) return null;
  const k = hitOf(h.id), bill = billFor(car, h.id), claim = claimFor(car), pays = claim && claim.left > 0 ? claim : null, time = (ms: number) => <span className="flex items-center gap-1 text-sm font-normal"><Clock aria-hidden className="size-4" />{formatTime(ms / 1000, lang)}</span>;
  const fix = (by: "claim" | "shop" | "home") => act("fixCar", { car: car.id, by }, `fix-${by}-${car.id}`), poor = state.coins < bill;
  return (
    <section data-hit={h.id} data-covered={!!pays} aria-label={title ? `${title}: ${t(...k.name)}` : t(...k.name)} className="mb-3 rounded-md border-2 border-danger bg-danger-soft px-3 py-2">
      <div className="flex items-start gap-3"><DentIcon className="size-10 shrink-0" /><div className="min-w-0 grow leading-5"><p className="font-bold">{title && `${title}: `}{t(...k.name)}</p><p className="text-sm">{t(...k.says)}</p></div>{pays && <Mascot id={pays.co.id} className="-my-1 w-16 shrink-0" />}</div>
      <p className="mt-1.5 text-sm font-semibold">{pays ? <span className="flex items-start gap-1"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={3.5} />{pays.own ? t(`${pays.co.name} menanggung ini. Kamu hanya bayar ${pays.co.own * 100}%.`, `${pays.co.name} covers this. You pay only ${pays.co.own * 100}%.`) : t(`${pays.co.name} menanggung semuanya.`, `${pays.co.name} pays for all of it.`)}</span> : car.policy && car.policy.until > h.at ? t("Asuransimu tidak menanggung kejadian ini.", "Your insurance does not cover this.") : t("Mobil ini belum diasuransikan waktu kejadian.", "This car was not insured when it happened.")}</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
        {pays && <Button className="h-auto! min-h-13 flex-col gap-0.5! py-1.5" disabled={state.coins < pays.own} loading={pending === `fix-claim-${car.id}`} onClick={() => fix("claim")}><span className="flex items-center gap-1.5">{t("Ajukan klaim", "Make a claim")}{pays.own ? <Price amount={pays.own} currency="coins" className="text-on-cta" /> : pays.extra ? <span className="flex items-center">+<Price amount={pays.extra} currency="coins" className="text-on-cta" /></span> : t("gratis", "free")}</span>{time(pays.co.ms)}</Button>}
        <Button variant="secondary" className="h-auto! min-h-13 flex-col gap-0.5! py-1.5" disabled={poor} loading={pending === `fix-shop-${car.id}`} onClick={() => fix("shop")}><span className="flex items-center gap-1.5">{poor ? t("Koin kurang", "Not enough coins") : t("Bengkel", "Body shop")}<Price amount={bill} currency="coins" /></span>{time(k.shop)}</Button>
        <Button variant="secondary" className="h-auto! min-h-13 flex-col gap-0.5! py-1.5" loading={pending === `fix-home-${car.id}`} onClick={() => fix("home")}><span>{t("Perbaiki sendiri, gratis", "Fix it yourself, free")}</span>{time(k.home)}</Button>
      </div>
    </section>
  );
}
