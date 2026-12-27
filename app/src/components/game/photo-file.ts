import { uid } from "@/game/i18n";
import type { State } from "@/game/engine";
import { PICTURE } from "@/game/livery";
import { pictures } from "@/game/pictures";
import { pictureIds } from "@/game/profile";

/** Makes a square photo out of a PNG or JPG from the device. It stays in this browser. Throws "kind" when it is no such picture and "big" when it is far too large to open safely. */
export async function readFace(file: Blob, /** Which part of a tall picture: 0 is the top, 1 the bottom. */ part = 0.25): Promise<string> {
  if (file.size > 25_000_000) throw new Error("big"); const h = new Uint8Array(await file.slice(0, 4).arrayBuffer()), png = h[0] === 0x89 && h[1] === 0x50, jpg = h[0] === 0xff && h[1] === 0xd8; if (!png && !jpg) throw new Error("kind");
  const url = URL.createObjectURL(new Blob([file], { type: png ? "image/png" : "image/jpeg" })), img = new Image();
  try {
    img.src = url; await img.decode().catch(() => { throw new Error("kind"); }); const { naturalWidth: w, naturalHeight: t } = img; if (!w || !t) throw new Error("kind"); if (w * t > 60_000_000) throw new Error("big");
    const c = document.createElement("canvas"), side = Math.min(w, t); c.width = c.height = Math.min(400, side); const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.fillStyle = "#8ecdf2"; g.fillRect(0, 0, c.width, c.height);
    // A tall picture is usually a person, and the face is in the upper part.
    g.drawImage(img, (w - side) / 2, t > w ? (t - side) * part : 0, side, side, 0, 0, c.width, c.height); const data = c.toDataURL("image/jpeg", 0.88); if (data.length > PICTURE) throw new Error("big"); return data;
  } finally { URL.revokeObjectURL(url); }
}

export const faceTrouble = { big: ["Gambarnya terlalu besar. Pakai yang di bawah 25 MB.", "The picture is too large. Use one below 25 MB."], room: ["Ruang penyimpanan browser penuh.", "The storage of the browser is full."], kind: ["File ini bukan gambar PNG atau JPG, atau isinya rusak.", "This file is not a PNG or JPG picture, or it is damaged."] } as const;
/** Makes a picture the photo of the player. `wear` tells the game. Null when it worked, else what went wrong, and "no" when the game has said so itself. */
export async function wearFace(file: Blob, state: State, wear: (picture: string) => Promise<unknown>, part?: number): Promise<keyof typeof faceTrouble | "no" | null> {
  const picture = `face-${uid()}`;
  try {
    const data = await readFace(file, part); try { pictures.put(picture, data); } catch { return "room"; }
    if (!(await wear(picture))) { pictures.keep(pictureIds(state)); return "no"; }
    pictures.keep([...state.prints.map((x) => x.id), picture]); return null;       // the picture before this one is not needed any more
  } catch (e) { const why = (e as Error).message; if (why === "big") return why; if (why !== "kind") console.warn(e); return "kind"; }
}
