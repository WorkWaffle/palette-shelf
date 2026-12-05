package local.paletteshelf;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebView;

import java.io.OutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Saves an export or backup through the system Save dialog (Storage Access Framework), so no storage permission is needed.
 * The page calls PaletteShelfAndroid.saveFile(...) and gets the outcome through window.__androidSaved(status),
 * where status is "saved", "cancelled" or an error message.
 */
class FileSaver implements ActivityResults {
    private static final int REQUEST = 42;

    private final Activity activity;
    private final WebView web;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private byte[] pending;

    FileSaver(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;
    }

    /** Main thread only. */
    void save(String name, byte[] data) {
        pending = data;
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType(typeFor(name))
                .putExtra(Intent.EXTRA_TITLE, name);
        try {
            activity.startActivityForResult(i, REQUEST);
        } catch (ActivityNotFoundException e) {
            pending = null;
            report("no Save dialog on this device");
        }
    }

    /**
     * The type comes from the file name, not from the page: given text/plain for "x.gpl", some file providers
     * save "x.gpl.txt". A type that matches the extension, or octet-stream, keeps the name as given.
     */
    static String typeFor(String name) {
        int dot = name == null ? -1 : name.lastIndexOf('.');
        String ext = dot < 0 ? "" : name.substring(dot + 1).toLowerCase(java.util.Locale.ROOT);
        String t = android.webkit.MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        return t != null ? t : "application/octet-stream";
    }

    @Override
    public boolean onResult(int requestCode, int resultCode, Intent data) {
        if (requestCode != REQUEST) return false;
        byte[] bytes = pending;
        pending = null;
        Uri uri = data == null ? null : data.getData();
        if (resultCode != Activity.RESULT_OK || uri == null || bytes == null) {
            report("cancelled");
            return true;
        }
        io.execute(() -> {
            String status;
            try (OutputStream out = activity.getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new java.io.IOException("could not open the file");
                out.write(bytes);
                status = "saved";
            } catch (Exception e) {
                status = String.valueOf(e.getMessage());
            }
            String s = status;
            activity.runOnUiThread(() -> report(s));
        });
        return true;
    }

    /** Tells the page how the save ended. Main thread only. */
    void report(String status) {
        web.evaluateJavascript("window.__androidSaved&&window.__androidSaved(" + Js.str(status) + ")", null);
    }
}
