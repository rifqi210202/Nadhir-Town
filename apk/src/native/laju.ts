// Kecepatan kamera di drag race, dipakai bersama oleh jalan, daun yang jatuh, kru di pinggir jalan, dan badan mobil.
import { makeMutable } from "react-native-reanimated";

/** Meter per detik, dan seberapa jauh jalannya sudah lewat dalam titik layar. */
export const laju = makeMutable(0), jauh = makeMutable(0);
/** Apakah ada jalan yang sedang melaju di layar. */
export const arena = { on: false };
