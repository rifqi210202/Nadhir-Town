"use client";
import clsx from "clsx";
import { ArrowLeft, Camera, Check, Gift, ImageUp, Lock, Pencil, Send, Settings, Shirt } from "lucide-react";
import { Dialog, Tabs } from "radix-ui";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Car3D } from "@/components/ui/car-3d";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { Field } from "@/components/ui/field";
import { formatAmount } from "@/components/ui/format";
import { useWindowKeys } from "@/components/ui/game-window";
import { BookIcon, CarIcon, CoffeeIcon, FlagIcon, GiftIcon, NeighborIcon, StoryIcon, TrophyIcon } from "@/components/ui/game-icons";
import { Medal, PhotoPicture, Portrait, TitlePlate, VipBadge } from "@/components/ui/portrait";
import { RarityBadge } from "@/components/ui/rarity-badge";
import { useToast } from "@/components/ui/toast";
import { carSets } from "@/game/sets";
import * as cat from "@/game/catalog";
import { carPower, carWorth, dayOf, type State } from "@/game/engine";
import { heartsFor, neighbors } from "@/game/hood";
import { uid, useLang, type Text } from "@/game/i18n";
import { leagueNow, leaguePlace, rivalsAt } from "@/game/league";
import { rankOf } from "@/game/levels";
import { members, rankOf as fameRank, ranks } from "@/game/kopdar";
import { pictures } from "@/game/pictures";
import { arts, collectorOf, frames, hasFrame, hasTitle, hearts, mainCar, myTitles, newTitles, pictureIds, playerNumber, renameCost, strongest, titles, title, type Frame } from "@/game/profile";
import { useGame, useNow } from "@/game/store";
import { VIP, vipGifts, vipLevel, vipNow, vips } from "@/game/vip";
import { readFace } from "./photo-file";
import { Platform, StageBack } from "./profile-stage";

/** A gift of VIP or a title that was not looked at yet. */
export const profileCalls = (s: State, now: number) => { const g = vipGifts(s.vip, dayOf(now)); return { vip: !!g.daily || g.levels.length > 0, titles: newTitles(s).length }; };
type Page = "profile" | "vip" | "photo" | "frame" | "title" | "car" | "name" | "stats";
type Trial = { photo?: string; frame?: string; title?: string; car?: string };
const card = "gloss-plain relative flex cursor-pointer flex-col items-center gap-1 rounded-md p-1.5 text-center text-ink select-none hover:border-accent has-checked:border-accent has-checked:bg-none has-checked:bg-accent-soft has-checked:ring-3 has-checked:ring-coins has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-surface";
const grid = "grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-[repeat(auto-fill,minmax(118px,1fr))] short:grid-cols-[repeat(auto-fill,minmax(92px,1fr))]";
const Dot = ({ className }: { className?: string }) => <span aria-hidden className={clsx("size-3.5 rounded-pill border-2 border-surface bg-danger", className)} />;
const On = () => { const { t } = useLang(); return <span className="flex items-center gap-1 text-success"><Check aria-hidden className="size-4" strokeWidth={3.5} />{t("Dipakai", "On")}</span>; };

