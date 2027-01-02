package io.github.claud_cybera.resolutions;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** The resolution app in its own window, with its own name and icon. */
public class MainActivity extends Activity {
    private static final String HOME = "https://claud-cybera.github.io/";
    private static final int PICK = 1, ASK_CAMERA = 2, ASK_SHOOT = 3;

    // Web pages cannot save files by themselves inside an app, so downloads are handed to Java.
    private static final String SAVE_HOOK =
        "(function(){if(window.__hook)return;window.__hook=1;"
        + "function send(a){fetch(a.href).then(function(r){return r.blob()}).then(function(b){var f=new FileReader();"
        + "f.onload=function(){AndroidSave.save(a.download,b.type||'application/octet-stream',f.result.split(',')[1])};f.readAsDataURL(b)})}"
        + "function ours(a){return a&&a.download&&/^(blob|data):/.test(a.href)}"
        + "var click=HTMLAnchorElement.prototype.click;"
        + "HTMLAnchorElement.prototype.click=function(){if(ours(this))send(this);else click.call(this)};"
        + "document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(ours(a)){e.preventDefault();send(a)}},true)})()";

    private WebView web;
    private PermissionRequest waiting;
    private ValueCallback<Uri[]> picker;
    private Uri shot;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        web.addJavascriptInterface(new Saver(), "AndroidSave");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (url.toString().startsWith(HOME)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, url)); } catch (Exception e) { toast("No app can open that link"); }
                return true;
            }
            @Override
            public void onPageFinished(WebView view, String url) {
                view.evaluateJavascript(SAVE_HOOK, null);
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> {
                    boolean camera = false;
                    for (String r : request.getResources()) camera |= PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r);
                    if (!camera || !request.getOrigin().toString().startsWith("https://claud-cybera.github.io")) { request.deny(); return; }
                    if (allowed()) grant(request);
                    else { waiting = request; requestPermissions(new String[]{Manifest.permission.CAMERA}, ASK_CAMERA); }
                });
            }
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> result, FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = result;
                boolean image = false;
                for (String t : params.getAcceptTypes()) image |= t.startsWith("image");
                if (params.isCaptureEnabled() && image && Build.VERSION.SDK_INT >= 29) {
                    if (allowed()) openPhoneCamera();
                    else requestPermissions(new String[]{Manifest.permission.CAMERA}, ASK_SHOOT);
                    return true;
                }
                Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                pick.setType(image ? "image/*" : "*/*");
                try { startActivityForResult(pick, PICK); } catch (Exception e) { answer(null); }
                return true;
            }
        });

        if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
    }

    private boolean allowed() {
        return checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
    }

    private void grant(PermissionRequest request) {
        request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
    }

    private void openPhoneCamera() {
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, "shot-" + System.currentTimeMillis() + ".jpg");
        v.put(MediaStore.MediaColumns.MIME_TYPE, "image/jpeg");
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Resolutions");
        try {
            shot = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
            Intent take = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            take.putExtra(MediaStore.EXTRA_OUTPUT, shot);
            take.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            startActivityForResult(take, PICK);
        } catch (Exception e) { answer(null); toast("The phone camera did not open"); }
    }

    private void answer(Uri uri) {
        if (picker != null) picker.onReceiveValue(uri == null ? null : new Uri[]{uri});
        picker = null;
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code != PICK) return;
        Uri uri = null;
        if (result == RESULT_OK) uri = shot != null ? shot : data == null ? null : data.getData();
        else if (shot != null) getContentResolver().delete(shot, null, null);
        shot = null;
        answer(uri);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        boolean ok = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
        if (code == ASK_CAMERA && waiting != null) {
            if (ok) grant(waiting); else waiting.deny();
            waiting = null;
        }
        if (code == ASK_SHOOT) { if (ok) openPhoneCamera(); else answer(null); }
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }

    private void toast(String text) {
        runOnUiThread(() -> Toast.makeText(this, text, Toast.LENGTH_LONG).show());
    }

    private class Saver {
        @JavascriptInterface
        public void save(String name, String type, String base64) {
            try {
                byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                String safe = name.replaceAll("[^A-Za-z0-9._ -]", "_");
                if (Build.VERSION.SDK_INT >= 29) {
                    boolean image = type.startsWith("image/");
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.MediaColumns.DISPLAY_NAME, safe);
                    v.put(MediaStore.MediaColumns.MIME_TYPE, type);
                    v.put(MediaStore.MediaColumns.RELATIVE_PATH,
                        (image ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS) + "/Resolutions");
                    Uri uri = getContentResolver().insert(
                        image ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    try (OutputStream out = getContentResolver().openOutputStream(uri)) { out.write(bytes); }
                    toast("Saved to " + (image ? "Pictures" : "Download") + "/Resolutions");
                } else {
                    File file = new File(getExternalFilesDir(null), safe);
                    try (FileOutputStream out = new FileOutputStream(file)) { out.write(bytes); }
                    toast("Saved to " + file.getPath());
                }
            } catch (Exception e) {
                toast("Save failed");
            }
        }
    }
}
