// Gambar game berdasarkan alamatnya di web, misalnya "/cars/toyota-ae86-show.webp".
import { Image } from "react-native";
import { commas, size, spaces } from "./engine";
import { files } from "./files";

const more: Record<string, number> = { "lagu-pembuka": require("../../assets/lagu-pembuka.mp3"), "musik-garage": require("../../assets/musik-garage.mp3"), "musik-race": require("../../assets/musik-race.mp3") };
export const fileOf = (url: string): number | undefined => more[url] ?? files[url.replace(/^url\(|\)$|["']/g, "").replace(/^\.?\//, "").replace(/\?.*$/, "")];
/** Alamat yang bisa dibaca Skia dan pemutar suara. */
export const uriOf = (url: string): string => { const f = fileOf(url); return f === undefined ? url : Image.resolveAssetSource(f)!.uri; };
export const asset = (url?: string) => { if (!url) return undefined; const f = fileOf(url); return f ?? { uri: url.replace(/^url\(|\)$|["']/g, "") }; };
const word: Record<string, string> = { left: "0%", top: "0%", center: "50%", right: "100%", bottom: "100%" };
/** background-image dengan ukuran dan letaknya, untuk lembar yang berisi banyak gambar. Yang ditulis pertama ada di depan. */
export function sheets(css: Record<string, string>) {
  const urls = commas(css["background-url"]).filter((u) => u.startsWith("url(")), sizes = commas(css["background-size"] ?? "auto"), places = commas(css["background-position"] ?? "0% 0%"), pct = (s: string) => { const x = size(word[s] ?? s); return typeof x === "string" && x !== "auto" ? parseFloat(x) : x === 0 ? 0 : x; };
  return urls.map((u, i) => {
    const s = sizes[i % sizes.length], full = { position: "absolute" as const, left: 0, top: 0, width: "100%" as const, height: "100%" as const }; if (s === "cover" || s === "contain" || s === "auto") return { source: asset(u)!, resizeMode: s === "contain" ? ("contain" as const) : ("cover" as const), style: full };
    const [w, h = "auto"] = spaces(s), at = spaces(places[i % places.length]), x = pct(at[0] ?? "0%"), y = pct(at[1] ?? "50%"), W = pct(w), H = pct(h), own = Image.resolveAssetSource((asset(u) ?? 0) as never);
    const style: any = { position: "absolute", width: size(w) }; if (H === "auto") style.aspectRatio = own ? (own.width ?? 1) / (own.height ?? 1) : 1; else style.height = size(h);
    style.left = typeof x === "number" && typeof W === "number" && w.includes("%") ? `${((100 - W) * x) / 100}%` : 0; style.top = typeof y === "number" && typeof H === "number" && h.includes("%") ? `${((100 - H) * y) / 100}%` : 0; return { source: asset(u)!, resizeMode: "stretch" as const, resizeMethod: "scale" as const, style };
  }).reverse();
}