/** S65. The profile of the player: who you are on the left, your main car on the right, and everything about it can be changed right here. */
export function ProfilePage({ onClose, onSettings, onAvatar, onPhoto, onShare }: { onClose: () => void; onSettings: () => void; onAvatar: () => void; onPhoto: () => void; onShare: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), now = useNow(1000), toast = useToast(), [page, setPage] = useState<Page>("profile"), [trial, setTrial] = useState<Trial>({}), calls = profileCalls(state, now);
  useWindowKeys(true, (o) => !o && onClose());
  const go = (to: Page) => { setTrial({}); setPage(to); }, p = state.profile, car = mainCar(state, trial.car), model = cat.carModel(car.model);
  const list = useRef<HTMLDivElement>(null);
  // On an upright phone the tabs are wider than the screen.
  useEffect(() => { const box = list.current, el = box?.querySelector<HTMLElement>("[data-state=active]"); if (box && el && box.scrollWidth > box.clientWidth) box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2 }); }, [page]);
  const tabs: [Page, string, boolean?][] = [["profile", t("Profil", "Profile")], ["vip", "VIP", calls.vip], ["photo", t("Foto profil", "Photo")], ["frame", t("Bingkai", "Frames")], ["title", t("Koleksi gelar", "Titles"), calls.titles > 0], ["car", t("Mobil utama", "Main car")], ["name", t("Ganti nama", "Rename")], ["stats", t("Statistik", "Statistics")]];
  const side = [[Shirt, "Avatar", onAvatar], [Pencil, t("Mobil", "Car"), () => go("car")], [Camera, t("Foto", "Photo"), onPhoto]] as const;
  const pages: Record<Page, ReactNode> = {
    profile: <Overview state={state} now={now} fresh={calls.titles} go={go} />,
    vip: <VipTab state={state} now={now} />, photo: <PhotoTab state={state} trial={trial.photo} pick={(photo) => setTrial({ photo })} done={() => setTrial({})} />, frame: <FrameTab state={state} trial={trial.frame} pick={(frame) => setTrial({ frame })} done={() => setTrial({})} />,
    title: <TitleTab state={state} trial={trial.title} pick={(title) => setTrial({ title })} done={() => setTrial({})} />, name: <NameTab key={state.name} state={state} />, stats: <StatsTab state={state} />,
    car: <><Head art={<span className="grid h-16 w-22 shrink-0 place-items-center overflow-hidden rounded-md border-2 border-surface bg-[radial-gradient(circle_at_50%_35%,#fff,#8ecdf2)] short:h-13 short:w-18"><CarSprite small model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} className="w-full" /></span>} name={model.name} note={trial.car && trial.car !== p.car ? t("Pratinjau di samping. Tekan tombolnya untuk memasang.", "A preview. Press the button to put it there.") : p.car === car.id ? t("Ini mobil utamamu.", "This is your main car.") : t("Belum dipilih, jadi yang paling bertenaga yang tampil.", "Not chosen yet, so your strongest car is shown.")}>
      <Button confirm disabled={p.car === car.id} loading={pending === "main-car"} onClick={async () => { if (await act("setProfile", { car: car.id }, "main-car")) { setTrial({}); toast({ tone: "reward", title: t(`${model.name} jadi mobil utama`, `The ${model.name} is your main car`) }); } }}>{p.car === car.id ? t("Terpasang", "In place") : t("Jadikan mobil utama", "Make it my main car")}</Button></Head>
      <fieldset className={grid}><legend className="sr-only">{t("Mobil utama", "Main car")}</legend>{state.cars.map((c) => { const m = cat.carModel(c.model); return (
        <label key={c.id} className={card}><input type="radio" name="main-car" className="sr-only" checked={car.id === c.id} onChange={() => setTrial({ car: c.id })} /><CarSprite small model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} className="w-full" /><span className="text-sm leading-4 font-bold">{m.name}</span><span className="mt-auto text-sm text-muted">{p.car === c.id ? <On /> : `${carPower(c)} HP`}</span></label>); })}</fieldset></>,
  };
  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Content aria-describedby={undefined} className="profile-page on-hud anim-fade" data-page={page}>
          <div aria-hidden className="absolute inset-0 -z-20 max-md:top-12 max-md:bottom-auto max-md:h-[33dvh] short:top-0! short:h-full!"><StageBack /></div><div aria-hidden className="profile-shade absolute inset-0 -z-10" />
          <header className="z-10 flex h-14 items-center gap-3 pt-[var(--st)] pr-[max(0.75rem,var(--sr))] pl-[max(0.75rem,var(--sl))] [grid-area:bar] max-md:gloss-blue short:h-11 short:bg-none!">
            <button type="button" onClick={onClose} aria-label={t("Kembali ke garasi", "Back to the garage")} className="gloss-plain grid h-10 w-14 place-items-center rounded-[10px_18px_10px_18px] text-accent hover:brightness-97 short:h-8.5"><ArrowLeft aria-hidden className="size-7" strokeWidth={3.5} /></button>
            <Dialog.Title className="wide lettering text-xl short:text-lg">{t("Profil", "Profile")}</Dialog.Title>
            <Button size="sm" variant="secondary" className="ml-auto" onClick={onSettings}><Settings aria-hidden className="size-5 text-accent" strokeWidth={2.5} />{t("Atur", "Settings")}</Button>
          </header>
          <div className="relative min-h-0 min-w-0 [grid-area:stage]">
            <section aria-label={t("Mobil utama", "Main car")} className="@container-size absolute inset-y-0 right-14 left-0 md:right-24 md:bottom-4 short:right-16 short:bottom-1">
              <Platform className="absolute bottom-[calc(24cqh-min(16cqw,20cqh))] left-1/2 w-[min(118cqw,142cqh)] -translate-x-1/2" />
              <Car3D stand inspect look={{ model: car.model, paint: car.paint, rim: car.rim, fit: car.fit }} name={model.name} />
              <p className="pointer-events-none absolute top-1 left-3 flex flex-col items-start gap-1 md:top-4 md:right-4 md:left-auto md:items-end short:top-1"><span className="outlined wide text-lg leading-6 md:text-xl md:leading-8 short:text-lg short:leading-6">{model.name}</span><RarityBadge rarity={model.rarity} /></p>
            </section>
            <nav aria-label={t("Pintasan profil", "Profile shortcuts")} className="absolute top-1.5 right-[max(0.375rem,var(--sr))] bottom-1.5 flex flex-col justify-evenly md:right-4 md:justify-end md:gap-3 md:pb-3 short:gap-1.5 short:pb-1">{side.map(([Icon, label, press]) => (
              <button key={label} type="button" onClick={press} className="group flex w-13 flex-col items-center text-xs leading-4 font-bold md:w-18"><span className="gloss-blue grid size-9 place-items-center rounded-pill border-2 border-surface shadow-pop group-hover:brightness-110 md:size-12 short:size-9.5"><Icon aria-hidden className="size-5 md:size-6 short:size-5" strokeWidth={2.5} /></span><span className="mt-0.5 rounded-pill bg-hud/75 px-1.5 text-center">{label}</span></button>))}
              <button type="button" onClick={onShare} className="group flex w-13 flex-col items-center text-xs leading-4 font-bold md:w-18"><span className="gloss-cta grid size-9 place-items-center rounded-pill text-on-cta group-hover:brightness-108 md:size-12 short:size-9.5"><Send aria-hidden className="size-5 md:size-6 short:size-5" strokeWidth={2.5} /></span><span className="mt-0.5 rounded-pill bg-hud/75 px-1.5">{t("Bagikan", "Share")}</span></button></nav>
          </div>
          <Tabs.Root value={page} onValueChange={(x) => go(x as Page)} orientation="vertical" className="contents">
            <Tabs.List ref={list} aria-label={t("Bagian profil", "Parts of the profile")} className="flex min-h-0 [grid-area:tabs] max-md:overflow-x-auto max-md:border-y-3 max-md:border-surface max-md:bg-hud-raised md:flex-col md:justify-evenly md:py-2 short:flex-col short:justify-evenly short:overflow-visible! short:border-0! short:bg-transparent! short:py-0 short:pb-1">{tabs.map(([id, label, dot]) => (
              <Tabs.Trigger key={id} value={id} aria-label={dot ? t(`${label}, ada yang baru`, `${label}, something new`) : undefined} className="profile-tab wide isolate h-11 shrink-0 px-4 text-base whitespace-nowrap -outline-offset-3 hover:text-on-hud md:h-14 md:justify-end md:pr-8 md:text-lg short:h-9.5 short:justify-end short:pr-5.5 short:pl-[var(--sl)] short:text-base">{label}{dot && <Dot className="absolute top-1 right-1 md:right-4 short:right-2" />}</Tabs.Trigger>))}</Tabs.List>
            {tabs.map(([id, label]) => <Tabs.Content key={id} value={id} aria-label={label} className="min-h-0 overflow-y-auto px-3 pt-3 pb-[calc(1rem+var(--sb))] -outline-offset-3 [grid-area:page] md:mb-4 md:ml-2 md:rounded-lg md:bg-hud/35 md:px-5 short:mb-0.5 short:px-3 short:pt-1 short:pb-1">{pages[id]}</Tabs.Content>)}
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** On top of every page where something is chosen: how it will look, and the one button that does it. */
function Head({ art, name, note, children }: { art: ReactNode; name: ReactNode; note: ReactNode; children?: ReactNode }) {
  return <div className="sticky -top-3 z-10 -mx-3 -mt-3 mb-2.5 flex items-center gap-3.5 border-b-2 border-hud-line bg-hud px-3 py-2.5 md:-mx-5 md:px-5 md:pt-4 short:-top-1 short:-mx-3 short:-mt-1 short:px-3 short:py-1.5">{art}<div className="min-w-0 grow"><h3 className="wide text-lg leading-6">{name}</h3><p role="status" className="mb-1.5 text-sm leading-4.5 text-on-hud-muted">{note}</p>{children}</div></div>;
}

