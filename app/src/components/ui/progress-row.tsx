import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";
import { formatAmount } from "./format";

type Props = { title: string; progress: number; target: number; status: "active" | "claimable" | "claimed"; reward: ReactNode; claiming?: boolean; onClaim?: () => void };

export function ProgressRow({ title, progress, target, status, reward, claiming, onClaim }: Props) {
  const done = Math.min(progress, target);
  return (
    <li className="flex items-center gap-4 border-b border-line py-3 last:border-0">
      <div className="min-w-0 grow">
        <p className="font-semibold">{title}</p>
        <div className="mt-1 flex items-center gap-3">
          <div role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={target} aria-valuenow={done} className="h-2 w-full max-w-60 overflow-hidden rounded-pill bg-line">
            <div className="h-full rounded-pill bg-accent" style={{ width: `${(done / target) * 100}%` }} />
          </div>
          <span className="text-sm whitespace-nowrap text-muted">{formatAmount(done)} of {formatAmount(target)}</span>
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
        {reward}
        {status === "claimable" && <Button size="sm" loading={claiming} onClick={onClaim} aria-label={`Claim reward for ${title}`}>Claim</Button>}
        {status === "claimed" && <span className="inline-flex items-center gap-1 text-sm font-semibold text-success"><Check aria-hidden className="size-4" strokeWidth={3} />Claimed</span>}
      </div>
    </li>
  );
}
