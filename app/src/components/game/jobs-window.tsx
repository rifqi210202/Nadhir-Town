"use client";
import clsx from "clsx";
import { Check, Clock, Lock, ShieldCheck, Star, TrendingUp, Users, Zap } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { AirIcon, BrakeIcon, BucketIcon, CamperIcon, EngineIcon, HammerIcon, OilIcon, PaintIcon, PlugIcon, SeatIcon, ShineIcon, TireIcon, WrenchIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { ShopTools } from "./shop-corner";
import { useToast } from "@/components/ui/toast";
import { BAY_FASTER, bayTime, refitPrice, specialOf, specials, suits } from "@/game/bays";
import * as cat from "@/game/catalog";
import { crewBusy, runStatus, workersBusy } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { levelNames, mastery, masteryGain, MASTERY_MAX, PRIZES } from "@/game/mastery";
import { crew, gainOf, jobWith, STARS, starsFor, worker, type Perk, type Worker } from "@/game/people";
import { useGame, useNow } from "@/game/store";
import { seasonPay } from "@/game/climate";
import { ItemPicture } from "./art";
import { SeasonBonus } from "./climate-window";
import { jobNames } from "./till-window";

const perkIcon = { speed: Zap, pay: TrendingUp, xp: Star, care: ShieldCheck } satisfies Record<Perk, unknown>;
export function perkText(w: Worker, jobs: number, t: (a: string, b: string) => string) {
  const n = Math.round(gainOf(w, jobs) * 100);
  return w.perk === "speed" ? t(`${n}% lebih cepat`, `${n}% faster`) : w.perk === "pay" ? t(`Bayaran +${n}%`, `Pay +${n}%`) : w.perk === "xp" ? `XP +${n}%` : `${t("Tidak pernah hangus", "Never spoils")}${n ? t(`, bayaran +${n}%`, `, pay +${n}%`) : ""}`;
}
export function Stars({ jobs }: { jobs: number }) {
  const { t } = useLang(), n = starsFor(jobs);
  return <span role="img" aria-label={t(`${n} dari 3 bintang`, `${n} of 3 stars`)} className="inline-flex">{STARS.map((x, i) => <Star key={x} aria-hidden className={clsx("size-4", i < n ? "fill-coins text-cta-edge" : "text-line-input")} />)}</span>;
}

const jobIcons: Record<string, typeof WrenchIcon> = { rinse: BucketIcon, oil: OilIcon, tires: TireIcon, brakes: BrakeIcon, polish: ShineIcon, aircon: AirIcon, tune: PlugIcon, seats: SeatIcon, panel: HammerIcon, respray: PaintIcon, camper: CamperIcon, overhaul: EngineIcon };
const JobIcon = ({ job, className }: { job: string; className: string }) => { const Icon = jobIcons[job] ?? WrenchIcon; return <Icon className={className} />; };
/** How long you will be away: that is what you pick a job by. */
const lengths = { all: () => true, short: (j: cat.Job) => j.ms < 3_600_000, medium: (j: cat.Job) => j.ms >= 3_600_000 && j.ms < 8 * 3_600_000, long: (j: cat.Job) => j.ms >= 8 * 3_600_000 };
type Length = keyof typeof lengths;

/** One bar for every level of mastery, filled as far as you got. */
function Levels({ level, className }: { level: number; className?: string }) {
  const { t } = useLang();
  return <span role="img" aria-label={t(`Keahlian tingkat ${level} dari ${MASTERY_MAX}`, `Mastery level ${level} of ${MASTERY_MAX}`)} className={clsx("inline-flex shrink-0 gap-0.5", className)}>{PRIZES.map((_, i) => <span key={i} className={clsx("h-2.5 w-2.5 rounded-sm border sm:w-3", i < level ? "border-cta-edge bg-coins" : "border-line-input bg-surface-sunken")} />)}</span>;
}

/** S06. Pick a job and who does it, or look at the one that is running. */
export function JobsWindow({ bay, onClose }: { bay: string; onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow();
  const run = state.runs.find((r) => r.bay === bay), change = (open: boolean) => { if (!open) onClose(); };
  if (run && runStatus(run, now) === "working") {
    const left = (run.endsAt - now) / 1000, rush = cat.rushJob(run.endsAt - now), who = run.crew ? worker(run.crew) : null;
    return (
      <GameWindow open onOpenChange={change} size="sm" title={t(...cat.job(run.job).name)}
        footer={<Button variant="secondary" loading={pending === "rush"} disabled={state.credits < rush} onClick={async () => { if (await act("finishNow", { run: run.id }, "rush")) onClose(); }}>{t("Selesaikan sekarang", "Finish now")} <Price amount={rush} currency="credits" /></Button>}>
        {who && <p className="mb-3 flex items-center gap-3 rounded-md bg-accent-soft p-2"><Avatar look={who.look} crop="face" className="size-12 shrink-0 rounded-pill bg-sky" /><span><b>{who.name}</b><span className="block text-sm">{t("yang mengerjakan", "is on it")}</span></span></p>}
        <p className="text-muted">{t("Sisa waktu", "Time left")}</p>
        <p className="wide text-xl">{formatTime(left, lang)}</p>
        <p className="mt-3 flex items-center gap-2">{t("Bayaran", "Pay")} <Price amount={run.coins} currency="coins" /> <span className="text-sm text-muted">+{run.xp} XP</span></p>
        <p className="mt-2 text-sm text-muted">{who?.perk === "care" ? t(`${who.name} menyimpan bayarannya, jadi tidak akan hangus.`, `${who.name} keeps the pay for you, so it never spoils.`) : t(`Ambil dalam ${formatTime((run.expiresAt - run.endsAt) / 1000, lang)} setelah selesai. Lewat dari itu, bayarannya hangus.`, `Collect within ${formatTime((run.expiresAt - run.endsAt) / 1000, lang)} after it finishes. After that the pay is lost.`)}</p>
        <p className="mt-2 flex items-start gap-1.5 text-sm"><Zap aria-hidden className="mt-0.5 size-4 shrink-0 fill-coins text-cta-edge" /><span>{t(`Bonus cepat: ambil dalam ${formatTime(cat.quickFor(cat.job(run.job).ms) / 1000, lang)} setelah selesai untuk tambahan ${cat.quickPay(run.coins)} koin.`, `Quick bonus: collect within ${formatTime(cat.quickFor(cat.job(run.job).ms) / 1000, lang)} after it finishes for ${cat.quickPay(run.coins)} extra coins.`)}</span></p>
      </GameWindow>
    );
  }
  const hired = crew.filter((w) => w.id in state.crew).length;
  return (
    <GameWindow open onOpenChange={change} title={t("Pilih pekerjaan", "Pick a job")} tools={<ShopTools id="garage" />} tabs={[
      { value: "jobs", label: t("Pekerjaan", "Jobs"), content: <JobList bay={bay} blocked={!!run} onClose={onClose} /> },
      { value: "crew", label: t(`Karyawan (${hired} dari ${crew.length})`, `Employees (${hired} of ${crew.length})`), content: <CrewList /> },
      { value: "skill", label: t("Keahlian", "Mastery"), content: <SkillList /> },
      { value: "bay", label: t("Lapak", "Bay"), content: <BayList bay={bay} blocked={!!run} /> },
    ]} />
  );
}

function JobList({ bay, blocked, onClose }: { bay: string; blocked: boolean; onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(), kind = state.items.find((i) => i.id === bay)?.item ?? "bay", busy = workersBusy(state, now), cap = cat.workersAt(state.level), hired = crew.filter((w) => w.id in state.crew);
  // Starts with somebody who is free, so the usual tap on Start just works.
  const [pick, setPick] = useState<string>(() => hired.findLast((w) => !crewBusy(state, w.id, now))?.id ?? "");
  const [length, setLength] = useState<Length>("all"), lengthNames: Record<Length, [string, string]> = { all: [t("Semua", "All"), t("Semua", "All")], short: [t("< 1 jam", "< 1 h"), t("Di bawah 1 jam", "Under 1 hour")], medium: [t("1–6 jam", "1–6 h"), t("1 sampai 6 jam", "1 to 6 hours")], long: [t("8–24 jam", "8–24 h"), t("8 sampai 24 jam", "8 to 24 hours")] };
  const who = hired.find((w) => w.id === pick), full = who ? crewBusy(state, who.id, now) : busy >= cap;
  return (
    <>
      {specialOf(kind) && <p data-bay={kind} className="mb-3 flex items-center gap-2 rounded-md bg-success-soft p-2.5 text-sm font-semibold text-success"><Zap aria-hidden className="size-5 shrink-0" />{t(`${cat.item(kind).name[0]}: pekerjaan bertanda petir selesai ${BAY_FASTER * 100}% lebih cepat.`, `${cat.item(kind).name[1]}: jobs with a lightning bolt take ${BAY_FASTER * 100}% less time.`)}</p>}
      {hired.length > 0 ? (
        <fieldset className="mb-2"><legend className="mb-1.5 font-semibold short:sr-only">{t("Siapa yang mengerjakan?", "Who does it?")}</legend>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {[null, ...hired].map((w) => { const off = w ? crewBusy(state, w.id, now) : busy >= cap; return (
              <label key={w?.id ?? ""} className={clsx("relative flex w-28 shrink-0 cursor-pointer flex-col items-center rounded-md border-2 border-line p-2 text-center select-none short:grid short:w-auto short:grid-cols-[auto_auto] short:gap-x-2 short:px-2.5 short:py-1 short:text-left hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:-outline-offset-4 has-focus-visible:outline-accent", off && "opacity-60")}>
                <input type="radio" name="who" className="sr-only" checked={pick === (w?.id ?? "")} onChange={() => setPick(w?.id ?? "")} />
                {w ? <Avatar look={w.look} crop="face" className="size-12 rounded-pill bg-sky short:row-span-2 short:size-9" /> : <WrenchIcon className="size-12 short:row-span-2 short:size-9" />}
                <span className="mt-1 text-sm leading-4 font-bold short:mt-0.5">{w ? w.name : t("Pekerja biasa", "Regular worker")}</span>
                <span className="mt-0.5 text-xs leading-4">{off ? t("Sedang sibuk", "Busy") : w ? perkText(w, state.crew[w.id], t) : t(`${cap - busy} dari ${cap} bebas`, `${cap - busy} of ${cap} free`)}</span>
              </label>); })}
          </div></fieldset>
      ) : <p className="mb-2 flex items-center gap-2 text-sm text-muted"><Users aria-hidden className="size-4" />{t(`${busy} dari ${cap} pekerja sibuk`, `${busy} of ${cap} workers busy`)}</p>}
      {full && <p role="status" className="mb-2 rounded-md bg-warning-soft p-3 text-sm text-warning">{who ? t(`${who.name} masih sibuk. Pilih orang lain dulu.`, `${who.name} is still busy. Pick somebody else.`) : t("Semua pekerja sibuk. Tunggu satu selesai, ajak karyawan, atau naik level.", "All workers are busy. Wait for one to finish, hire somebody, or level up.")}</p>}
      <fieldset className="mt-3 flex flex-wrap gap-2 upright:gap-1.5 short:mt-1"><legend className="sr-only">{t("Lama pekerjaan", "Length of the job")}</legend>{(Object.keys(lengths) as Length[]).map((id) => (
        <label key={id} className="flex h-10 cursor-pointer items-center rounded-pill border-2 border-line-input bg-surface px-3 upright:px-2 short:h-9 text-sm font-bold text-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"><input type="radio" name="job-length" aria-label={lengthNames[id][1]} className="sr-only" checked={length === id} onChange={() => setLength(id)} />{lengthNames[id][0]}</label>))}</fieldset>
      <ul className="short:grid short:grid-cols-2 short:gap-x-6">
        {cat.jobs.filter(lengths[length]).sort((a, b) => +suits(kind, b.id) - +suits(kind, a.id)).map((j) => {
          const mine = suits(kind, j.id), locked = state.level < j.level, short = state.coins < j.cost, name = t(...j.name), m = mastery(state.skill, j.id), x = jobWith(j, who, who && state.crew[who.id], m.level), ms = bayTime(x.ms, kind, j.id), better = "font-bold text-success";
          return (
            <li key={j.id} data-suits={mine || undefined} className="flex items-center gap-3 border-b border-line py-3 last:border-0 short:py-2">
              <JobIcon job={j.id} className={clsx("size-10 shrink-0", locked && "opacity-40 grayscale")} />
              <div className="min-w-0 grow">
                <p className="font-semibold">{name}</p>
                <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted"><span className={clsx("inline-flex items-center gap-1", ms < j.ms && better)}>{mine ? <Zap role="img" aria-label={t("Cocok dengan lapak ini", "Made for this bay")} className="size-4 fill-coins text-cta-edge" /> : <Clock aria-hidden className="size-4" />}{formatTime(ms / 1000, lang)}</span><span>{t("Modal", "Costs")} {formatAmount(j.cost, lang)}</span><span className={clsx(x.xp > j.xp && better)}>+{x.xp} XP</span><SeasonBonus now={now} kind="job" id={j.id} /></p>
                {!locked && <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-muted"><Levels level={m.level} /><span className="whitespace-nowrap">{m.goal ? `${formatAmount(m.done, lang)}/${formatAmount(m.goal, lang)}` : t(...levelNames[m.level])}</span></p>}
              </div>
              <div className="flex shrink-0 items-center gap-x-3 gap-y-1 max-md:flex-col max-md:items-end short:flex-col short:items-end"><Price amount={seasonPay(now, "job", j.id, x.coins)} currency="coins" />
              {locked ? <p className="inline-flex w-24 shrink-0 items-center justify-end whitespace-nowrap gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {j.level}</p>
                : <Button size="sm" className="w-24" disabled={short || full || blocked} loading={pending === j.id} aria-label={short ? t(`${name}, koin kurang`, `${name}, not enough coins`) : t(`Mulai ${name}`, `Start ${name}`)} onClick={async () => { if (await act("startJob", { id: uid(), job: j.id, bay, ...(who && { crew: who.id }) }, j.id)) onClose(); }}>{t("Mulai", "Start")}</Button>}</div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** S121. What this bay is, and what it could be: it changes where it stands, so no free floor is needed. */
function BayList({ bay, blocked }: { bay: string; blocked: boolean }) {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast(), kind = state.items.find((i) => i.id === bay)?.item ?? "bay", now = cat.item(kind), [sure, setSure] = useState<{ id: string; at: number } | null>(null);
  // A special bay was paid for, so changing it again asks first. The second half of a double tap does not count as a yes.
  const change = async (id: string) => { if (specialOf(kind) && sure?.id !== id) return setSure({ id, at: Date.now() }); if (sure && Date.now() - sure.at < 700) return; setSure(null); if (await act("refitBay", { bay, to: id }, `refit-${id}`)) toast({ tone: "reward", title: t(`Lapakmu sekarang ${cat.item(id).name[0]}`, `Your bay is now a ${cat.item(id).name[1].toLowerCase()}`), detail: t(`Pekerjaan yang cocok selesai ${BAY_FASTER * 100}% lebih cepat.`, `The jobs it is made for take ${BAY_FASTER * 100}% less time.`) }); };
  return (
    <>
      <p className="mb-3 text-sm">{t(`Ubah lapak ini supaya pekerjaan yang cocok selesai ${BAY_FASTER * 100}% lebih cepat. Bayarannya sama, tempatnya tetap, dan pekerjaan lain masih bisa dikerjakan. Harganya sudah dipotong setengah harga ${now.name[0].toLowerCase()} yang lama.`, `Change this bay and the jobs it is made for take ${BAY_FASTER * 100}% less time. The pay is the same, it stays where it is, and all other jobs still work. Half the price of the old ${now.name[1].toLowerCase()} is already taken off.`)}</p>
      {blocked && <p role="status" className="mb-3 rounded-md bg-warning-soft p-3 text-sm text-warning">{t("Ambil dulu bayaran di lapak ini.", "Collect the pay in this bay first.")}</p>}
      <ul className="grid grid-cols-2 gap-2 sm:gap-3">{specials.map(({ id }) => {
        const m = cat.item(id), here = id === kind, locked = state.level < m.level, price = refitPrice(kind, id), short = state.coins < price;
        return (
          <li key={id} data-refit={id} data-here={here || undefined} className={clsx("flex flex-col overflow-hidden rounded-md border-2 shadow-card", here ? "border-success bg-success-soft" : "border-line")}>
            <div className={clsx(locked && "opacity-60")}><ItemPicture item={id} /></div>
            <div className="flex grow flex-col gap-2 p-2 sm:p-3">
              <p className="font-bold">{t(...m.name)}</p><p className="grow text-sm">{sure?.id === id ? <b role="status">{t(`${now.name[0]} akan hilang. Tetap ubah?`, `Your ${now.name[1].toLowerCase()} will be gone. Change it anyway?`)}</b> : t(jobNames(id, 0), jobNames(id, 1))}</p>
              {here ? <p className="flex h-11 items-center gap-1.5 font-bold text-success"><Check aria-hidden className="size-5" />{t("Lapakmu sekarang", "This is your bay")}</p>
                : locked ? <p className="flex h-11 items-center gap-1.5 font-semibold text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${m.level}`, `Opens at level ${m.level}`)}</p>
                : <Button variant="secondary" className="max-sm:px-1! max-sm:text-sm" disabled={short || blocked} loading={pending === `refit-${id}`} aria-label={short ? t(`${m.name[0]}, koin kurang`, `${m.name[1]}, not enough coins`) : t(`Ubah jadi ${m.name[0]}`, `Change to ${m.name[1]}`)} onClick={() => change(id)}>{sure?.id === id ? t("Ya, ubah", "Yes, change") : t("Ubah", "Change")} <Price amount={price} currency="coins" /></Button>}
            </div>
          </li>
        );
      })}</ul>
    </>
  );
}

/** How good you are at each job, what that is worth, and what the next level brings. */
function SkillList() {
  const { state } = useGame(), { lang, t } = useLang(), top = masteryGain(MASTERY_MAX), share = (n: number) => `+${Math.round(n * 100)}%`;
  return (
    <>
      <p className="mb-3 text-sm">{t(`Makin sering sebuah pekerjaan diselesaikan, makin ahli kamu. Setiap tingkat memberi bonus koin satu kali, lalu bayaran dan XP pekerjaan itu naik seterusnya, sampai ${share(top.coins)} dan ${share(top.xp)}. Yang hangus tidak dihitung.`, `The more often you finish a job, the better you get at it. Every level pays a bonus once, and from then on that job pays more coins and XP, up to ${share(top.coins)} and ${share(top.xp)}. Spoiled jobs do not count.`)}</p>
      <ul className="grid gap-3 md:grid-cols-2">{cat.jobs.map((j) => {
        const { done, level, goal } = mastery(state.skill, j.id), now = masteryGain(level), locked = state.level < j.level, prize = PRIZES[level], name = t(...j.name);
        return (
          <li key={j.id} data-skill={j.id} className={clsx("flex items-center gap-3 rounded-md border-2 p-3 shadow-card", level ? "border-accent bg-accent-soft" : "border-line")}>
            <JobIcon job={j.id} className={clsx("size-12 shrink-0", locked && "opacity-40 grayscale")} />
            <div className="min-w-0 grow">
              <p className="flex flex-wrap items-center justify-between gap-x-2 leading-5 font-bold">{name}<Levels level={level} /></p>
              <p className="mt-0.5 text-sm font-semibold">{t(...levelNames[level])}{level > 0 && <span className="text-success"> · {t("bayaran", "pay")} {share(now.coins)}, XP {share(now.xp)}</span>}</p>
              {locked ? <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {j.level}</p> : goal ? <>
                <div role="progressbar" aria-label={name} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={done} className="mt-1.5 h-3 overflow-hidden rounded-pill border border-line-input bg-surface-sunken"><div className="h-full rounded-pill bg-tile-valid" style={{ width: `${(done / goal) * 100}%` }} /></div>
                <p className="mt-1 flex flex-wrap items-center justify-between gap-x-2 text-sm text-muted"><span>{t(`${formatAmount(done, lang)} dari ${formatAmount(goal, lang)} kali`, `${formatAmount(done, lang)} of ${formatAmount(goal, lang)} times`)}</span><span className="inline-flex items-center gap-1.5"><span className="sr-only">{t("Bonus berikutnya", "Next bonus")}</span><Price amount={prize.coins} currency="coins" className="text-sm" />{"credits" in prize && <Price amount={prize.credits} currency="credits" className="text-sm" />}</span></p>
              </> : <p className="mt-1 text-sm text-muted">{t(`${formatAmount(done, lang)} kali, sudah tingkat tertinggi`, `${formatAmount(done, lang)} times, the highest level`)}</p>}
            </div>
          </li>); })}</ul>
    </>
  );
}

/** Everybody you can hire, and how good the ones you have are getting. */
function CrewList() {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast();
  const hire = async (w: Worker) => { if (await act("hire", { worker: w.id }, w.id)) toast({ tone: "reward", title: t(`${w.name} bergabung`, `${w.name} joins you`), detail: t(...w.hello) }); };
  return (
    <>
      <p className="mb-3 text-sm">{t("Karyawan dibayar sekali dan bekerja di luar jatah pekerja biasa. Makin sering bekerja, makin banyak bintangnya. Mereka juga bisa ikut balapan sebagai kru, lewat jendela Balapan. Mereka tokoh buatan, bukan pemain lain.", "You pay an employee once, and they come on top of your regular workers. The more they work, the more stars they get. They can come along to races too, from the Races window. They are made-up characters, not other players.")}</p>
      <ul className="grid gap-3 md:grid-cols-2">{crew.map((w) => {
        const mine = w.id in state.crew, jobs = state.crew[w.id] ?? 0, next = STARS.find((n) => jobs < n), locked = state.level < w.level, Icon = perkIcon[w.perk];
        return (
          <li key={w.id} className={clsx("flex items-center gap-3 rounded-md border-2 p-3 shadow-card", mine ? "border-accent bg-accent-soft" : "border-line")}>
            <Avatar look={w.look} crop="face" className={clsx("size-18 shrink-0 rounded-pill bg-sky", locked && !mine && "opacity-50 grayscale")} />
            <div className="min-w-0 grow">
              <p className="flex flex-wrap items-center gap-x-2 leading-5 font-bold">{w.name}{mine && <Stars jobs={jobs} />}</p>
              <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold"><Icon aria-hidden className="size-4 shrink-0 text-accent" strokeWidth={2.5} />{perkText(w, jobs, t)}</p>
              <p className="text-sm text-muted">{mine ? next ? t(`${jobs} dari ${next} pekerjaan ke bintang berikutnya`, `${jobs} of ${next} jobs to the next star`) : t(`${formatAmount(jobs, lang)} pekerjaan, sudah paling mahir`, `${formatAmount(jobs, lang)} jobs, at their best`) : t(...w.hello)}</p>
              {!mine && <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><Price amount={w.price} currency="coins" />
                {locked ? <p className="inline-flex h-9 items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {w.level}</p>
                  : <Button size="sm" disabled={state.coins < w.price} loading={pending === w.id} aria-label={state.coins < w.price ? t(`${w.name}, koin kurang`, `${w.name}, not enough coins`) : t(`Ajak ${w.name}`, `Hire ${w.name}`)} onClick={() => hire(w)}>{state.coins < w.price ? t("Koin kurang", "Too pricey") : t("Ajak", "Hire")}</Button>}</div>}
            </div>
          </li>); })}</ul>
    </>
  );
}
