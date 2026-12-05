package local.paletteshelf;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.util.List;

/**
 * Palette Shelf for Android: one full-screen WebView that shows the bundled palette-shelf.html.
 *
 * The page does all the work. This shell only adds what a browser tab can't do on a phone:
 * the system Save dialog, the system file picker, the Back button and system-bar colours.
 * Each of those is its own small class, so a new native feature is one new class plus a
 * method on {@link NativeBridge}. See android/README.md.
 */
public class MainActivity extends Activity {
    static final String TAG = "PaletteShelf";

    private WebView web;
    private SystemBars bars;
    private List<ActivityResults> resultHandlers;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);

        // The WebView sits in a frame, and the frame takes the system-bar padding: a WebView ignores its own padding,
        // so padding the WebView directly would leave the page under the status bar and camera cut-out.
        FrameLayout frame = new FrameLayout(this);
        web = new WebView(this);
        frame.addView(web, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        bars = new SystemBars(this, frame, web);
        setContentView(frame);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // palettes live in localStorage
        s.setAllowFileAccess(false);           // everything is served by PageClient from assets
        s.setAllowContentAccess(false);
        s.setUseWideViewPort(true);            // honour the page's viewport meta tag
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);

        FileSaver saver = new FileSaver(this, web);
        FilePicker picker = new FilePicker(this);
        resultHandlers = List.of(saver, picker);

        web.setWebViewClient(new PageClient(this, () -> {
            if (BuildConfig.DEBUG) SelfTest.runIfAsked(this, web, getIntent());
        }));
        web.setWebChromeClient(new PageChromeClient(picker));
        web.addJavascriptInterface(new NativeBridge(this, saver, bars), NativeBridge.NAME);

        registerBack();

        if (saved != null) web.restoreState(saved);
        if (web.getUrl() == null) web.loadUrl(PageClient.START_URL);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    @SuppressWarnings("deprecation")
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        for (ActivityResults h : resultHandlers) {
            if (h.onResult(requestCode, resultCode, data)) return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    // ---- Back: close the top-most open thing in the page (same as Esc); leave the app when nothing is open ----

    private void registerBack() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
    }

    // Android 11 and 12 only. On 13+ the OnBackInvokedCallback above handles Back (and predictive back gestures),
    // so the lint check that asks for AndroidX's dispatcher does not apply to this app.
    @Override
    @SuppressWarnings("deprecation")
    @android.annotation.SuppressLint("GestureBackNavigation")
    public void onBackPressed() {
        handleBack();
    }

    private void handleBack() {
        web.evaluateJavascript(
                "typeof closeTop==='function'&&closeTop(document.activeElement)",
                handled -> {
                    if (!"true".equals(handled)) finish();
                });
    }

    static void debug(String msg) {
        if (BuildConfig.DEBUG) Log.d(TAG, msg);
    }
}
