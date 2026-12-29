"use client";
import clsx from "clsx";
import { Check, Lock, MapPin, Star, Trophy } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite, RimPicture } from "@/components/ui/car-sprite";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { BodyIcon, FuelIcon, GlassIcon, LampIcon, SpringIcon } from "@/components/ui/game-icons";
import { newSeed } from "@/game/api";
import * as cat from "@/game/catalog";
import { carPower, type Outcome, type OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame } from "@/game/store";
import { inElectric, AGAIN, chapters, darma, insteadOf, journeyOf, journeys, LAST, modes, PART, storyAt, storyNow, type Chapter, type Line, type Prize, type PlaceId, type StoryRace, type StorySpot } from "@/game/story";
import { ItemPicture } from "./art";
import { useKind } from "./race-kind";
import { useEnergy } from "./energy";

const krom = chapters[PART - 1].champ, slotIcon = { body: BodyIcon, lights: LampIcon, glass: GlassIcon, suspension: SpringIcon, tires: null };

/** The little world of a town, photographed by scripts/towns. The tall one is for the cards, the wide one for the page. */
const Town = ({ place, wide, className }: { place: PlaceId; wide?: boolean; className?: string }) => <span aria-hidden className={clsx("absolute inset-0 bg-cover", className)} style={{ backgroundImage: `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}story/${place}-${wide ? "wide" : "card"}.webp)` }} />;

/** One small picture and a word for everything in a prize. */
function PrizeList({ prize: p, car, dim }: { prize: Prize; /** Whoever wears the rims and parts. */ car?: OwnedCar; dim?: boolean }) {
  const { state } = useGame(), { t } = useLang(), instead = insteadOf(p, state, car), part = p.part ? cat.part(p.part) : null, Icon = part && slotIcon[part.slot], model = car?.model ?? cat.STARTER_CAR, cloth = p.cloth ? cat.cloth(p.cloth) : null;
  const thing = p.car ? { name: cat.carModel(p.car).name, picture: <CarSprite model={p.car} paint={cat.carModel(p.car).paint} className="w-16! shrink-0" /> } : cloth ? { name: t(...cloth.name), picture: <Avatar look={{ ...state.avatar, [cloth.slot]: cloth.id }} crop={cloth.slot} className="h-9" /> }
    : p.rim ? { name: t(`Pelek ${cat.rim(p.rim).name[0]}`, `${cat.rim(p.rim).name[1]} rims`), picture: <RimPicture rim={p.rim} model={model} className="size-9" /> }
    : part ? { name: t(...part.name), picture: Icon ? <Icon className="size-9" /> : <RimPicture rim={cat.STANDARD_RIM} tires={part.id} model={model} className="size-9" /> } : null;
  return (
    <span className={clsx("flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm", dim && "opacity-60")}>
      {thing && <span className={clsx("inline-flex items-center gap-1 font-bold whitespace-nowrap", instead > 0 && "line-through opacity-60")}>{thing.picture}{thing.name}</span>}
      {p.item && <span className="inline-flex items-center gap-1 font-bold"><span className="w-12 overflow-hidden rounded-sm"><ItemPicture item={p.item} /></span>{t(...cat.item(p.item).name)}</span>}
      {p.fuel && <span className="inline-flex items-center gap-1 font-bold"><FuelIcon className="size-5" />+{p.fuel}<span className="sr-only"> {t("bensin", "fuel")}</span></span>}
      {p.credits && <Price amount={p.credits} currency="credits" />}<Price amount={p.coins + instead} currency="coins" />
    </span>
  );
}

function Talk({ lines, champ }: { lines: Line[]; champ: Chapter["champ"] }) {
  const { t } = useLang();
  return <ul className="space-y-2">{lines.map(({ by, say }) => { const who = by === "darma" ? darma : by === "krom" ? krom : champ, right = by !== "darma"; return (
    <li key={say[1]} className={clsx("flex items-end gap-2", right && "flex-row-reverse")}><Avatar look={who.look} crop="face" className="size-13 shrink-0 rounded-pill border-2 border-surface bg-sky shadow-pop" />
      <p className={clsx("rounded-md border-2 px-3 py-2 text-sm", right ? "rounded-br-none border-cta bg-warning-soft" : "rounded-bl-none border-line bg-accent-soft")}><b className="block">{who.name}</b>{t(...say)}</p></li>); })}</ul>;
}

