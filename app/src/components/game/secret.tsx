"use client";
import clsx from "clsx";
import { Check, Flag, House, Lock, Phone, Stamp, Star, UserPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Car3D } from "@/components/ui/car-3d";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import * as cat from "@/game/catalog";
import { useLang } from "@/game/i18n";
import { contacts, member } from "@/game/kopdar";
import { canSave, contactOf, isSecret, places, secret, secretHere, secrets, STAMP, type Contact, type Secret, type Spot } from "@/game/secret";
import { play } from "@/game/sound";
import { useGame } from "@/game/store";

/** The mark of a rare friend. */
export const SecretBadge = ({ className }: { className?: string }) => <span className={clsx("wide inline-flex items-center gap-1 rounded-pill border-2 border-surface bg-coins px-2 text-xs leading-5 text-on-cta shadow-card", className)}><Star aria-hidden className="size-3.5 fill-current" />Secret</span>;
/** Rays of light behind a rare guest. */
const Aura = ({ color, className }: { color: string; className?: string }) => <span aria-hidden className={clsx("secret-aura absolute rounded-pill", className)} style={{ background: `repeating-conic-gradient(color-mix(in srgb, ${color} 55%, white) 0 12deg, #ffd23f 12deg 24deg)` }} />;
export const lookOf = (id: string) => (isSecret(id) ? secret(id).look : member(id).look), nameOf = (id: string) => (isSecret(id) ? secret(id).name : member(id).name);

/** A press keeps the number, and tells where to find it. */
export function SaveContact({ who, disabled, className }: { who: string; disabled?: boolean; className?: string }) {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast(), c = contactOf(state, who);
  if (c) return <p data-testid="contact-saved" className={clsx("flex items-center gap-1.5 font-bold text-success", className)}><Check aria-hidden className="size-5" strokeWidth={4} />{t("Kontak tersimpan", "Contact saved")}, {c.no}</p>;
  return canSave(state, who) && <Button className={className} disabled={disabled} variant={isSecret(who) ? "primary" : "secondary"} loading={pending === `save-${who}`} onClick={async () => { if (await act("saveContact", { who }, `save-${who}`)) toast({ tone: "reward", title: t(`Kontak ${nameOf(who)} tersimpan`, `${nameOf(who)} is in your contacts`), detail: t("Buka Peta kunjungan, Teman, lalu Kontak Teman.", "Open Places to visit, Friends, and then Contacts.") }); }}><UserPlus aria-hidden className="size-5" />{t("Simpan Kontak", "Save Contact")}</Button>;
}

/** The sign that a rare guest is here, at the coffee shop or at the motor show. Nothing when nobody came. */
export function SecretSign({ spot, now, className, onVisit }: { spot: Spot; now: number; className?: string; onVisit?: (id: string) => void }) {
  const { state } = useGame(), { t } = useLang(), [open, setOpen] = useState(false), here = secretHere(state, spot, now), x = here?.who; if (!x) return null; const saved = !!contactOf(state, x.id);
  return <><button type="button" data-secret={x.id} onClick={() => { if (!saved) play("level"); setOpen(true); }} className={clsx("relative flex w-full items-center gap-2.5 overflow-hidden rounded-md border-3 border-coins bg-warning-soft px-2 py-1 text-left short:py-0 hover:brightness-97", className)}>
    <span className="relative size-12 shrink-0 overflow-hidden rounded-pill border-2 border-coins short:size-7"><Aura color={x.color} className="-inset-2" /><Avatar look={x.look} crop="face" className="relative size-full" /></span>
    <span className="min-w-0 grow leading-4.5"><b className="block truncate">{t(`Tamu langka: ${x.name}!`, `A rare guest: ${x.name}!`)}</b><span className="block text-sm short:hidden">{saved ? t("Kontaknya sudah kamu simpan.", "You kept the number.") : here.talked ? t("Kontaknya belum kamu simpan.", "You did not keep the number yet.") : t("Hanya hari ini. Ketuk untuk kenalan.", "Only today. Tap to say hello.")}</span></span><SecretBadge className="max-sm:hidden short:hidden" /></button>
    {open && <SecretTalk x={x} spot={spot} onVisit={onVisit} onClose={() => setOpen(false)} />}</>;
}

