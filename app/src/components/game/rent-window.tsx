"use client";
import clsx from "clsx";
import { ArrowLeft, Check, Clock, Lock } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { FuelIcon, RentIcon, StarIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import * as cat from "@/game/catalog";
import { carStop, TUTORIAL_DONE, type OwnedCar, type State, type Trip } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { member } from "@/game/kopdar";
import { asksAt, boardAt, canRent, fame, fameOf, quote, RENT, rentals, saysOf, slotsAt, wish, type Ask } from "@/game/rent";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { chapters } from "@/game/story";
import { upstairs } from "@/game/loft";
import { CarCare, useStopText } from "./car-care";
import { Stars } from "./drift-window";

/** Takes the pay for any car that is back. A customer also says how it was. */
export function useCollect() {
  const { act } = useGame(), { t } = useLang(), toast = useToast();
  return async (x: Trip) => {
    const out = await act("collectDelivery", { trip: x.id }, x.id), r = out?.rent, v = out?.convoy;
    if (v) { const town = chapters.find((c) => c.place === v.town)!.town; play("prize"); toast({ tone: "reward", title: t(`Pulang dari ${town[0]}`, `Back from ${town[1]}`), detail: t(`Dapat ${out!.reward!.coins} koin${v.credits ? `, ${v.credits} gems` : ""}, dan ${out!.reward!.xp} XP.${v.stamp ? " Paspormu dapat cap baru!" : ""}`, `${out!.reward!.coins} coins${v.credits ? `, ${v.credits} gems` : ""} and ${out!.reward!.xp} XP.${v.stamp ? " There is a new stamp in your passport!" : ""}`) }); }
    if (!r) return;
    const says = saysOf(r, r.id); toast({ tone: "reward", title: t(`${member(r.who).name}: ${r.stars} bintang`, `${member(r.who).name}: ${r.stars} ${r.stars === 1 ? "star" : "stars"}`), detail: t(`“${says[0]}”`, `“${says[1]}”`) });
    if (r.fame !== undefined) toast({ tone: "level", title: t(`Rentalmu sekarang: ${fame[r.fame].name[0]}`, `Your rental is now: ${fame[r.fame].name[1]}`), detail: t(`Semua penyewa membayar ${Math.round(fame[r.fame].more * 100)}% lebih banyak.`, `Every customer pays ${Math.round(fame[r.fame].more * 100)}% more.`) });
  };
}
/** The best car for somebody: what they dream of first, then what pays most, and one that can leave now before one that cannot. */
const bestFor = (state: State, ask: Ask, now: number) => state.cars.filter((c) => canRent(state, c)).map((c) => ({ c, q: quote(state, ask, c), stop: carStop(state, c, now, ask.term.fuel) })).sort((a, b) => +!!a.stop - +!!b.stop || b.q.stars - a.q.stars || b.q.coins - a.q.coins);
const hours = (n: number): [string, string] => [`${n} jam`, `${n} hours`];

/** The counter: how well known you are, which cars are out, and who asks for one. */
export function RentTab({ onPick }: { onPick: (ask: string) => void }) {
  const { state, pending } = useGame(), { lang, t } = useLang(), now = useNow(), collect = useCollect();
  if (state.tutorial < TUTORIAL_DONE || state.level < RENT.level) return <div className="flex flex-col items-center py-8 text-center"><RentIcon className="size-16" /><p className="wide mt-2 text-lg">{t("Sewakan mobilmu", "Rent out your cars")}</p><p className="mt-1 flex max-w-90 items-center gap-1.5 text-muted"><Lock aria-hidden className="size-4 shrink-0" />{state.level < RENT.level ? t(`Terbuka di level ${RENT.level}`, `Opens at level ${RENT.level}`) : t("Terbuka setelah panduan", "Opens after the tutorial")}</p></div>;
  const tick = boardAt(now), out = rentals(state), slots = slotsAt(state.level), full = out.length >= slots, step = fameOf(state.rent.stars), next = fame[step + 1], more = RENT.slots.find((l) => l > state.level);
  return (
    <div className="grid items-start gap-4 md:grid-cols-[17rem_1fr] short:grid-cols-[15rem_1fr]">
      <div className="space-y-3">
        <section aria-label={t("Nama rentalmu", "How well known you are")} className="rounded-md bg-accent-soft p-3">
          <p className="flex items-center gap-2"><StarIcon className="size-9 shrink-0" /><span className="leading-5"><b className="block">{t(...fame[step].name)}</b><span className="text-sm">{t(`${state.rent.stars} bintang dari ${state.rent.n} penyewa`, `${state.rent.stars} stars from ${state.rent.n} ${state.rent.n === 1 ? "customer" : "customers"}`)}</span></span></p>
          {next && <div role="progressbar" aria-label={t("Bintang", "Stars")} aria-valuemin={0} aria-valuemax={next.at} aria-valuenow={state.rent.stars} className="mt-2 h-2.5 overflow-hidden rounded-pill border border-line-input bg-surface"><div className="h-full rounded-pill bg-accent" style={{ width: `${((state.rent.stars - fame[step].at) / (next.at - fame[step].at)) * 100}%` }} /></div>}
          <p className="mt-1 text-sm">{step > 0 && t(`Bayaran +${Math.round(fame[step].more * 100)}%. `, `Pay +${Math.round(fame[step].more * 100)}%. `)}{next ? t(`${next.at - state.rent.stars} bintang lagi: bayaran jadi +${Math.round(next.more * 100)}%.`, `${next.at - state.rent.stars} more stars: pay goes to +${Math.round(next.more * 100)}%.`) : t("Tidak ada yang lebih terkenal darimu.", "Nobody is better known than you.")}</p>
        </section>
        <section aria-label={t("Mobil yang disewa", "Cars rented out")}><h3 className="font-bold">{t(`Disewa ${out.length} dari ${slots}`, `Rented out ${out.length} of ${slots}`)}</h3>
          {out.length > 0 && <ul className="mt-1.5 space-y-2">{out.map((x) => { const c = state.cars.find((y) => y.id === x.car); if (!c) return null; const away = now < x.endsAt, who = member(x.rent.who), name = cat.carModel(c.model).name; return (
            <li key={x.id} data-rental={away ? "out" : "back"} className={clsx("rounded-md border-2 bg-surface p-2", away ? "border-line" : "border-success")}><div className="flex items-center gap-2"><span className="w-20 shrink-0"><CarSprite small model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} /></span><p className="min-w-0 grow text-sm leading-4.5"><b className="block">{name}</b><span className="text-muted">{who.name}</span></p><Avatar look={who.look} crop="face" className="size-9 shrink-0 rounded-pill bg-sky" /></div>
              {away ? <p className="mt-1 flex flex-wrap items-center justify-between gap-x-2 text-sm"><span>{t(`Kembali dalam ${formatTime((x.endsAt - now) / 1000, lang)}`, `Back in ${formatTime((x.endsAt - now) / 1000, lang)}`)}</span><Price amount={x.coins} currency="coins" className="text-sm" /></p>
                : <Button size="sm" className="mt-1.5 w-full" loading={pending === x.id} aria-label={t(`Ambil bayaran ${name}`, `Collect pay for the ${name}`)} onClick={() => collect(x)}>{t("Ambil bayaran", "Collect")} <Price amount={x.coins} currency="coins" className="text-on-cta" /></Button>}</li>); })}</ul>}
          {more && <p className="mt-1.5 text-sm text-muted">{t(`Satu mobil lagi di level ${more}.`, `One more car at level ${more}.`)}</p>}
        </section>
      </div>
      <section aria-label={t("Yang mau menyewa", "Who wants to rent")}><div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3"><h3 className="wide text-lg">{t("Yang mau menyewa", "Who wants to rent")}</h3><p className="text-sm text-muted">{t(`Orang baru dalam ${formatTime(((tick + 1) * RENT.tick - now) / 1000, lang)}`, `New people in ${formatTime(((tick + 1) * RENT.tick - now) / 1000, lang)}`)}</p></div>
        <ul className="grid gap-3 sm:grid-cols-2 short:grid-cols-2">{asksAt(tick).map((a) => { const who = member(a.who), served = state.rent.done.includes(a.key), best = bestFor(state, a, now)[0], stars = best?.q.stars ?? 0; return (
          <li key={a.key} data-ask={a.key} className={clsx("flex flex-col rounded-md border-2 border-line bg-surface p-2.5 shadow-card", served && "opacity-65")}>
            <div className="flex items-center gap-2"><Avatar look={who.look} crop="face" className="size-13 shrink-0 rounded-md border-2 border-accent bg-sky" /><p className="min-w-0 grow leading-5"><b className="block">{who.name}</b><span className="text-sm text-muted">{t(...who.work)}</span></p></div>
            <p className="mt-2 grow rounded-md bg-surface-sunken px-2.5 py-1.5 text-sm leading-4.5">{t(`“${a.wish.note[0]}”`, `“${a.wish.note[1]}”`)}</p>
            <p className="mt-2 flex items-center justify-between gap-2 text-sm"><b>{t(...a.wish.name)}</b><span className="flex shrink-0 items-center gap-1"><Clock aria-hidden className="size-4 text-accent" />{t(...hours(a.term.hours))}</span></p>
            {served ? <p className="mt-2 flex min-h-11 items-center justify-center gap-1 font-semibold text-success"><Check aria-hidden className="size-5" strokeWidth={3} />{t("Sudah dapat mobil", "Has a car")}</p>
              : <><p className="mt-1 flex min-h-6 items-center justify-between gap-2 text-sm text-muted">{best ? <><span>{t("Mobil terbaikmu", "Your best car")}</span><Stars n={stars} /></> : t("Semua mobilmu sedang keluar.", "All of your cars are out.")}</p>
                <Button className="mt-1.5 w-full" disabled={full || !best} aria-label={t(`Pilih mobil untuk ${who.name}`, `Pick a car for ${who.name}`)} onClick={() => onPick(a.key)}>{full ? t("Tempat sewa penuh", "No more cars can go") : <>{t("Pilih mobil", "Pick a car")}{best && <Price amount={best.q.coins} currency="coins" className="text-on-cta" />}</>}</Button></>}
          </li>); })}</ul>
        <p className="mt-3 text-sm text-muted">{t("Mobil yang disewa tidak bisa kamu pakai sampai kembali. Mobilnya selalu pulang, hanya agak kotor dan bensin atau baterainya berkurang. Bayarannya menunggu selama apa pun.", "You cannot use a rented car until it is back. It always comes home, only a little dirty and with less fuel or charge. The pay waits as long as you like.")}</p>
      </section>
    </div>
  );
}

