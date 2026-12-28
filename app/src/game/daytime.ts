// Day and night in the garage. It follows the clock of the player's own device and only changes how things look, so nobody has to stay up for a reward.
import { useSyncExternalStore } from "react";
import type { Text } from "./i18n";

export type DayPart = "dawn" | "day" | "dusk" | "night";
export type SkyChoice = "auto" | DayPart;
/** `from` is the hour it begins. The night runs past midnight. */
export const dayParts: { id: DayPart; name: Text; from: number }[] = [
  { id: "dawn", name: ["Pagi", "Morning"], from: 5 }, { id: "day", name: ["Siang", "Day"], from: 7 }, { id: "dusk", name: ["Senja", "Dusk"], from: 17 }, { id: "night", name: ["Malam", "Night"], from: 19 },
];
export const partAt = (hour: number): DayPart => dayParts.findLast((p) => hour >= p.from)?.id ?? "night";
/** What the part looks like in a race and in a photo, which know three kinds of light. */
export const lightOf = (p: DayPart): "day" | "dusk" | "night" => (p === "dawn" ? "dusk" : p);

const KEY = "garage-sky", choices: SkyChoice[] = ["auto", "dawn", "day", "dusk", "night"], listeners = new Set<() => void>();
let choice: SkyChoice = "auto", read = false;
export const skyChoice = (): SkyChoice => {
  if (!read && typeof localStorage !== "undefined") { read = true; try { const x = localStorage.getItem(KEY) as SkyChoice; if (choices.includes(x)) choice = x; } catch {} }
  return choice;
};
export function chooseSky(c: SkyChoice) { skyChoice(); choice = c; try { localStorage.setItem(KEY, c); } catch {} listeners.forEach((f) => f()); }
export const useSky = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, skyChoice, () => "auto" as const);
/** The part of the day to show. `now` keeps it up to date while the game is open. */
export const useDayPart = (now: number): DayPart => { const c = useSky(); return c === "auto" ? partAt(new Date(now).getHours()) : c; };
