"use client";
import clsx from "clsx";
import { Camera, Check, Download, Images, Minus, Plus, RotateCcw, RotateCw, Share2, WifiOff } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Car3D, type CarCamera } from "@/components/ui/car-3d";
import { CarSprite } from "@/components/ui/car-sprite";
import { EmptyState } from "@/components/ui/empty-state";
import { GameWindow } from "@/components/ui/game-window";
import { useSaver } from "@/components/ui/use-saver";
import { ALBUM, page, pagesReady, pageState, filled, photoPlaces, placeName, type Shot } from "@/game/album";
import { photos, shrink, type Photo } from "@/game/album-shelf";
import * as cat from "@/game/catalog";
import { footprint, lotSize, sideways, type OwnedCar, type State } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { depthSort, iso, SPRITE, TILE } from "@/game/iso";
import { useGame } from "@/game/store";
import type { PlaceId } from "@/game/story";
import { climateNow } from "@/game/climate";
import { lightOf, partAt, skyChoice } from "@/game/daytime";
import { seasonOn } from "@/game/season";
import { AlbumTab, fileName, PagesTab } from "./album";
import { lookOf } from "./climate-looks";
import { StillWeather } from "./weather";
import { Festive } from "./festive";
import { BayPad, ItemArt, Shell, Town, WALL_PX } from "./art";
import { drawPlate, drawTown, shapes, skies, takeCarPhoto, takePhoto, type Frame, type Mood, type PhotoLayer, type PhotoShape } from "./photo";
import { picture } from "./race-street";
import { customer, facing } from "./scene";

const forms = [["square", "Persegi", "Square", "size-4"], ["story", "Cerita", "Story", "h-5 w-3"], ["wide", "Lebar", "Wide", "h-3 w-5"]] as const;
const moods = [["day", "Siang", "Day"], ["dusk", "Senja", "Dusk"], ["night", "Malam", "Night"]] as const;
const ring = "has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";
const pick = `relative flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-md border-2 border-line bg-surface px-1.5 text-sm font-bold shadow-card select-none hover:border-accent ${ring}`;
/** How high the picture may be. The parent sets --photo. */
const HIGH = "min(var(--photo), 380px)";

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
    const run = cat.item(i.item).kind === "bay" && s.runs.find((r) => r.bay === id); if (run) out.push(car(customer(run.id), x, y, w, d, sideways(i.place!) ? 90 : 0));
  }
  return out;
}


/** What the camera shows is ready, and `take` makes the photo of it. */
type View = { ready: (on: boolean) => void; take: RefObject<(() => Promise<Blob>) | null> };
const Waiting = () => { const { t } = useLang(); return <p role="status" className="text-muted">{t("Menyiapkan kamera", "Setting up the camera")}</p>; };
const Broken = ({ onAgain }: { onAgain: () => void }) => { const { t } = useLang(); return <EmptyState icon={WifiOff} title={t("Fotonya belum jadi", "The photo didn't work")} action={<Button size="sm" variant="secondary" onClick={onAgain}>{t("Coba lagi", "Try again")}</Button>}>{t("Ada gambar yang belum termuat. Periksa koneksimu.", "Some pictures did not load. Check your connection.")}</EmptyState>; };

