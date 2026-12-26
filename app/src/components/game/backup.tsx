"use client";
import { CircleAlert, Download, FolderOpen } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button, type ButtonProps } from "@/components/ui/button";
import { formatAmount } from "@/components/ui/format";
import { useToast } from "@/components/ui/toast";
import { useSaver } from "@/components/ui/use-saver";
import { api } from "@/game/api";
import type { State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { readBackup, type Backup } from "@/game/save";
import { readVisit } from "@/game/share";

/** A backup is a few kilobytes, plus the pictures of your own liveries. Anything much bigger is some other file. */
const TOO_BIG = 3_500_000;

/** Hands the save to the player as a file. */
export function BackupButton() {
  const { t } = useLang(), saver = useSaver(), toast = useToast(), [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      const { name, text } = await api.backup(), d = new Date(), day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, "0")).join("-");
      const who = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "gembul";
      await saver!.save({ filename: `cadangan-garasi-${who}-${day}.json`, data: new Blob([text], { type: "application/json" }) });
      toast({ tone: "reward", title: t("Cadangan dibuat", "Backup made"), detail: t("Simpan filenya di tempat yang aman.", "Keep the file somewhere safe.") });
    } catch (e) {
      if ((e as { code?: string })?.code !== "declined") toast({ tone: "error", title: t("Cadangan belum tersimpan", "The backup was not saved"), detail: t("Coba lagi, atau buka game di browser lain.", "Try again, or open the game in another browser.") });
    } finally { setBusy(false); }
  };
  return <><Button variant="secondary" disabled={!saver} loading={busy} onClick={save}><Download aria-hidden className="size-5" />{t("Cadangkan", "Back up")}</Button>
    {saver === null && <p className="basis-full text-sm text-muted">{t("Halaman ini tidak bisa menyimpan file. Buka game di browser untuk mencadangkan.", "This page cannot save files. Open the game in a browser to back up.")}</p>}</>;
}

/** Picks a file, shows whose garage is in it, and only then puts it in place. `replaces` is the garage that would be lost. */
export function RestoreButton({ label, replaces, onRestore, ...button }: { label: string; replaces?: State; onRestore: (s: State, pictures?: Record<string, string>) => Promise<boolean> } & Pick<ButtonProps, "variant" | "className">) {
  const { t, lang } = useLang(), input = useRef<HTMLInputElement>(null), [found, setFound] = useState<Backup | null>(null), [bad, setBad] = useState<"file" | "friend" | null>(null), [busy, setBusy] = useState(false);
  // On a phone the card opens below the edge of the screen.
  const card = useRef<HTMLDivElement>(null); useEffect(() => { if (found) { card.current!.scrollIntoView({ block: "nearest" }); card.current!.focus({ preventScroll: true }); } }, [found]);
  const pick = async (file?: File) => {
    if (!file) return;
    let got: Backup | null = null, friend = false; try { if (file.size <= TOO_BIG) { const text = await file.text(); got = readBackup(text, api.now()); friend = !got && typeof readVisit(text) === "object" && readVisit(text) !== null; } } catch {}
    setFound(got); setBad(got ? null : friend ? "friend" : "file");
  };
  // The short wait lets the second half of a double click land on this button, not on what appears behind it.
  const use = async () => { setBusy(true); await new Promise((done) => setTimeout(done, 400)); if (!(await onRestore(found!.state, found!.pictures))) setBusy(false); };
  const about = (s: State) => t(`Level ${s.level}, ${formatAmount(s.coins, lang)} koin, ${s.cars.length} mobil`, `Level ${s.level}, ${formatAmount(s.coins, lang)} coins, ${s.cars.length} ${s.cars.length === 1 ? "car" : "cars"}`);
  return (
    <>
      <input ref={input} type="file" hidden accept=".json,.txt,application/json,text/plain" aria-label={t("File cadangan", "Backup file")} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      {!found && <Button {...button} onClick={() => input.current!.click()}><FolderOpen aria-hidden className="size-5" />{label}</Button>}
      {bad && <p role="alert" className="flex basis-full items-start gap-1.5 text-left text-sm text-danger"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />{bad === "friend" ? t("Ini garasi teman, bukan cadangan. Buka lewat tombol rumah di garasimu, lalu Teman.", "This is a friend's garage, not a backup. Open it with the house button in your garage, then Friends.") : t("File ini bukan cadangan Garasi Gembul, atau isinya rusak.", "This file is not a Garasi Gembul backup, or it is damaged.")}</p>}
      {found && <div ref={card} tabIndex={-1} role="group" aria-label={t("Isi cadangan", "What is in the backup")} className="basis-full scroll-my-4 rounded-md border-2 border-accent bg-accent-soft p-3 text-left outline-none">
        <div className="flex items-center gap-3"><Avatar look={found.state.avatar} crop="face" className="size-12 shrink-0 rounded-pill bg-sky" />
          <div className="min-w-0"><p className="font-bold break-all">{found.state.name}</p><p className="text-sm">{about(found.state)}</p>
            {found.made !== null && <p className="text-sm text-muted">{t("Dicadangkan", "Backed up")} {new Date(found.made).toLocaleString(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>}</div></div>
        {replaces && <p className="mt-2 text-sm"><strong>{t("Garasimu yang sekarang akan diganti", "This replaces your current garage")}</strong> ({about(replaces)}). {t("Cadangkan dulu kalau masih perlu.", "Back it up first if you still need it.")}</p>}
        <div className="mt-3 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => setFound(null)}>{t("Batal", "Cancel")}</Button>
          <Button loading={busy} onClick={use}>{t("Pakai cadangan ini", "Use this backup")}</Button></div>
      </div>}
    </>
  );
}
