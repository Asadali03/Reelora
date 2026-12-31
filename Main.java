package app.reelora.mobile;

import android.app.*;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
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
        web.setBackgroundColor(0xff080811);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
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
    private static final String CHANNEL = "reelora";
    private String[] pendingNotice;

    private void showNotification(String title, String message) {
        NotificationManager notifications = getSystemService(NotificationManager.class);
        if (Build.VERSION.SDK_INT >= 26)
            notifications.createNotificationChannel(new NotificationChannel(CHANNEL, "Reelora alerts", NotificationManager.IMPORTANCE_DEFAULT));
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
            ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
        builder.setSmallIcon(android.R.drawable.ic_media_play)
            .setContentTitle(title).setContentText(message).setAutoCancel(true);
        notifications.notify((int) (System.currentTimeMillis() % Integer.MAX_VALUE), builder.build());
    }

    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (code == 17) updateAlerts(results.length>0 && results[0]==PackageManager.PERMISSION_GRANTED);
        if (code == 7 && pendingNotice != null) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED)
                showNotification(pendingNotice[0], pendingNotice[1]);
            pendingNotice = null;
        }
    }

    @Override protected void onStop() {
        if (playback != null) playback.pause();
        web.evaluateJavascript("document.querySelector('video')?.pause()", null);
        super.onStop();
    }

    private void playbackEvent(int id, String event, int position) {
        if (isDestroyed() || isFinishing()) return;
        String script = "playbackEvent(" + id + ",'" + event + "'," + position + ")";
        web.evaluateJavascript(script, null);
    }

    private Integer previousPlayerOrientation;
    private int currentPlayerAttempt;

    private void releasePlayerOrientation() {
        if (previousPlayerOrientation == null) return;
        int previous = previousPlayerOrientation;
        previousPlayerOrientation = null;
        setRequestedOrientation(previous);
    }

    private void viewer(int id, Uri uri, int resume, HashMap<String,String> headers, JSONObject info) {
        if (updateGate || isFinishing() || isDestroyed()) return;
        if (playback != null) playback.dismiss();
        currentPlayerAttempt = id;
        if (previousPlayerOrientation == null) {
            previousPlayerOrientation = getRequestedOrientation();
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        }
        try {
            ReeloraPlayer dialog = new ReeloraPlayer(this, info, (event, position) -> {
                if (id != currentPlayerAttempt) return;
                if ("closed".equals(event) || "completed".equals(event) && !info.optBoolean("autoNext"))
                    releasePlayerOrientation();
                playbackEvent(id, event, position);
            });
            playback = dialog;
            dialog.setOnDismissListener(d -> {
                if (playback == dialog) {
                    playback = null;
                }
            });
            dialog.start(uri, resume, headers);
        } catch (RuntimeException error) {
            if (playback != null && playback.isShowing()) playback.fail();
            else playbackEvent(id, "failed", resume);
        }
    }

    private boolean updateGate;

    @Override protected void onResume() {
        super.onResume();
        web.evaluateJavascript("window.reelUpdates?.resume()",null);
    }

    @Override protected void onStart() {
        super.onStart();
        web.evaluateJavascript("window.reelUpdates?.reopen()",null);
    }

    private void updateAlerts(boolean enabled) {
        getSharedPreferences("updates",MODE_PRIVATE).edit().putBoolean("alerts",enabled).apply();
        UpdateJob.schedule(this,enabled);
        web.evaluateJavascript("window.reelUpdates?.alertsChanged()",null);
    }

    public class Bridge {
        @JavascriptInterface public void finishPlayback(int id) {
            runOnUiThread(() -> {
                if (id != currentPlayerAttempt) return;
                currentPlayerAttempt = 0;
                ReeloraPlayer dialog = playback;
                playback = null;
                if (dialog != null) dialog.dismiss();
                releasePlayerOrientation();
            });
        }

        @JavascriptInterface public void section(String section) {
            if (!section.matches("home|root|profiles|discovery|notifications|about|Library|Downloads|Search|Home|party|playback|appearance")) return;
            runOnUiThread(() -> {
                if (updateGate) return;
                String path = section.equals("home") ? "index.html" : "connected.html#" + section;
                web.loadUrl("file:///android_asset/" + path);
            });
        }
        @JavascriptInterface public void landscape(boolean enabled) {
            runOnUiThread(() -> {
                setRequestedOrientation(enabled ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                getWindow().getDecorView().setSystemUiVisibility(enabled ?
                    View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY : View.SYSTEM_UI_FLAG_VISIBLE);
                if (enabled) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
        @JavascriptInterface public void shareTitle(String name) {
            runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND)
                .setType("text/plain").putExtra(Intent.EXTRA_TEXT, name + " · REELORA\nhttps://github.com/Asadali03/Reelora/releases/latest"),"Share")));
        }

        @JavascriptInterface public long installedBuild() { return UpdateJob.installed(Main.this); }
        @JavascriptInterface public boolean releaseAlerts() {
            return getSharedPreferences("updates",MODE_PRIVATE).getBoolean("alerts",false)
                && getSystemService(NotificationManager.class).areNotificationsEnabled();
        }
        @JavascriptInterface public void setReleaseAlerts(boolean enabled) {
            runOnUiThread(() -> {
                if (enabled && Build.VERSION.SDK_INT>=33 &&
                    checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},17);
                } else updateAlerts(enabled);
            });
        }
        @JavascriptInterface public void requireUpdate(boolean required) {
            runOnUiThread(() -> {
                updateGate=required;
                if (required && playback!=null) playback.dismiss();
            });
        }
        @JavascriptInterface public void subscribeUpdates() {
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://ntfy.sh/reelora-Asadali03-releases-18c229b4")));
                } catch (RuntimeException e) {
                    Toast.makeText(Main.this,"No browser available",Toast.LENGTH_LONG).show();
                }
            });
        }
        @JavascriptInterface public void openLink(String address) {
            try {
                Uri uri = https(address);
                String host = uri.getHost();
                if (host == null || !(host.equals("github.com") || host.equals("www.youtube.com")
                    || host.equals("youtu.be") || host.equals("trakt.tv") || host.equals("www.trakt.tv")
                    || host.equals("app.trakt.tv") || host.equals("auth.trakt.tv"))) return;
                runOnUiThread(() -> {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (RuntimeException unavailable) {
                        Toast.makeText(Main.this, "No app available to open this link", Toast.LENGTH_SHORT).show();
                    }
                });
            } catch (RuntimeException ignored) { }
        }

        @JavascriptInterface public void notify(String title, String message) {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33
                    && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
                    pendingNotice = new String[]{title, message};
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 7);
                    return;
                }
                showNotification(title, message);
            });
        }

        @JavascriptInterface public void trailer(String videoId) {
            if (!videoId.matches("[a-zA-Z0-9_-]{11}")) return;
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW,
                        Uri.parse("https://www.youtube.com/watch?v=" + videoId)));
                } catch (android.content.ActivityNotFoundException unavailable) {
                    Toast.makeText(Main.this, "No trailer player available", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface public void downloadNotice(String message) {
            runOnUiThread(() -> Toast.makeText(Main.this, message, Toast.LENGTH_SHORT).show());
        }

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
                    viewer(id, uri, resume, headers, data);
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
