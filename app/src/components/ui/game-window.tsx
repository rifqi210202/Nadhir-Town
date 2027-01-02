"use client";
import clsx from "clsx";
import { ChevronDown, LoaderCircle, WifiOff, X } from "lucide-react";
import { Dialog, Tabs } from "radix-ui";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLang } from "@/game/i18n";
import { useShort } from "@/game/screen";
import { Button } from "./button";
import { EmptyState } from "./empty-state";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** xl is for the town map, which needs the room. md is as small as sm, but takes the whole screen of a phone on its side. */
  size?: "sm" | "md" | "lg" | "xl";
  status?: "ready" | "loading" | "error";
  onRetry?: () => void;
  tabs?: { value: string; label: string; content: ReactNode }[];
  defaultTab?: string;
  /** For a window that changes its tab by itself. Goes with `onTab`. */
  tab?: string;
  /** For a window that has to come back to the same tab. */
  onTab?: (value: string) => void;
  /** Buttons that stand in the title bar, next to the title. A phone on its side has no height for a row of its own. */
  bar?: ReactNode;
  /** Small round buttons next to the one that closes. */
  tools?: ReactNode;
  /** Lies over another window that stays open. */
  above?: boolean;
  children?: ReactNode;
  footer?: ReactNode;
};

// The second tap of a double tap lands on whatever was behind a window that just closed. That one is dropped: same spot, right after, and not in the next window.
// `made` is when the finger came down. A slow phone can handle the second tap much later than that, so the time of handling says nothing.
let tap = { x: 0, y: 0, at: -1e9, made: -1e9 }, closedAt = -1e9;
if (typeof window !== "undefined") window.addEventListener("click", (e) => {
  const at = performance.now(), again = e.detail > 0 && (e.detail > 1 || e.timeStamp - tap.made < 320) && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 24;
  if (again && closedAt >= tap.at && !(e.target as Element).closest?.("[role=dialog]")) { e.stopPropagation(); e.preventDefault(); return; }
  tap = { x: e.clientX, y: e.clientY, at, made: e.timeStamp };
}, true);

/** The open windows. Escape belongs to the one on top. */
const stack: object[] = [];
/** What every window needs besides its looks: Escape closes it, and it remembers when it closed for the double tap above. */
export function useWindowKeys(open: boolean, onOpenChange: (open: boolean) => void) {
  useEffect(() => () => { closedAt = performance.now(); }, []);
  const latest = useRef(onOpenChange);
  useEffect(() => { latest.current = onOpenChange; });
  // Escape belongs to this window even while a message is showing, which would otherwise take the key.
  useEffect(() => {
    if (!open) return;
    const me = {}; stack.push(me);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && stack.at(-1) === me) { e.stopPropagation(); latest.current(false); } };
    addEventListener("keydown", key, true); return () => { stack.splice(stack.indexOf(me), 1); removeEventListener("keydown", key, true); };
  }, [open]);
}

const room = "relative min-h-0 overflow-y-auto p-4 -outline-offset-2 short:grow short:py-2 short:pr-[max(1rem,var(--sr))] short:pl-[max(1rem,var(--sl))]";
/** Shows that a window goes on below what is in view. It takes no room and no presses. */
function More() {
  const here = useRef<HTMLDivElement>(null), [more, setMore] = useState(false);
  useEffect(() => {
    const look = () => { const r = here.current?.parentElement?.querySelector(":scope > [data-room]"); setMore(!!r && r.scrollHeight - r.clientHeight - r.scrollTop > 24); }, box = here.current?.parentElement;
    look(); const id = setInterval(look, 400); box?.addEventListener("scroll", look, true); return () => { clearInterval(id); box?.removeEventListener("scroll", look, true); };
  }, []);
  return <div ref={here} aria-hidden data-below={more} className="pointer-events-none relative z-20 h-0">{more && <span className="anim-fade absolute inset-x-0 bottom-0 flex h-9 items-end justify-center bg-linear-to-t from-surface/90 to-transparent pb-1"><i className="grid size-6 place-items-center rounded-pill border-2 border-surface bg-accent text-on-accent shadow-card"><ChevronDown className="size-4" strokeWidth={3.5} /></i></span>}</div>;
}

