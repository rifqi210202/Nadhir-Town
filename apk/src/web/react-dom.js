const { createElement } = require("react"), { Portal } = require("./radix"); exports.createPortal = (children, to) => createElement(Portal, { to }, children); exports.flushSync = (f) => f();
