package app.reelora.mobile;

import android.app.*;
import android.database.Cursor;
import android.net.Uri;
import android.os.*;
import android.webkit.*;
import android.content.Intent;
import android.widget.*;
import android.view.*;
import java.util.HashMap;
import java.io.*;
import java.net.*;
import java.util.concurrent.Executors;
import org.json.*;

public class Main extends Activity {
    private WebView web;
    private DownloadManager manager;
    private final java.util.concurrent.ExecutorService worker = Executors.newFixedThreadPool(8);

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        manager = getSystemService(DownloadManager.class);
        web = new WebView(this);
        web.setBackgroundColor(0xff080809);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "Android");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.back ? back() : false", result -> {
            if (!"true".equals(result)) finish();
        });
    }

    @Override public void onDestroy() {
        if (playback != null) playback.dismiss();
        worker.shutdownNow();
        web.destroy();
        super.onDestroy();
    }

    private Uri https(String url) {
        Uri uri = Uri.parse(url);
        if (!"https".equals(uri.getScheme()) || uri.getHost() == null)
            throw new IllegalArgumentException();
        return uri;
    }

    private String safe(String name) {
        String part = name.replaceAll("[^\\p{L}\\p{N} _-]", "_").trim();
        if (part.isEmpty()) return "Video";
        return part.substring(0, Math.min(55, part.length()));
    }

    private ReeloraPlayer playback;

    @Override protected void onStop() {
        if (playback != null) playback.pause();
        super.onStop();
    }

    private void playbackEvent(int id, String event, int position) {
        if (isDestroyed() || isFinishing()) return;
        String script = "playbackEvent(" + id + ",'" + event + "'," + position + ")";
        web.evaluateJavascript(script, null);
    }

    private void viewer(int id, Uri uri, int resume, HashMap<String,String> headers) {
        if (isFinishing() || isDestroyed()) return;
        if (playback != null) playback.dismiss();
        try {
            ReeloraPlayer dialog = new ReeloraPlayer(this, (event, position) ->
                playbackEvent(id, event, position));
            playback = dialog;
            dialog.setOnDismissListener(d -> {
                if (playback == dialog) playback = null;
            });
            dialog.start(uri, resume, headers);
        } catch (RuntimeException error) {
            if (playback != null && playback.isShowing()) playback.fail();
            else playbackEvent(id, "failed", resume);
        }
    }

    public class Bridge {
        @JavascriptInterface public void play(int id, String url, int resume, String rawHeaders) {
            try {
                Uri uri = https(url);
                JSONObject data = new JSONObject(rawHeaders);
                HashMap<String,String> headers = new HashMap<>();
                for (String name : new String[]{"referer","origin","user-agent"}) {
                    String value = data.optString(name);
                    if (!value.isEmpty() && !value.contains("\n") && !value.contains("\r"))
                        headers.put(name, value);
                }
                runOnUiThread(() -> {
                    viewer(id, uri, resume, headers);
                });
            } catch (Exception error) {
                runOnUiThread(() -> playbackEvent(id,"failed",resume));
            }
        }

        @JavascriptInterface public void catalog(String address) {
            request(address, 0);
        }

        @JavascriptInterface public void request(String address, int requestId) {
            worker.execute(() -> {
                HttpURLConnection connection = null;
                String data = "";
                try {
                    connection = (HttpURLConnection)new URL(https(address).toString()).openConnection();
                    connection.setConnectTimeout(12000);
                    connection.setReadTimeout(35000);
                    connection.setRequestProperty("Accept", "application/json");
                    try (InputStream in = connection.getInputStream()) {
                        ByteArrayOutputStream out = new ByteArrayOutputStream();
                        byte[] buffer = new byte[8192];
                        int count;
                        while ((count = in.read(buffer)) != -1) {
                            if (out.size() + count > 5000000) throw new IOException();
                            out.write(buffer, 0, count);
                        }
                        data = out.toString("UTF-8");
                    }
                } catch (Exception ignored) {
                    // Empty response triggers the catalog error in the UI.
                } finally {
                    if (connection != null) connection.disconnect();
                }
                String callback = requestId == 0 ? "receive(" : "resolveAddon(" + requestId + ",";
                String script = callback + JSONObject.quote(data) + ")";
                runOnUiThread(() -> {
                    if (!isDestroyed()) web.evaluateJavascript(script, null);
                });
            });
        }

        @JavascriptInterface public String save(String url, String folder, String title) {
            try {
                Uri uri = https(url);
                String path = uri.getPath().toLowerCase(java.util.Locale.ROOT);
                String ext = path.endsWith(".mkv") ? ".mkv" : path.endsWith(".webm") ? ".webm" : ".mp4";
                File root = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                File directory = new File(root, "Reelora/" + safe(folder));
                directory.mkdirs();
                DownloadManager.Request request = new DownloadManager.Request(uri)
                    .setTitle(title)
                    .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS,
                        "Reelora/" + safe(folder) + "/" + safe(title) + ext);
                return Long.toString(manager.enqueue(request));
            } catch (Exception error) { return ""; }
        }

        @JavascriptInterface public String status(long id) {
            try (Cursor row = manager.query(new DownloadManager.Query().setFilterById(id))) {
                if (!row.moveToFirst()) return "Missing";
                int state = row.getInt(row.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                if (state == DownloadManager.STATUS_SUCCESSFUL) return "Saved";
                if (state == DownloadManager.STATUS_FAILED) return "Failed";
                if (state == DownloadManager.STATUS_PAUSED) return "Waiting";
                long total = row.getLong(row.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
                long done = row.getLong(row.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                return total > 0 ? (100 * done / total) + "%" : "Queued";
            } catch (Exception error) { return "Unavailable"; }
        }

        @JavascriptInterface public void open(long id) {
            runOnUiThread(() -> {
                try {
                    Uri file = manager.getUriForDownloadedFile(id);
                    if (file == null) throw new IOException();
                    startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(file,"video/*")
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
                } catch (Exception error) {
                    Toast.makeText(Main.this, "Check the file and video player", Toast.LENGTH_LONG).show();
                }
            });
        }
    }
}
