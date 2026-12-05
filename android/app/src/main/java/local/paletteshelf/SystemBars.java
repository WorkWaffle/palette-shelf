package local.paletteshelf;

import android.app.Activity;
import android.graphics.Insets;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;

/**
 * Edge-to-edge layout (required from Android 15) and system-bar colours.
 * The WebView is padded so the page never sits under the status bar, the navigation bar,
 * a camera cut-out or the keyboard. The page reports its light/dark theme through
 * PaletteShelfAndroid.setTheme(dark), and the bar icons and background follow it.
 */
class SystemBars {
    private final Activity activity;
    private final View content;

    SystemBars(Activity activity, View content) {
        this.activity = activity;
        this.content = content;
        Window w = activity.getWindow();
        w.setDecorFitsSystemWindows(false);
        content.setOnApplyWindowInsetsListener((v, insets) -> {
            Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            Insets ime = insets.getInsets(WindowInsets.Type.ime());
            v.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
            return WindowInsets.CONSUMED;
        });
    }

    /** Main thread only. */
    void setDark(boolean dark) {
        int bg = activity.getColor(dark ? R.color.page_dark : R.color.page_light);
        content.setBackgroundColor(bg);
        activity.getWindow().getDecorView().setBackgroundColor(bg);
        WindowInsetsController c = activity.getWindow().getInsetsController();
        if (c != null) {
            int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            c.setSystemBarsAppearance(dark ? 0 : light, light);
        }
    }
}
