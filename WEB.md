# REELORA web server

Node.js 22 or newer. Copy .env.example to .env, fill in your TMDB key and manifest URLs, then run node --env-file=.env server/index.mjs. Open http://127.0.0.1:4173.

Add-ons are configured in server/config.mjs. Append _ENABLED=false to an add-on environment variable name to disable that source. Only use streams you have permission to play. The optional Asian catalog has its own Home row. MediaFusion requires a configured private URL.

Open Home and check the platform shelves, search for a title, then open its details and play an authorized HTTPS source. To check graceful fallback, disable a configured provider and restart. The OS/browser determines which codecs, subtitles and audio tracks are available. The existing browser video element cannot play raw torrent or magnet results or streams requiring private headers. Some HLS streams require a browser with native HLS.

This server is intended for local development. Put authentication, rate limits and HTTPS in front of it before public deployment. Private manifest URLs and keys belong in the server environment. Stream URLs returned for direct browser playback are visible to the browser.
