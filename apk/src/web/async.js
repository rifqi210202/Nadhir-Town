// import() di kode web: kodenya sudah ada di dalam APK. Kanvas 3D yang sedang tampil disiapkan dulu, karena kode web langsung memakainya.
const { ready3d } = require("./gl");
const load = (id) => { const m = globalThis.__r(id); return m && m.__esModule ? m : { default: m, ...m }; };
module.exports = async (id) => { require("./three-cepat"); await ready3d(); return typeof globalThis.__r.importAll === "function" ? globalThis.__r.importAll(id) : load(id); };
module.exports.unstable_importMaybeSync = (id) => load(id); module.exports.prefetch = () => {};
