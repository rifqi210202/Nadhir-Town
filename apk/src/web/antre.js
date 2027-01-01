// Isi jendela dipasang di lapisan depan sesaat setelah jendelanya sendiri (lihat Bridge di radix.tsx). Di web keduanya dipasang bersamaan,
// jadi efek layar yang memakai ref ke isi jendela harus menunggu sampai isinya benar-benar ada.
let waiting = false; const queue = new Set();
const done = () => { waiting = false; const all = [...queue]; queue.clear(); for (const f of all) try { f(); } catch (e) { console.warn("efek", e); } };
exports.open = () => { if (!waiting) { waiting = true; setTimeout(done, 0); } };
/** Menjalankan efek sekarang, atau setelah isi jendela terpasang. */
exports.effect = (f) => () => { if (!waiting) return f(); let clean; const run = () => { clean = f(); }; queue.add(run); return () => { queue.delete(run); if (typeof clean === "function") clean(); }; };
