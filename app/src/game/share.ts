// A garage as a file for a friend. It holds what a visitor would see and nothing else: no coins, no gems, no progress.
// Whatever a friend sends is checked field by field and copied piece by piece, so nothing unknown gets in.
import { brand } from "./sponsor.ts";
import * as cat from "./catalog.ts";
import { DUEL } from "./duel.ts";
import { livery, readOwn } from "./livery.ts";
import { readPlate } from "./plates.ts";
import { boardOk, cleanBoard, type Stuck } from "./stickers.ts";
import { conflicts, type OwnedCar, type OwnedItem, type Place, type State } from "./engine.ts";

const MARK = "garasi-gembul", HELP = "Ini garasi dari game Garasi Gembul. Cara membuka: buka gamenya, tekan tombol rumah, lalu Teman, lalu Buka file teman. | This is a garage from the game Garasi Gembul. To open it: start the game, press the house button, then Friends, then Open a friend's file.";
/** Far more than a full garage needs. */
export const BIGGEST = 300_000;
type At = [x: number, y: number, turn: Place["turn"]];
/** The garage of a friend, as it was when the file was made. */
export type Pal = { id: string; name: string; level: number; made: number; avatar: cat.Look; lot: number; room: cat.RoomLook; cars: { model: string; paint: string; rim?: string; fit?: cat.Fit; engine?: number; at: At }[]; items: { item: string; at: At }[]; /** How well they drive, 30 to 95. Missing before their first race and in older files. */ skill?: number; /** Stickers on the garage door. Missing in files from before there were any. */ door?: Stuck[] };

/** Pictures of the player stay at home: they would make the file far too big for a chat. */
const known = (fit?: cat.Fit) => { if (!fit?.livery || !readOwn(fit.livery)) return fit; const { livery: _, ...rest } = fit; return rest; };
export function makeVisit(s: State, now: number): string {
  const at = (p: Place): At => [p.x, p.y, p.turn];
  const garage: Pal = { id: s.card, name: s.name, level: s.level, made: now, avatar: s.avatar, lot: s.lot, room: s.room,
    cars: s.cars.flatMap((c) => (c.place ? [{ model: c.model, paint: c.paint, rim: c.rim, fit: known(c.fit), engine: Math.round(cat.tuned(c) * 10) / 10 || undefined, at: at(c.place) }] : [])), items: s.items.flatMap((i) => (i.place ? [{ item: i.item, at: at(i.place) }] : [])), ...(s.duel.form && { skill: Math.round(s.duel.form) }), ...(s.stickers.door.length && { door: s.stickers.door }) };
  return JSON.stringify({ help: HELP, game: MARK, garage });
}

function need(ok: unknown): asserts ok { if (!ok) throw new Error("not a garage"); }
const whole = (x: unknown, low: number, high: number) => { need(Number.isInteger(x) && (x as number) >= low && (x as number) <= high); return x as number; };
const spot = (p: unknown): At => { need(Array.isArray(p) && p.length === 3 && [0, 90, 180, 270].includes(p[2])); return [whole(p[0], 0, 99), whole(p[1], 0, 99), p[2]]; };
const doorOf = (list: unknown) => { need(boardOk(list)); return cleanBoard(list); };
/** Throws on anything this game could not have written. The lookups in the catalog throw on unknown ids. */
export function cleanPal(g: Pal): Pal {
  need(typeof g.id === "string" && /^[\w-]{8,64}$/.test(g.id) && typeof g.name === "string" && /^[\p{L}\p{N}_]{3,20}$/u.test(g.name)); need(Number.isFinite(g.made) && g.made >= 0 && g.made < 8.6e15);
  const lot = whole(g.lot, 0, cat.lots.length - 1), tiles = cat.lots[lot].size ** 2; need(Array.isArray(g.cars) && Array.isArray(g.items) && g.cars.length + g.items.length <= tiles);
  need(cat.validLook(g.avatar) && cat.isRoomStyle("floor", g.room?.floor) && cat.isRoomStyle("wall", g.room.wall)); const { skin, face, hair, hairColor, beard, top, bottom, shoes, hat, glasses } = g.avatar;
  const pal: Pal = { id: g.id, name: g.name, level: whole(g.level, 1, cat.MAX_LEVEL), made: g.made, avatar: { skin, face, hair, hairColor, beard, top, bottom, shoes, hat, glasses }, lot, room: { floor: g.room.floor, wall: g.room.wall },
    cars: g.cars.map((c) => {
      cat.carModel(c.model); need(typeof c.paint === "string" && /^#[0-9a-f]{6}$/.test(c.paint)); if (c.rim !== undefined) cat.rim(c.rim); const fit: cat.Fit = {};
      for (const [slot, id] of Object.entries(c.fit ?? {})) { if (slot === "livery") livery(id); else if (slot === "plate") readPlate(id); else if (slot === "sponsor") brand(id); else need(cat.part(id).slot === slot); fit[slot as cat.Slot] = id; }
      return { model: c.model, paint: c.paint, ...(c.rim && { rim: c.rim }), ...(Object.keys(fit).length && { fit }), ...(c.engine && { engine: whole(+(c.engine * 10).toFixed(6), 0, cat.tunes.length * 10) / 10 }), at: spot(c.at) };
    }), items: g.items.map((i) => { cat.item(i.item); return { item: i.item, at: spot(i.at) }; }), ...(g.skill !== undefined && { skill: whole(g.skill, DUEL.low, DUEL.high) }), ...(g.door !== undefined && { door: doorOf(g.door) }) };
  need(conflicts(palGarage(pal)).size === 0); return pal;
}
/** Reads the text of a file. "backup" means somebody sent their whole save by mistake. */
export function readVisit(text: string): Pal | "backup" | null {
  try {
    if (text.length > BIGGEST * 7) return null; const file = JSON.parse(text) as { game?: unknown; save?: unknown; garage?: Pal }; if (file.game !== MARK) return null;
    if (file.save) return "backup"; return text.length <= BIGGEST && file.garage ? cleanPal(file.garage) : null;
  } catch { return null; }
}
/** In the shape of a save, so the same scene draws it. */
export function palGarage(p: Pal): Pick<State, "name" | "lot" | "room" | "avatar"> & { cars: OwnedCar[]; items: OwnedItem[] } {
  const place = ([x, y, turn]: At): Place => ({ x, y, turn });
  return { name: p.name, lot: p.lot, room: p.room, avatar: p.avatar, cars: p.cars.map(({ at, ...c }, i) => ({ ...c, id: `pal-c${i}`, place: place(at) })), items: p.items.map((x, i) => ({ id: `pal-i${i}`, item: x.item, place: place(x.at) })) };
}