function Overview({ state, now, fresh, go }: { state: State; now: number; fresh: number; go: (p: Page) => void }) {
  const { lang, t } = useLang(), n = (x: number) => formatAmount(x, lang), p = state.profile, c = state.counts, worn = p.title ? title(p.title) : null, mine = myTitles(state), order = (r: cat.Rarity) => cat.rarities.findIndex((x) => x.id === r), best = [...mine].sort((a, b) => order(b.rarity) - order(a.rarity)).slice(0, 3);
  const league = leagueNow(state, now), place = league.points ? leaguePlace(league.points, rivalsAt(league.week, now)) : 0, chapters = c.story_chapter ?? 0, level = vipLevel(state.vip.spent), top = strongest(state).slice(0, 3), collector = collectorOf(state.known.length);
  const close = neighbors.map((x) => ({ x, n: heartsFor(state.hood.friends[x.id] ?? 0) })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 3);
  const kind = (x: number, steps: [number, number, number, number]): cat.Rarity => cat.rarities[steps.filter((s) => x >= s).length].id;
  const counter = (Icon: (p: { className?: string }) => ReactNode, label: string, value: number, tip?: string) => <div key={label} title={label} className="relative flex w-13 flex-col items-center md:w-16 short:w-12">{tip && <button type="button" onClick={() => go("title")} className="gloss-cta absolute right-0 bottom-full mb-2 rounded-md px-2 text-xs leading-5 font-bold whitespace-nowrap text-on-cta short:top-full short:bottom-auto short:mt-1.5 short:mb-0">{tip}<span aria-hidden className="absolute top-full right-5 -mt-px border-x-7 border-t-7 border-x-transparent border-t-cta-edge short:top-auto short:bottom-full short:mt-0 short:-mb-px short:rotate-180" /></button>}<dt><Icon className="size-7 md:size-8 short:size-5.5" /><span className="sr-only">{label}</span></dt><dd className="font-bold">{n(value)}</dd></div>;
  const medal = (rarity: cat.Rarity, inside: ReactNode, label: ReactNode, small?: string) => <div className="flex min-w-0 flex-col items-center text-center"><Medal kind={rarity} className="h-17 w-20 text-xl md:h-24 md:w-29 short:h-10.5 short:w-13 short:text-base">{inside}</Medal><dd className="mt-0.5 text-sm leading-4 font-bold short:text-xs short:leading-3.5">{label}</dd>{small && <dt className="text-xs leading-4 text-on-hud-muted short:hidden">{small}</dt>}</div>;
  return (
    <div className="flex min-h-full flex-col md:justify-between">
      <div className="flex items-start gap-4 pt-1 short:gap-3 short:pt-0">
        <button type="button" onClick={() => go("photo")} aria-label={t("Ganti foto profil", "Change your photo")} className="m-1.5 shrink-0 rounded-md hover:brightness-108 short:m-1"><Portrait who={state} className="size-24 md:size-32 short:size-15" /></button>
        <div className="min-w-0 grow">
          <div className="flex justify-between gap-2 max-md:flex-wrap-reverse">
            <div className="min-w-0"><p className="flex items-center gap-1.5 text-lg md:text-xl short:gap-1 short:text-lg"><b className="wide leading-tight break-all" style={{ fontSize: `${Math.max(0.62, Math.min(1, 8.5 / state.name.length))}em` }} data-testid="player">{state.name}</b><button type="button" onClick={() => go("name")} aria-label={t("Ganti nama", "Change your name")} className="gloss-plain grid size-8 shrink-0 place-items-center rounded-pill text-accent short:size-6"><Pencil aria-hidden className="size-4" strokeWidth={3} /></button></p>
              <p className="text-sm leading-5 text-on-hud-muted">ID: {playerNumber(state)}</p></div>
            <dl className={clsx("flex shrink-0 max-md:-ml-3", fresh > 0 && "mt-7 short:mt-0")}>{counter(FlagIcon, t("Balapan dimenangkan", "Races won"), c.race_won ?? 0)}{counter(NeighborIcon, t("Hati dari tetangga", "Hearts from neighbors"), hearts(state))}{counter(TrophyIcon, t("Gelar", "Titles"), mine.length, fresh ? t(`${fresh} gelar baru!`, `${fresh} new ${fresh > 1 ? "titles" : "title"}!`) : undefined)}</dl>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 short:mt-0.5"><button type="button" onClick={() => go("vip")} aria-label={t(`VIP ${level}, lihat hadiahnya`, `VIP ${level}, see the gifts`)} className="rounded-pill"><VipBadge level={level} /></button><span className="wide flex items-center gap-1 text-base"><svg aria-hidden viewBox="0 0 48 48" className="size-6"><path d="m24 2 6.6 13.6 15 2.1-10.9 10.5 2.6 14.8L24 36 10.7 43l2.6-14.8L2.400 17.7l15-2.1Z" className="fill-coins stroke-cta-edge" strokeWidth="3" strokeLinejoin="round" /></svg><span><span className="short:sr-only">Level </span>{state.level}</span></span></div>
        </div>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b-2 border-hud-line/60 pb-2.5 short:mt-0.5 short:pb-1"><button type="button" onClick={() => go("title")} aria-label={worn ? t(`Gelar ${worn.name[0]}, ganti`, `Title ${worn.name[1]}, change it`) : t("Pilih gelar", "Pick a title")} className="max-w-full rounded-md hover:brightness-108">{worn ? <TitlePlate title={worn} /> : <span className="rounded-md border-2 border-dashed border-hud-line px-3 py-0.5 text-sm font-bold">{t("Pilih gelar", "Pick a title")}</span>}</button><p className="text-sm font-bold text-on-hud-muted">{t(...rankOf(state.level).name)}{fameRank(state.kopdar.fame) > 0 && <span className="short:hidden"> · {t(...ranks[fameRank(state.kopdar.fame)].name)}</span>}</p></div>
      <dl className="grid grid-cols-3 gap-y-3 py-3 short:gap-y-1 short:py-1">
        {medal(kind(state.level, [11, 31, 51, 81]), <span className={clsx(state.level > 99 && "text-[.72em]")}>{state.level}</span>, t("Level", "Level"), `${n(state.xp)} XP`)}
        {medal(place ? kind(20 - place, [10, 14, 17, 19]) : "common", place || "–", t("Liga minggu ini", "League this week"), place ? t(`${n(league.points)} poin`, `${n(league.points)} points`) : t("Belum ada poin", "No points yet"))}
        {medal(kind(chapters, [1, 10, 30, 60]), <StoryIcon />, t("Bab cerita", "Story chapters"), t(`${n(chapters)} tamat`, `${n(chapters)} finished`))}
        {[0, 1, 2].map((i) => best[i] ? <div key={best[i].id} className="contents">{medal(best[i].rarity, <TrophyIcon />, t(...best[i].name))}</div> : <div key={i} className="flex flex-col items-center text-center"><Medal empty kind="common" className="h-17 w-20 md:h-24 md:w-29 short:h-10.5 short:w-13"><Lock aria-hidden className="text-hud-line" /></Medal><dd className="mt-0.5 text-sm leading-4 text-on-hud-muted short:text-xs short:leading-3.5">{t("Gelar berikutnya", "Next title")}</dd></div>)}
      </dl>
      <div className="flex flex-wrap items-center gap-3 border-b-2 border-hud-line/60 pb-3 short:gap-2 short:pb-1.5">
        <ul aria-label={t("Mobil terkuat", "Strongest cars")} className="flex gap-2">{top.map((x) => { const m = cat.carModel(x.model); return <li key={x.id} title={m.name} className="relative"><span className="sr-only">{m.name}, {t("kelas", "class")} </span><span className="grid size-13 place-items-center overflow-hidden rounded-pill border-3 border-coins bg-[radial-gradient(circle_at_50%_35%,#fff,#8ecdf2)] short:size-9.5"><CarSprite small model={x.model} paint={x.paint} rim={x.rim} fit={x.fit} className="w-[118%]! max-w-none" /></span><b className="gloss-red wide absolute -right-1 -bottom-1 grid size-6 place-items-center rounded-pill text-sm leading-none text-on-danger">{cat.gradeOf(carPower(x))}</b></li>; })}</ul>
        <p className="gloss-blue flex min-w-0 grow items-center gap-2 rounded-[8px_24px_8px_24px] border-2 border-hud-line py-1 pr-4 pl-2 leading-5 shadow-pop short:py-0 short:leading-4.5"><CarIcon className="size-9 shrink-0 short:size-7" /><span className="min-w-0"><b className="wide block text-base">{t(...collector.name)}</b><span className="block text-sm text-on-hud-muted">{t(`${state.known.length} dari ${cat.allCars.length} model`, `${state.known.length} of ${cat.allCars.length} models`)}</span></span></p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-2.5 short:pt-1"><div className="flex items-center gap-2.5 text-sm"><span>{t("Paling akrab", "Closest friends")}</span>{close.length ? <ul className="flex gap-1.5">{close.map(({ x, n: h }) => <li key={x.id} title={`${x.name}, ${h}`}><Avatar look={x.look} crop="face" label={t(`${x.name}, ${h} hati`, `${x.name}, ${h} hearts`)} className="size-10 rounded-md border-2 border-surface bg-sky short:size-7" /></li>)}</ul> : <span className="text-on-hud-muted">{t("Belum ada", "Nobody yet")}</span>}</div>
        <dl className="grid grid-cols-[auto_auto] gap-x-2 text-right text-sm leading-5 short:text-xs short:leading-4"><dt className="text-on-hud-muted">{t("Balapan:", "Races:")}</dt><dd className="text-left font-bold">{n(c.race_run ?? 0)}</dd><dt className="text-on-hud-muted">{t("Pekerjaan:", "Jobs:")}</dt><dd className="text-left font-bold">{n(c.job_collected ?? 0)}</dd></dl></div>
    </div>
  );
}

