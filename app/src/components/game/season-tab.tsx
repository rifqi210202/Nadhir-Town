"use client";
import { CalendarDays, Check, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { FlagsIcon, KetupatIcon, SparksIcon } from "@/components/ui/game-icons";
import { ProgressRow } from "@/components/ui/progress-row";
import { useToast } from "@/components/ui/toast";
import * as cat from "@/game/catalog";
import { dayOf } from "@/game/engine";
import { uid, useLang, type Text } from "@/game/i18n";
import { SEASON, seasonNow, seasonOn, seasonsAhead, TOKENS, type SeasonId } from "@/game/season";
import { useGame, useNow } from "@/game/store";
import { ItemPicture } from "./art";
import { Party } from "./party";

export const tokenIcon = { newyear: SparksIcon, lebaran: KetupatIcon, merdeka: FlagsIcon } satisfies Record<SeasonId, unknown>;
const deeds: [cat.EventName, Text][] = [["tour_done", ["Jalan-jalan", "Long trip"]], ["neighbor_helped", ["Bantu tetangga", "Help a neighbor"]], ["show_joined", ["Ikut kontes", "Car show"]], ["race_won", ["Menang balapan", "Race won"]], ["delivery_done", ["Antar barang", "Delivery"]], ["car_rented", ["Sewakan mobil", "Car rented out"]], ["tow_done", ["Mobil derek", "Tow job"]], ["engine_built", ["Rakit mesin", "Engine built"]], ["job_collected", ["Pekerjaan", "Job"]]];

/** S35. The event of the season: collect, do three tasks, trade for things that are never sold. */
export function SeasonTab({ onShow }: { onShow: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), toast = useToast(), on = seasonOn(now), x = seasonNow(state, now), date = (at: number, year = false) => new Date(at).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", ...(year && { year: "numeric" }), timeZone: "UTC" });
  const rest = x.old > 0 && (
    <section aria-label={t("Sisa acara lalu", "Left from the last event")} className="mb-3 flex flex-wrap items-center gap-3 rounded-md border-2 border-cta bg-warning-soft p-3">
      <p className="min-w-0 grow">{t(`Acara lalu sudah selesai. Sisa ${x.old} tukaranmu bernilai`, `The last event is over. The ${x.old} you had left are worth`)} <Price amount={x.old * SEASON.rest} currency="coins" className="align-middle" /></p>
      <Button size="sm" loading={pending === "season-rest"} onClick={() => act("seasonRest", {}, "season-rest")}>{t("Ambil koin", "Take the coins")}</Button></section>);
  const ahead = (
    <section className="mt-5"><h3 className="wide mb-1 text-lg">{t("Acara berikutnya", "Coming up")}</h3>
      <ul>{seasonsAhead(now).map((r) => { const Icon = tokenIcon[r.season.id]; return <li key={r.key} className="flex items-center gap-3 border-b border-line py-1.5 last:border-0"><Icon className="size-8" /><b className="grow">{t(...r.season.name)}</b><span className="text-sm">{t(`Mulai ${date(r.start, true)}`, `Starts ${date(r.start, true)}`)}</span></li>; })}</ul></section>);
  if (!on) return <><Party onShow={onShow} />{rest}<div className="flex items-center gap-3 rounded-md border-2 border-accent bg-accent-soft p-3"><CalendarDays aria-hidden className="size-10 shrink-0 text-accent" /><div><h3 className="wide text-lg text-accent">{t("Belum ada acara musiman", "No seasonal event right now")}</h3><p className="text-sm">{t("Selama acara berlangsung, garasi dihias dan ada barang yang tidak dijual di toko.", "During an event the garage is decorated and there are items the shop never sells.")}</p></div></div>{ahead}</>;

  const s = on.season, Icon = tokenIcon[s.id], hours = (on.end - now) / 3_600_000, days = Math.floor(hours / 24), left = hours >= 48 ? t(`${days} hari`, `${days} days`) : formatTime(Math.ceil(hours * 60) * 60, lang), today = x.day === dayOf(now) ? x.today : 0, gift = x.gift !== dayOf(now);
  const Tokens = ({ n }: { n: number }) => <span className="inline-flex items-center gap-1 text-sm font-bold"><Icon className="size-5" /><span className="tabular-nums">{formatAmount(n, lang)}</span><span className="sr-only"> {t(...s.token)}</span></span>;
  return (
    <>
      <Party onShow={onShow} />
      {rest}
      <div className="flex items-center gap-3 rounded-md border-2 border-accent bg-accent-soft p-3 max-sm:gap-2 max-sm:p-2"><Icon className="size-14 shrink-0 max-sm:size-11" />
        <div className="min-w-0 grow basis-0"><h3 className="wide text-xl text-accent">{t(...s.name)}</h3><p className="text-sm">{t(...s.hello)}</p><p className="text-sm text-muted">{t(`Selesai dalam ${left}.`, `Ends in ${left}.`)}</p></div>
        <p className="shrink-0 rounded-md bg-surface px-3 py-1.5 text-center leading-5 shadow-card max-sm:max-w-21"><span className="wide block text-xl" data-testid="tokens">{formatAmount(x.tokens, lang)}</span><span className="text-sm">{t(...s.token)}</span></p></div>
      <div className="mt-3 flex items-center gap-3 rounded-md border-2 border-line p-3"><Gift aria-hidden className="size-8 shrink-0 text-accent" /><p className="min-w-0 grow basis-0">{gift ? t(`Hadiah hari ini: ${SEASON.gift} ${s.token[0]}.`, `Gift of the day: ${SEASON.gift} ${s.token[1]}.`) : t("Hadiah hari ini sudah diambil. Besok ada lagi.", "You have today's gift. There is another one tomorrow.")}</p>
        {gift ? <Button size="sm" loading={pending === "season-gift"} onClick={() => act("seasonGift", {}, "season-gift")}>{<>{t("Ambil", "Take")}<span className="sr-only"> {t("hadiah harian", "the daily gift")}</span></>}</Button> : <Check aria-hidden className="size-6 shrink-0 text-success" strokeWidth={3} />}</div>
      <h3 className="wide mt-4 text-lg">{t("Barang khusus acara", "Only during this event")}</h3>
      <ul className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3">{cat.items.filter((i) => i.season === s.id).map((i) => { const have = state.items.filter((y) => y.item === i.id).length, short = i.tokens! - x.tokens; return (
        <li key={i.id} className="flex flex-col overflow-hidden rounded-md border-2 border-line text-center shadow-card"><ItemPicture item={i.id} /><p className="mt-1 px-1 leading-5 font-bold">{t(...i.name)}</p><p className="grow text-sm text-muted">{have ? t(`Punya ${have}`, `You have ${have}`) : t(`${i.w} x ${i.d} petak`, `${i.w} x ${i.d} tiles`)}</p>
          <div className="p-2"><Button size="sm" className="w-full" disabled={short > 0} loading={pending === i.id} aria-label={short > 0 ? t(`${i.name[0]}, kurang ${short} ${s.token[0]}`, `${i.name[1]}, ${short} ${s.token[1]} short`) : t(`Tukar ${i.tokens} ${s.token[0]} dengan ${i.name[0]}`, `Trade ${i.tokens} ${s.token[1]} for ${i.name[1]}`)}
            onClick={async () => { const id = uid(), out = await act("seasonItem", { id, item: i.id }, i.id); if (out) toast({ tone: "reward", title: t(`${i.name[0]} jadi milikmu`, `The ${i.name[1]} is yours`), detail: out.stored ? t("Garasi penuh, jadi barangnya ada di gudang.", "The garage is full, so it is in storage.") : t("Sudah ada di garasimu. Pindahkan lewat Tata.", "It is in your garage. Move it under Edit.") }); }}><Icon className="size-5" />{i.tokens}</Button></div></li>); })}</ul>
      <h3 className="wide mt-4 text-lg">{t("Tugas acara", "Event tasks")}</h3>
      <ul>{s.tasks.map((k) => { const n = Math.min(k.target, x.counts[k.event] ?? 0), got = x.claimed.includes(k.id); return <ProgressRow key={k.id} title={t(...k.title)} progress={n} target={k.target} status={got ? "claimed" : n >= k.target ? "claimable" : "active"} claiming={pending === `season-${k.id}`} onClaim={() => act("seasonTask", { task: k.id }, `season-${k.id}`)} reward={<Tokens n={SEASON.task} />} />; })}</ul>
      <h3 className="wide mt-4 mb-1 text-lg">{t(`Cara mengumpulkan ${s.token[0]}`, `How to collect ${s.token[1]}`)}</h3>
      <ul className="flex flex-wrap gap-1.5 text-sm">{deeds.map(([e, name]) => <li key={e} className="rounded-pill bg-accent-soft px-2.5 py-0.5">{t(...name)} <b className="text-accent">+{TOKENS[e]}</b></li>)}</ul>
      <p className="mt-1.5 text-sm text-muted">{t(`Dari kegiatan sudah ${today} dari ${SEASON.perDay} hari ini. Setelah acara selesai, sisanya ditukar jadi ${SEASON.rest} koin per buah.`, `${today} of ${SEASON.perDay} from activities today. After the event, whatever is left turns into ${SEASON.rest} coins each.`)}</p>
      {ahead}
    </>
  );
}
/** The counter on the garage screen while an event is on. */
export function SeasonPill({ onPress }: { onPress: () => void }) {
  const { state } = useGame(), { lang, t } = useLang(), now = useNow(1000), on = seasonOn(now); if (!on) return null; const Icon = tokenIcon[on.season.id], n = seasonNow(state, now).tokens;
  return <button type="button" onClick={onPress} aria-label={t(`${on.season.name[0]}, ${n} ${on.season.token[0]}`, `${on.season.name[1]}, ${n} ${on.season.token[1]}`)} className="gloss-blue on-hud pointer-events-auto flex h-11 short:h-9 items-center gap-1.5 rounded-pill border-2 border-surface pr-3.5 pl-2 font-bold text-on-hud shadow-pop hover:brightness-110"><Icon className="size-8 short:size-7" /><span className="tabular-nums">{formatAmount(n, lang)}</span></button>;
}
