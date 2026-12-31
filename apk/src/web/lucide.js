const { icon } = require("./icons"), data = require("./icons.json"); for (const n of Object.keys(data)) { let c; Object.defineProperty(exports, n, { enumerable: true, get: () => (c ??= icon(n)) }); }
