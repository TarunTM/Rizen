const fs = require('fs');
const path = require('path');

const { AndroidConfig, withAndroidManifest, withDangerousMod } = require('expo/config-plugins');

/** Health Connect says this when you tap "privacy policy" in it, up to Android 13. */
const RATIONALE = 'androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE';
/** The same from Android 14. react-native-health-connect adds it under this name. */
const RATIONALE_ALIAS = 'ViewPermissionUsageActivity';

const NAME = 'PrivacyPolicyActivity';

const code = (packageName, address) => `package ${packageName}

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle

/** Made by plugins/withPrivacyPolicy.js. Shows no page of its own: it opens the browser. */
class ${NAME} : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    try {
      startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("${address}")))
    } catch (noBrowser: ActivityNotFoundException) {
      // Nothing to open it with. Better to do nothing than to crash.
    }
    finish()
  }
}
`;

const hasAction = (filter, name) =>
  (filter.action ?? []).some((action) => action.$['android:name'] === name);

/**
 * Google wants to see the privacy policy when somebody taps it in Health Connect. The package only
 * opens Rizen then, on the page where you were. This lets a tiny activity answer, which opens the
 * address in the browser.
 *
 * It changes what react-native-health-connect adds, so it has to be in front of it in app.json:
 * Expo runs the last one first.
 */
module.exports = (config, address) => {
  config = withAndroidManifest(config, (manifest) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(manifest.modResults);
    const main = AndroidConfig.Manifest.getMainActivityOrThrow(manifest.modResults);
    const filters = main['intent-filter'] ?? [];
    const alias = (app['activity-alias'] ?? []).find(
      ({ $ }) => $['android:name'] === RATIONALE_ALIAS,
    );
    if (!alias || !filters.some((filter) => hasAction(filter, RATIONALE))) {
      throw new Error(
        'withPrivacyPolicy found nothing to change. Is it in front of react-native-health-connect in app.json?',
      );
    }

    main['intent-filter'] = filters.filter((filter) => !hasAction(filter, RATIONALE));
    alias.$['android:targetActivity'] = `.${NAME}`;
    app.activity.push({
      $: {
        'android:name': `.${NAME}`,
        'android:exported': 'true',
        'android:excludeFromRecents': 'true',
        // Its own task: going back from the browser leads to Health Connect, not to Rizen.
        'android:taskAffinity': '',
        'android:theme': '@android:style/Theme.NoDisplay',
      },
      'intent-filter': [{ action: [{ $: { 'android:name': RATIONALE } }] }],
    });
    return manifest;
  });

  return withDangerousMod(config, [
    'android',
    (project) => {
      const packageName = project.android.package;
      const folder = path.join(
        project.modRequest.platformProjectRoot,
        'app/src/main/java',
        ...packageName.split('.'),
      );
      fs.mkdirSync(folder, { recursive: true });
      fs.writeFileSync(path.join(folder, `${NAME}.kt`), code(packageName, address));
      return project;
    },
  ]);
};