function PhotoTab({ state, trial, pick, done }: { state: State; trial?: string; pick: (x: string) => void; done: () => void }) {
  const { act, pending } = useGame(), { t } = useLang(), toast = useToast(), input = useRef<HTMLInputElement>(null), [busy, setBusy] = useState(false), [bad, setBad] = useState<Text | null>(null), p = state.profile, shown = trial ?? p.photo;
  const upload = async (file?: File) => {
    if (!file) return; setBad(null); setBusy(true); const picture = `face-${uid()}`;
    try {
      const data = await readFace(file); try { pictures.put(picture, data); } catch { throw new Error("room"); }
      if (!(await act("ownPhoto", { picture }, "own-photo"))) { pictures.keep(pictureIds(state)); return; }
      // The picture before this one is not needed any more.
      pictures.keep([...state.prints.map((x) => x.id), picture]); done(); toast({ tone: "reward", title: t("Foto profil diganti", "Your photo was changed"), detail: t("Fotonya hanya disimpan di perangkat ini.", "It is only kept on this device.") });
    } catch (e) {
      const why = (e as Error).message; if (!["kind", "big", "room"].includes(why)) console.warn(e);
      setBad(why === "big" ? ["Gambarnya terlalu besar. Pakai yang di bawah 25 MB.", "The picture is too large. Use one below 25 MB."] : why === "room" ? ["Ruang penyimpanan browser penuh.", "The storage of the browser is full."] : ["File ini bukan gambar PNG atau JPG, atau isinya rusak.", "This file is not a PNG or JPG picture, or it is damaged."]);
    } finally { setBusy(false); }
  };
  const options: { id: string; name: string }[] = [{ id: "me", name: "Avatar" }, ...(p.face ? [{ id: "own", name: t("Fotomu", "Your photo") }] : []), ...arts.map((a) => ({ id: `art:${a.id}`, name: t(...a.name) })), ...state.known.map((m) => ({ id: `car:${m}`, name: cat.carModel(m).name }))], name = options.find((o) => o.id === shown)?.name;
  return (
    <><Head art={<Portrait who={state} photo={shown} className="mx-1 size-22 md:size-26 short:size-16" />} name={name} note={shown === p.photo ? t("Foto ini sedang dipakai.", "You are using this photo.") : t("Semua foto gratis.", "All photos are free.")}>
      <div className="flex flex-wrap gap-2"><Button size="sm" confirm disabled={shown === p.photo} loading={pending === "photo"} onClick={async () => { if (await act("setProfile", { photo: shown }, "photo")) done(); }}>{shown === p.photo ? t("Dipakai", "In use") : t("Pakai foto ini", "Use this photo")}</Button>
        <Button size="sm" variant="secondary" loading={busy} onClick={() => input.current?.click()}><ImageUp aria-hidden className="size-4.5" />{t("Unggah foto", "Upload a photo")}</Button></div>
      <input ref={input} type="file" hidden accept="image/png,image/jpeg,.png,.jpg,.jpeg" aria-label={t("File foto profil", "Photo file")} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} /></Head>
      {bad && <p role="alert" className="mb-2 rounded-md bg-danger-soft px-3 py-2 font-semibold text-danger">{t(...bad)}</p>}
      <fieldset className={grid}><legend className="sr-only">{t("Foto profil", "Photo")}</legend>{options.map((o) => <label key={o.id} className={card}><input type="radio" name="photo" className="sr-only" checked={shown === o.id} onChange={() => pick(o.id)} /><span className="relative block aspect-square w-full max-w-24 overflow-hidden rounded-md"><PhotoPicture who={state} photo={o.id} /></span><span className="text-sm leading-4 font-bold">{o.name}</span>{p.photo === o.id && <span className="mt-auto text-sm"><On /></span>}</label>)}</fieldset>
      <p className="mt-3 text-sm text-on-hud-muted">{t("Foto dari perangkatmu, PNG atau JPG, dipotong jadi persegi. Fotonya tidak dikirim ke mana pun dan ikut di file cadanganmu. Mobil yang pernah kamu punya juga bisa jadi foto.", "A picture from your device, PNG or JPG, is cut to a square. It is not sent anywhere, and it is part of your backup file. Any car you have ever owned can be your photo too.")}</p></>
  );
}

