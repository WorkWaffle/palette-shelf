package local.paletteshelf;

import android.content.Intent;

/** A part of the shell that starts a system activity (Save, Open) and wants its result back. */
interface ActivityResults {
    /** Return true when requestCode belongs to this handler. Each handler picks its own request code. */
    boolean onResult(int requestCode, int resultCode, Intent data);
}
