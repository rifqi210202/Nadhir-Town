"use client";
import clsx from "clsx";
import { Check, Heart, Lock, MessageCircle, Megaphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import type { Roll } from "@/components/ui/wheel-art";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatDays } from "@/components/ui/format";
import { CoffeeIcon, FameIcon, FuelIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { carStop, type Outcome, type State } from "@/game/engine";
import { useLang, type Text } from "@/game/i18n";
import { arrival, barista, bondOf, bonds, CAFE_NAME, captain, contacts, entryAt, guestsAt, KOPDAR, meetNow, members, nextMeets, polite, rankOf, ranks, topic, weekday, type Guest, type Meet, type Topic } from "@/game/kopdar";
import { writeChance } from "@/game/mail";
import type { Seen } from "@/game/people";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { CarCare, useStopText } from "./car-care";
import { Notice } from "./notice";
import { Contacts, SaveContact, SecretSign } from "./secret";
import { useEnergy } from "./energy";

const SOON = 700, dayNames: Text[] = [["Minggu", "Sunday"], ["Senin", "Monday"], ["Selasa", "Tuesday"], ["Rabu", "Wednesday"], ["Kamis", "Thursday"], ["Jumat", "Friday"], ["Sabtu", "Saturday"]];
export const meetName = (x: Meet): Text => (x.kind === "sunmori" ? [`Sunmori ${x.route!.name[0]}`, `Sunmori to ${x.route!.name[1]}`] : [`Kopdar ${x.theme!.name[0]}`, `Kopdar: ${x.theme!.name[1]}`]);
const hostOf = (x: Meet) => (x.kind === "sunmori" ? captain : barista);
/** Fame points, always with the same picture. */
export const Fame = ({ n, className }: { n: string | number; className?: string }) => <span className={clsx("inline-flex items-center gap-1 font-bold whitespace-nowrap", className)}><FameIcon className="size-5 shrink-0" />{n}</span>;

/** S66. Somebody calls: there is a meet today. Joining is up to you. */
export function MeetCard({ meet, onJoin, onHide }: { meet: Meet; onJoin: () => void; onHide: () => void }) {
  const { act, pending } = useGame(), { t } = useLang(), who = hostOf(meet), ride = meet.kind === "sunmori";
  return (
    <Notice id={`meet${meet.n}`} look={who.look} label={t("Undangan kopdar", "Invitation to a car meet")} title={ride ? t("Hari ini Sunmori!", "It is Sunmori today!") : t(`Kopdar hari ini: ${meet.theme!.name[0]}`, `Meet today: ${meet.theme!.name[1]}`)} onHide={onHide}
      line={<>{ride ? t(`“Kita jalan bareng lewat ${meet.route!.name[0]}, lalu ngopi di ${CAFE_NAME}!” — ${who.name}`, `“We ride past ${meet.route!.name[1]}, then have coffee at ${CAFE_NAME}!” — ${who.name}`) : t(`“Anak-anak sudah kumpul di ${CAFE_NAME}. Kursimu masih kosong!” — ${who.name}`, `“Everybody is at ${CAFE_NAME} already. There is a chair for you!” — ${who.name}`)}
        <span className="mt-1 flex items-center gap-2"><span aria-hidden className="flex -space-x-2">{guestsAt(meet).map(({ m }) => <Avatar key={m.id} look={m.look} crop="face" className="size-7 rounded-pill border-2 border-surface bg-sky" />)}</span><Fame n={t(`+${KOPDAR.fame[meet.kind]} ketenaran`, `+${KOPDAR.fame[meet.kind]} fame`)} className="text-sm" /></span></>}>
      <Button size="sm" className="grow" onClick={onJoin}>{t("Ikut", "Join")}</Button><Button size="sm" variant="secondary" loading={pending === "refuse-meet"} onClick={() => act("refuseMeet", { n: meet.n }, "refuse-meet")}>{t("Tidak ikut", "Not today")}</Button>
    </Notice>
  );
}

const seenOf = (c: Seen): Seen => ({ model: c.model, paint: c.paint, ...(c.rim && { rim: c.rim }), ...(c.fit && { fit: c.fit }) });
/** S67. Which car comes along, and for a Sunmori the ride there. */
export function MeetWindow({ onClose, onArrive }: { onClose: () => void; /** You are at the coffee shop. */ onArrive: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), energy = useEnergy(), now = useNow(1000), say = useStopText(), live = meetNow(now), [riding, setRiding] = useState<{ meet: Meet; car: Seen } | null>(null);
  const units = live ? KOPDAR.fuel[live.kind] : 0, home = state.cars.filter((c) => { const x = carStop(state, c, now, units); return x !== "trip" && x !== "bet"; }), worth = (c: Seen) => (live ? arrival(live, c).total : 0);
  const [pick, setPick] = useState(() => [...home].sort((a, b) => Number(!!carStop(state, a, now, units)) - Number(!!carStop(state, b, now, units)) || worth(b) - worth(a))[0]?.id ?? "");
  const own = home.find((c) => c.id === pick) ?? home[0], stop = own && carStop(state, own, now, units), Power = energy(own).Icon;
  if (riding) return <GameWindow open onOpenChange={(o) => !o && onArrive()} title={t(...meetName(riding.meet))}><SunmoriRide meet={riding.meet} car={riding.car} onDone={onArrive} /></GameWindow>;
  if (!live) return <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={t("Kopdar", "Car meet")}><p>{t("Kopdar hari ini sudah selesai.", "Today's meet is over.")}</p><Upcoming now={now} /></GameWindow>;
  const get = own && arrival(live, own), who = hostOf(live);
  const join = async () => { if (!own || !get) return; const out = await act("joinMeet", { n: live.n, car: own.id }, "join-meet"); if (!out) return; if (live.kind === "sunmori") setRiding({ meet: live, car: seenOf(own) }); else onArrive(); };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(...meetName(live))} footer={<><p className="mr-auto flex items-center gap-1.5 text-sm"><Power className="size-6" />{units} {energy(own).word}</p><Button confirm disabled={!own || !!stop} loading={pending === "join-meet"} onClick={join}>{live.kind === "sunmori" ? t("Berangkat", "Let's ride") : t("Datang ke kedai", "Go to the shop")}</Button></>}>
      <div className="flex items-center gap-3"><Avatar look={who.look} crop="face" className="size-14 shrink-0 rounded-pill bg-sky short:size-11" /><p className="min-w-0 leading-5"><b>{who.name}:</b> {live.theme ? t(`“Malam ini temanya ${live.theme.ask[0]}. Kalau punya, bawa! Yang lain juga boleh.”`, `“The theme is ${live.theme.ask[1]}. Bring one if you have it! Anything else is fine too.”`) : t(`“Semua mobil boleh ikut. Rutenya ${live.route!.name[0]}, pelan-pelan saja.”`, `“Every car is welcome. We go past ${live.route!.name[1]}, nice and slow.”`)}</p></div>
      <fieldset className="mt-3"><legend className="wide mb-1.5 text-lg">{t("Bawa mobil yang mana?", "Which car do you bring?")}</legend>
        <div className="flex gap-2 overflow-x-auto pb-1">{home.map((c) => { const x = carStop(state, c, now, units); return (
          <label key={c.id} className="relative w-34 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-line select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:-outline-offset-4 has-focus-visible:outline-accent">
            <input type="radio" name="meet-car" className="sr-only top-6 left-6" checked={own?.id === c.id} onChange={() => setPick(c.id)} /><CarStage model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} /><span className="block px-2 pt-1 text-sm leading-4 font-bold">{cat.carModel(c.model).name}</span><span className="block px-2 pb-1.5 text-sm">{x ? <span className="text-danger">{say(x, c)}</span> : <Fame n={`+${worth(c)}`} />}</span></label>); })}</div></fieldset>
      {own && stop && <div className="mt-3"><CarCare car={own} units={units} onUse={setPick} /></div>}
      {get && <section aria-label={t("Ketenaran yang kamu dapat", "The fame you get")} className="mt-3 rounded-md border-2 border-accent bg-accent-soft p-3"><h3 className="wide flex items-center justify-between gap-2">{t("Ketenaran saat datang", "Fame when you arrive")}<Fame n={`+${get.total}`} className="text-lg" /></h3>
        <ul className="mt-1 grid gap-x-6 text-sm sm:grid-cols-3">{([[t("Datang", "Being there"), get.base, true], [live.theme ? t(`Cocok dengan tema: ${live.theme.ask[0]}`, `Fits the theme: ${live.theme.ask[1]}`) : t("Tema bebas", "No theme today"), get.theme, !!live.theme], [t("Part dan pelek di mobil", "Parts and rims on the car"), get.parts, true]] as [string, number, boolean][]).filter((x) => x[2]).map(([name, n]) => <li key={name} className="flex items-baseline justify-between gap-2 border-b border-line py-1"><span>{name}</span><b>+{n}</b></li>)}</ul></section>}
      <p className="mt-2 text-sm text-muted">{t("Mobilmu langsung bisa dipakai lagi setelahnya. Orang-orang di kopdar adalah tokoh buatan.", "You can use your car again right after. The people at the meet are made up.")}</p>
    </GameWindow>
  );
}

