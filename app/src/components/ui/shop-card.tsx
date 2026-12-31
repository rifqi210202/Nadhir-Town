"use client";
import { Check, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { useLang } from "@/game/i18n";
import { Button } from "./button";
import { Price, type Currency } from "./currency";
import { formatAmount } from "./format";

export type ShopState =
  | { status: "available" }
  | { status: "locked"; level: number }
  | { status: "short"; missing: number }
  | { status: "owned" }
  | { status: "buying" };

type Props = { /** Lies on the corner of the picture. */ badge?: ReactNode; name: string; detail: string; image: ReactNode; price: number; currency: Currency; state: ShopState; onBuy?: () => void; /** The same thing for the other money. */ also?: { price: number; currency: Currency; state: ShopState; onBuy: () => void } };

export function ShopCard({ badge, name, detail, image, price, currency, state, onBuy, also }: Props) {
  const { lang, t } = useLang();
  const row = (price: number, currency: Currency, state: ShopState, onBuy?: () => void, label = `${t("Beli", "Buy")} ${name}`) => (
        <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
          <Price amount={price} currency={currency} />
          {state.status === "available" || state.status === "buying" ? (
            <Button size="sm" loading={state.status === "buying"} onClick={onBuy} aria-label={label}>{t("Beli", "Buy")}</Button>
          ) : (
            <p className="inline-flex items-center gap-1 text-sm font-semibold text-muted">
              {state.status === "locked" && <><Lock aria-hidden className="size-4" />Level {state.level}</>}
              {state.status === "short" && <>{t("Kurang ", "")}{formatAmount(state.missing, lang)}{t("", " short")}</>}
              {state.status === "owned" && <><Check aria-hidden className="size-4 text-success" strokeWidth={3} />{t("Punya", "Owned")}</>}
            </p>
          )}
        </div>
  );
  return (
    <article className="select-none flex flex-col overflow-hidden short:grid short:grid-cols-[2fr_3fr] short:items-stretch rounded-md border-2 border-line bg-surface shadow-card">
      <div className="relative short:grid short:items-center short:overflow-hidden short:bg-surface-sunken">{image}{badge && <div className="absolute top-1.5 left-1.5 flex">{badge}</div>}</div>
      <div className="flex grow flex-col gap-3 p-3 short:gap-1.5 short:p-2">
        <div className="grow">
          <h3 className="leading-5 font-bold">{name}</h3>
          <p className="text-sm text-muted">{detail}</p>
        </div>
        {row(price, currency, state, onBuy)}
        {also && row(also.price, also.currency, also.state, also.onBuy, t(`Beli ${name} dengan gems`, `Buy ${name} with gems`))}
      </div>
    </article>
  );
}
