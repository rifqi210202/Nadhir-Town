"use client";
import clsx from "clsx";
import { Check, Clock, Flame, Lock, Megaphone, PackagePlus, Pencil, RotateCcw, Star, Store, Users } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { GoodPicture } from "@/components/ui/goods-art";
import { NameBoard } from "@/components/ui/shop-sign";
import { useToast } from "@/components/ui/toast";
import { levelOf, at as plotAt } from "@/game/biz";
import { useLang } from "@/game/i18n";
import { chorePay, cornerCalls, cornerOf, doneToday, gapOf, hotOf, KIOSK, opensAt, priceAt, refill, shelfNow } from "@/game/kiosk";
import type { LandId } from "@/game/land";
import { bizOf, firstName, goodName, nameOf, NAMES, ownName, ownsShop, tidy, type NameId, type ShopId } from "@/game/names";
import { play } from "@/game/sound";
import { plainIds, staffCalls, staffNow } from "@/game/staff";
import { useGame, useNow } from "@/game/store";
import { BizPicture } from "./biz-art";
import { LandPicture } from "./plot-art";
import { RatingWindow } from "./rating-window";
import { StaffWindow } from "./staff-room";

/** What a business of yours is called now. */
export function useShopName(id: NameId) { const { state } = useGame(), { t } = useLang(); return t(...nameOf(state, id)); }

/** The building with its board, or the board alone where there is no building of its own. */
function Front({ id, name }: { id: NameId; name: string }) {
  const { state } = useGame(), { lang } = useLang(), b = bizOf(id), p = b && plotAt(state, b);
  if (b) return <BizPicture id={b} level={p ? Math.max(1, levelOf(state.business.plots[p], Infinity)) : 1} lang={lang} name={name} className="mx-auto h-44 max-w-full short:h-32" />;
  return id === "garage" || id === "cinema" ? <NameBoard name={name} className="mx-auto w-full max-w-88 py-5" /> : <LandPicture id={id as LandId} name={name} className="mx-auto h-48 max-w-full short:h-36" />;
}

/** S195. A new name for a business, seen on its building while you type. */
export function RenameWindow({ id, onClose }: { id: NameId; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast(), own = ownName(state, id), now = nameOf(state, id), [text, setText] = useState(own ?? ""), name = tidy(text), first = firstName(id), ok = goodName(name) && !first.includes(name), same = name === own, short = NAMES.gems - state.credits;
  const save = async () => { if (!(await act("renameShop", { id, name }, `name-${id}`))) return; play("prize"); toast({ tone: "reward", title: t("Papan nama baru terpasang", "The new sign is up"), detail: t(`${now[0]} sekarang bernama ${name}.`, `${now[1]} is now called ${name}.`) }); onClose(); };
  const back = async () => { if (await act("renameShop", { id, name: "" }, `name-off-${id}`)) { toast({ tone: "info", title: t("Kembali ke nama awal", "Back to the first name"), detail: t(...first) }); onClose(); } };
  return (
    <GameWindow above open onOpenChange={(o) => !o && onClose()} size="sm" title={t("Ganti nama usaha", "Rename the business")}
      footer={<>{own && <Button size="sm" variant="secondary" className="mr-auto" loading={pending === `name-off-${id}`} onClick={back}><RotateCcw aria-hidden className="size-4" />{t("Nama awal", "First name")}</Button>}<Button disabled={!ok || same || short > 0} loading={pending === `name-${id}`} onClick={save}>{short > 0 ? t(`Kurang ${short} gems`, `${short} gems short`) : t("Pasang", "Put it up")}<Price amount={NAMES.gems} currency="credits" className="text-on-cta!" /></Button></>}>
      <div data-rename={id}><div className="rounded-lg bg-linear-to-b from-sky to-[#8fce55] p-2"><Front id={id} name={ok ? name : t(...now)} /></div>
        <label className="mt-3 block text-sm font-semibold">{t("Nama barunya", "The new name")}<input value={text} maxLength={NAMES.max + 4} autoComplete="off" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && ok && !same && short <= 0) save(); }} placeholder={t(...first)} aria-describedby="name-rule" className="mt-1 block h-12 w-full rounded-md border-2 border-line-input bg-surface px-3 text-base font-bold" /></label>
        <p id="name-rule" className={clsx("mt-1 text-sm", name && !ok ? "font-semibold text-danger" : "text-muted")}>{t(`${NAMES.min} sampai ${NAMES.max} karakter: huruf, angka, spasi, dan & ' . ! -`, `${NAMES.min} to ${NAMES.max} characters: letters, digits, spaces and & ' . ! -`)} <span className="tabular-nums">({[...name].length}/{NAMES.max})</span></p>
        <p className="mt-2 text-sm">{t("Namanya langsung berganti di papan bangunan, di peta, dan di jendela usahanya. Kembali ke nama awal selalu gratis.", "It changes at once on the sign of the building, on the map and in the window of the business. Going back to the first name is always free.")}</p></div>
    </GameWindow>
  );
}

