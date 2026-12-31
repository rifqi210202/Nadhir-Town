"use client";
import clsx from "clsx";
import { ChevronDown, Gift, MailOpen, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { FuelIcon, MailIcon } from "@/components/ui/game-icons";
import { SponsorLogo } from "@/components/ui/sponsor-logo";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import { arisanCall } from "@/game/arisan";
import { expoNow } from "@/game/expo";
import { useLang } from "@/game/i18n";
import { entryAt, meetNow } from "@/game/kopdar";
import { holds, mailbox, waiting, written, type Letter, type MailGift } from "@/game/mail";
import { useGame, useNow } from "@/game/store";
import { touringCall } from "@/game/touring";
import { RoundTool } from "./scene";

/** The mailbox beside the garage. The dot is there while something is unread or still has a gift in it. */
export function MailButton({ onPress }: { onPress: () => void }) {
  const { state } = useGame(), { t } = useLang(), n = waiting(mailbox(state, useNow(1000)));
  return <RoundTool label={n ? t(`Kotak surat, ${n} surat menunggu`, `Mailbox, ${n} ${n > 1 ? "letters" : "letter"} waiting`) : t("Kotak surat", "Mailbox")} dot={n > 0} onPress={onPress}><MailIcon className="size-9" /></RoundTool>;
}
const Inside = ({ gift, className }: { gift: MailGift; className?: string }) => { const { t } = useLang(); return <span className={clsx("inline-flex flex-wrap items-center gap-x-3", className)}>{gift.coins ? <Price amount={gift.coins} currency="coins" /> : null}{gift.credits ? <Price amount={gift.credits} currency="credits" /> : null}{gift.fuel ? <span className="inline-flex items-center gap-1 font-bold"><FuelIcon className="size-5" />{t(`${gift.fuel} bensin`, `${gift.fuel} fuel`)}</span> : null}</span>; };

/** S70. Letters, newest on top. One opens at a time. */
export function MailWindow({ onClose, onMeet, onExpo, onCafe, onGift, onArisan, onTouring }: { onArisan: () => void; onTouring: () => void; /** To the gifts, for the neighbor who wrote. */ onGift: (who: string) => void; onClose: () => void; onMeet: () => void; onExpo: () => void; onCafe: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), now = useNow(1000), toast = useToast(), list = mailbox(state, now), [open, setOpen] = useState<string | null>(null), full = list.filter(holds), old = list.filter((l) => l.read && !holds(l));
  const days = (at: number) => { const n = Math.floor(now / 86_400_000) - Math.floor(at / 86_400_000); return n <= 0 ? t("Hari ini", "Today") : n === 1 ? t("Kemarin", "Yesterday") : t(`${n} hari lalu`, `${n} days ago`); };
  const press = (l: Letter) => { setOpen(open === l.id ? null : l.id); if (!l.read) act("readLetter", { id: l.id }, `read-${l.id}`); };
  const link = (l: Letter): ReactNode => {
    if (l.kind === "meet") { const x = meetNow(now); return x?.n !== l.n ? <p className="text-sm text-muted">{t("Acara ini sudah lewat.", "This one is over.")}</p> : entryAt(state, x) ? <Button size="sm" onClick={onCafe}>{t("Kembali ke kedai", "Back to the shop")}</Button> : <Button size="sm" onClick={onMeet}>{t("Ikut", "Join")}</Button>; }
    if (l.kind === "expo") return expoNow(now)?.n === l.n ? <Button size="sm" onClick={onExpo}>{t("Buka Aula Pameran", "Open the Exhibition Hall")}</Button> : <p className="text-sm text-muted">{t("Pameran ini sudah lewat.", "This exhibition is over.")}</p>;
    if (l.kind === "thanks") return <Button size="sm" variant="secondary" onClick={() => onGift(l.who!)}>{t("Kirim kado lagi", "Send another gift")}</Button>;
    if (l.kind === "arisan") return state.arisan.group || arisanCall(state, now)?.n === l.n ? <Button size="sm" onClick={onArisan}>{t("Lihat arisannya", "See the arisan")}</Button> : <p className="text-sm text-muted">{t("Undangan ini sudah dijawab atau sudah lewat.", "This invitation was answered or is over.")}</p>;
    if (l.kind === "touring") { const x = touringCall(state, now); return state.trips.some((y) => y.convoy) || (x && l.id === `touring-${x.key}`) ? <Button size="sm" onClick={onTouring}>{t("Lihat touringnya", "See the road trip")}</Button> : <p className="text-sm text-muted">{t("Undangan ini sudah dijawab atau sudah lewat.", "This invitation was answered or is over.")}</p>; }
    return null;
  };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Kotak surat", "Mailbox")} footer={list.length > 0 ? <><Button variant="ghost" size="sm" className="mr-auto" disabled={!old.length} loading={pending === "drop-old"} onClick={() => act("dropMail", {}, "drop-old")}><Trash2 aria-hidden className="size-4" />{t("Buang yang sudah dibaca", "Throw away what I read")}</Button>
      <Button disabled={!full.length} loading={pending === "take-all"} onClick={async () => { const n = full.length; if (await act("takeMail", {}, "take-all")) toast({ tone: "reward", title: t(`Hadiah dari ${n} surat diambil`, `Gifts from ${n} ${n > 1 ? "letters" : "letter"} taken`) }); }}><Gift aria-hidden className="size-5" />{t("Ambil semua", "Take all")}</Button></> : undefined}>
      {list.length ? <ul className="space-y-2">{list.map((l) => { const w = written(l), on = open === l.id, gift = holds(l); return (
        <li key={l.id} className={clsx("overflow-hidden rounded-md border-2 shadow-card", on ? "border-accent" : l.read ? "border-line" : "border-cta-edge")}>
          <button type="button" aria-expanded={on} onClick={() => press(l)} className={clsx("flex w-full items-center gap-3 px-2.5 py-2 text-left -outline-offset-3", l.read ? "bg-surface" : "bg-warning-soft")}>
            {w.brand ? <SponsorLogo id={w.brand} quiet className="w-18 shrink-0" /> : w.look ? <Avatar look={w.look} crop="face" className="size-12 shrink-0 rounded-pill bg-sky" /> : <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-pill bg-accent-soft"><MailIcon className="size-9" /></span>}
            <span className="min-w-0 grow leading-5"><span className={clsx("line-clamp-2", !l.read && "font-bold")}>{!l.read && <span className="sr-only">{t("Belum dibaca: ", "Unread: ")}</span>}{t(...w.title)}</span><span className="block truncate text-sm text-muted">{w.from}, {days(l.at).toLowerCase()}</span></span>
            {gift && <Gift role="img" aria-label={t("Ada hadiahnya", "With a gift")} className="size-6 shrink-0 text-danger" strokeWidth={2.5} />}{!l.read && <span aria-hidden className="size-3.5 shrink-0 rounded-pill bg-danger" />}<ChevronDown aria-hidden className={clsx("size-5 shrink-0 text-muted transition-transform", on && "rotate-180")} /></button>
          {on && <div className="anim-fade border-t-2 border-line bg-surface p-3"><p className="leading-6">{t(...w.body)}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">{l.gift && <span className={clsx("flex flex-wrap items-center gap-2 rounded-md border-2 px-2.5 py-1", gift ? "border-cta-edge bg-warning-soft" : "border-line opacity-60")}><Gift aria-hidden className="size-5" /><Inside gift={l.gift} />{!gift && <span className="text-sm">{t("sudah diambil", "taken")}</span>}</span>}{link(l)}
              <span className="ml-auto flex gap-2">{gift ? <Button size="sm" loading={pending === `take-${l.id}`} onClick={() => act("takeMail", { id: l.id }, `take-${l.id}`)}>{t("Ambil hadiah", "Take the gift")}</Button> : l.gift ? null : <Button size="sm" variant="ghost" aria-label={t("Buang surat ini", "Throw this letter away")} onClick={() => { setOpen(null); act("dropMail", { id: l.id }, `drop-${l.id}`); }}><Trash2 aria-hidden className="size-4" /></Button>}</span></div></div>}
        </li>); })}</ul>
        : <EmptyState icon={MailOpen} title={t("Kotak suratnya kosong", "The mailbox is empty")}>{t("Surat baru datang setiap hari. Makin banyak koneksimu dari kopdar, makin sering ada kiriman.", "The postman comes every day. The more people you know from the meets, the more often there is something for you.")}</EmptyState>}
    </GameWindow>
  );
}