/** S123. Which car goes to this customer, and what that pays. */
export function RentPick({ ask: key, car, onBack, onClose }: { ask: string; /** The car you came with. */ car?: string; onBack: () => void; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), now = useNow(1000), say = useStopText(), [picked, setPicked] = useState(car);
  const ask = asksAt(boardAt(now)).find((a) => a.key === key), list = ask ? bestFor(state, ask, now) : [], at = list.find((x) => x.c.id === picked) ?? list[0];
  const back = <Button variant="secondary" className="mr-auto" onClick={onBack}><ArrowLeft aria-hidden className="size-5" />{t("Kembali", "Back")}</Button>;
  if (!ask || !at) return <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Sewakan mobil", "Rent out a car")} footer={back}><p className="py-8 text-center">{ask ? t("Semua mobilmu sedang keluar.", "All of your cars are out.") : t("Orang ini sudah pulang. Ada orang baru di loket.", "This person has left. There are new people at the counter.")}</p></GameWindow>;
  const who = member(ask.who), { c, q, stop } = at, only = list.filter((x) => x.c.id !== c.id).length === 0, name = (x: OwnedCar) => cat.carModel(x.model).name;
  const where = (x: OwnedCar) => (x.place ? null : upstairs(state, x.id) ? t("Lantai 2", "Upstairs") : t("Gudang", "Storage"));
  const row = (ok: boolean, label: string, extra: string) => <li data-ok={ok} className={clsx("flex items-center gap-2 rounded-md border-2 px-2.5 py-1.5 text-sm", ok ? "border-success bg-success-soft" : "border-line bg-surface")}><span aria-hidden className={clsx("grid size-6 shrink-0 place-items-center rounded-pill", ok ? "bg-success text-surface" : "bg-surface-sunken")}>{ok && <Check className="size-4" strokeWidth={3.5} />}</span><b className="grow leading-4.5">{label}</b><span className={ok ? "font-bold text-success" : "text-muted"}>{extra}</span><span className="sr-only">{ok ? t("terpenuhi", "met") : t("belum", "not met")}</span></li>;
  const go = async () => { if (await act("rentOut", { id: uid(), ask: ask.key, car: c.id, coins: q.coins }, `rent-${ask.key}`)) onBack(); };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(`Mobil untuk ${who.name}`, `A car for ${who.name}`)}
      footer={<>{back}<p className="flex items-center gap-x-3 text-sm"><Price amount={q.coins} currency="coins" className="text-base" /><span>+{q.xp} XP</span><span className="inline-flex items-center gap-1"><FuelIcon className="size-5" /><span className="sr-only">{t("Bensin", "Fuel")}</span>{ask.term.fuel}</span></p>
        <Button disabled={!!stop} loading={pending === `rent-${ask.key}`} onClick={go}>{stop ? say(stop, c) : t(`Sewakan ${ask.term.hours} jam`, `Rent out for ${ask.term.hours} hours`)}</Button></>}>
      <div className="items-start gap-4 md:grid md:grid-cols-2 short:grid short:grid-cols-2">
        <section aria-label={t("Permintaan penyewa", "What they want")}>
          <div className="flex items-end gap-3"><Avatar look={who.look} crop="face" className="size-20 shrink-0 rounded-md border-3 border-accent bg-sky short:size-14" /><p className="grow rounded-md bg-accent-soft px-2.5 py-1.5 text-sm leading-4.5 font-semibold">{t(`“${ask.wish.note[0]}”`, `“${ask.wish.note[1]}”`)}</p></div>
          <ul className="mt-2.5 space-y-1.5">{row(q.fits, t(...wish(ask.wish.id).name), `+${RENT.fits * 100}%`)}{row(q.clean, t("Mobilnya bersih", "The car is clean"), `+${RENT.clean * 100}%`)}{q.known > 0 && row(true, t(...fame[fameOf(state.rent.stars)].name), `+${Math.round(q.known * 100)}%`)}</ul>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold">{t("Penilaiannya nanti", "Their rating will be")} <Stars n={q.stars} /></p>
          {only && <p className="mt-2 rounded-md bg-warning-soft px-3 py-2 text-sm font-semibold">{t(`Ini satu-satunya mobil yang bisa kamu pakai. Kamu tidak bisa balapan atau mengantar sampai mobilnya kembali ${ask.term.hours} jam lagi.`, `This is the only car you can use. No races and no deliveries until it is back in ${ask.term.hours} hours.`)}</p>}
          <div className="mt-2">{stop && <CarCare car={c} units={ask.term.fuel} />}</div>
        </section>
        <fieldset className="mt-4 min-w-0 md:mt-0 short:mt-0"><legend className="wide mb-1.5 text-lg">{t("Pilih mobilmu", "Pick your car")}</legend>
          <div className="grid grid-cols-3 gap-2 md:max-h-[46dvh] md:overflow-y-auto md:p-0.5 short:max-h-none short:overflow-visible">{list.map((x) => (
            <label key={x.c.id} data-stars={x.q.stars} className="relative flex cursor-pointer flex-col items-center rounded-md border-3 border-line bg-surface p-1.5 text-center select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"><input type="radio" name="rent-car" className="sr-only top-6 left-6" checked={x.c.id === c.id} onChange={() => setPicked(x.c.id)} />
              <CarSprite small model={x.c.model} paint={x.c.paint} rim={x.c.rim} fit={x.c.fit} dirt={x.c.dirt} className="w-full max-w-26" /><span className="grow text-xs leading-3.5 font-bold">{name(x.c)}</span>{where(x.c) && <span className="text-xs leading-3.5 text-muted">{where(x.c)}</span>}
              <span className="mt-0.5"><Stars n={x.q.stars} /></span><Price amount={x.q.coins} currency="coins" className="text-sm" />{x.stop && <span className="text-xs leading-3.5 font-semibold text-danger">{say(x.stop, x.c)}</span>}</label>))}</div>
        </fieldset>
      </div>
    </GameWindow>
  );
}
