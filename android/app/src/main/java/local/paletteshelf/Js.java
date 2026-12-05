package local.paletteshelf;

import org.json.JSONObject;

/** Helpers for building JavaScript that the shell runs in the page. */
final class Js {
    private Js() {
    }

    /** A Java string as a safe JavaScript string literal. */
    static String str(String s) {
        return JSONObject.quote(s == null ? "" : s);
    }
}
