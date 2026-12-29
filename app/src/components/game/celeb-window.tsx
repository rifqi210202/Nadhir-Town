"use client";
import clsx from "clsx";
import { Check, Clock, Heart, MapPin, Star, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatDays } from "@/components/ui/format";
import { FuelIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { kindOf, levelOf } from "@/game/biz";
import { bondOf, bonds, CELEB, celeb, celebNow, celebPay, celebs, nextBond, starsOf, type Visit, type Wish } from "@/game/celeb";
import * as cat from "@/game/catalog";
import { carPower, carStop, type OwnedCar, type Reward } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { cheer } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { dirtLevel } from "@/game/wash";
import { CarCare, useStopText } from "./car-care";
import { CelebRide } from "./celeb-ride";
import { Notice } from "./notice";
import { useEnergy } from "./energy";

/** What can be done about a car that is not right yet. */
export type Fix = Wish["fix"] | "wash";
const Stars = ({ n, big }: { n: number; big?: boolean }) => <span aria-hidden className="inline-flex">{[1, 2, 3].map((i) => <Star key={i} className={clsx(big ? "size-10 anim-pop short:size-7" : "size-4.5", i <= n ? "fill-coins text-cta-edge" : "text-line-input")} style={big ? { animationDelay: `${i * 0.12}s` } : undefined} />)}</span>;

/** S83. A special guest is in town. */
export function CelebCard({ visit, onTake, onHide }: { visit: Visit; onTake: () => void; /** The guest keeps waiting. */ onHide: () => void }) {
  const { act, pending } = useGame(), { t } = useLang(), { who } = visit, place = t(...kindOf(visit.biz).name);
  return <Notice id={`celeb${visit.n}`} look={who.look} label={t(`Tamu istimewa: ${who.name}`, `Special guest: ${who.name}`)} title={t(`${who.name} mampir ke ${place}!`, `${who.name} is at your ${place}!`)} line={t(`“${who.hello[0]}”`, `“${who.hello[1]}”`)} onHide={onHide}>
    <Button size="sm" className="grow" onClick={onTake}>{t("Antar", "Drive them")}</Button><Button size="sm" variant="secondary" loading={pending === "wave"} onClick={() => act("waveCeleb", { n: visit.n }, "wave")}>{t("Lain kali", "Next time")}</Button></Notice>;
}

type Trip = { visit: Visit; car: OwnedCar; level: number; stars: number; hearts: number; bonds: number[]; reward?: Reward };
/** S84. What the guest wants, and which of your cars will do. */
export function CelebWindow({ car, onClose, onFix, onTown }: { /** The car that was just changed for this guest. */ car?: string; onClose: () => void; onFix: (fix: Fix, car: string, slot?: Wish["slot"]) => void; onTown: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), energy = useEnergy(), now = useNow(1000), say = useStopText(), visit = celebNow(state, now), [tab, setTab] = useState("now"), [picked, setPicked] = useState(car), [trip, setTrip] = useState<Trip | null>(null), [there, setThere] = useState(false), timer = useRef<ReturnType<typeof setTimeout>>(undefined), left = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const met = Object.keys(state.celeb.book).length, home = state.cars.filter((c) => !["trip", "bet"].includes(carStop(state, c, now, CELEB.fuel) ?? "")), rank = (c: OwnedCar) => (visit ? starsOf(visit, c) : 0) * 2 + +!carStop(state, c, now, CELEB.fuel), list = visit ? [...home].sort((a, b) => rank(b) - rank(a) || carPower(b) - carPower(a)) : [], own = list.find((c) => c.id === picked) ?? list[0], stars = visit && own ? starsOf(visit, own) : 0, stop = own && carStop(state, own, now, CELEB.fuel), Power = energy(own).Icon;
  const pay = visit ? celebPay(visit, Math.max(1, stars), state.level) : null, arrive = () => { clearTimeout(timer.current); setThere(true); };
  const go = async () => {
    if (!visit || !own) return; const before = { ...own }, out = await act("driveCeleb", { n: visit.n, car: own.id }, "celeb"); if (!out?.ride) return;
    setTrip({ visit, car: before, level: Math.max(1, levelOf(state.business.plots[visit.plot], now)), stars: out.ride.stars, hearts: out.ride.hearts, bonds: out.ride.bonds, reward: out.reward }); setThere(false); left.current = performance.now(); cheer(); timer.current = setTimeout(() => setThere(true), matchMedia("(prefers-reduced-motion: reduce)").matches ? 500 : 4300);
  };
  if (trip) { const { who } = trip.visit, line = trip.stars === 3 ? who.wow : who.thanks, next = nextBond(trip.hearts), bond = bondOf(trip.hearts), last = trip.bonds.length ? bonds.filter((b) => trip.bonds.includes(b.at)) : []; return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={there ? t("Tamu sudah sampai!", "Your guest has arrived!") : t(`Mengantar ${who.name}`, `Driving ${who.name}`)} footer={there ? <><Button variant="secondary" onClick={() => { setTrip(null); setPicked(undefined); setTab("book"); }}>{t("Buku tamu", "Guest book")}</Button><Button onClick={onClose}>{t("Selesai", "Done")}</Button></> : <Button variant="secondary" /* On a phone this button takes the place of the one that was just pressed: the second half of a double tap is not a wish to skip. */ onClick={() => { if (performance.now() - left.current > 700) arrive(); }}>{t("Lewati", "Skip")}</Button>}>
      <div className={there ? "items-center gap-4 md:grid md:grid-cols-2 short:grid short:grid-cols-2" : "short:mx-auto short:max-w-[calc(1.5*(100dvh-8.5rem))]"}>
        <CelebRide who={who} biz={trip.visit.biz} level={trip.level} car={trip.car} done={there} now={now} />
        {there && <div role="status" className="anim-rise mt-3 md:mt-0 short:mt-0">
          <p className="flex justify-center"><Stars n={trip.stars} big /><span className="sr-only">{t(`${trip.stars} dari 3 bintang`, `${trip.stars} of 3 stars`)}</span></p>
          <div className="mt-2 flex items-center gap-3"><Avatar look={who.look} crop="face" className="size-16 shrink-0 rounded-pill border-3 border-accent bg-sky short:size-11" /><p className="grow rounded-md bg-accent-soft px-3 py-2 font-semibold short:py-1">{t(`“${line[0]}”`, `“${line[1]}”`)}</p></div>
          <p data-testid="celeb-pay" className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-lg font-bold"><Price amount={trip.reward?.coins ?? 0} currency="coins" className="text-lg" />{trip.reward?.credits && <Price amount={trip.reward.credits} currency="credits" className="text-lg" />}<span className="text-base">+{trip.reward?.xp} XP</span></p>
          {last.length > 0 && <p className="mt-2 rounded-md border-2 border-success bg-success-soft px-3 py-1.5 text-center font-bold text-success">{t(`${who.name} sekarang ${last.at(-1)!.name[0].toLowerCase()}mu! Hadiahnya sudah termasuk.`, `${who.name} and you: ${last.at(-1)!.name[1].toLowerCase()} now! The gift is included.`)}</p>}
          <Hearts n={trip.hearts} className="mt-2" /><p className="mt-1 text-center text-sm text-muted">{next ? t(`${next.at - trip.hearts} bintang lagi untuk jadi ${next.name[0].toLowerCase()}`, `Next step: ${next.name[1].toLowerCase()}, ${next.at - trip.hearts} ${next.at - trip.hearts === 1 ? "star" : "stars"} to go`) : bond && t("Persahabatan kalian sudah penuh", "You could not be closer friends")}</p></div>}
      </div>
    </GameWindow>); }
  const check = (ok: boolean, main: boolean) => <span aria-hidden className={clsx("grid size-6 shrink-0 place-items-center rounded-pill", ok ? "bg-success text-surface" : main ? "bg-danger text-on-danger" : "border-2 border-line-input bg-surface text-muted")}>{ok ? <Check className="size-4" strokeWidth={4} /> : main ? <X className="size-4" strokeWidth={4} /> : <Star className="size-3.5" />}</span>;
  const wants = visit && own ? [{ id: "must", ok: visit.must.fits(own), main: true, name: visit.must.name, fix: visit.must.fix as Fix, slot: visit.must.slot }, { id: "extra", ok: visit.extra.fits(own), main: false, name: visit.extra.name, fix: visit.extra.fix as Fix, slot: visit.extra.slot }, { id: "clean", ok: dirtLevel(own) === 0, main: false, name: ["Mobilnya bersih", "A clean car"] as const, fix: "wash" as Fix, slot: undefined }] : [];
  const fixes: Record<Fix, string> = { paint: t("Cat", "Paint"), part: t("Pasang", "Fit"), livery: t("Livery", "Livery"), plate: t("Pelat", "Plate"), wash: t("Cuci", "Wash"), car: t("Cari mobil", "Find a car") }, some = list.some((c) => visit?.must.fits(c));
  const request = visit ? own ? (
    <div className="items-start gap-4 md:grid md:grid-cols-2 short:grid short:grid-cols-2 short:gap-3">
      <section aria-label={t("Permintaan tamu", "What the guest wants")}>
        <div className="flex items-end gap-3"><Avatar look={visit.who.look} crop="face" className="size-24 shrink-0 rounded-md border-3 border-accent bg-sky short:size-16" /><div className="min-w-0 grow"><p className="wide text-lg leading-6">{visit.who.name}</p><p className="text-sm text-muted">{t(...visit.who.job)}</p><p className="mt-1 rounded-md bg-accent-soft px-2.5 py-1.5 text-sm leading-4.5 font-semibold">{t(`“${visit.who.hello[0]}”`, `“${visit.who.hello[1]}”`)}</p></div></div>
        <p className="mt-2 flex items-start gap-1.5 text-sm"><MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" /><span>{t(`Dari ${kindOf(visit.biz).name[0]} ke ${visit.who.to[0]}.`, `From the ${kindOf(visit.biz).name[1]} to ${visit.who.to[1]}.`)}{visit.home && <b> {t(`Ini tempat kesukaannya, jadi bayarannya +${CELEB.home * 100}%.`, `It is their favorite place, so they pay ${CELEB.home * 100}% more.`)}</b>}</span></p>
        <ul className="mt-2.5 space-y-1.5">{wants.map((w) => <li key={w.id} data-wish={w.id} data-ok={w.ok} className={clsx("flex min-h-12 items-center gap-2 rounded-md border-2 py-1 pr-1.5 pl-2.5", w.ok ? "border-success bg-success-soft" : "border-line bg-surface")}>{check(w.ok, w.main)}<span className="min-w-0 grow leading-4.5"><span className="block text-xs text-muted">{w.main ? t("Harus", "Must have") : t("Bonus 1 bintang", "1 extra star")}</span><b className="text-sm">{t(...w.name)}</b></span>{!w.ok && <Button size="sm" variant="secondary" className="shrink-0" aria-label={w.fix === "car" ? fixes.car : `${fixes[w.fix]}: ${t(...w.name)}`} onClick={() => onFix(w.fix, own.id, w.slot)}>{fixes[w.fix]}</Button>}</li>)}</ul>
      </section>
      <fieldset className="mt-4 min-w-0 md:mt-0 short:mt-0"><legend className="wide mb-1.5 text-lg">{t("Pilih mobilmu", "Pick your car")}</legend>
        {!some && <p className="mb-2 rounded-md bg-warning-soft px-3 py-2 text-sm font-semibold">{t("Belum ada mobil yang cocok. Ubah satu mobil, atau tunggu tamu lain. Tamu ini sabar menunggu.", "None of your cars will do yet. Change one, or wait for somebody else. This guest is patient.")}</p>}
        <div className="grid grid-cols-3 gap-2 md:max-h-[42dvh] md:overflow-y-auto md:p-0.5 short:max-h-none short:overflow-visible">{list.map((c) => { const n = starsOf(visit, c), why = carStop(state, c, now, CELEB.fuel); return (
          <label key={c.id} data-stars={n} className={clsx("relative flex cursor-pointer flex-col items-center rounded-md border-3 border-line bg-surface p-1.5 text-center select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent")}><input type="radio" name="celeb-car" className="sr-only top-6 left-6" checked={own.id === c.id} onChange={() => setPicked(c.id)} />
            <CarSprite small model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} dirt={c.dirt} className={clsx("w-full max-w-26", !n && "opacity-60")} /><span className="text-xs leading-3.5 font-bold">{cat.carModel(c.model).name}</span>
            <span className="mt-0.5">{n ? <><Stars n={n} /><span className="sr-only">{t(`, ${n} bintang`, `, ${n} stars`)}</span></> : <span className="text-xs text-muted">{t("Tidak cocok", "Won't do")}</span>}</span>{why && <span className="text-xs leading-3.5 font-semibold text-danger">{say(why, c)}</span>}</label>); })}</div>
        {stars > 0 && stop && <div className="mt-2"><CarCare car={own} units={CELEB.fuel} /></div>}
      </fieldset>
    </div>) : <p className="py-8 text-center">{t("Semua mobilmu sedang keluar.", "All of your cars are out.")}</p>
    : <Quiet at={state.celeb.at} now={now} onTown={onTown} onBook={() => setTab("book")} />;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Tamu istimewa", "Special guests")} tab={tab} onTab={setTab} tabs={[{ value: "now", label: t("Yang datang", "In town"), content: request }, { value: "book", label: t(`Buku tamu ${met}/${celebs.length}`, `Guest book ${met}/${celebs.length}`), content: <Book lang={lang} /> }]}
      footer={tab === "now" && visit && own ? <><p className="mr-auto flex flex-wrap items-center gap-x-3 text-sm max-sm:w-full"><span className="sr-only">{t("Bayaran", "Pay")}</span><Price amount={pay!.coins} currency="coins" className="text-base" />{visit.gem && <span className={clsx("inline-flex items-center gap-1", stars < 3 && "opacity-60")}><Price amount={1} currency="credits" />{stars < 3 && <span className="text-xs">{t("kalau 3 bintang", "for 3 stars")}</span>}</span>}<span className="inline-flex items-center gap-1"><Power className="size-5" /><span className="sr-only">{energy(own).Word}</span>{CELEB.fuel}</span></p>
        <Button variant="secondary" loading={pending === "wave"} onClick={() => act("waveCeleb", { n: visit.n }, "wave")}>{t("Lain kali", "Next time")}</Button><Button disabled={!stars || !!stop} loading={pending === "celeb"} onClick={go}>{!stars ? t("Mobil belum cocok", "Not the right car") : stop ? say(stop, own) : t("Antar", "Drive")}</Button></> : undefined} />
  );
}
/** Nobody is here right now. */
function Quiet({ at, now, onTown, onBook }: { at: number; now: number; onTown: () => void; onBook: () => void }) {
  const { state } = useGame(), { lang, t } = useLang(), open = Object.values(state.business.plots).some((b) => levelOf(b, now) > 0), left = at - now;
  return <div className="flex flex-col items-center py-8 text-center short:py-3"><Clock aria-hidden className="size-9 text-accent" /><p className="wide mt-2 text-lg">{open ? t("Belum ada tamu di kota", "Nobody is in town right now") : t("Tamu datang ke usahamu", "Guests come to your businesses")}</p>
    <p className="mt-1 max-w-90">{open ? t(`Tamu berikutnya datang dalam ${formatDays(left / 1000, lang)}. Sehari ada paling banyak ${CELEB.perDay} tamu.`, `The next guest comes in ${formatDays(left / 1000, lang)}. There are at most ${CELEB.perDay} a day.`) : t("Bangun satu usaha di kota dulu. Setelah selesai, orang terkenal mulai mampir.", "Build a business in town first. Once it is finished, famous people start to visit.")}</p>
    <div className="mt-4 flex flex-wrap justify-center gap-2"><Button variant="secondary" onClick={onBook}>{t("Lihat buku tamu", "See the guest book")}</Button><Button onClick={onTown}>{t("Ke kota usaha", "Go to the town")}</Button></div></div>;
}
/** The way from stranger to best friend. */
function Hearts({ n, className }: { n: number; className?: string }) {
  const { t } = useLang(), top = bonds.at(-1)!.at;
  return <div className={className}><div className="relative mx-3 h-3"><div role="progressbar" aria-label={t("Persahabatan", "Friendship")} aria-valuemin={0} aria-valuemax={top} aria-valuenow={Math.min(n, top)} className="h-3 overflow-hidden rounded-pill border border-line-input bg-surface"><div className="h-full rounded-pill bg-danger" style={{ width: `${Math.min(1, n / top) * 100}%` }} /></div>
    {bonds.map((b) => <Heart key={b.at} aria-hidden className={clsx("absolute top-1/2 size-5.5 -translate-1/2", n >= b.at ? "fill-danger text-danger" : "fill-surface text-line-input")} strokeWidth={2.5} style={{ left: `${(b.at / top) * 100}%` }} />)}</div></div>;
}
/** S86. Everybody who can come, with a photo of the best ride. */
function Book({ lang }: { lang: "id" | "en" }) {
  const { state } = useGame(), { t } = useLang();
  return <><p className="mb-3 text-sm">{t(`Bintang dari setiap perjalanan dikumpulkan. ${bonds.map((b) => `${b.at} bintang: ${b.name[0].toLowerCase()}`).join(", ")}. Setiap langkah memberi koin dan gems.`, `The stars of all rides add up. ${bonds.map((b) => `${b.at} stars: ${b.name[1].toLowerCase()}`).join(", ")}. Every step gives coins and gems.`)}</p>
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 short:grid-cols-4">{celebs.map((c) => { const m = state.celeb.book[c.id], place = t(...kindOf(c.home).name), bond = m && bondOf(m.hearts); return (
      <li key={c.id} data-guest={c.id} data-met={!!m} className="flex flex-col rounded-md border-2 border-line bg-surface p-2 shadow-card">
        {/* The photo: the guest beside the car of the best ride. */}
        <div className={clsx("relative aspect-[4/3] overflow-hidden rounded-sm", m ? "bg-linear-to-b from-sky to-accent-soft" : "bg-surface-sunken")}><Avatar look={c.look} className={clsx("absolute bottom-0 left-[2%] h-[92%]", !m && "left-1/2! -translate-x-1/2 opacity-25 brightness-0")} />{m ? <><span className="absolute right-[-2%] bottom-[-3%] w-[66%]"><CarSprite small model={m.car.model} paint={m.car.paint} rim={m.car.rim} fit={m.car.fit} label={cat.carModel(m.car.model).name} /></span><span className="absolute top-1 right-1 rounded-pill bg-surface/85 px-1"><Stars n={m.best} /></span></> : <span aria-hidden className="wide absolute inset-0 grid place-items-center text-4xl text-surface">?</span>}</div>
        <p className="mt-1.5 leading-5 font-bold">{m ? c.name : t("Belum bertemu", "Not met yet")}</p><p className="text-xs leading-4 text-muted">{m ? <>{bond ? <b className="text-danger">{t(...bond.name)}</b> : t("Baru kenal", "Just met")}, {t(`${m.rides} kali diantar`, `${m.rides} ${m.rides > 1 ? "rides" : "ride"}`)}</> : t(...c.job)}</p>
        <p className="mb-1.5 text-xs leading-4">{t(`Suka ${place}`, `Likes the ${place}`)}{m && <span className="sr-only">{t(`, ${m.hearts} bintang`, `, ${m.hearts} stars`)}</span>}</p>{m && <Hearts n={m.hearts} className="mt-auto mb-1" />}</li>); })}</ul></>;
}
