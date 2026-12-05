package local.paletteshelf;

import android.net.Uri;
import android.util.Log;
import android.webkit.ConsoleMessage;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;

/** Browser-chrome hooks: the file picker for &lt;input type="file"&gt;, and page console output in logcat. */
class PageChromeClient extends WebChromeClient {
    private final FilePicker picker;

    PageChromeClient(FilePicker picker) {
        this.picker = picker;
    }

    @Override
    public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
        return picker.open(callback, params);
    }

    @Override
    public boolean onConsoleMessage(ConsoleMessage m) {
        // Errors are always logged (the CI smoke test looks for "PAGE ERROR"); other levels only in debug builds.
        if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
            Log.e(MainActivity.TAG, "PAGE ERROR " + m.message() + " @" + m.lineNumber());
        } else {
            MainActivity.debug("console: " + m.message());
        }
        return true;
    }
}