const RIDE = 9500, picture = (name: string) => `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}story/${name}.webp)`;
/** The convoy: five cars on the road of one of the towns. It drives by itself, and the horn is yours. */
function SunmoriRide({ meet, car, onDone }: { meet: Meet; car: Seen; onDone: () => void }) {
  const { t } = useLang(), [at, setAt] = useState(0), [beeps, setBeeps] = useState(0), town = meet.route!.town, pals = guestsAt(meet).slice(0, 4), over = at >= 1, roll = useRef<Roll>({ v: 14, slip: 0 });
  useEffect(() => { roll.current = { v: over ? 0 : 14, slip: 0 }; }, [over]);
  useEffect(() => { const t0 = performance.now(), id = setInterval(() => { const x = Math.min(1, (performance.now() - t0) / RIDE); setAt(x); if (x === 1) clearInterval(id); }, 100); return () => clearInterval(id); }, []);
  const line = at < 0.3 ? t(`${captain.name}: “Pagi semua! Ikuti lampuku, ya.”`, `${captain.name}: “Morning, everybody! Follow my lights.”`) : at < 0.7 ? t(`Rombongan lewat ${meet.route!.name[0]}. Orang di pinggir jalan melambai!`, `The convoy passes ${meet.route!.name[1]}. People wave from the roadside!`) : over ? t(`Sampai di ${CAFE_NAME}. Bau kopinya tercium dari parkiran.`, `You are at ${CAFE_NAME}. You can smell the coffee from the lot.`) : t("Sedikit lagi sampai. Waktunya ngopi!", "Almost there. Time for coffee!");
  // From the back row to the front, so nearer cars cover the ones behind them.
  const row: { key: string; car: Seen; x: number; lane: 0 | 1; me?: boolean; name: string }[] = [...pals.map(({ m }, i) => ({ key: m.id, name: m.name, car: m.car, x: [56, 17, 68, 1][i], lane: (i < 2 ? 0 : 1) as 0 | 1 })), { key: "me", name: t("Kamu", "You"), car, x: 34.5, lane: 1, me: true }];
  return (
    <div className="space-y-3 short:grid short:grid-cols-[minmax(0,1fr)_15rem] short:items-center short:gap-3 short:space-y-0">
      <div data-testid="ride" className="@container relative aspect-[16/9] overflow-hidden rounded-lg border-3 border-hud bg-sky max-sm:aspect-[4/3]" style={{ containerType: "size" }}>
        <div aria-hidden className="absolute -top-[2%] left-0 h-[46%] w-[130%] bg-cover bg-bottom" style={{ backgroundImage: picture(`${town}-back`), transform: `translateX(${-at * 22}%)`, transition: "transform .12s linear" }} />
        <div aria-hidden className={clsx("ride-road", over && "is-still")} style={{ backgroundImage: picture(`${town}-road`) }} />
        <div aria-hidden className="absolute inset-0 bg-linear-to-b from-[#ffd9a0]/45 via-[#ffb98a]/15 to-transparent" />
        {row.map((x, i) => (
          <div key={x.key} aria-hidden className="absolute w-[31cqw]" style={{ left: `${x.x}%`, bottom: x.lane ? "3%" : "27%", transform: `translateX(${over ? 0 : Math.sin(at * 14 + i * 2) * 5}%)`, transition: "transform .3s linear" }}>
            <div key={x.me ? beeps : 0} className={clsx(x.me && beeps ? "anim-pop" : "")}><div className={clsx("ride-car", over && "is-still")} style={{ animationDelay: `${-i * 0.13}s` }}><CarSprite small model={x.car.model} paint={x.car.paint} rim={x.car.rim} fit={x.car.fit} view="side" roll={roll} /></div></div>
            <span className={clsx("absolute left-1/2 -translate-x-1/2 rounded-pill border-2 border-surface px-1.5 text-xs leading-4 font-bold whitespace-nowrap", x.lane ? "bottom-[4%]" : "top-0", x.me ? "bg-coins text-on-cta" : "bg-hud text-on-hud")}>{x.name}</span>
            {x.me && beeps > 0 && <span key={beeps} className="wide anim-ride-beep absolute top-0 right-0 z-10 rounded-md border-2 border-hud bg-surface px-2 text-sm text-ink">{t("Tin tin!", "Beep beep!")}</span>}
          </div>))}
      </div>
      <div className="space-y-3">
        <div role="progressbar" aria-label={t("Perjalanan", "The ride")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(at * 100)} className="relative h-5 rounded-pill border-2 border-hud bg-surface-sunken"><div className="h-full rounded-pill bg-linear-to-b from-cta-top to-cta" style={{ width: `${Math.max(5, at * 100)}%` }} /><CoffeeIcon className="absolute -top-3 -right-1.5 size-9" /></div>
        <p role="status" className="min-h-12 leading-6 font-semibold short:min-h-18">{line}</p>
        <div className="flex flex-wrap justify-end gap-2"><Button variant="secondary" onClick={() => { play("horn"); setBeeps(beeps + 1); }}><Megaphone aria-hidden className="size-5" />{t("Klakson", "Horn")}</Button><Button onClick={onDone}>{over ? t("Masuk ke kedai", "Go inside") : t("Langsung ke kedai", "Skip the ride")}</Button></div>
      </div>
    </div>
  );
}

