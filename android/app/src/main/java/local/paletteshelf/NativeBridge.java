package local.paletteshelf;

import android.app.Activity;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;

/**
 * The page's only door to Android, available as window.PaletteShelfAndroid.
 *
 * Methods run on a WebView background thread, so each one hands its work to the main thread.
 * The page feature-detects: it checks window.PaletteShelfAndroid, and for anything added later,
 * apiVersion() or typeof PaletteShelfAndroid.someMethod.
 *
 * To add a native feature: write a small class for it (like FileSaver), add a method here,
 * bump API_VERSION, and list the method in android/README.md.
 *
 * API 1: apiVersion(), appVersion(), saveFile(name, mime, base64), setTheme(dark), selftestReport(json).
 */
class NativeBridge {
    static final String NAME = "PaletteShelfAndroid";
    static final int API_VERSION = 1;

    private final Activity activity;
    private final FileSaver saver;
    private final SystemBars bars;

    NativeBridge(Activity activity, FileSaver saver, SystemBars bars) {
        this.activity = activity;
        this.saver = saver;
        this.bars = bars;
    }

    @JavascriptInterface
    public int apiVersion() {
        return API_VERSION;
    }

    @JavascriptInterface
    public String appVersion() {
        return BuildConfig.VERSION_NAME;
    }

    /** Opens the system Save dialog. The result arrives in window.__androidSaved(status). The mime argument is kept for later use. */
    @JavascriptInterface
    public void saveFile(String name, String mime, String base64) {
        byte[] data;
        try {
            data = Base64.decode(base64, Base64.DEFAULT);
        } catch (IllegalArgumentException e) {
            data = null;
        }
        byte[] bytes = data;
        activity.runOnUiThread(() -> {
            if (bytes == null) saver.report("the page sent unreadable data");
            else saver.save(name, bytes);
        });
    }

    @JavascriptInterface
    public void setTheme(boolean dark) {
        activity.runOnUiThread(() -> bars.setDark(dark));
    }

    /** Debug builds only: tests/android_selftest.js reports here, and CI reads the line from logcat. */
    @JavascriptInterface
    public void selftestReport(String json) {
        if (BuildConfig.DEBUG) Log.i(MainActivity.TAG, "SELFTEST " + json);
    }
}
