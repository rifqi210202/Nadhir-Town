"use client";
import clsx from "clsx";
import { Check, Trophy } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { carStop } from "@/game/engine";
import { EXPO, expoCall, expoDay, expoField, expoNow, expoOf, fitted, judgeExpo, places, type Exhibit, type Expo, type ExpoTheme, type Marks, type Place } from "@/game/expo";
import { useLang, type Text } from "@/game/i18n";
import type { Seen } from "@/game/people";
import { useGame, useNow } from "@/game/store";
import { useStopText } from "./car-care";
import { Notice } from "./notice";
import { words } from "./parts";

const seenOf = (c: Seen): Seen => ({ model: c.model, paint: c.paint, ...(c.rim && { rim: c.rim }), ...(c.fit && { fit: c.fit }) });
const placeText = (n: number): Text => (n <= 3 ? [`Juara ${n}`, ["First place", "Second place", "Third place"][n - 1]] : [`Peringkat ${n}`, `Place ${n}`]);
const placeName: Record<Place, Text> = { body: words.body, lights: words.lights, tires: words.tires, suspension: words.suspension, glass: words.glass, rim: words.rims };
type Shown = { name: string; car: Seen; marks: Marks; me?: boolean };
const ranking = (field: Exhibit[], mine?: Shown) => [...(mine ? [mine] : []), ...(field as Shown[])].sort((a, b) => b.marks.total - a.marks.total || Number(!!b.me) - Number(!!a.me));

/** S41. The committee writes: the hall opens, or the winners are known. */
export function ExpoCard({ call, onOpen, onHide }: { call: NonNullable<ReturnType<typeof expoCall>>; onOpen: () => void; onHide: () => void }) {
  const { act, pending } = useGame(), { t } = useLang(), { kind, expo: e } = call, name = t(...e.theme.name);
  return kind === "invite" ? (
    <Notice id={`expo${e.n}`} look={e.host.look} label={t("Undangan pameran mobil", "Invitation to the car exhibition")} title={t(`Pameran ${name} dibuka!`, `${name}: the exhibition is open!`)} onHide={onHide}
      line={<>{t(`${e.days} hari di Aula Pameran. “${e.host.hello[0]}” — ${e.host.name}, panitia`, `${e.days} days in the Exhibition Hall. “${e.host.hello[1]}” — ${e.host.name}, committee`)}<span className="mt-0.5 flex items-center gap-1 font-bold">{t("Juara 1:", "First place:")} <Price amount={EXPO.prizes[0]} currency="credits" /></span></>}>
      <Button size="sm" className="grow" onClick={onOpen}>{t("Terima", "Accept")}</Button><Button size="sm" variant="secondary" loading={pending === "refuse-expo"} onClick={() => act("refuseExpo", { n: e.n }, "refuse-expo")}>{t("Tolak", "Decline")}</Button>
    </Notice>
  ) : (
    <Notice id={`expo${e.n}end`} look={e.host.look} label={t("Hasil pameran mobil", "Results of the car exhibition")} title={t(`Pameran ${name} selesai!`, `${name} is over!`)} line={t("Juri sudah memilih pemenangnya. Hadiahmu menunggu di Aula Pameran.", "The judges have picked the winners. Your prize waits in the Exhibition Hall.")} onHide={onHide}>
      <Button size="sm" className="grow" onClick={onOpen}>{t("Lihat pemenangnya", "See the winners")}</Button>
    </Notice>
  );
}

/** Where the three turntables of the picture are, in percent, and how wide a car on them is. First place stands in the middle. */
const tables = [{ x: 50, y: 66.5, w: 27 }, { x: 22.5, y: 76, w: 23.5 }, { x: 77.5, y: 76, w: 23.5 }];
/** The hall by scripts/towns, with the name of the show on its board and the best three on the turntables. */
function Hall({ title, sub, top }: { title: string; sub: string; top: Shown[] }) {
  const { t } = useLang();
  return (
    <div className="@container relative mx-auto aspect-[1200/680] short:max-w-90 overflow-hidden rounded-lg border-3 border-hud bg-hud bg-size-[100%_100%]" style={{ backgroundImage: `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}story/hall.webp)` }}>
      <div className="absolute top-[18.500%] right-[36.500%] left-[36.500%] flex h-[12.500%] flex-col items-center justify-center text-center text-on-hud"><p className="wide text-[clamp(9px,2.500cqw,22px)] leading-none">{title}</p><p className="mt-[0.400cqw] text-[clamp(7px,1.500cqw,14px)] leading-none">{sub}</p></div>
      <ol aria-label={t("Tiga terbaik", "The best three")}>{top.slice(0, 3).map((x, i) => { const s = tables[i]; return (
        <li key={i} className="absolute" style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, transform: "translate(-50%,-66%)" }}>
          <CarSprite model={x.car.model} paint={x.car.paint} rim={x.car.rim} fit={x.car.fit} label={cat.carModel(x.car.model).name} className="w-full" />
          <p className={clsx("absolute top-[88%] left-1/2 flex max-w-[112%] -translate-x-1/2 items-center gap-1 rounded-pill border-2 border-surface px-1.5 text-[clamp(9px,1.700cqw,15px)] leading-[1.6] font-bold whitespace-nowrap shadow-card", x.me ? "bg-coins text-on-cta" : "bg-hud text-on-hud")}><span className="wide">{i + 1}</span><span className="truncate">{x.me ? t("Kamu", "You") : x.name}</span><span className="sr-only">{t(`${x.marks.total} poin`, `${x.marks.total} points`)}</span></p>
        </li>); })}</ol>
    </div>
  );
}

