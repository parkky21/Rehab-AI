const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Add html to the list of asset extensions so mediapipe.html can be bundled
config.resolver.assetExts.push('html');

module.exports = config;
