"use client";
import { ExclusiveBadge, firstGroup, TireBadge, WheelFilter, wheelShelf, type WheelGroup } from "./wheel-tags";
import clsx from "clsx";
import { Check, ChevronLeft, Clock, ImageUp, Lock } from "lucide-react";
import { Dialog, Tabs } from "radix-ui";
import { useState, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Car3D } from "@/components/ui/car-3d";
import { CarSprite, RimPicture } from "@/components/ui/car-sprite";
import { isLight, parseHex, presets } from "@/components/ui/color-picker";
import { Price } from "@/components/ui/currency";
import { Field } from "@/components/ui/field";
import { formatAmount, formatTime } from "@/components/ui/format";
import { useWindowKeys } from "@/components/ui/game-window";
import { BodyIcon, BookIcon, CarIcon, CoinIcon, ColorWheelIcon, CrateIcon, EngineIcon, GemIcon, GlassIcon, LampIcon, ListIcon, LiveryIcon, PlateIcon, PaintIcon, PaletteIcon, PowerIcon, SpringIcon, TireIcon, WheelIcon, WorkshopIcon } from "@/components/ui/game-icons";
import { LevelGauge } from "@/components/ui/level-gauge";
import { carFacts, drives, seats } from "@/game/car-facts";
import { RarityBadge } from "@/components/ui/rarity-badge";
import { upstairs } from "@/game/loft";
import * as cat from "@/game/catalog";
import { careDue, carPower, carStop, carWorth, sellsFor, tank, tripOf, type OwnedCar, type State } from "@/game/engine";
import { useLang, type Text } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { liveries } from "@/game/livery";
import { readPlate } from "@/game/plates";
import { fleetOf, workTypes } from "@/game/works";
import { useStopText } from "./car-care";
import { WorkTiles } from "./works-window";
import { EngineWork, Pips, tuneIcons } from "./engine-parts";
import { liveryName, wordFor } from "./livery";
import { words, type Kind } from "./parts";
import { classNames } from "./windows";
import { useEnergy } from "./energy";

type Shelf = "paint" | "engine" | Kind;
/** What the player tries on. Nothing is paid until the button under it is pressed. */
type Trial = { kind: Kind | "livery"; id: string } | { kind: "paint"; hex: string } | { kind: "engine"; part: cat.TuneId } | null;
const shelves: [Shelf, ComponentType<{ className?: string }>, Text][] = [["paint", PaintIcon, ["Cat", "Paint"]], ["rims", WheelIcon, words.rims], ["tires", TireIcon, words.tires], ["body", BodyIcon, words.body], ["engine", EngineIcon, ["Mesin", "Engine"]], ["suspension", SpringIcon, words.suspension], ["glass", GlassIcon, words.glass], ["lights", LampIcon, words.lights]];
const slots: cat.Slot[] = ["body", "lights", "tires", "suspension", "glass"];
const where = (s: State, c: OwnedCar): Text => (s.bet.open?.car === c.id ? ["Dipertaruhkan", "At stake"] : tripOf(s, c.id) ? ["Di jalan", "On the road"] : c.place ? ["Di garasi", "In the garage"] : upstairs(s, c.id) ? ["Di lantai 2", "On the second floor"] : ["Di gudang", "In storage"]);
/** Letters that fit beside the car, in shares of the window. */
const fitting = (name: string): CSSProperties => { const n = Math.max(...name.split(" ").map((w) => w.length), Math.ceil(name.length / 2)); return { fontSize: `calc(${Math.min(8.5, 62 / n).toFixed(2)} * var(--u))` }; };

const tile = "flex aspect-square w-full flex-col items-center justify-center gap-0.5 overflow-hidden rounded-md px-1 text-center";
const grid = "grid grid-cols-4 gap-x-2 gap-y-2 md:grid-cols-[repeat(auto-fill,96px)] md:gap-x-3";
const inner = "grid h-11 w-full max-w-13 place-items-center rounded-t-md -outline-offset-3 hover:brightness-110 data-[state=active]:bg-surface";

