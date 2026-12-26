"use client";
import { Maximize, Minimize, RotateCwSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useLang } from "@/game/i18n";
import { toggleFull, turnScreen, useScreen } from "@/game/screen";
import { RoundTool } from "./scene";

/** What both places do: fill the screen, turn it, and say what to do when the browser refuses. */
function useScreenButtons() {
  const { t } = useLang(), toast = useToast(), screen = useScreen();
  return { ...screen, fullName: screen.full ? t("Keluar dari layar penuh", "Leave full screen") : t("Layar penuh", "Full screen"), turnName: t("Putar layar", "Turn the screen"),
    fill: async () => { if (!(await toggleFull())) toast({ tone: "error", title: t("Browser ini menolak layar penuh", "This browser refused full screen") }); },
    turn: async () => { if (!(await turnScreen())) toast({ tone: "info", title: t("Miringkan HP-mu", "Turn your phone"), detail: t("Game ikut berputar. Kalau tidak, matikan kunci rotasi di HP.", "The game turns along. If it does not, switch off the rotation lock of your phone.") }); } };
}
/** On the garage: round buttons beside the others. */
export function ScreenTools() {
  const s = useScreenButtons();
  return <>{s.can && <RoundTool label={s.fullName} onPress={s.fill}>{s.full ? <Minimize aria-hidden className="size-6" strokeWidth={2.75} /> : <Maximize aria-hidden className="size-6" strokeWidth={2.75} />}</RoundTool>}
    {s.touch && <RoundTool label={s.turnName} onPress={s.turn}><RotateCwSquare aria-hidden className="size-6" strokeWidth={2.5} /></RoundTool>}</>;
}
/** In the settings, with words. */
export function ScreenChoices() {
  const s = useScreenButtons(), { t } = useLang(); if (!s.can && !s.touch) return null;
  return (
    <section aria-labelledby="screen" className="mt-4"><h3 id="screen" className="wide mb-1.5 text-base">{t("Layar", "Screen")}</h3>
      <div className="flex flex-wrap gap-2">{s.can && <Button variant="secondary" onClick={s.fill}>{s.full ? <Minimize aria-hidden className="size-5" /> : <Maximize aria-hidden className="size-5" />}{s.fullName}</Button>}
        {s.touch && <Button variant="secondary" onClick={s.turn}><RotateCwSquare aria-hidden className="size-5" />{s.turnName}</Button>}</div>
      {!s.can && !("claude" in window) && !matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches && <p className="mt-2 text-sm text-muted">{t("Di iPhone, tekan Bagikan di Safari, lalu Tambahkan ke Layar Utama. Dari sana game terbuka tanpa bilah Safari. Progresmu tidak ikut pindah, jadi simpan dulu Cadangan di bawah.", "On an iPhone, press Share in Safari, then Add to Home Screen. From there the game opens without the bars of Safari. Your progress does not come along, so save a Backup below first.")}</p>}
    </section>
  );
}