/** The next meets with their days, so nobody has to guess. */
function Upcoming({ now, count = 3 }: { now: number; count?: number }) {
  const { t } = useLang();
  return <ul aria-label={t("Kopdar berikutnya", "Next meets")} className="mt-2 grid grid-cols-3 gap-1.5 short:mt-1">{nextMeets(now, count).map((x) => (
    <li key={x.n} className={clsx("rounded-md border-2 px-1 py-1 text-center leading-4", x.kind === "sunmori" ? "border-cta-edge bg-warning-soft" : "border-line bg-surface-sunken")}><b className="wide block text-sm">{t(...dayNames[weekday(x.n)])}</b><span className="text-xs">{x.kind === "sunmori" ? "Sunmori" : t(...x.theme!.name)}</span></li>))}</ul>;
}
/** How known you are, and how far it is to the next step. */
export function FameBar({ fame, className }: { fame: number; className?: string }) {
  const { lang, t } = useLang(), k = rankOf(fame), next = ranks[k + 1], n = (x: number) => formatAmount(x, lang);
  return <div className={className}><p className="flex items-center justify-between gap-2 text-sm leading-5"><b className="truncate">{t(...ranks[k].name)}</b><Fame n={next ? `${n(fame)}/${n(next.at)}` : n(fame)} /></p><div role="progressbar" aria-label={t("Ketenaran", "Fame")} aria-valuemin={0} aria-valuemax={next?.at ?? fame} aria-valuenow={fame} className="h-2.5 overflow-hidden rounded-pill border border-line-input bg-surface-sunken"><div className="h-full rounded-pill bg-linear-to-b from-cta-top to-cta" style={{ width: `${next ? ((fame - ranks[k].at) / (next.at - ranks[k].at)) * 100 : 100}%` }} /></div></div>;
}

