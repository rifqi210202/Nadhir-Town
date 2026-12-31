// Latar kota senja untuk halaman pembuka. Tiap lapis digambar sekali sebagai pita yang ujungnya bersambung, lalu digeser dengan kecepatan berbeda.
import { BlurStyle, PaintStyle, Skia, type SkCanvas, type SkImage } from "@shopify/react-native-skia";
import { random } from "@game/race";
import { faces } from "../web/draw";

export const SPAN = 1600, HIGH = 330;
const col = (c: string, a = 1) => { const p = Skia.Paint(); p.setAntiAlias(true); p.setColor(Skia.Color(c)); p.setAlphaf(a); return p; }, box = (c: SkCanvas, x: number, y: number, w: number, h: number, p: any, r = 0) => (r ? c.drawRRect(Skia.RRectXY(Skia.XYWHRect(x, y, w, h), r, r), p) : c.drawRect(Skia.XYWHRect(x, y, w, h), p));
const glow = (c: string, a: number, blur: number) => { const p = col(c, a); p.setMaskFilter(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, blur, true)); return p; };
const strip = (k: number, f: (c: SkCanvas) => void): SkImage => { const s = Skia.Surface.Make(Math.round(SPAN * k), Math.round(HIGH * k))!, c = s.getCanvas(); c.scale(k, k); f(c); return s.makeImageSnapshot(); };
/** Digambar dua kali di dekat tepi, supaya yang terpotong di kanan muncul lagi di kiri. */
const around = (c: SkCanvas, x: number, wide: number, f: () => void) => { for (const dx of x + wide > SPAN ? [0, -SPAN] : x < 0 ? [0, SPAN] : [0]) { c.save(); c.translate(x + dx, 0); f(); c.restore(); } };

