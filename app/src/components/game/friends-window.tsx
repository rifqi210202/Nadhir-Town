"use client";
import { CircleAlert, Download, FolderOpen, Send, Share2, Trash2, Users } from "lucide-react";
import { useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import { useSaver } from "@/components/ui/use-saver";
import * as cat from "@/game/catalog";
import { uid, useLang, type Text } from "@/game/i18n";
import { BIGGEST, makeVisit, readVisit, type Pal } from "@/game/share";
import { useGame } from "@/game/store";
import { Contacts } from "./secret";

/** "4 cars, 12 items" */
export const holds = (p: Pal): Text => [`${p.cars.length} mobil, ${p.items.length} barang`, `${p.cars.length} ${p.cars.length === 1 ? "car" : "cars"}, ${p.items.length} ${p.items.length === 1 ? "item" : "items"}`];
export const sentOn = (p: Pal, lang: string) => new Date(p.made).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "medium" });
const problems: Record<"bad" | "backup" | "full", Text> = {
  bad: ["File ini bukan garasi teman, isinya rusak, atau dibuat oleh versi game yang lebih baru.", "This file is not a friend's garage, it is damaged, or a newer version of the game made it."],
  backup: ["Ini file cadangan, bukan garasi teman. Minta temanmu mengirim lewat Teman, lalu Kirim garasimu.", "This is a backup, not a friend's garage. Ask your friend to use Friends, then Send your garage."],
  full: [`Tempatnya penuh, paling banyak ${cat.PALS} teman. Hapus satu dulu.`, `There is room for ${cat.PALS} friends at most. Remove one first.`],
};

