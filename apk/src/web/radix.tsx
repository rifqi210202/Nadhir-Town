// Pengganti radix-ui: jendela, tab, dan pesan sebagai tampilan Android biasa.
import { Component, createContext, createElement, Fragment, use, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type Context, type ReactNode } from "react";
import { View } from "react-native";
import { slots } from "./dom";
const antre = require("./antre") as { open(): void };
import { base, Ctx, host } from "./host";
import { PlaceCtx } from "./petak";

type Any = Record<string, any>;
const div = (p: Any) => createElement(host("div"), p), button = (p: Any) => createElement(host("button"), { type: "button", ...p });
// ---- Lapisan paling depan: jendela dan pesan dipasang di sini, di luar daftar yang bisa digeser.
const tops = new Map<number, ReactNode>(), ears = new Set<() => void>(); let next = 1, list: [number, ReactNode][] = []; const tell = () => { list = [...tops].sort((a, b) => a[0] - b[0]); ears.forEach((f) => f()); };
export function TopLayer() { const all = useSyncExternalStore((f) => { ears.add(f); return () => ears.delete(f); }, () => list); return <>{all.map(([id, c]) => <View key={id} pointerEvents="box-none" style={{ position: "absolute", inset: 0, zIndex: 60 + id / 1e4 }}><Ctx value={base}>{c}</Ctx></View>)}</>; }
/** Isi yang dipasang di tempat lain tetap harus melihat data dari tempat asalnya: game, bahasa, dan seterusnya. Kelas ini mencari semua sumber data di atasnya, lalu menyediakannya lagi. */
class Carry extends Component<{ send: (n: ReactNode) => void; children?: ReactNode }> {
  render() {
    const found: Context<any>[] = []; let f = (this as Any)._reactInternals?.return; while (f) { if (f.tag === 10) { const c = f.type?._context ?? f.type; if (c && c !== Ctx && c !== PlaceCtx && !found.includes(c)) found.push(c); } f = f.return; }
    return <Bridge found={found} send={this.props.send}>{this.props.children}</Bridge>;
  }
}
function Bridge({ found, send, children }: { found: Context<any>[]; send: (n: ReactNode) => void; children?: ReactNode }) { let out = children; for (const C of found) out = <C value={use(C)}>{out}</C>; useLayoutEffect(() => { antre.open(); send(out); }); return null; }
function Top({ children }: { children: ReactNode }) { const id = useRef(0); if (!id.current) id.current = next++; useLayoutEffect(() => () => { tops.delete(id.current); tell(); }, []); return <Carry send={(n) => { tops.set(id.current, n); tell(); }}>{children}</Carry>; }
/** createPortal ke sebuah elemen: isinya dipasang di dalam elemen itu. */
export function Portal({ to, children }: { to: any; children?: ReactNode }) { useLayoutEffect(() => () => slots.get(to)?.(null), [to]); return <Carry send={(n) => slots.get(to)?.(n)}>{children}</Carry>; }

const D = createContext<{ open: boolean; set: (o: boolean) => void }>({ open: false, set: () => {} });
export const Dialog = {
  Root: ({ open = false, onOpenChange, children }: Any) => { const set = useRef(onOpenChange); set.current = onOpenChange; const v = useMemo(() => ({ open, set: (o: boolean) => set.current?.(o) }), [open]); return <D value={v}>{children}</D>; },
  Portal: ({ children }: Any) => { const d = use(D); return d.open ? <Top><D value={d}>{children}</D></Top> : null; },
  Overlay: ({ children, ...p }: Any) => { const d = use(D); return div({ ...p, "aria-hidden": true, onClick: () => d.set(false), children }); },
  Content: ({ onPointerDownCapture: _1, onPointerDownOutside: _2, onOpenAutoFocus: _3, onCloseAutoFocus: _4, onEscapeKeyDown: _5, onInteractOutside: _6, "aria-describedby": _7, ...p }: Any) => div({ ...p, role: "dialog", onPointerDown: p.onPointerDown ?? (() => {}) }),
  Title: (p: Any) => createElement(host("h2"), p), Description: (p: Any) => createElement(host("p"), p), Close: ({ asChild: _, ...p }: Any) => { const d = use(D); return button({ ...p, onClick: (e: any) => { p.onClick?.(e); d.set(false); } }); }, Trigger: (p: Any) => { const d = use(D); return button({ ...p, onClick: () => d.set(true) }); },
};
const T = createContext<{ value?: string; set: (v: string) => void }>({ set: () => {} });
export const Tabs = {
  Root: ({ value, defaultValue, onValueChange, orientation: _, activationMode: _a, ...p }: Any) => { const [own, setOwn] = useState(defaultValue), now = value ?? own, set = useCallback((v: string) => { setOwn(v); onValueChange?.(v); }, [onValueChange]); return <T value={useMemo(() => ({ value: now, set }), [now, set])}>{div(p)}</T>; },
  List: ({ loop: _, ...p }: Any) => div(p), Trigger: ({ value, ...p }: Any) => { const t = use(T), on = t.value === value; return button({ ...p, role: "tab", "aria-selected": on, "data-state": on ? "active" : "inactive", onClick: () => t.set(value) }); },
  Content: ({ value, forceMount, ...p }: Any) => { const on = use(T).value === value; return on || forceMount ? div({ ...p, "data-state": on ? "active" : "inactive", hidden: !on }) : null; },
};
// ---- Pesan yang hilang sendiri. Isinya dipasang di dalam Viewport.
const P = createContext<{ add: (id: number, n: ReactNode) => void; drop: (id: number) => void; all: [number, ReactNode][]; ms: number }>({ add: () => {}, drop: () => {}, all: [], ms: 4000 }), C = createContext<() => void>(() => {});
export const Toast = {
  Provider: ({ children, duration = 5000 }: Any) => { const [all, setAll] = useState<[number, ReactNode][]>([]), add = useCallback((id: number, n: ReactNode) => setAll((l) => (l.some((x) => x[0] === id) ? l.map((x) => (x[0] === id ? [id, n] : x)) : [...l, [id, n]])), []), drop = useCallback((id: number) => setAll((l) => l.filter((x) => x[0] !== id)), []); return <P value={useMemo(() => ({ add, drop, all, ms: duration }), [all, duration])}>{children}</P>; },
  Root: ({ onOpenChange, type: _, open: _o, duration, ...p }: Any) => { const { add, drop, ms } = use(P), id = useRef(0), close = useRef(onOpenChange); if (!id.current) id.current = next++; close.current = onOpenChange; useEffect(() => { add(id.current, <C value={() => close.current?.(false)}>{div(p)}</C>); const t = setTimeout(() => close.current?.(false), duration ?? ms); return () => { clearTimeout(t); drop(id.current); }; }, []); return null; },
  Title: div, Description: div, Close: (p: Any) => { const shut = use(C); return button({ ...p, onClick: shut }); }, Action: ({ altText: _, ...p }: Any) => button(p),
  Viewport: (p: Any) => { const { all } = use(P); return all.length ? <Top>{div({ ...p, style: { ...p.style, pointerEvents: "box-none" }, children: all.map(([id, n]) => <Fragment key={id}>{n}</Fragment>) })}</Top> : null; },
};
