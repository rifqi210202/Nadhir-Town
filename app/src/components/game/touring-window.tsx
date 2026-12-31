"use client";
import clsx from "clsx";
import { CalendarDays, Clock, MapPinned } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import * as cat from "@/game/catalog";
import { carStop, TUTORIAL_DONE, type Trip } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { member } from "@/game/kopdar";
import { useGame, useNow } from "@/game/store";
import { chapters, type PlaceId } from "@/game/story";
import { breakNow, nextBreak, payFor, styleOf, styles, TOURING, touringCall, type Invite, type StyleId } from "@/game/touring";
import { useStopText } from "./car-care";
import { useEnergy } from "./energy";
import { Notice } from "./notice";
import { useCollect } from "./rent-window";

const picture = (name: string) => `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}story/${name}.webp)`;
const townOf = (id: PlaceId) => chapters.find((c) => c.place === id)!;
const Crew = ({ who, size = "size-10" }: { who: string[]; size?: string }) => <span className="flex -space-x-2">{who.map((id) => <Avatar key={id} look={member(id).look} crop="face" label={member(id).name} className={clsx("rounded-pill border-2 border-surface bg-sky", size)} />)}</span>;

/** S199. The invitation on a long holiday. */
export function TouringCard({ call, onOpen, onHide }: { call: Invite; onOpen: () => void; onHide: () => void }) {
  const { act, pending } = useGame(), { t } = useLang(), who = member(call.host);
  return (
    <Notice id={`touring${call.key}`} look={who.look} label={t("Undangan touring", "Invitation to a road trip")} title={t(`Touring ke ${call.town.town[0]}!`, `Road trip to ${call.town.town[1]}!`)} onHide={onHide}
      line={<>{t(`“${call.holiday.name[0]}, libur ${call.holiday.days} hari. Ayo konvoi bareng!” — ${who.name}`, `“${call.holiday.name[1]}, ${call.holiday.days} days off. Let's drive out together!” — ${who.name}`)}<span className="mt-1 block"><Crew who={call.friends} size="size-7" /></span></>}>
      <Button size="sm" className="grow" onClick={onOpen}>{t("Setuju", "Agree")}</Button><Button size="sm" variant="secondary" loading={pending === "touring-no"} onClick={() => act("answerTouring", { key: call.key }, "touring-no")}>{t("Tolak", "Decline")}</Button>
    </Notice>
  );
}

/** The convoy on the road of the town. */
function OnTheRoad({ trip, now }: { trip: Trip; now: number }) {
  const { state } = useGame(), { t, lang } = useLang(), v = trip.convoy!, own = state.cars.find((c) => c.id === trip.car), town = townOf(v.town), out = now < trip.endsAt, done = Math.min(1, (now - trip.startedAt) / (trip.endsAt - trip.startedAt));
  return (
    <section data-testid="convoy" aria-label={t(`Touring ke ${town.town[0]}`, `Road trip to ${town.town[1]}`)} className="mb-4 overflow-hidden rounded-lg border-3 border-hud bg-surface"><div className="@container relative aspect-[2.1] max-h-64 w-full overflow-hidden short:max-h-44"><div aria-hidden className="absolute inset-x-0 top-0 h-[52%] bg-cover bg-bottom" style={{ backgroundImage: picture(`${v.town}-back`) }} /><div aria-hidden className="absolute inset-x-0 bottom-0 h-[62%] bg-size-[auto_100%] bg-repeat-x" style={{ backgroundImage: picture(`${v.town}-road`) }} />
      {v.friends.map((id, i) => { const c = member(id).car; return <div key={id} className="absolute bottom-[23%] w-[24%] max-w-48" style={{ left: `${5 + i * 31}%` }}><CarSprite small model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} view="side" label={member(id).name} /></div>; })}{own && <div className="absolute bottom-0 left-[20%] w-[27%] max-w-54"><CarSprite model={own.model} paint={own.paint} rim={own.rim} fit={own.fit} view="side" label={cat.carModel(own.model).name} /></div>}
      <p className="wide outlined absolute top-2 left-3 text-xl text-on-hud">{t(...town.town)}</p></div>
      <div className="p-3"><p className="flex flex-wrap items-center justify-between gap-2 font-bold"><span>{t(...styleOf(v.style).name)}</span><span role="status" className="text-sm">{out ? t(`Pulang dalam ${formatTime((trip.endsAt - now) / 1000, lang)}`, `Home in ${formatTime((trip.endsAt - now) / 1000, lang)}`) : t("Sudah sampai di rumah", "Back home")}</span></p>
        <div aria-hidden className="mt-1 h-2.5 overflow-hidden rounded-pill bg-surface-sunken"><div className="h-full rounded-pill bg-cta" style={{ width: `${done * 100}%` }} /></div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><Crew who={v.friends} />{out ? <span className="flex items-center gap-3 text-sm"><Price amount={trip.coins} currency="coins" />{v.credits > 0 && <Price amount={v.credits} currency="credits" />}<b>{trip.xp} XP</b></span> : <Collect trip={trip} />}</div></div></section>
  );
}
function Collect({ trip }: { trip: Trip }) { const { t } = useLang(), { pending } = useGame(), collect = useCollect(); return <Button size="sm" loading={pending === trip.id} onClick={() => collect(trip)}>{t("Ambil hadiah touring", "Collect")}<Price amount={trip.coins} currency="coins" className="text-on-cta!" /></Button>; }

