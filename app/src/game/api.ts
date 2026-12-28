"use client";
// The data layer. The save lives in this browser and there are no accounts, which is the owner's choice. A player could edit it.
// Every call is async and named after a route in architecture.md, so a server could still replace this file without changing a screen.
import { brand } from "./sponsor.ts";
import * as cat from "./catalog";
import { GameError, newGame, run, upgradeSave, type Actions, type Input, type Outcome, type State } from "./engine";
import { uid } from "./i18n";
import { checkLivery } from "./livery";
import { readPlate } from "./plates";
import { pictures } from "./pictures";
import { pictureIds } from "./profile";
import { makeBackup } from "./save";

const KEY = "garage-save-v1";
export type Loaded = { status: "none" } | { status: "broken" } | { status: "ready"; state: State };

function read(): Loaded {
  const text = localStorage.getItem(KEY);
  if (!text) return { status: "none" };
  try {
    const s = JSON.parse(text) as State;
    if (s.version !== 1 || !Number.isFinite(s.coins) || !cat.lots[s.lot]) return { status: "broken" };
    s.cars.forEach((c) => cat.carModel(c.model)); s.items.forEach((i) => cat.item(i.item)); s.runs.forEach((r) => cat.job(r.job)); s.cars.forEach((c) => (c.rims ?? []).forEach((r) => cat.rim(r))); s.cars.forEach((c) => { const { livery, plate, sponsor, ...fit } = c.fit ?? {}; [...(c.parts ?? []), ...Object.values(fit)].forEach((p) => cat.part(p)); if (livery) checkLivery(livery); if (plate) readPlate(plate); if (sponsor) brand(sponsor); }); s.trips?.forEach((x) => cat.delivery(x.delivery));
    return s.cars.length ? { status: "ready", state: upgradeSave(s, Date.now()) } : { status: "broken" };
  } catch { return { status: "broken" }; }
}
const write = (s: State) => localStorage.setItem(KEY, JSON.stringify(s));
/** A save we could not read is kept under another name. */
const keepBroken = () => { const text = localStorage.getItem(KEY); if (text && read().status === "broken") localStorage.setItem(`${KEY}-broken`, text); };

export const api = {
  now: () => Date.now(),
  async load(): Promise<Loaded> { return read(); },
  async create(name: string): Promise<State> { const s = newGame(name.trim(), uid); write(s); return s; },
  /** Reads the save again first, so a second tab can never collect the same job twice. */
  async act<K extends keyof Actions>(action: K, input: Input<K>): Promise<{ state: State } & Outcome> {
    const now = read(); if (now.status !== "ready") throw new GameError("gone");
    const out = run(now.state, action, input, api.now()); write(out.state); return out;
  },
  /** The save as the text of a file, read fresh so it holds what another tab did too. */
  async backup() { const now = read(); if (now.status !== "ready") throw new GameError("gone"); return { name: now.state.name, text: makeBackup(now.state, api.now(), pictures.all(pictureIds(now.state))) }; },
  /** Puts a checked backup in the place of the current save. */
  async restore(s: State, prints: Record<string, string> = {}) {
    const old = read(), had = old.status === "ready" ? pictureIds(old.state) : [];
    // The pictures go in first. When there is no room for them, nothing has changed yet.
    try { for (const [id, x] of Object.entries(prints)) pictures.put(id, x); keepBroken(); write(s); } catch (e) { pictures.keep(had); throw e; }
    pictures.keep(pictureIds(s));
  },
  /** Starts over. */
  async reset() { if (read().status === "ready") pictures.keep([]); keepBroken(); localStorage.removeItem(KEY); },
  /** Another tab changed the save. */
  onChange(f: () => void) { const h = (e: StorageEvent) => (e.key === KEY || e.key === null) && f(); addEventListener("storage", h); return () => removeEventListener("storage", h); },
};
export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
