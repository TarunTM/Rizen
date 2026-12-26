const { withGradleProperties } = require('expo/config-plugins');

/**
 * The oldest Android the app installs on. Health Connect needs 8 (API 26), React Native's own
 * default is 7.
 */
module.exports = (config, version) =>
  withGradleProperties(config, (gradle) => {
    const key = 'android.minSdkVersion';
    gradle.modResults = gradle.modResults.filter((item) => item.key !== key);
    gradle.modResults.push({ type: 'property', key, value: String(version) });
    return gradle;
  });
