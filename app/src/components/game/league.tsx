"use client";
import clsx from "clsx";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { ProgressRow } from "@/components/ui/progress-row";
import * as cat from "@/game/catalog";
import { useLang, type Text } from "@/game/i18n";
import { GOALS, leagueNow, leaguePlace, POINTS, prizeFor, rivalsAt, weekEnd } from "@/game/league";
import { useGame, useNow } from "@/game/store";

const Prize = ({ of }: { of: { coins: number; credits?: number } }) => <span className="inline-flex flex-wrap items-center gap-x-2"><Price amount={of.coins} currency="coins" className="text-sm" />{of.credits && <Price amount={of.credits} currency="credits" className="text-sm" />}</span>;
const deeds: [cat.EventName, Text][] = [["tour_done", ["Jalan-jalan", "Long trip"]], ["show_joined", ["Ikut kontes", "Car show"]], ["race_won", ["Menang balapan", "Race won"]], ["delivery_done", ["Antar barang", "Delivery"]], ["job_collected", ["Pekerjaan", "Job"]], ["neighbor_helped", ["Bantu tetangga", "Help a neighbor"]], ["perfect_shift", ["Oper gigi sempurna", "Perfect shift"]], ["trail_step", ["Titik petualangan", "Adventure stop"]]];

/** S31. */
export function League() {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), l = leagueNow(state, now), rivals = rivalsAt(l.week, now), place = leaguePlace(l.points, rivals), left = formatTime(Math.ceil((weekEnd(l.week) - now) / 60000) * 60, lang);
  const mine = state.cars[0], board = [...rivals.slice(0, place - 1).map((x) => ({ ...x, me: false })), { racer: { id: "", name: state.name, car: mine.model, paint: mine.paint, rim: mine.rim, fit: mine.fit }, points: l.points, me: true }, ...rivals.slice(place - 1).map((x) => ({ ...x, me: false }))];
  const next = rivals[place - 2];
  return (
    <>
      {l.prizes.map((p) => (
        <section key={p.week} aria-label={t("Hasil liga", "League result")} className="mb-3 flex flex-wrap items-center gap-3 rounded-md border-2 border-cta bg-warning-soft p-3">
          <div className="min-w-0 grow"><p className="wide text-lg">{t(`Liga selesai: peringkat ${p.place}`, `League over: place ${p.place}`)}</p><p className="flex flex-wrap items-center gap-x-2 text-sm">{t(`${p.points} poin. Hadiahmu`, `${p.points} points. Your prize`)} <Prize of={prizeFor(p.place)} /></p></div>
          <Button loading={pending === `league-${p.week}`} onClick={() => act("claimLeague", { week: p.week }, `league-${p.week}`)}>{t("Ambil hadiah", "Claim prize")}</Button></section>))}
      <div className="flex items-center gap-3 rounded-md border-2 border-accent bg-accent-soft p-3">
        <p className="wide grid size-16 shrink-0 place-items-center rounded-pill border-4 border-surface bg-accent text-xl text-on-accent shadow-card"><span className="sr-only">{t("Peringkat", "Place")} </span>{place}</p>
        <div className="min-w-0 grow"><h3 className="wide text-lg text-accent">{t(`${formatAmount(l.points, lang)} poin minggu ini`, `${formatAmount(l.points, lang)} points this week`)}</h3>
          <p className="text-sm">{next ? t(`${next.points - l.points} poin lagi untuk menyusul ${next.racer.name}.`, `${next.points - l.points} more points to catch ${next.racer.name}.`) : t("Kamu memimpin. Pertahankan!", "You are in the lead. Keep it!")} {t(`Selesai dalam ${left}.`, `Ends in ${left}.`)}</p></div></div>
      <div className="mt-4 gap-5 max-md:space-y-4 md:grid md:grid-cols-2">
        <section aria-labelledby="board"><h3 id="board" className="wide mb-1.5 text-lg">{t("Papan peringkat", "Leaderboard")}</h3>
          <ol aria-label={t("Papan peringkat", "Leaderboard")} className="overflow-hidden rounded-md border-2 border-line">{board.map((x, i) => (
            <li key={x.racer.id} aria-current={x.me || undefined} className={clsx("flex items-center gap-2 border-b border-line px-2 py-0.5 last:border-0", x.me && "bg-accent-soft font-bold")}>
              <span className={clsx("grid size-7 shrink-0 place-items-center rounded-pill text-sm font-bold", ["bg-coins text-on-cta", "bg-line text-ink", "bg-warning-soft text-warning"][i])}>{i + 1}</span>
              <CarStage model={x.racer.car} paint={x.racer.paint} rim={x.racer.rim} fit={x.racer.fit} className="w-13 shrink-0 rounded-sm" />
              <span className="min-w-0 grow truncate">{x.me ? t(`${x.racer.name} (kamu)`, `${x.racer.name} (you)`) : x.racer.name}</span><span className="shrink-0 font-semibold tabular-nums">{formatAmount(x.points, lang)}</span></li>))}</ol>
          <p className="mt-1.5 text-sm text-muted">{t("Lawannya tokoh buatan yang dimainkan komputer, bukan pemain lain.", "The rivals are made-up characters played by the computer, not other players.")}</p></section>
        <div>
          <h3 className="wide text-lg">{t("Target minggu ini", "Goals this week")}</h3>
          <ul>{GOALS.map((g) => { const got = l.claimed.includes(g.at); return <ProgressRow key={g.at} title={t(`Kumpulkan ${g.at} poin`, `Earn ${g.at} points`)} progress={l.points} target={g.at} status={got ? "claimed" : l.points >= g.at ? "claimable" : "active"} claiming={pending === `goal-${g.at}`} onClaim={() => act("claimGoal", { week: l.week, at: g.at }, `goal-${g.at}`)} reward={<Prize of={g} />} />; })}</ul>
          <h3 className="wide mt-4 mb-1 text-lg">{t("Hadiah akhir minggu", "Prizes at the end")}</h3>
          <ul className="text-sm">{([["1", 1], ["2", 2], ["3", 3], ["4-6", 4], ["7-12", 7]] as const).map(([label, p]) => <li key={label} className="flex justify-between gap-3 border-b border-line py-1 last:border-0"><span>{t("Peringkat", "Place")} {label}</span><Prize of={prizeFor(p)} /></li>)}</ul>
          <h3 className="wide mt-4 mb-1 text-lg">{t("Cara dapat poin", "How to earn points")}</h3>
          <ul className="flex flex-wrap gap-1.5 text-sm">{deeds.map(([e, name]) => <li key={e} className="rounded-pill bg-accent-soft px-2.5 py-0.5">{t(...name)} <b className="text-accent">+{POINTS[e]}</b></li>)}</ul></div>
      </div>
    </>
  );
}
