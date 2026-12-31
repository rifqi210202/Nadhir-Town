"use client";
import clsx from "clsx";
import { Check, Crown } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { FuelIcon } from "@/components/ui/game-icons";
import { ARISAN, arisanCall, canDraw, ME, potOf, type Group } from "@/game/arisan";
import { TUTORIAL_DONE, type Outcome } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { dayNumber, member } from "@/game/kopdar";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { Notice } from "./notice";

/** The jar with a rolled up paper for everybody who still has to be drawn. */
function Jar({ left, spin, className }: { left: number; spin?: boolean; className?: string }) {
  const colors = ["#ff6f91", "#ffd23f", "#5fd08a", "#5fb8ff", "#c08bff", "#ff9d4d"], at = [[62, 128], [92, 134], [122, 127], [76, 104], [107, 106], [92, 84]];
  return <svg aria-hidden viewBox="0 0 184 176" className={clsx(className, spin && "motion-safe:animate-[shake_.5s_ease-in-out_infinite]")}><defs><linearGradient id="jar-glass" x1="0" x2="1"><stop stopColor="#fff" stopOpacity=".85" /><stop offset=".25" stopColor="#cfeaff" stopOpacity=".45" /><stop offset=".8" stopColor="#8cc4ee" stopOpacity=".5" /><stop offset="1" stopColor="#5a97c8" stopOpacity=".75" /></linearGradient><linearGradient id="jar-lid" x1="0" x2="1"><stop stopColor="#ff8c7a" /><stop offset=".35" stopColor="#ffd8c8" /><stop offset=".55" stopColor="#ee4b3a" /><stop offset="1" stopColor="#a3211a" /></linearGradient><radialGradient id="jar-floor"><stop stopColor="#0c2a44" stopOpacity=".45" /><stop offset="1" stopColor="#0c2a44" stopOpacity="0" /></radialGradient>{colors.map((c, i) => <linearGradient key={c} id={`jar-p${i}`} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#fff" /><stop offset=".35" stopColor={c} /><stop offset="1" stopColor={c} stopOpacity=".75" /></linearGradient>)}</defs>
    <ellipse cx={92} cy={160} rx={78} ry={13} fill="url(#jar-floor)" /><path d="M48 40Q24 56 24 84v52q0 22 22 22h92q22 0 22-22V84q0-28-24-44Z" fill="#e4f4ff" opacity={0.65} />
    {at.slice(0, left).map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${[-24, 12, 30, 48, -36, 8][i]})`}><rect x={-15} y={-7} width={30} height={14} rx={7} fill={`url(#jar-p${i})`} stroke="#3b4c5c" strokeOpacity={0.35} /><ellipse cx={14} cy={0} rx={3.2} ry={6.4} fill="#fff" stroke="#3b4c5c" strokeOpacity={0.4} /></g>)}
    <path d="M48 40Q24 56 24 84v52q0 22 22 22h92q22 0 22-22V84q0-28-24-44Z" fill="url(#jar-glass)" stroke="#5a97c8" strokeWidth={3} /><path d="M38 78q2-18 14-28" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.9} /><rect x={42} y={14} width={100} height={28} rx={9} fill="url(#jar-lid)" stroke="#7d1812" strokeWidth={2.5} /><rect x={82} y={18} width={24} height={5} rx={2.5} fill="#5c0f0b" /></svg>;
}
const Person = ({ id, className }: { id: string; className?: string }) => { const { state } = useGame(); return <Avatar look={id === ME ? state.avatar : member(id).look} crop="face" className={clsx("rounded-pill bg-sky", className)} />; };
const useWho = () => { const { t } = useLang(); return (id: string) => (id === ME ? t("Kamu", "You") : member(id).name); };

/** S197. Somebody asks you to join. */
export function ArisanCard({ group, onOpen, onHide }: { group: Group; onOpen: () => void; onHide: () => void }) {
  const { act, pending } = useGame(), { t } = useLang(), who = member(group.host);
  return (
    <Notice id={`arisan${group.n}`} look={who.look} label={t("Undangan arisan", "Invitation to an arisan")} title={t("Ikut arisan, yuk!", "Join our arisan!")} onHide={onHide} line={<>{t(`“Iurannya ${group.dues} koin sekali kocok, dan isi toplesnya ${formatAmount(potOf(group), "id")} koin!” — ${who.name}`, `“${group.dues} coins for each draw, and there are ${formatAmount(potOf(group), "en")} coins in the jar!” — ${who.name}`)}</>}>
      <Button size="sm" className="grow" loading={pending === "arisan-yes"} onClick={async () => { if (await act("answerArisan", { n: group.n, yes: true }, "arisan-yes")) onOpen(); }}>{t("Setuju", "Agree")}</Button><Button size="sm" variant="secondary" loading={pending === "arisan-no"} onClick={() => act("answerArisan", { n: group.n, yes: false }, "arisan-no")}>{t("Tolak", "Decline")}</Button>
    </Notice>
  );
}

/** S198. The group, the jar and the draw of the day. */
export function ArisanTab() {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), now = useNow(1000), whoIs = useWho(), a = state.arisan, call = state.tutorial >= TUTORIAL_DONE ? arisanCall(state, now) : null, [won, setWon] = useState<NonNullable<Outcome["arisan"]> | null>(null), [spin, setSpin] = useState(false), g = won?.group ?? a.group ?? call, mine = !won && a.group;
  const draw = async () => { if (!mine || spin) return; setSpin(true); const [out] = await Promise.all([act("drawArisan", { n: mine.n, round: mine.won.length }, "arisan-draw"), new Promise((ok) => setTimeout(ok, 1100))]); setSpin(false); if (out?.arisan) { setWon(out.arisan); play(out.arisan.winner === ME ? "prize" : "perfect"); } };
  if (!g) return (
    <div className="flex flex-col items-center py-4 text-center"><Jar left={6} className="h-36" /><p className="wide mt-1 text-lg">{t("Belum ada arisan", "No arisan right now")}</p>
      <p className="mt-1 max-w-110">{state.level < ARISAN.level ? t(`Teman mulai mengajak arisan di level ${ARISAN.level}.`, `Friends start asking you at level ${ARISAN.level}.`) : t("Teman atau tetangga bisa mengajak kapan saja. Undangannya muncul di garasi dan di kotak surat.", "A friend or neighbor may ask you any day. The invitation shows up in the garage and in the mailbox.")}</p>
      {a.done > 0 && <p className="mt-2 text-sm font-semibold">{t(`${a.done} arisan selesai, dan toplesnya memberimu ${formatAmount(a.got, "id")} koin.`, `${a.done} arisan finished, and the jar gave you ${formatAmount(a.got, "en")} coins.`)}</p>}</div>);
  const pot = potOf(g), left = ARISAN.people - g.won.length, open = mine && canDraw(mine, now), wait = ((dayNumber(now) + 1) * 86_400_000 - now) / 1000, short = g.dues - state.coins, me = won?.winner === ME;
  return (
    <div data-testid="arisan" data-round={g.won.length} className="grid items-start gap-4 md:grid-cols-2 short:grid-cols-2">
      <div className="flex flex-col items-center rounded-lg border-3 border-hud bg-linear-to-b from-[#ffe9b8] to-[#ffc98a] p-3 text-center"><Jar left={left} spin={spin} className="h-40 short:h-30" />
        {won ? <div role="status" className="anim-pop"><Person id={won.winner} className="mx-auto size-20 border-4 border-coins shadow-pop" /><p className="wide mt-1 text-xl">{me ? t("Namamu yang keluar!", "Your name came out!") : t(`${whoIs(won.winner)} yang dapat`, `${whoIs(won.winner)} was drawn`)}</p>{me && <p className="flex items-center justify-center gap-2 font-bold">{t("Isi toplesnya", "The whole jar")}<Price amount={won.pot} currency="coins" /></p>}
          {won.gift && <p className="mt-1 flex flex-wrap items-center justify-center gap-2 text-sm font-semibold">{t("Hadiah kecil untukmu", "A small prize for you")}{won.gift.coins ? <Price amount={won.gift.coins} currency="coins" /> : null}{won.gift.credits ? <Price amount={won.gift.credits} currency="credits" /> : null}{won.gift.fuel ? <span className="inline-flex items-center gap-1"><FuelIcon className="size-5" />{t(`${won.gift.fuel} bensin`, `${won.gift.fuel} fuel`)}</span> : null}</p>}
          <Button size="sm" className="mt-2" onClick={() => setWon(null)}>{won.end ? t("Selesai", "Done") : t("Lanjut", "Go on")}</Button></div>
          : <><p className="flex items-center gap-2 font-bold">{t("Isi toples", "In the jar")}<Price amount={pot} currency="coins" className="text-lg" /></p>
            {mine ? open ? <Button className="mt-2 w-full max-w-72" disabled={short > 0 || spin} loading={pending === "arisan-draw" || spin} onClick={draw}>{short > 0 ? t(`Kurang ${short} koin`, `${short} coins short`) : t("Bayar iuran & kocok", "Pay and draw")}<Price amount={g.dues} currency="coins" className="text-on-cta!" /></Button> : <p role="status" className="mt-2 rounded-pill bg-surface px-3 py-1 text-sm font-bold">{t(`Kocokan berikutnya dalam ${formatTime(wait, lang)}`, `Next draw in ${formatTime(wait, lang)}`)}</p>
              : <div className="mt-2 flex w-full gap-2"><Button className="grow" loading={pending === "arisan-yes"} onClick={() => act("answerArisan", { n: g.n, yes: true }, "arisan-yes")}>{t("Setuju", "Agree")}</Button><Button variant="secondary" loading={pending === "arisan-no"} onClick={() => act("answerArisan", { n: g.n, yes: false }, "arisan-no")}>{t("Tolak", "Decline")}</Button></div>}</>}
      </div>
      <div><h3 className="wide text-lg">{mine || won ? t(`Kocokan ${Math.min(ARISAN.people, g.won.length + (won ? 0 : 1))} dari ${ARISAN.people}`, `Draw ${Math.min(ARISAN.people, g.won.length + (won ? 0 : 1))} of ${ARISAN.people}`) : t(`Diajak ${whoIs(g.host)}`, `${whoIs(g.host)} is asking you`)}</h3>
        <ul className="mt-2 grid grid-cols-2 gap-2">{[...g.who, ME].map((id) => { const k = g.won.indexOf(id); return <li key={id} data-member={id} className={clsx("flex items-center gap-2 rounded-md border-2 p-1.5", id === ME ? "border-accent bg-accent-soft" : "border-line bg-surface")}><Person id={id} className={clsx("size-10 shrink-0", k >= 0 && "border-2 border-coins")} /><span className="min-w-0 leading-4.5"><b className="block truncate text-sm">{whoIs(id)}</b><span className="flex items-center gap-1 text-xs">{k >= 0 ? <><Check aria-hidden className="size-3.5 text-success" strokeWidth={3.5} />{t(`Dapat ke-${k + 1}`, `Drawn as ${k + 1}`)}</> : id === g.host ? <><Crown aria-hidden className="size-3.5 text-cta-edge" />{t("Tuan rumah", "Host")}</> : t("Belum dapat", "Still waiting")}</span></span></li>; })}</ul>
        <p className="mt-3 text-sm leading-5">{t(`Setiap hari semua membayar iuran ${g.dues} koin, lalu satu nama dikocok dan membawa pulang ${formatAmount(pot, "id")} koin. Semua pasti dapat satu kali, dan tuan rumah menambah ${ARISAN.extra * 100}% ke toples. Kalau kamu tidak datang, arisannya menunggu.`, `Everybody pays ${g.dues} coins a day, then one name is drawn and takes home ${formatAmount(pot, "en")} coins. Everybody is drawn exactly once, and the host adds ${ARISAN.extra * 100}% to the jar. The group waits when you stay away.`)}</p>
        <p className="mt-1 text-sm leading-5 text-muted">{t(`Yang belum dapat punya peluang ${ARISAN.door * 100}% untuk hadiah kecil di setiap kocokan. Yang keluar juga mendapat gems atau bensin.`, `If you are not drawn there is a ${ARISAN.door * 100}% chance of a small prize each time. The one who is drawn also gets gems or fuel.`)}</p></div>
    </div>
  );
}
