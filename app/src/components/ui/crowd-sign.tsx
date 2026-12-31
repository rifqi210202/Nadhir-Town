"use client";
import clsx from "clsx";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { formatDays } from "@/components/ui/format";
import { eager, levels, luckEnds, momentOf, nextChange, type Level } from "@/game/crowd";
import { useLang } from "@/game/i18n";
import type { LandId } from "@/game/land";
import { riders } from "@/game/taxi";

const tone = ["border-line bg-surface-sunken", "border-line bg-accent-soft", "border-coins bg-warning-soft", "border-success bg-success-soft"];
/** How busy a business is: the faces of who is there, why, and what comes next. `at` tells the level at a time, `pays` that a crowd pays more here. */
export function CrowdSign({ id, at, now, pays, className }: { id: LandId; at: (now: number) => Level; now: number; pays?: boolean; className?: string }) {
  const { t, lang } = useLang(), level = at(now), { n, why } = momentOf(id, now), next = nextChange(at, now), many = [1, 3, 5, 7][level], from = (luckEnds(id, now) / 60_000) % riders.length, Way = next && next.to > level ? TrendingUp : TrendingDown;
  return (
    <section aria-label={t("Keramaian", "How busy it is")} data-crowd={level} className={clsx("flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border-2 px-3 py-2", tone[level], className)}>
      <span aria-hidden data-faces={many} className="flex shrink-0">{Array.from({ length: many }, (_, i) => <Avatar key={i} look={riders[(from + i) % riders.length].look} crop="face" className="-ml-3.5 size-10 rounded-pill border-2 border-surface bg-sky shadow-card first:ml-0" />)}</span>
      <p className="min-w-0 grow basis-44 leading-5"><b className="text-lg">{t(...levels[level])}</b>{why && ((n > 0 && level >= 2) || (n < 0 && level < 2)) && <span className="text-sm"> · {t(...why)}</span>}{pays && eager[level] > 1 && <span className="block text-sm font-semibold">{t(`Banyak yang berebut, bayaran +${Math.round((eager[level] - 1) * 100)}%`, `Many want one, so pay is up ${Math.round((eager[level] - 1) * 100)}%`)}</span>}</p>
      {next && <p className="flex items-center gap-1.5 text-sm leading-4.5"><Way aria-hidden className="size-5 shrink-0 text-accent" />{t(`${levels[next.to][0]} dalam ${formatDays((next.at - now) / 1000, lang)}`, `${levels[next.to][1]} in ${formatDays((next.at - now) / 1000, lang)}`)}</p>}
    </section>
  );
}
