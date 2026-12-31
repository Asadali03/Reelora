package app.reelora.mobile;

import android.app.*;
import android.app.job.*;
import android.content.*;
import android.content.pm.PackageManager;
import java.io.*;
import java.net.*;
import org.json.JSONObject;

public final class UpdateJob extends JobService {
    static final String API = "https://raw.githubusercontent.com/Asadali03/Reelora/main/updates.json";
    static final int ID = 17001;
    static long installed(Context context) {
        try {
            return context.getPackageManager().getPackageInfo(context.getPackageName(),0).getLongVersionCode();
        } catch (PackageManager.NameNotFoundException e) { return -1; }
    }
    static void schedule(Context context, boolean enabled) {
        JobScheduler jobs = context.getSystemService(JobScheduler.class);
        if (!enabled) {
            jobs.cancel(ID);
            context.getSystemService(NotificationManager.class).cancel(ID);
        } else if (jobs.getPendingJob(ID)==null) {
            jobs.schedule(new JobInfo.Builder(ID,new ComponentName(context,UpdateJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true)
                .setPeriodic(60*60*1000L).build());
        }
    }
    @Override public boolean onStartJob(JobParameters params) {
        new Thread(() -> {
            HttpURLConnection connection = null;
            try {
                connection = (HttpURLConnection)new URL(API).openConnection();
                connection.setUseCaches(false);
                connection.setInstanceFollowRedirects(false);
                connection.setConnectTimeout(10000);
                connection.setReadTimeout(12000);
                if (connection.getResponseCode()!=200) return;
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                try (InputStream input=connection.getInputStream()) {
                    byte[] buffer = new byte[4096];
                    int size;
                    while ((size=input.read(buffer))!=-1) {
                        if (out.size()+size>65536) return;
                        out.write(buffer,0,size);
                    }
                }
                JSONObject release = new JSONObject(out.toString("UTF-8"));
                SharedPreferences prefs = getSharedPreferences("updates",MODE_PRIVATE);
                long build = release.getLong("build"), local = installed(this);
                NotificationManager manager = getSystemService(NotificationManager.class);
                if (local<0 || build<=local || !"published".equals(release.optString("status")) ||
                    !release.optBoolean("push") || !prefs.getBoolean("alerts",false)) {
                    manager.cancel(ID);
                    return;
                }
                if (prefs.getLong("sent",0)>=build || !manager.areNotificationsEnabled()) return;
                manager.createNotificationChannel(new NotificationChannel("updates","App updates",NotificationManager.IMPORTANCE_DEFAULT));
                PendingIntent open = PendingIntent.getActivity(this,ID,new Intent(this,Main.class)
                    .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_IMMUTABLE);
                manager.notify(ID,new Notification.Builder(this,"updates")
                    .setSmallIcon(android.R.drawable.stat_sys_download_done)
                    .setContentTitle("Reelora "+release.getString("version")+" available")
                    .setContentText("Open Reelora to review the update.")
                    .setContentIntent(open).setAutoCancel(true).build());
                prefs.edit().putLong("sent",build).apply();
            } catch (Exception ignored) {
                // Retry on the next scheduled check.
            } finally {
                if (connection!=null) connection.disconnect();
                jobFinished(params,false);
            }
        },"release-check").start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters params) { return true; }
}
