const number = new Intl.NumberFormat("en");
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/** 12500 -> "12,500", 1250000 -> "1.3M". */
export const formatAmount = (n: number) => (n >= 1_000_000 ? compact : number).format(n);

/** Seconds left, two units at most: 45 -> "45s", 272 -> "4m 32s", 86000 -> "23h 53m". */
export function formatTime(seconds: number) {
  const s = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  if (h) return m ? `${h}h ${m}m` : `${h}h`;
  if (m) return s % 60 ? `${m}m ${s % 60}s` : `${m}m`;
  return `${s}s`;
}
