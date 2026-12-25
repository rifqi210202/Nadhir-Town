import { Check, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";
import { Price, type Currency } from "./currency";
import { formatAmount } from "./format";

export type ShopState =
  | { status: "available" }
  | { status: "locked"; level: number }
  | { status: "short"; missing: number }
  | { status: "owned" }
  | { status: "buying" };

type Props = { name: string; detail: string; image: ReactNode; price: number; currency: Currency; state: ShopState; onBuy?: () => void };

export function ShopCard({ name, detail, image, price, currency, state, onBuy }: Props) {
  return (
    <article className="flex flex-col overflow-hidden rounded-md border border-line bg-surface shadow-card">
      <div className="bg-surface-sunken px-4 py-3">{image}</div>
      <div className="flex grow flex-col gap-3 p-3">
        <div className="grow">
          <h3 className="font-semibold">{name}</h3>
          <p className="text-sm text-muted">{detail}</p>
        </div>
        <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
          <Price amount={price} currency={currency} />
          {state.status === "available" || state.status === "buying" ? (
            <Button size="sm" loading={state.status === "buying"} onClick={onBuy} aria-label={`Buy ${name}`}>Buy</Button>
          ) : (
            <p className="inline-flex items-center gap-1 text-sm font-semibold text-muted">
              {state.status === "locked" && <><Lock aria-hidden className="size-4" />Level {state.level}</>}
              {state.status === "short" && <>{formatAmount(state.missing)} short</>}
              {state.status === "owned" && <><Check aria-hidden className="size-4 text-success" strokeWidth={3} />Owned</>}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