/** S174. A short talk with a rare guest, and then their number. */
export function SecretTalk({ x, spot, onVisit, onClose }: { x: Secret; spot: Spot; onVisit?: (id: string) => void; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), met = state.phone.met?.who === x.id, saved = !!contactOf(state, x.id), c = x.cars[0], step = `${met}${saved}`, [ready, setReady] = useState(step), soon = ready !== step;
  // The next button stands where the last one was, so the second press of a double press must not count.
  useEffect(() => { const id = setTimeout(() => setReady(step), 700); return () => clearTimeout(id); }, [step]);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={x.name} footer={!met ? <Button loading={pending === `meet-${x.id}`} onClick={() => act("meetSecret", { who: x.id, spot }, `meet-${x.id}`)}>{t("Ajak kenalan", "Say hello")}</Button> : saved ? <>{onVisit && <Button disabled={soon} onClick={() => onVisit(x.id)}><House aria-hidden className="size-5" />{t("Kunjungi garasi", "Visit the garage")}</Button>}<Button variant="secondary" disabled={soon} onClick={onClose}>{t("Selesai", "Done")}</Button></> : <SaveContact who={x.id} disabled={soon} />}>
      <div data-testid="secret-talk" data-met={met} className="short:grid short:grid-cols-2 short:gap-3">
        <div className="relative overflow-hidden rounded-md"><CarStage tall model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} label={cat.carModel(c.model).name} carClass="max-w-64 ml-auto" /><Aura color={x.color} className="-bottom-10 -left-8 size-44 opacity-80" /><Avatar look={x.look} className="absolute bottom-0 left-4 h-32 short:h-24" /><SecretBadge className="absolute top-2 left-2" /></div>
        <div><p className="mt-2 text-sm"><b>{t(...x.about)}</b>, {cat.carModel(c.model).name}</p>
          <p role="status" key={met ? "b" : "a"} className="anim-fade relative mt-2 rounded-md border-2 border-accent bg-accent-soft p-3 leading-5.5 before:absolute before:-top-2 before:left-8 before:size-3.5 before:rotate-45 before:border-t-2 before:border-l-2 before:border-accent before:bg-accent-soft">“{t(...(met ? x.bye : x.hello))}”</p>
          {saved && <SaveContact who={x.id} className="mt-3" />}<MadeUp /></div></div>
    </GameWindow>
  );
}
const MadeUp = () => { const { t } = useLang(); return <p className="mt-3 text-xs text-muted">{t("Ucapan, nomor, dan isi garasinya karangan untuk game ini.", "What is said, the number and the garage are made up for this game.")}</p>; };