/** Under the coffee shop: what is on, who is there, and what people think of you. */
export function CafePanel({ meet, now, className, onJoin, onTalk, onCircle, onVisit }: { /** Goes to the garage of a rare friend. */ onVisit: (id: string) => void; meet: Meet | null; now: number; className: string; onJoin: () => void; onTalk: (id: string) => void; onCircle: () => void }) {
  const { state } = useGame(), { lang, t } = useLang(), entry = entryAt(state, meet), who = meet ? hostOf(meet) : barista, known = contacts(state).length, all = !!entry && entry.talked.length >= KOPDAR.people;
  return (
    <section aria-label={t("Kedai kopi", "Coffee shop")} className={className}>
      <div className="flex items-center gap-3"><Avatar look={who.look} crop="face" className="size-13 shrink-0 rounded-pill bg-sky short:size-10" />
        <div className="min-w-0 grow leading-5"><p className="font-bold">{meet ? t(...meetName(meet)) : who.name}</p>
          <p role="status" className="text-sm leading-4.5">{!meet ? t("“Hari ini kedai tenang. Kopdar berikutnya:”", "“A quiet day in the shop. The next meets:”") : !entry ? t("Bawa mobilmu, lalu ajak orang-orangnya mengobrol.", "Bring your car, then talk to the people.") : all ? t("Semua sudah kamu ajak mengobrol. Sampai kopdar berikutnya!", "You talked to everybody. See you at the next one!") : !entry.talked.length ? t(`Mobilmu sudah parkir, +${arrival(meet, entry.car).total} ketenaran! Ketuk orangnya untuk mengobrol.`, `Your car is parked, +${arrival(meet, entry.car).total} fame! Tap somebody to talk.`) : t(`Ketuk orangnya untuk mengobrol. Baru ${entry.talked.length} dari ${KOPDAR.people}.`, `Tap somebody to talk. You met ${entry.talked.length} of ${KOPDAR.people} so far.`)}</p>
          {meet && <p className="text-sm text-muted short:hidden">{t(`Selesai dalam ${formatDays((meet.end - now) / 1000, lang)}.`, `Over in ${formatDays((meet.end - now) / 1000, lang)}.`)}</p>}</div>
        {meet && !entry && <Button className="shrink-0" onClick={onJoin}>{t("Ikut", "Join")}</Button>}</div>
      <SecretSign spot="cafe" now={now} onVisit={onVisit} className="mt-2 short:mt-1" />
      {meet ? <ul className="mt-2 grid grid-cols-6 gap-1 short:mt-1">{guestsAt(meet).map(({ m }) => { const done = !!entry?.talked.includes(m.id), bond = bondOf(state.kopdar.friends[m.id]); return (
        <li key={m.id}><button type="button" onClick={() => (entry ? onTalk(m.id) : onJoin())} aria-label={done ? t(`${m.name}, sudah mengobrol`, `${m.name}, you already talked`) : t(`Ajak ${m.name} mengobrol`, `Talk to ${m.name}`)} className="flex w-full flex-col items-center rounded-md hover:brightness-105"><span className="relative"><Avatar look={m.look} crop="face" className={clsx("size-12 rounded-pill border-3 bg-sky short:size-9", done ? "border-success" : bond ? "border-coins" : "border-line-input")} />{entry && <span aria-hidden className={clsx("absolute -right-1 -bottom-0.5 grid size-5 place-items-center rounded-pill border-2 border-surface", done ? "bg-success text-surface" : "bg-cta text-on-cta")}>{done ? <Check className="size-3" strokeWidth={5} /> : <MessageCircle className="size-3" strokeWidth={4} />}</span>}</span><span className="max-w-full truncate px-0.5 text-xs leading-4 font-bold tracking-tight">{m.name.split(" ").at(-1)}</span></button></li>); })}</ul> : <Upcoming now={now} />}
      <div className="mt-2 flex items-center gap-3 border-t-2 border-line pt-2 short:mt-1 short:pt-1"><FameBar fame={state.kopdar.fame} className="min-w-0 grow" /><Button size="sm" variant="secondary" className="shrink-0" onClick={onCircle}>{t(`Koneksi ${known}`, `Contacts ${known}`)}</Button></div>
    </section>
  );
}

