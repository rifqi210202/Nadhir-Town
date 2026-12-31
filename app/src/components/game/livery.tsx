"use client";
import clsx from "clsx";
import { Check, CircleAlert, Download, ImageUp, Lock, RotateCw, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { GameWindow } from "@/components/ui/game-window";
import { pattern } from "@/components/ui/livery-net";
import { useToast } from "@/components/ui/toast";
import { useSaver } from "@/components/ui/use-saver";
import * as cat from "@/game/catalog";
import type { OwnedCar, State } from "@/game/engine";
import { uid, useLang, type Text } from "@/game/i18n";
import { pictureIds } from "@/game/profile";
import { labelOf, LIMITS, liveries, ownWord, PRINTS, readOwn, type Own, type Way } from "@/game/livery";
import { pictures } from "@/game/pictures";
import { useGame } from "@/game/store";
import { readPicture } from "./livery-file";

const none = cat.STANDARD_RIM;
/** What a livery is called: ours by its name, the player's by the name of the file. */
export function liveryName(state: Pick<State, "prints">, word?: string): Text {
  if (!word || word === none) return ["Tanpa livery", "No livery"]; const own = readOwn(word); if (!own) return liveries.find((l) => l.id === word)!.name;
  const name = state.prints.find((p) => p.id === own.picture)?.name ?? "Livery"; return [name, name];
}
const fresh = (picture: string, way: Way = "wrap"): Own => ({ picture, way, size: 100, right: 0, down: 0, mirrored: false });
/** The way a picture lies on this car, or else on another one, or else over everything. A drawing on a pattern has only one way. */
export function wordFor({ cars, prints }: Pick<State, "cars" | "prints">, picture: string, car: string) {
  if (prints.find((p) => p.id === picture)?.net) return ownWord(fresh(picture, "net"));
  const words = [...cars].sort((a, b) => Number(b.id === car) - Number(a.id === car)).flatMap((c) => (c.fit?.livery ? [c.fit.livery] : [])); return words.find((w) => readOwn(w)?.picture === picture) ?? ownWord(fresh(picture));
}
const wayNames: [Way, Text, Text][] = [
  ["wrap", ["Seluruh mobil", "Whole car"], ["Gambar menutupi seluruh bodi", "The picture covers the whole body"]], ["sides", ["Kedua sisi", "Both sides"], ["Hanya di sisi kanan dan kiri", "Only on the right and left side"]],
  ["sticker", ["Stiker", "Sticker"], ["Di pintu dan kap mesin", "On the doors and the hood"]], 
];
const card = "relative flex cursor-pointer select-none flex-col items-center gap-1 rounded-md border-2 border-line bg-surface px-1 py-2 text-center shadow-card hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

/** S44. Ready-made liveries on one tab, pictures from the device on the other. Trying on is free. */
export function LiveryWindow({ car, own: start, onClose }: { car: string; /** Opens on the player's own pictures. */ own?: boolean; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast(), saver = useSaver(), input = useRef<HTMLInputElement>(null), top = useRef<HTMLDivElement>(null);
  const c = state.cars.find((x) => x.id === car), worn = c?.fit?.livery ?? none, [pick, setPick] = useState(worn), [behind, setBehind] = useState(false), [tab, setTab] = useState(start || readOwn(worn) ? "own" : "ready"), [busy, setBusy] = useState<"read" | "one" | "all" | null>(null), [bad, setBad] = useState<Text | null>(null), [asking, setAsking] = useState<string | null>(null);
  // A slider says a lot in a second. The car waits until it is quiet for a moment.
  const [shown, setShown] = useState(pick); useEffect(() => { const w = setTimeout(() => setShown(pick), 90); return () => clearTimeout(w); }, [pick]);
  if (!c) return null;
  const name = cat.carModel(c.model).name, mine = readOwn(pick), flat = mine?.way === "net" || mine?.way === "template", ready = liveries.find((l) => l.id === pick), bought = !ready || state.liveries.includes(ready.id), money = ready?.credits ? "credits" : "coins", price = ready?.credits ?? ready?.coins ?? 0, locked = !bought && state.level < ready!.level, short = !bought && state[money] < price;
  const fit = async (word = pick) => { if (await act("fitLivery", { car, livery: word }, `livery-${word}`)) setPick(word); };
  const set = (x: Partial<Own>) => setPick(ownWord({ ...mine!, ...x })), full = state.prints.length >= PRINTS;
  const upload = async (file?: File) => {
    if (!file) return; setBad(null); setBusy("read"); const id = uid();
    try {
      const got = await readPicture(file, c.model); try { pictures.put(id, got.data); } catch { throw new Error("room"); }
      const word = ownWord(fresh(id, got.net ? "net" : got.clear ? "sides" : "wrap"));
      if (!(await act("addPrint", { car, print: { id, name: labelOf(file.name) }, livery: word }, "print"))) { pictures.keep(pictureIds(state)); return; }
      setPick(word); setShown(word); setBehind(false); top.current?.scrollIntoView({ block: "start" }); toast({ tone: "reward", title: t(`Livery menempel di ${name}`, `The livery is on your ${name}`), detail: got.net ? t("Livery ini pas juga di mobil lain.", "It fits your other cars too.") : t("Atur letaknya kalau belum pas.", "Move it around if it is not right yet.") });
    } catch (e) {
      const why = (e as Error).message; if (!["kind", "big", "room"].includes(why)) console.warn(e);
      setBad(why === "big" ? ["Gambarnya terlalu besar. Pakai yang di bawah 25 MB.", "The picture is too large. Use one below 25 MB."] : why === "room" ? ["Ruang penyimpanan browser penuh. Hapus satu livery buatanmu, lalu coba lagi.", "The storage of the browser is full. Remove one of your liveries and try again."] : ["File ini bukan gambar PNG atau JPG, atau isinya rusak.", "This file is not a PNG or JPG picture, or it is damaged."]);
    } finally { setBusy(null); }
  };
  const drop = async (id: string) => { if (!(await act("dropPrint", { id }, "drop-print"))) return; pictures.keep(pictureIds(state).filter((x) => x !== id)); setAsking(null); if (mine?.picture === id) { const w = readOwn(worn)?.picture === id ? none : worn; setPick(w); setShown(w); } };
  const save = async (all: boolean) => {
    setBusy(all ? "all" : "one");
    try {
      const data = await pattern(all ? null : c.model, { right: t("SISI KANAN", "RIGHT SIDE"), left: t("SISI KIRI", "LEFT SIDE"), top: t("TENGAH: KAP DAN ATAP", "MIDDLE: HOOD AND ROOF"), nose: t("DEPAN", "FRONT"), tail: t("BELAKANG", "BACK"), safe: t("HIJAU: AMAN UNTUK TULISAN", "GREEN: SAFE FOR TEXT") });
      await saver!.save({ filename: `${t("pola-livery", "livery-pattern")}-${all ? t("semua-mobil", "all-cars") : c.model}.png`, data });
    } catch (e) { if ((e as { code?: string })?.code !== "declined") { console.warn(e); toast({ tone: "error", title: t("Pola belum tersimpan", "The pattern was not saved"), detail: t("Coba lagi, atau buka game di browser lain.", "Try again, or open the game in another browser.") }); } } finally { setBusy(null); }
  };

  const preview = <div ref={top} className="z-10 max-md:sticky max-md:-top-4 max-md:-mt-4 max-md:bg-surface max-md:pt-4 max-md:pb-2 short:static! short:mt-0! short:pt-0! md:relative">
    <CarStage tall model={c.model} paint={c.paint} rim={c.rim} fit={{ ...c.fit, livery: shown }} view={behind ? "rear" : "show"} label={t(`Pratinjau ${name}, ${liveryName(state, pick)[0]}`, `Preview of ${name}, ${liveryName(state, pick)[1]}`)} className="rounded-md" carClass="max-w-46 md:max-w-none short:max-w-38!" />
    <Button size="sm" variant="secondary" className="absolute right-2 bottom-2 max-md:w-11 max-md:px-0" aria-label={behind ? t("Lihat dari depan", "See the front") : t("Lihat dari belakang", "See the back")} onClick={() => setBehind(!behind)}><RotateCw aria-hidden className="size-4" /><span className="max-md:hidden">{behind ? t("Lihat depan", "Front") : t("Lihat belakang", "Back")}</span></Button></div>;
  const face = (word: string) => <span className="block w-full max-w-28 overflow-hidden rounded-sm"><CarSprite small model={c.model} paint={c.paint} rim={c.rim} fit={{ ...c.fit, livery: word }} className="-mt-[8%] -mb-[10%]" /></span>;
  const on = <><Check aria-hidden className="size-4 text-success" strokeWidth={3} />{t("Dipakai", "On")}</>;
  const layout = "items-start gap-4 max-md:space-y-4 md:grid md:grid-cols-2 short:grid short:grid-cols-2 short:space-y-0";

  const shelf = <div className={layout}><div className="max-md:contents md:sticky md:-top-4 md:-mt-4 md:pt-4 short:sticky short:-top-3 short:block">{preview}</div>
    <fieldset className="grid grid-cols-3 gap-1.5 md:gap-2"><legend className="sr-only">{t("Pilih livery", "Pick a livery")}</legend>
      {[{ id: none, name: ["Tanpa livery", "No livery"] as const, level: 1, coins: 0, credits: 0 }, ...liveries].map((l) => { const has = l.id === none || state.liveries.includes(l.id), lock = !has && state.level < l.level; return (
        <label key={l.id} className={card}><input type="radio" name="livery" className="sr-only max-md:scroll-mt-56 short:scroll-mt-16" checked={pick === l.id} onChange={() => setPick(l.id)} /><span className={clsx("w-full", lock && "opacity-60")}>{face(l.id)}</span><span className="text-sm leading-4 font-bold">{t(...l.name)}</span>
          <span className="mt-auto flex min-h-5 items-center gap-1 text-sm font-semibold text-muted">{l.id === worn ? on : has ? (l.id === none ? t("Gratis", "Free") : t("Punya", "Owned")) : lock ? <><Lock aria-hidden className="size-4" />Level {l.level}</> : <Price amount={l.credits ?? l.coins ?? 0} currency={l.credits ? "credits" : "coins"} className="text-sm" />}</span></label>); })}
    </fieldset></div>;

  const slider = (id: "size" | "right" | "down", label: string, [min, max]: readonly [number, number]) => <label className="block"><span className="flex justify-between text-sm font-semibold"><span>{label}</span><span aria-hidden className="text-muted">{mine![id]}%</span></span><input type="range" min={min} max={max} step={id === "size" ? 5 : 2} value={mine![id]} onChange={(e) => set({ [id]: Number(e.target.value) })} className="h-9 max-md:scroll-mt-64 short:scroll-mt-16 w-full cursor-pointer accent-accent" /></label>;
  const studio = <div className={layout}>
    <div className="max-md:space-y-3 md:sticky md:-top-4 md:-mt-4 md:space-y-3 md:pt-4 max-md:contents short:sticky short:-top-3 short:block short:space-y-2">{preview}
      <div className="grid grid-cols-2 gap-2"><input ref={input} type="file" hidden accept="image/png,image/jpeg,.png,.jpg,.jpeg" aria-label={t("Gambar livery", "Livery picture")} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        <Button className="col-span-2" disabled={full} loading={busy === "read" || pending === "print"} onClick={() => input.current!.click()}><ImageUp aria-hidden className="size-5" />{t("Unggah gambar", "Upload a picture")}</Button>
        <Button className="px-2! max-[24rem]:[&_svg]:hidden" variant="secondary" disabled={!saver} loading={busy === "one"} onClick={() => save(false)}><Download aria-hidden className="size-5" />{t("Pola mobil ini", "This car")}</Button>
        <Button className="px-2! max-[24rem]:[&_svg]:hidden" variant="secondary" disabled={!saver} loading={busy === "all"} onClick={() => save(true)}><Download aria-hidden className="size-5" />{t("Pola universal", "All cars")}</Button></div>
      {bad && <p role="alert" className="flex items-start gap-1.5 text-sm text-danger"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />{t(...bad)}</p>}
      <p className="text-sm text-muted">{full ? t(`Tempatnya penuh, paling banyak ${PRINTS} gambar. Hapus satu dulu untuk mengunggah lagi.`, `There is room for ${PRINTS} pictures. Remove one to upload another.`) : t("Pilih gambar PNG atau JPG dari perangkatmu, dan livery langsung menempel di mobil ini. Gratis. Gambar di atas pola pas di semua mobil. Gambarnya hanya disimpan di browser ini.", "Pick a PNG or JPG from your device and it goes straight onto this car. It is free. A drawing on a pattern fits all cars. The picture stays in this browser only.")}</p></div>
    <div className="space-y-4 max-md:pt-1">
      {mine?.way === "net" && <p className="flex items-start gap-1.5 text-sm font-semibold"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={3} />{t("Gambar ini dibuat di atas pola, jadi letaknya sudah pas di semua mobil.", "This picture was made on a pattern, so it already fits all cars.")}</p>}
      {mine && !flat && <section aria-labelledby="place"><h3 id="place" className="wide text-lg text-accent">{t("Atur letaknya", "Place it")}</h3>
        <fieldset className="mt-1 grid grid-cols-2 gap-1.5"><legend className="sr-only">{t("Cara menempel", "How it lies on the car")}</legend>{wayNames.map(([way, label, note]) => <label key={way} className="relative cursor-pointer rounded-md border-2 border-line px-2.5 py-1.5 select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-accent relative"><input type="radio" name="way" className="sr-only max-md:scroll-mt-64 short:scroll-mt-16" checked={mine.way === way} onChange={() => set({ way, size: 100, right: 0, down: 0 })} /><span className="block font-bold">{t(...label)}</span><span className="block text-sm leading-4 text-muted">{t(...note)}</span></label>)}</fieldset>
        <div className="mt-2">{slider("size", t("Ukuran", "Size"), LIMITS.size)}{slider("right", t("Geser ke samping", "Move sideways"), LIMITS.move)}{slider("down", t("Geser ke atas atau bawah", "Move up or down"), LIMITS.move)}
          <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><input type="checkbox" className="size-5 accent-accent max-md:scroll-mt-64 short:scroll-mt-16" checked={mine.mirrored} onChange={(e) => set({ mirrored: e.target.checked })} />{t("Balik gambar di sisi kiri", "Mirror the picture on the left side")}</label></div></section>}
      <section aria-labelledby="prints"><h3 id="prints" className="wide text-lg text-accent">{t(`Livery buatanku (${state.prints.length} dari ${PRINTS})`, `My liveries (${state.prints.length} of ${PRINTS})`)}</h3>
        {state.prints.length ? <ul className="mt-1 grid grid-cols-3 gap-1.5 md:gap-2">{state.prints.map((p) => { const word = mine?.picture === p.id ? pick : wordFor(state, p.id, car), here = readOwn(worn)?.picture === p.id; return (
          <li key={p.id} className="flex flex-col"><label className={clsx(card, "grow")}><input type="radio" name="print" className="sr-only max-md:scroll-mt-56 short:scroll-mt-16" checked={mine?.picture === p.id} onChange={() => setPick(wordFor(state, p.id, car))} />{face(mine?.picture === p.id ? shown === pick ? word : shown : word)}<span className="w-full text-sm leading-4 font-bold break-words">{p.name}</span>{here && <span className="mt-auto flex items-center gap-1 text-sm font-semibold text-muted">{on}</span>}{!pictures.get(p.id) && <span className="text-sm text-danger">{t("Gambarnya hilang", "Picture is missing")}</span>}</label>
            {asking === p.id ? <span className="mt-1 grid gap-1"><Button size="sm" variant="danger" loading={pending === "drop-print"} onClick={() => drop(p.id)}>{t("Hapus", "Remove")}</Button><Button size="sm" variant="secondary" onClick={() => setAsking(null)}>{t("Batal", "Cancel")}</Button></span>
              : <Button size="sm" variant="ghost" aria-label={t(`Hapus ${p.name}`, `Remove ${p.name}`)} onClick={() => setAsking(p.id)}><Trash2 aria-hidden className="size-4" /></Button>}</li>); })}</ul>
          : <p className="mt-1 text-sm text-muted">{t("Belum ada. Unggah gambar pertamamu.", "None yet. Upload your first picture.")}</p>}</section>
    </div></div>;

  const same = pick === worn, tag = `livery-${pick}`, moved = !same && mine && readOwn(worn)?.picture === mine.picture;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(`Livery ${name}`, `Livery for ${name}`)} defaultTab={tab} onTab={(v) => { setTab(v); setPick(worn); setShown(worn); setAsking(null); setBad(null); }}
      tabs={[{ value: "ready", label: t("Koleksi", "Collection"), content: shelf }, { value: "own", label: t("Buatanku", "My own"), content: studio }]}
      footer={<>
        <p role="status" className="mr-auto flex items-center gap-2 font-semibold select-none">{same ? <><Check aria-hidden className="size-5 text-success" strokeWidth={3} />{worn === none ? t("Tanpa livery", "No livery") : t(`${liveryName(state, worn)[0]} terpasang`, `${liveryName(state, worn)[1]} is on`)}</> : moved ? t("Letaknya belum disimpan", "The new place is not saved") : bought ? t("Sudah milikmu", "Already yours") : <Price amount={price} currency={money} />}</p>
        {tab === "own" && same && worn !== none ? <Button variant="secondary" loading={pending === `livery-${none}`} onClick={() => fit(none)}>{t("Lepas livery", "Take it off")}</Button>
        : <Button confirm disabled={same || locked || short} loading={pending === tag} onClick={() => fit()}>{same ? t("Sedang dipakai", "On the car") : pick === none ? t("Lepas livery", "Take it off") : moved ? t("Simpan letaknya", "Save the place") : locked ? t(`Terbuka di level ${ready!.level}`, `Opens at level ${ready!.level}`) : short ? (money === "coins" ? t("Koin kurang", "Not enough coins") : t("Gems kurang", "Not enough gems")) : bought ? t("Pasang", "Put it on") : t("Beli dan pasang", "Buy and put on")}</Button>}
      </>} />
  );
}
