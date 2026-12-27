"use client";
import clsx from "clsx";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Lock, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { Portrait } from "@/components/ui/portrait";
import { useToast } from "@/components/ui/toast";
import { useLang } from "@/game/i18n";
import { bookPage, coverOf, covers, freshIn, places, stamped, stampOf, stampPages, starsOf, wasAt, type Place, type StampPage, type Way } from "@/game/passport";
import { playerNumber } from "@/game/profile";
import { useGame } from "@/game/store";
import { coverColors, Emblem, inkOf, leanOf, paper, Stamp, Stamper } from "./stamps";

const ink = "text-[#4a3a1c]", faint = "text-[#75623a]";
/** The page to open first: one with something to do, else the first that is not full. */
const firstPage = (s: Parameters<typeof freshIn>[0]) => Math.max(0, [stampPages.findIndex((p) => freshIn(s, p).length > 0 || bookPage(s, p) === "ready"), stampPages.findIndex((p) => bookPage(s, p) === "open")].find((i) => i >= 0) ?? 0);

/** S80. The adventure passport: who you are on the left, a page of stamps on the right. You press the stamps yourself. */
export function PassportWindow({ onClose, onGo }: { onClose: () => void; onGo: (way: Way) => void }) {
  const { state } = useGame(), { t } = useLang(), [at, setAt] = useState(() => firstPage(state)), page = stampPages[at], n = stamped(state), cover = coverOf(n), [light, deep] = coverColors[cover.id];
  const turn = (d: number) => setAt((x) => (x + d + stampPages.length) % stampPages.length), arrow = "gloss-plain grid size-11 shrink-0 place-items-center rounded-pill text-accent";
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t("Paspor petualangan", "Adventure passport")}>
      <div data-cover={cover.id} className="rounded-lg p-2 shadow-pop md:p-3 short:p-2" style={{ background: `linear-gradient(rgb(255 255 255 / .3), transparent 12%), linear-gradient(120deg, ${light}, ${deep})` }}>
        <div className={clsx("relative overflow-hidden rounded-md md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] short:grid short:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", ink)} style={paper}>
          <Identity at={at} onPage={setAt} />
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-[40%] w-12 -translate-x-1/2 bg-linear-to-r from-transparent via-[#6b4a1a]/35 to-transparent max-md:hidden short:block!" />
          <section aria-label={t(...page.name)} data-page={page.id} className="flex min-w-0 flex-col p-3 md:p-4 md:pl-7 short:p-2.5 short:pl-6">
            <div className="mb-2 flex items-center gap-2"><button type="button" className={arrow} aria-label={t("Halaman sebelumnya", "Previous page")} onClick={() => turn(-1)}><ChevronLeft aria-hidden strokeWidth={3} /></button>
              <div className="min-w-0 grow text-center"><h3 className="wide text-xl leading-tight max-sm:text-lg short:text-lg">{t(...page.name)}</h3><p className={clsx("text-sm leading-4.5", faint)}>{t(...page.note)}</p></div>
              <button type="button" className={arrow} aria-label={t("Halaman berikutnya", "Next page")} onClick={() => turn(1)}><ChevronRight aria-hidden strokeWidth={3} /></button></div>
            <Stamps key={page.id} page={page} onGo={onGo} />
          </section>
        </div>
      </div>
    </GameWindow>
  );
}

