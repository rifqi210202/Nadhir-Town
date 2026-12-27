// Menghubungkan apk/ ke folder app/, supaya aturan game dan gambar tidak disalin.
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname), web = path.resolve(__dirname, "../app");
config.watchFolders = [...(config.watchFolders ?? []), path.join(web, "src"), path.join(web, "public")];
config.resolver.nodeModulesPaths = [path.join(__dirname, "node_modules")];
// "@game/engine" -> app/src/game/engine.ts, "@ui/car-layers" -> app/src/components/ui/car-layers.ts
const homes = { "@game/": path.join(web, "src/game"), "@ui/": path.join(web, "src/components/ui") };
config.resolver.resolveRequest = (context, name, platform) => {
  const home = Object.keys(homes).find((h) => name.startsWith(h));
  return context.resolveRequest(context, home ? path.join(homes[home], name.slice(home.length)) : name, platform);
};
module.exports = config;
