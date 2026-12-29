"use client";
import clsx from "clsx";
import { Check, Lock, Plus } from "lucide-react";
import type { ComponentType } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount } from "@/components/ui/format";
import { CoinIcon, FuelIcon, GearIcon, StarIcon, TireIcon, WrenchIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import { crewBusy, pitNow, pitSaves, TUTORIAL_DONE, type Outcome } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { crew, STARS, worker, type Worker } from "@/game/people";
import { dutyNames, helpOf, PIT_LEVELS, pitGain, placesAt, posts, type Duty } from "@/game/pit";
import { useGame, useNow } from "@/game/store";
import { Stars } from "./jobs-window";

type T = (a: string, b: string) => string;
const icons: Record<Duty, ComponentType<{ className?: string }>> = { start: TireIcon, shift: GearIcon, coins: CoinIcon, xp: StarIcon, fuel: FuelIcon, care: WrenchIcon };
function dutyText(duty: Duty, gain: number, t: T) {
  const n = Math.round(gain * 100);
  return { start: t(`Kotak hijau saat start ${n}% lebih lebar`, `Green box at the start ${n}% wider`), shift: t(`Oper gigi ${n}% lebih longgar`, `Shifts ${n}% more forgiving`), coins: t(`Hadiah koin +${n}%`, `Prize coins +${n}%`), xp: t(`XP balapan +${n}%`, `Race XP +${n}%`),
    fuel: t(`Setiap ${gain} balapan, 1 tanpa bensin atau baterai`, `1 race in ${gain} without fuel or charge`), care: t(`Setiap ${gain} balapan berat, 1 tanpa aus`, `1 hard race in ${gain} without wear`) }[duty];
}

/** Who comes along, in one line above the rivals. Nothing to see before the tutorial is over. */
export function PitRow({ onPick }: { onPick: () => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), places = placesAt(state.level), here = pitNow(state, now), team = state.pit.team.slice(0, places); if (!places || state.tutorial < TUTORIAL_DONE) return null;
  const away = team.filter((id) => !here.includes(id)), free = pitSaves(state, here, "fuel"), names = (ids: string[]) => ids.map((id) => worker(id).name).join(", ");
  return (
    <section aria-label={t("Kru balap", "Race crew")} className="mb-3 flex items-center gap-2 rounded-md border-2 border-line bg-surface-sunken py-1.5 pr-2 pl-3">
      <div aria-hidden className="flex shrink-0 -space-x-3">{Array.from({ length: places }, (_, i) => team[i] ? <Avatar key={i} look={worker(team[i]).look} crop="face" className={clsx("size-10 rounded-pill border-2 border-surface bg-sky", away.includes(team[i]) && "opacity-60 grayscale")} /> : <span key={i} className="grid size-10 place-items-center rounded-pill border-2 border-dashed border-line-input bg-surface text-muted"><Plus className="size-5" /></span>)}</div>
      <p className="min-w-0 grow text-sm leading-4.5"><b className="block">{t("Kru balap", "Race crew")}</b>{free ? <span className="font-semibold text-success">{t("Balapan ini tanpa bensin atau baterai!", "This race takes no fuel or charge!")}</span> : here.length ? names(here) : away.length ? <span className="text-muted">{t(`${names(away)} sedang kerja di lapak`, `${names(away)} at work in the bay`)}</span> : <span className="text-muted">{t("Belum ada yang ikut", "Nobody comes along yet")}</span>}</p>
      <Button size="sm" variant="secondary" className="shrink-0" onClick={onPick}>{t("Pilih kru", "Pick crew")}</Button>
    </section>
  );
}

/** S62. Every employee with a duty at the races, and the places you have for them. */
export function PitWindow({ onBack }: { onBack: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), toast = useToast(), places = placesAt(state.level), team = state.pit.team.slice(0, places);
  const pick = (id: string) => act("pickPit", { team: team.includes(id) ? team.filter((x) => x !== id) : places === 1 ? [id] : [...team, id] }, `pit-${id}`);
  const hire = async (w: Worker) => { if (await act("hire", { worker: w.id }, w.id)) toast({ tone: "reward", title: t(`${w.name} bergabung`, `${w.name} joins you`), detail: t(...w.hello) }); };
  // Yours first, in the order they came with.
  const list = [...crew].sort((a, b) => Number(b.id in state.crew) - Number(a.id in state.crew)), twice = team.length > new Set(team.map((id) => posts[id].duty)).size;
  return (
    <GameWindow open onOpenChange={(o) => !o && onBack()} title={t("Kru balap", "Race crew")} footer={<Button onClick={onBack}>{t("Kembali ke balapan", "Back to the races")}</Button>}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md bg-accent-soft p-3 short:flex-nowrap">
        <ul aria-label={t("Tempat kru", "Places for the crew")} className="flex shrink-0 gap-2">{PIT_LEVELS.map((level, i) => { const w = team[i] ? worker(team[i]) : null; return (
          <li key={level} className="w-18 text-center text-xs leading-4 font-bold">{w ? <Avatar look={w.look} crop="face" className="mx-auto size-15 rounded-pill border-3 border-accent bg-sky" /> : <span className={clsx("mx-auto grid size-15 place-items-center rounded-pill border-3 border-dashed border-line-input bg-surface text-muted")}>{i < places ? <Plus aria-hidden className="size-6" /> : <Lock aria-hidden className="size-5" />}</span>}<span className="mt-1 block truncate">{w ? w.name : i < places ? t("Kosong", "Free") : `Level ${level}`}</span></li>); })}</ul>
        <p className="min-w-52 grow basis-0 text-sm">{t("Karyawan yang ikut membantu sedikit di setiap balapan. Yang sedang kerja di lapak tidak bisa ikut. Makin sering ikut, makin banyak bintangnya.", "Employees who come along help a little in every race. Whoever is working in the bay stays there. The more races they join, the more stars they get.")}</p>
      </div>
      {twice && <p role="status" className="mt-2 rounded-md bg-warning-soft px-3 py-2 text-sm text-warning">{t("Dua orang punya tugas yang sama. Hanya yang terbaik yang dihitung.", "Two people have the same duty. Only the better one counts.")}</p>}
      <ul className="mt-3 grid gap-3 md:grid-cols-2">{list.map((w) => {
        const mine = w.id in state.crew, on = team.includes(w.id), races = state.pit.races[w.id] ?? 0, next = STARS.find((n) => races < n), locked = state.level < w.level, { duty } = posts[w.id], Icon = icons[duty], busy = mine && crewBusy(state, w.id, now), full = !on && places > 1 && team.length >= places;
        return (
          <li key={w.id} data-pit={w.id} className={clsx("flex items-center gap-3 rounded-md border-2 p-3 shadow-card", on ? "border-accent bg-accent-soft" : "border-line")}>
            <Avatar look={w.look} crop="face" className={clsx("size-18 shrink-0 rounded-pill bg-sky", !mine && "opacity-50 grayscale")} />
            <div className="min-w-0 grow">
              <p className="flex flex-wrap items-center gap-x-2 leading-5 font-bold">{w.name}{mine && <Stars jobs={races} />}</p>
              <p className="mt-0.5 flex items-start gap-1 text-sm leading-4.5"><Icon className="size-5 shrink-0" /><span><b>{t(...dutyNames[duty])}.</b> {dutyText(duty, pitGain(w.id, races), t)}</span></p>
              {mine && <p className={clsx("mt-0.5 text-sm", busy ? "font-semibold text-warning" : "text-muted")}>{busy ? t("Sedang kerja di lapak", "At work in the bay") : next ? t(`${races} dari ${next} balapan ke bintang berikutnya`, `${races} of ${next} races to the next star`) : t(`${formatAmount(races, lang)} balapan, sudah paling mahir`, `${formatAmount(races, lang)} races, at their best`)}</p>}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">{mine ? <Button size="sm" className="ml-auto" variant={on || full ? "secondary" : "primary"} disabled={full} aria-pressed={on} loading={pending === `pit-${w.id}`} aria-label={on ? t(`${w.name} ikut, klik untuk batal`, `${w.name} comes along, click to undo`) : full ? t(`${w.name}, tempat penuh`, `${w.name}, no place left`) : t(`Bawa ${w.name}`, `Take ${w.name}`)} onClick={() => pick(w.id)}>{on ? <><Check aria-hidden className="size-4 text-success" strokeWidth={4} />{t("Ikut", "Coming")}</> : full ? t("Tempat penuh", "No place left") : t("Bawa", "Take along")}</Button>
                : <><Price amount={w.price} currency="coins" />{locked ? <p className="inline-flex h-9 items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {w.level}</p>
                  : <Button size="sm" variant="secondary" disabled={state.coins < w.price} loading={pending === w.id} aria-label={state.coins < w.price ? t(`${w.name}, koin kurang`, `${w.name}, not enough coins`) : t(`Ajak ${w.name}`, `Hire ${w.name}`)} onClick={() => hire(w)}>{state.coins < w.price ? t("Koin kurang", "Too pricey") : t("Ajak", "Hire")}</Button>}</>}</div>
            </div>
          </li>); })}</ul>
    </GameWindow>
  );
}

