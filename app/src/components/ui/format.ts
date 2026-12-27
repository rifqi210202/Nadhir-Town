import type { Lang } from "@/game/i18n";

const number = { id: new Intl.NumberFormat("id"), en: new Intl.NumberFormat("en") };
const compact = { id: new Intl.NumberFormat("id", { notation: "compact", maximumFractionDigits: 1 }), en: new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }) };
const units = { id: [" jam", " mnt", " dtk"], en: ["h", "m", "s"] };

/** 12500 -> "12,500", 1250000 -> "1.3M". */
export const formatAmount = (n: number, lang: Lang = "en") => (n >= 1_000_000 ? compact : number)[lang].format(n);

/** Seconds left, two units at most: 45 -> "45s", 272 -> "4m 32s", 86000 -> "23h 53m". */
export function formatTime(seconds: number, lang: Lang = "en") {
  const s = Math.max(0, Math.ceil(seconds)), [H, M, S] = units[lang];
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  if (h) return m ? `${h}${H} ${m}${M}` : `${h}${H}`;
  if (m) return s % 60 ? `${m}${M} ${s % 60}${S}` : `${m}${M}`;
  return `${s}${S}`;
}

/** For long waits, in days and hours: 300000 -> "3 days 11h". Under a day it is formatTime, to the minute. */
export function formatDays(seconds: number, lang: Lang = "en") {
  const s = Math.max(0, Math.ceil(seconds / 60) * 60), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600);
  if (!d) return formatTime(s, lang);
  return `${d}${lang === "id" ? " hari" : d > 1 ? " days" : " day"}${h ? ` ${h}${units[lang][0]}` : ""}`;
}
