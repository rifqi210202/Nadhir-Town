"use client";
import clsx from "clsx";
import { useState, type ReactNode } from "react";
import { GameWindow } from "@/components/ui/game-window";
import { useLang } from "@/game/i18n";

/** The same as what RoundTool takes. In the label, whatever follows the first comma is the news. */
export type Tool = { label: string; dot?: boolean; /** Leaves the group open, for a switch. */ stays?: boolean; onPress: () => void; children: ReactNode };
export type ToolGroup = { name: string; icon: ReactNode; tools: (Tool | false | null)[] };
const Dot = () => <span aria-hidden className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />;

/** A few buttons with a name in place of a whole wall of round ones. Each opens its group, where every button has its name too. */
export function ToolMenu({ groups }: { groups: ToolGroup[] }) {
  const { t } = useLang(), [at, setAt] = useState<number | null>(null), on = at === null ? null : groups[at];
  return <>
    <div className="gloss-blue on-hud absolute top-[calc(11rem+var(--st))] right-2 z-10 flex w-16 flex-col overflow-hidden rounded-lg border-2 border-surface text-on-hud shadow-pop md:right-4 short:top-2 short:right-[max(0.5rem,var(--sr))]">
      {groups.map((g, i) => { const waits = g.tools.some((x) => x && x.dot); return (
        <button key={g.name} type="button" aria-label={waits ? t(`${g.name}, ada yang baru`, `${g.name}, something new`) : g.name} onClick={() => setAt(i)} className={clsx("grid h-15 w-full place-content-center justify-items-center gap-0.5 -outline-offset-4 hover:bg-hud-raised short:h-13.5", i > 0 && "border-t-2 border-surface/30")}>
          <span className="relative short:[&>svg]:size-7">{g.icon}{waits && <span aria-hidden className="absolute -top-0.5 -right-2 size-3.5 rounded-pill border-2 border-surface bg-danger" />}</span>
          <span className="text-xs leading-4 font-bold whitespace-nowrap">{g.name}</span>
        </button>
      ); })}
    </div>
    {on && <GameWindow open onOpenChange={(o) => !o && setAt(null)} title={on.name} size="sm">
      <ul className="grid grid-cols-3 gap-2">
        {on.tools.map((x) => { if (!x) return null; const [name, ...news] = x.label.split(", "), more = news.join(", "); return (
          <li key={name} className="grid min-w-0"><button type="button" aria-label={x.label} onClick={() => { if (!x.stays) setAt(null); x.onPress(); }} className="flex min-h-28 min-w-0 flex-col items-center gap-1 rounded-md border-2 border-line bg-surface px-1 py-2 text-center hover:border-accent short:min-h-24 short:py-1.5">
            <span className="gloss-blue on-hud relative grid size-13 short:size-11 shrink-0 place-items-center rounded-pill border-2 border-surface text-on-hud shadow-card">{x.children}{x.dot && <Dot />}</span>
            <span className="text-sm leading-tight font-bold">{name}</span>{more && <span className="text-xs leading-tight text-muted">{more[0].toUpperCase() + more.slice(1)}</span>}
          </button></li>
        ); })}
      </ul>
    </GameWindow>}
  </>;
}