/** S175. Everybody whose number you kept, whom you can still add, and the rare ones who are still a riddle. */
export function Contacts({ onVisit }: { /** Goes to the garage of a rare friend. */ onVisit: (id: string) => void }) {
  const { state } = useGame(), { lang, t } = useLang(), list = [...state.phone.list].sort((a, b) => Number(isSecret(b.id)) - Number(isSecret(a.id)) || b.at - a.at), rest = contacts(state).filter((x) => !contactOf(state, x.m.id)), date = (n: number) => new Date(n).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const mine = secrets.filter((x) => contactOf(state, x.id)).length, card = (c: Contact) => { const rare = isSecret(c.id), n = state.phone.visits[c.id]?.n ?? 0; return (
    <li key={c.id} data-contact={c.id} className={clsx("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border-2 p-2 shadow-card", rare ? "border-coins bg-warning-soft" : "border-line bg-surface")}>
      <span className="relative size-14 shrink-0 overflow-hidden rounded-pill bg-sky">{rare && <Aura color={secret(c.id).color} className="-inset-2" />}<Avatar look={lookOf(c.id)} crop="face" className="relative size-full" /></span>
      <div className="min-w-0 grow basis-40 leading-4.5"><p className="flex flex-wrap items-center gap-1.5"><b>{nameOf(c.id)}</b>{rare ? <SecretBadge /> : <span className="rounded-pill bg-accent-soft px-2 text-xs leading-5 font-bold text-accent">{t("Teman", "Friend")}</span>}</p>
        <p className="flex items-center gap-1 font-semibold tabular-nums"><Phone aria-hidden className="size-3.5" strokeWidth={3} />{c.no}</p><p className="text-xs text-muted">{t(`Pertama bertemu: ${places[c.where][0]}, ${date(c.at)}`, `First met: ${places[c.where][1]}, ${date(c.at)}`)}{n > 0 && t(`. Dikunjungi ${n} kali`, `. Visited ${n} ${n === 1 ? "time" : "times"}`)}</p></div>
      {rare && <Button size="sm" onClick={() => onVisit(c.id)} aria-label={t(`Kunjungi garasi ${nameOf(c.id)}`, `Visit the garage of ${nameOf(c.id)}`)}><House aria-hidden className="size-4" />{t("Kunjungi Garasi", "Visit Garage")}</Button>}</li>); };
  return (
    <div data-testid="contacts" data-saved={list.length}>
      <section aria-labelledby="rare"><h3 id="rare" className="wide mb-1.5 text-lg text-accent">{t(`Teman Secret (${mine} dari ${secrets.length})`, `Secret friends (${mine} of ${secrets.length})`)}</h3>
        <p className="mb-2 text-sm">{t("Tamu langka yang kadang muncul di Kopdar, Sunmori, atau Pameran Mobil. Undiannya sekali di setiap acara dan setiap hari pameran.", "Rare guests who sometimes show up at a Kopdar, a Sunmori or the motor show. Luck decides once for every meet and every day of the show.")}</p>
        <ul className="grid gap-2 md:grid-cols-2">{secrets.map((x) => { const c = contactOf(state, x.id); return c ? card(c) : (
          <li key={x.id} data-locked={x.id} className="flex items-center gap-3 rounded-md border-2 border-dashed border-line-input bg-surface-sunken p-2"><span className="relative size-14 shrink-0 overflow-hidden rounded-pill bg-sky"><Avatar look={x.look} crop="face" className="size-full opacity-55 brightness-0" /><Lock aria-hidden className="absolute inset-0 m-auto size-5 text-surface" strokeWidth={3} /></span>
            <p className="min-w-0 leading-4.5"><b className="block">???</b><span className="block text-sm">{t(...x.hint)}</span><span className="block text-xs text-muted">{t(`Peluang ${x.chance}% setiap datang`, `${x.chance}% chance on every visit`)}</span></p></li>); })}</ul></section>
      <section aria-labelledby="known" className="mt-5"><h3 id="known" className="wide mb-1.5 text-lg text-accent">{t("Teman", "Friends")} ({list.filter((c) => !isSecret(c.id)).length})</h3>
        <ul className="grid gap-2 md:grid-cols-2">{list.filter((c) => !isSecret(c.id)).map(card)}
          {rest.map(({ m }) => <li key={m.id} data-unsaved={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border-2 border-line p-2"><Avatar look={m.look} crop="face" className="size-14 shrink-0 rounded-pill bg-sky" /><p className="min-w-0 grow leading-4.5"><b className="block">{m.name}</b><span className="block text-sm text-muted">{t(...m.work)}</span></p><SaveContact who={m.id} /></li>)}</ul>
        {!rest.length && list.every((c) => isSecret(c.id)) && <p className="rounded-md bg-surface-sunken p-3 text-sm">{t("Belum ada. Datang ke kopdar atau Sunmori di Kopi Gembul, ajak orang mengobrol, lalu simpan kontaknya.", "Nobody yet. Go to a meet at Kopi Gembul, talk to people, and keep their number.")}</p>}</section>
    </div>
  );
}

/** S176. The panel in the garage of a rare friend: a word of welcome, the souvenir stamp, and a friendly race. */
export function SecretPanel({ id, className, onRace, onShow }: { id: string; className: string; onRace: () => void; onShow: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast(), x = secret(id), got = state.phone.stamps.includes(id);
  useEffect(() => { void act("seeSecret", { who: id }, `see-${id}`); }, [id, act]);
  const stamp = async () => { const out = await act("stampSecret", { who: id }, `stamp-${id}`); if (out) toast({ tone: "reward", title: t(`Cap kenangan dari ${x.name}`, `A souvenir stamp from ${x.name}`), detail: t(`Hadiah ${STAMP.coins} koin dan ${STAMP.credits} gems.`, `A gift of ${STAMP.coins} coins and ${STAMP.credits} gem.`) }); };
  return (
    <section aria-label={x.name} data-testid="secret-panel" className={className}><div className="flex items-center gap-3">
      <span className="relative size-14 shrink-0 overflow-hidden rounded-pill border-2 border-coins short:size-10"><Aura color={x.color} className="-inset-2" /><Avatar look={x.look} crop="face" className="relative size-full" /></span>
      <div className="min-w-0 grow leading-5"><p className="flex flex-wrap items-center gap-1.5"><b>{x.name}</b><SecretBadge /></p><p role="status" className="text-sm leading-4.5">“{t(...x.home)}”</p></div>
      {got && <span data-testid="stamp" role="img" aria-label={t("Cap kenangan sudah didapat", "You have the souvenir stamp")} className="anim-pop grid size-14 shrink-0 -rotate-12 place-items-center rounded-pill border-4 border-double text-center short:size-10" style={{ borderColor: x.color, color: x.color }}><Stamp aria-hidden className="size-7 short:size-5" strokeWidth={2.5} /></span>}</div>
      <div className="mt-2 grid grid-cols-3 gap-1.5 short:mt-1"><Button size="sm" variant="secondary" className="px-1!" onClick={onShow}>{t("Lihat koleksi", "See the cars")}</Button><Button size="sm" variant="secondary" className="px-1!" onClick={onRace}><Flag aria-hidden className="size-4 max-sm:hidden short:hidden" />{t("Balapan", "Race")}</Button>
        {got ? <p className="flex items-center justify-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={4} />{t("Sudah dicap", "Stamped")}</p> : <Button size="sm" className="px-1!" loading={pending === `stamp-${id}`} onClick={stamp}><Stamp aria-hidden className="size-4 max-sm:hidden short:hidden" />{t("Minta cap", "Get a stamp")}</Button>}</div>
      {!got && <p className="mt-1 flex flex-wrap items-center justify-center gap-x-2 text-xs text-muted short:hidden">{t("Cap kenangan pertama:", "With the first stamp:")}<Price amount={STAMP.coins} currency="coins" className="text-xs" /><Price amount={STAMP.credits} currency="credits" className="text-xs" /></p>}
    </section>
  );
}

/** S177. The cars of a rare friend one by one, in 3D. */
export function SecretCars({ id, start = 0, onRace, onClose }: { id: string; start?: number; onRace: (car: number) => void; onClose: () => void }) {
  const { t } = useLang(), x = secret(id), [at, setAt] = useState(start), c = x.cars[at], m = cat.carModel(c.model), power = cat.powerAt(c.model, c.engine), row = useRef<HTMLDivElement>(null);
  const cell = (name: string, value: string) => <div className="min-w-0 rounded-md bg-surface-sunken px-2 py-1"><dt className="text-xs text-muted">{name}</dt><dd className="text-sm leading-4.5 font-bold">{value}</dd></div>;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(`Koleksi ${x.name}`, `The cars of ${x.name}`)} footer={<Button onClick={() => onRace(at)}><Flag aria-hidden className="size-5" />{t("Tantang mobil ini", "Race this car")}</Button>}>
      <div data-testid="secret-cars" className="grid gap-3 md:grid-cols-[1.25fr_1fr] short:grid-cols-[1.15fr_1fr]"><div className="showroom-floor [container-type:size] relative h-[min(34dvh,20rem)] overflow-hidden rounded-lg border-4 md:h-[min(44dvh,22rem)] short:h-[calc(100dvh-11rem)]" style={{ borderColor: x.color }}><Car3D inspect look={{ model: c.model, paint: c.paint, rim: c.rim, fit: c.fit }} name={m.name} /><SecretBadge className="absolute top-2 left-2" /></div>
        <div><div ref={row} className="grid grid-cols-4 gap-1.5 md:grid-cols-2">{x.cars.map((y, i) => <label key={y.model} className="relative cursor-pointer overflow-hidden rounded-md border-3 border-line bg-surface has-checked:border-accent has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" name="secret-car" className="sr-only" aria-label={cat.carModel(y.model).name} checked={i === at} onChange={() => setAt(i)} /><CarStage model={y.model} paint={y.paint} rim={y.rim} fit={y.fit} /></label>)}</div>
          <h3 className="wide mt-2 text-xl leading-7 text-accent">{m.name}</h3><dl className="mt-1 grid grid-cols-3 gap-1.5">{cell(t("Tahun", "Year"), String(m.year))}{cell(t("Tenaga", "Power"), `${power} HP`)}{cell(t("Puncak", "Top speed"), `${m.top} km/h`)}</dl><MadeUp /></div></div>
    </GameWindow>
  );
}
