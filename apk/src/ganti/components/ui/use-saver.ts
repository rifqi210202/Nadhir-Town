import { shareBlob } from "../../../platform/berkas";
const saver = { save: ({ filename, data }: { filename: string; data: Blob }) => shareBlob(filename, data as never) };
/** Berkas diserahkan lewat pilihan berbagi milik Android. */
export const useSaver = (): { save: (f: { filename: string; data: Blob }) => Promise<unknown> } | null | undefined => saver;
