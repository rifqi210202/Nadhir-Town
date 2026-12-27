"use client";
import clsx from "clsx";
import { Camera, Check, ChevronLeft, ChevronRight, Download, Images, LayoutGrid, Share2, Star, Trash2, UserRound, WifiOff } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { formatAmount } from "@/components/ui/format";
import { useToast } from "@/components/ui/toast";
import { useSaver } from "@/components/ui/use-saver";
import { ALBUM, filled, pages, pageState, photoIn, placeName, type Page } from "@/game/album";
import { photos, type Photo } from "@/game/album-shelf";
import * as cat from "@/game/catalog";
import { useLang, type Text } from "@/game/i18n";
import { useGame } from "@/game/store";
import { faceTrouble, wearFace } from "./photo-file";

type T = (id: string, en: string) => string;
const moodNames: Record<string, Text> = { day: ["siang", "by day"], dusk: ["senja", "at dusk"], night: ["malam", "at night"] };
/** What the photo is of, in the language of now. */
export function photoTitle({ shot, model, garage }: Pick<Photo, "shot" | "model" | "garage">, t: T) {
  if (shot.kind === "garage") return t(`Garasi ${garage}, ${moodNames[shot.mood][0]}`, `${garage}'s Garage ${moodNames[shot.mood][1]}`);
  const name = model ? cat.carModel(model).name : t("Mobil", "Car"), [a, b] = placeName(shot.place); return t(`${name} di ${a}`, `${name} in ${b}`);
}
export function fileName(p: Pick<Photo, "shot" | "model" | "garage">, t: T) {
  const word = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return p.shot.kind === "garage" ? `garasi-${word(p.garage) || "gembul"}.jpg` : `${word(`${p.model ?? "mobil"} ${t(...placeName(p.shot.place))}`)}.jpg`;
}
/** A picture that is not a file of the game. Its address is given back when it goes. */
function Pic({ file, alt, className }: { file: Blob; alt: string; className?: string }) {
  const [url, setUrl] = useState<string>(); useEffect(() => { const x = URL.createObjectURL(file); setUrl(x); return () => URL.revokeObjectURL(x); }, [file]);
  return url ? <img src={url} alt={alt} className={className} /> : <span className={className} />;
}
/** Laid down by hand, so never quite straight. */
const tilt = (id: string) => ((id.charCodeAt(id.length - 1) + id.charCodeAt(id.length - 2)) % 5) - 2;
const Tape = () => <span aria-hidden className="absolute -top-2 left-1/2 z-10 h-4 w-12 -translate-x-1/2 -rotate-3 rounded-[2px] bg-coins/70 shadow-card" />;

const filters = [["all", "Semua", "All"], ["garage", "Garasi", "Garage"], ["car", "Mobil", "Cars"], ["star", "Favorit", "Favorites"]] as const;
type Filter = (typeof filters)[number][0];
const fits = (p: Photo, f: Filter) => f === "all" || (f === "star" ? p.star : p.shot.kind === f);

