package local.paletteshelf;

import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.webkit.MimeTypeMap;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.IOException;
import java.io.InputStream;
import java.util.Map;

/**
 * Serves the bundled page from assets at a real https origin, and keeps the WebView on it.
 *
 * appassets.androidplatform.net is the host Android reserves for this (it never reaches the network).
 * A real https origin gives the page a secure context (Clipboard API) and a stable localStorage.
 * Any other link opens in the user's browser.
 */
class PageClient extends WebViewClient {
    static final String HOST = "appassets.androidplatform.net";
    static final String START_URL = "https://" + HOST + "/index.html";

    private static final Map<String, String> TYPES = Map.of(
            "html", "text/html", "js", "text/javascript", "css", "text/css",
            "json", "application/json", "svg", "image/svg+xml", "woff2", "font/woff2");

    private final Context ctx;
    private final Runnable onLoaded;

    PageClient(Context ctx, Runnable onLoaded) {
        this.ctx = ctx;
        this.onLoaded = onLoaded;
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
        Uri u = req.getUrl();
        if (!HOST.equals(u.getHost())) return null;
        String path = u.getPath() == null || u.getPath().equals("/") ? "index.html" : u.getPath().substring(1);
        if (path.contains("..")) return notFound();
        try {
            InputStream in = ctx.getAssets().open(path);
            return new WebResourceResponse(typeOf(path), "utf-8", in);
        } catch (IOException e) {
            return notFound();
        }
    }

    @Override
    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
        Uri u = req.getUrl();
        if (HOST.equals(u.getHost())) return false;
        try {
            ctx.startActivity(new Intent(Intent.ACTION_VIEW, u).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        } catch (ActivityNotFoundException ignored) {
        }
        return true;
    }

    @Override
    public void onPageFinished(WebView view, String url) {
        if (url != null && url.startsWith(START_URL)) onLoaded.run();
    }

    private static String typeOf(String path) {
        String ext = MimeTypeMap.getFileExtensionFromUrl(path).toLowerCase();
        String t = TYPES.get(ext);
        if (t != null) return t;
        t = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        return t != null ? t : "application/octet-stream";
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, null);
    }
}
