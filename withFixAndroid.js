const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withFixAndroid(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const root = config.modRequest.platformProjectRoot;

      // 1. app/build.gradle içindeki mevcut namespace ve buildFeatures ayarlarını düzelt
      const buildGradlePath = path.join(root, 'app', 'build.gradle');
      if (fs.existsSync(buildGradlePath)) {
        let gradle = fs.readFileSync(buildGradlePath, 'utf8');
        if (gradle.includes('namespace')) {
          gradle = gradle.replace(/namespace\s+['"][^'"]+['"]/g, 'namespace "com.ssstaylan.zikirdualar"');
        } else {
          gradle = gradle.replace(/android\s*\{/, 'android {\n    namespace "com.ssstaylan.zikirdualar"');
        }
        if (!gradle.includes('buildConfig true')) {
          gradle = gradle.replace(/android\s*\{/, 'android {\n    buildFeatures {\n        buildConfig true\n    }');
        }
        fs.writeFileSync(buildGradlePath, gradle);
      }

      // 2. BuildConfig.java dosyasını doğrudan ilgili paket klasörüne yaz
      const pkgDir = path.join(root, 'app', 'src', 'main', 'java', 'com', 'ssstaylan', 'zikirdualar');
      if (fs.existsSync(pkgDir)) {
        const buildConfigCode = `package com.ssstaylan.zikirdualar;

public final class BuildConfig {
  public static final boolean DEBUG = false;
  public static final String APPLICATION_ID = "com.ssstaylan.zikirdualar";
  public static final String BUILD_TYPE = "release";
  public static final int VERSION_CODE = 1;
  public static final String VERSION_NAME = "1.0.0";
  public static final boolean IS_NEW_ARCHITECTURE_ENABLED = false;
  public static final boolean IS_HERMES_ENABLED = true;
}
`;
        fs.writeFileSync(path.join(pkgDir, 'BuildConfig.java'), buildConfigCode);
      }

      return config;
    },
  ]);
};
