"use client";
import clsx from "clsx";
import { Check, ChevronLeft, ChevronRight, Hand, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Car3D } from "@/components/ui/car-3d";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { TeloletButton } from "@/components/ui/bus-art";
import { WorkPicture, workLook } from "@/components/ui/work-art";
import { bays } from "@/game/ambulance";
import { busClass, FIRST, FIRST_EV, hullNo, skins } from "@/game/bus";
import type { State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { landOf } from "@/game/land";
import { fleetOf, knownWorks, whereIs, workOf, workType, type Owned, type WorkType } from "@/game/works";
import { useGame, useNow } from "@/game/store";

/** What a vehicle of a business is doing, in a few words. */
export function useWhere() {
  const { t, lang } = useLang();
  return (o: Owned, now: number) => { const w = whereIs(o, now), type = o.work.type; return w === "out" ? t(`${type === "travel" || type === "bus" ? "Di jalan" : "Disewa"}, ${formatTime((o.out!.end - now) / 1000, lang)}`, `${type === "travel" || type === "bus" ? "On the road" : "Rented out"}, ${formatTime((o.out!.end - now) / 1000, lang)}`) : w === "back" ? (type === "bus" ? t("Sudah sampai", "Arrived") : t("Sudah kembali", "Back again")) : type === "tow" ? t("Siap menolong", "Ready to help") : type === "travel" || type === "bus" ? t("Siap berangkat", "Ready to leave") : t("Siap disewa", "Ready to rent out"); };
}
export const businessCalls = (s: State, now: number) => fleetOf(s, now).some((o) => whereIs(o, now) === "back");

/** One vehicle of a business in 3D, with what it does and where it comes from. The gallery shows the model, the business garage the one you own (`own`). */
export function WorkExhibit({ id, own, onStep, place, onBack, back, onBusiness, onLand }: { id: string; own?: Owned; onStep: (d: number) => void; /** Where it stands in the row, and how long the row is. */ place: [number, number]; onBack: () => void; back: string; onBusiness: (type: WorkType) => void; onLand: () => void }) {
  const { state } = useGame(), { t, lang } = useLang(), now = useNow(1000), say = useWhere(), w = workOf(id), kind = workType(w.type), name = t(...w.name), mine = fleetOf(state, now).filter((o) => o.work.id === id), open = knownWorks(state, now).has(id), has = fleetOf(state, now).some((o) => o.work.type === w.type) || state.land.some((p) => p.id === kind.land && now >= p.ready), look = workLook(w, own?.body ?? (w.type === "truck" ? "goods" : undefined), own?.skin, own?.n);
  const cell = (label: string, value: ReactNode) => <div key={label} className="min-w-0 rounded-md bg-surface-sunken px-2 py-1"><dt className="text-xs text-muted">{label}</dt><dd className="text-sm leading-4.5 font-bold">{value}</dd></div>;
  const arrow = "gloss-blue on-hud absolute top-[38%] grid size-11 place-items-center rounded-pill border-2 border-surface text-on-hud shadow-pop hover:brightness-110", land = landOf(kind.land), x = (n: number) => `×${n.toLocaleString(lang === "id" ? "id-ID" : "en-US")}`;
  const how = w.type === "bus" ? (w.kind === FIRST || w.kind === FIRST_EV ? t("Satu gratis bersama Terminal Bus", "One comes free with the Bus Terminal") : t("Beli atau tukar tambah di Terminal Bus, dengan koin atau gems", "Bought or traded up at the Bus Terminal, for coins or gems")) : w.type === "angkot" ? (w.price ? t("Beli atau tukar tambah di Garasi Angkot, dengan koin atau gems", "Bought or traded up at the Angkot Garage, for coins or gems") : t("Satu gratis bersama Garasi Angkot", "One comes free with the Angkot Garage")) : w.type === "travel" ? (w.price ? t("Ganti dari Isuzu Elf di kantor Travel", "Traded up from an Isuzu Elf at the Travel office") : t("Satu gratis bersama kantor Travel, sisanya dibeli di sana", "One comes free with the Travel office, more are for sale there")) : w.type === "tow" ? t("Dibeli di garasi derek", "Bought at the tow truck yard") : w.type === "truck" ? (w.price ? t("Ganti truk di Nadh Truck, dengan koin atau gems", "Traded up at Nadh Truck, for coins or gems") : t("Satu gratis bersama Nadh Truck, sisanya dibeli di sana", "One comes free with Nadh Truck, more are for sale there")) : w.price === bays[0].price && !w.rentals ? t("Ambulans pertama dari rumah sakitmu", "The first ambulance of your hospital") : t(`Ganti ambulans di rumah sakit, setelah ${w.rentals} kali sewa`, `Traded up at the hospital, after ${w.rentals} rentals`);
  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-2"><button type="button" onClick={onBack} className="gloss-plain flex h-11 items-center gap-1 rounded-md pr-3 pl-1.5 font-bold text-accent"><ChevronLeft aria-hidden className="size-6" strokeWidth={3} />{back}</button><p className="text-sm font-bold tabular-nums">{place[0] + 1} <span aria-hidden>/</span><span className="sr-only">{t("dari", "of")}</span> {place[1]}</p></div>
      <div className="grid gap-3 md:grid-cols-[1.25fr_1fr] short:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0 md:sticky md:top-0 md:self-start short:sticky short:top-0 short:self-start">
          <div data-testid="work-stage" data-work-id={id} data-locked={!open || undefined} className="showroom-floor [container-type:size] relative h-[min(46dvh,22rem)] overflow-hidden rounded-lg border-4 border-accent md:h-[min(50dvh,27rem)] short:h-[calc(100dvh-8.75rem)]">
            <Car3D inspect faded={!open} work={look} picture={<WorkPicture {...look} className="mx-auto w-full max-w-90" />} name={name} />
            <p className={clsx("pointer-events-none absolute top-2 left-2 flex items-center gap-1.5 rounded-pill px-2.5 text-sm leading-7 font-bold", own && whereIs(own, now) === "out" ? "bg-danger text-on-danger" : open ? "bg-success text-on-success" : "bg-hud text-on-hud")}>{open ? <Check aria-hidden className="size-4" strokeWidth={3.5} /> : <Lock aria-hidden className="size-4" strokeWidth={3} />}{own ? say(own, now) : mine.length ? t(`Punya ${mine.length}`, `${mine.length} owned`) : open ? t("Pernah jadi milikmu", "Once yours") : t("Terkunci", "Locked")}</p>
            {place[1] > 1 && <><button type="button" aria-label={t("Kendaraan sebelumnya", "Previous vehicle")} onClick={() => onStep(-1)} className={clsx(arrow, "left-2")}><ChevronLeft aria-hidden className="size-6" strokeWidth={3} /></button>
              <button type="button" aria-label={t("Kendaraan berikutnya", "Next vehicle")} onClick={() => onStep(1)} className={clsx(arrow, "right-2 short:right-13")}><ChevronRight aria-hidden className="size-6" strokeWidth={3} /></button></>}
          </div>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-sm text-muted short:hidden"><Hand aria-hidden className="size-4 shrink-0" />{t("Geser untuk memutar, cubit untuk zoom.", "Drag to turn, pinch to zoom.")}</p>
          {w.type === "bus" && open && <div className="mt-1.5 flex justify-center"><TeloletButton /></div>}
        </div>
        <div className="min-w-0">
          {w.type === "bus" ? <h3 className="wide text-xl leading-7 text-accent">{own && `Bus ${hullNo(own.n)}: `}{name.split(" · ")[0]}<span className="block font-sans text-base leading-5 font-bold text-ink">{name.split(" · ")[1]}</span></h3> : <h3 className="wide text-xl leading-6 text-accent">{name}{own && w.type !== "tow" && ` ${own.n}`}</h3>}
          <p className="mt-2 mb-2"><span className="rounded-pill bg-accent-soft px-2.5 py-0.5 text-sm font-bold text-accent">{t(...kind.name)}</span></p>
          <p className="leading-5">{t(...w.says)}</p>
          <dl className="mt-3 grid grid-cols-2 gap-1.5">{cell(t("Usaha", "Business"), t(...kind.business))}{cell(t("Bayaran", "Pay"), x(w.pay))}{w.fuel && cell(t("Bahan bakar", "Runs on"), w.fuel === "ev" ? t("Listrik (EV)", "Electricity (EV)") : t("Bensin", "Gasoline"))}{w.seats && cell(w.group === "sleeper" ? t("Kasur", "Beds") : t("Kursi", "Seats"), w.seats)}{w.group && <>{cell(t("Kelas", "Class"), busClass(w.group).name)}{cell(t("Roda", "Axles"), t(`${w.axles} as`, `${w.axles} axles`))}{cell(t("Tenaga", "Power"), `${w.hp} HP`)}{own?.full !== undefined && cell(w.fuel === "ev" ? t("Isi baterai", "Battery now") : t("Isi tangki", "Tank now"), `${Math.floor(own.full * 100)}%`)}{cell("Livery", t(...skins.find((x) => x.id === look.skin)!.name))}</>}{cell(t("Terbuka di level", "Opens at level"), w.level)}{cell(t("Harga", "Price"), w.price ? <Price amount={w.price} currency="coins" className="text-sm" /> : t("Gratis", "Free"))}{!own && cell(t("Milikmu sekarang", "Yours now"), mine.length)}</dl>
          <section className="mt-3 rounded-md border-2 border-line p-2"><h4 className="font-bold">{t("Cara mendapatkan", "How to get it")}</h4><p className="mt-1 text-sm">{how}{!has && t(`. Lahannya dijual di Toko mulai level ${land.level}`, `. Its land is for sale in the Shop from level ${land.level}`)}.</p>
            {has ? <Button size="sm" className="mt-2 w-full" onClick={() => onBusiness(w.type)}>{t(`Buka ${kind.business[0]}`, `Open ${kind.business[1]}`)}</Button> : <Button size="sm" className="mt-2 w-full" onClick={onLand}>{t("Ke lahan usaha", "To the land for businesses")}</Button>}</section>
        </div>
      </div>
    </>
  );
}
