// Cat mobil F1 diambil dari gambar yang sudah dibuat scripts/cat-f1.mjs. Aslinya menghitung 4 juta titik untuk setiap mobil.
import { f1Sheet as painted } from "asli:scripts/f1/coat.js";
import { f1Picture } from "../../../native/f1-cat";
export { colorsOf, net, rgb } from "asli:scripts/f1/coat.js";
export function f1Sheet(model, list, size = 2048, lit = null) { return (!lit && f1Picture(model, size)) || painted(model, list, size, lit); }
