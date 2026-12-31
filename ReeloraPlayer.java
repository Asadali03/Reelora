package app.reelora.mobile;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.Dialog;
import android.content.res.ColorStateList;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.view.*;
import android.widget.*;

import androidx.media3.common.C;
import androidx.media3.common.Format;
import androidx.media3.common.MediaItem;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.common.TrackSelectionOverride;
import androidx.media3.common.TrackSelectionParameters;
import androidx.media3.common.Tracks;
import androidx.media3.common.VideoSize;
import androidx.media3.datasource.DefaultHttpDataSource;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory;

import java.util.ArrayList;
import java.util.Locale;
import java.util.Map;

final class ReeloraPlayer extends Dialog implements Player.Listener {
    interface Events {
        void send(String event, int position);
    }

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Events events;
    private final FrameLayout screen;
    private final SurfaceView surface;
    private final ProgressBar spinner;
    private final FrameLayout overlay;
    private final Button language;
    private final Button subtitles;
    private final Button quality;
    private final ImageButton playPause;
    private final SeekBar seek;
    private final TextView clock;
    private final TextView durationClock;
    private final Runnable timeout = this::fail;
    private final Runnable hide = () -> hideControls();
    private ExoPlayer player;
    private AlertDialog picker;
    private String result = "closed";
    private int position;
    private boolean started;
    private boolean locked;
    private final TextView captions;
    private boolean dragging;
    private boolean released;
    private long reportedDuration = -1;

    ReeloraPlayer(Activity activity, org.json.JSONObject info, Events events) {
        super(activity, android.R.style.Theme_Material_NoActionBar_Fullscreen);
        this.events = events;
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        screen = new FrameLayout(getContext());
        screen.setBackgroundColor(0xff000000);
        setContentView(screen);
        surface = new SurfaceView(getContext());
        screen.addView(surface, new FrameLayout.LayoutParams(-1, -1, Gravity.CENTER));
        spinner = new ProgressBar(getContext());
        spinner.setIndeterminateTintList(ColorStateList.valueOf(0xffaa56ff));
        screen.addView(spinner, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));