function FrameTab({ state, trial, pick, done }: { state: State; trial?: string; pick: (x: string) => void; done: () => void }) {
  const { act, pending } = useGame(), { t } = useLang(), p = state.profile, f = frames.find((x) => x.id === (trial ?? p.frame))!, on = f.id === p.frame, has = hasFrame(state, f), level = vipLevel(state.vip.spent), money = f.credits ? "credits" : "coins", price = f.credits ?? f.coins ?? 0;
  const lock = (x: Frame) => (hasFrame(state, x) ? null : level < (x.vip ?? 0) ? `VIP ${x.vip}` : state.level < x.level ? `Level ${x.level}` : null), locked = lock(f), short = !has && !locked && state[money] < price;
  return (
    <><Head art={<Portrait who={state} frame={f.id} className="mx-1 size-22 md:size-26 short:size-16" />} name={t(...f.name)} note={on ? t("Bingkai ini sedang dipakai.", "You are using this frame.") : has ? t("Sudah jadi milikmu.", "It is yours.") : locked ? (f.coins || f.credits ? t(`Bisa dibeli mulai ${locked}.`, `You can buy it from ${locked} on.`) : t(`Gratis begitu kamu mencapai ${locked}.`, `Free once you reach ${locked}.`)) : t("Cukup dibeli sekali.", "You only buy it once.")}>
      <div className="flex flex-wrap items-center gap-2"><Button size="sm" confirm disabled={on || !!locked || short} loading={pending === `frame-${f.id}`} onClick={async () => { if (await act("wearFrame", { frame: f.id }, `frame-${f.id}`)) done(); }}>{on ? t("Dipakai", "In use") : locked ? t(`Terbuka di ${locked}`, `Opens at ${locked}`) : short ? (f.credits ? t("Gems kurang", "Too few gems") : t("Koin kurang", "Too few coins")) : has ? t("Pakai", "Use it") : t("Beli dan pakai", "Buy and use")}</Button>{!has && price > 0 && <span className="rounded-pill bg-surface px-2.5"><Price amount={price} currency={money} /></span>}</div></Head>
      <fieldset className={grid}><legend className="sr-only">{t("Bingkai", "Frames")}</legend>{frames.map((x) => { const l = lock(x), mine = hasFrame(state, x); return (
        <label key={x.id} className={card}><input type="radio" name="frame" className="sr-only" checked={f.id === x.id} onChange={() => pick(x.id)} /><Portrait who={state} frame={x.id} className={clsx("m-1.5 size-18 short:size-14", l && "opacity-65")} /><span className="text-sm leading-4 font-bold">{t(...x.name)}</span>
          <span className="mt-auto flex min-h-5 items-center gap-1 text-sm font-semibold text-muted">{x.id === p.frame ? <On /> : mine ? t("Punya", "Owned") : l ? <><Lock aria-hidden className="size-4" />{l}</> : <Price amount={x.credits ?? x.coins ?? 0} currency={x.credits ? "credits" : "coins"} className="text-sm" />}</span></label>); })}</fieldset></>
  );
}

