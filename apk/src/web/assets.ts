// Gambar game berdasarkan alamatnya di web, misalnya "/cars/toyota-ae86-show.webp".
import { Skia } from "@shopify/react-native-skia";
import { Image, PixelRatio } from "react-native";
import { commas, size, spaces } from "./engine";
import { files } from "./files";

const more: Record<string, number> = { "lagu-pembuka": require("../../assets/lagu-pembuka.mp3"), "musik-garage": require("../../assets/musik-garage.mp3"), "musik-race": require("../../assets/musik-race.mp3") };
export const fileOf = (url: string): number | undefined => more[url] ?? files[url.replace(/^url\(|\)$|["']/g, "").replace(/^\.?\//, "").replace(/\?.*$/, "")];
/** Alamat yang bisa dibaca Skia dan pemutar suara. */
export const uriOf = (url: string): string => { const f = fileOf(url); return f === undefined ? url : Image.resolveAssetSource(f)!.uri; };
export const asset = (at?: string): any => { const url = at?.replace(/^url\(\s*["']?|["']?\s*\)$/g, ""); if (!url) return undefined; if (url.startsWith("blob:")) { const { fileLink } = require("./dom"); return { uri: fileLink(url) }; } const f = fileOf(url); return f ?? { uri: url }; };
/** Pola kecil yang ditulis sebagai SVG di dalam alamatnya, digambar sekali lalu diulang. */
const tiles = new Map<string, any>();
function tile(u: string) {
  let t = tiles.get(u); if (t) return t; const text = decodeURIComponent(u.slice(u.indexOf(",") + 1).replace(/["')]+$/, "")), n = (k: string) => parseFloat(new RegExp(`<svg[^>]* ${k}=['"]([\\d.]+)`).exec(text)?.[1] ?? "48"), w = n("width"), h = n("height"), k = PixelRatio.get(), W = Math.round(w * k), H = Math.round(h * k), svg = Skia.SVG.MakeFromString(text), s = Skia.Surface.Make(W, H)!, c = s.getCanvas(); c.scale(W / w, H / h); if (svg) c.drawSvg(svg, w, h);
  t = { source: { uri: `data:image/png;base64,${s.makeImageSnapshot().encodeToBase64()}`, width: w, height: h, scale: k }, resizeMode: "repeat", style: { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" } }; tiles.set(u, t); return t;
}
/** Gambar kota (4080 x 5203) terlalu besar untuk satu tekstur di sebagian HP, jadi dipotong empat dengan sedikit tumpang tindih. */
const town = [require("../../assets/kota-00.webp"), require("../../assets/kota-01.webp"), require("../../assets/kota-10.webp"), require("../../assets/kota-11.webp")], townAt = [[0.0, 0.0, 50.098, 50.0673], [49.902, 0.0, 50.098, 50.0673], [0.0, 49.9135, 50.098, 50.0865], [49.902, 49.9135, 50.098, 50.0865]];
const word: Record<string, string> = { left: "0%", top: "0%", center: "50%", right: "100%", bottom: "100%" };
/** background-image dengan ukuran dan letaknya, untuk lembar yang berisi banyak gambar. Yang ditulis pertama ada di depan. */
export function sheets(css: Record<string, string>) {
  const urls = commas(css["background-url"]).filter((u) => u.startsWith("url(")), sizes = commas(css["background-size"] ?? "auto"), places = commas(css["background-position"] ?? "0% 0%"), pct = (s: string) => { const x = size(word[s] ?? s); return typeof x === "string" && x !== "auto" ? parseFloat(x) : x === 0 ? 0 : x; };
  return urls.flatMap((u, i): any[] | any => {
    if (/city\/town\.webp/.test(u)) return town.map((source, j) => ({ source, resizeMode: "stretch", resizeMethod: "scale", style: { position: "absolute", left: `${townAt[j][0]}%`, top: `${townAt[j][1]}%`, width: `${townAt[j][2]}%`, height: `${townAt[j][3]}%` } }));
    if (/^url\(["']?data:image\/svg/.test(u)) return tile(u);
    const s = sizes[i % sizes.length], full = { position: "absolute" as const, left: 0, top: 0, width: "100%" as const, height: "100%" as const }; if (s === "cover" || s === "contain" || s === "auto") return { source: asset(u)!, resizeMode: s === "contain" ? ("contain" as const) : ("cover" as const), style: full };
    const [w, h = "auto"] = spaces(s), at = spaces(places[i % places.length]), x = pct(at[0] ?? "0%"), y = pct(at[1] ?? "50%"), W = pct(w), H = pct(h), own = Image.resolveAssetSource((asset(u) ?? 0) as never);
    const style: any = { position: "absolute", width: size(w) }; if (H === "auto") style.aspectRatio = own ? (own.width ?? 1) / (own.height ?? 1) : 1; else style.height = size(h);
    // "auto 118%": lebarnya ikut tinggi, diulang ke samping, dan letaknya dihitung dari lebar gambarnya sendiri.
    if (w === "auto" && typeof H === "number" && own) { const px = typeof x === "number" ? x : 50, up = h.includes("%") && typeof y === "number" ? `${((100 - H) * y) / 100}%` : 0; return [-1, 0, 1].map((n) => ({ source: asset(u)!, resizeMode: "stretch" as const, resizeMethod: "scale" as const, style: { position: "absolute" as const, height: size(h), aspectRatio: (own.width ?? 1) / (own.height ?? 1), left: `${px}%`, top: up, transform: [{ translateX: `${n * 100 - px}%` }] } })); }
    style.left = typeof x === "number" && typeof W === "number" && w.includes("%") ? `${((100 - W) * x) / 100}%` : 0; style.top = typeof y === "number" && typeof H === "number" && h.includes("%") ? `${((100 - H) * y) / 100}%` : 0; return { source: asset(u)!, resizeMode: "stretch" as const, resizeMethod: "scale" as const, style };
  }).reverse();
}
