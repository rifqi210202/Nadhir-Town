"use client";
import { X } from "lucide-react";
import { useEffect } from "react";
import { Avatar } from "@/components/ui/avatar";
import type { Look } from "@/game/catalog";
import { useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import type { ReactNode } from "react";

/** Every message rings once, not each time a window closes in front of it. */
const rung = new Set<string>();
/** Somebody rings: a message that drops in at the top of the garage and waits for an answer. */
export function Notice({ id, look, label, title, line, onHide, children }: { id: string; look: Look; label: string; title: string; line: ReactNode; /** Out of the way for now. */ onHide: () => void; /** The answers. */ children: ReactNode }) {
  const { t } = useLang();
  useEffect(() => { if (!rung.has(id)) { rung.add(id); play("perfect"); } }, [id]);
  return (
    <section role="alert" aria-label={label} className="anim-rise fixed inset-x-3 top-[calc(0.75rem+var(--st))] z-30 mx-auto flex max-w-100 gap-3 rounded-lg border-4 border-accent bg-surface p-3 shadow-pop md:top-20 short:top-2 short:max-w-105 short:border-3 short:p-2">
      <Avatar look={look} crop="face" className="size-16 shrink-0 self-start rounded-pill border-3 border-accent bg-sky short:size-14" />
      <div className="min-w-0 grow">
        <p className="wide pr-8 leading-5">{title}</p>
        <div className="mt-0.5 pr-6 text-sm leading-4.5 short:leading-4">{line}</div>
        <div className="mt-2 flex gap-2 short:mt-1.5">{children}</div>
      </div>
      <button type="button" aria-label={t("Nanti saja", "Later")} onClick={onHide} className="absolute top-0.5 right-0.5 grid size-11 place-items-center rounded-md hover:bg-surface-sunken"><X aria-hidden className="size-5" /></button>
    </section>
  );
}