/** S200. Who asks you, where to, with which car and how; and the towns you have been to together. */
export function TouringTab() {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), now = useNow(1000), energy = useEnergy(), say = useStopText(), call = state.tutorial >= TUTORIAL_DONE ? touringCall(state, now) : null, trip = state.trips.find((x) => x.convoy), here = breakNow(now), next = nextBreak(now), date = (day: string) => new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(day)), [style, setStyle] = useState<StyleId>("easy"), x = styleOf(style), pay = payFor(style, state.level);
  const cars = state.cars.filter((c) => c.place).map((c) => ({ c, stop: carStop(state, c, now, x.fuel) })).sort((a, b) => +!!a.stop - +!!b.stop), [pick, setPick] = useState(""), chosen = cars.find((y) => y.c.id === pick) ?? cars[0], why = !chosen ? t("Tidak ada mobil di garasi", "No car in the garage") : chosen.stop ? say(chosen.stop, chosen.c) : state.coins < pay.cost ? t("Koin kurang", "Not enough coins") : null;
  const go = () => call && chosen && act("answerTouring", { key: call.key, yes: { id: uid(), car: chosen.c.id, style } }, "touring-go");
  const card = "relative cursor-pointer rounded-md border-2 border-line bg-surface select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";
  return (<div data-testid="touring">
    {trip && <OnTheRoad trip={trip} now={now} />}
    {call ? (<>
      <div className="relative overflow-hidden rounded-lg border-3 border-hud bg-cover bg-center" style={{ backgroundImage: picture(`${call.town.place}-wide`) }}><div className="flex min-h-40 flex-col justify-end bg-linear-to-t from-hud/85 via-hud/35 to-transparent p-3 text-on-hud short:min-h-28"><p className="text-sm font-bold">{t(`${member(call.host).name} mengajak touring ke`, `${member(call.host).name} asks you along to`)}</p><h3 className="wide outlined text-2xl leading-8">{t(...call.town.town)}</h3><p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold"><Crew who={call.friends} size="size-9" /><span className="inline-flex items-center gap-1"><CalendarDays aria-hidden className="size-4" />{t(...call.holiday.name)}, {t(`${call.holiday.days} hari`, `${call.holiday.days} days`)}</span></p></div></div>
      <fieldset className="mt-3"><legend className="wide mb-1.5 text-lg">{t("Mau gaya apa?", "How do you want to travel?")}</legend><div className="grid gap-2 sm:grid-cols-3 short:grid-cols-3">{styles.map((s) => { const p = payFor(s.id, state.level); return (
        <label key={s.id} data-style={s.id} className={clsx(card, "p-2.5")}><input type="radio" name="style" className="sr-only" checked={style === s.id} onChange={() => setStyle(s.id)} /><b className="block">{t(...s.name)}</b><span className="block text-sm leading-4.5 text-muted">{t(...s.says)}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 text-sm"><span className="inline-flex items-center gap-1"><Clock aria-hidden className="size-4" />{t(`${s.hours} jam`, `${s.hours} hours`)}</span><span>{t("Bekal", "Costs")} <Price amount={p.cost} currency="coins" className="align-middle text-sm" /></span></span>
          <span className="mt-1 flex flex-wrap items-center gap-x-2 border-t border-line pt-1 text-sm"><Price amount={p.coins} currency="coins" className="text-sm" />{p.credits > 0 && <Price amount={p.credits} currency="credits" className="text-sm" />}<b>{p.xp} XP</b></span></label>); })}</div></fieldset>
      <fieldset className="mt-3"><legend className="wide mb-1.5 text-lg">{t("Bawa mobil yang mana?", "Which car?")}</legend><div className="flex gap-2 overflow-x-auto pb-1">{cars.map(({ c, stop }) => { const name = cat.carModel(c.model).name; return (
        <label key={c.id} className={clsx(card, "w-34 shrink-0 overflow-hidden")}><input type="radio" name="touring-car" className="sr-only" checked={chosen?.c.id === c.id} onChange={() => setPick(c.id)} /><CarStage model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} /><span className="block px-2 pt-1 text-sm leading-4 font-bold">{name}</span><span className={clsx("block px-2 pb-1.5 text-xs", stop ? "text-danger" : "text-muted")}>{stop ? say(stop, c) : t(`Pakai ${x.fuel} ${energy(c).word}`, `Uses ${x.fuel} ${energy(c).word}`)}</span></label>); })}</div></fieldset>
      <div className="mt-3 flex flex-wrap gap-2"><Button className="grow" disabled={!!why} loading={pending === "touring-go"} onClick={go}>{why ?? <>{t("Setuju, berangkat!", "Agree, let's go!")}<Price amount={pay.cost} currency="coins" className="text-on-cta!" /></>}</Button><Button variant="secondary" loading={pending === "touring-no"} onClick={() => act("answerTouring", { key: call.key }, "touring-no")}>{t("Tolak", "Decline")}</Button></div>
      <p className="mt-2 text-sm text-muted">{t("Mobilnya keluar sampai touring selesai. Kota yang baru pertama didatangi memberi cap paspor.", "The car is away until the trip is over. The first visit to a town gives a passport stamp.")}</p></>)
      : !trip && <div className="rounded-lg bg-accent-soft p-4 text-center"><MapPinned aria-hidden className="mx-auto size-12 text-accent" /><p className="wide mt-1 text-lg">{here ? t("Libur panjang ini sudah kamu jawab", "You have answered for this holiday") : t("Teman mengajak touring setiap libur panjang", "Friends ask you along on every long holiday")}</p><p className="mt-1">{state.level < TOURING.level ? t(`Undangan mulai datang di level ${TOURING.level}.`, `Invitations start at level ${TOURING.level}.`) : <>{t("Libur panjang berikutnya", "The next long holiday")}: <b>{t(...next.name)}</b>, {date(next.from)} ({t(`${next.days} hari`, `${next.days} days`)}).</>}</p></div>}
    <h3 className="wide mt-4 mb-1.5 text-lg">{t(`Kota yang sudah didatangi (${state.touring.book.length} dari ${chapters.length - 1})`, `Towns you have been to (${state.touring.book.length} of ${chapters.length - 1})`)}</h3>
    <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 short:grid-cols-7">{chapters.filter((c) => c.place !== "city").map((c) => { const on = state.touring.book.includes(c.place); return <li key={c.place} data-town={c.place} data-on={on} className="min-w-0 text-center"><span aria-hidden className={clsx("block aspect-square rounded-md border-2 bg-cover bg-center", on ? "border-coins" : "border-line opacity-50 grayscale")} style={{ backgroundImage: picture(`${c.place}-card`) }} /><span className="mt-0.5 block text-xs leading-3.5 font-semibold">{t(...c.town)}{on && <span className="sr-only"> {t("sudah didatangi", "visited")}</span>}</span></li>; })}</ul>
  </div>);
}
