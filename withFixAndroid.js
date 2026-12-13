const { withAppBuildGradle } = require('@expo/config-plugins');

module.exports = function withFixAndroid(config) {
  return withAppBuildGradle(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes('buildConfig true')) {
      contents = contents.replace(
        /android\s*\{/,
        `android {\n    namespace "com.ssstaylan.zikirdualar"\n    buildFeatures {\n        buildConfig true\n    }`
      );
    }
    config.modResults.contents = contents;
    return config;
  });
};
