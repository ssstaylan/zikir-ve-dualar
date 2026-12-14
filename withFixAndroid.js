const { withAppBuildGradle } = require('@expo/config-plugins');

module.exports = function withFixAndroid(config) {
  return withAppBuildGradle(config, (config) => {
    if (!config.modResults.contents.includes('buildConfig true')) {
      config.modResults.contents += `
android {
    namespace "com.ssstaylan.zikirdualar"
    buildFeatures {
        buildConfig true
    }
}
`;
    }
    return config;
  });
};
