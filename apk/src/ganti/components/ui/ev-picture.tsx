// Pengganti EvPicture: gambar kecilnya langsung ada, foto tajamnya menyusul dari antrean di native/ev-foto.ts.
import { useEffect, useState } from "react";
import { Image, PixelRatio, View } from "react-native";
import { EV_SHEET, evCars } from "@/game/ev";
import { f1Models } from "@/game/f1";
import { gasCars } from "@/game/ice";
import { stockModels } from "@/game/nascar";
import { sportNew } from "@/game/sport";
import { carSheet, evSheet, type CarLook, type CarView } from "@/components/ui/car-layers";
import { askFoto, fotoBawaan, readyFoto, type Foto } from "../../../native/ev-foto";

const at = new Map<string, readonly ["ev" | "gas" | "sport" | "nascar" | "f1", number, number]>([...evCars.map((c, i) => [c.id, ["ev", i, evCars.length]] as const), ...gasCars.map((c, i) => [c.id, ["gas", i, gasCars.length]] as const), ...sportNew.map((c, i) => [c.id, ["sport", i, sportNew.length]] as const), ...stockModels.map((id, i) => [id, ["nascar", i, stockModels.length]] as const), ...f1Models.map((id, i) => [id, ["f1", i, f1Models.length]] as const)]);
const small = (model: string) => { const [sheet, i, n] = at.get(model) ?? (["ev", 0, evCars.length] as const), rows = Math.ceil(n / EV_SHEET.cols); return { backgroundImage: `url("${carSheet(sheet)}")`, backgroundSize: `${EV_SHEET.cols * 100}% ${rows * 100}%`, backgroundPosition: `${((i % EV_SHEET.cols) / (EV_SHEET.cols - 1)) * 100}% ${(Math.floor(i / EV_SHEET.cols) / (rows - 1)) * 100}%` }; };
const full = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" } as const;
/** Foto di dalam APK lebarnya 640 piksel. Yang tampil lebih besar dari itu tetap dipotret dari model 3D-nya, supaya tidak buram. */
const enough = 690 / PixelRatio.get();
export function EvPicture({ look, view, flip, wide = 0 }: { look: CarLook; view: CarView; flip?: boolean; wide?: number }) {
  const name = evSheet(look, view, flip && !!look.fit?.plate), own = fotoBawaan(name), now = own && wide <= enough ? own : readyFoto(name), [got, setGot] = useState<{ model: string; foto: Foto } | null>(null), [shown, setShown] = useState("");
  useEffect(() => { if (!now) { /* Foto bawaan sudah terlihat. Di halaman mobil, tampilan 3D segera menggantikannya, jadi yang lebih besar menunggu dulu. */ let stop = () => {}; const go = () => { stop = askFoto(name, (foto) => setGot({ model: look.model, foto })); }; if (!own) { go(); return () => stop(); } const t = setTimeout(go, 1500); return () => { clearTimeout(t); stop(); }; } setGot({ model: look.model, foto: now }); }, [name, look.model, !now]);
  // Selama catnya berganti, foto terakhir mobil yang sama tetap terlihat.
  const sharp = now ?? (got?.model === look.model ? got.foto : own);
  return <View pointerEvents="none" style={full}>{shown !== look.model && !own && <div className="absolute inset-0"><div className="absolute inset-0 bg-no-repeat" style={small(look.model)} /></div>}{sharp !== undefined && <Image source={sharp} onLoad={() => setShown(look.model)} fadeDuration={0} resizeMode="stretch" style={full} />}</View>;
}