/** What a story race just paid, on the result window. */
export function StoryGains({ race, got }: { race: StoryRace; got: NonNullable<Outcome["story"]> }) {
  const { t } = useLang(), p = got.prize, c = chapters[race.chapter], over = got.chapter && race.chapter === LAST, home = got.chapter && (race.chapter + 1) % PART === 0, model = p.car ? cat.carModel(p.car) : null;
  return (
    <div className="mt-3 space-y-3">
      {model && <CarStage tall model={model.id} paint={model.paint} label={model.name} className="rounded-md" carClass="max-w-72" />}
      <div className="rounded-md bg-success-soft p-3"><p className="mb-1 font-bold">{got.again ? t("Hadiah tanding ulang", "Reward for a rematch") : t("Hadiahmu", "Your reward")}</p>
        {/* What was already yours is told in words, so the list shows what the race really gave. */}
        <PrizeList prize={got.instead ? { ...p, cloth: undefined, rim: undefined, part: undefined, coins: p.coins + got.instead } : p} />
        {got.instead && <p className="mt-1 text-sm">{t(`Barangnya sudah kamu punya, jadi diganti ${got.instead} koin.`, `You had that one already, so you get ${got.instead} coins for it.`)}</p>}
        {(p.rim || p.part) && !got.instead && <p className="mt-1 text-sm">{t("Milik mobil yang baru menang. Pasang lewat tombol mobilnya di garasi.", "It belongs to the car that just won. Fit it from the car's own menu in the garage.")}</p>}
        {p.cloth && !got.instead && <p className="mt-1 text-sm">{t("Sudah masuk lemari. Pakai lewat Avatar.", "It is in your wardrobe. Put it on under Avatar.")}</p>}
        {got.stored && <p className="mt-1 text-sm">{t("Garasi penuh, jadi sebagian ada di gudang.", "The garage is full, so some of it is in storage.")}</p>}</div>
      {got.chapter && <><p className="wide text-center text-lg">{over ? t(`Cerita ${modes.find((m) => m.id === race.mode)!.name[0]} tamat!`, `The ${modes.find((m) => m.id === race.mode)!.name[1]} story is complete!`) : t(`Bab ${race.chapter + 1} tamat!`, `Chapter ${race.chapter + 1} complete!`)}</p>{home && <p className="rounded-md bg-warning-soft p-3 text-center font-semibold">{t(...journeys[journeyOf(race.chapter)].note)}</p>}<Talk lines={c.end} champ={c.champ} /></>}
    </div>
  );
}

const Stars = ({ n }: { n: number }) => <span aria-hidden className="flex justify-center">{modes.map((m, i) => <Star key={m.id} className={clsx("size-4 sm:size-5", i < n ? "fill-coins text-coins-ink" : "text-line-input")} strokeWidth={2.5} />)}</span>;

/** Always in reach under the story: who comes next and what you drive. */
export function StoryNext({ own, spot, stuck, why, onRace }: { own?: OwnedCar; spot: StorySpot | null; stuck: boolean; /** What keeps the car at home. */ why: string | null; onRace: (r: StoryRace) => void }) {
  const { state, pending } = useGame(), { t } = useLang(), { next } = storyNow(state, spot), ev = !!useKind()?.ev; if (!next) return null;
  return <><p className="min-w-0 grow basis-0 leading-5"><b className="block">{t(`Berikutnya: ${next.rival.name}`, `Up next: ${next.rival.name}`)}</b><span className="text-sm text-muted">{own ? t(`Kamu pakai ${cat.carModel(own.model).name}, tenaga ${carPower(own)} HP`, `You drive the ${cat.carModel(own.model).name}, ${carPower(own)} HP`) : t("Semua mobil sedang keluar", "Every car is out")}</span></p>
    <Button className="shrink-0" disabled={stuck} loading={pending === cat.raceId(next.id, ev)} onClick={() => onRace(next)}>{why ?? t("Mulai balapan", "Start the race")}</Button></>;
}