/** S36. Every car you own on a showroom floor, in 3D, with the workshop and the collection on the panel below. */
export function MyCars({ car, onWork, onClose, onOpen, onLivery, onPlate }: { /** Into the business garage, to this vehicle. */ onWork: (key: string) => void; car?: string; onClose: () => void; /** To upload a picture of your own. */ onLivery: (id: string) => void; onPlate: (id: string) => void; onOpen: (id: string) => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), energy = useEnergy(), now = useNow(5000), say = useStopText(), [pick, setPick] = useState(car ?? state.cars[0].id), own = state.cars.find((c) => c.id === pick) ?? state.cars[0], m = cat.carModel(own.model), facts = carFacts[m.id], stage = cat.tuned(own);
  const [trial, setTrial] = useState<Trial>(null), [mixing, setMixing] = useState<"palette" | "wheel" | "livery" | null>(null), [draft, setDraft] = useState<string | null>(null);
  const [group, setGroup] = useState<{ kind: string; at: WheelGroup } | null>(null);
  const reset = () => { setGroup(null); setTrial(null); setMixing(null); setDraft(null); };
  useWindowKeys(true, (o) => !o && onClose());
  const none = cat.STANDARD_RIM, stock = t("Bawaan", "Standard"), wearing = (kind: Kind | "livery") => (kind === "rims" ? own.rim : own.fit?.[kind]) ?? none;
  const wear = (kind: Kind | "livery", id: string) => (kind === "rims" ? { rim: id, fit: own.fit } : { rim: own.rim, fit: { ...own.fit, [kind]: id } });
  const hex = trial?.kind === "paint" ? trial.hex : own.paint, tried = trial && trial.kind !== "paint" && trial.kind !== "engine" ? wear(trial.kind, trial.id) : { rim: own.rim, fit: own.fit };
  const tuning = trial?.kind === "engine" && !own.work && (own.tune?.[trial.part] ?? 0) < cat.TUNE.max ? { p: cat.tune(trial.part), to: (own.tune?.[trial.part] ?? 0) + 1 } : null;
  const power = tuning ? cat.powerAt(m.id, stage + 1 / cat.TUNE.max) : carPower(own), grade = cat.gradeOf(power), [brand, ...rest] = m.name.split(" "), short = rest.join(" ");
  const xp0 = cat.xpFor(state.level), span = state.level < cat.MAX_LEVEL ? cat.xpFor(state.level + 1) - xp0 : 0, free = state.tutorial === 2;

  /** The line under a tile: what it costs, or the button once it is picked. */
  const below = (o: { on: boolean; mine: boolean; level: number; price: number; gems?: boolean; /** Made for the other kind of car. */ wrong?: boolean; picked: boolean; tag: string; name: string; press: () => void }) => {
    const lock = !o.mine && state.level < o.level, poor = !o.mine && state[o.gems ? "credits" : "coins"] < o.price, Money = o.gems ? GemIcon : CoinIcon;
    return <div className="flex min-h-9 w-full items-center justify-center text-sm font-bold">{o.on ? <span className="flex items-center gap-1 text-success"><Check aria-hidden className="size-4" strokeWidth={3.5} />{t("Dipakai", "On")}</span>
      : o.wrong ? <span className="text-center text-xs leading-3.5 text-muted">{t("Tidak cocok", "Does not fit")}</span>
      : lock ? <span className="flex items-center gap-1 text-muted"><Lock aria-hidden className="size-4" />Level {o.level}</span>
      : o.picked ? (poor ? <span className="leading-4 text-danger">{o.gems ? t("Gems kurang", "Too few gems") : t("Koin kurang", "Too few coins")}</span> : <Button size="sm" className="w-full px-0!" loading={pending === o.tag} onClick={o.press} aria-label={o.mine ? t(`Pasang ${o.name}`, `Fit ${o.name}`) : t(`Beli ${o.name}, ${formatAmount(o.price, lang)} ${o.gems ? "gems" : "koin"}`, `Buy ${o.name}, ${formatAmount(o.price, lang)} ${o.gems ? "gems" : "coins"}`)}>{o.mine ? t("Pasang", "Fit") : <><Money className="-mr-1 size-5" />{formatAmount(o.price, lang)}</>}</Button>)
      : o.mine ? <span className="text-muted">{t("Punya", "Owned")}</span> : <Price amount={o.price} currency={o.gems ? "credits" : "coins"} className="text-sm" />}</div>;
  };
  const Tile = ({ group, checked, onPick, dim, label, full, off, badge, children }: { off?: boolean; badge?: ReactNode; full?: string; group: string; checked: boolean; onPick: () => void; dim?: boolean; label: string; children: ReactNode }) => (
    <label className={clsx(tile, "gloss-plain relative cursor-pointer select-none hover:border-accent has-checked:border-accent has-checked:bg-none has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-accent")}>
      <input type="radio" name={group} aria-label={full} className="sr-only top-4 left-4" disabled={off} checked={checked} onChange={onPick} />{badge && <span className="absolute top-1 left-1 z-10">{badge}</span>}<span className={clsx("grid w-full min-h-0 grow place-items-center overflow-hidden", dim && "opacity-60", badge && "md:pt-2")}>{children}</span><span className="w-full pb-0.5 text-xs leading-3.5 font-bold text-accent">{label}</span></label>);

  const partShelf = (kind: Kind) => {
    const wheel = kind === "rims" || kind === "tires", on = wearing(kind), chosen = trial?.kind === kind ? trial.id : on, has = (id: string) => id === none || !!(kind === "rims" ? own.rims : own.parts)?.includes(id), at = group?.kind === kind ? group.at : firstGroup(kind, own.model);
    const options = [{ id: none, name: ["Bawaan", "Standard"] as const, price: 0, level: 1 }, ...wheelShelf(kind, at)];
    return <div className="min-w-0">{(kind === "rims" || kind === "tires") && <WheelFilter kind={kind} model={own.model} group={at} onPick={(g) => setGroup({ kind, at: g })} tire={kind === "tires" ? chosen : undefined} />}<fieldset className={grid}><legend className="sr-only">{t(...words[kind])}</legend>{options.map((o) => { const tag = `${kind}-${o.id}`, ev = "ev" in o && !!o.ev, wrong = kind === "tires" && o.id !== none && ev !== !!m.isElectric, only = "gems" in o ? o.gems : undefined; return (
      <div key={o.id} className="min-w-0">{Tile({ group: "part", off: wrong, badge: kind === "tires" && o.id !== none ? <TireBadge ev={ev} /> : only ? <ExclusiveBadge small /> : undefined, checked: chosen === o.id, onPick: () => setTrial({ kind, id: o.id }), dim: wrong || (!has(o.id) && state.level < o.level), label: t(...o.name), children: wheel ? <RimPicture rim={(kind === "rims" ? o.id : own.rim) ?? none} tires={kind === "tires" ? o.id : own.fit?.tires} model={own.model} className="size-11 md:size-14" />
        : <CarSprite model={own.model} paint={own.paint} {...wear(kind, o.id)} view={kind === "suspension" ? "side" : "show"} className={clsx("w-full", kind === "lights" ? "origin-[88%_72%] scale-160" : kind === "glass" && "origin-[55%_30%] scale-140")} /> })}
        {below({ on: o.id === on, mine: has(o.id), level: o.level, price: only ?? o.price, gems: !!only, wrong, picked: chosen === o.id, tag, name: t(...o.name), press: async () => { if (await (kind === "rims" ? act("fitRim", { car: own.id, rim: o.id }, tag) : act("fitPart", { car: own.id, slot: kind, part: o.id }, tag))) setTrial(null); } })}</div>); })}</fieldset></div>;
  };
  const engineShelf = <><EngineWork car={own} />{!own.work && <p role="status" className="mb-2 flex min-h-11 items-center gap-2 rounded-md bg-accent-soft px-2.5 py-1 text-sm leading-4.5">{!tuning ? <span>{t("Pilih bagian mesin. Setiap tingkat menambah tenaga, dan mobilnya tetap bisa dipakai selama dikerjakan.", "Pick a part of the engine. Every level adds power, and you can keep driving the car meanwhile.")}</span>
      : <><Clock aria-hidden className="size-5 shrink-0 text-accent" /><span><b>{t(`${tuning.p.name[0]} ke level ${tuning.to}`, `${tuning.p.name[1]} to level ${tuning.to}`)}</b>: <b className="text-success">+{power - carPower(own)} HP</b>, {t("selesai dalam", "done in")} <b>{formatTime(cat.TUNE.ms[tuning.to - 1] / 1000, lang)}</b>. <span className="text-muted">{t(...tuning.p.note)}.</span></span></>}</p>}
    <fieldset className="grid grid-cols-4 gap-2 md:grid-cols-8 short:grid-cols-4"><legend className="sr-only">{t("Mesin", "Engine")}</legend>{cat.tunes.map((p) => { const at = own.tune?.[p.id] ?? 0, Icon = tuneIcons[p.id], max = at === cat.TUNE.max, busy = own.work?.part === p.id, body = <span className="flex h-full flex-col items-center justify-center gap-1"><Icon className="size-10" /><Pips level={at} busy={busy} /></span>; return (
      <div key={p.id} className="min-w-0">{!max && !own.work ? Tile({ group: "tune", full: t(`${p.name[0]}, level ${at} dari ${cat.TUNE.max}`, `${p.name[1]}, level ${at} of ${cat.TUNE.max}`), checked: tuning?.p.id === p.id, onPick: () => setTrial({ kind: "engine", part: p.id }), dim: state.level < p.level, label: t(...p.name), children: body })
        : <div className={clsx(tile, "border-2", busy ? "border-accent bg-accent-soft" : "border-line bg-surface-sunken")}><span className="grid min-h-0 grow place-items-center">{body}</span><span className="pb-0.5 text-xs leading-3.5 font-bold text-accent">{t(...p.name)}</span><span className="sr-only">Level {at}</span></div>}
        {max ? <div className="flex min-h-9 items-center justify-center text-sm font-bold text-success">MAX</div> : busy ? <div className="flex min-h-9 items-center justify-center text-center text-xs leading-3.5 font-bold text-accent">{t("Dikerjakan", "In progress")}</div>
          : below({ on: false, mine: false, level: p.level, price: cat.tunePrice(own.model, p.id, at + 1), picked: tuning?.p.id === p.id, tag: "tune", name: t(`${p.name[0]} level ${at + 1}`, `${p.name[1]} level ${at + 1}`), press: async () => { if (await act("tuneUp", { car: own.id, part: p.id, to: at + 1 }, "tune")) setTrial(null); } })}</div>); })}</fieldset></>;

  // The colors stay open after paying: the second tap of a double tap must not land on a tile that took their place.
  const same = hex === own.paint, buyPaint = async (pay: "coins" | "credits") => { if (await act("paint", { car: own.id, hex, with: pay }, `paint-${pay}`)) { setTrial(null); setDraft(null); } };
  const setHex = (h: string) => setTrial({ kind: "paint", hex: h });
  const dressed = wearing("livery"), liveryShelf = () => { const chosen = trial?.kind === "livery" ? trial.id : dressed, all: { word: string; key: string; name: Text; level: number; coins?: number; credits?: number }[] = [{ word: none, key: none, name: ["Tanpa", "None"], level: 1 }, ...state.prints.map((p) => ({ word: wordFor(state, p.id, own.id), key: p.id, name: [p.name, p.name] as const, level: 1 })), ...liveries.map((l) => ({ ...l, word: l.id, key: l.id }))];
    if (!cat.wearsLivery(m.id)) return <p className="p-2">{m.isElectric ? t("Mobil listrik belum bisa memakai livery. Cat, pelek, dan part lain bisa.", "Electric cars cannot wear a livery yet. Paint, rims and other parts are fine.") : t("Mobil dari dealer bensin belum bisa memakai livery. Cat, pelek, dan part lain bisa.", "Cars from the petrol dealers cannot wear a livery yet. Paint, rims and other parts are fine.")}</p>;
    return <fieldset className={clsx(grid, "min-w-0 flex-1")}><legend className="sr-only">Livery</legend>
      <div className="min-w-0"><button type="button" onClick={() => onLivery(own.id)} className={clsx(tile, "gloss-plain hover:border-accent")}><ImageUp aria-hidden className="size-9 text-accent" /><span className="text-xs leading-3.5 font-bold text-accent">{t("Unggah gambar", "Upload")}</span></button><p className="flex min-h-9 items-center justify-center text-sm font-bold text-success">{t("Gratis", "Free")}</p></div>
      {all.map((l) => { const tag = `livery-${l.word}`, mine = !l.coins && !l.credits || state.liveries.includes(l.key); return <div key={l.key} className="min-w-0">{Tile({ group: "livery", checked: chosen === l.word, onPick: () => setTrial({ kind: "livery", id: l.word }), dim: !mine && state.level < l.level, label: t(...l.name), children: <CarSprite small model={own.model} paint={own.paint} {...wear("livery", l.word)} className="w-full" /> })}
        {below({ on: l.word === dressed, mine, level: l.level, price: l.credits ?? l.coins ?? 0, gems: !!l.credits, picked: chosen === l.word, tag, name: t(...l.name), press: async () => { if (await act("fitLivery", { car: own.id, livery: l.word }, tag)) setTrial(null); } })}</div>; })}</fieldset>; };
  const paintShelf = !mixing ? (
    <div className={grid}>{([["palette", PaletteIcon, ["Pilihan", "Palette"]], ["wheel", ColorWheelIcon, ["Bebas", "Any color"]]] as ["palette" | "wheel", ComponentType<{ className?: string }>, Text][]).map(([way, Icon, name]) => (
      <div key={way} className="min-w-0"><button type="button" onClick={() => setMixing(way)} className={clsx(tile, "gloss-plain hover:border-accent")}><Icon className="size-11 md:size-13" /><span className="text-xs leading-3.5 font-bold text-accent">{t(...name)}</span></button>
        <div className="flex min-h-9 items-center justify-center text-sm font-bold">{free ? <span className="text-success">{t("Gratis", "Free")}</span> : <Price amount={cat.PAINT.coins} currency="coins" className="text-sm" />}</div></div>))}
      <div className="min-w-0"><button type="button" onClick={() => setMixing("livery")} className={clsx(tile, "gloss-plain hover:border-accent")}><LiveryIcon className="size-11 md:size-13" /><span className="text-xs leading-3.5 font-bold text-accent">Livery</span></button>
        <div className="flex min-h-9 items-center justify-center text-center text-xs leading-3.5 font-bold text-muted">{dressed !== none ? t(...liveryName(state, dressed)) : t(`${liveries.length} pilihan`, `${liveries.length} designs`)}</div></div>
      <div className="min-w-0"><button type="button" onClick={() => onPlate(own.id)} className={clsx(tile, "gloss-plain hover:border-accent")}><PlateIcon className="size-11 md:size-13" /><span className="text-xs leading-3.5 font-bold text-accent">{t("Pelat nomor", "Number plate")}</span></button>
        <div className="flex min-h-9 items-center justify-center text-center text-xs leading-3.5 font-bold text-muted">{own.fit?.plate ? readPlate(own.fit.plate).text : t("Belum ada", "None yet")}</div></div></div>
  ) : (
    <div className="flex flex-wrap items-start gap-3">
      <button type="button" onClick={reset} aria-label={t("Kembali", "Back")} className="gloss-plain grid size-11 shrink-0 place-items-center rounded-md"><ChevronLeft aria-hidden className="size-6" strokeWidth={3} /></button>
      {mixing === "livery" ? liveryShelf() : mixing === "palette" ? <fieldset className="min-w-0 flex-1"><legend className="sr-only">{t("Warna cat", "Paint")}</legend><div className="flex flex-wrap gap-2">{presets.map(([id, en, color]) => (
        <label key={color} title={t(id, en)} className="relative grid size-11 cursor-pointer place-items-center rounded-md border border-line-input has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-accent" style={{ background: color }}>
          <input type="radio" name="paint" className="absolute inset-0 cursor-pointer opacity-0" aria-label={t(id, en)} checked={hex === color} onChange={() => setHex(color)} />{hex === color && <Check aria-hidden className={clsx("size-5", isLight(color) ? "text-hud" : "text-on-hud")} strokeWidth={3} />}</label>))}</div></fieldset>
        : <div className="flex min-w-0 flex-1 items-start gap-3"><label className="shrink-0"><span className="mb-1 block text-sm font-semibold">{t("Warna", "Color")}</span><input type="color" value={hex} onChange={(e) => { setDraft(null); setHex(e.target.value); }} className="h-11 w-16 cursor-pointer rounded-md border border-line-input bg-surface p-1" /></label>
          <Field label={t("Kode hex", "Hex code")} className="max-w-40 min-w-0 grow" spellCheck={false} autoComplete="off" value={draft ?? hex} error={draft !== null && !parseHex(draft) ? t("Contoh: #2b6a8c", "Like #2b6a8c") : undefined} onChange={(e) => { setDraft(e.target.value); const h = parseHex(e.target.value); if (h) setHex(h); }} /></div>}
      {mixing !== "livery" && <div className="flex w-full flex-wrap gap-2">{free ? <Button confirm disabled={same} loading={pending === "paint-coins"} onClick={() => buyPaint("coins")}>{t("Cat gratis", "Paint for free")}</Button>
        : (["coins", "credits"] as const).map((c) => <Button key={c} variant={c === "coins" ? "primary" : "secondary"} disabled={same || state[c] < cat.PAINT[c]} loading={pending === `paint-${c}`} onClick={() => buyPaint(c)}>{t("Cat", "Paint")} {c === "coins" ? <CoinIcon className="size-5" /> : <GemIcon className="size-5" />}{formatAmount(cat.PAINT[c], lang)}<span className="sr-only"> {c === "coins" ? t("koin", "coins") : "gems"}</span></Button>)}</div>}
    </div>);

  const models = new Set(state.cars.map((c) => c.model)).size, worth = state.cars.reduce((a, c) => a + carWorth(c), 0);
  const fleet = fleetOf(state, now), collection = <><p className="mb-2 flex flex-wrap items-center justify-between gap-x-4 text-sm"><span><b>{t(`${state.cars.length} mobil`, `${state.cars.length} ${state.cars.length > 1 ? "cars" : "car"}`)}</b> · {t(`${models} dari ${cat.allCars.length} model`, `${models} of ${cat.allCars.length} models`)}</span><span className="flex items-center gap-1.5">{t("Nilai koleksi", "Collection worth")} <Price amount={worth} currency="coins" className="text-sm" /></span></p>
    <ul aria-label={t("Koleksi per kategori", "Collection by category")} className="mb-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">{cat.rarities.map((r) => { const all = cat.allCars.filter((x) => x.rarity === r.id); return <li key={r.id} className="flex items-center gap-1"><RarityBadge rarity={r.id} /><b className="tabular-nums">{all.filter((x) => state.cars.some((c) => c.model === x.id)).length}/{all.length}</b></li>; })}</ul>
    <fieldset className={grid}><legend className="sr-only">{t("Pilih mobil", "Pick a car")}</legend>{state.cars.map((c) => { const x = cat.carModel(c.model); return (
      <div key={c.id} className="min-w-0">{Tile({ group: "mine", full: x.name, checked: c.id === own.id, onPick: () => { reset(); setPick(c.id); }, label: x.name.split(" ").slice(1).join(" ").replace("-", "\u2011"), children: <CarSprite model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} className="w-full" /> })}
        <p className="flex min-h-7 items-center justify-center text-center text-xs text-muted">{t(...where(state, c))}</p></div>); })}</fieldset>
    {fleet.length > 0 && <section aria-label={t("Kendaraan usahaku", "My business vehicles")} className="mt-3 border-t-2 border-line pt-2"><h3 className="font-bold">{t(`Kendaraan usahaku (${fleet.length})`, `My business vehicles (${fleet.length})`)}</h3>{workTypes.map((x) => { const l = fleet.filter((o) => o.work.type === x.id); return l.length > 0 && <div key={x.id} data-type={x.id} className="mt-2"><h4 className="mb-1 text-sm font-bold text-accent">{t(...x.name)} ({l.length})</h4><WorkTiles list={l} onPick={onWork} /></div>; })}</section>}</>;
  const cell = (name: string, value: ReactNode) => <div key={name} className="min-w-0 rounded-md bg-surface-sunken px-2 py-1"><dt className="text-xs text-muted">{name}</dt><dd className="flex items-center gap-1.5 text-sm leading-4.5 font-bold">{value}</dd></div>;
  const fuel = tank(own), stop = carStop(state, own, now), due = careDue(own, now).length > 0;
  const details = <div className="grid grid-cols-2 gap-1.5 md:grid-cols-4"><dl className="contents">
    {cell(t("Kategori", "Category"), <RarityBadge rarity={m.rarity} />)}{cell(t("Jenis", "Kind"), `${t(...classNames[m.class])}, ${m.year}`)}{cell(t("Tempat", "Where"), t(...where(state, own)))}{cell(t("Tenaga", "Power"), `${carPower(own)} HP`)}
    {cell(t("Mesin", "Engine"), own.work ? t("Sedang di-upgrade", "Being upgraded") : stage ? t(`Level ${Math.round(stage * cat.TUNE.max)} dari ${cat.tunes.length * cat.TUNE.max}`, `Level ${Math.round(stage * cat.TUNE.max)} of ${cat.tunes.length * cat.TUNE.max}`) : stock)}
    {cell(dressed !== none ? "Livery" : t("Cat", "Paint"), dressed !== none ? t(...liveryName(state, dressed)) : <><span aria-hidden className="size-4 rounded-pill border border-line-input" style={{ background: own.paint }} />{own.paint.toLowerCase() === m.paint ? stock : t("Warna pilihanmu", "Your own color")}</>)}
    {cell(t("Pelek", "Rims"), wearing("rims") !== none ? t(...cat.rim(wearing("rims")).name) : stock)}{slots.map((s) => cell(t(...words[s]), wearing(s) !== none ? t(...cat.part(wearing(s)).name) : stock))}
    {cell(energy(own).Word, t(`${fuel.amount} dari ${fuel.cap}`, `${fuel.amount} of ${fuel.cap}`))}{cell(t("Servis", "Service"), stop === "pump" || stop === "workshop" ? say(stop, own) : due ? <span className="text-danger">{t("Perlu servis", "Needs service")}</span> : t("Kondisi bagus", "In good shape"))}
    {cell(t("Nilai mobil", "Worth"), <Price amount={carWorth(own)} currency="coins" className="text-sm" />)}{cell(t("Harga jual", "Sells for"), <Price amount={sellsFor(own)} currency="coins" className="text-sm" />)}</dl>
    <Button size="sm" className="h-full! min-h-9 px-1! md:col-span-3" onClick={() => onOpen(own.id)}>{t("Antar, balapan, jual", "Deliver, race, sell")}</Button></div>;
  const real = <><h3 className="wide text-lg text-accent">{t("Mobil aslinya", "The real car")}</h3><p className="leading-5">{t(...facts.story)}</p>
    <dl className="mt-2 grid gap-1.5 md:grid-cols-3">{cell(t("Asal merek", "Brand from"), t(...facts.from))}{cell(t("Mesin", "Engine"), `${t(...facts.engine)}, ${t(...seats[facts.sits])}`)}{cell(t("Penggerak", "Driven by"), t(...drives[facts.drive]))}</dl>
    <p className="mt-2 text-sm text-muted">{t("Tenaga dan kelas di game hanya angka permainan, bukan milik mobil aslinya.", "Power and class are numbers of the game, not of the real car.")}</p></>;

  const side = (value: string, tabs: [string, ComponentType<{ className?: string }>, string, ReactNode][], label: string) => (
    <Tabs.Content value={value} tabIndex={-1} className="outline-none short:min-h-0 short:data-[state=active]:flex-1">
      <Tabs.Root defaultValue={tabs[0][0]} onValueChange={reset} className="short:flex short:h-full short:flex-col">
        <Tabs.List aria-label={label} className="on-hud grid auto-cols-fr grid-flow-col px-1 md:mx-auto md:ml-[12%] md:w-fit md:auto-cols-[60px] short:mx-0 short:w-full short:shrink-0 short:auto-cols-fr">{tabs.map(([id, Icon, name]) => <Tabs.Trigger key={id} value={id} aria-label={name} title={name} className={clsx(inner, "mx-auto")}><Icon className="size-8 md:size-9" /></Tabs.Trigger>)}</Tabs.List>
        {tabs.map(([id, , name, content]) => <Tabs.Content key={id} value={id} aria-label={name} className="h-[min(16.500rem,38dvh)] overflow-y-auto rounded-lg border-2 border-hud-line bg-surface p-2.5 -outline-offset-3 md:h-[min(13rem,31dvh)] md:px-5 md:py-2.5 short:min-h-0 short:p-2 short:data-[state=active]:h-auto short:data-[state=active]:flex-1">{content}</Tabs.Content>)}
      </Tabs.Root>
    </Tabs.Content>);
  const outer = "grid h-12 w-15 place-items-center rounded-t-md border-3 border-b-0 border-transparent md:w-20 data-[state=active]:border-surface data-[state=active]:bg-hud-raised -outline-offset-3 short:h-13 short:w-14 short:rounded-l-md short:rounded-r-none short:border-3 short:border-r-0";
  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="anim-fade fixed inset-0 z-40 bg-hud/55" />
        <Dialog.Content aria-describedby={undefined} className="showroom anim-rise text-ink">
          <Dialog.Title className="sr-only">My Own Cars</Dialog.Title>
          <div className="showroom-floor relative -mb-7 min-h-0 flex-1 overflow-hidden pb-7 short:-mr-6 short:mb-0 short:min-w-0 short:pr-6 short:pb-0">
            <Car3D look={{ model: own.model, paint: hex, ...tried }} name={m.name} />
            <div className="pointer-events-none absolute top-[max(6px,var(--st))] left-[max(6px,var(--sl))] flex items-start gap-1.5 md:gap-2.5">
              <LevelGauge level={state.level} share={span ? (state.xp - xp0) / span : 1} xp={state.xp} className="w-[max(80px,calc(14*var(--u)))]" />
              <dl className="pt-1 text-[max(17px,calc(2.900*var(--u)))] md:pt-2">{([[CoinIcon, t("Koin", "Coins"), state.coins], [GemIcon, "Gems", state.credits]] as const).map(([Icon, name, n]) => <div key={name} className="flex items-center gap-1.5 leading-[1.55]"><dt><Icon className="size-[max(24px,calc(4*var(--u)))]" /><span className="sr-only">{name}</span></dt><dd className="outlined wide">{n.toLocaleString(lang === "id" ? "id-ID" : "en-US")}</dd></div>)}</dl>
            </div>
            <div className="pointer-events-none absolute top-[23%] left-[59%] right-1 short:left-[56%]">
              <h2 className="outlined wide leading-none"><span className="block text-[max(17px,calc(3.700*var(--u)))]"><span aria-hidden>&rsquo;{String(m.year).slice(2)}</span><span className="sr-only">{m.year}</span> {brand} </span><span className="mt-1 block text-balance" style={fitting(short)}>{short}</span></h2>
              <RarityBadge rarity={m.rarity} className="mt-1.5" />
              <p className="mt-2 pl-[1.500cqw] text-xs leading-none font-bold text-ink" aria-hidden>{t("Kelas:", "Class:")}</p>
              <div className="mt-1 flex items-center gap-[2cqw]"><p className="gloss-red grid size-[max(38px,calc(7.800*var(--u)))] place-items-center rounded-md"><span className="sr-only">{t("Kelas", "Class")} </span><span className="wide text-[max(24px,calc(4.600*var(--u)))] leading-none text-on-danger italic">{grade}</span></p>
                <p role="status" className="flex items-center gap-1"><PowerIcon className="size-[max(32px,calc(5.800*var(--u)))]" /><span className="sr-only">{t("Tenaga", "Power")} </span><span className="wide text-[max(24px,calc(4.300*var(--u)))] leading-none text-accent">{power}</span><span className="wide self-end text-[max(13px,calc(2.1*var(--u)))] leading-tight text-accent">HP</span></p></div>
            </div>
          </div>
          <Tabs.Root defaultValue="shop" onValueChange={reset} className="gloss-blue relative shrink-0 rounded-t-[26px] border-4 border-b-0 border-surface px-1.5 pt-2 pb-[max(8px,var(--sb))] md:px-6 md:pb-[2.200dvh] short:flex short:h-dvh short:w-[50%] short:flex-col short:rounded-l-[22px] short:rounded-tr-none short:border-y-0 short:border-r-0 short:border-l-4 short:pt-1 short:pr-[max(0.375rem,var(--sr))] short:pb-1.5 short:pl-1.5">
            <Tabs.List aria-label={t("Bengkel atau koleksi", "Workshop or collection")} className="on-hud absolute bottom-full left-[18%] md:left-[11%] flex gap-2 short:right-full short:bottom-2 short:left-auto short:flex-col">
              <Tabs.Trigger value="shop" aria-label={t("Bengkel", "Workshop")} title={t("Bengkel", "Workshop")} className={outer}><WorkshopIcon className="size-10 md:size-12" /></Tabs.Trigger>
              <Tabs.Trigger value="box" aria-label={t("Koleksi mobil", "Car collection")} title={t("Koleksi mobil", "Car collection")} className={outer}><CrateIcon className="size-10 md:size-12" /></Tabs.Trigger>
            </Tabs.List>
            <button type="button" onClick={onClose} className="gloss-cta absolute -top-9 right-[3%] z-10 short:top-auto short:right-[calc(100%+4.5rem)] short:bottom-2 short:h-12 short:min-w-24 h-13 min-w-24 rounded-[50%] px-4 text-on-cta hover:brightness-108 active:translate-y-0.5 md:h-15 md:min-w-28"><span className="wide text-base italic md:text-lg">{t("Selesai", "Done")}</span></button>
            {side("shop", shelves.map(([id, Icon, name]) => [id, Icon, t(...name), id === "paint" ? paintShelf : id === "engine" ? engineShelf : partShelf(id)]), t("Bengkel", "Workshop"))}
            {side("box", [["cars", CarIcon, t("Mobilku", "My cars"), collection], ["details", ListIcon, t("Detail mobil", "Car details"), details], ["real", BookIcon, t("Mobil aslinya", "The real car"), real]], t("Koleksi mobil", "Car collection"))}
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