/** The crew beside the road, at the start line. They stay behind when the car leaves. */
export const PitSide = ({ ids, cheer }: { ids: readonly string[]; cheer: boolean }) => <div aria-hidden data-pit-side={ids.length} className="absolute bottom-[39%] left-[33%] flex -space-x-[3%] sm:left-[22%]">{ids.map((id, i) => <Avatar key={id} look={{ ...worker(id).look, face: cheer ? "grin" : worker(id).look.face }} className={clsx("h-20 w-auto short:h-16", cheer && "anim-hop")} />)}</div>;

/** What the crew did in the race that just ended. */
export function PitReport({ pit }: { pit: NonNullable<Outcome["pit"]> }) {
  const { state } = useGame(), { t } = useLang(), help = helpOf(pit.crew, state.pit.races), left = help.fuel - state.pit.turns.fuel;
  const lines = [pit.coins > 0 && t(`+${pit.coins} koin`, `+${pit.coins} coins`), pit.xp > 0 && `+${pit.xp} XP`, pit.free && t("bensin atau baterai gratis", "free fuel or charge"), pit.spared && t("mobil tidak ikut aus", "no wear on the car"), help.start > 0 && t("start lebih mudah", "an easier start"), help.shift > 0 && t("oper gigi lebih longgar", "more forgiving shifts"), help.fuel > 0 && !pit.free && (left <= 1 ? t("balapan berikutnya tanpa bensin atau baterai", "no fuel or charge for the next race") : t(`${left - 1} balapan lagi, lalu 1 tanpa bensin atau baterai`, `${left - 1} more races, then one without fuel or charge`))].filter(Boolean);
  return (
    <section aria-label={t("Bantuan kru", "Help from the crew")} className="mt-3 flex items-center gap-3 rounded-md border-2 border-line p-2">
      <div aria-hidden className="flex shrink-0 -space-x-4">{pit.crew.map((id) => <Avatar key={id} look={{ ...worker(id).look, face: "grin" }} crop="face" className="size-11 rounded-pill border-2 border-surface bg-sky" />)}</div>
      <p className="min-w-0 text-sm leading-4.5"><b>{pit.crew.map((id) => worker(id).name).join(", ")}</b>{lines.length > 0 && <span className="block">{t("Bantuan kru: ", "The crew helped: ")}{lines.join(", ")}.</span>}</p>
    </section>
  );
}
