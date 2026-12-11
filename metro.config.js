const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

/** @type {import("expo/metro-config").MetroConfig} */
const config = getDefaultConfig(__dirname);

// Keep Expo's access to native exports such as AssetRegistry intact.
module.exports = withNativewind(config, { globalClassNamePolyfill: false });
