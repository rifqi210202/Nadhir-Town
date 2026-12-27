import { PICTURE } from "@/game/livery";

/** Makes a square photo out of a PNG or JPG from the device. It stays in this browser. Throws "kind" when it is no such picture and "big" when it is far too large to open safely. */
export async function readFace(file: File): Promise<string> {
  if (file.size > 25_000_000) throw new Error("big"); const h = new Uint8Array(await file.slice(0, 4).arrayBuffer()), png = h[0] === 0x89 && h[1] === 0x50, jpg = h[0] === 0xff && h[1] === 0xd8; if (!png && !jpg) throw new Error("kind");
  const url = URL.createObjectURL(new Blob([file], { type: png ? "image/png" : "image/jpeg" })), img = new Image();
  try {
    img.src = url; await img.decode().catch(() => { throw new Error("kind"); }); const { naturalWidth: w, naturalHeight: t } = img; if (!w || !t) throw new Error("kind"); if (w * t > 60_000_000) throw new Error("big");
    const c = document.createElement("canvas"), side = Math.min(w, t); c.width = c.height = Math.min(400, side); const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.fillStyle = "#8ecdf2"; g.fillRect(0, 0, c.width, c.height);
    // A tall picture is usually a person, and the face is in the upper part.
    g.drawImage(img, (w - side) / 2, t > w ? (t - side) * 0.25 : 0, side, side, 0, 0, c.width, c.height); const data = c.toDataURL("image/jpeg", 0.88); if (data.length > PICTURE) throw new Error("big"); return data;
  } finally { URL.revokeObjectURL(url); }
}
