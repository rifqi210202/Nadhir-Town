"use client";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { TrophyIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { dayOf, tripOf, type State } from "@/game/engine";
import { useLang, type Text } from "@/game/i18n";
import { leagueReady } from "@/game/league";
import { partyWaits } from "@/game/party";
import { seasonNow, seasonOn, seasonWaits } from "@/game/season";
import { changes, judgeCar, showOn, total } from "@/game/show";
import { useGame, useNow } from "@/game/store";
import { expoCall, expoNow } from "@/game/expo";
import { arisanWaits } from "@/game/arisan";
import { touringCall } from "@/game/touring";
import { ArisanTab } from "./arisan-window";
import { TouringTab } from "./touring-window";
import { ExpoHall } from "./expo";
import { League } from "./league";
import { LoginBoard } from "./login-window";
import { SeasonTab } from "./season-tab";
import { benchNow } from "@/game/bench";
import { BenchTab } from "./bench-window";
import { QuizTab } from "./quiz-window";
import { TiresTab } from "./tires";
import { DynoTab } from "./dyno-window";

const DAY = 86_400_000;
export const eventsWait = (s: State, now: number) => (s.level >= cat.SHOW.level && s.show.day !== dayOf(now)) || leagueReady(s, now) > 0 || seasonWaits(s, now) + partyWaits(s, seasonNow(s, now), now) > 0 || !!expoCall(s, now) || arisanWaits(s, now) || !!touringCall(s, now) || s.trips.some((x) => x.convoy && now >= x.endsAt) || !!benchNow(s, now);

/** Everything that comes back by the calendar. */
export function EventsWindow({ tab, car, onClose, onCar, onTires, onQuiz, onBench, onShow, onDyno, onEngine }: { onDyno: (car: string) => void; onEngine: (car: string) => void; onShow: () => void; onQuiz: () => void; onBench: (kind?: string) => void; tab?: "season" | "expo" | "tires" | "quiz" | "bench" | "dyno" | "arisan" | "touring"; /** The car of the last tire change or power test. */ car?: string; onTires: (cls: string, car: string) => void; onClose: () => void; onCar: (id: string) => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), n = leagueReady(state, now), k = seasonWaits(state, now) + partyWaits(state, seasonNow(state, now), now), shown = state.show.day === dayOf(now) || state.level < cat.SHOW.level;
  const [first] = useState(() => tab ?? (expoCall(state, now) ? "expo" : touringCall(state, now) ? "touring" : k ? "season" : n && shown ? "league" : "show"));
  return <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Acara", "Events")} defaultTab={first} tabs={[
    { value: "expo", label: `${t("Pameran", "Exhibition")}${expoCall(state, now) ? " (1)" : expoNow(now) ? ` · ${t("buka", "open")}` : ""}`, content: <ExpoHall onCar={onCar} /> },
    { value: "season", label: `${t(...(seasonOn(now)?.season.name ?? ["Musiman", "Seasonal"]))}${k ? ` (${k})` : ""}`, content: <SeasonTab onShow={onShow} /> },
    { value: "touring", label: `Touring${touringCall(state, now) || state.trips.some((x) => x.convoy && now >= x.endsAt) ? " (1)" : ""}`, content: <TouringTab /> },
    { value: "arisan", label: `Arisan${arisanWaits(state, now) ? " (1)" : ""}`, content: <ArisanTab /> },
    { value: "show", label: t("Kontes mobil", "Car show"), content: <CarShow /> },
    { value: "bench", label: `${t("Rakit mesin", "Engine bench")}${benchNow(state, now) ? " (1)" : ""}`, content: <BenchTab onPlay={onBench} /> },
    { value: "dyno", label: t("Uji tenaga", "Power test"), content: <DynoTab first={car} onGo={onDyno} onEngine={onEngine} /> },
    { value: "tires", label: t("Ganti ban", "Tire change"), content: <TiresTab first={car} onPlay={onTires} /> },
    { value: "quiz", label: t("Kuis", "Quiz"), content: <QuizTab onPlay={onQuiz} /> },
    { value: "league", label: `${t("Liga mingguan", "Weekly league")}${n ? ` (${n})` : ""}`, content: <League /> },
    { value: "login", label: t("Bonus harian", "Daily bonus"), content: <LoginBoard onCar={onCar} /> },
  ]} />;
}

