# The page calls these by name through window.PaletteShelfAndroid.
-keepclassmembers class local.paletteshelf.NativeBridge {
    @android.webkit.JavascriptInterface <methods>;
}