const deed = "flex min-h-11 items-center justify-center gap-1.5 rounded-md border-2 border-line bg-surface px-2 text-sm font-bold hover:border-accent aria-pressed:border-cta-edge aria-pressed:bg-coins/25";
/** S77. The album: every photo as a print stuck on the page, with a filter. */
export function AlbumTab({ list, bar, onChange, onFoot, onCamera }: { list: Photo[] | "none" | null; bar: HTMLElement | null; onChange: () => Promise<unknown>; /** Shows the bar at the bottom, or takes it away. */ onFoot: (on: boolean) => void; onCamera: () => void }) {
  const { t } = useLang(), [filter, setFilter] = useState<Filter>("all"), [open, setOpen] = useState<string | null>(null), [last, setLast] = useState<string | null>(null), all = Array.isArray(list) ? list : [], shown = all.filter((p) => fits(p, filter)), i = shown.findIndex((p) => p.id === open);
  const go = (id: string | null) => { if (!id) setLast(open); setOpen(id); onFoot(!!id); };
  useEffect(() => { if (!open && last) document.querySelector<HTMLElement>(`[data-photo="${last}"]`)?.focus(); }, [open, last]);
  if (list === null) return <p role="status" className="py-10 text-center text-muted">{t("Membuka album", "Opening the album")}</p>;
  if (list === "none") return <EmptyState icon={WifiOff} title={t("Album tidak bisa dibuka", "The album cannot be opened")}>{t("Browser ini tidak mengizinkan game menyimpan foto. Coba browser lain, atau keluar dari mode penyamaran.", "This browser does not let the game keep photos. Try another browser, or leave private browsing.")}</EmptyState>;
  if (!all.length) return <EmptyState icon={Images} title={t("Albummu masih kosong", "Your album is still empty")} action={<Button onClick={onCamera}><Camera aria-hidden className="size-5" />{t("Buka kamera", "Open the camera")}</Button>}>{t("Setiap foto yang kamu jepret otomatis masuk ke sini.", "Every photo you take lands here by itself.")}</EmptyState>;
  const p = shown[i]; if (p) return <OnePhoto key={p.id} p={p} bar={bar} n={i + 1} of={shown.length} onStep={(d) => go(shown[(i + d + shown.length) % shown.length].id)} onChange={onChange} onBack={() => go(null)} onGone={() => { const next = shown[i + 1] ?? shown[i - 1]; go(next?.id ?? null); }} />;
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label={t("Tampilkan", "Show")} className="flex flex-wrap gap-1.5">{filters.map(([id, a, b]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={clsx("h-11 rounded-pill border-2 px-4 text-sm font-bold short:h-9", filter === id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-accent hover:border-accent")}>{t(a, b)}</button>)}</div>
        <p className="text-sm text-muted">{t(`${all.length} dari ${ALBUM.room} foto`, `${all.length} of ${ALBUM.room} photos`)}</p>
      </div>
      {shown.length ? <ul aria-label={t("Foto", "Photos")} className="grid grid-cols-2 gap-x-4 gap-y-6 rounded-lg border-3 border-line bg-accent-soft bg-[radial-gradient(circle,rgb(255_255_255/.75)_1.5px,transparent_2px)] bg-size-[18px_18px] px-4 py-6 sm:grid-cols-3 md:grid-cols-4 short:grid-cols-5">{shown.map((x) => { const title = photoTitle(x, t); return (
        <li key={x.id} className="relative transition-transform hover:z-10 hover:scale-104" style={{ rotate: `${tilt(x.id)}deg` }}><Tape />
          <button type="button" data-photo={x.id} aria-label={x.star ? t(`${title}, favorit`, `${title}, favorite`) : title} onClick={() => go(x.id)} className="block w-full rounded-[3px] bg-surface p-1.5 pb-2 text-center shadow-pop">
            <Pic file={x.small} alt="" className="block aspect-square w-full bg-surface-sunken object-cover object-[50%_60%]" /><span className="mt-1.5 line-clamp-2 min-h-8 text-xs leading-4 font-bold">{x.words || title}</span></button>
          {x.star && <Star aria-hidden className="absolute right-2.5 bottom-12 size-6 fill-coins text-cta-edge" />}</li>); })}</ul>
        : <p className="rounded-md bg-surface-sunken px-4 py-8 text-center text-muted">{filter === "star" ? t("Belum ada favorit. Buka satu foto, lalu ketuk bintangnya.", "No favorites yet. Open a photo and tap its star.") : t("Belum ada foto jenis ini.", "No photos of this kind yet.")}</p>}
      <p className="mt-3 text-sm text-muted">{t("Foto hanya ada di browser ini dan tidak ikut dalam file cadangan. Simpan foto yang penting ke perangkatmu.", "Photos are only in this browser and are not part of a backup. Save the important ones to your device.")}</p>
    </>
  );
}

/** S78. One photo: words, a star, the profile photo, sharing, saving and deleting. */
function OnePhoto({ p, n, of, bar, onStep, onChange, onBack, onGone }: { p: Photo; n: number; of: number; bar: HTMLElement | null; onStep: (d: number) => void; onChange: () => Promise<unknown>; onBack: () => void; onGone: () => void }) {
  const { state, act } = useGame(), { t, lang } = useLang(), toast = useToast(), saver = useSaver(), [words, setWords] = useState(p.words), [asking, setAsking] = useState(false), [busy, setBusy] = useState(false), title = photoTitle(p, t), name = fileName(p, t);
  const sorry = () => toast({ tone: "error", title: t("Perubahannya belum tersimpan", "The change was not saved"), detail: t("Coba lagi sebentar.", "Try again in a moment.") });
  const change = async (more: Partial<Photo>) => { try { await photos.change({ ...p, ...more }); await onChange(); } catch (e) { console.warn(e); sorry(); } };
  const write = () => { const x = words.trim().slice(0, ALBUM.words); if (x !== p.words) change({ words: x }); };
  const drop = async () => { try { await photos.drop(p.id); onGone(); await onChange(); } catch (e) { console.warn(e); sorry(); } };
  const face = async () => { setBusy(true); const why = await wearFace(p.file, state, (picture) => act("ownPhoto", { picture }, "own-photo"), 0.6); setBusy(false); if (!why) toast({ tone: "reward", title: t("Foto profil diganti", "Your photo was changed") }); else if (why !== "no") toast({ tone: "error", title: t(faceTrouble[why][0], faceTrouble[why][1]) }); };
  const save = () => saver!.save({ filename: name, data: p.file }).then(() => toast({ tone: "reward", title: t("Foto tersimpan", "Photo saved") }), (e: { code?: string }) => { if (e?.code !== "declined") toast({ tone: "error", title: t("Fotonya belum tersimpan", "The photo was not saved"), detail: t("Tekan lama atau klik kanan fotonya untuk menyimpan.", "Press and hold or right-click the photo to save it.") }); });
  const file = useMemo(() => new File([p.file], name, { type: "image/jpeg" }), [p.file, name]), canShare = !("claude" in window) && !!navigator.canShare?.({ files: [file] });
  useEffect(() => { const key = (e: KeyboardEvent) => { if (of < 2 || (e.target as Element).closest?.("input")) return; if (e.key === "ArrowLeft") onStep(-1); else if (e.key === "ArrowRight") onStep(1); }; addEventListener("keydown", key); return () => removeEventListener("keydown", key); });
  const date = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "long" }).format(p.at), arrow = "gloss-plain grid size-11 place-items-center rounded-pill text-accent";
  return (
    <>
      {bar && createPortal(<><Button variant="ghost" className="mr-auto" onClick={onBack}><LayoutGrid aria-hidden className="size-5" />{t("Semua foto", "All photos")}</Button>
        {of > 1 && <div className="flex items-center gap-2"><button type="button" className={arrow} aria-label={t("Foto sebelumnya", "Previous photo")} onClick={() => onStep(-1)}><ChevronLeft aria-hidden strokeWidth={3} /></button><span className="text-sm font-bold tabular-nums">{n}/{of}</span><button type="button" className={arrow} aria-label={t("Foto berikutnya", "Next photo")} onClick={() => onStep(1)}><ChevronRight aria-hidden strokeWidth={3} /></button></div>}
        {saver && <Button onClick={save}><Download aria-hidden className="size-5" />{t("Simpan", "Save")}</Button>}</>, bar)}
      <div className="gap-4 max-md:space-y-3 md:grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] short:grid short:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] short:space-y-0">
        <div className="grid place-items-center self-start rounded-md bg-surface-sunken p-2 [--photo:40dvh] md:[--photo:56dvh] short:[--photo:57dvh]"><Pic file={p.file} alt={t(`Foto ${title}`, `Photo of ${title}`)} className="max-h-[calc(min(var(--photo),440px)-16px)] max-w-full rounded-sm border-4 border-surface shadow-pop" /></div>
        <div className="space-y-3">
          <div><h3 className="wide text-lg leading-6">{title}</h3><p className="text-sm text-muted">{date}, {t(`level ${p.level}`, `level ${p.level}`)}</p></div>
          <label className="block text-sm font-semibold">{t("Tulisan di bawah foto", "Words under the photo")}<input value={words} maxLength={ALBUM.words} onChange={(e) => setWords(e.target.value)} onBlur={write} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} placeholder={t("Tulis kenangannya di sini", "Write down the memory")} className="mt-1 h-11 w-full rounded-md border-2 border-line-input bg-surface px-3 text-base font-normal" /></label>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={deed} aria-pressed={p.star} onClick={() => change({ star: !p.star })}><Star aria-hidden className={clsx("size-5", p.star ? "fill-coins text-cta-edge" : "text-accent")} />{t("Favorit", "Favorite")}</button>
            <button type="button" className={deed} disabled={busy} onClick={face}><UserRound aria-hidden className="size-5 text-accent" />{t("Foto profil", "Profile photo")}</button>
            {canShare && <button type="button" className={deed} onClick={() => { navigator.share({ files: [file] }).catch(() => {}); }}><Share2 aria-hidden className="size-5 text-accent" />{t("Bagikan", "Share")}</button>}
            <button type="button" className={clsx(deed, "text-danger hover:border-danger!")} onClick={() => setAsking(true)}><Trash2 aria-hidden className="size-5" />{t("Hapus", "Delete")}</button>
          </div>
          {asking && <div role="alertdialog" aria-label={t("Hapus foto ini?", "Delete this photo?")} className="rounded-md border-2 border-danger p-3"><p className="font-semibold">{t("Hapus foto ini?", "Delete this photo?")}</p><p className="text-sm text-muted">{t("Foto yang sudah dihapus tidak bisa kembali. Halaman hadiah yang sudah terisi tetap terisi.", "A deleted photo cannot come back. Reward pages that it filled stay filled.")}</p><div className="mt-2 flex gap-2"><Button size="sm" variant="secondary" autoFocus onClick={() => setAsking(false)}>{t("Batal", "Cancel")}</Button><Button size="sm" variant="danger" onClick={drop}>{t("Ya, hapus", "Yes, delete")}</Button></div></div>}
        </div>
      </div>
    </>
  );
}

const colors: Record<string, [light: string, deep: string]> = { first: ["#ffb648", "#c9620c"], light: ["#8e7bff", "#3a2f9c"], west: ["#5fd3a0", "#137a55"], east: ["#4cc4e8", "#0f6d96"], crowd: ["#ff8a6b", "#b53722"], climate: ["#8fd25a", "#3f7d1c"], rare: ["#ffd23f", "#a86b00"], feast: ["#ff86b8", "#a8286a"] };
const rank = { ready: 0, open: 1, claimed: 2 };
/** S79. The pages: which photos they ask for, which ones are in, and the reward for a full page. */
export function PagesTab({ list, onCamera }: { list: Photo[]; onCamera: () => void }) {
  const { state } = useGame(), { t } = useLang(), [order] = useState(() => [...pages].sort((a, b) => rank[pageState(state, a)] - rank[pageState(state, b)])), done = pages.filter((p) => pageState(state, p) !== "open").length;
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><p className="min-w-0 flex-1 basis-64">{t(`${done} dari ${pages.length} halaman penuh. Foto barumu menempel sendiri di tempat yang cocok. Kalau semua tempatnya terisi, ambil hadiahnya.`, `${done} of ${pages.length} pages full. A new photo sticks itself wherever it fits. Once every place is filled, collect the reward.`)}</p><Button size="sm" variant="secondary" className="h-11!" onClick={onCamera}><Camera aria-hidden className="size-5" />{t("Buka kamera", "Open the camera")}</Button></div>
      <ul aria-label={t("Halaman album", "Album pages")} className="grid gap-3 md:grid-cols-2 short:grid-cols-2">{order.map((p) => <PageCard key={p.id} p={p} list={list} />)}</ul>
    </>
  );
}
function PageCard({ p, list }: { p: Page; list: Photo[] }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), toast = useToast(), at = pageState(state, p), name = t(...p.name), n = filled(state, p), [light, deep] = colors[p.id], tag = `page-${p.id}`, amount = (x: number) => formatAmount(x, lang);
  const claim = async () => { if (await act("claimPage", { page: p.id }, tag)) toast({ tone: "reward", title: t(`Halaman ${name} penuh!`, `${name}: page full!`), detail: t(`Kamu dapat ${amount(p.coins)} koin, ${p.credits} gems, dan ${p.xp} XP.`, `You got ${amount(p.coins)} coins, ${p.credits} gems and ${p.xp} XP.`) }); };
  return (
    <li data-page={p.id} data-state={at} aria-label={name} className={clsx("flex flex-col overflow-hidden rounded-md border-3 bg-surface shadow-card", at === "ready" ? "border-cta" : at === "claimed" ? "border-success" : "border-line")}>
      <div className="relative px-3 py-2 text-surface" style={{ background: `linear-gradient(rgb(255 255 255 / .28), rgb(255 255 255 / .06) 46%, transparent 47%), linear-gradient(100deg, ${deep} 45%, ${light})` }}><h3 className="wide lettering text-lg leading-6">{name}</h3><p className="pr-10 text-sm leading-4.5 text-shadow-[0_1px_2px_rgb(0_0_0/.6)]">{t(...p.note)}</p>
        {at === "claimed" && <span className="anim-pop absolute top-2 right-2 grid size-8 place-items-center rounded-pill border-2 border-surface bg-success text-on-success"><Check aria-hidden className="size-5" strokeWidth={4} /></span>}</div>
      <ul className="flex grow flex-wrap content-center justify-center gap-2 bg-surface-sunken p-3">{p.slots.map((x) => { const id = photoIn(state, p, x), photo = id && list.find((y) => y.id === id), label = t(...x.name); return (
        <li key={x.id} data-slot={x.id} data-in={id ? "" : undefined} aria-label={`${label}, ${id ? t("sudah", "done") : t("belum", "missing")}`} className={clsx("max-w-28", p.slots.length === 4 ? "w-[calc((100%-1.5rem)/4)]" : "w-[calc((100%-1rem)/3)]")}>
          <div className={clsx("rounded-[3px] p-1 text-center", id ? "bg-surface shadow-card" : "border-2 border-dashed border-line-input")} style={id ? { rotate: `${tilt(id + x.id)}deg` } : undefined}>
            <div className={clsx("grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-[2px]", !id && "text-line-input")}>{photo ? <Pic file={photo.small} alt="" className="size-full object-cover object-[50%_60%]" /> : id ? <span className="grid size-full place-items-center bg-accent-soft text-success"><Check aria-hidden className="size-7" strokeWidth={3.5} /></span> : <Camera aria-hidden className="size-7" />}</div>
            <span aria-hidden className="mt-1 line-clamp-2 grid min-h-7 place-items-center text-xs leading-3.5 font-bold">{label}</span></div></li>); })}</ul>
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 p-2.5"><p className="flex flex-wrap items-center gap-x-2.5"><span className="sr-only">{t("Hadiah", "Reward")}: </span><Price amount={p.coins} currency="coins" /><Price amount={p.credits} currency="credits" /><span className="text-sm font-bold">{p.xp} XP</span></p>
        {at === "ready" ? <Button size="sm" className="h-11!" loading={pending === tag} aria-label={t(`Ambil hadiah halaman ${name}`, `Collect the reward for ${name}`)} onClick={claim}>{t("Ambil", "Collect")}</Button> : at === "claimed" ? <span className="flex items-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={3.5} />{t("Sudah diambil", "Collected")}</span> : <b className="text-sm tabular-nums">{n} {t("dari", "of")} {p.slots.length}</b>}</div>
    </li>
  );
}
