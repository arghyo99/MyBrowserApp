package com.mybrowser.app;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebStorage;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends BridgeActivity {
    private static final String PREFS_NAME = "mybrowser_prefs";
    private static final String PREFS_KEY_SETTINGS = "settings_json";
    private static final String PREFS_KEY_ACCOUNTS = "accounts_text";
    private static final int PROFILE_LIMIT = 24;

    private final WebView[] metaWebViews = new WebView[PROFILE_LIMIT];
    private final String[] currentUserAgents = new String[PROFILE_LIMIT];
    private final ExecutorService httpExecutor = Executors.newCachedThreadPool();

    private FrameLayout rootLayout;
    private int activeProfile = 0;
    private float boxX;
    private float boxY;
    private float boxW = 1f;
    private float boxH = 1f;
    private boolean boxReady = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        rootLayout = findViewById(android.R.id.content);

        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new BrowserBridge(), "NativeBrowser");
        }
    }

    private SharedPreferences prefs() {
        return getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
    }

    private static int clampProfile(int index) {
        if (index < 0) return 0;
        if (index >= PROFILE_LIMIT) return PROFILE_LIMIT - 1;
        return index;
    }

    private void ensureMetaWebView(int rawIndex) {
        int index = clampProfile(rawIndex);
        if (metaWebViews[index] != null) return;

        WebView webView = new WebView(this);
        webView.setBackgroundColor(0xFFF8FAFC);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setSupportMultipleWindows(false);
        settings.setUserAgentString(currentUserAgents[index] == null
                ? "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
                : currentUserAgents[index]);

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);

        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return false;
            }
        });

        FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(1, 1);
        webView.setVisibility(View.GONE);
        rootLayout.addView(webView, params);
        metaWebViews[index] = webView;
    }

    private void applyUserAgentInternal(String ua, int rawIndex) {
        int index = clampProfile(rawIndex);
        ensureMetaWebView(index);
        WebSettings settings = metaWebViews[index].getSettings();
        String safe = (ua == null || ua.trim().isEmpty()) ? settings.getUserAgentString() : ua.trim();
        settings.setUserAgentString(safe);
        currentUserAgents[index] = safe;
    }

    private void applyBoxToProfile(int rawIndex) {
        int index = clampProfile(rawIndex);
        WebView webView = metaWebViews[index];
        if (webView == null || !boxReady) return;
        if (getBridge() == null || getBridge().getWebView() == null) return;

        float density = getResources().getDisplayMetrics().density;
        int[] rootLoc = new int[2];
        int[] bridgeLoc = new int[2];
        rootLayout.getLocationInWindow(rootLoc);
        getBridge().getWebView().getLocationInWindow(bridgeLoc);

        FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(
                Math.max(1, Math.round(boxW * density)),
                Math.max(1, Math.round(boxH * density))
        );
        params.leftMargin = (bridgeLoc[0] - rootLoc[0]) + Math.round(boxX * density);
        params.topMargin = (bridgeLoc[1] - rootLoc[1]) + Math.round(boxY * density);
        webView.setLayoutParams(params);
    }

    private void setupBoxInternal(float x, float y, float w, float h) {
        boxX = x;
        boxY = y;
        boxW = Math.max(1f, w);
        boxH = Math.max(1f, h);
        boxReady = true;
        ensureMetaWebView(activeProfile);
        applyBoxToProfile(activeProfile);
    }

    private void showProfileInternal(int rawIndex) {
        activeProfile = clampProfile(rawIndex);
        ensureMetaWebView(activeProfile);
        for (int i = 0; i < PROFILE_LIMIT; i++) {
            if (metaWebViews[i] == null) continue;
            if (i == activeProfile) {
                applyBoxToProfile(i);
                metaWebViews[i].setVisibility(View.VISIBLE);
            } else {
                metaWebViews[i].setVisibility(View.GONE);
            }
        }
    }

    private String jsQuote(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\")
                .replace("'", "\\'")
                .replace("\r", "\\r")
                .replace("\n", "\\n");
    }

    private void callJsResult(String callbackId, String result) {
        if (callbackId == null || callbackId.isEmpty()) return;
        String script = "if (window.__nativeJsResult) { window.__nativeJsResult('"
                + jsQuote(callbackId) + "', " + (result == null ? "null" : result) + "); }";
        runOnUiThread(() -> {
            if (getBridge() != null && getBridge().getWebView() != null) {
                getBridge().getWebView().evaluateJavascript(script, null);
            }
        });
    }

    private static String readAll(InputStream input) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int read;
        while ((read = input.read(buffer)) != -1) {
            out.write(buffer, 0, read);
        }
        return new String(out.toByteArray(), StandardCharsets.UTF_8);
    }

    private void clearProfileDataInternal(int rawIndex) {
        int index = clampProfile(rawIndex);
        WebView webView = metaWebViews[index];
        if (webView == null) return;

        try { webView.stopLoading(); } catch (Exception ignored) { }
        try { webView.clearCache(true); } catch (Exception ignored) { }
        try { webView.clearFormData(); } catch (Exception ignored) { }
        try { webView.clearHistory(); } catch (Exception ignored) { }
        try { webView.clearMatches(); } catch (Exception ignored) { }
        try { webView.clearSslPreferences(); } catch (Exception ignored) { }

        try {
            String url = webView.getUrl();
            if (url != null && !url.isEmpty()) {
                CookieManager cm = CookieManager.getInstance();
                if (cm != null) {
                    cm.setCookie(url, "");
                    cm.flush();
                }
            }
        } catch (Exception ignored) {
        }
    }

    private void clearBrowserDataInternal() {
        try {
            CookieManager cm = CookieManager.getInstance();
            if (cm != null) {
                cm.removeAllCookies(null);
                cm.removeSessionCookies(null);
                cm.flush();
            }
        } catch (Exception ignored) {
        }

        // WebView storage is app-wide. Settings and accounts are kept in
        // SharedPreferences, so clearing this does NOT remove them.
        try {
            WebStorage.getInstance().deleteAllData();
        } catch (Exception ignored) {
        }

        for (WebView webView : metaWebViews) {
            if (webView == null) continue;
            try { webView.clearCache(true); } catch (Exception ignored) { }
            try { webView.clearFormData(); } catch (Exception ignored) { }
            try { webView.clearHistory(); } catch (Exception ignored) { }
            try { webView.clearMatches(); } catch (Exception ignored) { }
            try { webView.clearSslPreferences(); } catch (Exception ignored) { }
        }
    }

    public class BrowserBridge {
        @JavascriptInterface
        public String getPrefs() {
            try {
                return prefs().getString(PREFS_KEY_SETTINGS, "");
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void setPrefs(String json) {
            try {
                prefs().edit().putString(PREFS_KEY_SETTINGS, json == null ? "" : json).apply();
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public String getAccountsText() {
            try {
                return prefs().getString(PREFS_KEY_ACCOUNTS, "");
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void appendAccount(String line) {
            if (line == null) return;
            String clean = line.trim();
            if (clean.isEmpty()) return;
            try {
                String current = prefs().getString(PREFS_KEY_ACCOUNTS, "");
                String separator = current.isEmpty() || current.endsWith("\n") ? "" : "\n";
                prefs().edit().putString(PREFS_KEY_ACCOUNTS, current + separator + clean + "\n").apply();
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public int getActiveProfile() {
            return activeProfile;
        }

        @JavascriptInterface
        public void showProfile(int index) {
            runOnUiThread(() -> showProfileInternal(index));
        }

        @JavascriptInterface
        public void httpRequest(String method, String url, String headersJson, String body, String callbackId) {
            httpExecutor.execute(() -> {
                HttpURLConnection connection = null;
                try {
                    if (url == null || url.trim().isEmpty()) throw new IOException("Empty URL");

                    connection = (HttpURLConnection) new URL(url).openConnection();
                    String verb = (method == null || method.trim().isEmpty()) ? "GET" : method.trim().toUpperCase(Locale.US);
                    connection.setRequestMethod(verb);
                    connection.setConnectTimeout(15000);
                    connection.setReadTimeout(35000);
                    connection.setInstanceFollowRedirects(true);

                    if (headersJson != null && !headersJson.trim().isEmpty()) {
                        JSONObject headers = new JSONObject(headersJson);
                        Iterator<String> keys = headers.keys();
                        while (keys.hasNext()) {
                            String key = keys.next();
                            String value = headers.optString(key, "");
                            if (value != null && !value.isEmpty()) {
                                connection.setRequestProperty(key, value);
                            }
                        }
                    }

                    if (!"GET".equals(verb) && !"HEAD".equals(verb)) {
                        byte[] payload = (body == null ? "" : body).getBytes(StandardCharsets.UTF_8);
                        connection.setDoOutput(true);
                        connection.setFixedLengthStreamingMode(payload.length);
                        OutputStream output = connection.getOutputStream();
                        output.write(payload);
                        output.flush();
                        output.close();
                    }

                    int status = connection.getResponseCode();
                    InputStream stream = (status >= 200 && status < 300)
                            ? connection.getInputStream()
                            : connection.getErrorStream();
                    String text = stream == null ? "" : readAll(stream);
                    if (stream != null) stream.close();

                    JSONObject result = new JSONObject();
                    result.put("ok", status >= 200 && status < 300);
                    result.put("status", status);
                    result.put("body", text);

                    JSONObject responseHeaders = new JSONObject();
                    for (Map.Entry<String, List<String>> entry : connection.getHeaderFields().entrySet()) {
                        if (entry.getKey() == null || entry.getValue() == null) continue;
                        StringBuilder values = new StringBuilder();
                        for (String value : entry.getValue()) {
                            if (values.length() > 0) values.append("; ");
                            values.append(value);
                        }
                        responseHeaders.put(entry.getKey().toLowerCase(Locale.US), values.toString());
                    }
                    result.put("headers", responseHeaders);
                    result.put("url", connection.getURL().toString());
                    callJsResult(callbackId, result.toString());
                } catch (Exception e) {
                    try {
                        JSONObject error = new JSONObject();
                        error.put("ok", false);
                        error.put("status", 0);
                        error.put("body", e.getMessage() == null ? "request error" : e.getMessage());
                        error.put("headers", new JSONObject());
                        error.put("url", url == null ? "" : url);
                        callJsResult(callbackId, error.toString());
                    } catch (Exception ignored) {
                    }
                } finally {
                    if (connection != null) connection.disconnect();
                }
            });
        }

        @JavascriptInterface
        public void mailtdPow(String prefix, long ts, int difficulty, String callbackId) {
            httpExecutor.execute(() -> {
                try {
                    int bits = Math.max(0, difficulty);
                    byte[] target = (prefix + ts).getBytes(StandardCharsets.UTF_8);
                    MessageDigest digest = MessageDigest.getInstance("SHA-256");
                    int fullBytes = Math.min(bits / 8, 31);
                    int restBits = bits % 8;
                    String nonce = "";

                    for (long i = 0; i < 20000000L; i++) {
                        digest.update(target);
                        byte[] hash = digest.digest(Long.toString(i).getBytes(StandardCharsets.US_ASCII));
                        boolean ok = true;
                        for (int j = 0; j < fullBytes; j++) {
                            if (hash[j] != 0) {
                                ok = false;
                                break;
                            }
                        }
                        if (ok && restBits > 0 && fullBytes < hash.length) {
                            ok = (hash[fullBytes] >> (8 - restBits)) == 0;
                        }
                        if (ok) {
                            nonce = Long.toString(i);
                            break;
                        }
                    }

                    JSONObject result = new JSONObject();
                    result.put("nonce", nonce);
                    callJsResult(callbackId, result.toString());
                } catch (Exception e) {
                    try {
                        JSONObject result = new JSONObject();
                        result.put("nonce", "");
                        callJsResult(callbackId, result.toString());
                    } catch (Exception ignored) {
                    }
                }
            });
        }

        @JavascriptInterface
        public void applyUserAgentForProfile(String ua, int index) {
            runOnUiThread(() -> applyUserAgentInternal(ua, index));
        }

        @JavascriptInterface
        public void applyUserAgent(String ua) {
            applyUserAgentForProfile(ua, activeProfile);
        }

        @JavascriptInterface
        public void clearBrowserData() {
            runOnUiThread(() -> clearBrowserDataInternal());
        }

        @JavascriptInterface
        public void clearProfileData(int index) {
            runOnUiThread(() -> clearProfileDataInternal(index));
        }

        @JavascriptInterface
        public void startSessionForProfile(String url, String ua, boolean clearFirst, int index) {
            runOnUiThread(() -> {
                int profile = clampProfile(index);
                ensureMetaWebView(profile);
                if (clearFirst) clearBrowserDataInternal();
                if (ua != null && !ua.trim().isEmpty()) applyUserAgentInternal(ua, profile);
                if (boxReady) applyBoxToProfile(profile);
                metaWebViews[profile].loadUrl(url == null ? "about:blank" : url);
            });
        }

        @JavascriptInterface
        public void startSession(String url, String ua, boolean clearFirst) {
            startSessionForProfile(url, ua, clearFirst, activeProfile);
        }

        @JavascriptInterface
        public void setupBox(float x, float y, float w, float h) {
            runOnUiThread(() -> setupBoxInternal(x, y, w, h));
        }

        @JavascriptInterface
        public void loadUrlForProfile(String url, int index) {
            runOnUiThread(() -> {
                int profile = clampProfile(index);
                ensureMetaWebView(profile);
                if (boxReady) applyBoxToProfile(profile);
                metaWebViews[profile].loadUrl(url == null ? "about:blank" : url);
            });
        }

        @JavascriptInterface
        public void loadUrl(String url) {
            loadUrlForProfile(url, activeProfile);
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> {
                for (WebView webView : metaWebViews) {
                    if (webView == null) continue;
                    try { webView.stopLoading(); } catch (Exception ignored) { }
                    try { webView.loadUrl("about:blank"); } catch (Exception ignored) { }
                    try { webView.setVisibility(View.GONE); } catch (Exception ignored) { }
                }
                clearBrowserDataInternal();
            });
        }

        @JavascriptInterface
        public void hide() {
            runOnUiThread(() -> {
                for (WebView webView : metaWebViews) {
                    if (webView != null) webView.setVisibility(View.GONE);
                }
            });
        }

        @JavascriptInterface
        public void show() {
            runOnUiThread(() -> showProfileInternal(activeProfile));
        }

        @JavascriptInterface
        public void runJsForProfile(String jsCode, int index) {
            runOnUiThread(() -> {
                int profile = clampProfile(index);
                if (metaWebViews[profile] != null && jsCode != null) {
                    metaWebViews[profile].evaluateJavascript(jsCode, null);
                }
            });
        }

        @JavascriptInterface
        public void runJs(String jsCode) {
            runJsForProfile(jsCode, activeProfile);
        }

        @JavascriptInterface
        public void evaluateJsForProfile(String jsCode, String callbackId, int index) {
            runOnUiThread(() -> {
                int profile = clampProfile(index);
                WebView webView = metaWebViews[profile];
                if (webView == null || jsCode == null) {
                    callJsResult(callbackId, "null");
                    return;
                }
                webView.evaluateJavascript(jsCode,
                        value -> callJsResult(callbackId, value == null ? "null" : value));
            });
        }

        @JavascriptInterface
        public void evaluateJs(String jsCode, String callbackId) {
            evaluateJsForProfile(jsCode, callbackId, activeProfile);
        }
    }
}
