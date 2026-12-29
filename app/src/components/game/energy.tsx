"use client";
import { BatteryIcon, FuelIcon } from "@/components/ui/game-icons";
import { isElectric } from "@/game/charge";
import { useLang } from "@/game/i18n";

/** What a car runs on, in words and as an icon. Electric cars have a battery, the others a tank. Without a car it names both. */
export function useEnergy() {
  const { t } = useLang();
  return (c?: { model: string }) => (c && isElectric(c)
    ? { electric: true, Icon: BatteryIcon, word: t("baterai", "charge"), Word: t("Baterai", "Battery"), tank: t("Baterai", "Battery"), full: t("Baterai penuh", "The battery is full"), short: t("Baterai kurang", "Not enough charge"), empty: t("Baterai habis", "Battery empty"), filling: t("Sedang mengecas", "Charging") }
    : { electric: false, Icon: FuelIcon, word: c ? t("bensin", "fuel") : t("bensin atau baterai", "fuel or charge"), Word: t("Bensin", "Fuel"), tank: t("Tangki", "Tank"), full: t("Tangki penuh", "The tank is full"), short: t("Bensin kurang", "Not enough fuel"), empty: t("Bensin habis", "Out of fuel"), filling: t("Sedang isi bensin", "At the pump") });
}
/** What a hard race wore on, as a sentence. */
export function useWorn() {
  const { t } = useLang();
  return (x: { electric?: true }) => (x.electric ? t("Baterai, pendingin, rem, dan saringan kabin mobilmu ikut aus.", "It wore on the battery, coolant, brakes and cabin filter of your car.") : t("Oli, busi, rem, dan saringan udara mobilmu ikut aus.", "It wore on the oil, plugs, brakes and air filter of your car."));
}
