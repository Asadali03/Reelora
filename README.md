# Reelora

Reelora is an Android media player for movies and series. Browse a catalog, open a title, and play it in a full-screen landscape player. Reelora picks a stream on your phone and retries automatically if playback fails.

**[Download Reelora for Android](https://github.com/Asadali03/Reelora/releases/latest/download/Reelora.apk)** · [All releases](https://github.com/Asadali03/Reelora/releases) · [Source ZIP](https://github.com/Asadali03/Reelora/releases/latest/download/Reelora-source.zip)

**Android 10 or newer** · Version 2.2 (build 14) · Public beta

<img src="Reelora-preview.png" width="285" alt="Reelora home screen with a featured movie, Play and My list controls, and a row of popular movies">

## Update to 2.2

Already have Reelora 1.4 through 1.9? Download **Reelora.apk** and install it without uninstalling the old version. Version 2.2 uses the same package name and signing key as 1.4 through 1.9, so Android installs it as an update and keeps your profiles, My list, settings, reminders and watch progress on the device. If Android asks, tap **Update** (or **Install**).

You can also open **Settings → About → Check for updates** inside the app to see whether a newer release is available.

## Install

1. Download **Reelora.apk** on your Android phone.
2. Open the file from Downloads. If Android asks, allow your browser or file manager to install this app.
3. Tap **Install**, then **Open**. The home screen loads movie and series catalogs automatically.

## Home and playback

Home and Explore use live movie and series metadata. Play selects a stream from connected add-ons or plays a direct file from your personal catalog. Source availability varies. My List and watch progress are stored on this device.

## Connected features

| Feature | How it works |
| --- | --- |
| Settings hub | Tap the gear for 12 sections: Account, Switch Profile, Watch party, Appearance, Layout, Content & Discovery, Playback, Integrations, Tracking, Notifications, Advanced and About. Search settings from the top of the hub. |
| Profiles | Keep separate **My list** and watch progress for each person on the same device. Switch or create profiles in **Settings → Switch Profile**. |
| Watch party | Create a party to get a 6-character code, or join a friend with theirs. Members who join are listed live, and playback follows the host's current title and episode. |
| Appearance | Pick an accent colour (Reelora Red, Ocean Blue, Violet, Emerald, Amber), a background theme (Dark, OLED Black, Midnight, Charcoal) and a language for navigation and Settings labels (English, हिन्दी, اردو). |
| Layout | Control the featured hero, Home rows, card size, cast portraits, trailer cards, episode images, HD preference, quality, playback attempts, bottom tabs and what a poster tap does. |
| Browse and search | Explore popular movies and series from Cinemeta. Search loaded titles and browse supported add-on catalogs. |
| Title details | Tap a poster for a full-height details page with backdrop, logo, metadata, **Play S1 E1**, cast portraits, trailer cards, season pills, episode cards with images and summaries, and show details. |
| Play with one tap | The hero **Play** button (or posters, if you enable **Play immediately** in Layout) picks a stream automatically, preferring phone-friendly HD and trying other options if playback fails. |
| Watch a series | Episodes load from Cinemeta. After finishing an episode, Reelora can auto-play the next one. |
| Landscape player | Media3 ExoPlayer opens in landscape with a play/pause disc, seek bar, **Audio**, **Subtitles**, **Quality** and **Download** controls. |
| Change audio and quality | Choose from the audio tracks and resolutions the selected stream provides. **Auto** uses adaptive playback when available. |
| Save favorites | Use **My list** and find saved titles in **Library**. |
| Download | Use the download button in the player or on episode cards. Files are saved through Android DownloadManager into `Download/Reelora`. For a personal catalog with direct episode links, **Download all** saves a whole series into its own folder. |
| Tracking | Built-in tracking on this device powers Library and Continue Watching. Optionally connect Trakt (your own API app Client ID) to scrobble playback. **Continue watching** sets the resume threshold. |
| Notifications | Save upcoming episodes with **Remind me** on a series page. Release alerts fire while the app is open; send a test notification from **Settings → Notifications**. |
| Backup and restore | Create or paste a JSON backup in **Settings → Account** to move profiles, settings and watch progress to another device. |
| In-app updates | **Settings → About → Check for updates** looks up the latest GitHub release and opens the APK download when a newer version exists. |

## Sources

Use Profile → App Settings → Content & Discovery to configure your own authorized HTTPS catalog or add-on. The included add-ons can be viewed under My sources. Reelora gets posters and metadata from Cinemeta. Videos come from connected services or your own catalog. Availability, languages and quality vary by source, region and device. Use sources you have permission to access.

Watch party uses public ntfy relays (`ntfy.envs.net`, with fallbacks) and a random party code; anyone with the code can see party activity, so share it only with friends. No account is needed.

### Connect your own videos

1. Put each series in its own folder under a media directory. Use numbered filenames to set episode order.
2. Run `node catalog.mjs <media-directory>` to create `catalog.json`. See the [example catalog](catalog.example.json).
3. Serve the catalog and its files over HTTPS. In **Settings → Content & Discovery → Personal catalog**, enter the catalog URL and tap **Load catalog**.

## Build from source

Use PowerShell, JDK 21, Android SDK Platform 34, Build Tools 34.0.0 and D8 from Build Tools 36.0.0. Set `ANDROID_HOME` to the SDK directory and run `./build.ps1` from the project root. The build downloads dependencies, uses `build/debug.jks` for signing (creating a local key if none exists) and writes `Reelora.apk`.

## Notes and limits

- The public beta is debug-signed. Android only installs an update when the signing key matches the installed version, so keep your `build/debug.jks` safe for future releases. Do not commit the keystore.
- Streams, languages, subtitles and resolutions depend on the provider and the selected file. Subtitles appear only when a stream includes subtitle tracks.
- Playback, notifications and install-over-update flows on a physical Android device have yet to be verified by the maintainer; the web UI was tested in a desktop browser with a mocked Android bridge.

## App updates

Install 2.0 once to enable the automatic banner. Older builds can use the APK link above. Open Settings > Notifications for Android background checks and optional push through the public ntfy channel. Only trust updates verified in Reelora. Notification delivery depends on device and provider settings.

Administrators on Windows can run ./admin/AppUpdates.ps1 -Sdk <Android SDK path> with GitHub CLI signed in as a repository administrator, JDK and Android Build Tools 34.0.0. Publish a stable vX.Y release with Reelora.apk, then save the matching policy in App Updates. Enter 0 for automatic byte size. The dashboard verifies the APK before writing updates.json. Set minimum to 0 for an optional rollout. Mandatory mode gates every older build with the checker. Paused stops the rollout after clients refresh. Active apps refresh every five minutes and on foreground. Save a new build with push enabled to send a public ntfy alert.



## Hosted web app

The website and API are hosted at https://reelora-web.vercel.app. Android 2.0 uses this HTTPS API for catalog, search, metadata, and stream discovery. Private configuration is stored as Vercel environment variables. See WEB.md for local development.


## Hosted web app

The website and API are hosted at https://reelora-web.vercel.app. Android 2.0 uses this HTTPS API for catalog, search, metadata, and stream discovery. Private configuration is stored as Vercel environment variables. See WEB.md for local development.




