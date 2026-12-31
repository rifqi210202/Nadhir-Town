import { ALBUM } from "@/game/album";
import type { Photo } from "asli:@/game/album-shelf";
import { shelfOf } from "../../native/shelf";
export type { Photo }; export { shrink } from "asli:@/game/album-shelf";
const rack = shelfOf<Photo>("foto", ["file", "small"]);
export const photos = { all: async () => (await rack.all()).sort((a, b) => b.at - a.at), async add(p: Photo) { if ((await rack.count()) >= ALBUM.room) throw new Error("full"); await rack.put(p); }, change: (p: Photo) => rack.put(p), drop: (id: string) => rack.drop(id) };
