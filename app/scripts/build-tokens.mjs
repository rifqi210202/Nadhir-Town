// replica/design/tokens.json -> tokens.css (custom properties) and tailwind.css (theme mapping).
// Both are written next to the source and copied into src/styles. Never edit the output.
import { readFileSync, writeFileSync } from "node:fs";

const source = new URL("../../replica/design/", import.meta.url);
const app = new URL("../src/styles/", import.meta.url);
const t = JSON.parse(readFileSync(new URL("tokens.json", source), "utf8"));

// Class names that read well: text-muted, not text-text-muted.
const alias = { text: "ink", "text-muted": "muted", border: "line", "border-input": "line-input" };
const head = "/* Generated from replica/design/tokens.json by `npm run tokens`. Do not edit. */\n";
const lines = (obj, fn) => Object.entries(obj).map(([k, v]) => "  " + fn(k, v)).join("\n");

const css = `${head}:root {
${lines(t.color, (k, v) => `--c-${k}: ${v};`)}
${lines(t.shadow, (k, v) => `--sh-${k}: ${v};`)}
${lines(t.motion, (k, v) => `--m-${k}: ${v};`)}
${lines(t.layout, (k, v) => `--l-${k}: ${v}px;`)}
}
`;

// "initial" removes Tailwind's stock values, so only our roles exist as classes.
const tailwind = `${head}@theme inline {
  --color-*: initial;
  --text-*: initial;
  --radius-*: initial;
  --shadow-*: initial;
  --breakpoint-*: initial;
  --spacing: 4px;
${lines(t.color, (k) => `--color-${alias[k] ?? k}: var(--c-${k});`)}
${lines(t.font, (k, v) => `--font-${k}: ${v};`)}
${lines(t.type, (k, v) => `--text-${k}: ${v.size / 16}rem; --text-${k}--line-height: ${v.line / 16}rem; --text-${k}--font-weight: ${v.weight};`)}
${lines(t.radius, (k, v) => `--radius-${k}: ${v}px;`)}
${lines(t.shadow, (k) => `--shadow-${k}: var(--sh-${k});`)}
${lines(t.breakpoint, (k, v) => `--breakpoint-${k}: ${v / 16}rem;`)}
  --default-transition-duration: var(--m-fast);
  --default-transition-timing-function: var(--m-ease);
}
`;

for (const dir of [source, app]) {
  writeFileSync(new URL("tokens.css", dir), css);
  writeFileSync(new URL("tailwind.css", dir), tailwind);
}
console.log(`${Object.keys(t.color).length} colors, ${Object.keys(t.type).length} type sizes written`);
