// The pictures players use as a livery. They live next to the save in this browser, each under its own key, so the save itself stays small.
import { isPicture } from "./livery";

const KEY = "garage-livery-", held = new Map<string, string>();
export const pictures = {
  get(id: string): string | null { const x = held.get(id) ?? (typeof localStorage === "undefined" ? null : localStorage.getItem(KEY + id)); return isPicture(x) ? x : null; },
  /** Throws when the browser has no room left. */
  put(id: string, data: string) { localStorage.setItem(KEY + id, data); held.set(id, data); },
  /** Drops everything that is not in the list. */
  keep(ids: string[]) { for (const id of [...held.keys()]) if (!ids.includes(id)) held.delete(id); for (const k of Object.keys(localStorage)) if (k.startsWith(KEY) && !ids.includes(k.slice(KEY.length))) localStorage.removeItem(k); },
  all: (ids: string[]) => Object.fromEntries(ids.flatMap((id) => { const x = pictures.get(id); return x ? [[id, x]] : []; })),
};