function TitleTab({ state, trial, pick, done }: { state: State; trial?: string; pick: (x: string) => void; done: () => void }) {
  const { act, pending } = useGame(), { lang, t } = useLang(), p = state.profile, id = trial ?? p.title, x = id ? title(id) : null, on = id === p.title, has = !x || hasTitle(state, x), mine = myTitles(state).length;
  // What was new when the page opened keeps its mark while you look at it.
  const [fresh] = useState(() => newTitles(state).map((y) => y.id)); useEffect(() => { if (fresh.length) act("seeTitles", {}, "see-titles"); }, [fresh, act]);
  return (
    <><Head art={<Medal kind={x?.rarity ?? "common"} empty={!x} className="h-17 w-20 short:h-12 short:w-15">{x && (has ? <TrophyIcon /> : <Lock aria-hidden />)}</Medal>} name={x ? t(...x.name) : t("Tanpa gelar", "No title")} note={!x ? t("Hanya namamu yang tampil.", "Only your name is shown.") : t(...x.how)}>
      <Button size="sm" confirm disabled={on || !has} loading={pending === "title"} onClick={async () => { if (await act("setProfile", { title: id }, "title")) done(); }}>{on ? t("Dipakai", "In use") : has ? t("Pakai gelar ini", "Wear this title") : t("Belum didapat", "Not earned yet")}</Button></Head>
      <p className="mb-2 font-bold">{t(`${mine} dari ${titles.length} gelar terkumpul`, `${mine} of ${titles.length} titles collected`)}</p>
      <fieldset className="grid gap-2 lg:grid-cols-2 short:grid-cols-2"><legend className="sr-only">{t("Koleksi gelar", "Titles")}</legend>
        <label className={clsx(card, "flex-row! gap-2.5! text-left!")}><input type="radio" name="title" className="sr-only" checked={!id} onChange={() => pick("")} /><Medal empty kind="common" className="h-12 w-14 shrink-0" /><span className="font-bold">{t("Tanpa gelar", "No title")}</span></label>
        {titles.map((y) => { const have = Math.min(y.target, y.of(state)), ok = have >= y.target; return (
          <label key={y.id} className={clsx(card, "flex-row! gap-2.5! text-left!")}><input type="radio" name="title" className="sr-only" checked={id === y.id} onChange={() => pick(y.id)} />
            <Medal kind={y.rarity} className={clsx("h-12 w-14 shrink-0", !ok && "opacity-45 grayscale")}>{ok ? <TrophyIcon /> : <Lock aria-hidden />}</Medal>
            <span className="min-w-0 grow"><span className="flex flex-wrap items-center gap-x-2"><b className="leading-5">{t(...y.name)}</b>{fresh.includes(y.id) && <span className="gloss-red rounded-pill px-1.5 text-xs leading-4 font-bold text-on-danger">{t("Baru", "New")}</span>}{y.id === p.title && <span className="text-sm"><On /></span>}</span><span className="block text-sm leading-4.5 text-muted">{t(...y.how)}</span>
              {ok ? <RarityBadge rarity={y.rarity} className="mt-0.5" /> : <span className="mt-1 flex items-center gap-2 text-xs font-bold text-muted"><span aria-hidden className="h-2 grow overflow-hidden rounded-pill bg-line"><span className="block h-full rounded-pill bg-success" style={{ width: `${(100 * have) / y.target}%` }} /></span>{formatAmount(have, lang)}/{formatAmount(y.target, lang)}</span>}</span></label>); })}</fieldset></>
  );
}