/** Gedung jauh, hampir hanya bayangan, dengan jendela kecil yang menyala. */
export const farStrip = (k: number) => strip(k, (c) => {
  const r = random(41); let x = 0; while (x < SPAN - 20) { const w = 46 + r() * 60, h = 90 + r() * 170, wide = Math.min(w, SPAN - x), tone = ["#4b3f8f", "#3d3a86", "#5a4796"][Math.floor(r() * 3)]; box(c, x, HIGH - h, wide, h, col(tone)); if (r() < 0.35) { box(c, x + wide / 2 - 1.5, HIGH - h - 26, 3, 26, col(tone)); c.drawCircle(x + wide / 2, HIGH - h - 27, 6, glow("#ff5a5a", 0.8, 3)); c.drawCircle(x + wide / 2, HIGH - h - 27, 2, col("#ffb0a0")); }
    for (let i = 8; i < wide - 8; i += 11) for (let j = 12; j < h - 40; j += 14) if (r() < 0.32) box(c, x + i, HIGH - h + j, 5, 7, col(r() < 0.7 ? "#ffd98a" : "#9fe3ff", 0.35 + r() * 0.4)); x += w + (r() < 0.2 ? 14 : 0); }
});
export const hillStrip = (k: number) => strip(k, (c) => {
  const hill = (c0: string, y: number, a: number, n: number, ph: number) => { const b = Skia.PathBuilder.Make(); b.moveTo(0, HIGH); for (let x = 0; x <= SPAN; x += 10) { const q = (x / SPAN) * 2 * Math.PI; b.lineTo(x, y + Math.sin(q * n + ph) * a + Math.sin(q * (n + 2) + ph * 2) * a * 0.4); } b.lineTo(SPAN, HIGH); b.close(); c.drawPath(b.build(), col(c0)); };
  hill("#2f3f78", 210, 26, 2, 1); hill("#27506b", 246, 18, 3, 2.4); const r = random(5); for (let i = 0; i < 46; i++) { const x = r() * SPAN, y = 262 + r() * 30, s = 9 + r() * 12; around(c, x, 30, () => { c.drawCircle(0, y, s, col("#1f4a55")); c.drawCircle(-s * 0.7, y + 5, s * 0.8, col("#1b434f")); c.drawCircle(s * 0.8, y + 4, s * 0.8, col("#235460")); }); } box(c, 0, 290, SPAN, 40, col("#1b434f"));
});
const sign = (c: SkCanvas, words: string, x: number, y: number, size: number, ink: string, light?: string) => { if (!faces.sign) return; const f = Skia.Font(faces.sign, size), w = f.getGlyphWidths(f.getGlyphIDs(words)).reduce((a, b) => a + b, 0); if (light) c.drawText(words, x - w / 2, y, glow(light, 0.95, size * 0.32), f); c.drawText(words, x - w / 2, y, col(ink), f); };
/** Deretan toko dan rumah di tepi jalan, dengan garasinya di tengah. */
export const townStrip = (k: number) => strip(k, (c) => {
  const walls = ["#e78f4e", "#5f9fc6", "#d9786d", "#cdb176", "#9382c9", "#6cb594"], roofs = ["#a92c20", "#123f7a", "#2b6a2b", "#6b2442", "#372a75", "#97500e"], r = random(23), F = HIGH - 6;
  const tree = (x: number, s: number) => around(c, x, 40, () => { box(c, -3, F - 26 * s, 6, 26 * s, col("#4a2f22")); c.drawCircle(0, F - 40 * s, 20 * s, col("#1f6a42")); c.drawCircle(-11 * s, F - 32 * s, 13 * s, col("#1a5c3b")); c.drawCircle(-5 * s, F - 48 * s, 9 * s, col("#3a8f52")); });
  const names = ["KOPI", "BAKSO", "BAN", "CUCI", "ROTI", "CAT", "OLI", "TOKO", "MIE", "SALON"]; let n = 0;
  for (let x = 14; x < SPAN - 60; ) {
    if (x > 560 && x < 700) { x = 1010; continue; } const i = n++, w = 92 + Math.floor(r() * 34), h = 96 + Math.floor(r() * 88), y = F - h; if (x < 600 && x + w > 596) { x = 1010; continue; } if (x + w > SPAN - 10) break;
    box(c, x, y, w, h, col(walls[i % 6])); const dark = Skia.Paint(); dark.setShader(Skia.Shader.MakeLinearGradient({ x: 0, y }, { x: 0, y: F }, [Skia.Color("rgba(42,24,92,.45)"), Skia.Color("rgba(42,24,92,.05)")], null, 0)); box(c, x, y, w, h, dark); box(c, x - 6, y - 11, w + 12, 15, col(roofs[(i * 5) % 6]), 4);
    for (let u = 14; u < w - 24; u += 27) for (let v = 16; v < h - 74; v += 34) { const on = r() < 0.72; if (on) box(c, x + u - 3, y + v - 3, 22, 28, glow("#ffd06b", 0.55, 7)); box(c, x + u, y + v, 16, 22, col(on ? "#ffe6a0" : "#35457f"), 2); box(c, x + u + 7, y + v, 2, 22, col("#7a4a28", 0.5)); }
    const b = Skia.PathBuilder.Make(); b.moveTo(x + 6, F - 48); b.lineTo(x + w - 6, F - 48); b.lineTo(x + w + 2, F - 32); b.lineTo(x - 2, F - 32); b.close(); box(c, x + 6, F - 34, w - 12, 34, glow("#ffc45a", 0.5, 9)); box(c, x + 10, F - 34, w - 46, 28, col("#fff0bd"), 2); box(c, x + w - 30, F - 34, 20, 34, col("#5b3420"), 2); c.drawPath(b.build(), col(roofs[(i * 5) % 6]));
    for (let u = 0; u < w - 14; u += 18) box(c, x + 8 + u, F - 47, 8, 14, col("#fff3d6", 0.85)); sign(c, names[i % names.length], x + w / 2, F - 54, 15, "#fff3d6", ["#ff5fa8", "#36b3f0", "#ffb13d"][i % 3]); tree(x + w + 16, 0.8 + r() * 0.35); x += w + 34;
  }
  // Garasi Gembul
  const x = 600, w = 380, y = F - 190; box(c, x, y, w, 190, col("#1557a3")); box(c, x, y, w, 190, (() => { const p = Skia.Paint(); p.setShader(Skia.Shader.MakeLinearGradient({ x: 0, y }, { x: 0, y: F }, [Skia.Color("#123b86"), Skia.Color("#1f6fc4")], null, 0)); return p; })()); box(c, x - 10, y - 14, w + 20, 20, col("#ffc823"), 6); box(c, x - 10, y - 4, w + 20, 6, col("#d99a10"), 3);
  box(c, x + 28, y + 14, w - 56, 58, glow("#ffcf3f", 0.55, 16), 14); box(c, x + 28, y + 14, w - 56, 58, col("#0a2b5c"), 14); const rim = col("#ffd23f"); rim.setStyle(PaintStyle.Stroke); rim.setStrokeWidth(3.5); box(c, x + 28, y + 14, w - 56, 58, rim, 14); sign(c, "GARASI GEMBUL", x + w / 2, y + 56, 36, "#fff6cf", "#ff9d2e");
  for (const d of [0, 1]) { const a = x + 26 + d * 172, o = 156; box(c, a - 6, F - 100, o + 12, 100, glow("#ffe08a", 0.65, 14)); box(c, a, F - 98, o, 98, col("#ffedb0"), 5); box(c, a, F - 98, o, 22, col("#c3ccd4")); for (let q = 0; q < 4; q++) box(c, a, F - 98 + q * 6, o, 1.6, col("#8c9aa8")); box(c, a + 10, F - 60, 34, 60, col("#e8402c"), 3); for (let q = 0; q < 4; q++) box(c, a + 13, F - 54 + q * 14, 28, 3, col("#9c1f12")); for (let q = 0; q < 3; q++) c.drawCircle(a + o - 22, F - 12 - q * 20, 13, col(q % 2 ? "#4d5a65" : "#26333f")); box(c, a + 62, F - 20, 40, 4, col("#ffc823")); box(c, a + 78, F - 44, 8, 40, col("#7f8d9a")); }
  tree(x - 22, 1.15); tree(x + w + 22, 1.05); box(c, 0, F, SPAN, 6, col("#c9b89a"));
});
