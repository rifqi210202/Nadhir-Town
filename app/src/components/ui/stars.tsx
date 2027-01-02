"use client";
import clsx from "clsx";
import { Star } from "lucide-react";
import { useLang } from "@/game/i18n";

/** One to five stars, said aloud as a number. */
export const Stars = ({ n, className }: { n: number; className?: string }) => { const { t } = useLang(); return <span role="img" aria-label={t(`${n} bintang`, `${n} ${n === 1 ? "star" : "stars"}`)} className={clsx("inline-flex", className)}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} aria-hidden className={clsx("size-4", i <= n ? "fill-coins text-coins" : "text-line-input")} />)}</span>; };
