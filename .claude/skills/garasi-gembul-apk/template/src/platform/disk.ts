import { createMMKV } from "react-native-mmkv";

/** Pengganti localStorage. Nama kuncinya sama dengan versi web. */
export const disk = createMMKV({ id: "garasi-gembul" });
