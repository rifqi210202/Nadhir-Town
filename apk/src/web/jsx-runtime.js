const J = require("react/jsx-runtime"); let host; const pick = (t) => (typeof t === "string" ? (host ??= require("./host").host)(t) : t);
exports.Fragment = J.Fragment; exports.jsx = (t, p, k) => J.jsx(pick(t), p, k); exports.jsxs = (t, p, k) => J.jsxs(pick(t), p, k);
