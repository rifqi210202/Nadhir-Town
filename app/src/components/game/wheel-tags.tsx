"use client";
import clsx from "clsx";
import { Fuel, Zap } from "lucide-react";
import { GemIcon } from "@/components/ui/game-icons";
import * as cat from "@/game/catalog";
import { isEv } from "@/game/ev";
import { useLang } from "@/game/i18n";

/** Says which cars a tire is for. */
export function TireBadge({ ev, className }: { ev: boolean; className?: string }) {
  const { t } = useLang(), Icon = ev ? Zap : Fuel;
  return <span data-for={ev ? "ev" : "gas"} className={clsx("flex items-center gap-0.5 rounded-pill px-1 text-[0.625rem] leading-4 font-bold", ev ? "bg-success text-on-success" : "bg-hud text-on-hud", className)}><Icon aria-hidden className="size-2.5" strokeWidth={3} />{ev ? "EV" : t("Bensin", "Petrol")}</span>;
}
/** For rims that only gems can buy. */
export function ExclusiveBadge({ className, small }: { className?: string; /** Only the gem on a narrow screen. */ small?: boolean }) {
  const { t } = useLang();
  return <span className={clsx("flex items-center gap-0.5 rounded-pill bg-hud px-1 text-[0.625rem] leading-4 font-bold text-on-hud", className)}><GemIcon className="size-3" /><span className={clsx(small && "max-md:sr-only")}>{t("Eksklusif", "Exclusive")}</span></span>;
}

export type WheelGroup = "all" | "coins" | "gems" | "ev" | "gas";
/** The group a car starts with: tires that fit it, and every rim. */
export const firstGroup = (kind: string, model: string): WheelGroup => (kind !== "tires" ? "all" : isEv(model) ? "ev" : "gas");
/** What the shop has for a slot. Tires of the other kind are there to look at. */
export const wheelShelf = (kind: "rims" | cat.Slot, group: WheelGroup): (cat.Rim & Partial<Pick<cat.Part, "ev">>)[] =>
  kind === "rims" ? cat.allRims.filter((r) => group === "all" || !!r.gems === (group === "gems")) : cat.shelf(kind).filter((p) => kind !== "tires" || !!p.ev === (group === "ev"));

/** Petrol or EV over the tires, coins or gems over the rims, with a line about what is shown. */
export function WheelFilter({ kind, model, group, onPick, tire }: { kind: "rims" | "tires"; model: string; group: WheelGroup; onPick: (g: WheelGroup) => void; /** The tire that is tried on or worn. */ tire?: string }) {
  const { t } = useLang(), ev = isEv(model), note = tire && tire !== cat.STANDARD_RIM ? cat.part(tire).ev?.note : undefined;
  const all: [WheelGroup, string][] = kind === "tires" ? [["ev", t("Ban EV", "EV tires")], ["gas", t("Ban bensin", "Petrol tires")]] : [["all", t("Semua", "All")], ["coins", t("Koin", "Coins")], ["gems", t("Eksklusif", "Exclusive")]];
  const says = kind === "rims" ? (group === "gems" ? t("Pelek eksklusif hanya bisa dibeli dengan gems, dan cocok untuk semua mobil.", "Exclusive rims cost gems only, and fit every car.") : t("Semua pelek cocok untuk mobil bensin dan mobil listrik.", "All rims fit petrol cars and electric cars."))
    : (group === "ev") !== ev ? (ev ? t("Ban bensin tidak cocok untuk mobil listrik ini.", "Petrol tires do not fit this electric car.") : t("Ban EV hanya untuk mobil listrik.", "EV tires are for electric cars only."))
    : note ? t(...note) : ev ? t("Ban EV hambatan gulirnya rendah, jadi baterai lebih awet.", "EV tires have low rolling resistance, so the battery lasts longer.") : t("Ban untuk mobil bensin.", "Tires for petrol cars.");
  return (
    <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <div role="group" aria-label={kind === "tires" ? t("Jenis ban", "Kind of tire") : t("Jenis pelek", "Kind of rim")} className="flex gap-1.5">{all.map(([id, name]) => (
        <button key={id} type="button" aria-pressed={group === id} data-group={id} onClick={() => onPick(id)} className={clsx("flex min-h-11 items-center gap-1 rounded-pill border-2 px-3 text-sm font-bold", group === id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-ink hover:border-accent")}>{id === "gems" ? <GemIcon className="size-4" /> : id === "ev" ? <Zap aria-hidden className="size-4" /> : id === "gas" ? <Fuel aria-hidden className="size-4" /> : null}{name}</button>))}</div>
      <p role="status" className="min-w-40 flex-1 text-sm leading-4.5">{says}</p>
    </div>
  );
}