const Mark = ({ name, got, of, note }: { name: string; got: number; of: number; note: string }) => (
  <li className="rounded-md border-2 border-line bg-surface p-2"><p className="flex items-baseline justify-between gap-2 leading-5"><span className="font-bold">{name}</span><span><b className="wide text-lg text-accent">{got}</b> <span className="text-sm text-muted">/ {of}</span></span></p>
    <div aria-hidden className="mt-1 h-2.5 overflow-hidden rounded-pill border border-line-input bg-surface-sunken"><div className={clsx("h-full rounded-pill", got >= of * 0.8 ? "bg-tile-valid" : "bg-coins")} style={{ width: `${(got / of) * 100}%` }} /></div><p className="mt-1 text-sm leading-4 text-muted">{note}</p></li>
);
/** What the judges give this car, half for design and half for the changes. */
function Scores({ car, theme, marks }: { car: Seen; theme: ExpoTheme; marks: Marks }) {
  const { t } = useLang(), on = places.filter((p) => fitted(car, p)).length;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {([[t("Desain", "Design"), marks.color + marks.style, <><Mark key="a" name={t("Warna", "Color")} got={marks.color} of={20} note={marks.color >= 18 ? t("Pas sekali dengan temanya.", "Just right for the theme.") : t("Cat dengan salah satu warna tema.", "Paint it in one of the theme colors.")} /><Mark key="b" name={t("Gaya", "Style")} got={marks.style} of={30} note={t(`${marks.style / 5} dari 6 bagian cocok dengan tema.`, `${marks.style / 5} of 6 parts suit the theme.`)} /></>],
        [t("Modifikasi", "Changes"), marks.count + marks.quality, <><Mark key="a" name={t("Jumlah", "How many")} got={marks.count} of={30} note={t(`${on} dari 6 bagian sudah diganti.`, `${on} of 6 parts changed.`)} /><Mark key="b" name={t("Mutu", "Quality")} got={marks.quality} of={20} note={t("Naik dengan harga part yang terpasang.", "Grows with the price of the fitted parts.")} /></>]] as [string, number, ReactNode][]).map(([name, got, list]) => (
        <section key={name} aria-label={name}><h4 className="wide mb-1 flex justify-between">{name}<span>{got} / 50</span></h4><ul className="grid gap-2">{list}</ul></section>))}
    </div>
  );
}
/** The parts and colors of the theme, ticked where the car has them. */
function Wishes({ car, theme }: { car?: Seen; theme: ExpoTheme }) {
  const { t } = useLang();
  return (
    <section aria-label={t("Yang disukai juri", "What the judges like")} className="rounded-md border-2 border-accent bg-accent-soft p-3">
      <h3 className="wide">{t("Yang disukai juri:", "The judges like:")} <span className="text-accent">{t(...theme.ask)}</span></h3>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"><b>{t("Warna", "Color")}</b>{theme.colors.map((c) => <span key={c.hex} className="flex items-center gap-1.5"><span aria-hidden className="size-5 rounded-pill border-2 border-surface shadow-card" style={{ background: c.hex }} />{t(...c.name)}</span>)}</p>
      <ul className="mt-1.5 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">{places.map((p) => { const have = !!car && theme.likes[p].includes(fitted(car, p) ?? ""); return (
        <li key={p} className="flex items-start gap-1.5 leading-5">{have ? <Check aria-label={t("Sudah", "Done")} className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={4} /> : <span aria-hidden className="mt-1 size-3 shrink-0 rounded-pill border-2 border-line-input bg-surface" />}<span><b>{t(...placeName[p])}:</b> {theme.likes[p].map((id) => t(...(p === "rim" ? cat.rim(id) : cat.part(id)).name)).join(", ")}</span></li>); })}</ul>
    </section>
  );
}
function Ranks({ all }: { all: Shown[] }) {
  const { t } = useLang();
  return (
    <ol aria-label={t("Peringkat peserta", "Ranking")} className="grid gap-1.5 sm:grid-cols-2">{all.map((x, i) => (
      <li key={x.name + !!x.me} className={clsx("flex items-center gap-2 rounded-md border-2 px-2 py-1", x.me ? "border-accent bg-accent-soft" : "border-line bg-surface")}><span className={clsx("wide grid size-7 shrink-0 place-items-center rounded-pill text-sm", i === 0 ? "bg-coins text-on-cta" : "bg-accent text-on-accent")}>{i + 1}</span>
        <CarSprite model={x.car.model} paint={x.car.paint} rim={x.car.rim} fit={x.car.fit} className="w-15! shrink-0" /><p className="min-w-0 grow leading-4.5"><b className="block truncate">{x.me ? t(`${x.name} (kamu)`, `${x.name} (you)`) : x.name}</b><span className="text-sm">{t(`${x.marks.total} poin`, `${x.marks.total} points`)}</span></p><Price amount={EXPO.prizes[i]} currency="credits" className="shrink-0 text-sm" /></li>))}</ol>
  );
}

