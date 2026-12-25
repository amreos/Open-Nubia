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
                if (!PAGE.equals(req.getUrl().toString())) return null;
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

    @Override protected void onPause() {
        if (browser != null) browser.evaluateJavascript("document.getElementById('audio')?.pause()", null);
        super.onPause();
    }

    @Override protected void onDestroy() {
        if (pending != null) pending.onReceiveValue(null);
        if (browser != null) browser.destroy();
        super.onDestroy();
    }
}
