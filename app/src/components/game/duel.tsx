"use client";
import clsx from "clsx";
import { Users } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import * as cat from "@/game/catalog";
import { DUEL, duelId, duelPays, duelPrize, duelRace, styleOf, ways, type DuelRace, type Way } from "@/game/duel";
import { carPower, dayOf, type OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import type { Pal } from "@/game/share";
import { useGame, useNow } from "@/game/store";
import { CarCare, CarSelect } from "./car-care";

export type DuelPick = { pal?: string; car?: number; way: Way };
const choice = "relative cursor-pointer rounded-md border-3 border-line bg-surface p-2 select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

/** "3 – 1", you first. */
function Tally({ pal, className }: { pal: string; className?: string }) {
  const { state } = useGame(), { t } = useLang(), b = state.duel.book[pal] ?? { won: 0, lost: 0 };
  return <span role="img" aria-label={t(`Kamu menang ${b.won}, kalah ${b.lost}`, `You won ${b.won}, lost ${b.lost}`)} className={clsx("tabular-nums", className)}>{b.won} – {b.lost}</span>;
}

/** Both cars nose to tail on the road, with who drives them and how strong they are. */
function Poster({ own, race, pal }: { own?: OwnedCar; race: DuelRace | null; pal: Pal }) {
  const { state } = useGame(), { t } = useLang(), them = race?.rival;
  const side = (name: string, look: cat.Look, car: { model: string; paint: string; rim?: string; fit?: cat.Fit } | undefined, power: number, skill: number | undefined, right: boolean) => (
    <div className="min-w-0 flex-1">
      <div className={clsx("flex items-center gap-1.5", right && "flex-row-reverse text-right")}><Avatar look={look} crop="face" className="size-11 shrink-0 rounded-pill border-2 border-surface bg-sky" /><p className="lettering min-w-0 truncate font-bold text-on-hud">{name}</p></div>
      {car && <CarSprite model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} view="side" className="mx-auto -my-[5%] w-full! max-w-60" />}
      <div className={clsx("rounded-sm bg-hud/80 px-2 py-1 text-sm leading-4 text-on-hud", right && "text-right")}><p className="truncate font-bold">{car ? cat.carModel(car.model).name : t("Belum ada mobil", "No car yet")}</p><p>{power ? `${power} HP` : "–"}</p><p>{skill ? t(...styleOf(skill).name) : t("Gaya belum dinilai", "Style not rated yet")}</p></div>
    </div>);
  return (
    <div className="relative overflow-hidden rounded-lg border-3 border-hud bg-linear-to-b from-accent from-55% to-road to-55% p-2.5">
      <div className="flex gap-6 short:gap-3">
        {side(t("Kamu", "You"), state.avatar, own, own ? carPower(own) : 0, state.duel.form || undefined, false)}
        {side(pal.name, pal.avatar, them && { model: them.car, paint: them.paint, rim: them.rim, fit: them.fit }, them ? cat.rivalPower(them) : 0, them && Math.round(them.skill * 100), true)}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-2 flex flex-col items-center"><span aria-hidden className="wide lettering text-3xl text-coins">VS</span><Tally pal={pal.id} className="rounded-pill bg-hud px-2 text-sm font-bold text-on-hud" /></div>
    </div>
  );
}

