// Daftar ratusan kartu, misalnya Galeri mobil ("data-long" di layarnya). Hanya baris di sekitar layar yang dipasang. Baris yang sudah jauh dilepas lagi, tempatnya tetap setinggi aslinya.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { View } from "react-native";
import { near } from "./pohon";

type Row = { view: any; on: boolean; top: number; h: number; set: (on: boolean) => void };
const rows = new Set<Row>(); let dirty = true, seen = -1, moved = 0, tall = 0, fresh = 0, timer: ReturnType<typeof setInterval> | null = null;
/** Sudah berapa lama daftar panjangnya diam, dalam milidetik. Pekerjaan berat menunggu sampai jari berhenti menggulir. */
export const still = () => (rows.size ? Date.now() - moved : Infinity);
const roll = (x: any) => { let up = near(x); while (up && typeof up.getInnerViewNode !== "function" && typeof up.scrollResponderScrollTo !== "function") up = up.parentElement; return up; };
function look() {
  const one = rows.values().next().value, up = one && roll(one.view); if (!up) return;
  const at = up.scrollTop; if (at !== seen) { if (seen >= 0) moved = Date.now(); seen = at; } else if (!dirty) return;
  if (dirty) { const box = up.getBoundingClientRect(); tall = box.height; dirty = false; if (!tall) { dirty = true; return; } for (const r of rows) { const b = r.view?.getBoundingClientRect(); if (b) { r.top = b.top - box.top + at; r.h = b.height; } } }
  const gap = (r: Row) => Math.max(0, r.top - (at + tall), at - (r.top + r.h)), wait: Row[] = [];
  for (const r of rows) { const far = gap(r); if (r.on ? far > tall * 2 : far < tall * 0.9) { if (r.on) { r.on = false; r.set(false); } else wait.push(r); } }
  // Sedikit demi sedikit, yang paling dekat dulu, supaya sentuhan tetap lancar.
  wait.sort((a, b) => gap(a) - gap(b)).forEach((r, i) => { if (i < 3) { r.on = true; r.set(true); } else dirty = true; });
}
export function Baris({ guess, children }: { /** Perkiraan tinggi baris yang belum pernah dipasang. */ guess: number; children: ReactNode }) {
  const [on, set] = useState(() => { if (!fresh) setTimeout(() => { fresh = 0; }, 60); return ++fresh <= 7; }), view = useRef<any>(null), me = useRef<Row | null>(null), high = useRef(0);
  useEffect(() => { const r: Row = { view: view.current, on, top: 0, h: 0, set }; me.current = r; if (!rows.size) { seen = -1; moved = 0; } rows.add(r); dirty = true; timer ??= setInterval(look, 80); return () => { rows.delete(r); dirty = true; if (!rows.size && timer) { clearInterval(timer); timer = null; } }; }, []);
  return <View ref={view} collapsable={false} style={on ? undefined : { height: high.current || guess }} onLayout={(e) => { dirty = true; if (me.current?.on ?? on) high.current = e.nativeEvent.layout.height; }}>{on ? children : null}</View>;
}
