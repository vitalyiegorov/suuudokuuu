// Learn more https://docs.expo.io/guides/customizing-metro
const { existsSync } = require("node:fs");
const path = require("node:path");

const { getDefaultConfig } = require("expo/metro-config");
const { withUnistylesConfig } = require("react-native-unistyles/metro");
const { getBundleModeMetroConfig } = require("react-native-worklets/bundleMode");

process.env.EXPO_METRO_CACHE_OUTPUT_DIR ??= path.resolve(__dirname, "node_modules/.cache/metro");

const config = getDefaultConfig(__dirname);

const WebPlatform = "web";
const SourceFileResolution = "sourceFile";
const BrowserFieldPackages = [
  "@rnw-community/react-native-screen-chrome",
  "@rnw-community/react-native-collapsible-header",
];
const RelativeTypeScriptModule = /^(?<path>\.{1,2}\/.*)\.tsx?$/u;
const TypeScriptExtensions = [".ts", ".tsx"];
const WaSqliteFactoryModule = "@effect/wa-sqlite/dist/wa-sqlite.mjs";
const WaSqliteFactoryShimPath = path.resolve(__dirname, "metro/wa-sqlite-factory.web.js");

const findPlatformFile = (originModulePath, modulePath, platform) =>
  TypeScriptExtensions.map((extension) =>
    path.resolve(path.dirname(originModulePath), `${modulePath}.${platform}${extension}`),
  ).find((filePath) => existsSync(filePath));

const CatalogueRoute = /[/\\]src[/\\]app[/\\]catalogue\.tsx$/u;

if (process.env.CATALOGUE !== "true") {
  const blockList = [config.resolver.blockList].flat();

  config.resolver.blockList = [...blockList, new RegExp(CatalogueRoute.source, blockList[0].flags)];
}

config.resolver.assetExts.push("wasm");

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    platform === WebPlatform &&
    moduleName === WaSqliteFactoryModule &&
    context.originModulePath !== WaSqliteFactoryShimPath
  ) {
    return { type: SourceFileResolution, filePath: WaSqliteFactoryShimPath };
  }

  const isOwnModule = !context.originModulePath.includes("/node_modules/");
  const modulePath = isOwnModule
    ? moduleName.replace(RelativeTypeScriptModule, "$<path>")
    : moduleName;
  const platformFile =
    modulePath === moduleName
      ? undefined
      : findPlatformFile(context.originModulePath, modulePath, platform);

  if (platformFile !== undefined) {
    return { type: SourceFileResolution, filePath: platformFile };
  }

  const resolution = context.resolveRequest(context, modulePath, platform);

  if (platform !== WebPlatform || resolution.type !== SourceFileResolution) {
    return resolution;
  }

  if (!BrowserFieldPackages.some((packageName) => resolution.filePath.includes(packageName))) {
    return resolution;
  }

  const webFilePath = resolution.filePath.replace(/\.js$/u, ".web.js");

  return existsSync(webFilePath) ? { ...resolution, filePath: webFilePath } : resolution;
};

module.exports = withUnistylesConfig(getBundleModeMetroConfig(config));
