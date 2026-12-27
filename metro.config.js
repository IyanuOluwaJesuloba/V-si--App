const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Tell Expo Router exactly where the app directory lives.
// This prevents the EXPO_ROUTER_APP_ROOT / require.context error.
process.env.EXPO_ROUTER_APP_ROOT = path.resolve(__dirname, 'app');

const config = getDefaultConfig(__dirname);

module.exports = config;
