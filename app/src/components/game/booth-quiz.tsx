"use client";
import clsx from "clsx";
import { ArrowLeft, Check, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { BatteryIcon, CoinIcon, FlagIcon, FuelIcon, GemIcon, GiftIcon, RentIcon, WrenchIcon } from "@/components/ui/game-icons";
import { BOOTH_QUIZ, boothsLeft, prizesOf, questionsAt, quizDone, type Prize } from "@/game/boothquiz";
import * as cat from "@/game/catalog";
import { boothOf } from "@/game/fair";
import { useLang } from "@/game/i18n";
import { sticker } from "@/game/stickers";
import { useGame } from "@/game/store";
import { TEST } from "@/game/testdrive";
import { StickerPicture } from "./sticker-art";

/** What a prize looks like and what it is called. */
export function PrizePicture({ prize: p, className }: { prize: Prize; className?: string }) {
  if (p.kind === "sticker") return <StickerPicture id={p.id} className={className} />;
  const Icon = { coins: CoinIcon, gems: GemIcon, fuel: FuelIcon, power: BatteryIcon, service: WrenchIcon, car: RentIcon, drive: FlagIcon }[p.kind]; return <Icon className={className} />;
}
export function usePrizeText() {
  const { t } = useLang();
  return (p: Prize, brand: string): { name: string; note: string } => p.kind === "coins" ? { name: t(`${p.n} koin`, `${p.n} coins`), note: t("Langsung masuk ke dompetmu.", "It is in your purse.") } : p.kind === "gems" ? { name: t(`${p.n} gems`, `${p.n} ${p.n === 1 ? "gem" : "gems"}`), note: t("Langka, jadi simpan baik-baik.", "They are rare, so keep it well.") }
    : p.kind === "fuel" ? { name: t(`Bensin ${p.n} liter`, `${p.n} litres of fuel`), note: t("Sudah masuk ke persediaan bensinmu.", "It is with your spare fuel.") } : p.kind === "power" ? { name: t(`Token listrik ${p.n} kWh`, `${p.n} kWh of electricity`), note: t("Untuk mengecas mobil listrik di garasi.", "For charging electric cars in your garage.") }
    : p.kind === "sticker" ? { name: t(...sticker(p.id).name), note: t("Merchandise baru di koleksi stikermu.", "A new souvenir in your sticker collection.") } : p.kind === "service" ? { name: t(`Voucher servis −${p.off}%`, `Service voucher −${p.off}%`), note: t(`Untuk satu kali servis di dealer ${brand}. Terpotong sendiri.`, `For one service at the ${brand} dealer. It comes off by itself.`) }
    : p.kind === "car" ? { name: t(`Kupon mobil −${p.off}%`, `Car coupon −${p.off}%`), note: t(`Potongan tambahan untuk satu mobil di booth ${brand} selama pameran ini.`, `Extra off one car at the ${brand} booth during this show.`) } : { name: t("Kupon test drive VIP", "VIP test drive coupon"), note: t(`Test drive ${TEST.vip / 60} menit di booth ${brand}, dua kali lebih lama.`, `${TEST.vip / 60} minutes at the ${brand} booth, twice as long.`) };
}
/** The three prizes of a booth. Every brand has a list of its own. */
export function PrizeList({ id, won }: { id: string; won?: number }) {
  const { t } = useLang(), say = usePrizeText(), b = boothOf(id), names = [t("3 benar", "3 right"), t("2 benar", "2 right"), t("0 atau 1 benar", "0 or 1 right")];
  return <ul data-testid="prizes" className="grid grid-cols-3 gap-1.5">{prizesOf(id).map((p, i) => <li key={i} className={clsx("flex flex-col items-center rounded-md border-2 px-1 py-1.5 text-center leading-4", won === i ? "border-success bg-success/10" : i ? "border-line bg-surface" : "border-coins bg-coins/20")}><span className="text-xs font-semibold">{names[i]}</span><PrizePicture prize={p} className="my-1 size-11" /><b className="text-xs">{say(p, b.name).name}</b></li>)}</ul>;
}

/** S171. The quiz of a booth: three easy questions, and there is always something to take home. */
export function BoothQuiz({ id, now, onBack }: { id: string; now: number; onBack: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), say = usePrizeText(), b = boothOf(id), list = questionsAt(id, now), [picks, setPicks] = useState<number[]>([]), [won, setWon] = useState<{ right: number; prize: Prize; again?: true; picks: number[] } | null>(null);
  const over = quizDone(state, id, now), left = boothsLeft(state, now), n = picks.length, q = list[n], [busy, setBusy] = useState(false), last = useRef(0);
  const answer = async (k: number) => {
    // The second half of a double press would answer the next question.
    if (busy || performance.now() - last.current < 400) return; last.current = performance.now(); const all = [...picks, k]; setPicks(all); if (all.length < list.length) return;
    setBusy(true); const out = await act("fairQuiz", { booth: id, picks: all }, `fair-quiz-${id}`); setBusy(false); if (out?.booth) setWon({ ...out.booth, picks: all }); else setPicks([]);
  };
  const back = <Button size="sm" variant="secondary" onClick={onBack}><ArrowLeft aria-hidden className="size-4" strokeWidth={3} />{t("Kembali ke booth", "Back to the booth")}</Button>;
  const named = (o: (typeof list)[number]["options"][number]) => ("car" in o ? cat.carModel(o.car).name : t(...o.text));
  if (won) { const x = say(won.prize, b.name); return (
    <section data-testid="quiz-won" data-right={won.right} role="status" className="anim-pop">{back}
      <div className="mt-2 rounded-lg border-3 border-coins bg-coins/15 p-3 text-center"><p className="flex items-center justify-center gap-1.5 text-sm font-bold"><GiftIcon className="size-6" />{t(`${won.right} dari ${list.length} benar. Hadiahmu dari ${b.name}:`, `${won.right} of ${list.length} right. Your prize from ${b.name}:`)}</p><PrizePicture prize={won.prize} className="mx-auto my-1 size-24" /><p className="wide text-xl">{won.again ? t(`${BOOTH_QUIZ.again} koin`, `${BOOTH_QUIZ.again} coins`) : x.name}</p><p className="text-sm">{won.again ? t(`Stiker ${x.name} sudah kamu punya, jadi diganti koin.`, `You have the ${x.name} sticker already, so it became coins.`) : x.note}</p></div>
      <ul className="mt-2 grid gap-1">{list.map((x, i) => { const ok = x.right === won.picks[i]; return <li key={i} className={clsx("flex gap-2 rounded-md px-2 py-1 text-sm leading-4.5", ok ? "bg-success/10" : "bg-danger/10")}>{ok ? <Check aria-label={t("Benar", "Right")} className="size-4.5 shrink-0 text-success" strokeWidth={4} /> : <X aria-label={t("Salah", "Wrong")} className="size-4.5 shrink-0 text-danger" strokeWidth={4} />}<span>{t(...x.ask)} <b>{named(x.options[x.right])}</b></span></li>; })}</ul></section>); }
  if (over || (!left && !n)) return <section data-testid="quiz-over">{back}<p className="mt-2 rounded-md bg-surface-sunken px-3 py-2">{over ? t(`Kuis ${b.name} sudah kamu ikuti di pameran ini. Coba booth lain!`, `You did the quiz of ${b.name} at this show. Try another booth!`) : t(`Kamu sudah ikut ${BOOTH_QUIZ.perDay} kuis hari ini. Besok boleh lagi.`, `You did ${BOOTH_QUIZ.perDay} quizzes today. Come back tomorrow.`)}</p></section>;
  if (!q) return <section>{back}<p role="status" className="mt-3 text-muted">{t("Menghitung jawabanmu...", "Counting your answers...")}</p></section>;
  return (
    <section data-testid="quiz" data-question={n}>{back}
      <div className="mt-2 flex items-center gap-2"><div aria-hidden className="flex grow gap-1">{list.map((_, i) => <span key={i} className={clsx("h-2.5 grow rounded-pill", i < n ? "bg-accent" : i === n ? "bg-coins" : "bg-line")} />)}</div><p className="text-sm font-bold">{t(`Soal ${n + 1} dari ${list.length}`, `Question ${n + 1} of ${list.length}`)}</p></div>
      <h3 className="mt-2 text-lg leading-6 font-bold">{t(...q.ask)}</h3>{q.car && <div className="mx-auto mt-2 max-w-52 overflow-hidden rounded-md"><CarStage model={q.car} paint={cat.carModel(q.car).paint} /></div>}
      <div className={clsx("mt-2 grid gap-2", "car" in q.options[0] && "grid-cols-3")}>{q.options.map((o, k) => <button key={`${n}-${k}`} type="button" data-answer={k} disabled={!!pending && busy} aria-label={"car" in o ? t(`Gambar ${k + 1}`, `Picture ${k + 1}`) : undefined} onClick={() => answer(k)} className="min-h-12 overflow-hidden rounded-md border-3 border-line bg-surface px-3 py-1.5 text-left font-semibold shadow-card hover:border-accent has-[canvas,img]:p-0">{"car" in o ? <span className="-mx-3 -my-1.5 block"><CarStage model={o.car} paint={cat.carModel(o.car).paint} /></span> : t(...o.text)}</button>)}</div>
      {n === 0 && <><h4 className="mt-3 mb-1 text-sm font-bold">{t(`Hadiah dari ${b.name}`, `Prizes from ${b.name}`)}</h4><PrizeList id={id} /><p className="mt-1.5 text-xs text-muted">{t(`Gratis, tidak perlu beli mobil. Setiap booth sekali per pameran, sisa ${left} kuis hari ini.`, `Free, and you do not have to buy a car. Each booth once in a show, ${left} ${left === 1 ? "quiz" : "quizzes"} left today.`)}</p></>}
    </section>
  );
}