/** S37. The three difficulties, the two journeys of ten chapters and the races of the one that is open. */
export function StoryPage({ own, spot, onSpot, stuck, onRace, children }: { own?: OwnedCar; spot: StorySpot | null; onSpot: (s: StorySpot) => void; stuck: boolean; onRace: (id: string) => void; /** Your car and your fuel. */ children: ReactNode }) {
  const { state, act, pending } = useGame(), { t } = useLang(), energy = useEnergy(), begun = state.story.seed > 0;
  if (!begun) return (
    <div className="mx-auto max-w-150 space-y-3">
      <div className="relative h-44 overflow-hidden rounded-lg border-3 border-line sm:h-60"><Town place="circuit" wide className="bg-center" /><p className="wide absolute inset-x-0 bottom-2 mx-auto w-fit rounded-md bg-hud px-4 py-1 text-2xl text-on-hud">{t("Piala Khatulistiwa", "The Equator Cup")}</p></div>
      <Talk lines={chapters[0].open} champ={chapters[0].champ} />
      <p>{t("Dua perjalanan, dua puluh kota, dua puluh juara: merebut Piala Khatulistiwa, lalu menyusuri Jalur Nusantara. Jumlah balapan di setiap bab diacak khusus untukmu, dan setiap kemenangan memberi hadiah yang berbeda.", "Two journeys, twenty towns, twenty champions: win back the Equator Cup, then follow the Archipelago Trail. How many races each chapter has is drawn just for you, and every win pays something different.")}</p>
      <div className="text-center"><Button loading={pending === "story"} onClick={() => act("beginStory", { seed: newSeed() || 1 }, "story")}>{t("Mulai cerita", "Begin the story")}</Button></div>
    </div>
  );
  const { id, road, done, now, chapter: open, low, next } = storyNow(state, spot), { mode } = road, ev = !!useKind()?.ev, chapterRaces = (i: number) => (ev ? road.chapters[i].map(inElectric) : road.chapters[i]), c = chapters[open], races = chapterRaces(open), won = races.filter((r) => r.index < done).length, part = journeyOf(open), first = part * PART;
  const strip = useRef<HTMLOListElement>(null);
  // On a phone the cards are a strip. The one that is open slides into view.
  useEffect(() => { const s = strip.current, card = s?.children[open % PART] as HTMLElement | undefined; if (s && card) s.scrollTo({ left: card.offsetLeft - (s.clientWidth - card.clientWidth) / 2, behavior: "smooth" }); }, [open, id]);
  const shut = open > now, cleared = won === races.length, power = own ? carPower(own) : 0;
  const lines: Line[] = cleared ? c.end : next?.champion ? [{ by: "champ", say: c.dare }] : c.open;
  return (
    <div>
      <div role="group" aria-label={t("Tingkat kesulitan", "Difficulty")} className="mb-3 grid grid-cols-3 gap-2 short:mb-1.5">{modes.map((m, i) => { const at = storyAt(state, m.id), locked = state.level < m.level, best = cat.carModel(m.cars.at(-1)!); return (
        <button key={m.id} type="button" aria-pressed={m.id === id} onClick={() => onSpot({ mode: m.id })} className={clsx("relative flex flex-col items-center rounded-md border-3 p-1.5 text-center sm:grid sm:grid-cols-[auto_1fr] sm:gap-x-2 sm:px-3 sm:text-left short:py-0.5", m.id === id ? "border-cta bg-warning-soft" : "border-line bg-surface hover:border-accent")}>
          <CarSprite model={best.id} paint={best.paint} className={clsx("w-18! sm:row-span-3 sm:w-28! short:w-20!", locked && "opacity-50 grayscale")} />
          <span className="wide flex items-center gap-1 text-base leading-5 sm:self-end sm:text-lg short:text-base short:leading-5">{t(...m.name)}{at.finished && <Check aria-label={t("Tamat", "Complete")} className="size-5 text-success" strokeWidth={4} />}</span>
          <span className="sm:justify-self-start"><Stars n={i + 1} /></span>
          <span className="text-sm leading-4 text-muted sm:self-start">{locked ? <span className="inline-flex items-center gap-1"><Lock aria-hidden className="size-4" />Level {m.level}</span> : t(`${at.done} dari ${at.road.races.length} balapan`, `${at.done} of ${at.road.races.length} races`)}</span>
        </button>); })}</div>
      <div role="group" aria-label={t("Perjalanan", "Journeys")} className="mb-1 grid grid-cols-2 gap-2">{journeys.map((j, i) => { const from = i * PART, full = road.chapters[from + PART - 1].every((r) => r.index < done), locked = !low && now < from; return (
        <button key={j.place} type="button" aria-pressed={i === part} onClick={() => onSpot({ mode: id, chapter: journeyOf(now) === i ? now : from })} className={clsx("relative h-14 overflow-hidden rounded-md border-3 text-left short:h-10", i === part ? "border-cta" : "border-line hover:border-accent")}>
          <Town place={j.place} wide className={clsx("bg-[center_45%]", i !== part && "opacity-70")} />
          <span className="absolute inset-y-0 left-0 flex max-w-full flex-col justify-center bg-hud/85 pr-3 pl-2 text-on-hud sm:pr-4 sm:pl-3"><span className="wide text-sm leading-4 sm:text-lg sm:leading-5 short:text-sm short:leading-4">{t(...j.name)}</span>
            <span className="flex items-center gap-1 text-xs leading-4 sm:text-sm short:text-xs short:leading-4">{full ? <Check aria-label={t("Tamat", "Complete")} className="size-4 text-coins" strokeWidth={4} /> : locked && <Lock aria-label={t("Terkunci", "Locked")} className="size-3.5" />}{t(`Bab ${from + 1} sampai ${from + PART}`, `Chapters ${from + 1} to ${from + PART}`)}</span></span>
        </button>); })}</div>
      <ol ref={strip} aria-label={t("Bab", "Chapters")} className="chapter-strip mb-2">{chapters.slice(first, first + PART).map((x, n) => { const i = first + n, locked = low || i > now, full = road.chapters[i].every((r) => r.index < done); return (
        <li key={x.place}><button type="button" aria-pressed={i === open} aria-label={`${t(`Bab ${i + 1}`, `Chapter ${i + 1}`)}, ${t(...x.town)}, ${full ? t("tamat", "complete") : locked ? t("terkunci", "locked") : t("sedang jalan", "in progress")}`} onClick={() => onSpot({ mode: id, chapter: i })} data-locked={locked || undefined} className="chapter-card">
          <span className="chapter-picture"><Town place={x.place} className="bg-center" /></span>
          <CarSprite model={chapterRaces(i).at(-1)!.rival.car} paint={x.champ.paint} rim={x.champ.rim} fit={x.champ.fit} className="chapter-car" />
          <span aria-hidden className="wide lettering absolute top-1 left-2 text-2xl leading-7 text-on-hud">{i + 1}</span>
          <span className="chapter-name">{t(...x.town)}</span>
          {(full || locked) && <span aria-hidden className={clsx("absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-pill border-2 border-surface text-on-hud", full ? "bg-success" : "bg-hud")}>{full ? <Check className="size-4" strokeWidth={4} /> : <Lock className="size-3" strokeWidth={3} />}</span>}
        </button></li>); })}</ol>
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-accent-soft px-3 py-2 text-sm"><Trophy aria-hidden className="size-5 shrink-0 text-coins-ink" /><b>{t("Hadiah utama", "Grand prize")}</b><PrizeList prize={road.chapters[first + PART - 1].at(-1)!.prize} /></div>
      <div className="items-start gap-4 max-lg:space-y-3 lg:grid lg:grid-cols-2">
        <section aria-labelledby="chapter" className="space-y-3">
          <div className="relative h-36 overflow-hidden rounded-lg border-3 border-line sm:h-52"><Town place={c.place} wide className="bg-[center_30%]" />
            <div className="absolute top-2 left-2 rounded-md bg-hud/85 px-3 py-1 text-on-hud"><p className="flex items-center gap-1 text-sm"><MapPin aria-hidden className="size-4" />{t(`Bab ${open + 1}`, `Chapter ${open + 1}`)}, {t(...c.town)}</p><h3 id="chapter" className="wide text-lg leading-6">{t(...c.title)}</h3></div>
            <CarSprite model={races.at(-1)!.rival.car} paint={c.champ.paint} rim={c.champ.rim} fit={c.champ.fit} className="absolute! right-1 -bottom-4 w-32! drop-shadow-lg sm:right-4 sm:-bottom-5 sm:w-44!" /></div>
          {low ? <p className="rounded-md bg-warning-soft p-3 font-semibold text-warning">{t(`Cerita ${mode.name[0]} terbuka di level ${mode.level}. Lihat-lihat dulu boleh.`, `The ${mode.name[1]} story opens at level ${mode.level}. You can look around already.`)}</p>
            : shut ? <p className="rounded-md bg-surface-sunken p-3 text-muted">{t(`Tamatkan bab ${now + 1} dulu untuk membuka jalan ke sini.`, `Finish chapter ${now + 1} first to open the road here.`)}</p> : <Talk lines={lines} champ={c.champ} />}
        </section>
        <section aria-label={t("Balapan di bab ini", "Races in this chapter")}>
          <p role="status" className="flex items-center justify-between gap-2 font-semibold"><span>{t(`${races.length} balapan di bab ini`, `${races.length} races in this chapter`)}</span><span className="text-sm text-muted">{t(`${won} menang`, `${won} won`)}</span></p>
          <ol>{races.map((r) => { const beaten = r.index < done, ready = !low && r.index <= done, them = cat.rivalPower(r.rival); return (
            <li key={r.id} className={clsx("flex items-center gap-2 border-b border-line py-2 last:border-0 sm:gap-3", r.champion && "mt-1 rounded-md border-0 bg-warning-soft px-2")}>
              <span className="relative w-19 shrink-0"><CarSprite model={r.rival.car} paint={r.rival.paint} rim={r.rival.rim} fit={r.rival.fit} view="side" className={clsx(!ready && "opacity-50")} />{r.champion && <Avatar look={c.champ.look} crop="face" className="absolute -top-1 -left-1 size-9 rounded-pill border-2 border-surface bg-sky" />}</span>
              <div className="min-w-0 grow leading-5"><p className="font-semibold">{r.at + 1}. {r.rival.name}{r.champion && <span className="ml-1 inline-block rounded-pill bg-cta px-2 text-xs text-on-cta">{t("Juara", "Champion")}</span>}</p>
                <p className="text-sm text-muted">{cat.carModel(r.rival.car).name}, {t(`tenaga ${them} HP`, `${them} HP`)}</p>
                {beaten ? <p className="flex items-center gap-1 text-sm font-semibold text-success"><Check aria-hidden className="size-4" strokeWidth={3} />{t("Hadiah sudah diambil", "Reward taken")}</p> : <PrizeList prize={r.prize} car={own} />}
                {ready && !beaten && them > power * 1.3 && <p className="text-sm text-warning">{t("Jauh lebih kuat dari mobilmu", "Much stronger than your car")}</p>}</div>
              {ready ? <Button size="sm" variant={beaten ? "secondary" : "primary"} disabled={stuck} loading={pending === r.id} aria-label={beaten ? t(`Ulang lawan ${r.rival.name}`, `Rematch ${r.rival.name}`) : t(`Tantang ${r.rival.name}`, `Race ${r.rival.name}`)} onClick={() => { onSpot({ mode: id, chapter: open }); onRace(r.id); }}>{beaten ? t("Ulang", "Rematch") : t("Tantang", "Race")}</Button> : <Lock aria-label={t("Terkunci", "Locked")} className="mx-3 size-5 shrink-0 text-muted" />}
            </li>); })}</ol>
        </section>
      </div>
      <div className="mt-3">{children}</div>
      <p className="text-sm text-muted">{t(`Satu balapan memakai ${cat.FUEL.perRace} ${energy(own).word}. Hadiah penuh hanya untuk kemenangan pertama, tanding ulang memberi ${AGAIN.coins} koin. Pelek dan part menjadi milik mobil yang menang. Semua tokoh cerita ini rekaan.`, `A race uses ${cat.FUEL.perRace} ${energy(own).word}. Full rewards are for the first win, a rematch pays ${AGAIN.coins} coins. Rims and parts go to the car that won. Everybody in this story is made up.`)}</p>
    </div>
  );
}