const judges: { name: string; asks: Text; look: cat.Look }[] = [
  { name: "Bu Endang", asks: ["Tema", "Theme"], look: { ...cat.DEFAULT_LOOK, skin: "#eebb8a", hat: "hijab", face: "smile", glasses: "round", top: "batik", bottom: "black" } },
  { name: "Koh Aliong", asks: ["Warna", "Color"], look: { ...cat.DEFAULT_LOOK, skin: "#f8d3ae", hairColor: "#aab4bd", face: "calm", beard: "goatee", glasses: "square", top: "flannel" } },
  { name: "Bang Rusli", asks: ["Modifikasi", "Changes"], look: { ...cat.DEFAULT_LOOK, skin: "#8a5430", hair: "curly", beard: "full", face: "grin", top: "leather" } },
];

/** S30. Before you enter: the wishes of the day and your points. After: the whole field. */
function CarShow() {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), day = dayOf(now), done = state.show.day === day && !!state.show.car, show = showOn(day, done ? state.show.level : state.level);
  const free = state.cars.filter((c) => !tripOf(state, c.id) && state.bet.open?.car !== c.id), score = (c: State["cars"][number]) => total(judgeCar(c, show.theme, show.color.hex));
  // Opens on the car the judges would like best.
  const [pick, setPick] = useState(() => [...free].sort((a, b) => score(b) - score(a))[0]?.id ?? ""), own = free.find((c) => c.id === pick), seen = done ? state.show.car! : own, points = seen && judgeCar(seen, show.theme, show.color.hex);
  // The button sits below what it brings up, so go to the result.
  const result = useRef<HTMLHeadingElement>(null); useEffect(() => { if (done) result.current?.scrollIntoView({ block: "nearest" }); }, [done]);
  const left = formatTime(Math.ceil(((Math.floor(now / DAY) + 1) * DAY - now) / 60000) * 60, lang), low = state.level < cat.SHOW.level;
  const says = (i: number): string => {
    if (!seen || !points) return "";
    if (i === 0) return points[0] === 10 ? t("Pas sekali dengan temanya.", "Just right for the theme.") : t("Bukan yang saya cari hari ini.", "Not what I want today.");
    if (i === 1) return points[1] >= 9 ? t("Warnanya sempurna!", "A perfect color!") : points[1] >= 6 ? t("Sudah mendekati.", "Getting close.") : t("Warnanya kurang cocok.", "The color does not fit.");
    return t(`${changes(seen)} dari 6 bagian sudah diganti.`, `${changes(seen)} of 6 parts changed.`);
  };
  const panel = points && (
    <ul className="grid gap-2 md:grid-cols-3">{judges.map((j, i) => (
      <li key={j.name} className="flex items-center gap-3 rounded-md border-2 border-line p-2 pr-3 md:flex-wrap md:justify-between"><Avatar look={j.look} crop="face" className="size-13 shrink-0 rounded-pill bg-sky" />
        <div className="min-w-0 grow md:order-last md:basis-full"><p className="text-sm"><b>{t(...j.asks)}</b> · {j.name}</p><p className="text-sm leading-5 text-muted">{says(i)}</p></div>
        <p className={clsx("wide grid size-11 shrink-0 place-items-center rounded-pill text-lg", points[i] >= 9 ? "bg-coins text-on-cta" : "bg-accent-soft text-accent")}><span className="sr-only">{t("Poin", "Points")} </span>{points[i]}</p></li>))}</ul>
  );
  const wishes = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md border-2 border-accent bg-accent-soft p-3"><TrophyIcon className="size-14 shrink-0" />
      <div className="min-w-0 grow basis-48"><p className="text-sm">{t(`Kontes hari ini, berganti dalam ${left}`, `Today's show, a new one in ${left}`)}</p><h3 className="wide text-xl text-accent">{t(...show.theme.name)}</h3></div>
      <dl className="grid basis-full grid-cols-[auto_1fr] gap-x-3 gap-y-1 sm:basis-auto"><dt className="font-bold">{t("Tema", "Theme")}</dt><dd>{t(...show.theme.ask)}</dd><dt className="font-bold">{t("Warna", "Color")}</dt><dd className="flex items-center gap-2"><span aria-hidden className="size-6 rounded-pill border-2 border-surface shadow-card" style={{ background: show.color.hex }} />{t(...show.color.name)}</dd></dl></div>
  );
  if (done && points) {
    const all = [...show.rivals.map((r) => ({ ...r, me: false })), { name: state.name, car: seen!, points, me: true }].sort((a, b) => total(b.points) - total(a.points) || Number(b.me) - Number(a.me)), place = state.show.place;
    return (
      <>
        {wishes}
        <div className="my-4 text-center"><h3 ref={result} className="wide anim-pop scroll-m-40 text-xl text-accent">{place <= 3 ? t(`Juara ${place}`, ["First place", "Second place", "Third place"][place - 1]) : t(`Peringkat ${place}`, `Place ${place}`)}</h3><p className="flex items-center justify-center gap-2">{t("Hadiahmu", "Your prize")} <Price amount={cat.SHOW.prizes[place - 1]} currency="coins" /></p></div>
        <ol aria-label={t("Hasil kontes", "Show results")} className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-3">{all.map((x, i) => (
          <li key={x.name + x.me} className={clsx("overflow-hidden rounded-md border-2", x.me ? "border-accent bg-accent-soft" : "border-line")}><div className="relative"><CarStage model={x.car.model} paint={x.car.paint} rim={x.car.rim} fit={x.car.fit} label={cat.carModel(x.car.model).name} />
            <span className={clsx("wide absolute top-1.5 left-1.5 grid size-9 place-items-center rounded-pill border-2 border-surface", i === 0 ? "bg-coins text-on-cta" : "bg-accent text-on-accent")}>{i + 1}</span></div>
            <p className="px-2 pt-1 leading-5 font-bold">{x.me ? t(`${x.name} (kamu)`, `${x.name} (you)`) : x.name}</p><p className="px-2 pb-2 text-sm"><b>{t(`${total(x.points)} poin`, `${total(x.points)} points`)}</b> <span className="text-muted">({x.points.join(" + ")})</span></p></li>))}</ol>
        <h4 className="wide mb-2 text-lg">{t("Kata juri tentang mobilmu", "What the judges said")}</h4>{panel}
        <p className="mt-3 text-sm text-muted">{t("Besok ada kontes dengan tema dan warna baru. Lawan dan jurinya tokoh buatan.", "Tomorrow brings a new theme and color. The rivals and judges are made-up characters.")}</p>
      </>
    );
  }
  return (
    <>
      {wishes}
      <fieldset className="mt-4"><legend className="wide mb-1.5 text-lg">{t("Pilih mobilmu", "Pick your car")}</legend>
        <div className="flex gap-2 overflow-x-auto pb-1">{free.map((c) => { const name = cat.carModel(c.model).name; return (
          <label key={c.id} className="relative w-34 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-line select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:-outline-offset-4 has-focus-visible:outline-accent">
            <input type="radio" name="car" className="sr-only top-6 left-6" checked={pick === c.id} onChange={() => setPick(c.id)} /><CarStage model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} /><span className="block px-2 pt-1 text-sm leading-4 font-bold">{name}</span><span className="block px-2 pb-1.5 text-sm">{t(`${score(c)} poin`, `${score(c)} points`)}</span></label>); })}</div>
        {!free.length && <p className="rounded-md bg-warning-soft p-3 text-warning">{t("Semua mobilmu sedang keluar.", "All your cars are out.")}</p>}</fieldset>
      {points && <><h3 className="wide mt-4 mb-1.5 text-lg">{t("Nilai dari juri:", "The judges give:")} <span data-testid="points">{total(points)}</span> {t("dari 30", "of 30")}</h3>{panel}</>}
      <div className="mt-4 flex flex-wrap items-center gap-3"><p className="grow basis-60 text-sm text-muted">{t("Lawannya baru terlihat setelah kamu mendaftar, dan setiap hari hanya boleh satu mobil. Cat dan part bisa diubah dulu.", "You see the rivals once you enter, and it is one car a day. You can still change paint and parts first.")} {t("Juara 1 mendapat", "First place wins")} <Price amount={cat.SHOW.prizes[0]} currency="coins" className="align-middle text-sm" />.</p>
        <Button className="max-sm:w-full" disabled={low || !own} loading={pending === "show"} onClick={() => act("enterShow", { day, car: pick }, "show")}>{low ? t(`Terbuka di level ${cat.SHOW.level}`, `Opens at level ${cat.SHOW.level}`) : t("Daftarkan mobil ini", "Enter this car")}</Button></div>
    </>
  );
}
