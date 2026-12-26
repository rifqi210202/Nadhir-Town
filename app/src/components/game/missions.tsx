"use client";
import clsx from "clsx";
import { CalendarCheck, Check, Lock } from "lucide-react";
import { useState } from "react";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { Mechanic } from "@/components/ui/mechanic";
import { ProgressRow } from "@/components/ui/progress-row";
import * as cat from "@/game/catalog";
import { chainState, dailyMissions, type State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";

const reached = (s: State, m: cat.Mission) => !s.claimed.includes(m.id) && (s.counts[m.event] ?? 0) >= m.target;
/** Rewards that wait, per tab. */
function waiting(s: State, now: number) {
  const d = dailyMissions(s, now);
  return { today: d.list.filter((x) => !x.claimed && x.done >= x.m.target).length + (d.all.ready && !d.all.claimed ? 1 : 0), chains: cat.chains.filter((c) => chainState(s, c).ready).length, always: cat.missions.filter((m) => reached(s, m)).length };
}
export const claimable = (s: State, now: number) => Object.values(waiting(s, now)).reduce((a, b) => a + b, 0);

/** S15. Opens on the tab that has something to collect. */
export function MissionsWindow({ onClose }: { onClose: () => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), n = waiting(state, now);
  const [first] = useState(() => (["today", "chains", "always"] as const).find((k) => n[k]) ?? "today"), label = (text: string, count: number) => (count ? `${text} (${count})` : text);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Misi", "Missions")} defaultTab={first} tabs={[
      { value: "today", label: label(t("Hari ini", "Today"), n.today), content: <Today /> },
      { value: "chains", label: label(t("Berantai", "Stories"), n.chains), content: <Chains /> },
      { value: "always", label: label(t("Tetap", "Long-term"), n.always), content: <Always /> },
    ]} />
  );
}

function Today() {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), today = dailyMissions(state, now), three = today.list.filter((x) => x.claimed).length, left = formatTime(Math.ceil((today.endsAt - now) / 60000) * 60, lang);
  return (
    <section aria-labelledby="today" className="rounded-md border-2 border-accent bg-accent-soft px-3 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3"><h3 id="today" className="wide text-lg text-accent">{t("Misi hari ini", "Today's missions")}</h3><p className="text-sm">{t(`Berganti dalam ${left}`, `New ones in ${left}`)}</p></div>
      <ul>{today.list.map(({ m, done, claimed, coins }) => (
        <ProgressRow key={m.id} title={t(...m.title)} progress={done} target={m.target} status={claimed ? "claimed" : done >= m.target ? "claimable" : "active"} claiming={pending === m.id} onClaim={() => act("claimToday", { mission: m.id }, m.id)} reward={<Price amount={coins} currency="coins" />} />))}
        <ProgressRow title={t("Bonus tiga misi", "All three bonus")} progress={three} target={3} status={today.all.claimed ? "claimed" : today.all.ready ? "claimable" : "active"} claiming={pending === "all"} onClaim={() => act("claimToday", { mission: "all" }, "all")} reward={<Price amount={cat.DAILY_ALL.credits} currency="credits" />} />
      </ul>
    </section>
  );
}

/** Stories in steps. Only the open step is shown in full. */
function Chains() {
  const { state, act, pending } = useGame(), { t } = useLang(), rank = (c: cat.Chain) => { const x = chainState(state, c); return !x.step ? 3 : !x.open ? 2 : x.ready ? 0 : 1; };
  const [order] = useState(() => [...cat.chains].sort((a, b) => rank(a) - rank(b)));   // fixed while the window is open, so nothing jumps after a claim
  return (
    <ul className="space-y-3">{order.map((c) => {
      const { at, step, open, done, ready } = chainState(state, c), total = c.steps.length, tag = `${c.id}-${at}`, style = c.style && cat.roomStyle(c.style);
      return (
        <li key={c.id} className={clsx("rounded-md border-2 px-3 pt-2 pb-3 shadow-card", !open ? "border-line bg-surface-sunken" : step ? "border-accent bg-surface" : "border-line bg-success-soft")}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="wide text-lg">{t(...c.name)}</h3>
            <span className="ml-auto flex items-center gap-1.5">
              <span className="sr-only">{t(`${Math.min(at, total)} dari ${total} langkah selesai`, `${Math.min(at, total)} of ${total} steps done`)}</span>
              {c.steps.map((s, i) => <span key={s.title[1]} aria-hidden className={clsx("grid size-6 place-items-center rounded-pill text-xs font-bold", i < at ? "bg-success text-on-accent" : i === at && open ? "bg-accent text-on-accent" : "bg-line text-ink")}>{i < at ? <Check className="size-3.5" strokeWidth={4} /> : i + 1}</span>)}
            </span>
          </div>
          {!step ? <p className="mt-1 flex items-center gap-1.5 font-semibold text-success"><Check aria-hidden className="size-5" strokeWidth={3} />{style ? t(`Tamat. ${style.name[0]} sudah milikmu.`, `Finished. ${style.name[1]} is yours.`) : t("Tamat.", "Finished.")}</p>
            : !open ? <p className="mt-1 flex items-center gap-1.5 font-semibold text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${c.level}`, `Opens at level ${c.level}`)}</p>
            : <><p className="mt-1 flex items-center gap-2 text-sm"><Mechanic className="size-10 shrink-0" /><span>{t(...step.note)}</span></p>
              <ul key={tag}><ProgressRow title={t(...step.title)} progress={done} target={step.target} status={ready ? "claimable" : "active"} claiming={pending === tag} onClaim={() => act("claimChain", { chain: c.id, step: at }, tag)} reward={<Price amount={step.coins} currency="coins" />} /></ul></>}
          {step && <p className="flex flex-wrap items-center gap-x-2 border-t border-line pt-2 text-sm font-semibold"><span className="text-muted">{t("Hadiah akhir", "Final reward")}</span><Price amount={c.credits} currency="credits" />{style && <span>{style.kind === "floor" ? t(`Lantai: ${style.name[0]}`, `Floor: ${style.name[1]}`) : t(`Dinding: ${style.name[0]}`, `Wall: ${style.name[1]}`)}</span>}</p>}
        </li>);
    })}</ul>
  );
}

function Always() {
  const { state, act, pending } = useGame(), { t } = useLang();
  const list = cat.missions.map((m) => ({ m, done: state.counts[m.event] ?? 0, claimed: state.claimed.includes(m.id) })), rank = (x: (typeof list)[number]) => (x.claimed ? 2 : x.done >= x.m.target ? 0 : 1);
  return (
    <>
      {list.every((x) => x.claimed) && <EmptyState icon={CalendarCheck} title={t("Semua misi beres", "Every mission is done")}>{t("Misi baru menyusul. Sementara itu, kejar mobil berikutnya.", "New ones will follow. Until then, go for your next car.")}</EmptyState>}
      <ul>{list.sort((a, b) => rank(a) - rank(b)).map(({ m, done, claimed }) => (
        <ProgressRow key={m.id} title={t(...m.title)} progress={done} target={m.target} status={claimed ? "claimed" : done >= m.target ? "claimable" : "active"} claiming={pending === m.id} onClaim={() => act("claimMission", { mission: m.id }, m.id)}
          reward={<span className="flex gap-2"><Price amount={m.coins} currency="coins" />{m.credits && <Price amount={m.credits} currency="credits" />}</span>} />))}</ul>
    </>
  );
}
