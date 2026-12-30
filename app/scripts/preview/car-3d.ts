// The one-page version has no bundler to split files, so the 3D part comes in with a script tag the first time it is needed.
type Live = typeof import("./three.ts");
let wait: Promise<Live> | undefined;
const load = () => (wait ??= new Promise<Live>((done, fail) => { const s = document.createElement("script"); s.src = "car-3d.js"; s.onload = () => done((window as unknown as { GarasiMobil3d: Live }).GarasiMobil3d); s.onerror = () => { wait = undefined; fail(new Error("car-3d.js did not load")); }; document.head.append(s); }));
export const createViewer = async (...a: Parameters<Live["createViewer"]>) => (await load()).createViewer(...a);
export const createBench = async (...a: Parameters<Live["createBench"]>) => (await load()).createBench(...a);
export const createStrip = async (...a: Parameters<Live["createStrip"]>) => (await load()).createStrip(...a);
export const createDyno = async (...a: Parameters<Live["createDyno"]>) => (await load()).createDyno(...a);
export const createTaxi = async (...a: Parameters<Live["createTaxi"]>) => (await load()).createTaxi(...a);
export const createCarWash = async (...a: Parameters<Live["createCarWash"]>) => (await load()).createCarWash(...a);
export const createDealer = async (...a: Parameters<Live["createDealer"]>) => (await load()).createDealer(...a);
export const createDealerSoft = async (...a: Parameters<Live["createDealerSoft"]>) => (await load()).createDealerSoft(...a);
export const createFair = async (...a: Parameters<Live["createFair"]>) => (await load()).createFair(...a);
export const createFairSoft = async (...a: Parameters<Live["createFairSoft"]>) => (await load()).createFairSoft(...a);
export const createSchool = async (...a: Parameters<Live["createSchool"]>) => (await load()).createSchool(...a);
export const makeShell = async (...a: Parameters<Live["makeShell"]>) => (await load()).makeShell(...a);
export const shootCar = async (...a: Parameters<Live["shootCar"]>) => (await load()).shootCar(...a);