/** Every menu in the game. Centered on wide screens, a bottom sheet on phones. */
export function GameWindow({ open, onOpenChange, title, size = "lg", status = "ready", onRetry, tabs, defaultTab, tab, onTab, bar, tools, above, children, footer }: Props) {
  const { t: tr } = useLang(), flat = useShort();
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
  useWindowKeys(open, onOpenChange);
  // The chosen tab is in view, also when the row of tabs is wider than the screen.
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => { const row = strip.current, on = row?.querySelector<HTMLElement>("[data-state=active]"); if (row && on) row.scrollLeft = Math.max(Math.min(row.scrollLeft, on.offsetLeft - 32), on.offsetLeft + on.offsetWidth + 32 - row.clientWidth); });
  const list = tabs && !body && (
    <Tabs.List ref={strip} aria-label={title} className={clsx("relative flex gap-1 overflow-x-auto", flat ? "min-w-0 flex-1 self-end [scrollbar-width:none]" : "shrink-0 border-b-2 border-accent bg-accent-soft px-2 pt-2")}>
      {tabs.map((t) => (
        <Tabs.Trigger key={t.value} value={t.value}
          className={clsx("shrink-0 rounded-t-md px-3 text-sm font-bold -outline-offset-2", flat ? "h-10 text-on-hud hover:bg-surface/20 data-[state=active]:bg-surface data-[state=active]:text-accent data-[state=active]:outline-accent" : "h-11 text-accent hover:bg-surface data-[state=active]:bg-accent data-[state=active]:text-on-accent data-[state=active]:outline-on-accent")}>
          {t.label}
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  );
  const head = (
    <header className="on-hud gloss-blue flex shrink-0 items-center justify-between gap-3 rounded-t-[18px] py-1.5 pr-2 pl-4 text-on-hud short:min-h-11 short:rounded-none short:py-0 short:pr-[max(0.5rem,var(--sr))] short:pl-[max(1rem,var(--sl))]">
      <Dialog.Title className={clsx("wide lettering text-lg short:text-base", tools && "max-sm:text-base max-sm:leading-5", flat && (list || bar) && "max-w-[26%] shrink-0 truncate")}>{title}</Dialog.Title>
      {flat && list}{bar && <div className="min-w-0 flex-1">{bar}</div>}
      {tools && <span className="ml-auto flex shrink-0">{tools}</span>}<Dialog.Close aria-label={tr("Tutup", "Close")} className="gloss-red grid size-11 shrink-0 short:size-10 place-items-center rounded-pill hover:brightness-90"><X aria-hidden className="size-6" strokeWidth={3.5} /></Dialog.Close>
    </header>
  );
  // When a window gets smaller at a press, the second half of a double click lands beside it. That is no wish to close it.
  const inside = useRef({ x: 0, y: 0, at: -1e9 }), again = (x: number, y: number) => performance.now() - inside.current.at < 500 && Math.hypot(x - inside.current.x, y - inside.current.y) < 24;
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={clsx("anim-fade fixed inset-0 bg-hud/55", above ? "z-50" : "z-40")} />
        <Dialog.Content aria-describedby={undefined}
          onPointerDownCapture={(e) => { inside.current = { x: e.clientX, y: e.clientY, at: performance.now() }; }}
          onPointerDownOutside={(e) => { const p = e.detail.originalEvent; if (again(p.clientX, p.clientY)) e.preventDefault(); }}
          onOpenAutoFocus={() => { opener.current = document.activeElement as HTMLElement | null; }}
          onCloseAutoFocus={(e) => { e.preventDefault(); opener.current?.focus(); }}
          className={clsx(
            // clip, not hidden: nothing may scroll the title bar out of view.
            "anim-rise fixed z-50 flex flex-col overflow-clip border-4 border-surface bg-surface shadow-pop",
            "inset-x-0 bottom-0 max-h-[calc(100dvh-2rem-var(--st))] rounded-t-lg border-b-0 pb-[var(--sb)]",
            "md:inset-0 md:m-auto md:h-fit md:max-h-[80dvh] md:rounded-lg md:border-b-4 md:pb-0",
            // On its side a phone has no height to spare: big windows take the whole screen, small ones all of its height.
            size === "sm" ? "short:inset-0 short:m-auto short:h-fit short:max-h-dvh short:max-w-120 short:rounded-lg short:[&_.stage>div]:max-w-[calc((100dvh-10rem)*1.15)]" : "short:inset-0 short:m-0 short:h-dvh short:max-h-none short:max-w-none short:rounded-none short:border-0",
            size === "sm" ? "md:max-w-110" : size === "md" ? "md:max-w-110 short:max-w-none" : size === "xl" ? "md:max-w-[min(1100px,calc(100vw-48px))]" : "md:max-w-[var(--l-window)]",
          )}>
          {list ? (
            <Tabs.Root value={tab} defaultValue={defaultTab ?? tabs![0]?.value} onValueChange={onTab} className="flex min-h-0 flex-col short:flex-1">
              {head}{!flat && list}
              {tabs!.map((t) => <Tabs.Content key={t.value} value={t.value} data-room className={room}>{t.content}</Tabs.Content>)}
              <More />
            </Tabs.Root>
          ) : <>{head}{body ?? <><div tabIndex={0} role="group" aria-label={title} data-room className={room}>{children}</div><More /></>}</>}
          {footer && !body && <footer className="max-md:[&>p]:min-w-0 max-md:[&>p]:flex-[1_1_8rem] short:[&>.mr-auto]:flex short:[&>.mr-auto]:flex-wrap short:[&>.mr-auto]:items-baseline short:[&>.mr-auto]:gap-x-2.5 flex shrink-0 flex-wrap items-center justify-end gap-3 border-t-2 border-line bg-surface-sunken p-3 short:min-h-13 short:gap-2 short:py-1 short:pr-[max(0.75rem,var(--sr))] short:pb-[max(0.25rem,var(--sb))] short:pl-[max(0.75rem,var(--sl))]">{footer}</footer>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
