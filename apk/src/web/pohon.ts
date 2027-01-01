// Mencari dan menggulung tampilan, seperti querySelector, closest, dan scrollIntoView. Dikerjakan di atas pohon tampilan Android sendiri.
type Any = Record<string, any>;
const known = new WeakMap<object, Any>();
export const register = (x: object, tag: string, p: Any) => { const o = known.get(x); if (o) { o.tag = tag; o.p = p; } else known.set(x, { tag, p }); if (process.env.EXPO_PUBLIC_UJI) (globalThis as Any).__semua?.add(x); };
/** Kanvas bukan tampilan Android, jadi dicatat tampilan mana yang mewakilinya. */
const face = new WeakMap<object, any>(), back = new WeakMap<object, any>();
export function twin(view: object, canvas: any, p: Any) { face.set(view, canvas); back.set(canvas, view); register(canvas, "canvas", p); if (!("parentElement" in canvas)) { put(canvas, "parentElement", { get: () => parentOf(canvas) }); put(canvas, "closest", { value: (s: string) => { for (let e = canvas; e; e = parentOf(e)) if (matches(e, s)) return e; return null; } }); } }
const kidsOf = (x: any): any[] => { let l: any[] = []; try { l = Array.from(original(x, "children") ?? []); } catch { return []; } return l.flatMap((k) => (face.has(k) ? [face.get(k)] : known.has(k) ? [k] : kidsOf(k))); };
const parentOf = (x0: any): any => { const x = back.get(x0) ?? x0; let p = null; try { p = original(x, "parentElement"); } catch {} return !p ? null : known.has(p) ? p : parentOf(p); };
/** Tampilan terdekat yang dibuat oleh layar game, mulai dari x sendiri. */
export const near = (x: any): any => (!x || typeof x !== "object" ? null : known.has(x) ? x : parentOf(x));
function original(x: any, name: string) { let o = Object.getPrototypeOf(x); while (o) { const d = Object.getOwnPropertyDescriptor(o, name); if (d) return d.get ? d.get.call(x) : d.value; o = Object.getPrototypeOf(o); } return undefined; }
function matches(x: any, sel: string): boolean {
  const i = known.get(x); if (!i) return false;
  return sel.split(",").some((s) => { s = s.trim(); if (!s || s.includes(":")) return false; const tag = /^[a-z0-9]+/i.exec(s)?.[0]; if (tag && tag !== i.tag) return false; for (const m of s.matchAll(/\.([\w-]+)/g)) if (!String(i.p.className ?? "").split(/\s+/).includes(m[1])) return false; for (const m of s.matchAll(/\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]/g)) { const v = i.p[m[1]]; if (v === undefined || v === null || (m[2] === undefined && v === false && !/^aria/.test(m[1])) || (m[2] !== undefined && String(v) !== m[2])) return false; } return true; });
}
function find(x: any, sel: string, all: any[] | null): any { const only = /^:scope\s*>\s*/.exec(sel), s = only ? sel.slice(only[0].length) : sel; for (const k of kidsOf(x)) { if (matches(k, s)) { if (!all) return k; all.push(k); } if (!only) { const f = find(k, s, all); if (f && !all) return f; } } return null; }
const scrolls = (x: any) => typeof x?.scrollResponderScrollTo === "function" || typeof x?.getInnerViewNode === "function";
function show(x: any, o: any) {
  let up = parentOf(x); while (up && !scrolls(up)) up = parentOf(up); if (!up) return; const how = typeof o === "object" ? o : {}, a = x.getBoundingClientRect(), b = up.getBoundingClientRect(), move = (from: number, size: number, start: number, room: number, k: string) => { const d0 = from - start, d1 = from + size - (start + room); return k === "center" ? from + size / 2 - (start + room / 2) : k === "start" ? d0 : k === "end" ? d1 : d0 < 0 ? d0 : d1 > 0 ? Math.min(d1, d0) : 0; };
  const wide = !!known.get(up)?.across, dy = wide ? 0 : move(a.top, a.height, b.top, b.height, how.block ?? "start"), dx = wide ? move(a.left, a.width, b.left, b.width, how.inline ?? "nearest") : 0; if (Math.abs(dx) + Math.abs(dy) < 1) return;
  up.scrollTo({ left: Math.max(0, up.scrollLeft + dx), top: Math.max(0, up.scrollTop + dy), behavior: how.behavior });
}
const put = (x: any, name: string, d: PropertyDescriptor) => { try { Object.defineProperty(x, name, { configurable: true, ...d }); } catch {} };
/** Dipasang sekali pada setiap tampilan. */
export function grow(x: any) {
  put(x, "parentElement", { get: () => parentOf(x) }); put(x, "children", { get: () => kidsOf(x) }); put(x, "firstElementChild", { get: () => kidsOf(x)[0] ?? null });
  put(x, "querySelector", { value: (s: string) => find(x, s, null) }); put(x, "querySelectorAll", { value: (s: string) => { const l: any[] = []; find(x, s, l); return l; } });
  put(x, "closest", { value: (s: string) => { for (let e = x; e; e = parentOf(e)) if (matches(e, s)) return e; return null; } }); put(x, "matches", { value: (s: string) => matches(x, s) }); put(x, "scrollIntoView", { value: (o: any) => { setTimeout(() => { try { show(x, o); } catch {} }, 0); } });
  put(x, "dataset", { get: () => { const p = known.get(x)?.p ?? {}, o: Any = {}; for (const k in p) if (k.startsWith("data-")) o[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = String(p[k]); return o; } }); put(x, "getAttribute", { value: (k: string) => { const v = known.get(x)?.p[k]; return v === undefined ? null : String(v); } });
  if (typeof x.scrollTo === "function") for (const [n, side] of [["scrollTop", "top"], ["scrollLeft", "left"]] as const) put(x, n, { get: () => original(x, n) ?? 0, set: (v: number) => { if (Math.abs((original(x, n) ?? 0) - v) >= 1) x.scrollTo({ [side]: v }); } });
  else for (const n of ["scrollTop", "scrollLeft"]) put(x, n, { value: 0, writable: true });
}
export const across = (x: any) => { const i = known.get(x); if (i) i.across = true; };
