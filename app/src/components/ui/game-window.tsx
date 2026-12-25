"use client";
import clsx from "clsx";
import { LoaderCircle, WifiOff, X } from "lucide-react";
import { Dialog, Tabs } from "radix-ui";
import { useEffect, useRef, type ReactNode } from "react";
import { useLang } from "@/game/i18n";
import { Button } from "./button";
import { EmptyState } from "./empty-state";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  size?: "sm" | "lg";
  status?: "ready" | "loading" | "error";
  onRetry?: () => void;
  tabs?: { value: string; label: string; content: ReactNode }[];
  defaultTab?: string;
  children?: ReactNode;
  footer?: ReactNode;
};

/** Every menu in the game. Centered on wide screens, a bottom sheet on phones. */
export function GameWindow({ open, onOpenChange, title, size = "lg", status = "ready", onRetry, tabs, defaultTab, children, footer }: Props) {
  const { t: tr } = useLang();
  // Windows open from state, not from a Radix trigger, so we return focus ourselves.
  const opener = useRef<HTMLElement | null>(null);
  const body =
    status === "loading" ? (
      <p role="status" className="flex items-center justify-center gap-2 py-12 text-muted"><LoaderCircle aria-hidden className="size-5 animate-spin" />{tr("Memuat", "Loading")}</p>
    ) : status === "error" ? (
      <EmptyState icon={WifiOff} title={tr("Belum termuat", "This didn't load")} action={<Button size="sm" variant="secondary" onClick={onRetry}>{tr("Coba lagi", "Try again")}</Button>}>
        {tr("Garasimu aman. Periksa koneksimu.", "Your garage is safe. Check your connection.")}
      </EmptyState>
    ) : null;
  // Escape belongs to this window even while a message is showing, which would otherwise take the key.
  const latest = useRef(onOpenChange);
  useEffect(() => { latest.current = onOpenChange; });
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); latest.current(false); } };
    addEventListener("keydown", key, true); return () => removeEventListener("keydown", key, true);
  }, [open]);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="anim-fade fixed inset-0 z-40 bg-hud/60" />
        <Dialog.Content aria-describedby={undefined}
          onOpenAutoFocus={() => { opener.current = document.activeElement as HTMLElement | null; }}
          onCloseAutoFocus={(e) => { e.preventDefault(); opener.current?.focus(); }}
          className={clsx(
            "anim-rise fixed z-50 flex flex-col overflow-hidden bg-surface shadow-pop",
            "inset-x-0 bottom-0 max-h-[88dvh] rounded-t-lg pb-[env(safe-area-inset-bottom)]",
            "md:inset-0 md:m-auto md:h-fit md:max-h-[80dvh] md:rounded-lg md:pb-0",
            size === "sm" ? "md:max-w-110" : "md:max-w-[var(--l-window)]",
          )}>
          <header className="on-hud flex items-center justify-between gap-3 bg-hud py-2 pr-2 pl-4 text-on-hud">
            <Dialog.Title className="wide text-lg">{title}</Dialog.Title>
            <Dialog.Close aria-label={tr("Tutup", "Close")} className="grid size-11 place-items-center rounded-md hover:bg-hud-raised"><X aria-hidden className="size-5" /></Dialog.Close>
          </header>
          {body ?? (tabs ? (
            <Tabs.Root defaultValue={defaultTab ?? tabs[0]?.value} className="flex min-h-0 flex-col">
              <Tabs.List aria-label={title} className="flex shrink-0 overflow-x-auto border-b border-line px-2">
                {tabs.map((t) => (
                  <Tabs.Trigger key={t.value} value={t.value}
                    className="h-11 shrink-0 border-b-3 border-transparent px-3 text-sm font-semibold text-muted -outline-offset-2 hover:text-ink data-[state=active]:border-accent data-[state=active]:text-ink">
                    {t.label}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
              {tabs.map((t) => <Tabs.Content key={t.value} value={t.value} className="min-h-0 overflow-y-auto p-4 -outline-offset-2">{t.content}</Tabs.Content>)}
            </Tabs.Root>
          ) : <div tabIndex={0} role="group" aria-label={title} className="min-h-0 overflow-y-auto p-4 -outline-offset-2">{children}</div>)}
          {footer && !body && <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-line p-3">{footer}</footer>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