/** S34. Your garage as a file for a friend, and the garages friends sent you. */
export function FriendsWindow({ tab = "garages", onClose, onVisit }: { tab?: "garages" | "contacts"; onClose: () => void; onVisit: (id: string) => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), saver = useSaver(), toast = useToast(), input = useRef<HTMLInputElement>(null), [bad, setBad] = useState<keyof typeof problems | null>(null), [asking, setAsking] = useState<string | null>(null);
  const [card] = useState(() => state.card || uid()), file = () => new File([makeVisit({ ...state, card }, Date.now())], `garasi-${state.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "teman"}.txt`, { type: "text/plain" });
  // A text file is what phones agree to pass on to a chat app.
  const [canShare] = useState(() => typeof window !== "undefined" && !("claude" in window) && matchMedia("(pointer: coarse)").matches && !!navigator.canShare?.({ files: [new File(["x"], "x.txt", { type: "text/plain" })] }));
  const failed = () => toast({ tone: "error", title: t("Filenya belum jadi", "The file was not made"), detail: t("Coba lagi, atau buka game di browser lain.", "Try again, or open the game in another browser.") });
  const send = async (how: "share" | "save") => {
    const f = file();
    try { if (how === "share") await navigator.share({ files: [f] }); else await saver!.save({ filename: f.name, data: f }); } catch (e) { const x = e as { code?: unknown; name?: string }; if (x?.code !== "declined" && x?.name !== "AbortError") failed(); return; }
    if (await act("shareGarage", { card }, "share")) toast({ tone: "reward", title: t("File garasi dibuat", "Your garage file is ready"), detail: how === "save" ? t(`Kirim ${f.name} ke temanmu lewat chat atau email.`, `Send ${f.name} to your friend by chat or email.`) : t("Temanmu membukanya lewat tombol rumah, lalu Teman.", "Your friend opens it with the house button, then Friends.") });
  };
  const open = async (f?: File) => {
    if (!f) return; let got: ReturnType<typeof readVisit> = null; try { if (f.size <= BIGGEST * 7) got = readVisit(await f.text()); } catch {}
    if (!got || got === "backup") return setBad(got ? "backup" : "bad"); const pal = got, had = state.pals.some((p) => p.id === pal.id); if (!had && state.pals.length >= cat.PALS) return setBad("full");
    setBad(null); if (!(await act("keepPal", { pal }, "keep"))) return;
    toast({ tone: "reward", title: had ? t(`Garasi ${pal.name} diperbarui`, `${pal.name}'s garage is up to date`) : t(`Garasi ${pal.name} dibuka`, `${pal.name}'s garage is open`) }); onVisit(pal.id);
  };
  const garages = (<>
      <section aria-labelledby="send" className="rounded-md border-2 border-accent bg-accent-soft p-3">
        <h3 id="send" className="wide flex items-center gap-2 text-lg text-accent"><Send aria-hidden className="size-5" />{t("Kirim garasimu", "Send your garage")}</h3>
        <p className="mt-1">{t("Buat file kecil berisi garasimu, lalu kirim ke teman lewat chat. Temanmu bisa melihat-lihat, tetapi tidak bisa mengubah apa pun.", "Make a small file of your garage and send it to a friend by chat. Your friend can look around but cannot change anything.")}</p>
        <p className="mt-1 text-sm text-muted">{t("Isinya nama pemain, avatar, level, ruangan, serta mobil dan barang yang dipajang. Koin, gems, progres, dan livery dari gambarmu sendiri tidak ikut.", "It holds your player name, avatar, level, room, and the cars and items on show. Your coins, gems, progress and liveries from your own pictures stay out of it.")}</p>
        <div className="mt-3 flex flex-wrap gap-2">{canShare && <Button loading={pending === "share"} onClick={() => send("share")}><Share2 aria-hidden className="size-5" />{t("Kirim ke teman", "Send to a friend")}</Button>}
          <Button variant={canShare ? "secondary" : "primary"} disabled={!saver} loading={pending === "share"} onClick={() => send("save")}><Download aria-hidden className="size-5" />{t("Simpan file", "Save the file")}</Button></div>
        {saver === null && !canShare && <p className="mt-2 text-sm">{t("Halaman ini tidak bisa menyimpan file. Buka game di browser untuk mengirim garasimu.", "This page cannot save files. Open the game in a browser to send your garage.")}</p>}
      </section>
      <section aria-labelledby="pals" className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 id="pals" className="wide text-lg">{t(`Garasi teman (${state.pals.length} dari ${cat.PALS})`, `Friends' garages (${state.pals.length} of ${cat.PALS})`)}</h3>
          <input ref={input} type="file" hidden accept=".txt,.json,text/plain,application/json" aria-label={t("File garasi teman", "A friend's garage file")} onChange={(e) => { open(e.target.files?.[0]); e.target.value = ""; }} />
          <Button variant="secondary" loading={pending === "keep"} onClick={() => input.current!.click()}><FolderOpen aria-hidden className="size-5" />{t("Buka file teman", "Open a friend's file")}</Button></div>
        {bad && <p role="alert" className="mt-2 flex items-start gap-1.5 text-sm text-danger"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />{t(...problems[bad])}</p>}
        {state.pals.length ? <ul className="mt-2 divide-y divide-line">{state.pals.map((p) => (
          <li key={p.id} aria-label={p.name} className="flex flex-wrap items-center gap-3 py-2"><Avatar look={p.avatar} crop="face" className="size-13 shrink-0 rounded-pill bg-sky" />
            <div className="min-w-0 grow basis-40"><p className="font-bold break-all">{p.name}</p><p className="text-sm text-muted">Level {p.level}, {t(...holds(p))}</p><p className="text-sm text-muted">{t("Dikirim", "Sent")} {sentOn(p, lang)}</p></div>
            {asking === p.id ? <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold">{t("Hapus garasi ini?", "Remove this garage?")}</span><Button size="sm" variant="secondary" onClick={() => setAsking(null)}>{t("Batal", "Cancel")}</Button><Button size="sm" variant="danger" loading={pending === "drop"} onClick={async () => { if (await act("dropPal", { id: p.id }, "drop")) { setAsking(null); setBad(null); } }}>{t("Hapus", "Remove")}</Button></div>
              : <div className="flex gap-2"><Button size="sm" aria-label={t(`Kunjungi ${p.name}`, `Visit ${p.name}`)} onClick={() => onVisit(p.id)}>{t("Kunjungi", "Visit")}</Button><Button size="sm" variant="ghost" aria-label={t(`Hapus ${p.name}`, `Remove ${p.name}`)} onClick={() => setAsking(p.id)}><Trash2 aria-hidden className="size-5" /></Button></div>}</li>))}</ul>
          : <EmptyState icon={Users} title={t("Belum ada garasi teman", "No friends' garages yet")}>{t("Minta temanmu mengirim file garasinya, lalu buka di sini.", "Ask a friend for their garage file, then open it here.")}</EmptyState>}
      </section></>);
  return <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Teman", "Friends")} defaultTab={tab} tabs={[{ value: "garages", label: t("Garasi teman", "Friends' garages"), content: garages }, { value: "contacts", label: t(`Kontak Teman (${state.phone.list.length})`, `Contacts (${state.phone.list.length})`), content: <Contacts onVisit={onVisit} /> }]} />;
}