function NameTab({ state }: { state: State }) {
  const { act, pending } = useGame(), { t } = useLang(), toast = useToast(), [name, setName] = useState(state.name), cost = renameCost(state), clean = name.trim(), ok = /^[\p{L}\p{N}_]{3,20}$/u.test(clean), same = clean === state.name, poor = state.credits < cost;
  return (
    <form onSubmit={async (e) => { e.preventDefault(); if (ok && !same && !poor && (await act("rename", { name: clean, cost }, "rename"))) toast({ tone: "reward", title: t(`Halo, ${clean}!`, `Hello, ${clean}!`), detail: t("Namamu sudah diganti di seluruh garasi.", "Your new name is used all over the garage.") }); }} className="rounded-lg border-2 border-hud-line bg-surface p-4 text-ink">
      <h3 className="wide mb-3 text-lg text-accent">{t("Nama dalam game (IGN)", "In-game name (IGN)")}</h3>
      <div className="mb-3 flex items-center gap-3"><Portrait who={state} className="mx-1 size-16 short:size-14" /><p className="min-w-0"><b className="wide block text-lg break-all">{clean || "…"}</b><span className="text-sm text-muted">ID: {playerNumber(state)}</span></p></div>
      <Field label={t("Nama baru", "New name")} value={name} maxLength={20} autoComplete="off" spellCheck={false} onChange={(e) => setName(e.target.value)} error={clean && !ok ? t("Pakai 3 sampai 20 huruf, angka, atau garis bawah, tanpa spasi", "Use 3 to 20 letters, numbers or underscores, without spaces") : undefined} hint={t("3 sampai 20 huruf atau angka, tanpa spasi", "3 to 20 letters or numbers, without spaces")} />
      <div className="mt-3 flex flex-wrap items-center gap-3"><Button type="submit" confirm disabled={!ok || same || poor} loading={pending === "rename"}>{poor && !same ? t("Gems kurang", "Too few gems") : t("Ganti nama", "Change name")}</Button>{cost ? <Price amount={cost} currency="credits" /> : <b className="text-success">{t("Gratis", "Free")}</b>}</div>
      <p className="mt-2 text-sm text-muted">{t(`Pertama kali gratis. Setelah itu 5 gems, atau selalu gratis mulai VIP ${VIP.rename}.`, `The first time is free. After that it is 5 gems, or always free from VIP ${VIP.rename} on.`)}</p>
    </form>
  );
}

function VipTab({ state, now }: { state: State; now: number }) {
  const { act, pending } = useGame(), { lang, t } = useLang(), n = (x: number) => formatAmount(x, lang), v = vipNow(state.vip), wait = vipGifts(state.vip, dayOf(now)), pay = (g: { coins: number; credits?: number }) => <span className="inline-flex flex-wrap items-center gap-x-2"><Price amount={g.coins} currency="coins" className="text-sm" />{g.credits && <Price amount={g.credits} currency="credits" className="text-sm" />}</span>, percent = (x: number) => `+${Math.round(x * 100)}%`;
  return (
    <>
      <section aria-label={t("VIP-mu", "Your VIP")} className="flex items-center gap-3.5 rounded-lg border-3 border-coins bg-hud p-3 short:p-2"><Medal kind={v.level > 7 ? "legendary" : v.level > 4 ? "epic" : v.level > 2 ? "rare" : v.level ? "uncommon" : "common"} className="h-20 w-24 shrink-0 text-xl short:h-15 short:w-18 short:text-lg">{v.level}</Medal>
        <div className="min-w-0 grow"><h3 className="wide text-xl leading-7">VIP {v.level}</h3><div role="progressbar" aria-label={t("Menuju VIP berikutnya", "On the way to the next VIP")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(v.share * 100)} className="mt-1 h-4 overflow-hidden rounded-pill border-2 border-surface bg-light-off"><div className="h-full bg-linear-to-b from-cta-top to-cta" style={{ width: `${v.share * 100}%` }} /></div>
          <p className="mt-1 text-sm leading-4.5">{v.next ? t(`${n(state.vip.spent)} dari ${n(v.next.at)} poin. ${n(v.left)} lagi ke VIP ${v.next.level}.`, `${n(state.vip.spent)} of ${n(v.next.at)} points. ${n(v.left)} more to VIP ${v.next.level}.`) : t(`VIP tertinggi, dengan ${n(state.vip.spent)} poin.`, `The highest VIP, with ${n(state.vip.spent)} points.`)}</p></div></section>
      <p className="my-2.5 text-sm leading-5 text-on-hud-muted">{t(`Poin datang dari belanja di dalam game: 1 koin jadi 1 poin, 1 gems jadi ${VIP.gem} poin. VIP tidak memakai uang sungguhan dan tidak pernah turun.`, `Points come from spending in the game: 1 coin is 1 point, 1 gem is ${VIP.gem} points. VIP never uses real money and never goes down.`)}</p>
      <section className="flex flex-wrap items-center gap-3 rounded-lg bg-surface p-3 text-ink short:p-2"><GiftIcon className="size-11 shrink-0" /><div className="min-w-0 grow"><h3 className="wide text-base leading-6">{t("Hadiah harian VIP", "Daily VIP gift")}</h3>{v.here ? pay(v.here.daily) : <p className="text-sm text-muted">{t(`Mulai VIP 1, di ${n(vips[0].at)} poin.`, `From VIP 1 on, at ${n(vips[0].at)} points.`)}</p>}</div>
        <Button size="sm" disabled={!wait.daily} loading={pending === "vip-daily"} onClick={() => act("vipGift", {}, "vip-daily")}>{wait.daily ? <><Gift aria-hidden className="size-4.5" />{t("Ambil", "Collect")}</> : v.here ? t("Besok lagi", "Tomorrow") : t("Terkunci", "Locked")}</Button></section>
      <ol className="mt-2.5 space-y-2">{vips.map((x) => { const open = x.level <= v.level, taken = state.vip.taken.includes(x.level), f = frames.find((y) => y.vip === x.level); return (
        <li key={x.level} aria-label={`VIP ${x.level}`} aria-current={x.level === v.level ? "step" : undefined} className={clsx("flex items-center gap-3 rounded-lg border-3 p-2.5 text-ink short:p-2", x.level === v.level ? "border-coins bg-warning-soft" : open ? "border-hud-line bg-surface" : "border-hud-line bg-surface-sunken")}>
          <div className="w-20 shrink-0 text-center"><VipBadge level={x.level} /><span className="mt-1 block text-xs font-bold text-muted">{n(x.at)}</span></div>
          <ul className="min-w-0 grow space-y-0.5 text-sm leading-5"><li>{t("Sekali:", "Once:")} {pay(x.gift)}</li><li>{t("Setiap hari:", "Every day:")} {pay(x.daily)}</li><li>{t(`Bayaran kerja ${percent(x.job)}`, `${percent(x.job)} pay for jobs`)}</li>{x.level === VIP.rename && <li>{t("Ganti nama selalu gratis", "New names are always free")}</li>}</ul>
          {f && <Portrait who={state} frame={f.id} className="mx-1 size-13 max-sm:hidden short:hidden" />}
          {open ? <Button size="sm" disabled={taken} aria-label={taken ? t(`Hadiah VIP ${x.level} sudah diambil`, `The gift of VIP ${x.level} was collected`) : t(`Ambil hadiah VIP ${x.level}`, `Collect the gift of VIP ${x.level}`)} loading={pending === `vip-${x.level}`} onClick={() => act("vipGift", { level: x.level }, `vip-${x.level}`)}>{taken ? <Check aria-hidden className="size-5" strokeWidth={3.5} /> : t("Ambil", "Collect")}</Button> : <Lock aria-hidden className="mr-2 size-5 shrink-0 text-muted" />}
        </li>); })}</ol>
    </>
  );
}