const Hearts = ({ bond, className }: { bond: number; className?: string }) => { const { t } = useLang(); return <span role="img" aria-label={t(`${bond} dari ${bonds.length} hati`, `${bond} of ${bonds.length} hearts`)} className={clsx("inline-flex", className)}>{bonds.map((b, i) => <Heart key={b.at} aria-hidden className={clsx("size-4", i < bond ? "fill-danger text-danger" : "text-line-input")} strokeWidth={2.5} />)}</span>; };
/** S68. A talk: they say something, and you pick what to talk about. */
export function TalkWindow({ guest: g, next, onNext, onClose }: { guest: Guest; /** Somebody else you have not talked to. */ next?: string; onNext: (id: string) => void; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), { m } = g, done = !!state.kopdar.entry?.talked.includes(m.id), [said, setSaid] = useState<{ topic: Topic; talk: NonNullable<Outcome["talk"]> } | null>(null), [soon, setSoon] = useState(false), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const bond = bondOf(state.kopdar.friends[m.id]), n = members.indexOf(m), ask = async (id: Topic) => { const out = await act("talk", { who: m.id, topic: id }, `talk-${m.id}`); if (out?.talk) { setSaid({ topic: id, talk: out.talk }); setSoon(true); timer.current = setTimeout(() => setSoon(false), SOON); } };
  const answer = said && (said.talk.good ? topic(said.topic).yes[n % 2] : said.talk.fresh ? polite[n % polite.length] : polite[1 + (n % 2)]);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={m.name}>
      <div className="short:grid short:grid-cols-2 short:gap-3"><div>
      <div className="relative"><CarStage tall model={m.car.model} paint={m.car.paint} rim={m.car.rim} fit={m.car.fit} label={cat.carModel(m.car.model).name} className="rounded-md" carClass="max-w-64" /><Avatar look={m.look} className="absolute bottom-0 left-2 h-32 short:h-24" /></div>
      <p className="mt-2 flex flex-wrap items-center justify-between gap-x-3 text-sm"><span><b>{t(...m.work)}</b>, {cat.carModel(m.car.model).name}</span><Hearts bond={bond} /></p></div><div>
      <p role="status" key={said ? "b" : "a"} className="anim-fade relative mt-2 rounded-md border-2 border-accent bg-accent-soft p-3 leading-5.5 before:absolute before:-top-2 before:left-8 before:size-3.5 before:rotate-45 before:border-t-2 before:border-l-2 before:border-accent before:bg-accent-soft short:mt-0 short:p-2">“{t(...(answer ?? (done ? polite[2] : g.line)))}”</p>
      {said ? <div className="mt-3"><p className="flex flex-wrap items-center gap-x-4 gap-y-1"><Fame n={t(`+${said.talk.fame} ketenaran`, `+${said.talk.fame} fame`)} />{said.talk.fresh && <b className="text-success">{t("Koneksi baru!", "New connection!")}</b>}{said.talk.bond && !(said.talk.fresh && said.talk.bond === 1) && <span className="font-bold">{t(`Sekarang kalian ${bonds[said.talk.bond - 1].name[0].toLowerCase()}`, `You are now a ${bonds[said.talk.bond - 1].name[1].toLowerCase()}`)}</span>}</p>
          {said.talk.good && <p className="mt-1 text-sm">{t("Topiknya pas! Kalian jadi dua kali lebih cepat akrab.", "The right topic! You get closer twice as fast.")}</p>}{said.talk.all && <p className="mt-1 flex items-center gap-1.5 text-sm">{t("Semua orang sudah kamu sapa. Bonus:", "You have met everybody here. Bonus:")} <Price amount={KOPDAR.all} currency="coins" /></p>}
          <div className="mt-3 flex flex-wrap items-center justify-end gap-2"><SaveContact who={m.id} className="mr-auto text-sm" />{next ? <Button disabled={soon} onClick={() => onNext(next)}>{t("Orang berikutnya", "Next person")}</Button> : <Button disabled={soon} onClick={onClose}>{t("Selesai", "Done")}</Button>}</div></div>
        : done ? <p className="mt-3 text-sm text-muted">{t("Kalian sudah mengobrol di kopdar ini. Ketemu lagi di kopdar berikutnya.", "You already talked at this meet. See you at the next one.")}</p>
        : <><p className="mt-3 mb-1.5 text-sm font-semibold">{t("Mau membahas apa? Kata-katanya memberi petunjuk.", "What do you talk about? Their words give you a hint.")}</p><div className="grid gap-2 short:gap-1.5">{g.choices.map((id) => <Button key={id} variant="secondary" className="w-full short:h-9" loading={pending === `talk-${m.id}`} onClick={() => ask(id)}>{t(...topic(id).name)}</Button>)}</div></>}</div></div>
    </GameWindow>
  );
}

