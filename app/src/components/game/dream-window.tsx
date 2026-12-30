"use client";
import clsx from "clsx";
import { Brain, Check, Eye, Hand, Lightbulb, Lock, RotateCw, Star } from "lucide-react";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite, RimPicture, type CarView } from "@/components/ui/car-sprite";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { BodyIcon, GlassIcon, LampIcon, PaintIcon, SpringIcon, TireIcon, WheelIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { canDream, choices, doneOn, DREAM, dream, dreamKeys, dreamPaints, dreamPay, dreams, dreamsOf, dressed, framed, keyNames, nextDream, wrongIn, type Dream, type DreamKey, type Dress, type Work } from "@/game/dream";
import * as cat from "@/game/catalog";
import { dayOf, type Outcome } from "@/game/engine";
import { neighbor, neighbors } from "@/game/hood";
import { useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";

const icons: Record<DreamKey, ComponentType<{ className?: string }>> = { paint: PaintIcon, rim: WheelIcon, tires: TireIcon, suspension: SpringIcon, body: BodyIcon, lights: LampIcon, glass: GlassIcon };
const Stars = ({ n, className = "size-4" }: { n: number; className?: string }) => <span aria-hidden className="inline-flex">{[1, 2, 3].map((i) => <Star key={i} className={clsx(className, i <= n ? "fill-coins text-cta-edge" : "text-line-input")} />)}</span>;
type Shown = NonNullable<Outcome["dream"]> & { reward?: Outcome["reward"] };

/** S87. The wall with the dream cars of all neighbors. 24 cars are a lot to unpack, so a silhouette goes without the sheets of the wheels, and rows outside the window wait. */
export function DreamWindow({ who, onClose }: { /** The neighbor you came from. */ who?: string; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), now = useNow(1000), work = state.dream.open, wall = state.dream.wall, left = DREAM.perDay - doneOn(state, dayOf(now));
  const [pick, setPick] = useState(() => ((work && dream(work.id)) || (who && nextDream(state, who)) || neighbors.map((n) => nextDream(state, n.id)).find(Boolean) || dreams[0]).id), [memory, setMemory] = useState(false), [desk, setDesk] = useState(!!work), [shown, setShown] = useState<Shown | null>(null), card = useRef<HTMLElement>(null);
  if (shown) return <Reveal shown={shown} onWall={() => { setShown(null); setDesk(false); const next = nextDream(state, dream(shown.id).who); if (next) setPick(next.id); }} onClose={onClose} />;
  if (desk && work) return <Desk work={work} onClose={onClose} onLeave={() => setDesk(false)} onShown={setShown} />;
  const d = dream(pick), host = neighbor(d.who), done = wall[d.id], open = canDream(state, d), pay = dreamPay(state.level, 3, memory, !!done), begin = async () => { if (work ? work.id === d.id : await act("openDream", { id: d.id, memory }, `open-${d.id}`)) setDesk(true); };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t("Garasi impian", "Dream garage")}
      footer={<><p className="mr-auto text-sm">{t(`Hari ini masih ${left} mobil`, `${left} more ${left === 1 ? "car" : "cars"} today`)}</p>
        {work && work.id !== d.id ? <Button onClick={() => { setPick(work.id); setDesk(true); }}>{t(`Lanjutkan ${dream(work.id).name[0]}`, `Back to ${dream(work.id).name[1]}`)}</Button> : <Button disabled={!work && (!open || !left)} loading={pending === `open-${d.id}`} onClick={begin}>{work ? t("Lanjutkan", "Continue") : !open ? t("Belum terbuka", "Not open yet") : !left ? t("Datang lagi besok", "Come back tomorrow") : done ? t("Buat lagi", "Make it again") : t("Terima mobilnya", "Take the car")}</Button>}</>}>
      <div className="gap-4 max-md:flex max-md:flex-col md:grid md:items-start md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] short:grid! short:grid-cols-2 short:items-start short:gap-3">
        <fieldset className="min-w-0 max-md:order-2"><legend className="mb-2 text-sm">{t(`Tetangga menitipkan mobil dan gambar impiannya. ${framed(state)} dari ${dreams.length} sudah jadi.`, `The neighbors leave a car and a picture of their dream. ${framed(state)} of ${dreams.length} are done.`)}</legend>
          <ul className="-my-1.5 -mr-1.5">{neighbors.map((n) => { const low = state.level < Math.max(n.level, DREAM.level); return (
            <li key={n.id} className="flex items-center gap-2 py-1.5 pr-1.5 [contain-intrinsic-size:auto_8rem] [content-visibility:auto]"><span className="flex w-13 shrink-0 flex-col items-center"><Avatar look={n.look} crop="face" className={clsx("size-11 rounded-pill bg-sky", low && "opacity-50 grayscale")} /><span className="text-xs leading-4 font-bold whitespace-nowrap">{n.name}</span></span>
              <div className="grid min-w-0 grow grid-cols-4 gap-1.5">{dreamsOf(n.id).map((x) => { const w = wall[x.id], can = canDream(state, x), busy = work?.id === x.id; return (
                <label key={x.id} data-dream={x.id} data-stars={w?.stars ?? 0} className={clsx("relative flex min-w-0 cursor-pointer flex-col items-center rounded-sm border-3 bg-surface p-0.5 shadow-card select-none has-checked:border-accent has-checked:outline-3 has-checked:outline-coins has-focus-visible:outline-3 has-focus-visible:outline-accent", w ? "border-coins" : "border-line")}>
                  <input type="radio" name="dream" className="sr-only top-2 left-2" checked={d.id === x.id} onChange={() => { setPick(x.id); card.current?.scrollIntoView({ block: "nearest" }); }} aria-label={`${t(...x.name)}, ${n.name}${w ? t(`, ${w.stars} bintang`, `, ${w.stars} stars`) : busy ? t(", sedang dikerjakan", ", in your garage") : can ? "" : t(", belum terbuka", ", not open yet")}`} />
                  <span className={clsx("relative block w-full overflow-hidden rounded-[4px]", w ? "bg-linear-to-b from-sky to-accent-soft" : "bg-surface-sunken")}><CarSprite small {...dressed(x.model, w ? x.goal : { ...x.goal, rim: "standard", tires: "standard" })} className={clsx("-my-[4%]", !w && "opacity-20 brightness-0")} />{!w && <span aria-hidden className="wide absolute inset-0 grid place-items-center text-xl text-accent">{busy ? <WheelIcon className="size-7" /> : can ? "?" : <Lock className="size-4 text-muted" strokeWidth={3} />}</span>}</span>
                  <span className="flex h-4.5 items-center">{w ? <Stars n={w.stars} className="size-3.5" /> : <span className="text-xs text-muted">{x.step + 1}</span>}</span></label>); })}</div></li>); })}</ul></fieldset>
        <section ref={card} aria-label={t(...d.name)} className="scroll-mt-4 rounded-md border-2 border-line bg-surface p-3 shadow-card max-md:order-1 md:sticky md:top-0 short:p-2">
          <div className="flex items-center gap-3"><Avatar look={host.look} crop="face" className="size-14 shrink-0 rounded-pill bg-sky short:size-11" /><div className="min-w-0"><h3 className="wide text-lg leading-6">{t(...d.name)}</h3><p className="text-sm text-muted">{host.name}, {cat.carModel(d.model).name}</p></div></div>
          <p className="mt-2 rounded-md bg-accent-soft px-3 py-2 font-semibold short:py-1">{t(`“${d.story[0]}”`, `“${d.story[1]}”`)}</p>
          {done && <p className="mt-2 flex items-center gap-2 text-sm"><Stars n={done.stars} className="size-5" />{t(`Sudah ${done.n} kali dibuat. Kalau dibuat lagi, bayarannya setengah.`, `Made ${done.n} ${done.n === 1 ? "time" : "times"}. Making it again pays half.`)}</p>}
          {!open ? <p className="mt-2 text-sm font-semibold">{state.level < Math.max(host.level, DREAM.level) ? t(`${host.name} datang mulai level ${Math.max(host.level, DREAM.level)}.`, `${host.name} comes from level ${Math.max(host.level, DREAM.level)} on.`) : t("Selesaikan dulu impian sebelumnya.", "Finish the dream before this one first.")}</p> : work?.id === d.id ? <p className="mt-2 text-sm font-semibold">{t("Mobilnya sedang ada di garasimu.", "The car is in your garage right now.")}</p> : <>
            <fieldset className="mt-3 grid grid-cols-2 gap-2"><legend className="mb-1.5 font-bold">{t("Cara main", "How to play")}</legend>{([[false, Eye, t("Lihat gambar", "With the picture"), t("Gambarnya terbuka terus", "It stays open")], [true, Brain, t("Dari ingatan", "From memory"), t(`Terbuka ${DREAM.first / 1000} detik, bayaran +${DREAM.memory * 100}%`, `Open for ${DREAM.first / 1000} seconds, pays ${DREAM.memory * 100}% more`)]] as const).map(([v, Icon, name, note]) => (
              <label key={name} className="relative flex cursor-pointer flex-col items-center rounded-md border-2 border-line p-2 text-center select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-accent short:p-1"><input type="radio" name="how" className="sr-only top-4 left-4" checked={memory === v} onChange={() => setMemory(v)} /><Icon aria-hidden className="size-6 text-accent short:size-5" /><b className="text-sm">{name}</b><span className="text-xs leading-3.5 text-muted">{note}</span></label>))}</fieldset>
            <p className="mt-2.5 flex flex-wrap items-center gap-x-2 text-sm">{t("Bayaran 3 bintang:", "Pay for 3 stars:")} <Price amount={pay.coins} currency="coins" /></p></>}
          {!done && <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm">{t(`Semua impian ${host.name}:`, `All dreams of ${host.name}:`)} <Price amount={DREAM.full.coins} currency="coins" className="text-sm" /><Price amount={DREAM.full.credits} currency="credits" className="text-sm" /></p>}
        </section>
      </div>
    </GameWindow>
  );
}

/** S88. The car in your garage beside the picture. Every press changes one part, and nothing costs anything. */
function Desk({ work, onClose, onLeave, onShown }: { work: Work; onClose: () => void; onLeave: () => void; onShown: (s: Shown) => void }) {
  const { act, pending } = useGame(), { t } = useLang(), now = useNow(500), d = dream(work.id), host = neighbor(d.who), [part, setPart] = useState<DreamKey>("paint"), [view, setView] = useState<CarView>("show"), [say, setSay] = useState<"many" | "same" | null>(null), [since] = useState(() => Date.now());
  const seen = !work.memory || now < work.until, more = DREAM.peeks - work.peeks, wrong = wrongIn(d, work.dress), flagged = work.hints.filter((k) => wrong.includes(k)), turn = () => setView(view === "show" ? "rear" : view === "rear" ? "side" : "show"), name = cat.carModel(d.model).name;
  // This button takes the place of "take the car", so the second half of a double tap does nothing.
  const show = async () => { if (Date.now() - since < 700) return; const out = await act("showDream", { id: d.id }, "show-dream"); if (!out?.dream) return; if (out.dream.stars) onShown({ ...out.dream, reward: out.reward }); else setSay("many"); };
  const hint = async () => { const out = await act("hintDream", { id: d.id }, `hint-${work.asked}`); if (!out) return; if (out.hint) { setPart(out.hint); setSay(null); } else setSay("same"); };
  const side = (v: CarView) => (v === "show" ? t("dari depan", "from the front") : v === "rear" ? t("dari belakang", "from behind") : t("dari samping", "from the side"));
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t(...d.name)}
      footer={<><Button variant="ghost" size="sm" className="mr-auto px-2!" loading={pending === "leave-dream"} onClick={async () => { if (await act("leaveDream", {}, "leave-dream")) onLeave(); }}>{t("Kembalikan", "Give it back")}</Button>
        <Button variant="secondary" loading={pending?.startsWith("hint-")} onClick={hint}><Lightbulb aria-hidden className="size-5 max-sm:hidden" />{t("Petunjuk", "Hint")}</Button><Button loading={pending === "show-dream"} onClick={show}>{t("Tunjukkan", "Show it")}</Button></>}>
      <div className="gap-4 max-md:space-y-3 md:grid md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] short:grid short:grid-cols-2 short:gap-3 short:space-y-0">
        <div className="min-w-0 max-md:sticky max-md:-top-4 max-md:z-10 max-md:-mx-4 max-md:-mt-4 max-md:border-b-2 max-md:border-line max-md:bg-surface max-md:px-4 max-md:pt-3 max-md:pb-2">
          <div className="relative grid grid-cols-2 gap-2.5">
            {/* The picture hangs on a strip of tape. */}
            <figure className="relative min-w-0 rounded-sm border-2 border-line bg-surface p-1.5 pb-1 shadow-card -rotate-1"><span aria-hidden className="absolute -top-2 left-1/2 z-10 h-4 w-14 -translate-x-1/2 rotate-2 bg-coins/70" />
              <div data-testid="wish" data-open={seen} className="relative overflow-hidden bg-linear-to-b from-sky to-accent-soft">{seen ? <CarSprite {...dressed(d.model, d.goal)} view={view} label={t(`Gambar impian, ${name} ${side(view)}`, `The dream, ${name} ${side(view)}`)} className="mx-auto max-w-70" />
                : <div className="mx-auto grid aspect-[640/560] w-full max-w-70 place-items-center text-center"><div className="flex flex-col items-center gap-1.5 px-1"><Brain aria-hidden className="size-9 text-accent" /><p className="text-sm leading-4 font-bold">{t("Masih ingat gambarnya?", "Do you remember it?")}</p>{more > 0 ? <Button size="sm" variant="secondary" onClick={() => act("peekDream", { id: d.id }, `peek-${work.peeks}`)}><Eye aria-hidden className="size-4" />{t(`Intip (${more})`, `Peek (${more})`)}</Button> : <p className="text-xs">{t("Intipannya sudah habis", "No more peeks")}</p>}</div></div>}
                {work.memory && seen && <span role="timer" className="absolute top-1 right-1 rounded-pill bg-hud px-2 text-sm font-bold text-on-hud">{Math.max(1, Math.ceil((work.until - now) / 1000))}</span>}</div>
              <figcaption className="pt-1 text-center text-xs font-bold md:text-sm">{t(`Impian ${host.name}`, `${host.name}'s dream`)}</figcaption></figure>
            <figure className="min-w-0 rounded-sm border-2 border-line bg-surface p-1.5 pb-1 shadow-card"><CarStage {...dressed(d.model, work.dress)} view={view} label={t(`Mobil titipan, ${name} ${side(view)}`, `The car, ${name} ${side(view)}`)} carClass="max-w-70" /><figcaption className="pt-1 text-center text-xs font-bold md:text-sm">{t("Mobil di garasimu", "The car in your garage")}</figcaption></figure>
            {/* The place is on the span: a pressed button moves by itself, and would jump away from the finger. */}
            <span className="absolute top-1/2 left-1/2 -translate-1/2"><Button size="sm" variant="secondary" aria-label={t("Putar kedua mobil", "Turn both cars")} className="size-11 rounded-pill px-0!" onClick={turn}><RotateCw aria-hidden className="size-5" /></Button></span>
          </div>
        </div>
        <div className="min-w-0">
          <div className="mb-2 flex items-start gap-2"><Avatar look={host.look} crop="face" className="size-10 shrink-0 rounded-pill bg-sky" /><p role="status" className="grow rounded-md bg-accent-soft px-2.5 py-1.5 text-sm leading-4.5 font-semibold">{say === "many" ? t("Hmm, bedanya masih banyak. Coba lihat lagi, ya.", "Hmm, there is still a lot that differs. Have another look.") : say === "same" ? t("Menurutku semuanya sudah sama!", "It all looks the same to me!") : flagged.length ? t(`Coba lihat lagi: ${flagged.map((k) => keyNames[k][0].toLowerCase()).join(", ")}.`, `Look again at: ${flagged.map((k) => keyNames[k][1].toLowerCase()).join(", ")}.`) : t(`“${d.story[0]}”`, `“${d.story[1]}”`)}{work.asked > 0 && <span className="block text-xs font-normal text-muted">{t("Petunjuk dipakai, paling banyak 2 bintang", "With a hint you get 2 stars at most")}</span>}</p></div>
          <div role="group" aria-label={t("Bagian mobil", "Parts of the car")} className="grid grid-cols-7 gap-1">{dreamKeys.map((k) => { const Icon = icons[k]; return <button key={k} type="button" aria-pressed={part === k} aria-label={flagged.includes(k) ? t(`${keyNames[k][0]}, belum sama`, `${keyNames[k][1]}, not the same yet`) : t(...keyNames[k])} onClick={() => setPart(k)} className={clsx("relative flex min-w-0 flex-col items-center rounded-md border-2 pt-1 pb-0.5 text-xs font-bold", part === k ? "border-accent bg-accent text-on-accent" : "border-line bg-surface hover:border-accent")}><Icon className="size-7" /><span className="max-w-full truncate">{t(...keyNames[k])}</span>{flagged.includes(k) && <span aria-hidden className="absolute -top-1.5 -right-1 grid size-5 place-items-center rounded-pill border-2 border-surface bg-danger text-xs text-on-danger">!</span>}</button>; })}</div>
          <fieldset className={clsx("mt-2.5 grid gap-1.5", part === "paint" ? "grid-cols-8" : "grid-cols-4")}><legend className="sr-only">{t(`Pilih ${keyNames[part][0].toLowerCase()}`, `Pick ${keyNames[part][1].toLowerCase()}`)}</legend>{choices(part).map((c) => { const on = work.dress[part] === c.id; return (
            <label key={c.id} title={t(...c.name)} className={clsx("relative flex min-w-0 cursor-pointer flex-col items-center rounded-md border-2 text-center select-none has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-accent", on ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent", part === "paint" ? "p-0.5" : "px-0.5 py-1")}>
              <input type="radio" name="option" className="sr-only top-3 left-3" aria-label={t(...c.name)} checked={on} onChange={() => { setSay(null); act("dressDream", { id: d.id, key: part, to: c.id }, `dress-${part}-${c.id}`); }} />
              {part === "paint" ? <span className="grid aspect-square w-full place-items-center rounded-sm shadow-[inset_0_3px_0_rgb(255_255_255/0.35),inset_0_0_0_1px_rgb(0_0_0/0.2)]" style={{ background: dreamPaints.find((p) => p.id === c.id)!.hex }}>{on && <Check aria-hidden className="size-5 rounded-pill bg-surface p-0.5 text-accent" strokeWidth={4} />}</span>
                : <>{part === "rim" || part === "tires" ? <RimPicture model={d.model} rim={part === "rim" ? c.id : work.dress.rim} tires={part === "tires" ? c.id : work.dress.tires} className="size-11" /> : <PartView d={d} dress={work.dress} part={part} id={c.id} />}<span className="mt-0.5 text-xs leading-3.5 font-bold">{t(...c.name)}</span></>}</label>); })}</fieldset>
        </div>
      </div>
    </GameWindow>
  );
}
/** One choice on this car, seen from close by. */
function PartView({ d, dress, part, id }: { d: Dream; dress: Dress; part: DreamKey; id: string }) {
  return <span className="block w-full max-w-24 overflow-hidden rounded-sm"><CarSprite small {...dressed(d.model, { ...dress, [part]: id })} view={part === "suspension" ? "side" : "show"} className={part === "lights" ? "origin-[88%_72%] scale-160" : part === "glass" ? "origin-[55%_30%] scale-140" : part === "suspension" ? "-mb-[8%]" : "-mt-[8%] -mb-[10%]"} /></span>;
}

/** S89. The cloth comes off, and the neighbor sees the car for the first time. */
function Reveal({ shown, onWall, onClose }: { shown: Shown; onWall: () => void; onClose: () => void }) {
  const { t } = useLang(), d = dream(shown.id), host = neighbor(d.who), [off, setOff] = useState(false), car = dressed(d.model, shown.dress), line = shown.stars === 3 ? t("Persis seperti di mimpiku! Aku sampai mau menangis.", "Exactly like in my dream! I could cry.") : shown.stars === 2 ? t("Wah, hampir sama persis. Aku suka sekali!", "Wow, almost exactly the same. I love it!") : t("Ada yang beda sedikit, tapi tetap keren. Terima kasih!", "A few things differ, but it still looks great. Thank you!");
  useEffect(() => { const x = setTimeout(() => setOff(true), 1100); return () => clearTimeout(x); }, []);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={off ? t("Impiannya terwujud!", "A dream come true!") : t("Siap-siap...", "Ready...")} /* Only after the cloth, so that a double tap on "show it" does not close this. */ footer={off && <><Button variant="secondary" onClick={onWall}>{t("Ke dinding impian", "To the dream wall")}</Button><Button onClick={onClose}>{t("Selesai", "Done")}</Button></>}>
      <div className="items-center gap-4 md:grid md:grid-cols-2 short:grid short:grid-cols-2">
        <div data-testid="reveal" data-off={off} className="stage relative overflow-hidden rounded-md">
          {off && <span aria-hidden className="anim-burst absolute top-1/2 left-1/2 size-[70%] -translate-1/2 rounded-pill bg-coins/40 blur-xl motion-reduce:hidden" />}
          <div className="relative mx-auto max-w-62 md:max-w-90 short:max-w-70"><CarSprite {...car} label={cat.carModel(d.model).name} />
            <svg aria-hidden viewBox="0 0 640 560" className={clsx("absolute inset-0 size-full overflow-visible", off && "anim-cloth")}><path d="M8 470C-4 330 20 250 74 170 110 80 170 34 320 32c160-2 220 40 254 122 50 80 70 190 58 316-26 32-52 6-82 26-34 24-62-8-96 10-34 20-64-8-98 8-36 18-66-8-102 6-34 14-62-10-94 0-50 14-124-10-152-50Z" fill="var(--color-accent)" /><path d="M74 170c120-30 380-30 500-16M20 330c160-34 440-34 612-10M210 46c-50 120-70 300-60 470M330 32c-20 140-24 330-14 480M452 48c40 130 56 300 46 450" fill="none" stroke="#fff" strokeOpacity={0.26} strokeWidth={8} strokeLinecap="round" /><path d="M8 470c28 40 102 64 152 50 32-10 60 14 94 0 36-14 66 12 102-6 34-16 64 12 98-8 34-18 62 14 96-10 30-20 56 6 82-26l4-46c-30 26-54 2-84 22-34 22-62-10-96 10-34 18-64-10-98 6-36 18-66-8-102 6-34 14-62-10-94 0-50 14-124-4-156-44Z" fill="#000" opacity={0.16} /></svg></div>
          <Avatar look={host.look} className={clsx("absolute bottom-[2%] left-[1%] h-[46%]", off && "anim-hop motion-reduce:animate-none")} />
        </div>
        <div role="status" className={clsx("mt-3 text-center md:mt-0 short:mt-0", !off && "invisible")}>
          <p className="flex justify-center"><Stars n={shown.stars} className="size-10 short:size-8" /><span className="sr-only">{t(`${shown.stars} dari 3 bintang`, `${shown.stars} of 3 stars`)}</span></p>
          <p className="mt-2 rounded-md bg-accent-soft px-3 py-2 font-semibold">{`“${line}”`}</p>
          <p data-testid="dream-pay" className="mt-3 flex flex-wrap items-center justify-center gap-x-4 text-lg font-bold"><Price amount={shown.reward?.coins ?? 0} currency="coins" className="text-lg" />{shown.reward?.credits && <Price amount={shown.reward.credits} currency="credits" className="text-lg" />}<span className="text-base">+{shown.reward?.xp} XP</span></p>
          {shown.memory && <p className="mt-1 text-sm font-semibold text-success">{t(`Dari ingatan, jadi +${DREAM.memory * 100}%`, `From memory, so ${DREAM.memory * 100}% more`)}</p>}
          {shown.full && <p className="mt-2 rounded-md border-2 border-success bg-success-soft px-3 py-1.5 font-bold text-success">{t(`Semua impian ${host.name} terwujud! Hadiahnya sudah termasuk.`, `All dreams of ${host.name} came true! The gift is included.`)}</p>}
          {shown.wrong.length > 0 && <ul className="mt-2 space-y-0.5 text-sm">{shown.wrong.map((k) => { const nameOf = (id: string) => choices(k).find((c) => c.id === id)!.name; return <li key={k}><Hand aria-hidden className="mr-1 inline size-4 text-muted" />{t(`${keyNames[k][0]}: di gambar ${nameOf(d.goal[k])[0]}, di mobil ${nameOf(shown.dress[k])[0]}`, `${keyNames[k][1]}: ${nameOf(d.goal[k])[1]} in the picture, ${nameOf(shown.dress[k])[1]} on the car`)}</li>; })}</ul>}
        </div>
      </div>
    </GameWindow>
  );
}
