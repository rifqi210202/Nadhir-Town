"use client";
import clsx from "clsx";
import { CircleAlert, CircleCheck, Info, TrendingUp, X } from "lucide-react";
import { Toast } from "radix-ui";
import { uid, useLang } from "@/game/i18n";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

const tones = {
  reward: { Icon: CircleCheck, look: "text-success" },
  level: { Icon: TrendingUp, look: "text-accent" },
  info: { Icon: Info, look: "text-accent" },
  error: { Icon: CircleAlert, look: "text-danger" },
};
type Message = { tone: keyof typeof tones; title: string; detail?: string };

const Push = createContext<(m: Message) => void>(() => {});
export const useToast = () => useContext(Push);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useLang();
  const [items, setItems] = useState<(Message & { id: string })[]>([]);
  const push = useCallback((m: Message) => setItems((all) => [...all.slice(-1), { ...m, id: uid() }]), []);
  return (
    <Push value={push}>
      <Toast.Provider swipeDirection="up" label={t("Pemberitahuan", "Notification")} duration={4000}>
        {children}
        {items.map(({ id, tone, title, detail }) => {
          const { Icon, look } = tones[tone];
          return (
            <Toast.Root key={id} type={tone === "error" ? "foreground" : "background"} onOpenChange={(open) => !open && setItems((all) => all.filter((m) => m.id !== id))}
              className="anim-rise flex items-start gap-3 rounded-md border-3 border-accent bg-surface p-3 max-md:gap-2 max-md:p-2 short:gap-2 short:p-2 shadow-pop">
              <Icon aria-hidden className={clsx("mt-0.5 size-5 shrink-0", look)} />
              <div className="grow">
                <Toast.Title className="font-semibold max-md:text-sm short:text-sm short:leading-4.5">{title}</Toast.Title>
                {detail && <Toast.Description className="text-sm text-muted max-md:text-xs short:text-xs">{detail}</Toast.Description>}
              </div>
              <Toast.Close aria-label={t("Tutup pesan", "Dismiss")} className="-m-2 grid size-10 shrink-0 place-items-center rounded-md hover:bg-surface-sunken"><X aria-hidden className="size-4" /></Toast.Close>
            </Toast.Root>
          );
        })}
        <Toast.Viewport className="fixed right-17 left-3 top-[calc(0.5rem+var(--st))] z-60 mx-auto flex max-w-90 flex-col gap-2 md:top-20 md:right-4 md:left-auto md:mx-0 md:w-90 short:top-12.5 short:right-auto short:left-1/2 short:w-80 short:-translate-x-1/2 short:[body:has([data-visit])_&]:top-1 short:[body:has([role=dialog])_&]:left-[max(0.5rem,var(--sl))] short:[body:has([role=dialog])_&]:w-72 short:[body:has([role=dialog])_&]:translate-x-0 short:[body:has([role=dialog])_&>*:not(:last-child)]:hidden" />
      </Toast.Provider>
    </Push>
  );
}
