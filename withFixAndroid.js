const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withFixAndroid(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const root = config.modRequest.platformProjectRoot;
      console.log('>>> withFixAndroid CALISIYOR:', root);

      // 1. app/build.gradle dosyasının EN SONUNA ekle (mevcut hiçbir satırı silme)
      const buildGradlePath = path.join(root, 'app', 'build.gradle');
      if (fs.existsSync(buildGradlePath)) {
        let gradle = fs.readFileSync(buildGradlePath, 'utf8');
        gradle += `\n\nandroid {\n    namespace "com.ssstaylan.zikirdualar"\n    buildFeatures {\n        buildConfig true\n    }\n}\n`;
        fs.writeFileSync(buildGradlePath, gradle);
        console.log('>>> app/build.gradle GUNCELLENDI');
      }

      // 2. gradle.properties dosyasının EN SONUNA ekle
      const propsPath = path.join(root, 'gradle.properties');
      if (fs.existsSync(propsPath)) {
        let props = fs.readFileSync(propsPath, 'utf8');
        props += `\nandroid.defaults.buildfeatures.buildconfig=true\nandroid.nonTransitiveRClass=false\n`;
        fs.writeFileSync(propsPath, props);
        console.log('>>> gradle.properties GUNCELLENDI');
      }

      return config;
    },
  ]);
};
