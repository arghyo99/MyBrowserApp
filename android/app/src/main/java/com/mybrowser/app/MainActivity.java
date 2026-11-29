package com.mybrowser.app;

import android.os.Bundle;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private WebView metaWebView;
    private FrameLayout rootLayout;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        rootLayout = findViewById(android.R.id.content);

        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new BrowserBridge(), "NativeBrowser");
        }
    }

    private void ensureMetaWebView() {
        if (metaWebView != null) return;

        metaWebView = new WebView(this);
        metaWebView.setBackgroundColor(0xFFF8FAFC);

        WebSettings settings = metaWebView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setSupportMultipleWindows(false);
        settings.setUserAgentString(
            "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
        );

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(metaWebView, true);

        metaWebView.setWebChromeClient(new WebChromeClient());
        metaWebView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return false;
            }
        });

        FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(1, 1);
        metaWebView.setVisibility(View.GONE);
        rootLayout.addView(metaWebView, params);
    }

    public class BrowserBridge {
        @JavascriptInterface
        public void setupBox(float x, float y, float w, float h) {
            runOnUiThread(() -> {
                ensureMetaWebView();
                float density = getResources().getDisplayMetrics().density;

                int[] rootLoc = new int[2];
                int[] webLoc = new int[2];
                rootLayout.getLocationInWindow(rootLoc);
                getBridge().getWebView().getLocationInWindow(webLoc);

                int offsetX = webLoc[0] - rootLoc[0];
                int offsetY = webLoc[1] - rootLoc[1];

                FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(
                    Math.max(1, Math.round(w * density)),
                    Math.max(1, Math.round(h * density))
                );
                params.leftMargin = offsetX + Math.round(x * density);
                params.topMargin = offsetY + Math.round(y * density);

                metaWebView.setLayoutParams(params);
            });
        }

        @JavascriptInterface
        public void loadUrl(String url) {
            runOnUiThread(() -> {
                ensureMetaWebView();
                metaWebView.setVisibility(View.VISIBLE);
                metaWebView.loadUrl(url);
            });
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> {
                if (metaWebView != null) {
                    metaWebView.stopLoading();
                    metaWebView.loadUrl("about:blank");
                    metaWebView.setVisibility(View.GONE);
                }
            });
        }

        @JavascriptInterface
        public void hide() {
            runOnUiThread(() -> {
                if (metaWebView != null) {
                    metaWebView.setVisibility(View.GONE);
                }
            });
        }

        @JavascriptInterface
        public void show() {
            runOnUiThread(() -> {
                if (metaWebView != null) {
                    metaWebView.setVisibility(View.VISIBLE);
                }
            });
        }

        @JavascriptInterface
        public void runJs(String jsCode) {
            runOnUiThread(() -> {
                if (metaWebView != null) {
                    metaWebView.evaluateJavascript(jsCode, null);
                }
            });
        }
    }
}
