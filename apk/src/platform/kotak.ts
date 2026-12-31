// Penyimpanan milik satu akun, dengan bentuk localStorage. Isinya ditulis seketika ke MMKV, lalu disalin ke berkas akun oleh akun.ts.
import { createMMKV, type MMKV } from "react-native-mmkv";

/** Milik HP ini, bukan milik akun: bahasa, suara, dan akun terakhir. */
export const shared = createMMKV({ id: "garasi-gembul" });
const common = new Set(["garage-lang", "garage-sound"]);
let mine: MMKV | null = null; const changed = new Set<() => void>();
export const onChange = (f: () => void) => { changed.add(f); return () => { changed.delete(f); }; };
export const openBox = (key: string | null) => { mine = key ? createMMKV({ id: `akun-${key}` }) : null; };
const at = (k: string) => (common.has(k) ? shared : mine);
const methods = {
  getItem: (k: string): string | null => at(k)?.getString(k) ?? null,
  setItem(k: string, v: string) { const b = at(k); if (!b) throw new Error("belum masuk akun"); b.set(k, String(v)); if (b === mine) changed.forEach((f) => f()); },
  removeItem(k: string) { const b = at(k); b?.remove(k); if (b === mine) changed.forEach((f) => f()); },
  key: (i: number) => mine?.getAllKeys()[i] ?? null, clear() { mine?.clearAll(); },
};
export const dump = (): Record<string, string> => Object.fromEntries((mine?.getAllKeys() ?? []).map((k) => [k, mine!.getString(k) ?? ""]));
export const fill = (all: Record<string, string>) => { mine?.clearAll(); for (const [k, v] of Object.entries(all)) mine?.set(k, v); };
/** Object.keys(localStorage) dipakai oleh game, jadi kuncinya harus terlihat. */
export const box = new Proxy(methods as Record<string, unknown>, {
  get: (o, k: string) => (k in methods ? o[k] : k === "length" ? mine?.getAllKeys().length ?? 0 : methods.getItem(k) ?? undefined),
  ownKeys: () => mine?.getAllKeys() ?? [], has: (_, k: string) => k in methods || !!mine?.contains(k), getOwnPropertyDescriptor: (_, k: string) => (mine?.contains(k) ? { enumerable: true, configurable: true, value: mine.getString(k) } : undefined),
}) as unknown as Storage;
