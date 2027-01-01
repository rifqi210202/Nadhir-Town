// React untuk kode layar dari app/src: sama persis, ditambah dua hal. Tag seperti "div" menjadi tampilan Android,
// dan svg.tsx boleh menjalankan komponen gambar tanpa memasangnya di layar (saat itu hook dilarang).
const R = require("react"), walk = require("./walk"), out = { ...R };
for (const k of Object.keys(R)) if (/^use[A-Z]/.test(k) || k === "use") out[k] = (...a) => { if (walk.state.on) { if (k === "useId") return `w${walk.state.id++}`; if (k === "useMemo") return a[0](); if (k === "useCallback") return a[0]; throw walk.HOOK; } return R[k](...a); };
const plain = out.useEffect, { effect } = require("./antre"); out.useEffect = (f, deps) => plain(effect(f), deps);
const { host } = require("./host");
out.createElement = (t, ...a) => R.createElement(typeof t === "string" ? host(t) : t, ...a);
module.exports = out; module.exports.default = out;
