"use client";
import clsx from "clsx";
import { Camera, Check, Download, Share2, WifiOff } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { footprint, lotSize, sideways, type State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { depthSort, iso, SPRITE, TILE } from "@/game/iso";
import { useGame } from "@/game/store";
import { BayPad, ItemArt, Shell, Town, WALL_PX } from "./art";
import { shapes, skies, takePhoto, type Frame, type Mood, type PhotoLayer, type PhotoShape } from "./photo";
import { customer, facing } from "./scene";

const forms = [["square", "Persegi", "Square", "size-4"], ["story", "Cerita", "Story", "h-5 w-3"], ["wide", "Lebar", "Wide", "h-3 w-5"]] as const;
const moods = [["day", "Siang", "Day"], ["dusk", "Senja", "Dusk"], ["night", "Malam", "Night"]] as const;
const pick = "relative flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-md border-2 border-line bg-surface px-1.5 text-sm font-bold shadow-card select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

type Car = Extract<PhotoLayer, { car: unknown }>;
/** Everything in the garage from back to front. Items next to each other share one drawing. */
function stack(s: State): (Car | { items: { id: string; item: string; x: number; y: number; turn: number }[] })[] {
  const car = (look: Car["car"], x: number, y: number, w: number, d: number, turn: 0 | 90 | 180 | 270): Car => { const c = iso(x + w / 2, y + d / 2); return { car: look, ...facing[turn], at: { x: c.x - SPRITE.w / 2, y: c.y - SPRITE.w * SPRITE.ground, w: SPRITE.w, h: SPRITE.w * 0.875 } }; };
  const all = [...s.cars.flatMap((c) => (c.place ? [{ id: c.id, x: c.place.x, y: c.place.y, ...footprint(cat.CAR_SIZE, c.place), c, i: undefined }] : [])), ...s.items.flatMap((i) => (i.place ? [{ id: i.id, x: i.place.x, y: i.place.y, ...footprint(cat.item(i.item), i.place), c: undefined, i }] : []))];
  const out: ReturnType<typeof stack> = [];
  for (const { id } of depthSort(all.map(({ id, x, y, w, d }) => ({ id, x, y, w, d })))) {
    const { c, i, x, y, w, d } = all.find((q) => q.id === id)!;
    if (c) { out.push(car({ model: c.model, paint: c.paint, rim: c.rim, fit: c.fit }, x, y, w, d, c.place!.turn)); continue; }
    const last = out.at(-1), entry = { id, item: i.item, x, y, turn: i.place!.turn }; if (last && "items" in last) last.items.push(entry); else out.push({ items: [entry] });
    const run = i.item === "bay" && s.runs.find((r) => r.bay === id); if (run) out.push(car(customer(run.id), x, y, w, d, sideways(i.place!) ? 90 : 0));
  }
  return out;
}

type Saver = { save: (f: { filename: string; data: Blob }) => Promise<unknown> };
type Host = { use: (name: string) => Promise<Saver | null> };
/** How this page may hand over a file. Inside Claude only through the viewer's own save dialog, elsewhere as a normal download. */
function useSaver() {
  const [saver, setSaver] = useState<Saver | null>(null);
  useEffect(() => {
    let on = true; const host = (window as { claude?: Host }).claude;
    if (host?.use) host.use("downloads").then((x) => { if (on) setSaver(() => x); }, () => {});
    else setSaver({ save: async ({ filename, data }) => { const a = document.createElement("a"), url = URL.createObjectURL(data); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000); } });
    return () => { on = false; };
  }, []);
  return saver;
}

