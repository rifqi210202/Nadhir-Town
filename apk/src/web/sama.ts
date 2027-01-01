// Layar game dihitung ulang beberapa kali sedetik karena waktunya berjalan. Di sini diputuskan bagian mana yang isinya benar-benar berubah. Yang sama tidak disentuh lagi.
import { isValidElement } from "react";

type Any = Record<string, any>;
/** Props yang sedang terpasang -> props terbaru yang isinya sama. Tombol selalu memanggil fungsi terbaru, walau tampilannya tidak dihitung ulang. */
const newest = new WeakMap<object, Any>(), seen = new WeakMap<object, { a: any; r: boolean }>(), wraps = new WeakMap<object, Any>();
export const fresh = (p: Any): Any => newest.get(p) ?? p;
const hook = (k: string) => k === "ref" || (k.length > 2 && k[0] === "o" && k[1] === "n" && k.charCodeAt(2) < 91);
/** Props untuk satu tag: setiap fungsi "on..." diganti dengan penerus ke fungsi terbaru. */
export function live(p: Any): Any { let o = wraps.get(p); if (o) return o; o = { ...p }; for (const k in p) if (k !== "ref" && hook(k) && typeof p[k] === "function") o[k] = (...a: any[]) => fresh(p)[k]?.(...a); wraps.set(p, o); return o; }

function equal(a: any, b: any, deep: number): boolean {
  if (Object.is(a, b)) return true; if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a)) { if (!Array.isArray(b) || a.length !== b.length || a.length > 600) return false; for (let i = 0; i < a.length; i++) if (!equal(a[i], b[i], deep)) return false; return true; }
  if (isValidElement(a)) return isValidElement(b) && element(a as Any, b as Any);
  if (deep > 2 || Object.getPrototypeOf(a) !== Object.prototype || Object.getPrototypeOf(b) !== Object.prototype) return false;
  const k = Object.keys(a); if (k.length > 24 || k.length !== Object.keys(b).length) return false; for (const x of k) if (!(x in b) || !equal(a[x], b[x], deep + 1)) return false; return true;
}
function element(a: Any, b: Any): boolean { if (a.type !== b.type || a.key !== b.key) return false; return props(a.props, b.props, !!a.type?.tag); }
/** `tag`: props milik satu tag. Untuk komponen lain, fungsi yang berganti berarti isinya berubah. */
function props(a: Any, b: Any, tag: boolean): boolean {
  if (a === b) return true; const had = seen.get(b); if (had && had.a === a) return had.r;
  const ka = Object.keys(a), kb = Object.keys(b); let r = ka.length === kb.length; if (r) for (const k of ka) { if (!(k in b)) { r = false; break; } if (tag && typeof a[k] === "function" && typeof b[k] === "function" && hook(k)) continue; if (!equal(a[k], b[k], 0)) { r = false; break; } }
  seen.set(b, { a, r }); if (r && tag) newest.set(a, b); return r;
}
export const sameTag = (a: Any, b: Any) => props(a, b, true);

const flatSame = (a: any, b: any) => { if (a === b) return true; if (!a || !b) return false; const k = Object.keys(a); if (k.length !== Object.keys(b).length) return false; for (const x of k) if (!Object.is(a[x], b[x])) return false; return true; };
/** Memakai lagi benda yang lama kalau isinya sama. */
export function hold<T extends Any>(ref: { current: any }, next: T): T { const old = ref.current; if (old && Object.keys(old).length === Object.keys(next).length && Object.keys(next).every((k) => Object.is(old[k], next[k]) || (typeof next[k] === "object" && flatSame(old[k], next[k])))) return old; ref.current = next; return next; }
const derived = new WeakMap<object, Map<string, any>>();
export function derive<T extends object>(from: T, key: string, make: () => T): T { let m = derived.get(from); if (!m) derived.set(from, (m = new Map())); let x = m.get(key); if (!x) m.set(key, (x = make())); return x; }