        captions = new TextView(getContext());
        captions.setGravity(Gravity.CENTER);
        captions.setTextColor(0xffffffff);
        captions.setShadowLayer(5,1,1,0xff000000);
        captions.setTextSize(19);
        FrameLayout.LayoutParams cp = new FrameLayout.LayoutParams(-1,-2,Gravity.BOTTOM);
        cp.bottomMargin=dp(32);
        screen.addView(captions,cp);
        overlay = new FrameLayout(getContext());
        screen.addView(overlay, -1, -1);
        screen.setOnClickListener(v -> {
            if (overlay.isShown()) hideControls();
            else showControls();
        });
        overlay.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,
            new int[]{0xd0080811,0x33080811,0x00080811,0xde080811}));
        TextView title = new TextView(getContext());
        title.setText(info.optString("title"));
        title.setGravity(Gravity.CENTER_VERTICAL | Gravity.START);
        title.setTypeface(null,android.graphics.Typeface.BOLD);
        title.setTextColor(0xffffffff);
        title.setSingleLine();
        title.setEllipsize(android.text.TextUtils.TruncateAt.END);
        FrameLayout.LayoutParams heading = new FrameLayout.LayoutParams(-1,dp(48),Gravity.TOP);
        heading.setMargins(dp(65),0,dp(130),0);
        overlay.addView(title,heading);
        overlay.addView(control("←",v->dismiss()),anchored(Gravity.TOP|Gravity.START));
        overlay.addView(control("⚙",v->openPlayerMenu(info)),anchored(Gravity.TOP|Gravity.END));
        for(int direction:new int[]{-1,1}){
            Button skip=control(direction<0?"↶ 10":"10 ↷",v->{
                if(player.isCurrentMediaItemSeekable()) player.seekTo(Math.max(0,player.getCurrentPosition()+direction*10000L));
                showControls();
            });
            skip.setTextSize(21);
            FrameLayout.LayoutParams sp=anchored(Gravity.CENTER);
            sp.leftMargin=direction*dp(105);
            sp.rightMargin=-sp.leftMargin;
            overlay.addView(skip,sp);
        }
        LinearLayout actions=new LinearLayout(getContext());
        overlay.addView(actions,new FrameLayout.LayoutParams(-1,dp(48),Gravity.BOTTOM));
        Button speed=control("Playback Speed",v->{
            float[] rates={0.5f,0.75f,1f,1.25f,1.5f,2f};
            picker=new AlertDialog.Builder(getContext()).setTitle("Speed")
                .setItems(new String[]{"0.5×","0.75×","1×","1.25×","1.5×","2×"},(d,i)->{
                    player.setPlaybackSpeed(rates[i]);
                    ((Button)v).setText("Speed ("+rates[i]+"×)");
                }).show();
        });
        Button lock=control("Screen Lock",v->{
            locked=!locked;
            for(int i=0;i<overlay.getChildCount();i++){
                View child=overlay.getChildAt(i);
                if(child!=actions) child.setVisibility(locked?View.INVISIBLE:View.VISIBLE);
            }
            for(int i=0;i<actions.getChildCount();i++){
                View child=actions.getChildAt(i);
                if(child!=v) child.setVisibility(locked?View.INVISIBLE:View.VISIBLE);
            }
            ((Button)v).setText(locked?"Unlock":"Screen Lock");
            showControls();
        });
        language=control("Audio & Language",v->choose(C.TRACK_TYPE_AUDIO));
        subtitles=control("Subtitles",v->choose(C.TRACK_TYPE_TEXT));
        quality=control("Video Quality",v->choose(C.TRACK_TYPE_VIDEO));
        for(Button b:new Button[]{subtitles,speed,quality,lock,language})
            actions.addView(b,new LinearLayout.LayoutParams(0,-1,1));
        LinearLayout bar = new LinearLayout(getContext());
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setBackgroundColor(0x00000000);
        bar.setPadding(dp(8),dp(4),dp(12),dp(4));
        playPause = new ImageButton(getContext());
        GradientDrawable disc = new GradientDrawable();
        disc.setShape(GradientDrawable.OVAL);
        disc.setColor(0xbb23153d);
        disc.setStroke(dp(2),0xffbb69ff);
        playPause.setBackground(disc);
        playPause.setImageTintList(ColorStateList.valueOf(0xffffffff));
        playPause.setScaleType(ImageView.ScaleType.FIT_CENTER);
        playPause.setPadding(dp(13),dp(13),dp(13),dp(13));
        updatePlayIcon(false);
        playPause.setOnClickListener(v -> {
            if (player.getPlayWhenReady()) player.pause();
            else player.play();
            showControls();
        });
        overlay.addView(playPause, new FrameLayout.LayoutParams(dp(68),dp(68),Gravity.CENTER));
        seek = new SeekBar(getContext());
        seek.setMax(10000);
        seek.setProgressTintList(ColorStateList.valueOf(0xffaa56ff));
        seek.setThumbTintList(ColorStateList.valueOf(0xffaa56ff));
        seek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            public void onStartTrackingTouch(SeekBar view) {
                dragging = true;
                handler.removeCallbacks(hide);
            }
            public void onProgressChanged(SeekBar view, int value, boolean user) {
                if (user) clock.setText(time(player.getDuration() * value / 10000));
            }
            public void onStopTrackingTouch(SeekBar view) {
                if (player.getDuration() > 0)
                    player.seekTo(player.getDuration() * view.getProgress() / 10000);
                dragging = false;
                showControls();
            }
        });
        clock = new TextView(getContext());
        clock.setTextColor(0xffffffff);
        clock.setTextSize(12);
        bar.addView(clock);
        bar.addView(seek, new LinearLayout.LayoutParams(0,dp(48),1));
        durationClock=new TextView(getContext());
        durationClock.setTextColor(0xfff5f2ff);
        durationClock.setTextSize(12);
        bar.addView(durationClock);
        FrameLayout.LayoutParams bp=new FrameLayout.LayoutParams(-1,-2,Gravity.BOTTOM);
        bp.bottomMargin=dp(48);
        overlay.addView(bar,bp);
        screen.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob) -> {
            if (player != null && !released) fit(player.getVideoSize());
        });
    }

    private void openPlayerMenu(org.json.JSONObject info) {
        ArrayList<String> labels=new ArrayList<>();
        labels.add("Download");
        labels.add("Brightness");
        if(info.optBoolean("alternate"))labels.add("Switch stream");
        if(info.optBoolean("next"))labels.add("Next episode");
        handler.removeCallbacks(hide);
        picker=new AlertDialog.Builder(getContext()).setTitle(info.optString("source","").isEmpty()?"Playback settings":"Source · "+info.optString("source"))
            .setItems(labels.toArray(new String[0]),(d,i)->{
                String item=labels.get(i);
                if(item.equals("Download")) events.send("download",position);
                else if(item.equals("Brightness")) brightness();
                else {result=item.equals("Switch stream")?"alternate":"next";dismiss();}
            }).setNegativeButton("Close",null).create();
        picker.setOnDismissListener(d->{if(!released)showControls();});
        picker.show();
        picker.getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(0xff18152b));
    }

    private void brightness() {
        SeekBar slider=new SeekBar(getContext());
        slider.setMax(100);
        float value=getWindow().getAttributes().screenBrightness;
        slider.setProgress(value<0?50:Math.round(value*100));
        slider.setProgressTintList(ColorStateList.valueOf(0xff8947f5));
        slider.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){
            public void onStartTrackingTouch(SeekBar v){}
            public void onStopTrackingTouch(SeekBar v){}
            public void onProgressChanged(SeekBar v,int n,boolean user){
                WindowManager.LayoutParams params=getWindow().getAttributes();
                params.screenBrightness=Math.max(.03f,n/100f);
                getWindow().setAttributes(params);
            }
        });
        picker=new AlertDialog.Builder(getContext()).setTitle("Brightness").setView(slider)
            .setPositiveButton("Done",null).create();
        picker.setOnDismissListener(d->{if(!released)showControls();});
        picker.show();
    }

    private int dp(int value) {
        return Math.round(value * getContext().getResources().getDisplayMetrics().density);
    }

    private FrameLayout.LayoutParams anchored(int gravity) {
        FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(-2,-2,gravity);
        params.setMargins(dp(12),dp(10),dp(12),dp(10));
        return params;
    }

    private Button control(String label, View.OnClickListener action) {
        Button button = new Button(getContext());
        button.setAllCaps(false);
        button.setTextColor(0xffffffff);
        button.setTextSize(12);
        button.setText(label);
        button.setPadding(dp(6),0,dp(6),0);
        button.setMaxLines(2);
        button.setEllipsize(android.text.TextUtils.TruncateAt.END);
        GradientDrawable background = new GradientDrawable();
        background.setCornerRadius(dp(12));
        background.setColor(0x44000000);
        button.setMinWidth(0);
        button.setBackground(background);
        button.setOnClickListener(action);
        return button;
    }

    void start(Uri uri, int resume, Map<String,String> headers) {
        position = resume;
        show();
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        DefaultHttpDataSource.Factory http = new DefaultHttpDataSource.Factory()
            .setConnectTimeoutMs(4500)
            .setReadTimeoutMs(8000)
            .setDefaultRequestProperties(headers);
        player = new ExoPlayer.Builder(getContext())
            .setMediaSourceFactory(new DefaultMediaSourceFactory(http)).build();
        String preferred=getContext().getSharedPreferences("audio",0).getString("language",Locale.getDefault().getLanguage());
        player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
            .setPreferredAudioLanguages(preferred,"en").build());
        player.setVideoSurfaceView(surface);
        player.addListener(this);
        player.setMediaItem(MediaItem.fromUri(uri), resume > 0 ? resume : C.TIME_UNSET);
        player.prepare();
        player.play();
        handler.postDelayed(timeout,9000);
        handler.post(tick);
    }

    @Override public void onCues(androidx.media3.common.text.CueGroup group) {
        StringBuilder lines=new StringBuilder();
        for(androidx.media3.common.text.Cue cue:group.cues)
            if(cue.text!=null) lines.append(cue.text).append("\n");
        captions.setText(lines.toString().trim());
    }

    private void fit(VideoSize size) {
        int w = screen.getWidth(), h = screen.getHeight();
        if (w <= 0 || h <= 0 || size.width <= 0 || size.height <= 0) return;
        float ratio = size.width * size.pixelWidthHeightRatio / size.height;
        int width = Math.min(w, Math.round(h * ratio));
        int height = Math.min(h, Math.round(w / ratio));
        if (width != surface.getWidth() || height != surface.getHeight())
            surface.setLayoutParams(new FrameLayout.LayoutParams(width,height,Gravity.CENTER));
    }

    @Override public void onVideoSizeChanged(VideoSize size) { fit(size); }

    private void showControls() {
        overlay.setVisibility(View.VISIBLE);
        handler.removeCallbacks(hide);
        if (player.isPlaying()) handler.postDelayed(hide,4500);
    }

    private void hideControls() {
        if (!dragging && player.isPlaying()) overlay.setVisibility(View.GONE);
    }

    private static String time(long ms) {
        long seconds = ms / 1000;
        if (seconds >= 3600)
            return String.format(Locale.ROOT,"%d:%02d:%02d",seconds/3600,seconds/60%60,seconds%60);
        return String.format(Locale.ROOT,"%d:%02d",seconds/60,seconds%60);
    }

    private final Runnable tick = new Runnable() {
        public void run() {
            if (released) return;
            long duration = player.getDuration();
            long now = player.getCurrentPosition();
            if (started && player.isPlaying()) {
                position = (int)now;
                events.send("progress",position);
            }
            if (duration > 0 && duration < 86400000L && duration != reportedDuration) {
                reportedDuration = duration;
                events.send("duration",(int)(duration / 1000));
            }
            if (!dragging) {
                seek.setEnabled(duration > 0 && player.isCurrentMediaItemSeekable());
                if (duration > 0) seek.setProgress((int)(now * 10000 / duration));
                clock.setText(time(now));
                durationClock.setText(duration>0?time(duration):"–:–");
            }
            updateLabels();
            handler.postDelayed(this,1000);
        }
    };

    private static String audioName(Format format) {
        String code = format.language;
        if (code != null && !code.isEmpty() && !code.equals("und")) {
            String name = Locale.forLanguageTag(code).getDisplayName(Locale.ENGLISH);
            if (!name.isEmpty()) return name;
        }
        return format.label == null ? "Unknown" : format.label;
    }

    private static String resolution(Format format) {
        if (format.height > 0) return format.height+"p";
        if (format.bitrate > 0) return format.bitrate/1000+" kbps";
        return "Original";
    }

    private void updateLabels() {
        Format audio = player.getAudioFormat();
        Format video = player.getVideoFormat();
        language.setEnabled(audio != null);
        quality.setEnabled(video != null);
        language.setText("Audio & Language");
        Format text = null;
        boolean hasText = false;
        for (Tracks.Group group : player.getCurrentTracks().getGroups()) {
            if (group.getType() != C.TRACK_TYPE_TEXT) continue;
            for (int index = 0; index < group.length; index++) {
                if (!group.isTrackSupported(index)) continue;
                hasText = true;
                if (group.isTrackSelected(index)) text = group.getTrackFormat(index);
            }
        }
        subtitles.setEnabled(hasText);
        subtitles.setText(text == null ? "Subtitles\nOff" : "Subtitles\n"+audioName(text));
        boolean automatic = true;
        for (TrackSelectionOverride override : player.getTrackSelectionParameters().overrides.values()) {
            if (override.getType() == C.TRACK_TYPE_VIDEO) automatic = false;
        }
        quality.setText(video == null ? "Video Quality" :
            "Video Quality\n"+(automatic ? "Auto · " : "")+resolution(video));
    }

    private void choose(int type) {
        boolean video = type == C.TRACK_TYPE_VIDEO;
        boolean text = type == C.TRACK_TYPE_TEXT;
        ArrayList<String> labels = new ArrayList<>();
        ArrayList<TrackSelectionOverride> options = new ArrayList<>();
        int selected = -1;
        if (video || text) {
            labels.add(video ? "Auto" : "Off");
            options.add(null);
            selected = 0;
        }
        for (Tracks.Group group : player.getCurrentTracks().getGroups()) {
            if (group.getType() != type) continue;
            for (int index=0; index<group.length; index++) {
                if (!group.isTrackSupported(index)) continue;
                Format format = group.getTrackFormat(index);
                String label = video ? resolution(format) : audioName(format);
                if ("Unknown".equals(label)) label="Track "+(options.size()+1);
                if (!video && format.label != null && !format.label.equalsIgnoreCase(label))
                    label += " · "+format.label;
                if (!video && !text && format.channelCount > 0) label += " · "+format.channelCount+" ch";
                if (video && format.bitrate > 0 && format.height > 0)
                    label += String.format(Locale.ROOT," · %.1f Mbps",format.bitrate / 1000000f);
                TrackSelectionOverride option = new TrackSelectionOverride(group.getMediaTrackGroup(),index);
                if (video ? player.getTrackSelectionParameters().overrides.containsValue(option)
                          : group.isTrackSelected(index)) selected = options.size();
                options.add(option);
                labels.add(label);
            }
        }
        if (labels.isEmpty()) return;
        if(type==C.TRACK_TYPE_AUDIO && labels.size()==1)
            Toast.makeText(getContext(),"Only one playable audio track in this stream",Toast.LENGTH_LONG).show();
        handler.removeCallbacks(hide);
        String heading = video ? "Video quality" : text ? "Subtitles" : "Audio & Language";
        picker = new AlertDialog.Builder(getContext())
            .setTitle(heading)
            .setSingleChoiceItems(labels.toArray(new String[0]),selected,(dialog,which) -> {
                TrackSelectionOverride choice = options.get(which);
                TrackSelectionParameters.Builder settings = player.getTrackSelectionParameters().buildUpon();
                settings.clearOverridesOfType(type);
                if (text) settings.setTrackTypeDisabled(type, choice == null);
                if (choice != null) settings.setOverrideForType(choice);
                if(type==C.TRACK_TYPE_AUDIO && choice!=null){
                    String code=choice.mediaTrackGroup.getFormat(choice.trackIndices.get(0)).language;
                    if(code!=null && !code.isEmpty() && !"und".equals(code)){
                        settings.setPreferredAudioLanguage(code);
                        getContext().getSharedPreferences("audio",0).edit().putString("language",code).apply();
                    }
                }
                player.setTrackSelectionParameters(settings.build());
                dialog.dismiss();
            }).setNegativeButton("Cancel",null).create();
        picker.setOnDismissListener(d -> { if (!released) showControls(); });
        picker.show();
        picker.getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(0xff18152b));
    }

    @Override public void onRenderedFirstFrame() {
        if (started) return;
        started = true;
        handler.removeCallbacks(timeout);
        events.send("playing",position);
        showControls();
    }

    @Override public void onPlaybackStateChanged(int state) {
        playPause.setVisibility(locked || state == Player.STATE_BUFFERING ? View.INVISIBLE : View.VISIBLE);
        spinner.setVisibility(state == Player.STATE_BUFFERING ? View.VISIBLE : View.GONE);
        if (state == Player.STATE_ENDED) {
            result = started ? "completed" : "failed";
            dismiss();
        }
    }

    @Override public void onIsPlayingChanged(boolean playing) { showControls(); }
    @Override public void onPlayWhenReadyChanged(boolean ready, int reason) {
        updatePlayIcon(ready);
    }

    private void updatePlayIcon(boolean ready) {
        playPause.setImageResource(ready ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play);
        playPause.setContentDescription(ready ? "Pause" : "Play");
    }
    @Override public void onPlayerError(PlaybackException error) { fail(); }
    void fail() {
        result = "failed";
        dismiss();
    }
    void pause() {
        if (player != null && !released) player.pause();
    }
    @Override public void dismiss() {
        if (released) return;
        released = true;
        handler.removeCallbacksAndMessages(null);
        if (picker != null) picker.dismiss();
        if (player != null) {
            if (started) position = (int)player.getCurrentPosition();
            player.removeListener(this);
            player.release();
        }
        super.dismiss();
        events.send(result,position);
    }
}