/** S26. Take a picture of the garage, then save or share it. It is drawn here and sent nowhere. */
export function PhotoWindow({ onClose }: { onClose: () => void }) {
  const { state: live, act, pending } = useGame(), { t, lang } = useLang(), [state] = useState(live), saver = useSaver();
  const [shape, setShape] = useState<PhotoShape>("square"), [mood, setMood] = useState<Mood>("day"), [me, setMe] = useState(true), [taken, setTaken] = useState(false), [note, setNote] = useState<"saved" | "failed" | null>(null);
  const [photo, setPhoto] = useState<{ key: string; blob: Blob; url: string } | null>(null), [broken, setBroken] = useState(false), [again, setAgain] = useState(0), stage = useRef<HTMLDivElement>(null), told = useRef<HTMLParagraphElement>(null);
  const n = lotSize(state), layers = useMemo(() => stack(state), [state]), key = [shape, mood, me, lang, again].join(), ready = photo?.key === key;
  const frame = useMemo((): Frame => {                     // the garage with its driveway, above the name plate
    const [W, H] = shapes[shape], unit = Math.min(W, H) / 1080, left = n * 2 * TILE + 50, high = WALL_PX + n * TILE + 70, k = Math.min((W - 40 * unit) / left, (H - 290 * unit) / high), w = W / k, h = H / k;
    return { x: -w / 2, y: -WALL_PX - 10 + high / 2 - (h - (200 * unit) / k) / 2, w, h };
  }, [shape, n]);
  const name = t(`Garasi ${state.name}`, `${state.name}'s Garage`), cars = state.cars.filter((c) => c.place).length, line = t(`Level ${state.level}, ${cars} mobil`, `Level ${state.level}, ${cars} ${cars === 1 ? "car" : "cars"}`);

  useEffect(() => {
    let on = true; setBroken(false);
    const svg = (id: string) => stage.current!.querySelector<SVGSVGElement>(`[data-layer="${id}"]`)!, a = n + 2.6, lamp = (x: number, y: number) => { const p = iso(x, y); return { x: p.x + 23, y: p.y - 98 }; };
    const list: PhotoLayer[] = [{ svg: svg("town"), town: true }, { svg: svg("shell") }, ...layers.map((l, i): PhotoLayer => ("items" in l ? { svg: svg(`${i}`) } : l)), ...(me ? [{ svg: svg("me") }] : [])];
    takePhoto({ shape, frame, layers: list, mood, name, line, lamps: [lamp(-2, a - 0.4), lamp(a - 0.4, -2)] }).then((blob) => { if (on) setPhoto({ key, blob, url: URL.createObjectURL(blob) }); }, (e) => { console.warn("photo", e); if (on) setBroken(true); });
    return () => { on = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const url = photo?.url; useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  useEffect(() => { if (taken) told.current?.focus(); }, [taken]);

  const filename = `garasi-${state.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "gembul"}.jpg`, inside = typeof window !== "undefined" && "claude" in window;
  const file = useMemo(() => (photo ? new File([photo.blob], filename, { type: "image/jpeg" }) : null), [photo, filename]), canShare = !inside && !!file && !!navigator.canShare?.({ files: [file] });
  const shoot = async () => { if (await act("snap", {}, "snap")) { setTaken(true); setNote(null); } };
  const save = () => saver!.save({ filename, data: photo!.blob }).then(() => setNote("saved"), (e: { code?: string }) => { if (e?.code !== "declined") setNote("failed"); });
  const box = { viewBox: `${frame.x} ${frame.y} ${frame.w} ${frame.h}`, width: frame.w, height: frame.h }, stand = iso(n / 2 - 1, n + 1.1);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Foto garasi", "Garage photo")}
      footer={taken ? <>
        <p ref={told} tabIndex={-1} role="status" className="mr-auto flex items-center gap-1.5 font-semibold outline-none">{note === "failed" || !saver ? t("Tekan lama atau klik kanan fotonya untuk menyimpan.", "Press and hold or right-click the photo to save it.") : <><Check aria-hidden className="size-5 text-success" strokeWidth={3} />{note === "saved" ? t("Foto tersimpan", "Photo saved") : t("Fotonya jadi", "Got it")}</>}</p>
        <Button variant="ghost" onClick={() => setTaken(false)}>{t("Foto lagi", "Take another")}</Button>
        {canShare && <Button variant="secondary" onClick={() => { navigator.share({ files: [file!] }).catch(() => {}); }}><Share2 aria-hidden className="size-5" />{t("Bagikan", "Share")}</Button>}
        {saver && <Button onClick={save}><Download aria-hidden className="size-5" />{t("Simpan", "Save")}</Button>}
      </> : <Button className="ml-auto" disabled={!ready} loading={pending === "snap"} onClick={shoot}><Camera aria-hidden className="size-5" />{t("Jepret", "Take photo")}</Button>}>
      <div ref={stage} aria-hidden className="pointer-events-none fixed top-0 left-0 size-0 overflow-hidden opacity-0">
        <svg data-layer="town" {...box}><Town n={n} /></svg>
        <svg data-layer="shell" {...box}><Shell n={n} floor={state.room.floor} wall={state.room.wall} name={state.name} />{state.items.filter((i) => i.item === "bay" && i.place).map((i) => { const p = iso(i.place!.x, i.place!.y); return <g key={i.id} transform={`translate(${p.x} ${p.y})`}><BayPad {...footprint(cat.item(i.item), i.place!)} /></g>; })}</svg>
        {layers.map((l, i) => "items" in l && <svg key={i} data-layer={i} {...box}>{l.items.map((x) => { const p = iso(x.x, x.y); return <g key={x.id} transform={`translate(${p.x} ${p.y})`}><ItemArt item={x.item} turn={x.turn} /></g>; })}</svg>)}
        <svg data-layer="me" {...box}><svg x={stand.x - 32} y={stand.y - 90} width={64} height={96}><Avatar look={state.avatar} /></svg></svg>
      </div>
      <div className={clsx("gap-4", !taken && "max-md:space-y-3 md:grid md:grid-cols-[3fr_2fr]")}>
        <div className="[--photo:36dvh] md:[--photo:46dvh] grid h-[min(var(--photo),380px)] place-items-center rounded-md bg-surface-sunken p-2">
          {broken ? <EmptyState icon={WifiOff} title={t("Fotonya belum jadi", "The photo didn't work")} action={<Button size="sm" variant="secondary" onClick={() => setAgain((x) => x + 1)}>{t("Coba lagi", "Try again")}</Button>}>{t("Ada gambar yang belum termuat. Periksa koneksimu.", "Some pictures did not load. Check your connection.")}</EmptyState>
            : photo ? <img src={photo.url} alt={t(`Foto ${name}. ${line}.`, `Photo of ${name}. ${line}.`)} className={clsx("max-h-[calc(min(var(--photo),380px)-16px)] max-w-full rounded-sm border-4 border-surface shadow-pop transition-opacity", !ready && "opacity-60", taken && "anim-pop")} />
            : <p role="status" className="text-muted">{t("Menyiapkan kamera", "Setting up the camera")}</p>}
        </div>
        {!taken && <div className="space-y-3">
          <fieldset><legend className="wide mb-1.5 text-base">{t("Bentuk", "Shape")}</legend><div className="grid grid-cols-3 gap-2">{forms.map(([id, a, b, size]) => <label key={id} className={pick}><input type="radio" name="shape" className="sr-only" checked={shape === id} onChange={() => setShape(id)} /><span aria-hidden className={clsx("shrink-0 rounded-sm border-2 border-current max-sm:hidden md:hidden lg:block", size)} />{t(a, b)}</label>)}</div></fieldset>
          <fieldset><legend className="wide mb-1.5 text-base">{t("Suasana", "Mood")}</legend><div className="grid grid-cols-3 gap-2">{moods.map(([id, a, b]) => <label key={id} className={pick}><input type="radio" name="mood" className="sr-only" checked={mood === id} onChange={() => setMood(id)} /><span aria-hidden style={{ background: skies[id] }} className="size-5 shrink-0 rounded-pill max-sm:hidden md:hidden lg:block" />{t(a, b)}</label>)}</div></fieldset>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><input type="checkbox" checked={me} onChange={(e) => setMe(e.target.checked)} className="size-5 accent-accent" />{t("Avatarku ikut difoto", "Put my avatar in the photo")}</label>
        </div>}
      </div>
    </GameWindow>
  );
}