/** S196. What a business sells besides its work, and the three small jobs of the day. */
export function CornerWindow({ id, onClose }: { id: ShopId; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t, lang } = useLang(), toast = useToast(), now = useNow(1000), x = shelfNow(state, id, now), { goods, chores } = cornerOf(id), hot = hotOf(id, now), done = doneToday(x, now), buzz = now >= x.buzz[0] && now < x.buzz[1], more = refill(id, x), all = more.reduce((n, r) => n + r.cost, 0), cheap = Math.min(...more.map((r) => r.good.cost * KIOSK.box)), time = (ms: number) => formatTime(Math.max(0, ms) / 1000, lang), name = t(...nameOf(state, id));
  const take = async () => { const out = await act("takeTill", { shop: id }, `till-${id}`); if (out?.reward) { play("prize"); toast({ tone: "reward", title: t("Uang laci diambil", "The till is empty"), detail: t(`${out.reward.coins} koin dari jualan ${name}.`, `${out.reward.coins} coins from what ${name} sold.`) }); } };
  const finish = async (c: string) => { const out = await act("endChore", { shop: id, id: c }, `chore-${id}`); if (out?.reward) { play("prize"); toast({ tone: "reward", title: t("Kegiatan selesai", "Job done"), detail: t(`Dapat ${out.reward.coins} koin dan ${out.reward.xp} XP. Semua barang laku ${KIOSK.buzz * 100}% lebih mahal selama 2 jam.`, `${out.reward.coins} coins and ${out.reward.xp} XP. Everything sells for ${KIOSK.buzz * 100}% more for 2 hours.`) }); } };
  const shelf = (<>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-coins bg-warning-soft p-2.5"><p className="flex min-w-0 items-center gap-2 leading-5"><Store aria-hidden className="size-7 shrink-0 text-accent" /><span><b className="block">{t("Laci kasir", "The till")}</b><span className="text-sm">{t(`${x.sold} barang terjual sejak buka`, `${x.sold} sold since you opened`)}</span></span></p>
      <Button size="sm" disabled={!x.till} loading={pending === `till-${id}`} onClick={take}>{x.till ? <>{t("Ambil", "Take")}<Price amount={x.till} currency="coins" className="text-on-cta!" /></> : t("Masih kosong", "Still empty")}</Button></div>
    {buzz && <p role="status" className="mb-3 flex items-center gap-2 rounded-md bg-success-soft p-2 text-sm font-bold"><Megaphone aria-hidden className="size-5 shrink-0 text-success" />{t(`Lagi ramai dibicarakan: harga jual +${KIOSK.buzz * 100}%, ${time(x.buzz[1] - now)} lagi.`, `The talk of the town: prices +${KIOSK.buzz * 100}% for another ${time(x.buzz[1] - now)}.`)}</p>}
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 short:grid-cols-3">{goods.map((g, i) => { const n = x.stock[g.id] ?? 0, shut = x.sold < opensAt(id, i), full = n + KIOSK.box > KIOSK.shelf, cost = g.cost * KIOSK.box, sells = priceAt(id, g, x, now); return (
      <li key={g.id} data-good={g.id} data-stock={n} className={clsx("relative flex min-w-0 flex-col rounded-lg border-2 bg-surface p-2 shadow-card", hot === g.id && !shut ? "border-coins" : "border-line")}>
        {hot === g.id && !shut && <span className="absolute top-1.5 left-1.5 z-10 inline-flex items-center gap-0.5 rounded-pill bg-danger px-1.5 text-xs leading-5 font-bold text-on-danger"><Flame aria-hidden className="size-3.5" />+{KIOSK.hot * 100}%</span>}{g.deal && <span className="absolute top-1.5 right-1.5 z-10 rounded-pill bg-accent px-1.5 text-xs leading-5 font-bold text-on-accent">{t("Paket", "Package")}</span>}
        <span className="mb-1 grid h-24 place-items-center rounded-md bg-linear-to-b from-sky to-[#e6f6ff] short:h-20"><GoodPicture shop={id} good={g.id} className={clsx("h-full", shut && "opacity-45 grayscale")} /></span>
        <b className="grow text-sm leading-4.5">{t(...g.name)}</b>
        {shut ? <p className="mt-1.5 flex items-center gap-1 text-sm leading-4.5 font-semibold text-muted"><Lock aria-hidden className="size-4 shrink-0" />{t(`Jual ${opensAt(id, i) - x.sold} barang lagi`, `Sell ${opensAt(id, i) - x.sold} more`)}</p> : <>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1 text-sm">{t("Laku", "Sells for")} <Price amount={sells} currency="coins" className="text-sm [&_svg]:size-4" /></p>
          <div className="mt-1 h-2 overflow-hidden rounded-pill bg-surface-sunken" aria-hidden><div className={clsx("h-full rounded-pill", n ? "bg-success" : "")} style={{ width: `${(n / KIOSK.shelf) * 100}%` }} /></div>
          <p className="mt-0.5 mb-1.5 text-xs leading-4 text-muted tabular-nums">{n ? t(`Sisa ${n}, satu laku tiap ${time(gapOf(id, g))}`, `${n} left, one goes every ${time(gapOf(id, g))}`) : t("Raknya kosong", "Nothing on the shelf")}</p>
          <Button size="sm" variant="secondary" className="w-full px-1!" disabled={full || state.coins < cost} loading={pending === `fill-${g.id}`} aria-label={full ? t(`${g.name[0]}, rak penuh`, `${g.name[1]}, the shelf is full`) : t(`Beli ${KIOSK.box} ${g.name[0]} seharga ${cost} koin`, `Buy ${KIOSK.box} ${g.name[1]} for ${cost} coins`)} onClick={() => act("fillShelf", { shop: id, good: g.id }, `fill-${g.id}`)}>{full ? t("Rak penuh", "Full") : <>+{KIOSK.box}<Price amount={cost} currency="coins" className="text-sm [&_svg]:size-4" /></>}</Button></>}
      </li>); })}</ul>
    <p className="mt-3 text-sm text-muted">{t("Barang laku sendiri, juga saat gamenya ditutup. Barang favorit hari ini berganti setiap hari.", "Things sell by themselves, also while the game is closed. The favorite changes every day.")}</p></>);
  const tasks = (<>
    <p className="mb-2 text-sm">{t(`Tiga kegiatan sehari, satu per satu. Setiap yang selesai memberi koin, XP, dan harga jual +${KIOSK.buzz * 100}% selama 2 jam.`, `Three jobs a day, one at a time. Each one pays coins and XP, and everything sells for ${KIOSK.buzz * 100}% more for 2 hours.`)}</p>
    <ul className="grid gap-2">{chores.map((c) => { const on = x.job?.id === c.id, ready = on && now >= x.job!.end, over = !on && done.includes(c.id), pay = chorePay(id, c); return (
      <li key={c.id} data-chore={c.id} data-state={ready ? "ready" : on ? "on" : over ? "done" : "free"} className={clsx("flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border-2 p-2.5", ready ? "border-coins bg-warning-soft" : "border-line bg-surface")}>
        <span className="min-w-0 grow basis-44 leading-5"><b className="block">{t(...c.name)}</b><span className="flex flex-wrap items-center gap-x-3 text-sm"><span className="inline-flex items-center gap-1"><Clock aria-hidden className="size-4 text-muted" />{on && !ready ? time(x.job!.end - now) : time(c.min * 60_000)}</span><Price amount={pay.coins} currency="coins" className="text-sm [&_svg]:size-4" /><b>{pay.xp} XP</b></span>
          {on && !ready && <span aria-hidden className="mt-1 block h-2 overflow-hidden rounded-pill bg-surface-sunken"><span className="block h-full rounded-pill bg-cta" style={{ width: `${Math.max(0, 1 - (x.job!.end - now) / (c.min * 60_000)) * 100}%` }} /></span>}</span>
        {over ? <span className="inline-flex items-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={3} />{t("Selesai hari ini", "Done for today")}</span> : ready ? <Button size="sm" loading={pending === `chore-${id}`} onClick={() => finish(c.id)}>{t("Ambil hasilnya", "Collect")}</Button> : on ? <span className="text-sm font-semibold">{t("Sedang dikerjakan", "Under way")}</span> : <Button size="sm" variant="secondary" disabled={!!x.job} loading={pending === `do-${c.id}`} aria-label={t(`Mulai ${c.name[0]}`, `Start: ${c.name[1]}`)} onClick={() => act("startChore", { shop: id, id: c.id }, `do-${c.id}`)}>{t("Mulai", "Start")}</Button>}
      </li>); })}</ul></>);
  return (
    <GameWindow above open onOpenChange={(o) => !o && onClose()} size="lg" title={t(`Toko ${name}`, `${name}: shop`)} tabs={[{ value: "shelf", label: t("Barang & paket", "Goods & packages"), content: shelf }, { value: "tasks", label: t("Kegiatan", "Jobs"), content: tasks }]}
      footer={<Button size="sm" variant="secondary" disabled={!more.length || state.coins < cheap} loading={pending === `fill-all-${id}`} onClick={() => act("fillShelf", { shop: id }, `fill-all-${id}`)}><PackagePlus aria-hidden className="size-4.5" />{more.length ? <>{t("Isi semua rak", "Fill every shelf")}<Price amount={all} currency="coins" className="text-sm [&_svg]:size-4" /></> : t("Semua rak penuh", "Every shelf is full")}</Button>} />
  );
}