/** S41. The exhibition hall: closed, open for entries, or with the winners on the turntables. */
export function ExpoHall({ onCar }: { onCar: (id: string) => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), say = useStopText(), live = expoNow(now), entry = state.expo.entry, over = !!entry && now >= expoOf(entry.n).end;
  // The winners stay on their turntables after the prize is collected, until the window closes.
  const [won, setWon] = useState<typeof entry>(null), shown = won ?? (over ? entry : null);
  const free = state.cars.filter((c) => { const x = carStop(state, c, now, 0); return !x || x === "care"; }), theme = live?.theme, points = (c: Seen) => (theme ? judgeExpo(c, theme).total : 0);
  const [pick, setPick] = useState(() => [...free].sort((a, b) => points(b) - points(a))[0]?.id ?? "");
  if (shown) {
    const e = expoOf(shown.n), all = ranking(expoField(e, shown.level, e.days - 1), { name: state.name, car: shown.car, marks: judgeExpo(shown.car, e.theme), me: true }), place = all.findIndex((x) => x.me) + 1;
    return (
      <div className="space-y-4"><Hall title={t(...e.theme.name)} sub={t("Para pemenang", "The winners")} top={all} />
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-md border-2 border-accent bg-accent-soft p-3 text-center"><h3 role="status" className="wide anim-pop flex items-center gap-2 text-xl text-accent">{place <= 3 && <Trophy aria-hidden className="size-7 text-coins-ink" />}{t(...placeText(place))}</h3>
          {won ? <p className="flex items-center gap-1.5 font-bold text-success"><Check aria-hidden className="size-5" strokeWidth={3.5} />{t("Hadiah sudah diambil", "Prize collected")}</p> : <Button loading={pending === "claim-expo"} onClick={async () => { if (await act("claimExpo", { n: shown.n }, "claim-expo")) setWon(shown); }}>{t("Ambil hadiah", "Collect")} <Price amount={EXPO.prizes[place - 1]} currency="credits" className="text-on-cta" /></Button>}</div>
        <Ranks all={all} /><Scores car={shown.car} theme={e.theme} marks={all[place - 1].marks} /></div>
    );
  }
  if (!live || !theme) return (
    <div className="space-y-3"><Hall title={t("Aula Pameran", "Exhibition Hall")} sub={t("Segera dibuka", "Opening soon")} top={[]} /><h3 className="wide text-lg">{t("Aulanya sedang disiapkan", "The hall is being prepared")}</h3>
      <p>{t("Panitia membuka pameran kira-kira seminggu sekali, selama 2 atau 3 hari. Harinya ditentukan panitia, jadi tunggu pesan mereka di garasimu.", "The committee opens an exhibition about once a week, for 2 or 3 days. They pick the days, so wait for their message in your garage.")}</p>
      <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted">{t("Yang dinilai desain dan modifikasi mobilmu. Juara 1, 2, dan 3 mendapat", "The judges look at design and changes. The top three win")} {EXPO.prizes.slice(0, 3).map((n, i) => <Price key={i} amount={n} currency="credits" />)}</p></div>
  );
  const day = expoDay(live, now), low = state.level < EXPO.level, own = free.find((c) => c.id === pick), mine = own && seenOf(own), inside: Shown | undefined = entry ? { name: state.name, car: entry.car, marks: judgeExpo(entry.car, theme), me: true } : undefined;
  const all = ranking(expoField(live, entry?.level ?? state.level, day), inside), marks = mine && judgeExpo(mine, theme), same = !!entry && !!mine && JSON.stringify(seenOf(entry.car)) === JSON.stringify(mine), at = all.findIndex((x) => x.me) + 1;
  return (
    <div className="space-y-4">
      <Hall title={t(...theme.name)} sub={t(`Hari ${day + 1} dari ${live.days}`, `Day ${day + 1} of ${live.days}`)} top={all} />
      <div className="flex flex-wrap items-center gap-3"><Avatar look={live.host.look} crop="face" className="size-13 shrink-0 rounded-pill bg-sky" /><p className="min-w-0 grow basis-56 leading-5"><b role="status">{entry ? t(`Mobilmu dipajang. Untuk sementara ${placeText(at)[0].toLowerCase()} dengan ${inside!.marks.total} poin.`, `Your car is in the hall. For now: ${placeText(at)[1].toLowerCase()}, ${inside!.marks.total} points.`) : t(`Kata ${live.host.name}: pilih mobil terbaikmu!`, `${live.host.name} says: pick your best car!`)}</b><span className="block text-sm text-muted">{t(`Ditutup dalam ${formatTime(Math.ceil((live.end - now) / 60_000) * 60, lang)}. Peserta lain terus memperbaiki mobilnya sampai hari terakhir.`, `Closes in ${formatTime(Math.ceil((live.end - now) / 60_000) * 60, lang)}. The others keep working on their cars until the last day.`)}</span></p></div>
      <Wishes car={mine} theme={theme} />
      <fieldset><legend className="wide mb-1.5 text-lg">{entry ? t("Ganti atau perbarui mobilmu", "Change or update your car") : t("Pilih mobilmu", "Pick your car")}</legend>
        <div className="flex gap-2 overflow-x-auto pb-1">{free.map((c) => (
          <label key={c.id} className="relative w-34 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-line select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:-outline-offset-4 has-focus-visible:outline-accent">
            <input type="radio" name="expo-car" className="sr-only top-6 left-6" checked={own?.id === c.id} onChange={() => setPick(c.id)} /><CarStage model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} /><span className="block px-2 pt-1 text-sm leading-4 font-bold">{cat.carModel(c.model).name}</span><span className="block px-2 pb-1.5 text-sm">{t(`${points(c)} poin`, `${points(c)} points`)}</span></label>))}</div>
        {free.length < state.cars.length && <p className="mt-1 text-sm text-muted">{t("Mobil yang sedang keluar tidak bisa dipajang:", "Cars that are out cannot be shown:")} {state.cars.filter((c) => !free.includes(c)).map((c) => `${cat.carModel(c.model).name} (${say(carStop(state, c, now, 0)!, c).toLowerCase()})`).join(", ")}</p>}</fieldset>
      {mine && marks && <><h3 className="wide text-lg">{t("Nilai mobil ini:", "This car scores:")} <span data-testid="expo-points">{marks.total}</span> {t("dari 100", "of 100")}</h3><Scores car={mine} theme={theme} marks={marks} /></>}
      <div className="flex flex-wrap items-center gap-2"><p className="grow basis-60 text-sm text-muted">{t("Mobilmu tetap bisa dipakai. Yang dinilai adalah tampilannya saat dipajang, dan boleh diperbarui sampai pameran ditutup.", "You can still use your car. The judges see it as it was when you put it in, and you can update it until the hall closes.")}</p>
        {own && <Button variant="secondary" className="max-sm:grow" onClick={() => onCar(own.id)}>{t("Modifikasi", "Change it")}</Button>}
        <Button className="max-sm:grow" disabled={low || !own || same} loading={pending === "expo"} onClick={() => act("enterExpo", { n: live.n, car: own!.id }, "expo")}>{low ? t(`Terbuka di level ${EXPO.level}`, `Opens at level ${EXPO.level}`) : same ? t("Sudah dipajang", "In the hall") : entry ? t("Perbarui mobil", "Update the car") : t("Pajang mobil ini", "Show this car")}</Button></div>
      <section><h3 className="wide mb-1.5 text-lg">{t("Peringkat hari ini", "Today's ranking")}</h3><Ranks all={all} /></section>
    </div>
  );
}
