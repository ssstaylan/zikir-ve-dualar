const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withFixAndroid(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const root = config.modRequest.platformProjectRoot;

      // 1. app/build.gradle içine namespace ve buildConfig = true ekle
      const buildGradlePath = path.join(root, 'app', 'build.gradle');
      if (fs.existsSync(buildGradlePath)) {
        let gradle = fs.readFileSync(buildGradlePath, 'utf8');
        gradle = gradle.replace(/namespace\s+['"][^'"]+['"]/g, '');
        gradle = gradle.replace(
          /android\s*\{/,
          `android {\n    namespace "com.ssstaylan.zikirdualar"\n    buildFeatures {\n        buildConfig true\n    }`
        );
        fs.writeFileSync(buildGradlePath, gradle);
      }

      // 2. gradle.properties içine zorunlu bayrakları ekle
      const propsPath = path.join(root, 'gradle.properties');
      if (fs.existsSync(propsPath)) {
        let props = fs.readFileSync(propsPath, 'utf8');
        if (!props.includes('android.defaults.buildfeatures.buildconfig=true')) {
          props += '\nandroid.defaults.buildfeatures.buildconfig=true\nandroid.nonTransitiveRClass=false\n';
          fs.writeFileSync(propsPath, props);
        }
      }

      return config;
    },
  ]);
};
