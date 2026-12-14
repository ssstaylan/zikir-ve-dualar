const { withAppBuildGradle, withGradleProperties } = require('@expo/config-plugins');

module.exports = function withFixAndroid(config) {
  config = withGradleProperties(config, (config) => {
    config.modResults.push(
      { type: 'property', key: 'android.defaults.buildfeatures.buildconfig', value: 'true' },
      { type: 'property', key: 'android.nonTransitiveRClass', value: 'false' }
    );
    return config;
  });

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