/** S116. The cars of your friends, taken from the files they sent. */
export function DuelTab({ pick, onPick, own, onOwn, stuck, why, onRace, onFriends, children }: { pick: DuelPick; onPick: (p: DuelPick) => void; own?: OwnedCar; onOwn: (id: string) => void; stuck: boolean; why?: string | null; onRace: (id: string) => void; /** To the place where files are opened. */ onFriends?: () => void; /** The race crew and the sponsors. */ children: ReactNode }) {
  const { state, pending } = useGame(), { t } = useLang(), now = useNow(1000), day = dayOf(now), pal = state.pals.find((p) => p.id === pick.pal) ?? state.pals.find((p) => p.cars.length) ?? state.pals[0];
  const more = onFriends && <Button size="sm" variant="secondary" onClick={onFriends}><Users aria-hidden className="size-5" />{t("Buka daftar teman", "Open the friends list")}</Button>;
  if (!pal) return <EmptyState icon={Users} title={t("Belum ada garasi teman", "No friends' garages yet")} action={more}>{t("Minta temanmu mengirim file garasinya lewat chat, lalu buka di daftar teman. Setelah itu kamu bisa balapan melawan mobil mereka, kapan saja.", "Ask a friend to send their garage file by chat, then open it in the friends list. After that you can race their cars at any time.")}</EmptyState>;
  const n = pal.cars[pick.car ?? 0] ? pick.car ?? 0 : 0, power = own ? carPower(own) : 0, raceFor = (way: Way) => (own ? duelRace(state, duelId(pal.id, n, way, power)) : null), race = raceFor(pick.way), id = duelId(pal.id, n, pick.way, power), pays = duelPays(state, pal.id, day);
  const care = own && <CarCare car={own} onUse={onOwn} />;
  // On a phone the choices come right after the poster. The fuel only comes before them when it keeps the car from racing.
  return (
    <div className="grid items-start gap-x-4 gap-y-3 lg:grid-cols-2 lg:grid-rows-[auto_1fr] short:grid-cols-2 short:grid-rows-[auto_1fr]">
      <div className="min-w-0 space-y-3 lg:col-start-2 short:col-start-2">
        <Poster own={own} race={race} pal={pal} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 grow basis-40 text-sm">{pays === "yes" && race ? <span className="flex flex-wrap items-center gap-x-2 text-base font-semibold">{t("Kalau menang", "If you win")} <Price amount={duelPrize(race, state.level)} currency="coins" /><span>+{DUEL.xp} XP</span></span>
            : pays === "own" ? t("Ini file garasimu sendiri. Cocok untuk berlatih, tetapi tidak memberi koin.", "This is your own garage file. Good for practice, but it pays no coins.")
            : pays === "paid" ? t(`Koin dari ${pal.name} sudah kamu ambil hari ini. Menang tetap memberi XP.`, `You already won the coins from ${pal.name} today. A win still gives XP.`)
            : pays === "full" ? t(`Koin dari ${DUEL.perDay} teman sudah kamu ambil hari ini. Menang tetap memberi XP.`, `You already won coins from ${DUEL.perDay} friends today. A win still gives XP.`) : null}</p>
          <Button disabled={stuck || !race} loading={pending === id} onClick={() => onRace(id)}>{why ?? (pal.cars.length ? t(`Balapan lawan ${pal.name}`, `Race ${pal.name}`) : t("Tidak ada mobil", "No cars"))}</Button>
        </div>
        <div className="flex"><CarSelect value={own?.id} onChange={onOwn} /></div>
        {stuck && care}
      </div>
      <div className="min-w-0 space-y-3 lg:col-start-1 lg:row-span-2 lg:row-start-1 short:col-start-1 short:row-span-2 short:row-start-1">
        <fieldset><legend className="mb-1.5 text-sm font-semibold">{t("Lawan siapa?", "Against whom?")}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 short:grid-cols-2">{state.pals.map((p) => (
            <label key={p.id} className={clsx(choice, "flex items-center gap-2")}><input type="radio" name="duel-pal" className="sr-only top-4 left-4" checked={p.id === pal.id} onChange={() => onPick({ ...pick, pal: p.id, car: 0 })} />
              <Avatar look={p.avatar} crop="face" className="size-10 shrink-0 rounded-pill bg-sky" /><span className="min-w-0 leading-5"><span className="block truncate font-bold">{p.name}</span><span className="block text-sm text-muted">Level {p.level}</span><Tally pal={p.id} className="text-sm font-semibold" /></span></label>))}</div></fieldset>
        {pal.cars.length ? <fieldset><legend className="mb-1.5 text-sm font-semibold">{t(`Mobil ${pal.name}`, `${pal.name}'s cars`)}</legend>
          <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 short:grid-cols-2">{pal.cars.map((c, i) => (
            <label key={i} className={clsx(choice, "text-center text-sm leading-4")}><input type="radio" name="duel-car" className="sr-only top-4 left-4" checked={i === n} onChange={() => onPick({ ...pick, pal: pal.id, car: i })} />
              <CarSprite model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} view="side" className="mx-auto -my-1 w-24!" /><span className="block truncate font-bold">{cat.carModel(c.model).name}</span><span className="text-muted">{cat.powerAt(c.model, c.engine)} HP</span></label>))}</div></fieldset>
          : <p className="rounded-md bg-warning-soft p-3 text-sm text-warning">{t(`Tidak ada mobil yang dipajang di file ${pal.name}. Minta file yang baru.`, `There are no cars on show in the file of ${pal.name}. Ask for a new one.`)}</p>}
        <fieldset><legend className="mb-1.5 text-sm font-semibold">{t("Cara tanding", "Kind of race")}</legend>
          <div className="grid gap-2 sm:grid-cols-2 short:grid-cols-1">{ways.map((w) => { const r = raceFor(w.id); return (
            <label key={w.id} className={clsx(choice, "leading-5")}><input type="radio" name="duel-way" className="sr-only top-4 left-4" checked={pick.way === w.id} onChange={() => onPick({ ...pick, way: w.id })} />
              <span className="flex justify-between gap-2 font-bold"><span>{t(...w.name)}</span>{r && <span>{cat.rivalPower(r.rival)} HP</span>}</span><span className="block text-sm text-muted">{t(...w.note)}</span></label>); })}</div></fieldset>
        <p className="text-sm text-muted">{t(`Temanmu tidak perlu online. Mobil dan cara menyetirnya diambil dari file yang dikirim, dan hasilnya hanya tercatat di game-mu. Setiap teman memberi koin sekali sehari, paling banyak ${DUEL.perDay} teman. Satu balapan memakai ${cat.FUEL.perRace} bensin.`, `Your friend does not have to be online. Their car and driving style come from the file they sent, and the result is only kept in your game. Each friend pays coins once a day, up to ${DUEL.perDay} friends. A race uses ${cat.FUEL.perRace} fuel.`)}</p>
        {more}
      </div>
      <div className="min-w-0 lg:col-start-2 short:col-start-2">{!stuck && care}{children}</div>
    </div>
  );
}

/** On the result: the score between the two of you, and why there were no coins. */
export function DuelScore({ race, won, coins }: { race: DuelRace; won: boolean; coins: boolean }) {
  const { state } = useGame(), { t } = useLang(), { pal } = race;
  return (
    <div className="mt-3 rounded-md bg-accent-soft p-3">
      <div className="flex items-center justify-center gap-3"><Avatar look={{ ...state.avatar, face: won ? "grin" : "calm" }} crop="face" className="size-13 rounded-pill bg-sky" /><Tally pal={pal.id} className="wide text-3xl text-accent" /><Avatar look={{ ...pal.avatar, face: won ? "calm" : "grin" }} crop="face" className="size-13 rounded-pill bg-sky" /></div>
      <p className="mt-1 text-center text-sm">{t(`Skor kamu dan ${pal.name}`, `You against ${pal.name}`)}</p>
      {won && !coins && <p className="mt-1 text-center text-sm text-muted">{pal.id === state.card ? t("File garasimu sendiri tidak memberi koin.", "Your own garage file pays no coins.") : t("Jatah koin dari teman hari ini sudah kamu ambil. XP tetap kamu dapat.", "You already took today's coins from this friend or from enough others. The XP stays.")}</p>}
    </div>
  );
}
