"use client";
import clsx from "clsx";
import { CircleAlert, FolderOpen, Music, SkipForward, Trash2, Volume1, Volume2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CassetteIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import { useLang } from "@/game/i18n";
import { clock, SONGS, SONG_SIZE } from "@/game/songs";
import { addSongs, chooseSound, dropSong, nextSong, useSongs, useSoundChoice, type SongTrouble } from "@/game/sound";

const reasons: Record<SongTrouble, [string, string]> = {
  kind: ["bukan lagu yang bisa diputar browser ini. Coba file MP3 lain.", "is not a song this browser can play. Try another MP3 file."],
  big: [`terlalu besar. Paling besar ${SONG_SIZE / 1e6} MB.`, `is too large. The limit is ${SONG_SIZE / 1e6} MB.`],
  full: [`tidak muat, daftarnya sudah berisi ${SONGS} lagu. Hapus satu dulu.`, `does not fit, the list already has ${SONGS} songs. Remove one first.`],
  room: ["tidak bisa disimpan. Ruang browser mungkin penuh, atau kamu memakai mode penyamaran.", "could not be kept. The browser may be out of room, or this is a private window."],
};

/** S45. The player's own songs in place of the tunes of the game. */
export function MusicWindow({ onClose }: { onClose: () => void }) {
  const { t } = useLang(), sound = useSoundChoice(), songs = useSongs(), toast = useToast(), input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false), [trouble, setTrouble] = useState<{ name: string; why: SongTrouble }[]>([]);
  const now = songs?.find((s) => s.id === sound.song), list = songs ?? [], full = list.length >= SONGS;
  const pick = async (files: File[]) => {
    if (!files.length) return; setBusy(true); setTrouble([]);
    try { const r = await addSongs(files); setTrouble(r.trouble); if (r.added) toast({ tone: "reward", title: r.added === 1 ? t("Lagumu masuk ke game", "Your song is in the game") : t(`${r.added} lagu masuk ke game`, `${r.added} songs are in the game`), detail: t("Lagunya langsung diputar. Saat balapan, musik berhenti sebentar.", "It plays right away, and pauses during a race.") }); } finally { setBusy(false); }
  };
  const drop = async (id: string) => { try { await dropSong(id); } catch { toast({ tone: "error", title: t("Lagu belum terhapus", "The song was not removed"), detail: t("Coba lagi sebentar.", "Try again in a moment.") }); } };
  const row = "relative flex min-h-13 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md border-2 border-line bg-surface px-3 py-1.5 select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={t("Lagu game", "Game music")}>
      <section aria-label={t("Sedang diputar", "Now playing")} className="gloss-blue on-hud flex items-center gap-3 rounded-lg border-3 border-hud p-3 text-on-hud">
        <CassetteIcon className={clsx("w-24 shrink-0 short:w-18", !sound.music && "[&_.animate-spin]:[animation:none]")} />
        <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{sound.music ? t("Sedang diputar", "Now playing") : t("Musik sedang mati", "The music is off")}</p>
          <p className="line-clamp-2 leading-5 font-bold wrap-anywhere">{now?.name ?? t("Lagu bawaan game", "The game's own tunes")}</p></div>
        {!sound.music ? <Button size="sm" variant="secondary" onClick={() => chooseSound({ music: true })}>{t("Nyalakan", "Turn on")}</Button>
          : now && list.length > 1 && <button type="button" onClick={nextSong} aria-label={t("Lagu berikutnya", "Next song")} className="gloss-plain grid size-11 shrink-0 place-items-center rounded-pill text-accent"><SkipForward aria-hidden className="size-5" fill="currentColor" /></button>}
      </section>
      <input ref={input} type="file" hidden multiple accept="audio/mpeg,audio/*,.mp3" aria-label={t("File lagu", "Song files")} onChange={(e) => { pick([...(e.target.files ?? [])]); e.target.value = ""; }} />
      <Button className="mt-3 w-full" disabled={full || !songs} loading={busy} onClick={() => input.current!.click()}><FolderOpen aria-hidden className="size-5" />{t("Pilih MP3 dari perangkat", "Pick an MP3 from your device")}</Button>
      {trouble.length > 0 && <ul role="alert" className="mt-2 space-y-1">{trouble.map((x, i) => <li key={i} className="flex items-start gap-1.5 text-sm text-danger"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" /><span className="min-w-0 wrap-anywhere"><strong>{x.name}</strong> {t(...reasons[x.why])}</span></li>)}</ul>}
      <p className="mt-2 text-sm text-muted">{full ? t(`Daftarnya penuh, ${SONGS} lagu. Hapus satu untuk menambah lagi.`, `The list is full with ${SONGS} songs. Remove one to add another.`) : t("Boleh pilih beberapa sekaligus. Lagunya hanya disimpan di browser ini dan tidak dikirim ke mana pun.", "You can pick several at once. The songs stay in this browser only and are sent nowhere.")}</p>

      <fieldset className="mt-4"><legend className="wide mb-1.5 text-base">{t("Pilih lagu", "Choose a song")}</legend>
        <div className="space-y-2">
          <label className={row}><input type="radio" name="song" className="size-5 shrink-0 accent-accent" checked={!sound.song} onChange={() => chooseSound({ song: null, music: true })} /><Music aria-hidden className="size-5 shrink-0 text-accent" /><span className="font-bold">{t("Lagu bawaan game", "The game's own tunes")}</span></label>
          {list.map((s) => <div key={s.id} className="flex items-center gap-2">
            <label className={row}><input type="radio" name="song" className="size-5 shrink-0 accent-accent" checked={sound.song === s.id} onChange={() => chooseSound({ song: s.id, music: true })} />
              <span className="line-clamp-2 min-w-0 flex-1 leading-5 font-bold wrap-anywhere">{s.name}</span>{s.seconds > 0 && <span className="shrink-0 text-sm text-muted">{clock(s.seconds)}</span>}</label>
            <button type="button" onClick={() => drop(s.id)} aria-label={t(`Hapus lagu ${s.name}`, `Remove the song ${s.name}`)} className="grid size-11 shrink-0 place-items-center rounded-md border-2 border-line text-danger hover:border-danger"><Trash2 aria-hidden className="size-5" /></button></div>)}
        </div></fieldset>
      {list.length > 0 && <><label className="mt-4 block"><span className="flex justify-between text-sm font-semibold"><span>{t("Keras lagu", "Song volume")}</span><span aria-hidden className="text-muted">{sound.volume}%</span></span>
        <span className="flex items-center gap-2"><Volume1 aria-hidden className="size-5 shrink-0 text-accent" /><input type="range" min={0} max={100} step={5} value={sound.volume} onChange={(e) => chooseSound({ volume: Number(e.target.value) })} className="h-9 w-full cursor-pointer accent-accent" /><Volume2 aria-hidden className="size-5 shrink-0 text-accent" /></span></label>
        <p className="mt-2 text-sm text-muted">{t("Lagumu diputar bergantian. Menghapus lagu di sini tidak menghapus filenya di perangkatmu. Lagu tidak ikut dalam file cadangan.", "Your songs play one after another. Removing one here does not delete the file on your device. Songs are not part of a backup.")}</p></>}
    </GameWindow>
  );
}