/** The businesses whose people have a window of their own. In the others they are a tab. */
const plains: Record<string, true> = Object.fromEntries(plainIds.map((id) => [id, true]));
/** The round buttons in the title bar of a business: its name, its stars on the map, its people and its shelf. */
export function ShopTools({ id, plain }: { id: NameId; /** On a white card instead of the blue bar. */ plain?: boolean }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(10_000), [open, setOpen] = useState<"" | "name" | "shop" | "staff" | "stars">(""), crew = id in plains, asks = crew && staffCalls(staffNow(state, now), id as LandId, now) > 0, shop = id !== "garage", calls = shop && cornerCalls(state, id as ShopId, now), look = clsx("relative grid place-items-center rounded-pill hover:brightness-95", plain ? "gloss-plain size-11 text-ink shadow-card short:size-10" : "size-11 bg-surface/20 text-on-hud hover:bg-surface/35 short:size-10");
  if (!ownsShop(state, id, now)) return null;
  return <><span className={clsx("flex shrink-0", plain ? "gap-2" : "gap-1")}><button type="button" data-tool="name" className={look} aria-label={t(`Ganti nama ${nameOf(state, id)[0]}`, `Rename ${nameOf(state, id)[1]}`)} onClick={() => setOpen("name")}><Pencil aria-hidden className="size-5" strokeWidth={2.5} /></button>
    {shop && id !== "cinema" && <button type="button" data-tool="stars" className={look} aria-label={t("Rating di peta", "Ratings on the map")} onClick={() => setOpen("stars")}><Star aria-hidden className="size-5.5 fill-coins text-coins" strokeWidth={2.5} /></button>}
    {crew && <button type="button" data-tool="staff" className={look} aria-label={asks ? t("Karyawan, ada yang menunggu", "Team, somebody is waiting") : t("Karyawan", "Team")} onClick={() => setOpen("staff")}><Users aria-hidden className="size-5.5" strokeWidth={2.5} />{asks && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-4 rounded-pill border-2 border-surface bg-danger" />}</button>}
    {shop && <button type="button" data-tool="shop" className={look} aria-label={calls ? t("Toko & kegiatan, ada yang menunggu", "Shop and jobs, something is waiting") : t("Toko & kegiatan", "Shop and jobs")} onClick={() => setOpen("shop")}><Store aria-hidden className="size-5.5" strokeWidth={2.5} />{calls && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-4 rounded-pill border-2 border-surface bg-danger" />}</button>}</span>
    {open === "stars" && shop && <RatingWindow id={id as ShopId} onClose={() => setOpen("")} />}{open === "staff" && <StaffWindow id={id as LandId} onClose={() => setOpen("")} />}{open === "name" && <RenameWindow id={id} onClose={() => setOpen("")} />}{open === "shop" && shop && <CornerWindow id={id as ShopId} onClose={() => setOpen("")} />}</>;
}
