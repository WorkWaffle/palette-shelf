package local.paletteshelf;

import android.app.Activity;
import android.content.Intent;
import android.os.Handler;
import android.os.Looper;
import android.webkit.WebView;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/**
 * Debug builds only. Start with: adb shell am start -n local.paletteshelf.debug/local.paletteshelf.MainActivity --ez selftest true
 * Runs assets/selftest.js (copied from tests/android_selftest.js by build.py into src/debug/assets) once the page has loaded.
 */
final class SelfTest {
    private static boolean ran;

    private SelfTest() {
    }

    static void runIfAsked(Activity activity, WebView web, Intent intent) {
        if (ran || intent == null || !intent.getBooleanExtra("selftest", false)) return;
        ran = true;
        String script;
        try (InputStream in = activity.getAssets().open("selftest.js")) {
            script = new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            MainActivity.debug("no selftest.js in assets: " + e);
            return;
        }
        new Handler(Looper.getMainLooper()).postDelayed(() -> web.evaluateJavascript(script, null), 3000);
    }
}