/** The whole garage. It is drawn on the side, and the preview is the photo itself. */
function GarageView({ state, shape, mood, me, name, line, ready: tell, take }: View & { state: State; shape: PhotoShape; mood: Mood; me: boolean; name: string; line: string }) {
  const { t, lang } = useLang(), [photo, setPhoto] = useState<{ key: string; blob: Blob; url: string } | null>(null), [broken, setBroken] = useState(false), [again, setAgain] = useState(0), stage = useRef<HTMLDivElement>(null);
  const [season] = useState(() => seasonOn(Date.now())?.season.id), [climate] = useState(() => climateNow(Date.now()).climate.id);
  const n = lotSize(state), layers = useMemo(() => stack(state), [state]), key = [shape, mood, me, lang, again].join(), ready = photo?.key === key;
  const frame = useMemo((): Frame => {                     // the garage with its driveway, above the name plate
    const [W, H] = shapes[shape], unit = Math.min(W, H) / 1080, left = n * 2 * TILE + 50, high = WALL_PX + n * TILE + 70, k = Math.min((W - 40 * unit) / left, (H - 290 * unit) / high), w = W / k, h = H / k;
    return { x: -w / 2, y: -WALL_PX - 10 + high / 2 - (h - (200 * unit) / k) / 2, w, h };
  }, [shape, n]);
  useEffect(() => {
    let on = true; setBroken(false);
    const svg = (id: string) => stage.current!.querySelector<SVGSVGElement>(`[data-layer="${id}"]`)!, a = n + 2.6, lamp = (x: number, y: number) => { const p = iso(x, y); return { x: p.x + 23, y: p.y - 98 }; };
    const list: PhotoLayer[] = [{ svg: svg("town"), town: true }, { svg: svg("shell") }, ...layers.map((l, i): PhotoLayer => ("items" in l ? { svg: svg(`${i}`) } : l)), ...(me ? [{ svg: svg("me") }] : [])];
    takePhoto({ ground: lookOf(climate).mown, shape, frame, layers: list, mood, name, line, lamps: [lamp(-2, a - 0.4), lamp(a - 0.4, -2)] }).then((blob) => { if (on) setPhoto({ key, blob, url: URL.createObjectURL(blob) }); }, (e) => { console.warn("photo", e); if (on) setBroken(true); });
    return () => { on = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const url = photo?.url; useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  useEffect(() => { take.current = async () => photo!.blob; tell(ready && !broken); });
  const box = { viewBox: `${frame.x} ${frame.y} ${frame.w} ${frame.h}`, width: frame.w, height: frame.h }, stand = iso(n / 2 - 1, n + 1.1);
  return (
    <><div ref={stage} aria-hidden className="pointer-events-none fixed top-0 left-0 size-0 overflow-hidden opacity-0">
        <svg data-layer="town" {...box}><Town n={n} climate={climate} /><StillWeather climate={climate} box={frame} /></svg>
        <svg data-layer="shell" {...box}><Shell sky={mood} n={n} floor={state.room.floor} wall={state.room.wall} name={state.names.garage ?? state.name} door={state.stickers.door} />{season && <Festive n={n} season={season} name={state.names.garage ?? state.name} />}{state.items.filter((i) => cat.item(i.item).kind === "bay" && i.place).map((i) => { const p = iso(i.place!.x, i.place!.y); return <g key={i.id} transform={`translate(${p.x} ${p.y})`}><BayPad item={i.item} {...footprint(cat.item(i.item), i.place!)} /></g>; })}</svg>
        {layers.map((l, i) => "items" in l && <svg key={i} data-layer={i} {...box}>{l.items.map((x) => { const p = iso(x.x, x.y); return <g key={x.id} transform={`translate(${p.x} ${p.y})`}><ItemArt item={x.item} turn={x.turn} /></g>; })}</svg>)}
        <svg data-layer="me" {...box}><svg x={stand.x - 32} y={stand.y - 90} width={64} height={96}><Avatar look={state.avatar} /></svg></svg>
      </div>
      {broken ? <Broken onAgain={() => setAgain((x) => x + 1)} /> : photo ? <Print src={photo.url} alt={t(`Foto ${name}. ${line}.`, `Photo of ${name}. ${line}.`)} className={clsx("transition-opacity", !ready && "opacity-60")} /> : <Waiting />}</>
  );
}
const Print = ({ src, alt, className }: { src: string; alt: string; className?: string }) => <img src={src} alt={alt} style={{ maxHeight: `calc(${HIGH} - 16px)` }} className={clsx("max-w-full rounded-sm border-4 border-surface shadow-pop", className)} />;

/** One car in a town of the story. The town lies behind it, the car itself is in 3D, and the photo puts both together. */
function TownView({ state, shape, me, car, place, name, line, ready: tell, take, camera, onSolid }: View & { /** Whether the car can be turned here. */ onSolid: (on: boolean) => void; state: State; shape: PhotoShape; me: boolean; car: OwnedCar; place: PlaceId; name: string; line: string; camera: RefObject<CarCamera | null> }) {
  const { t } = useLang(), back = useRef<HTMLCanvasElement>(null), front = useRef<HTMLCanvasElement>(null), avatar = useRef<HTMLSpanElement>(null), [drawn, setDrawn] = useState(""), [solid, setSolid] = useState<boolean | null>(null), [broken, setBroken] = useState(false), [again, setAgain] = useState(0);
  const key = [shape, place, me, name, line, again].join("|"), look = { model: car.model, paint: car.paint, rim: car.rim, fit: car.fit }, [W, H] = shapes[shape];
  useEffect(() => {
    // Drawn on the side first, so a slow town never covers the one that was picked after it.
    let on = true; setBroken(false); const a = document.createElement("canvas"), b = document.createElement("canvas"), put = (to: HTMLCanvasElement, c: HTMLCanvasElement) => { to.width = c.width; to.height = c.height; to.getContext("2d")!.drawImage(c, 0, 0); };
    Promise.all([drawTown(a, { place, shape, me: me ? avatar.current!.querySelector("svg") : null }), drawPlate(b, shape, name, line)]).then(() => { if (on && back.current && front.current) { put(back.current, a); put(front.current, b); setDrawn(key); } }, (e) => { console.warn("photo", e); if (on) setBroken(true); });
    return () => { on = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { take.current = () => takeCarPhoto({ shape, town: back.current!, plate: front.current!, car: camera.current?.photo(W, H) ?? look }); tell(drawn === key && solid !== null && !broken); });
  if (broken) return <Broken onAgain={() => setAgain((x) => x + 1)} />;
  return (
    <div data-town={drawn === key ? place : undefined} className="relative overflow-hidden rounded-sm border-4 border-surface bg-sky shadow-pop" style={{ aspectRatio: `${W} / ${H}`, width: `min(100%, calc((${HIGH} - 16px) * ${W / H}))`, containerType: "size" }}>
      <span ref={avatar} aria-hidden className="pointer-events-none absolute size-0 overflow-hidden opacity-0"><Avatar look={state.avatar} /></span>
      <canvas ref={back} aria-hidden className="absolute inset-0 size-full" />
      <Car3D inspect camera={camera} onCamera={(on) => { setSolid(on); onSolid(on); }} look={look} name={name} />
      <canvas ref={front} role="img" aria-label={t(`Foto ${name}. ${line}.`, `Photo of ${name}. ${line}.`)} className="pointer-events-none absolute inset-0 size-full" />
    </div>
  );
}

const tool = "gloss-plain grid size-11 place-items-center rounded-pill text-accent hover:brightness-97";
type Taken = { id: string; blob: Blob; url: string; alt: string; file: string; pages: string[]; kept: "yes" | "full" | "no" | null };

/** The first tab: aim, take the photo, and it goes into the album. */
function CameraTab({ bar, live, have, onKept, onAlbum, onPages }: { bar: HTMLElement | null; live: State; /** How many photos there are. */ have: number; onKept: () => void; onAlbum: () => void; onPages: () => void }) {
  const { act, pending } = useGame(), { t } = useLang(), [state] = useState(live), saver = useSaver();
  const [kind, setKind] = useState<Shot["kind"]>("garage"), [shape, setShape] = useState<PhotoShape>("square"), [mood, setMood] = useState<Mood>(() => { const c = skyChoice(); return lightOf(c === "auto" ? partAt(new Date().getHours()) : c); }), [me, setMe] = useState(true), [chosen, setChosen] = useState(() => (state.cars.find((c) => c.id === state.profile.car) ?? state.cars[0]).id), [place, setPlace] = useState<PlaceId>("city");
  const [ready, setReady] = useState(false), [solid, setSolid] = useState(true), [taken, setTaken] = useState<Taken | null>(null), [note, setNote] = useState<"saved" | "failed" | null>(null), take = useRef<(() => Promise<Blob>) | null>(null), camera = useRef<CarCamera | null>(null), busy = useRef(false), told = useRef<HTMLParagraphElement>(null);
  const car = state.cars.find((c) => c.id === chosen)!, model = cat.carModel(car.model).name, garage = t(`Garasi ${state.name}`, `${state.name}'s Garage`), cars = state.cars.filter((c) => c.place).length, town = t(...placeName(place));
  const [name, line] = kind === "garage" ? [garage, t(`Level ${state.level}, ${cars} mobil`, `Level ${state.level}, ${cars} ${cars === 1 ? "car" : "cars"}`)] : [model, `${town}, ${garage}`], tell = useCallback((on: boolean) => setReady(on), []);
  const id = taken?.id; useEffect(() => { if (id) told.current?.focus(); }, [id]);
  const url = taken?.url; useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const shoot = async () => {
    if (busy.current) return; busy.current = true;
    try {
      const shot: Shot = kind === "garage" ? { kind, shape, mood, me } : { kind, shape, me, car: car.id, place }, id = `photo-${uid()}`, blob = await take.current!(), out = await act("snap", { id, shot }, "snap"); if (!out) return;
      const next: Taken = { id, blob, url: URL.createObjectURL(blob), alt: t(`Foto ${name}. ${line}.`, `Photo of ${name}. ${line}.`), file: fileName({ shot, model: car.model, garage: state.name }, t), pages: out.pages ?? [], kept: null }; setTaken(next); setNote(null);
      const photo: Omit<Photo, "small"> = { id, at: Date.now(), shot, ...(kind === "car" && { model: car.model }), garage: state.name, level: state.level, words: "", star: false, file: blob };
      const kept = await shrink(blob).then((small) => photos.add({ ...photo, small })).then(() => "yes" as const, (e: Error) => { if (e?.message === "full") return "full" as const; console.warn(e); return "no" as const; });
      setTaken((x) => (x?.id === id ? { ...x, kept } : x)); if (kept === "yes") onKept();
    } finally { busy.current = false; }
  };
  const inside = typeof window !== "undefined" && "claude" in window, file = useMemo(() => (taken ? new File([taken.blob], taken.file, { type: "image/jpeg" }) : null), [taken]), canShare = !inside && !!file && !!navigator.canShare?.({ files: [file] });
  const save = () => saver!.save({ filename: taken!.file, data: taken!.blob }).then(() => setNote("saved"), (e: { code?: string }) => { if (e?.code !== "declined") setNote("failed"); });
  const radios = <T extends string>(legend: string, group: string, list: readonly { id: T; label: string; art: ReactNode }[], on: T, set: (x: T) => void) => <fieldset><legend className="wide mb-1.5 text-base">{legend}</legend><div className={clsx("grid gap-2", list.length === 2 ? "grid-cols-2" : "grid-cols-3")}>{list.map((x) => <label key={x.id} className={pick}><input type="radio" name={group} className="sr-only max-md:scroll-mt-80 short:scroll-mt-16" checked={on === x.id} onChange={() => set(x.id)} />{x.art}{x.label}</label>)}</div></fieldset>;
  return (
    <>
      {bar && createPortal(taken ? <>
        <p ref={told} tabIndex={-1} role="status" className="mr-auto flex items-center gap-1.5 font-semibold outline-none max-sm:w-full">{note === "failed" || !saver ? t("Tekan lama atau klik kanan fotonya untuk menyimpan.", "Press and hold or right-click the photo to save it.") : <><Check aria-hidden className="size-5 text-success" strokeWidth={3} />{note === "saved" ? t("Foto tersimpan", "Photo saved") : taken.kept === "yes" ? t("Masuk ke album", "Added to the album") : t("Fotonya jadi", "Got it")}</>}</p>
        <Button variant="ghost" onClick={() => setTaken(null)}>{t("Foto lagi", "Take another")}</Button>
        {canShare && <Button variant="secondary" onClick={() => { navigator.share({ files: [file!] }).catch(() => {}); }}><Share2 aria-hidden className="size-5" />{t("Bagikan", "Share")}</Button>}
        {saver && <Button onClick={save}><Download aria-hidden className="size-5" />{t("Simpan", "Save")}</Button>}
      </> : <Button className="ml-auto" disabled={!ready} loading={pending === "snap"} onClick={shoot}><Camera aria-hidden className="size-5" />{t("Jepret", "Take photo")}</Button>, bar)}
      <div className={clsx("gap-4", !taken && "max-md:space-y-3 md:grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] short:grid short:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] short:space-y-0")}>
        <div className="sticky top-0 z-10 grid place-items-center self-start rounded-md bg-surface-sunken p-2 [--photo:32dvh] md:[--photo:52dvh] short:[--photo:57dvh]" style={{ height: HIGH }}>
          {taken ? <Print src={taken.url} alt={taken.alt} className="anim-pop" />
            : kind === "garage" ? <GarageView key="garage" {...{ state, shape, mood, me, name, line, take }} ready={tell} /> : <TownView key="car" {...{ state, shape, me, car, place, name, line, take, camera }} ready={tell} onSolid={setSolid} />}
        </div>
        {taken ? <div className="mt-3 space-y-2">
          {taken.kept && taken.kept !== "yes" && <p role="alert" className="rounded-md bg-cta/20 px-3 py-2 font-semibold">{taken.kept === "full" ? t(`Albumnya penuh, ${ALBUM.room} foto. Hapus beberapa foto di album, atau simpan foto ini ke perangkatmu.`, `The album is full with ${ALBUM.room} photos. Delete some in the album, or save this one to your device.`) : t("Browser ini tidak bisa menyimpan foto ke album. Simpan fotonya ke perangkatmu.", "This browser cannot keep photos in the album. Save the photo to your device.")}</p>}
          {taken.pages.length > 0 && <ul aria-label={t("Halaman hadiah", "Reward pages")} className="flex flex-wrap gap-2">{taken.pages.map((x) => { const p = page(x), full = pageState(live, p) !== "open"; return <li key={x} data-filled={x} className={clsx("flex items-center gap-1.5 rounded-pill border-2 px-3 py-1 text-sm font-bold", full ? "border-success bg-surface text-success" : "border-line")}>{full && <Check aria-hidden className="size-4" strokeWidth={3.5} />}{t(...p.name)} {filled(live, p)}/{p.slots.length}</li>; })}</ul>}
          <div className="flex flex-wrap gap-2">{have > 0 && <Button size="sm" variant="secondary" onClick={onAlbum}><Images aria-hidden className="size-4.5" />{t("Lihat album", "See the album")}</Button>}{pagesReady(live) > 0 && <Button size="sm" onClick={onPages}>{t("Ambil hadiah halaman", "Collect a page reward")}</Button>}</div>
        </div> : <div className="min-w-0 space-y-3">
          {radios(t("Yang difoto", "Photo of"), "kind", [{ id: "garage" as const, label: t("Garasi", "Garage"), art: null }, { id: "car" as const, label: t("Satu mobil", "One car"), art: null }], kind, (x) => { setReady(false); setKind(x); })}
          {kind === "car" && <>
            {solid && <div role="group" aria-label={t("Sudut mobil", "Angle of the car")} className="flex flex-wrap items-center gap-x-2 gap-y-1"><p className="grow basis-28 text-sm leading-4 text-muted">{t("Geser mobilnya untuk memutar.", "Drag the car to turn it.")}</p><div className="flex gap-1.5">
              <button type="button" className={tool} aria-label={t("Putar ke kiri", "Turn left")} onClick={() => camera.current?.turn(-30)}><RotateCcw aria-hidden className="size-5" strokeWidth={2.5} /></button><button type="button" className={tool} aria-label={t("Putar ke kanan", "Turn right")} onClick={() => camera.current?.turn(30)}><RotateCw aria-hidden className="size-5" strokeWidth={2.5} /></button>
              <button type="button" className={tool} aria-label={t("Perkecil", "Zoom out")} onClick={() => camera.current?.closer(1 / 1.2)}><Minus aria-hidden className="size-5" strokeWidth={3} /></button><button type="button" className={tool} aria-label={t("Perbesar", "Zoom in")} onClick={() => camera.current?.closer(1.2)}><Plus aria-hidden className="size-5" strokeWidth={3} /></button></div></div>}
            {state.cars.length > 1 && <fieldset className="min-w-0"><legend className="wide mb-1 text-base">{t("Mobil", "Car")}</legend><div className="flex gap-2 overflow-x-auto p-1">{state.cars.map((c) => <label key={c.id} title={cat.carModel(c.model).name} className={clsx("relative w-20 shrink-0 cursor-pointer rounded-md border-3 border-line bg-linear-to-b from-sky to-surface", ring)}><input type="radio" name="photo-car" className="sr-only max-md:scroll-mt-80 short:scroll-mt-16" checked={c.id === chosen} onChange={() => setChosen(c.id)} /><CarSprite small model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} label={cat.carModel(c.model).name} className="-my-1" /></label>)}</div></fieldset>}
            <fieldset className="min-w-0"><legend className="wide mb-1 text-base">{t("Tempat", "Place")}</legend><div className="flex gap-2 overflow-x-auto p-1">{photoPlaces.map((x) => <label key={x} data-place={x} className={clsx("relative w-24 shrink-0 cursor-pointer overflow-hidden rounded-md border-3 border-line bg-surface text-center", ring)}><input type="radio" name="photo-place" className="sr-only max-md:scroll-mt-80 short:scroll-mt-16" checked={x === place} onChange={() => setPlace(x)} /><span aria-hidden className="block h-12 bg-cover bg-center" style={{ backgroundImage: picture(`${x}-card`) }} /><span className="block truncate px-1 text-xs leading-5 font-bold">{t(...placeName(x))}</span></label>)}</div></fieldset></>}
          {radios(t("Bentuk", "Shape"), "shape", forms.map(([id, a, b, size]) => ({ id, label: t(a, b), art: <span aria-hidden className={clsx("shrink-0 rounded-sm border-2 border-current max-sm:hidden md:hidden lg:block", size)} /> })), shape, setShape)}
          {kind === "garage" && radios(t("Suasana", "Mood"), "mood", moods.map(([id, a, b]) => ({ id, label: t(a, b), art: <span aria-hidden style={{ background: skies[id] }} className="size-5 shrink-0 rounded-pill max-sm:hidden md:hidden lg:block" /> })), mood, setMood)}
          <label className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><input type="checkbox" checked={me} onChange={(e) => setMe(e.target.checked)} className="size-5 accent-accent" />{t("Avatarku ikut difoto", "Put my avatar in the photo")}</label>
        </div>}
      </div>
    </>
  );
}

type Tab = "camera" | "album" | "pages";
/** S26. The camera, the album with every photo, and the pages that pay when they are full. Photos are made here and sent nowhere. */
export function PhotoWindow({ onClose }: { onClose: () => void }) {
  const { state } = useGame(), { t } = useLang(), [tab, setTab] = useState<Tab>("camera"), [bar, setBar] = useState<HTMLElement | null>(null), [list, setList] = useState<Photo[] | "none" | null>(null), [foot, setFoot] = useState(false), ready = pagesReady(state);
  const load = useCallback(() => photos.all().then(setList, (e) => { console.warn(e); setList("none"); }), []); useEffect(() => { load(); }, [load]);
  const n = Array.isArray(list) ? list.length : 0;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Foto dan album", "Photos and album")} tab={tab} onTab={(x) => { setFoot(false); setTab(x as Tab); }}
      footer={tab === "camera" || foot ? <div ref={setBar} className="contents" /> : undefined}
      tabs={[
        { value: "camera", label: t("Kamera", "Camera"), content: <CameraTab bar={bar} live={state} have={n} onKept={load} onAlbum={() => setTab("album")} onPages={() => setTab("pages")} /> },
        { value: "album", label: n ? `Album (${n})` : "Album", content: <AlbumTab bar={bar} list={list} onChange={load} onFoot={setFoot} onCamera={() => setTab("camera")} /> },
        { value: "pages", label: ready ? t(`Halaman hadiah · ${ready}`, `Reward pages · ${ready}`) : t("Halaman hadiah", "Reward pages"), content: <PagesTab list={Array.isArray(list) ? list : []} onCamera={() => setTab("camera")} /> },
      ]} />
  );
}