/** The page with your picture. */
function Identity({ at, onPage: setAt }: { at: number; onPage: (i: number) => void }) {
  const { state } = useGame(), { t } = useLang(), n = stamped(state), cover = coverOf(n), next = covers[covers.indexOf(cover) + 1], [light, deep] = coverColors[cover.id], plain = state.name.toUpperCase().replace(/[^A-Z0-9]+/g, "<"), number = playerNumber(state), shelf = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = shelf.current?.querySelector<HTMLElement>("[aria-pressed=true]"); if (b && shelf.current) shelf.current.scrollLeft = b.offsetLeft - (shelf.current.clientWidth - b.clientWidth) / 2; }, [at]);
  const row = (label: string, value: string, id?: string) => <div><dt className={clsx("text-xs leading-4", faint)}>{label}</dt><dd data-testid={id} className="wide text-base leading-5 break-all">{value}</dd></div>;
  return (
    <section aria-label={t("Data diri", "About you")} className="flex min-w-0 flex-col border-[#cbb887] p-3 max-md:border-b-2 max-md:border-dashed md:p-4 md:pr-7 short:border-0 short:p-2.5 short:pr-6">
      <div className="mb-2 flex items-center gap-2 short:mb-1.5" style={{ color: deep }}><Emblem className="size-9 shrink-0 short:size-7" /><p className="wide text-lg leading-5 short:text-base short:leading-4.5">{t(...cover.name)}</p></div>
      <div className="flex items-start gap-3"><Portrait who={state} className="m-1 size-22 shrink-0 md:size-26 short:size-16!" />
        <dl className="grid min-w-0 grow grid-cols-2 gap-x-3 gap-y-1 md:grid-cols-1 short:grid-cols-1">{row(t("Nama", "Name"), state.name)}{row(t("Nomor", "Number"), number)}{row(t("Cap", "Stamps"), t(`${n} dari ${places.length}`, `${n} of ${places.length}`), "stamps")}</dl></div>
      <div className="mt-3 short:mt-2"><div role="progressbar" aria-label={t("Cap terkumpul", "Stamps collected")} aria-valuemin={0} aria-valuemax={places.length} aria-valuenow={n} className="h-3.5 overflow-hidden rounded-pill border-2 border-[#a08a52] bg-[#efe3bd]"><div className="h-full" style={{ width: `${(n / places.length) * 100}%`, background: `linear-gradient(${light}, ${deep})` }} /></div>
        <p className={clsx("mt-1 text-sm leading-4.5", faint)}>{next ? t(`${next.at - n} cap lagi sampai ${next.name[0]}.`, `${next.at - n} more to the ${next.name[1]}.`) : t("Semua tempat sudah kamu kunjungi!", "You have been everywhere!")}</p></div>
      <div ref={shelf} role="group" aria-label={t("Halaman paspor", "Pages of the passport")} className="relative -mx-3 mt-2 flex gap-2 overflow-x-auto px-3 py-1.5 md:-mx-1 md:mt-4 md:grid md:grid-cols-2 md:px-1 short:-mx-1 short:mt-1.5 short:grid short:grid-cols-2 short:gap-1.5 short:px-1">{stampPages.map((p, i) => { const calls = freshIn(state, p).length + (bookPage(state, p) === "ready" ? 1 : 0), done = bookPage(state, p) === "claimed"; return (
        <button key={p.id} type="button" aria-pressed={at === i} onClick={() => setAt(i)} aria-label={`${t(...p.name)}, ${t(`${stamped(state, p)} dari ${p.places.length} cap`, `${stamped(state, p)} of ${p.places.length} stamps`)}${calls ? t(", ada yang menunggu", ", something is waiting") : ""}`}
          className={clsx("relative min-h-13 min-w-28 sm:min-w-32 shrink-0 rounded-md border-2 px-2 py-1 text-sm leading-4 font-bold md:min-w-0 short:min-h-11 short:min-w-0 short:text-xs", at === i ? "border-accent bg-accent text-on-accent" : "border-[#cbb887] bg-[#fffaf0] hover:border-accent")}>
          <span className="block">{t(...p.name)}</span><span className="mt-0.5 inline-flex items-center gap-1 text-xs font-normal">{done && <Check aria-hidden className="size-3.5" strokeWidth={4} />}{stamped(state, p)}/{p.places.length}</span>{calls > 0 && <span aria-hidden className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-[#fffaf0] bg-danger" />}</button>); })}</div>
      <p aria-hidden className={clsx("mt-auto overflow-hidden pt-3 font-mono text-xs leading-4.5 whitespace-nowrap max-md:hidden short:hidden", faint)}>{`P<GEMBUL<<${plain}`.padEnd(40, "<")}<br />{`${number}<${String(state.level).padStart(3, "0")}<${String(n).padStart(2, "0")}`.padEnd(40, "<")}</p>
    </section>
  );
}

/** On a phone the words under the stamps start below the edge. */
const show = (el: HTMLElement | null) => el?.scrollIntoView({ block: "nearest" });
function Stamps({ page, onGo }: { page: StampPage; onGo: (way: Way) => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), toast = useToast(), [pick, setPick] = useState<string | null>(null), [pressed, setPressed] = useState<string[]>([]), fresh = freshIn(state, page), at = bookPage(state, page), n = stamped(state, page), tag = `book-${page.id}`, amount = (x: number) => formatAmount(x, lang), chosen = page.places.find((p) => p.id === pick);
  const day = (ms: number) => { const d = new Date(ms); return `${d.getDate()} ${d.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { month: "short" })} ${d.getFullYear()}`.toUpperCase(); };
  const press = async (list: Place[]) => {
    const before = coverOf(stamped(state)), out = await act("stamp", { places: list.map((p) => p.id) }, `stamp-${list[0].id}`); if (!out?.reward) return;
    setPressed(list.map((p) => p.id)); setPick(list.length === 1 ? list[0].id : null); const now = coverOf(stamped(state) + list.length);
    if (now !== before) toast({ tone: "level", title: t(`${now.name[0]}!`, `${now.name[1]}!`), detail: t("Cap yang makin banyak memberi paspormu sampul baru.", "More stamps gave your passport a new cover.") });
  };
  const claim = async () => { if ((await act("claimStamps", { page: page.id }, tag))?.reward) toast({ tone: "reward", title: t(`Halaman ${page.name[0]} penuh!`, `${page.name[1]}: page full!`), detail: t(`Kamu dapat ${amount(page.coins)} koin, ${page.credits} gems, dan ${page.xp} XP.`, `You got ${amount(page.coins)} coins, ${page.credits} gems and ${page.xp} XP.`) }); };
  return (
    <>
      <ul aria-label={t("Tempat", "Places")} className="flex grow flex-wrap content-center justify-center gap-x-2 gap-y-2.5 py-1">{page.places.map((p) => { const when = stampOf(state, p), waits = !when && wasAt(state, p), low = state.level < p.level, stars = starsOf(state, p), name = t(...p.name), just = pressed.includes(p.id); return (
        <li key={p.id} className="w-[calc((100%-1rem)/3)] max-w-28 sm:w-[calc((100%-1.5rem)/4)] short:w-[calc((100%-1.5rem)/4)]">
          <button type="button" data-place={p.id} data-state={when ? "stamped" : waits ? "fresh" : "empty"} aria-pressed={pick === p.id} onClick={() => (waits ? press([p]) : setPick(pick === p.id ? null : p.id))} aria-label={when ? `${name}, ${day(when)}${p.way === "story" ? t(`, ${stars} bintang`, `, ${stars} ${stars === 1 ? "star" : "stars"}`) : ""}` : waits ? t(`Beri cap ${name}`, `Stamp ${name}`) : `${name}, ${low ? t(`terbuka di level ${p.level}`, `opens at level ${p.level}`) : t("belum dikunjungi", "not visited yet")}`}
            className={clsx("relative grid aspect-square w-full place-items-center rounded-md", when ? "hover:bg-[#6b4a1a]/8" : waits ? "border-3 border-dashed border-cta-edge bg-coins/35 hover:bg-coins/60" : "border-2 border-dashed border-[#c4b07a] hover:border-[#8a7440]", pick === p.id && "outline-3 outline-accent")}>
            <span className={clsx("block size-full", when && just && "anim-inked")} style={when ? { color: inkOf(p, page.places), rotate: `${leanOf(p.id)}deg` } : undefined}><Stamp place={p} name={name} date={when ? day(when) : undefined} stars={stars} className={clsx("size-full", when ? "opacity-90" : waits ? "text-[#6e4a08] opacity-55" : "text-[#75623a] opacity-60")} /></span>
            {waits && <span aria-hidden className="gloss-cta anim-hop absolute inset-x-1 bottom-1 rounded-pill border-2 border-cta-edge py-0.5 text-center text-sm leading-4.5 font-bold text-on-cta short:text-xs short:leading-4">{t("Cap!", "Stamp!")}</span>}
            {!when && !waits && low && <span aria-hidden className="absolute bottom-1 inline-flex items-center gap-1 rounded-pill bg-[#75623a] px-2 text-xs leading-5 font-bold text-[#fff8e6]"><Lock className="size-3" strokeWidth={3} />Lv {p.level}</span>}
            {when && just && <Stamper className="anim-press pointer-events-none absolute inset-x-0 bottom-0 z-10 w-full" />}
          </button></li>); })}</ul>
      <div aria-live="polite">{chosen && <div key={chosen.id} ref={pressed.includes(chosen.id) ? undefined : show} data-testid="place" className="anim-rise mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-md border-2 border-[#cbb887] bg-[#fffaf0] px-3 py-2"><div className="min-w-0 grow basis-44 text-sm leading-4.5"><p className="flex items-center gap-1.5 font-bold">{t(...chosen.name)}{chosen.way === "story" && stampOf(state, chosen) && <span aria-hidden className="inline-flex">{[0, 1, 2].map((i) => <Star key={i} className={clsx("size-4", i < starsOf(state, chosen) ? "fill-coins text-cta-edge" : "text-[#c4b07a]")} />)}</span>}</p>
        <p className={faint}>{!stampOf(state, chosen) ? t(...chosen.how) : chosen.way === "story" && starsOf(state, chosen) < 3 ? t("Kalahkan juaranya di tingkat kesulitan lain untuk mendapat bintang berikutnya.", "Beat the champion on another difficulty for the next star.") : t(`Dicap pada ${day(stampOf(state, chosen)!)}.`, `Stamped on ${day(stampOf(state, chosen)!)}.`)}</p></div>
        {(!stampOf(state, chosen) || (chosen.way === "story" && starsOf(state, chosen) < 3)) && state.level >= chosen.level && <Button size="sm" variant="secondary" onClick={() => onGo(chosen.way)}>{t("Ke sana", "Go there")}<ArrowRight aria-hidden className="size-4.5" /></Button>}</div>}</div>
      <div className="mt-2.5 flex min-h-12 flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-[#cbb887] pt-2.5 short:mt-1.5 short:pt-1.5"><p className="flex flex-wrap items-center gap-x-2.5"><span className="text-sm">{t("Halaman penuh:", "Full page:")}</span><Price amount={page.coins} currency="coins" /><Price amount={page.credits} currency="credits" /><span className="text-sm font-bold">{page.xp} XP</span></p>
        {fresh.length > 1 ? <Button size="sm" className="ml-auto h-11!" loading={!!pending?.startsWith("stamp-")} onClick={() => press(fresh)}>{t(`Cap semua (${fresh.length})`, `Stamp all (${fresh.length})`)}</Button>
          : at === "ready" ? <Button size="sm" className="ml-auto h-11!" loading={pending === tag} aria-label={t(`Ambil hadiah ${page.name[0]}`, `Collect the reward for ${page.name[1]}`)} onClick={claim}>{t("Ambil", "Collect")}</Button>
          : at === "claimed" ? <span className="ml-auto flex items-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={3.5} />{t("Sudah diambil", "Collected")}</span> : <b className="ml-auto text-sm tabular-nums">{n} {t("dari", "of")} {page.places.length}</b>}</div>
    </>
  );
}
