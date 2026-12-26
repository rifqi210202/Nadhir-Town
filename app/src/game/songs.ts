// The player's own songs. A song is far too large for the save, so they live in a database of this browser, next to it. They never leave the device.
export type Song = { id: string; name: string; size: number; seconds: number; file: Blob };

/** How many songs there is room for, and how large one may be. */
export const SONGS = 20, SONG_SIZE = 30_000_000;

/** What to call a song: its file name without the ending. */
export const songName = (file: string) => file.replace(/\.[a-z0-9]{2,4}$/i, "").replace(/_+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "Lagu";
/** The song after this one, around and around. Null when there is none. */
export function songAfter(ids: string[], id: string | null): string | null { return ids.length ? ids[(ids.indexOf(id ?? "") + 1) % ids.length] : null; }
/** 3:07 */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

let base: Promise<IDBDatabase> | null = null;
const open = () => (base ??= new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open("garage-songs", 1); r.onupgradeneeded = () => r.result.createObjectStore("songs", { keyPath: "id" }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error("blocked"));
}).catch((e) => { base = null; throw e; }));
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open(); return new Promise((ok, no) => { const t = db.transaction("songs", mode), r = f(t.objectStore("songs")); t.oncomplete = () => ok(r.result); t.onabort = t.onerror = () => no(t.error ?? r.error); });
}
export const shelf = {
  /** Oldest first. */
  all: async () => ((await run("readonly", (s) => s.getAll())) as (Song & { at: number })[]).sort((a, b) => a.at - b.at),
  /** Fails when the browser has no room left. */
  add: (song: Song, at: number) => run("readwrite", (s) => s.add({ ...song, at })),
  drop: (id: string) => run("readwrite", (s) => s.delete(id)),
};

/** Asks the browser whether it can play a file, and how long it takes. Throws "kind" when it cannot. */
export function measure(file: Blob): Promise<number> {
  const url = URL.createObjectURL(file), el = document.createElement("audio"); el.preload = "metadata";
  return new Promise<number>((ok, no) => {
    const late = setTimeout(() => no(new Error("kind")), 10_000);
    el.onloadedmetadata = () => { clearTimeout(late); if (el.duration > 0) ok(Number.isFinite(el.duration) ? el.duration : 0); else no(new Error("kind")); }; el.onerror = () => { clearTimeout(late); no(new Error("kind")); }; el.src = url;
  }).finally(() => { el.onerror = null; el.removeAttribute("src"); el.load(); URL.revokeObjectURL(url); });
}
