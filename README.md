# Reelora

Reelora is an Android media player for movies and series. Browse a catalog, tap a title to play it, and pick up where you left off. Reelora selects a stream on your phone and retries automatically if playback fails.

**[Download Reelora for Android](https://github.com/Asadali03/Reelora/releases/latest/download/Reelora.apk)** · [All releases](https://github.com/Asadali03/Reelora/releases) · [Source ZIP](https://github.com/Asadali03/Reelora/releases/latest/download/Reelora-source.zip)

**Android 10 or newer** · Version 1.4 · Public beta

<img src="Reelora-preview.png" width="285" alt="Reelora home screen with a featured movie, Play and My list controls, and a row of popular movies">

## Install

1. Download **Reelora.apk** on your Android phone.
2. Open the file from Downloads. If Android asks, allow your browser or file manager to install this app.
3. Tap **Install**, then **Open**. The home screen loads movie and series catalogs automatically.

## What you can do

| Feature | How it works |
| --- | --- |
| Browse and search | Explore popular movies and series from Cinemeta. Search loaded titles and browse supported add-on catalogs. |
| See details | Tap the **i** on a poster for the description, rating, year, genre and available episodes. |
| Play with one tap | Tap a poster. Reelora compares available HTTPS streams, gives preference to phone-friendly HD video and tries another option if playback fails. |
| Watch a series | Start with the first available episode or choose a season and episode. After finishing an episode, reopen the show to continue with the next one. |
| Change audio | Tap the video, then **Audio** on the right. Choose from the audio tracks your device can play. |
| Change quality | Choose **Auto** for adaptive playback or select an available resolution in **Quality**. A single-resolution file offers only its original quality. |
| Control playback | Pause, seek or resume in the Media3 player. It supports compatible MP4, WebM, MKV, HLS and DASH sources. |
| Save favorites | Use **My list** and find saved titles in **Library**. The app keeps your list and watch progress on this device. |
| Download a video | Use the download button for supported direct files. Check status in **Downloads** and open saved files in a video player. |
| Save an entire series | For a personal catalog with direct episode links, select **Download all episodes**. Files go to `Download/Reelora/<series name>/`. |

## Sources

Open **Sources** at the top right to check or refresh providers. The public build includes 111477, PlavioHD, webstreamr-masoko, HdHub and yastream. For CNCVerse, select **Set up** and enter your own profile manifest. You can disconnect it on the same device.

Reelora gets posters and metadata from Cinemeta. Videos come from connected services or your own catalog. Availability, languages and quality vary by source, region and device. Use sources you have permission to access.

### Connect your own videos

1. Put each series in its own folder under a media directory. Use numbered filenames to set episode order.
2. Run `node catalog.mjs <media-directory>` to create `catalog.json`. See the [example catalog](catalog.example.json).
3. Serve the catalog and its files over HTTPS. In **Sources → Personal catalog**, enter the catalog URL and tap **Load catalog**.

## Build from source

Use PowerShell, JDK 21, Android SDK Platform 34, Build Tools 34.0.0 and D8 from Build Tools 36.0.0. Set `ANDROID_HOME` to the SDK directory and run `./build.ps1` from the project root. The build downloads dependencies, creates a local debug key and writes `Reelora.apk`.

The public beta is debug-signed. Android requires the same signing key to update an existing installation. Playback on a physical Android device has yet to be verified.