/** S69. Everybody you know, and the ladder of fame. */
export function CircleWindow({ state, onVisit, onClose }: { onVisit: (id: string) => void; state: State; onClose: () => void }) {
  const { lang, t } = useLang(), known = contacts(state), k = rankOf(state.kopdar.fame), n = (x: number) => formatAmount(x, lang);
  const people = (
    <><p className="mb-2">{known.length ? t(`Kamu kenal ${known.length} dari ${members.length} orang. Makin banyak dan makin akrab, makin bagus hadiah di surat mereka. Peluang datang surat dari teman: ${Math.round(writeChance(known.length) * 100)}% setiap hari.`, `You know ${known.length} of ${members.length} people. The closer you are, the better the gifts in their letters. The chance of a letter from a friend: ${Math.round(writeChance(known.length) * 100)}% every day.`) : t("Belum ada koneksi. Datang ke kopdar dan ajak orang mengobrol.", "No connections yet. Go to a meet and talk to people.")}</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">{[...known.map((x) => x.m), ...members.filter((m) => !known.some((x) => x.m === m))].map((m) => { const x = known.find((y) => y.m === m); return (
        <li key={m.id} className={clsx("flex items-center gap-2 rounded-md border-2 p-1.5", x ? "border-line bg-surface shadow-card" : "border-dashed border-line-input bg-surface-sunken")}><span className="size-12 shrink-0 overflow-hidden rounded-pill bg-sky"><Avatar look={m.look} crop="face" className={clsx("size-full", !x && "opacity-55 brightness-0")} /></span>
          <p className="min-w-0 leading-4.5">{x ? <><b className="block truncate">{m.name}</b><span className="block truncate text-xs">{t(...m.work)}</span><Hearts bond={x.bond} /><span className="block text-xs font-semibold text-accent">{t(...bonds[x.bond - 1].name)}</span></> : <><b className="block">???</b><span className="block text-xs text-muted">{t("Belum kenal", "Not met yet")}</span></>}</p></li>); })}</ul></>
  );
  const fame = (
    <><FameBar fame={state.kopdar.fame} /><p className="my-2 text-sm">{t("Ketenaran datang dari kopdar dan Sunmori. Setiap gelar baru membawa surat berisi hadiah, dan setiap Senin sponsor mengirim uang.", "Fame comes from the meets. Every new rank brings a letter with a gift, and a sponsor sends money every Monday.")}</p>
      <ol className="space-y-1.5">{ranks.slice(1).map((r, i) => { const on = i + 1 <= k; return (
        <li key={r.at} aria-current={i + 1 === k ? "step" : undefined} className={clsx("flex flex-wrap items-center gap-x-3 gap-y-0.5 rounded-md border-2 px-3 py-1.5", i + 1 === k ? "border-accent bg-accent-soft" : "border-line bg-surface")}>{on ? <Check aria-label={t("Tercapai", "Reached")} className="size-5 shrink-0 text-success" strokeWidth={4} /> : <Lock aria-hidden className="size-5 shrink-0 text-muted" />}<b className="wide min-w-34 grow">{t(...r.name)}</b><Fame n={n(r.at)} className="text-sm" />
          <span className="flex basis-full flex-wrap items-center gap-x-3 pl-8 text-sm sm:basis-auto sm:pl-0"><span className="inline-flex items-center gap-1.5">{t("Hadiah", "Gift")} <Price amount={r.gift.coins} currency="coins" className="text-sm" />{r.gift.credits && <Price amount={r.gift.credits} currency="credits" className="text-sm" />}</span><span className="inline-flex items-center gap-1.5">{t("per minggu", "a week")} <Price amount={r.week} currency="coins" className="text-sm" /></span></span></li>); })}</ol></>
  );
  return <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Koneksi dan ketenaran", "Connections and fame")} tabs={[{ value: "people", label: t(`Koneksi (${known.length})`, `Connections (${known.length})`), content: people }, { value: "contacts", label: t("Kontak", "Contacts"), content: <Contacts onVisit={onVisit} /> }, { value: "fame", label: t("Ketenaran", "Fame"), content: fame }]} />;
}