function StatsTab({ state }: { state: State }) {
  const { lang, t } = useLang(), n = (x: number) => formatAmount(x, lang), c = state.counts, k = (e: cat.EventName) => c[e] ?? 0, best = strongest(state)[0], runs = k("race_run"), wins = k("race_won");
  const groups: [string, (p: { className?: string }) => ReactNode, [string, ReactNode][]][] = [
    [t("Balapan", "Races"), FlagIcon, [[t("Ikut balapan", "Races run"), n(runs)], [t("Menang", "Won"), n(wins)], [t("Oper gigi sempurna", "Perfect shifts"), n(k("perfect_shift"))], [t("Bab cerita tamat", "Chapters finished"), n(k("story_chapter"))], [t("Taruhan mobil dimenangkan", "Races for cars won"), n(k("bet_won"))], [t("Juara kontes mobil", "Car shows won"), n(k("show_won"))]]],
    [t("Mobil", "Cars"), CarIcon, [[t("Mobil dimiliki", "Cars owned"), n(state.cars.length)], [t("Model pernah dimiliki", "Models ever owned"), `${state.known.length}/${cat.allCars.length}`], [t("Koleksi lengkap", "Sets completed"), `${state.sets.length}/${carSets.length}`], [t("Nilai koleksi", "Collection worth"), n(state.cars.reduce((a, x) => a + carWorth(x), 0))], [t("Paling bertenaga", "Strongest"), `${cat.carModel(best.model).name}, ${carPower(best)} HP`], [t("Bagian mesin di-upgrade", "Engine parts upgraded"), n(k("engine_upgraded"))], [t("Lelang dimenangkan", "Auctions won"), n(k("auction_won"))]]],
    [t("Garasi", "Garage"), BookIcon, [[t("Pekerjaan selesai", "Jobs finished"), n(k("job_collected"))], [t("Antaran selesai", "Deliveries finished"), n(k("delivery_done"))], [t("Jalan-jalan", "Long trips"), n(k("tour_done"))], [t("Mobil dicuci", "Cars washed"), n(k("car_washed"))], [t("Medali emas ganti ban", "Gold tire changes"), n(k("tires_gold"))], [t("Tetangga dibantu", "Neighbors helped"), n(k("neighbor_helped"))], [t("Hari bonus diambil", "Bonus days taken"), n(state.daily.days)]]],
    [t("Kopdar", "Car meets"), CoffeeIcon, [[t("Kopdar dan Sunmori diikuti", "Meets joined"), n(k("meet_joined"))], [t("Koneksi", "Connections"), `${Object.keys(state.kopdar.friends).length}/${members.length}`], [t("Ketenaran", "Fame"), n(state.kopdar.fame)], [t("Dikenal sebagai", "Known as"), t(...ranks[fameRank(state.kopdar.fame)].name)]]],
  ];
  return <div className="space-y-3">{groups.map(([name, Icon, rows]) => <section key={name} className="rounded-lg bg-surface p-3 text-ink"><h3 className="wide mb-1.5 flex items-center gap-2 text-lg text-accent"><Icon className="size-7" />{name}</h3><dl className="grid grid-cols-2 gap-1.5">{rows.map(([label, value]) => <div key={label} className="rounded-md bg-surface-sunken px-2.5 py-1"><dt className="text-xs leading-4 text-muted">{label}</dt><dd className="leading-5 font-bold">{value}</dd></div>)}</dl></section>)}</div>;
}
