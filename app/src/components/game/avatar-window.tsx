"use client";
import clsx from "clsx";
import { Check, Lock, Shuffle } from "lucide-react";
import { Tabs } from "radix-ui";
import { useState, type ReactNode } from "react";
import { Avatar, type AvatarCrop } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { notOwned, TUTORIAL_DONE } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame } from "@/game/store";

type Named = { id: string; name: readonly [string, string]; price?: number; level?: number };
const clothTabs = [["top", "Baju", "Tops"], ["bottom", "Celana", "Pants"], ["shoes", "Sepatu", "Shoes"], ["hat", "Topi", "Hats"], ["glasses", "Kacamata", "Glasses"]] as const;
const any = <X,>(list: readonly X[]) => list[Math.floor(Math.random() * list.length)];

/** S19. Trying things on is free. One button pays for whatever is new and saves the whole look. */
export function AvatarWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), [look, setLook] = useState(state.avatar);
  const wear = (part: Partial<cat.Look>) => setLook((l) => ({ ...l, ...part }));
  const fresh = notOwned(state, look), price = fresh.reduce((sum, c) => sum + c.price, 0), level = Math.max(1, ...fresh.map((c) => c.level)), locked = state.level < level, short = state.coins < price;
  const learning = state.tutorial < TUTORIAL_DONE, tag = JSON.stringify(look), same = tag === JSON.stringify(state.avatar), done = same && !learning;
  const save = async () => { if ((await act("dress", { look }, tag)) && learning) onClose(); };
  const shuffle = () => {
    const mine = (slot: cat.ClothSlot) => any(cat.clothes.filter((c) => c.slot === slot && (!c.price || state.wardrobe.includes(c.id)))).id;
    setLook({ skin: any(cat.skins)[2], hairColor: any(cat.hairColors)[2], face: any(cat.faces).id, hair: any(cat.hairs).id, beard: Math.random() < 0.7 ? "none" : any(cat.beards).id, ...Object.fromEntries(cat.clothSlots.map((s) => [s, mine(s)])) } as cat.Look);
  };

  const swatches = (key: "skin" | "hairColor", legend: string, list: readonly (readonly [string, string, string])[]) => (
    <fieldset><legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">{list.map(([id, en, hex]) => (
        <label key={hex} title={t(id, en)} className="relative grid size-11 cursor-pointer place-items-center rounded-pill border-2 border-line-input shadow-card has-checked:border-accent has-checked:ring-3 has-checked:ring-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent" style={{ background: hex }}>
          <input type="radio" name={key} aria-label={t(id, en)} className="absolute inset-0 cursor-pointer opacity-0 max-md:scroll-mt-60 short:scroll-mt-16" checked={look[key] === hex} onChange={() => wear({ [key]: hex })} />
        </label>))}</div></fieldset>
  );
  const tiles = (key: "face" | "hair" | "beard" | cat.ClothSlot, legend: string, list: readonly Named[], crop: AvatarCrop, dress?: Partial<cat.Look>, shown = false) => (
    <fieldset><legend className={shown ? "mb-1.5 text-sm font-semibold" : "sr-only"}>{legend}</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-3">{list.map((o) => {
        const mine = !o.price || state.wardrobe.includes(o.id), lock = !mine && state.level < (o.level ?? 1), on = state.avatar[key] === o.id;
        return (
          <label key={o.id} className="relative flex cursor-pointer flex-col items-center gap-1 rounded-md border-2 border-line bg-surface px-1 py-1.5 text-center shadow-card select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
            <input type="radio" name={key} className="sr-only max-md:scroll-mt-60 short:scroll-mt-16" checked={look[key] === o.id} onChange={() => wear({ [key]: o.id })} />
            <Avatar look={{ ...look, ...dress, [key]: o.id }} crop={crop} className={clsx("h-16 max-w-full", lock && "opacity-60")} />
            <span className="text-sm leading-4 font-bold">{t(...o.name)}</span>
            {o.price !== undefined && <span className="mt-auto flex min-h-5 items-center gap-1 text-sm font-semibold text-muted">
              {on ? <><Check aria-hidden className="size-4 text-success" strokeWidth={3} />{t("Dipakai", "On")}</> : !o.price ? t("Gratis", "Free") : mine ? t("Punya", "Owned") : lock ? <><Lock aria-hidden className="size-4" />Level {o.level}</> : <Price amount={o.price} currency="coins" className="text-sm" />}</span>}
          </label>);
      })}</div></fieldset>
  );
  const pages: [id: string, label: string, content: ReactNode][] = [
    ["face", t("Wajah", "Face"), <>{swatches("skin", t("Warna kulit", "Skin"), cat.skins)}{tiles("face", t("Ekspresi", "Expression"), cat.faces, "face", undefined, true)}{tiles("beard", t("Kumis dan janggut", "Facial hair"), cat.beards, "face", undefined, true)}</>],
    ["hair", t("Rambut", "Hair"), <>{swatches("hairColor", t("Warna rambut", "Hair color"), cat.hairColors)}{tiles("hair", t("Gaya rambut", "Hair style"), cat.hairs, "face", { hat: "nohat" }, true)}
      {look.hat !== "nohat" && look.hat !== "crown" && look.hat !== "headphones" && <p className="text-sm text-muted">{t("Topi yang kamu pakai menutupi sebagian rambut.", "The hat you are wearing covers some of your hair.")}</p>}</>],
    ...clothTabs.map(([slot, id, en]): [string, string, ReactNode] => [slot, t(id, en), tiles(slot, t(id, en), cat.clothes.filter((c) => c.slot === slot), slot, slot === "shoes" ? { bottom: "shorts" } : undefined)]),
  ];
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Avatar", "Avatar")}
      footer={<>
        <p role="status" className="mr-auto flex flex-wrap items-center gap-x-2 font-semibold select-none">{done ? <><Check aria-hidden className="size-5 text-success" strokeWidth={3} />{t("Gaya ini sedang dipakai", "You are wearing this")}</> : price ? <><Price amount={price} currency="coins" /><span className="text-sm text-muted">{t(`${fresh.length} barang baru`, fresh.length === 1 ? "1 new item" : `${fresh.length} new items`)}</span></> : t("Gratis", "Free")}</p>
        <Button confirm disabled={done || locked || short} loading={pending === tag} onClick={save}>{done ? t("Tersimpan", "Saved") : locked ? t(`Terbuka di level ${level}`, `Opens at level ${level}`) : short ? t("Koin kurang", "Not enough coins") : price ? t("Beli dan pakai", "Buy and wear") : t("Pakai gaya ini", "Wear this look")}</Button>
      </>}>
      <div className="gap-4 max-md:space-y-3 md:grid md:grid-cols-[190px_1fr] short:grid short:grid-cols-[150px_1fr] short:space-y-0">
        <div className="z-10 max-md:sticky max-md:-top-4 max-md:-mt-4 max-md:bg-surface max-md:pt-4 max-md:pb-1 md:sticky md:top-0 md:self-start short:sticky! short:top-0! short:mt-0! short:self-start short:p-0!">
          <div className="stage relative grid place-items-center overflow-hidden rounded-md pt-2 pb-1 md:pt-4 md:pb-14 short:pb-12">
            <Avatar look={look} label={t(`Pratinjau avatar ${state.name}`, `Preview of ${state.name}`)} className="h-34 md:h-64 short:h-32" />
            <Button size="sm" variant="secondary" className="absolute right-2 bottom-2 md:inset-x-2 max-md:w-11 max-md:px-0" aria-label={t("Acak gaya", "Shuffle")} onClick={shuffle}><Shuffle aria-hidden className="size-4" /><span className="max-md:hidden">{t("Acak", "Shuffle")}</span></Button>
          </div>
        </div>
        <Tabs.Root defaultValue="face" className="min-w-0">
          <Tabs.List aria-label={t("Bagian avatar", "Parts of the avatar")} className="mb-3 flex flex-wrap gap-1.5 md:gap-1">
            {pages.map(([id, label]) => <Tabs.Trigger key={id} value={id} className="h-9 rounded-pill border-2 border-line bg-surface px-2.5 text-sm font-bold text-accent hover:border-accent data-[state=active]:border-accent data-[state=active]:bg-accent data-[state=active]:text-on-accent max-md:scroll-mt-60 short:scroll-mt-16">{label}</Tabs.Trigger>)}
          </Tabs.List>
          {pages.map(([id, , content]) => <Tabs.Content key={id} value={id} tabIndex={-1} className="space-y-4 outline-none md:min-h-104">{content}</Tabs.Content>)}
        </Tabs.Root>
      </div>
    </GameWindow>
  );
}
