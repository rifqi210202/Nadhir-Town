// Menghubungkan apk/ ke folder app/, supaya aturan game, layar, dan gambar tidak disalin. Tidak ada browser: tag HTML di layar web
// diterjemahkan ke tampilan Android oleh src/web/host.tsx.
const { getDefaultConfig } = require("expo/metro-config");
const fs = require("fs"), path = require("path");

const config = getDefaultConfig(__dirname), web = path.resolve(__dirname, "../app"), here = (p) => path.join(__dirname, "src", p);
config.watchFolders = [...(config.watchFolders ?? []), path.join(web, "src"), path.join(web, "public"), path.join(web, "scripts")];
config.resolver.nodeModulesPaths = [path.join(__dirname, "node_modules")];
config.resolver.disableHierarchicalLookup = false; config.resolver.blockList = [/app[/\\]node_modules[/\\].*/, /app[/\\]\.next[/\\].*/, /[/\\]android[/\\](app|build)[/\\].*/];
// "@game/engine" -> app/src/game/engine.ts, "@ui/car-layers" -> app/src/components/ui/car-layers.ts
const homes = { "@game/": path.join(web, "src/game"), "@ui/": path.join(web, "src/components/ui"), "@/": path.join(web, "src") };
/** Paket yang diganti, hanya untuk kode dari folder app. */
const shims = { react: "web/react-shim.js", "react/jsx-runtime": "web/jsx-runtime.js", "react/jsx-dev-runtime": "web/jsx-dev-runtime.js", "react-dom": "web/react-dom.js", "radix-ui": "web/radix.tsx", "lucide-react": "web/lucide.js", "next/link": "web/link.js" };
/** Layar balapan 3D yang panel angkanya dihitung lebih jarang, lihat src/web/react-hemat.js. */
const hemat = new Set([path.join("src", "components", "game", "strip-window.tsx")]);
/** Layar web yang punya versi Android sendiri: src/ganti/components/ui/car-sprite.tsx menggantikan app/src/components/ui/car-sprite.tsx. */
const swap = (r) => { const script = r?.type === "sourceFile" && r.filePath.startsWith(path.join(web, "scripts") + path.sep) && here(path.join("ganti", path.relative(web, r.filePath))); if (script && fs.existsSync(script)) return { ...r, filePath: script }; if (r?.type !== "sourceFile" || !r.filePath.startsWith(path.join(web, "src") + path.sep)) return r; const f = here(path.join("ganti", path.relative(path.join(web, "src"), r.filePath))); return fs.existsSync(f) ? { ...r, filePath: f } : r; };
config.resolver.resolveRequest = (context, name, platform) => {
  const from = context.originModulePath, ours = from.startsWith(web + path.sep) || from.startsWith(here("ganti") + path.sep), home = Object.keys(homes).find((h) => name.startsWith(h));
  if (name === "react" && hemat.has(path.relative(web, from))) return { type: "sourceFile", filePath: here("web/react-hemat.js") };
  if (ours && shims[name]) return { type: "sourceFile", filePath: here(shims[name]) };
  // Berkas pengganti boleh memakai yang asli lewat "asli:@/components/...".
  if (name.startsWith("asli:@/")) return context.resolveRequest(context, path.join(web, "src", name.slice(7)), platform);
  if (name.startsWith("asli:scripts/")) return context.resolveRequest(context, path.join(web, name.slice(5)), platform);
  if (from.startsWith(here("ganti/scripts") + path.sep)) return context.resolveRequest(context, name, platform);
  if (from.startsWith(here("ganti") + path.sep) && name.startsWith(".") && !/layar\//.test(name)) { const at = path.resolve(path.dirname(from), name).replace(here("ganti"), path.join(web, "src")); return swap(context.resolveRequest(context, at, platform)); }
  return swap(context.resolveRequest(context, home ? path.join(homes[home], name.slice(home.length)) : name, platform));
};
config.transformer.asyncRequireModulePath = here("web/async.js");
module.exports = config;
