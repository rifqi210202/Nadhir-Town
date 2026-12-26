"use client";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { ToastProvider } from "@/components/ui/toast";
import { carModel, STARTER_CAR } from "@/game/catalog";
import { useT } from "@/game/i18n";
import { GameProvider } from "@/game/store";
import { Garage } from "./garage";
import { TownView } from "./town-view";
import { LanguageChoice } from "./windows";

export function Play() {
  const t = useT();
  return (
    <ToastProvider>
      <GameProvider fallback={(status, api) => status === "none" ? <Start create={api.create} /> : (
        <main className="grid min-h-dvh place-items-center">{status === "loading" ? <p role="status" className="flex items-center gap-2 text-muted"><LoaderCircle aria-hidden className="size-5 animate-spin" />{t("Membuka garasi", "Opening the garage")}</p>
          : <EmptyState icon={TriangleAlert} title={t("Data garasi rusak", "This save cannot be read")} action={<Button onClick={api.reset}>{t("Mulai garasi baru", "Start a new garage")}</Button>}>{t("Data lama tetap disimpan sebagai cadangan di browser ini.", "The old data stays in this browser as a backup.")}</EmptyState>}</main>)}>
        <Garage />
      </GameProvider>
    </ToastProvider>
  );
}

/** S02. The game has no accounts by choice: a name is all it asks, and the save stays in this browser. */
function Start({ create }: { create: (name: string) => Promise<void> }) {
  const t = useT(), [name, setName] = useState(""), [error, setError] = useState<string>(), [busy, setBusy] = useState(false), car = carModel(STARTER_CAR);
  const go = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[\p{L}\p{N}_]{3,20}$/u.test(name.trim())) return setError(t("Pakai 3 sampai 20 huruf atau angka, tanpa spasi", "Use 3 to 20 letters or numbers, no spaces"));
    setBusy(true); try { await create(name); } catch { setError(t("Browser menolak menyimpan data", "The browser refused to store data")); setBusy(false); }
  };
  return (
    <main className="relative grid min-h-dvh place-items-center p-4">
      <TownView road={62} />
      <form onSubmit={go} noValidate className="relative w-full max-w-110 rounded-lg border-4 border-accent bg-surface p-4 shadow-pop">
        <CarStage model={car.id} paint={car.paint} label={car.name} className="mb-4 rounded-md" carClass="max-w-70" />
        <h1 className="wide text-xl">{t("Beri nama garasimu", "Name your garage")}</h1>
        <p className="mt-1 mb-4 text-muted">{t(`Kamu mulai dengan ${car.name}, satu lapak servis, dan 1.200 koin.`, `You start with a ${car.name}, one work bay and 1,200 coins.`)}</p>
        <Field label={t("Nama pemain", "Player name")} value={name} autoComplete="off" maxLength={24} onChange={(e) => { setName(e.target.value); setError(undefined); }} error={error} hint={t("3 sampai 20 huruf atau angka", "3 to 20 letters or numbers")} />
        <Button type="submit" size="lg" className="mt-4 w-full" loading={busy}>{t("Buka garasi", "Open the garage")}</Button>
        <p className="my-3 text-sm text-muted">{t("Tidak perlu akun. Progres tersimpan otomatis di browser ini saja.", "No account needed. Progress is saved automatically, in this browser only.")}</p>
        <LanguageChoice />
      </form>
    </main>
  );
}
