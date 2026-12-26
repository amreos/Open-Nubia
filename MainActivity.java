// SPDX-License-Identifier: GPL-3.0-only
package com.atumss.sankh.nubian.dictionary;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.util.ArrayList;

// The WebView renders packaged assets. Android handles clicks to external websites.
public final class MainActivity extends Activity {
    private static final String PAGE = "https://appassets.androidplatform.net/sankh/index.html";
    private static final String CLIP_PATH = "https://appassets.androidplatform.net/sankh/clip/";
    private static final String SPEECH_PATH = "https://appassets.androidplatform.net/sankh/nobiin/";
    private static final int PICK_FILE = 101;
    private ValueCallback<Uri[]> pending;
    private WebView browser;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xff0e4148);
        frame.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                        insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
                return insets;
            }
        });
        browser = new WebView(this);
        frame.addView(browser);
        setContentView(frame);
        WebSettings settings = browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(false);
        browser.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView web, WebResourceRequest req) {
                String address = req.getUrl().toString();
                if (address.startsWith(SPEECH_PATH)) {
                    String name = address.substring(SPEECH_PATH.length());
                    try {
                        if (!name.matches("(voice|context)-[0-9]{3}[.]mp3")) throw new IOException();
                        return new WebResourceResponse("audio/mpeg", null, getAssets().open("nobiin/" + name));
                    } catch (IOException missing) {
                        // Do not make a remote request if a packaged recording is missing.
                        return new WebResourceResponse("text/plain", "UTF-8", 404, "Unavailable", null,
                                new ByteArrayInputStream(new byte[0]));
                    }
                }
                if (address.startsWith(CLIP_PATH)) {
                    try {
                        byte[] data = loadClip(address.substring(CLIP_PATH.length()));
                        return new WebResourceResponse("application/octet-stream", null, 200, "OK",
                                java.util.Collections.singletonMap("Cache-Control", "no-store"),
                                new ByteArrayInputStream(data));
                    } catch (IOException | IllegalArgumentException error) {
                        return new WebResourceResponse("text/plain", "UTF-8", 503, "Unavailable",
                                null, new ByteArrayInputStream(new byte[0]));
                    }
                }
                if (!PAGE.equals(address)) return null;
                try {
                    return new WebResourceResponse("text/html", "UTF-8", getAssets().open("index.html"));
                } catch (IOException missing) {
                    return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView web, WebResourceRequest request) {
                Uri target = request.getUrl();
                if (PAGE.equals(target.toString())) return false;
                if (request.isForMainFrame() && "https".equals(target.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, target)); }
                    catch (ActivityNotFoundException ignored) { }
                }
                return true;
            }
        });
        browser.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> result,
                                                       FileChooserParams params) {
                if (!PAGE.equals(view.getUrl())) return false;
                if (pending != null) pending.onReceiveValue(null);
                pending = result;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE,
                                params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { startActivityForResult(intent, PICK_FILE); }
                catch (ActivityNotFoundException unavailable) {
                    pending.onReceiveValue(null);
                    pending = null;
                }
                return true;
            }
        });
        browser.loadUrl(PAGE);
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    new android.window.OnBackInvokedCallback() {
                        @Override public void onBackInvoked() { navigateBack(); }
                    });
        }
    }

    // A page can only request a numeric cue from the packaged, fixed archive index.
    // Reject servers that ignore Range, redirect or return a different revision.
    private byte[] loadClip(String id) throws IOException {
        if (!id.matches("[1-9][0-9]{0,4}")) throw new IOException();
        try (BufferedReader table = new BufferedReader(
                new InputStreamReader(getAssets().open("clips.tsv"), "UTF-8"))) {
            String line;
            while ((line = table.readLine()) != null) {
                String[] row = line.split("\t");
                if (row.length != 5 || !id.equals(row[0])) continue;
                int start = Integer.parseInt(row[1]), end = Integer.parseInt(row[2]);
                if (start < 0 || end < start || (long)end - start >= 1500000L ||
                        !row[4].startsWith("https://alma.nyc3.cdn.digitaloceanspaces.com/assets/uploads/"))
                    throw new IOException();
                java.net.HttpURLConnection conn =
                        (java.net.HttpURLConnection) new java.net.URL(row[4]).openConnection();
                try {
                    conn.setUseCaches(false);
                    conn.setConnectTimeout(9000);
                    conn.setReadTimeout(12000);
                    conn.setInstanceFollowRedirects(false);
                    conn.setRequestProperty("Accept-Encoding", "identity");
                    conn.setRequestProperty("Range", "bytes=" + start + "-" + end);
                    String expected = "bytes " + start + "-" + end + "/" + row[3];
                    if (conn.getResponseCode() != 206 || !expected.equals(conn.getHeaderField("Content-Range")))
                        throw new IOException();
                    byte[] bytes = new byte[end - start + 1];
                    try (DataInputStream wire = new DataInputStream(conn.getInputStream())) {
                        wire.readFully(bytes);
                    }
                    return bytes;
                } finally {
                    conn.disconnect();
                }
            }
        }
        throw new IOException();
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != PICK_FILE || pending == null) return;
        ArrayList<Uri> picked = new ArrayList<>();
        if (result == RESULT_OK && data != null) {
            ClipData items = data.getClipData();
            if (items != null) {
                for (int i = 0; i < Math.min(16, items.getItemCount()); i++) {
                    Uri uri = items.getItemAt(i).getUri();
                    if (uri != null && "content".equals(uri.getScheme())) picked.add(uri);
                }
            } else if (data.getData() != null && "content".equals(data.getData().getScheme())) {
                picked.add(data.getData());
            }
        }
        pending.onReceiveValue(picked.isEmpty() ? null : picked.toArray(new Uri[0]));
        pending = null;
    }

    private void navigateBack() {
        browser.evaluateJavascript("window.sankhBack && window.sankhBack()", new ValueCallback<String>() {
            @Override public void onReceiveValue(String handled) {
                if (!"true".equals(handled)) finish();
            }
        });
    }

    @Override public void onBackPressed() { navigateBack(); }

    @Override protected void onPause() {
        if (browser != null) browser.evaluateJavascript("document.getElementById('audio')?.pause(); window.haltSample?.()", null);
        super.onPause();
    }

    @Override protected void onDestroy() {
        if (pending != null) pending.onReceiveValue(null);
        if (browser != null) browser.destroy();
        super.onDestroy();
    }
}
