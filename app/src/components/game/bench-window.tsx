"use client";
import clsx from "clsx";
import { Check, Lightbulb, Lock, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Bench3D, EnginePicture, PartPicture, type BenchHandle } from "@/components/ui/bench-3d";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatDays } from "@/components/ui/format";
import { EngineIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { assemble, BENCH, benchNow, benchPay, benchRank, benchRanks, cheers, engineOf, engines, firmAt, fits, HINT, judgeBuild, ownerOf, partOf, parts, practice, strays, timedAt, TIMING, turnAt, WRENCH, type BenchResult, type Build } from "@/game/bench";
import { TUTORIAL_DONE } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { gas, hush, LISTEN, listen } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { needleAt } from "@/game/trail";
import { Stars } from "./drift-window";

const back = "bg-[radial-gradient(ellipse_at_50%_35%,#eaf6ff,#a9cfec_60%,#7fb0d6)]";

/** S125. Who brings an engine now, how well you do, and every engine to practice on. */
export function BenchTab({ onPlay }: { /** Without a kind it is the job that waits. */ onPlay: (kind?: string) => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), { bench } = state, low = state.level < BENCH.level || state.tutorial < TUTORIAL_DONE, job = low ? null : benchNow(state, now), who = job && ownerOf(job), rank = benchRank(bench.stars), up = benchRanks[rank + 1];
  return (
    <>
      <div className="items-stretch gap-3 md:grid md:grid-cols-[1fr_15rem] short:grid short:grid-cols-[1fr_13rem]">
        <section aria-label={t("Pesanan", "Order")} className="flex flex-col rounded-md border-2 border-accent bg-accent-soft p-3">
          {job && who ? <><div className="flex items-center gap-3"><Avatar look={who.look} crop="face" className="size-16 shrink-0 rounded-md border-3 border-accent bg-sky" /><div className="min-w-0 grow"><p className="leading-5"><b>{who.name}</b> <span className="text-sm text-muted">{t(...who.work)}</span></p><p className="mt-1 rounded-md bg-surface px-2.5 py-1.5 text-sm leading-4.5 font-semibold">{t(`“${job.story[0]}”`, `“${job.story[1]}”`)}</p></div></div>
            <div className="mt-2 flex items-center gap-3"><EnginePicture kind={job.kind} bare className="w-32 shrink-0 short:w-24" /><p className="text-sm"><b className="block text-base">{t(...engineOf(job.kind)!.name)}</b>{t(...engineOf(job.kind)!.about)}</p></div>
            <div className="mt-auto flex flex-wrap items-center justify-end gap-2 pt-2"><p className="mr-auto flex items-center gap-1 text-sm">{t("Sampai", "Up to")} <Price amount={benchPay(state, job.kind, 3).coins} currency="coins" /></p><Button variant="secondary" loading={pending === "skip-build"} onClick={() => act("skipBuild", { n: job.n }, "skip-build")}>{t("Lain kali", "Not now")}</Button><Button onClick={() => onPlay()}>{t("Rakit", "Build it")}</Button></div></>
            : <div className="m-auto py-3 text-center"><p className="wide text-lg">{low ? <span className="inline-flex items-center gap-1.5"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${BENCH.level}`, `Opens at level ${BENCH.level}`)}</span> : t("Meja kerjamu kosong", "Your bench is empty")}</p><p className="mt-1 text-sm">{low ? t("Orang akan membawa mesin yang terbongkar. Kamu yang merakitnya sampai hidup.", "People will bring engines in pieces. You put them together until they run.") : t(`Mesin berikutnya datang dalam ${formatDays((bench.at - now) / 1000, lang)}. Sehari paling banyak ${BENCH.perDay}. Sambil menunggu, kamu bisa latihan.`, `The next engine comes in ${formatDays((bench.at - now) / 1000, lang)}. There are at most ${BENCH.perDay} a day. You can practice in the meantime.`)}</p></div>}
        </section>
        <section aria-label={t("Sebutanmu", "Your title")} className="mt-3 rounded-md bg-surface-sunken p-3 md:mt-0 short:mt-0"><p className="flex items-center gap-2"><EngineIcon className="size-9 shrink-0" /><span className="leading-5"><b className="block">{t(...benchRanks[rank].name)}</b><span className="text-sm">{t(`${bench.stars} bintang, ${bench.jobs} mesin`, `${bench.stars} stars, ${bench.jobs} ${bench.jobs === 1 ? "engine" : "engines"}`)}</span></span></p>
          {up && <><div role="progressbar" aria-label={t("Bintang", "Stars")} aria-valuemin={0} aria-valuemax={up.at} aria-valuenow={bench.stars} className="mt-2 h-2.5 overflow-hidden rounded-pill border border-line-input bg-surface"><div className="h-full rounded-pill bg-accent" style={{ width: `${((bench.stars - benchRanks[rank].at) / (up.at - benchRanks[rank].at)) * 100}%` }} /></div><p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm">{t(`${up.at - bench.stars} bintang lagi:`, `${up.at - bench.stars} more stars:`)} <Price amount={up.coins} currency="coins" className="text-sm" /><Price amount={up.credits} currency="credits" className="text-sm" /></p></>}
          <p className="mt-2 flex flex-wrap items-center gap-x-2 border-t border-line pt-2 text-sm">{t("Tiga bintang pertama di setiap mesin:", "First three stars on every engine:")} <Price amount={BENCH.first.coins} currency="coins" className="text-sm" /><Price amount={BENCH.first.credits} currency="credits" className="text-sm" /></p></section>
      </div>
      <h3 className="wide mt-4 mb-2 text-lg">{t("Rak mesin", "Engine shelf")}</h3>
      <ul className="grid grid-cols-2 gap-2 md:grid-cols-5 short:grid-cols-5">{engines.map((e) => { const shut = low || state.level < e.level, best = bench.best[e.id] ?? 0; return (
        <li key={e.id} data-shelf={e.id} className={clsx("flex flex-col rounded-md border-2 p-2 text-center", best === 3 ? "border-success bg-success-soft" : "border-line bg-surface")}><EnginePicture kind={e.id} className={clsx("w-full", shut && "opacity-45 grayscale")} /><b className="mt-1 text-sm leading-4.5">{t(...e.name)}</b>
          <span className="my-1"><Stars n={best} /></span>
          <Button variant="secondary" className="mt-auto w-full px-2!" disabled={shut} onClick={() => onPlay(e.id)}>{shut ? <><Lock aria-hidden className="size-4" />{t(`Level ${Math.max(e.level, BENCH.level)}`, `Level ${Math.max(e.level, BENCH.level)}`)}</> : <>{t("Latihan", "Practice")}<span className="sr-only"> {t(...e.name)}</span></>}</Button></li>); })}</ul>
    </>
  );
}

/** The two moments that need a steady hand: the wrench on the head, and the marks of the timing belt. */
function Press({ which, green, onHit }: { which: 0 | 1; green: number; onHit: (ms: number) => void }) {
  const { t } = useLang(), needle = useRef<HTMLSpanElement>(null), hand = useRef<SVGGElement>(null), from = useRef(0), big = useRef<HTMLButtonElement>(null), [hit, setHit] = useState<boolean | null>(null), stop = useRef(false);
  useEffect(() => { big.current?.focus({ preventScroll: true }); from.current = performance.now(); let id = 0; const draw = () => { if (stop.current) return; const ms = performance.now() - from.current; if (needle.current) needle.current.style.left = `${needleAt(ms, WRENCH.period) * 100}%`; hand.current?.setAttribute("transform", `rotate(${turnAt(ms) * 360} 60 60)`); id = requestAnimationFrame(draw); }; draw(); return () => cancelAnimationFrame(id); }, []);
  const press = () => { if (stop.current) return; stop.current = true; const ms = Math.round(performance.now() - from.current); setHit(which ? timedAt(ms, green) : firmAt(ms, green)); setTimeout(() => onHit(ms), 900); };
  return (
    <div data-press={which} className="rounded-lg border-3 border-line bg-surface-sunken p-3">
      <p role="status" className="mb-2 min-h-6 text-center font-semibold">{hit === null ? (which ? t("Setel timing: tekan saat tandanya di hijau", "Set the timing: press while the mark is in the green") : t("Kencangkan baut: tekan saat jarum di hijau", "Tighten the bolts: press while the needle is in the green")) : hit ? t("Pas sekali!", "Just right!") : which ? t("Meleset sedikit. Mesinnya akan agak bergetar.", "A little off. The engine will shake a bit.") : t("Kurang pas, tapi bautnya masuk.", "Not quite, but the bolts are in.")}</p>
      {which ? <svg aria-hidden viewBox="0 0 120 120" className="mx-auto mb-3 size-28 md:size-36 short:size-24"><circle cx="60" cy="60" r="46" fill="#dfe7ee" stroke="#26333f" strokeWidth="20" /><circle cx="60" cy="60" r="46" fill="none" stroke="#c42838" strokeWidth="15" /><circle data-green cx="60" cy="60" r="46" fill="none" stroke="#5fe04a" strokeWidth="15" pathLength="1" strokeDasharray={`${TIMING.wide} 1`} transform={`rotate(${(green - TIMING.wide / 2) * 360 - 90} 60 60)`} /><g ref={hand} data-hand><path d="M60 60V12" stroke="#26333f" strokeWidth="8" strokeLinecap="round" /><path d="M60 60V12" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><circle cx="60" cy="60" r="16" fill="#ffc21a" stroke="#26333f" strokeWidth="4" /></g></svg>
        : <div className="relative mx-1 mb-4 h-11 rounded-md border-3 border-hud bg-linear-to-b from-danger to-danger-hover"><span data-green className="absolute inset-y-0 bg-light-go" style={{ left: `${(green - WRENCH.wide / 2) * 100}%`, width: `${WRENCH.wide * 100}%` }} /><span ref={needle} data-needle className="absolute -inset-y-2 w-2 -translate-x-1/2 rounded-pill border-2 border-hud bg-surface" /></div>}
      <Button ref={big} size="lg" className="w-full touch-none text-xl!" aria-disabled={hit !== null} onPointerDown={(e) => { if (!e.button) press(); }} onClick={(e) => { if (!e.detail) press(); }}>{which ? t("Kunci", "Lock it") : t("Kencangkan", "Tighten")}</Button>
    </div>
  );
}

/** S126. The bench itself. With `kind` it is practice, without it the job that waits. */
export function BenchWindow({ kind, onClose, onAgain }: { kind?: string; onClose: () => void; onAgain: () => void }) {
  const { state, act } = useGame(), { t } = useLang(), viewer = useRef<BenchHandle>(null), [job] = useState<(Pick<Build, "kind" | "box" | "green"> & Partial<Build>) | null>(() => (kind ? practice(kind, Math.floor(Math.random() * 1e6) + 1) : benchNow(state, Date.now())));
  const [picks, setPicks] = useState<string[]>([]), [hits, setHits] = useState<number[]>([]), [says, setSays] = useState<{ text: readonly [string, string]; bad?: boolean } | null>(null), [shake, setShake] = useState(""), [hint, setHint] = useState(""), [stage, setStage] = useState<"build" | "run" | "done">("build"), [end, setEnd] = useState<{ x: BenchResult; coins: number; xp: number; credits: number } | null>(null);
  const { on, slips, whole } = assemble(picks), engine = job && engineOf(job.kind)!, which = on.includes("head") && hits.length === 0 ? 0 : on.includes("belt") && hits.length === 1 ? 1 : null, close = (o: boolean) => { if (!o) onClose(); };
  const finish = useRef<() => void>(() => {});
  useEffect(() => { finish.current = async () => {
    if (!job) return; if (kind) { const x = judgeBuild(job, { picks, hits }); if (x) { setEnd({ x, coins: 0, xp: 0, credits: 0 }); setStage("done"); } return; }
    const r = await act("finishBuild", { n: job.n!, picks, hits }, "finish-build"); if (r?.bench) { setEnd({ x: r.bench, coins: r.reward?.coins ?? 0, xp: r.reward?.xp ?? 0, credits: r.reward?.credits ?? 0 }); setStage("done"); } else setStage("build"); }; });
  useEffect(() => { if (stage !== "run") return; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, id = setTimeout(() => finish.current(), calm ? 500 : LISTEN + 200); return () => clearTimeout(id); }, [stage]);
  useEffect(() => hush, []);
  if (!job || !engine) return <GameWindow open onOpenChange={close} size="sm" title={t("Rakit mesin", "Build an engine")}><p className="py-6 text-center">{t("Belum ada mesin yang harus dirakit.", "There is no engine to build right now.")}</p></GameWindow>;
  const name = t(...engine.name), pick = (id: string) => {
    if (which !== null || stage !== "build" || on.includes(id as never)) return; setPicks((l) => [...l, id]); setHint(""); if (fits(id, on)) { setShake(""); return setSays({ text: partOf(id)!.does }); }
    setSays({ text: partOf(id)?.why ?? strays.find((x) => x.id === id)!.why, bad: true }); setShake(id); setTimeout(() => setShake(""), 450); };
  const help = () => { const next = parts.find((p) => fits(p.id, on)); if (!next) return; setPicks((l) => [...l, HINT]); setHint(next.id); setSays({ text: [`Yang bisa dipasang sekarang: ${next.name[0]}.`, `This one fits now: ${next.name[1]}.`] }); };
  const start = () => { setStage("run"); setSays({ text: ["Mesinnya hidup!", "It runs!"] }); listen(engine.sound); viewer.current?.run((s) => Math.min(1, gas((s * 1000) / LISTEN)), LISTEN / 1000); };
  const done = stage === "done" && end;
  return (
    <GameWindow open onOpenChange={close} title={done ? t("Mesinnya hidup!", "The engine runs!") : t(`Rakit ${name}`, `Build the ${name}`)}
      footer={done ? <><Button variant="secondary" onClick={onClose}>{t("Ke bengkel", "To the bench")}</Button>{kind && <Button onClick={onAgain}>{t("Rakit lagi", "Build again")}</Button>}</> : undefined}>
      <div className="items-start gap-4 md:grid md:grid-cols-[1.15fr_1fr] short:grid short:grid-cols-2">
        <div><div data-testid="bench" data-stage={stage} className={clsx("relative h-[27dvh] min-h-40 overflow-hidden rounded-md border-3 border-hud md:h-[min(26rem,56dvh)] short:h-[calc(100dvh-9rem)] short:min-h-0", back)}><Bench3D ref={viewer} kind={job.kind} on={on} name={t(`mesin ${name}`, `${name} engine`)} /><p className="on-hud absolute top-2 left-2 rounded-pill bg-hud px-3 py-1 text-sm font-bold text-on-hud">{t(`${on.length} dari ${parts.length}`, `${on.length} of ${parts.length}`)}</p>
          {!done && <p className={clsx("absolute top-2 right-2 rounded-pill px-3 py-1 text-sm font-bold", slips > BENCH.slips ? "bg-danger text-on-danger" : "bg-surface")}>{t(`Salah ${slips}`, `${slips} wrong`)}</p>}</div>
          {!done && <p role="status" data-bad={says?.bad || undefined} className={clsx("mt-2 min-h-12 rounded-md px-3 py-1.5 text-sm leading-4.5 font-semibold", says?.bad ? "bg-danger-soft text-danger" : "bg-accent-soft")}>{says ? t(...says.text) : t("Pilih bagian dari kotak. Urutannya bebas, asal bisa dipasang. Hati-hati, ada barang yang salah masuk.", "Pick parts from the box. Any order that works is fine. Careful, some things do not belong there.")}</p>}</div>
        {done ? <div className="mt-3 text-center md:mt-0 short:mt-0" data-testid="bench-result" data-stars={end.x.stars}><Stars n={end.x.stars} big />
            <p className="mt-2 flex items-center justify-center gap-2">{job.who && <Avatar look={ownerOf({ who: job.who }).look} crop="face" className="size-12 shrink-0 rounded-pill bg-sky" />}<span className="rounded-md bg-accent-soft px-3 py-1.5 text-left text-sm leading-4.5 font-semibold">{job.who ? t(`“${cheers[end.x.stars][0]}”`, `“${cheers[end.x.stars][1]}”`) : t(...engine.about)}</span></p>
            <ul className="mt-3 space-y-1.5 text-left text-sm">{([[true, t("Mesinnya hidup", "The engine runs"), ""], [end.x.tidy, t("Rakitan rapi", "A tidy build"), t(`salah ${end.x.slips}, paling banyak ${BENCH.slips}`, `${end.x.slips} wrong, ${BENCH.slips} at most`)], [end.x.firm && end.x.timed, t("Baut dan timing pas", "Bolts and timing"), end.x.firm === end.x.timed ? "" : end.x.firm ? t("timing meleset", "timing is off") : t("baut kurang pas", "bolts are off")]] as const).map(([ok, label, extra]) => <li key={label} className={clsx("flex items-center gap-2 rounded-md border-2 px-2.5 py-1.5", ok ? "border-success bg-success-soft" : "border-line bg-surface")}><span className={clsx("grid size-6 shrink-0 place-items-center rounded-pill", ok ? "bg-success text-on-success" : "bg-surface-sunken text-muted")}>{ok ? <Check aria-hidden className="size-4" strokeWidth={3.5} /> : <X aria-hidden className="size-4" strokeWidth={3} />}</span><b className="grow">{label}<span className="sr-only">{ok ? t(", berhasil", ", done") : t(", belum", ", not this time")}</span></b><span>{extra}</span></li>)}</ul>
            {end.x.first && <p className="anim-pop mt-2 rounded-md bg-accent-soft px-3 py-2 font-bold">{t(`Tiga bintang pertama untuk ${name}!`, `First three stars for the ${name}!`)}</p>}
            {end.x.rank !== undefined && <p className="anim-pop mt-2 rounded-md bg-accent-soft px-3 py-2 font-bold">{t(`Sebutan baru: ${benchRanks[end.x.rank].name[0]}!`, `New title: ${benchRanks[end.x.rank].name[1]}!`)}</p>}
            {kind ? <p className="mt-2 text-sm text-muted">{t("Ini latihan, jadi tidak ada bayaran.", "This was practice, so it pays nothing.")}</p> : <p className="mt-2 flex flex-wrap items-center justify-center gap-3 rounded-md bg-success-soft px-3 py-2"><span>{t("Kamu dapat", "You get")}</span><Price amount={end.coins} currency="coins" className="text-lg" />{end.credits > 0 && <Price amount={end.credits} currency="credits" />}<span>+{end.xp} XP</span></p>}</div>
          : <div className="mt-2 md:mt-0 short:mt-0">{which !== null ? <Press key={which} which={which} green={job.green[which]} onHit={(ms) => setHits((l) => [...l, ms])} />
            : whole ? <div className="rounded-lg border-3 border-line bg-surface-sunken p-4 text-center"><p className="mb-3 font-semibold">{t("Semua bagian terpasang. Saatnya dihidupkan!", "Every part is on. Time to start it!")}</p><Button size="lg" className="w-full text-xl!" loading={stage === "run"} onClick={start}>{t("Hidupkan mesin", "Start the engine")}</Button></div>
            : <><ul aria-label={t("Isi kotak", "In the box")} className="grid grid-cols-5 gap-1 md:grid-cols-4 md:gap-1.5 short:grid-cols-5">{job.box.map((id) => { const used = on.includes(id as never), label = t(...(partOf(id) ?? strays.find((x) => x.id === id)!).name); return (
                <li key={id}><button type="button" data-part={id} disabled={used} onClick={() => pick(id)} aria-label={used ? t(`${label}, sudah terpasang`, `${label}, already on`) : label} className={clsx("relative flex h-full w-full flex-col items-center rounded-md border-2 bg-linear-to-b from-surface to-surface-sunken p-1 text-center shadow-card outline-offset-0 focus-visible:outline-4 focus-visible:outline-accent enabled:hover:brightness-105 enabled:active:translate-y-0.5", hint === id ? "border-cta ring-4 ring-cta" : shake === id ? "border-danger motion-safe:animate-[shake_.4s]" : "border-line", used && "opacity-40")}><PartPicture kind={job.kind} part={id} className="w-full max-w-18" /><span className="mt-auto w-full text-xs leading-3.5 font-semibold tracking-tight break-words hyphens-auto">{label}</span>{used && <Check aria-hidden className="absolute top-1 right-1 size-5 rounded-pill bg-success p-0.5 text-on-success" strokeWidth={4} />}</button></li>); })}
                <li><button type="button" onClick={help} className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-accent bg-accent-soft p-1 text-xs leading-3.5 font-semibold focus-visible:outline-4 focus-visible:outline-accent"><Lightbulb aria-hidden className="size-7 text-accent" />{t("Petunjuk", "Hint")}<span className="font-normal">{t("dihitung 1 salah", "counts as 1 wrong")}</span></button></li></ul></>}</div>}
      </div>
    </GameWindow>
  );
}
