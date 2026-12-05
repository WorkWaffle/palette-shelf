package local.paletteshelf;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient.FileChooserParams;

/** Opens the system file picker for the page's import buttons (palette files, images, backups). */
class FilePicker implements ActivityResults {
    private static final int REQUEST = 41;

    private final Activity activity;
    private ValueCallback<Uri[]> pending;

    FilePicker(Activity activity) {
        this.activity = activity;
    }

    boolean open(ValueCallback<Uri[]> callback, FileChooserParams params) {
        if (pending != null) pending.onReceiveValue(null);
        pending = callback;
        // The page's accept list mixes extensions (.gpl, .hex) that Android has no MIME type for, so allow any file;
        // the page checks the contents itself.
        Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType("*/*")
                .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
        try {
            activity.startActivityForResult(pick, REQUEST);
            return true;
        } catch (ActivityNotFoundException e) {
            pending = null;
            return false;
        }
    }

    @Override
    public boolean onResult(int requestCode, int resultCode, Intent data) {
        if (requestCode != REQUEST) return false;
        if (pending != null) {
            pending.onReceiveValue(FileChooserParams.parseResult(resultCode, data));
            pending = null;
        }
        return true;
    }
}
