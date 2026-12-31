import { shelfOf } from "../../native/shelf";
import type { Song } from "asli:@/game/songs";
export * from "asli:@/game/songs";
const rack = shelfOf<Song & { at: number }>("lagu", ["file"]);
export const shelf = { all: async () => (await rack.all()).sort((a, b) => a.at - b.at), add: (song: Song, at: number) => rack.put({ ...song, at }), drop: (id: string) => rack.drop(id) };
