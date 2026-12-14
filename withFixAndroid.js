const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withFixAndroid(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const root = config.modRequest.platformProjectRoot;

      // 1. app/build.gradle dosyasına namespace ve buildConfig = true zorla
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

      // 2. gradle.properties içine BuildConfig bayrağını ekle
      const propsPath = path.join(root, 'gradle.properties');
      if (fs.existsSync(propsPath)) {
        let props = fs.readFileSync(propsPath, 'utf8');
        if (!props.includes('android.defaults.buildfeatures.buildconfig=true')) {
          props += '\nandroid.defaults.buildfeatures.buildconfig=true\nandroid.nonTransitiveRClass=false\n';
          fs.writeFileSync(propsPath, props);
        }
      }

      // 3. Kotlin dosyalarına R ve BuildConfig importlarını doğrudan ekle
      const javaDir = path.join(root, 'app', 'src', 'main', 'java', 'com', 'ssstaylan', 'zikirdualar');
      for (const file of ['MainActivity.kt', 'MainApplication.kt']) {
        const filePath = path.join(javaDir, file);
        if (fs.existsSync(filePath)) {
          let kt = fs.readFileSync(filePath, 'utf8');
          if (!kt.includes('import com.ssstaylan.zikirdualar.R')) {
            kt = kt.replace(
              /package com\.ssstaylan\.zikirdualar/,
              'package com.ssstaylan.zikirdualar\n\nimport com.ssstaylan.zikirdualar.R\nimport com.ssstaylan.zikirdualar.BuildConfig'
            );
            fs.writeFileSync(filePath, kt);
          }
        }
      }

      return config;
    },
  ]);
};
