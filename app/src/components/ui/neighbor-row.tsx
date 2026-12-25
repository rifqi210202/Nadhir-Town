import type { ReactNode } from "react";

/** Used for friends, requests, hiring and road trip passengers. The caller supplies the actions. */
export function NeighborRow({ name, level, note, actions }: { name: string; level: number; note?: string; actions?: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-line py-3 last:border-0">
      <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-md bg-accent-soft font-semibold text-accent">{name.slice(0, 2).toUpperCase()}</span>
      <div className="min-w-30 grow">
        <p className="font-semibold break-all">{name}</p>
        <p className="text-sm text-muted">Level {level}{note && `, ${note}`}</p>
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </li>
  );
}
