// Run inside the Android debug build (CI does this on an emulator, see .github/workflows/android.yml):
//   adb shell am start -n local.paletteshelf.debug/local.paletteshelf.MainActivity --ez selftest true
//   adb logcat -d -s PaletteShelf   -> a line "SELFTEST {...}"; page errors show as "PAGE ERROR ..."
(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),R={},q=s=>document.querySelector(s),A=window.PaletteShelfAndroid;
 try{
  R.bridge=!!A&&A.apiVersion();R.version=A&&A.appVersion();R.origin=location.origin;R.secure=window.isSecureContext;
  R.width=innerWidth;R.ua=navigator.userAgent.replace(/.*(Chrome\/[\d.]+).*/,'$1');
  try{localStorage.setItem('selftest','1');R.localStorage=localStorage.getItem('selftest')==='1';localStorage.removeItem('selftest')}catch(e){R.localStorage='ERR '+e}
  R.palettes=state.palettes.length;
  q('[data-rm]').click();await W(50);const a=all(cur()).length;q('#undoBtn').click();await W(50);R.undo=[a,all(cur()).length];
  q('[data-view=analysis]').click();await W(300);R.analysisCanvases=[...document.querySelectorAll('canvas')].filter(c=>c.width>0).length;
  q('[data-view=swatches]').click();q('#exportBtn').click();await W(30);q('[data-step="exp.kind"] [data-v=image]').click();await W(80);
  const f=exportFiles(cur())[0];R.png=(await pngBytes(f)).length;q('#expClose').click();
  q('#newPal').click();q('[data-fo="p:general"]').click();q('[data-fo="y:ocean"]').click();await W(200);R.random=flMake().cols.length;
  // Back button path: closeTop() closes the New palette view and keeps the palette, then reports nothing left to close
  R.back=[closeTop(null),ui.view,closeTop(null)];
  // Collection view (2.3.0): opens, and Back closes it
  if(q('#openColl')){q('#openColl').click();await W(200);R.collection=[ui.view,closeTop(null),ui.view]}
  R.clipboard=!!(navigator.clipboard&&navigator.clipboard.writeText);
  R.fileInput=!!q('#gpl');
 }catch(e){R.threw=String(e&&e.stack||e)}
 A.selftestReport(JSON.stringify(R))})();
