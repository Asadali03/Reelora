const icons = {
    "arrow-right":
      '\n<svg\n  class="lucide lucide-arrow-right"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M5 12h14" />\n  <path d="m12 5 7 7-7 7" />\n</svg>\n',
    play: '\n<svg\n  class="lucide lucide-play"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />\n</svg>\n',
    bookmark:
      '\n<svg\n  class="lucide lucide-bookmark"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" />\n</svg>\n',
    check:
      '\n<svg\n  class="lucide lucide-check"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M20 6 9 17l-5-5" />\n</svg>\n',
    info: '\n<svg\n  class="lucide lucide-info"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="12" r="10" />\n  <path d="M12 16v-4" />\n  <path d="M12 8h.01" />\n</svg>\n',
    search:
      '\n<svg\n  class="lucide lucide-search"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m21 21-4.34-4.34" />\n  <circle cx="11" cy="11" r="8" />\n</svg>\n',
    x: '\n<svg\n  class="lucide lucide-x"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M18 6 6 18" />\n  <path d="m6 6 12 12" />\n</svg>\n',
    "arrow-left":
      '\n<svg\n  class="lucide lucide-arrow-left"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m12 19-7-7 7-7" />\n  <path d="M19 12H5" />\n</svg>\n',
    bell: '\n<svg\n  class="lucide lucide-bell"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M10.268 21a2 2 0 0 0 3.464 0" />\n  <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />\n</svg>\n',
    download:
      '\n<svg\n  class="lucide lucide-download"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M12 15V3" />\n  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />\n  <path d="m7 10 5 5 5-5" />\n</svg>\n',
    "share-2":
      '\n<svg\n  class="lucide lucide-share-2"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="18" cy="5" r="3" />\n  <circle cx="6" cy="12" r="3" />\n  <circle cx="18" cy="19" r="3" />\n  <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />\n  <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />\n</svg>\n',
    film: '\n<svg\n  class="lucide lucide-film"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <rect width="18" height="18" x="3" y="3" rx="2" />\n  <path d="M7 3v18" />\n  <path d="M3 7.5h4" />\n  <path d="M3 12h18" />\n  <path d="M3 16.5h4" />\n  <path d="M17 3v18" />\n  <path d="M17 7.5h4" />\n  <path d="M17 16.5h4" />\n</svg>\n',
    "arrow-down-up":
      '\n<svg\n  class="lucide lucide-arrow-down-up"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m3 16 4 4 4-4" />\n  <path d="M7 20V4" />\n  <path d="m21 8-4-4-4 4" />\n  <path d="M17 4v16" />\n</svg>\n',
    "trash-2":
      '\n<svg\n  class="lucide lucide-trash-2"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M10 11v6" />\n  <path d="M14 11v6" />\n  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />\n  <path d="M3 6h18" />\n  <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />\n</svg>\n',
    users:
      '\n<svg\n  class="lucide lucide-users"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M14 22v-1a3 3 0 0 0-3-3H5a3 3 0 0 0-3 3v1" />\n  <path d="M22 16v-1a3 3 0 0 0-3-3h-4" />\n  <circle cx="16" cy="5" r="3" />\n  <circle cx="8" cy="11" r="3" />\n</svg>\n',
    "sliders-horizontal":
      '\n<svg\n  class="lucide lucide-sliders-horizontal"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M10 5H3" />\n  <path d="M12 19H3" />\n  <path d="M14 3v4" />\n  <path d="M16 17v4" />\n  <path d="M21 12h-9" />\n  <path d="M21 19h-5" />\n  <path d="M21 5h-7" />\n  <path d="M8 10v4" />\n  <path d="M8 12H3" />\n</svg>\n',
    history:
      '\n<svg\n  class="lucide lucide-history"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />\n  <path d="M3 3v5h5" />\n  <path d="M12 7v5l4 2" />\n</svg>\n',
    shield:
      '\n<svg\n  class="lucide lucide-shield"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />\n</svg>\n',
    "circle-help":
      '\n<svg\n  class="lucide lucide-circle-help"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="12" r="10" />\n  <path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" />\n  <path d="M12 17h.01" />\n</svg>\n',
    user: '\n<svg\n  class="lucide lucide-user"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />\n  <circle cx="12" cy="7" r="4" />\n</svg>\n',
    pencil:
      '\n<svg\n  class="lucide lucide-pencil"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />\n  <path d="m15 5 4 4" />\n</svg>\n',
    plus: '\n<svg\n  class="lucide lucide-plus"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M5 12h14" />\n  <path d="M12 5v14" />\n</svg>\n',
    house:
      '\n<svg\n  class="lucide lucide-house"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />\n  <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />\n</svg>\n',
    library:
      '\n<svg\n  class="lucide lucide-library"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m16 6 4 14" />\n  <path d="M12 6v14" />\n  <path d="M8 8v12" />\n  <path d="M4 4v16" />\n</svg>\n',
    "rotate-ccw":
      '\n<svg\n  class="lucide lucide-rotate-ccw"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />\n  <path d="M3 3v5h5" />\n</svg>\n',
    pause:
      '\n<svg\n  class="lucide lucide-pause"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <rect x="14" y="3" width="5" height="18" rx="1" />\n  <rect x="5" y="3" width="5" height="18" rx="1" />\n</svg>\n',
    "rotate-cw":
      '\n<svg\n  class="lucide lucide-rotate-cw"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />\n  <path d="M21 3v5h-5" />\n</svg>\n',
    settings:
      '\n<svg\n  class="lucide lucide-settings"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />\n  <circle cx="12" cy="12" r="3" />\n</svg>\n',
    maximize:
      '\n<svg\n  class="lucide lucide-maximize"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M8 3H5a2 2 0 0 0-2 2v3" />\n  <path d="M21 8V5a2 2 0 0 0-2-2h-3" />\n  <path d="M3 16v3a2 2 0 0 0 2 2h3" />\n  <path d="M16 21h3a2 2 0 0 0 2-2v-3" />\n</svg>\n',
    "skip-forward":
      '\n<svg\n  class="lucide lucide-skip-forward"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M21 4v16" />\n  <path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" />\n</svg>\n',
    captions:
      '\n<svg\n  class="lucide lucide-captions"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <rect width="18" height="14" x="3" y="5" rx="2" ry="2" />\n  <path d="M7 15h4m4 0h2M7 11h2m4 0h4" />\n</svg>\n',
    gauge:
      '\n<svg\n  class="lucide lucide-gauge"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m12 14 4-4" />\n  <path d="M3.34 19a10 10 0 1 1 17.32 0" />\n</svg>\n',
    monitor:
      '\n<svg\n  class="lucide lucide-monitor"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <rect width="20" height="14" x="2" y="3" rx="2" />\n  <line x1="8" x2="16" y1="21" y2="21" />\n  <line x1="12" x2="12" y1="17" y2="21" />\n</svg>\n',
    lock: '\n<svg\n  class="lucide lucide-lock"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />\n  <path d="M7 11V7a5 5 0 0 1 10 0v4" />\n</svg>\n',
    headphones:
      '\n<svg\n  class="lucide lucide-headphones"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />\n</svg>\n',
    cast: '\n<svg\n  class="lucide lucide-cast"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" />\n  <path d="M2 12a9 9 0 0 1 8 8" />\n  <path d="M2 16a5 5 0 0 1 4 4" />\n  <line x1="2" x2="2.01" y1="20" y2="20" />\n</svg>\n',
    unlock:
      '\n<svg\n  class="lucide lucide-unlock"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />\n  <path d="M7 11V7a5 5 0 0 1 9.9-1" />\n</svg>\n',
    "circle-check":
      '\n<svg\n  class="lucide lucide-circle-check"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="12" r="10" />\n  <path d="m16 9-5.5 5.5L8 12" />\n</svg>\n',
    circle:
      '\n<svg\n  class="lucide lucide-circle"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="12" r="10" />\n</svg>\n',
  },
  board = "artwork.png",
  media = filmSources;
const $ = (id) => document.getElementById(id),
  esc = (x) =>
    String(x ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const icon = (n) => icons[n] || "",
  btn = (label, action, cl = "", ic = "") =>
    `<button class="${cl}" onclick="${action}" aria-label="${esc(label || ic)}">${icon(ic)}${label}</button>`;
const logo =
  '<span class="brand"><svg viewBox="0 0 48 46"><defs><linearGradient id="r"><stop stop-color="#c04fff"/><stop offset="1" stop-color="#7726ff"/></linearGradient></defs><path fill="url(#r)" fill-rule="evenodd" d="M1 44V2Q1 1 3 1H28C47 1 51 22 35 28L48 44H30L16 29ZM14 8V26L31 17Z"/></svg>REELORA</span>';
const names = [
  "The Silent Sky",
  "After the Rain",
  "The Quiet Orbit",
  "Mirror Lake",
  "The Mapmakers",
  "Ocean Within",
  "Song of the River",
  "Harbor of Light",
  "Ember Falls",
  "Cipher",
  "Silent Sky",
  "The Star Garden",
  "Deep Horizon",
  "Aurora Falls",
  "The Echo Unit",
  "Last Signal",
  "Lumi of the Forest",
  "Sky Tales",
];
const rects = names.map((_, i) => [
  (i % 3) * 512 + 3,
  (Math.floor(i / 3) * 1024) / 6 + 4,
  506,
  162,
]);
function art(i) {
  let [x, y, w, h] = rects[i];
  return `<span class="pic"><img alt="" src="" data-art="${i}"></span>`;
}
function fit() {
  document.querySelectorAll("[data-art]").forEach((im) => {
    let [x, y, w, h] = rects[im.dataset.art],
      p = im.parentElement,
      s = Math.max(p.clientWidth / w, p.clientHeight / h);
    if (!im.getAttribute("src")) im.src = board;
    im.style.cssText =
      "width:" +
      1536 * s +
      "px;left:" +
      ((p.clientWidth - w * s) *
        [
          0.75, 0.36, 0.55, 0.52, 0.51, 0.52, 0.55, 0.28, 0.53, 0.5, 0.32, 0.5,
          0.44, 0.6, 0.7, 0.28, 0.35, 0.52,
        ][im.dataset.art] -
        x * s) +
      "px;top:" +
      ((p.clientHeight - h * s) / 2 - y * s) +
      "px";
  });
}
onresize = fit;

const genres = [
  "Sci-Fi",
  "Drama",
  "Sci-Fi",
  "Mystery",
  "Adventure",
  "Documentary",
  "Documentary",
  "Drama",
  "Action",
  "Mystery",
  "Family",
  "Animation",
  "Documentary",
  "Adventure",
  "Action",
  "Sci-Fi",
  "Family",
  "Comedy",
];
const catalog = names.map((name, i) => ({
  name,
  i,
  genre: genres[i],
  type:
    genres[i] == "Documentary"
      ? "Documentaries"
      : [1, 3, 8, 9, 14, 17].includes(i)
        ? "Series"
        : "Movies",
  year: i === 13 ? 2027 : 2026 - (i % 6),
  rating: (8.9 - (i % 6) * 0.3).toFixed(1),
}));
const summaries = [
  "Beyond the last mountain, an explorer follows a mysterious transmission to a world suspended between two moons.",
  "A photographer walks the rain-soaked streets of a city looking for the stranger in her last photograph.",
  "Three years from Earth, a pilot receives an impossible message from home.",
  "A remote cabin hides the final clue to a decades-old disappearance.",
  "Two siblings find a map that changes every sunrise.",
  "Dive beneath the surface and follow the migration of a blue whale.",
  "A journey through the communities of a hidden rainforest.",
  "A lighthouse keeper returns home for one last summer.",
  "An evacuation crew races a fire across a mountain range.",
  "An encrypted letter leads two sisters into an abandoned observatory.",
  "A young stargazer brings a village together.",
  "An unusual seed blooms beneath the stars.",
  "Explore the silent depths of an ocean trench.",
  "A climber sets out in search of a legendary waterfall.",
  "A rescue crew follows a distress call into the storm.",
  "An astronomer hears a voice in the static.",
  "A tiny forest guardian learns to trust a new friend.",
  "Two unlikely pilots find themselves sharing a cockpit.",
];
let db = JSON.parse(localStorage.reeloraBoard || '{"users":{},"user":"guest"}'),
  save = () => (localStorage.reeloraBoard = JSON.stringify(db));
function profile(name) {
  return {
    name,
    list: [],
    history: {},
    downloads: [],
    recent: [],
    alerts: [],
    speed: 1,
    quality: "Auto",
    audio: "English",
    auto: true,
  };
}
db.users.guest ??= { profiles: [profile("Guest")], index: 0 };
let account,
  p,
  cat = 0,
  slide = 0,
  query = "",
  filters = {},
  lib = 0,
  sort = false,
  season = 1,
  timer,
  toastTimer;
function sync() {
  account = db.users[db.user];
  p = account.profiles[account.index];
  save();
}
sync();
function notice(s) {
  clearTimeout(toastTimer);
  $("flash").className = "notice";
  $("flash").textContent = s;
  toastTimer = setTimeout(() => ($("flash").className = ""), 3000);
  setTimeout(() => {
    if (!$("flash").className) $("flash").textContent = "";
  }, 3050);
}
function popup(title, html) {
  if (window.reelUpdates?.blocked()) return;
  $("modal").innerHTML =
    '<div class="line" style="margin-top:0"><h2>' +
    title +
    "</h2>" +
    btn("", "modal.close()", "", "x") +
    '</div><div class="stack">' +
    html +
    "</div>";
  $("modal").showModal();
  fit();
}
function go(route) {
  if (route.startsWith("title/")) season = 1;
  modal.close();
  if (location.hash != "#" + route) history.pushState(null, "", "#" + route);
  render();
}
function tabs(labels, index, action) {
  return (
    '<div class="tabs">' +
    labels
      .map((s, i) =>
        btn(s, action.replace("@", i), i == index ? "selected" : ""),
      )
      .join("") +
    "</div>"
  );
}
const cats = ["For You", "Movies", "Series", "Documentaries"],
  sections = [
    "Continue Watching",
    "Top 10 This Week",
    "New Releases",
    "Trending Now",
    "Popular Movies",
    "Popular Series",
    "Family Night",
    "Critically Acclaimed",
    "Recommended For You",
    "Because You Watched",
    "Coming Soon",
    "REELORA Originals",
  ];
function watched() {
  return Object.keys(p.history)
    .map(Number)
    .sort((a, b) => p.history[b].date - p.history[a].date);
}
function collection(n) {
  let ids = catalog.filter((t) => !cat || t.type === cats[cat]).map((t) => t.i),
    h = watched();
  let sets = [
    h.filter((i) => p.history[i].time > 0),
    [1, 4, 5, 0, 2, 3, 7, 9, 11, 6],
    ids.filter((i) => catalog[i].year >= 2025),
    [2, 3, 1, 7, 14, 5, 6, 17, 8],
    ids.filter((i) => catalog[i].type == "Movies"),
    ids.filter((i) => catalog[i].type == "Series"),
    [16, 17, 11, 10, 4],
    ids.filter((i) => catalog[i].rating >= 8.3),
    [...ids].sort(
      (a, b) =>
        Number(genres[b] == genres[p.list[0] ?? h[0]]) -
        Number(genres[a] == genres[p.list[0] ?? h[0]]),
    ),
    ids.filter(
      (i) =>
        h.length &&
        i !== h[0] &&
        (genres[i] == genres[h[0]] || catalog[i].type == catalog[h[0]].type),
    ),
    [13],
    [0, 1, 2, 4],
  ];
  return sets[n].filter((i) => ids.includes(i) && (n === 10 || i !== 13));
}
function progress(i) {
  return (
    '<div class="progress"><div style="width:' +
    (100 * (p.history[i]?.time || 0)) / 24 +
    '%"></div></div>'
  );
}
function card(i, k = -1, n = -1) {
  return (
    '<button class="card ' +
    (n === 1 ? "rank" : n === 0 ? "wide" : "") +
    '" onclick="' +
    (n === 0 ? "play(" + i + ")" : "go(\'title/" + i + "\')") +
    '">' +
    art(i) +
    (n === 1 ? "<b>" + (k + 1) + "</b>" : "") +
    (n === 0 ? progress(i) : "") +
    "<strong>" +
    names[i] +
    "</strong><small>" +
    (n === 0
      ? Math.ceil(24 - p.history[i].time) + " sec left"
      : genres[i] + " · " + catalog[i].year) +
    "</small></button>"
  );
}
const grid = (ids) =>
  ids.length
    ? '<div class="grid">' + ids.map((i) => card(i)).join("") + "</div>"
    : '<p class="empty">Nothing here yet. Try another filter or explore the catalog.</p>';
function shelf(n, ids = collection(n), heading = sections[n]) {
  if (!ids.length) return "";
  return (
    '<div class="line"><h2>' +
    heading +
    (n === 9 ? " " + names[watched()[0]] : "") +
    "</h2>" +
    btn(
      "See All",
      "go('all/" + ids.join(",") + "/" + encodeURIComponent(heading) + "')",
      "link",
      "arrow-right",
    ) +
    '</div><div class="scroll">' +
    ids.map((i, k) => card(i, k, n)).join("") +
    "</div>"
  );
}
function toggle(i) {
  let has = p.list.includes(i);
  p.list = has ? p.list.filter((x) => x !== i) : [i, ...p.list];
  save();
  render(false);
  notice(has ? "Removed from My List" : "Added to My List");
}
function hero(i, slides = []) {
  let t = catalog[i];
  return `<section class="hero">${art(i)}<div class="intro"><div class="caps">${i === 13 ? "COMING SOON" : "REELORA ORIGINAL · " + t.genre.toUpperCase()}</div><h1>${t.name}</h1><p>${summaries[i]}</p><div class="row" style="margin-top:16px">${i === 13 ? btn(p.alerts.includes(i) ? "Reminder on" : "Remind me", "remind(" + i + ")", "primary", "bell") : btn(p.history[i]?.time ? "Resume" : "Play", "play(" + i + ")", "primary", "play")}${btn("My List", "toggle(" + i + ")", "secondary", p.list.includes(i) ? "check" : "bookmark")}${btn("", "go('title/" + i + "')", "", "info")}</div></div><div class="dots">${slides.map((v, k) => '<button aria-label="Slide ' + (k + 1) + '" onclick="slide=' + k + ';render(false)"><i class="' + (i === v ? "on" : "") + '"></i></button>').join("")}</div></section>`;
}
function home() {
  let slides = [
    [0, 1, 2, 4],
    [0, 2, 4, 7],
    [1, 3, 8, 9],
    [5, 6, 12],
  ][cat];
  timer = setTimeout(() => {
    if (
      !modal.open &&
      !$("video") &&
      scrollY < 100 &&
      !window.reelUpdates?.blocked()
    ) {
      slide = (slide + 1) % slides.length;
      render(false);
    }
  }, 8000);
  return (
    tabs(cats, cat, "cat=@;slide=0;render()") +
    hero(slides[slide], slides) +
    sections.map((_, n) => shelf(n)).join("")
  );
}
function select(key, options, value, action) {
  return (
    '<select aria-label="' +
    key +
    '" onchange="' +
    action +
    '">' +
    options
      .map(
        (o) =>
          "<option " + (value == o ? "selected" : "") + ">" + o + "</option>",
      )
      .join("") +
    "</select>"
  );
}
function explore() {
  return (
    '<h1>Discover</h1><div class="row panel">' +
    icon("search") +
    '<input id="query" class="grow" placeholder="Search movies, series and more" value="' +
    esc(query) +
    '" oninput="query=this.value;results()" onchange="remember()">' +
    btn("", "query='';filters={};render()", "", "x") +
    '</div><div class="row wrap" style="margin:16px 0">' +
    Object.entries({
      genre: ["Genre", ...new Set(genres)],
      year: ["Year", 2027, 2026, 2025, 2024, 2023, 2022, 2021],
      language: ["Language", "English"],
      type: ["Type", ...cats.slice(1)],
    })
      .map(([k, v]) =>
        select(
          k,
          v,
          filters[k],
          "filters." + k + "=this.selectedIndex?this.value:'';results()",
        ),
      )
      .join("") +
    '</div><div id="results"></div>'
  );
}
function remember() {
  if (query.trim()) {
    p.recent = [query, ...p.recent.filter((q) => q !== query)].slice(0, 5);
    save();
  }
}
function results() {
  let ids = catalog
    .filter(
      (t) =>
        t.name.toLowerCase().includes(query.trim().toLowerCase()) &&
        Object.entries(filters).every(
          ([k, v]) => !v || (k === "language" ? "English" : t[k]) == v,
        ),
    )
    .map((t) => t.i);
  $("results").innerHTML =
    (query
      ? "<h2>Matches</h2>"
      : (p.recent.length
          ? '<p>Recent searches</p><div class="tabs">' +
            p.recent
              .map((q, i) => btn(esc(q), "query=p.recent[" + i + "];render()"))
              .join("") +
            "</div>"
          : "") +
        '<p>Popular searches</p><div class="tabs">' +
        [0, 2, 4, 5]
          .map((i) => btn(names[i], "query=names[" + i + "];render()"))
          .join("") +
        "</div><br><h2>Featured Collection</h2>") + grid(ids);
  fit();
}
function remind(i) {
  p.alerts = p.alerts.length ? [] : [i];
  save();
  render(false);
  notice(p.alerts.length ? "Added to notifications" : "Reminder removed");
}
function detail(i) {
  let t = catalog[i];
  return (
    btn("Back", "history.back()", "", "arrow-left") +
    hero(i) +
    '<div class="line wrap"><strong>⭐ ' +
    t.rating +
    "　 " +
    t.year +
    '　 24s demo　 PG　 720p HD</strong><div class="row">' +
    (i === 13
      ? ""
      : btn(
          p.downloads.includes(i) ? "Saved" : "Download",
          "downloadFilm(" + i + ")",
          "",
          "download",
        )) +
    btn("Share", "share(" + i + ")", "", "share-2") +
    "</div></div><h2>Synopsis</h2><p>" +
    summaries[i] +
    "</p><p>" +
    t.genre +
    " · Director Elena Marquez · Cast Nora Ellis, Mateo Cruz</p>" +
    (t.type === "Series"
      ? '<div class="line"><h2>Episodes</h2>' +
        select(
          "Season",
          ["Season 1", "Season 2"],
          "Season " + season,
          "season=this.selectedIndex+1;render(false)",
        ) +
        "</div>" +
        [1, 2, 3]
          .map(
            (e) =>
              '<button class="row" onclick="play(' +
              i +
              "," +
              ((season - 1) * 3 + e) +
              ')"><span class="thumb">' +
              art(i) +
              "</span>Episode " +
              e +
              " · " +
              ["Arrival", "Traces", "Return"][e - 1] +
              icon("play") +
              "</button>",
          )
          .join("")
      : "") +
    btn("Watch trailer", "play(" + i + ",1,true)", "secondary", "film") +
    shelf(
      8,
      catalog
        .filter((x) => x.i !== i && (x.genre == t.genre || x.type == t.type))
        .map((x) => x.i),
      "More Like This",
    )
  );
}
async function share(i) {
  if (window.Android?.shareTitle) return Android.shareTitle(names[i]);
  let text = names[i] + " · REELORA";
  try {
    if (navigator.share)
      await navigator.share({
        title: names[i],
        text,
        ...(location.protocol.startsWith("http") ? { url: location.href } : {}),
      });
    else {
      await navigator.clipboard.writeText(text);
      notice("Title copied");
    }
  } catch {
    notice("Share cancelled");
  }
}

function vault() {
  return new Promise((ok, fail) => {
    let req = indexedDB.open("ReeloraMedia", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("clips");
    req.onsuccess = () => ok(req.result);
    req.onerror = fail;
  });
}
async function downloadFilm(i, remove = false) {
  let owner = p,
    key = db.user + "-" + account.index + "-" + i;
  if (!remove && p.downloads.includes(i)) return go("library");
  try {
    let storage = await vault(),
      blob;
    if (!remove) {
      notice("Saving offline…");
      let response = await fetch(media[720]);
      if (!response.ok) throw Error();
      let reader = response.body.getReader(),
        bytes = 0,
        chunks = [];
      while (true) {
        let { done, value } = await reader.read();
        if (done) break;
        bytes += value.length;
        chunks.push(value);
        notice("Saving " + Math.round(bytes / 1024) + " KB");
      }
      blob = new Blob(chunks, { type: "video/mp4" });
    }
    let tx = storage.transaction("clips", "readwrite"),
      store = tx.objectStore("clips");
    if (remove) store.delete(key);
    else store.put(blob, key);
    tx.oncomplete = () => {
      owner.downloads = owner.downloads.filter((x) => x !== i);
      if (!remove) owner.downloads.push(i);
      save();
      render(false);
      notice(remove ? "Removed from device" : "Saved offline");
    };
    tx.onabort = () => notice("Storage unavailable");
  } catch {
    notice("Unable to save. Check browser storage.");
  }
}
function library() {
  let ids = [
    p.list,
    p.downloads,
    watched().filter((i) => p.history[i].time),
    watched(),
    p.list.filter((i) => catalog[i].type === "Movies"),
    p.list.filter((i) => catalog[i].type === "Series"),
  ][lib].slice();
  if (sort) ids.sort((a, b) => names[a].localeCompare(names[b]));
  return (
    "<h1>Library</h1><br>" +
    tabs(
      [
        "My List",
        "Downloads",
        "Continue Watching",
        "Recently Watched",
        "Saved Movies",
        "Saved Series",
      ],
      lib,
      "lib=@;render()",
    ) +
    '<div class="line"><h2>' +
    ids.length +
    " titles</h2>" +
    btn(sort ? "A–Z" : "Default", "sort=!sort;render()", "", "arrow-down-up") +
    "</div>" +
    (lib === 1
      ? "<p>Offline storage · " +
        ((ids.length * media[720].length * 0.75) / 1048576).toFixed(1) +
        " MB</p>"
      : "") +
    (ids.length
      ? ids
          .map(
            (i) =>
              '<div class="row panel"><button class="grow" onclick="go(\'title/' +
              i +
              '\')"><span class="thumb">' +
              art(i) +
              '</span><span class="grow">' +
              names[i] +
              "<br><small>" +
              genres[i] +
              "</small>" +
              progress(i) +
              "</span></button>" +
              (i === 13 ? "" : btn("", "play(" + i + ")", "", "play")) +
              (lib === 1
                ? btn("", "downloadFilm(" + i + ",true)", "", "trash-2")
                : lib === 2 || lib === 3
                  ? ""
                  : btn("", "toggle(" + i + ")", "", "x")) +
              "</div>",
          )
          .join("")
      : '<div class="empty"><p>No titles here yet.</p>' +
        btn("Explore", "go('explore')", "primary") +
        "</div>")
  );
}
const avatar = () =>
  '<span class="avatar">' + esc(p.name[0].toUpperCase()) + "</span>";
function profilePage() {
  return (
    '<h1>Profile</h1><div class="row panel">' +
    avatar() +
    '<h2 class="grow">' +
    esc(p.name) +
    "</h2>" +
    btn("Edit", "editName()", "", "pencil") +
    '</div><div class="panel stack">' +
    [
      ["Switch profile", "profiles()", "users"],
      ["Viewing & playback preferences", "prefs()", "sliders-horizontal"],
      ["Notifications", "alerts()", "bell"],
      ["Watch history", "lib=3;go('library')", "history"],
      ["Privacy settings", "privacy()", "shield"],
      ["Help & support", "help()", "circle-help"],
      [db.user === "guest" ? "Login or sign up" : "Logout", "logout()", "user"],
    ]
      .map((a) => btn(a[0], a[1], "", a[2]))
      .join("") +
    "</div>" +
    shelf(0)
  );
}
function editName(add = false) {
  popup(
    add ? "New profile" : "Edit profile",
    '<form class="stack" onsubmit="event.preventDefault();renameProfile(this.nickname.value,' +
      add +
      ')"><input required name="nickname" maxlength="26" placeholder="Name" value="' +
      (add ? "" : esc(p.name)) +
      '"><button class="primary">Save</button></form>',
  );
}
function renameProfile(n, add) {
  if (!n.trim()) return;
  if (add) account.index = account.profiles.push(profile(n.trim())) - 1;
  else p.name = n.trim();
  switchTo(account.index);
}
function switchTo(i) {
  account.index = i;
  sync();
  modal.close();
  query = "";
  lib = 0;
  go("home");
}
function profiles() {
  popup(
    "Who’s watching?",
    account.profiles
      .map((v, i) =>
        btn(
          esc(v.name),
          "switchTo(" + i + ")",
          i === account.index ? "primary" : "secondary",
          "user",
        ),
      )
      .join("") + btn("New profile", "editName(true)", "", "plus"),
  );
}
function prefs() {
  popup(
    "Viewing preferences",
    "App language" +
      select("Language", ["English"], "English", "") +
      "Preferred audio" +
      select("Audio", ["English"], "English", "") +
      "Playback speed" +
      select(
        "Speed",
        [0.5, 0.75, 1, 1.25, 1.5, 2],
        p.speed,
        "p.speed=+this.value;save()",
      ) +
      ["auto", "sub", "private"]
        .map(
          (k, i) =>
            '<label><input type="checkbox" ' +
            (p[k] ? "checked" : "") +
            ' onchange="p.' +
            k +
            '=this.checked;save()"> ' +
            [
              "Autoplay next episode",
              "English subtitles",
              "Pause watch history",
            ][i] +
            "</label>",
        )
        .join(""),
  );
}
function alerts() {
  popup(
    "Notifications",
    btn(
      "App updates & notifications",
      "connected('notifications')",
      "secondary",
      "bell",
    ) +
      (p.alerts.length
        ? btn(
            "Aurora Falls · Coming 2027",
            "go('title/13')",
            "secondary",
            "bell",
          )
        : "<p>No reminders yet. Choose Remind me on an upcoming title.</p>"),
  );
}
function privacy() {
  popup(
    "Privacy",
    "<p>Your demo account, watch history and downloads are stored in this browser.</p>" +
      btn("Clear recent searches", "p.recent=[];save();modal.close()") +
      btn("Clear watch history", "p.history={};save();modal.close();render()"),
  );
}
function help() {
  popup(
    "Help & support",
    "<p>Every demo title plays the same original 24-second film. Use Space to pause and arrow keys to seek. Downloads are stored on this device. Demo accounts work in this browser only. Use a separate demo password and keep your recovery code.</p>" +
      btn("Playback settings", "prefs()", "secondary"),
  );
}
function logout() {
  db.user = "guest";
  sync();
  go("home");
  auth("Login");
}
function auth(mode) {
  popup(
    mode,
    '<p>Local demo account · Use a demo password only.</p><form class="stack" onsubmit="event.preventDefault();login(this,\'' +
      mode +
      '\')"><input name="email" required type="email" placeholder="Email">' +
      (mode === "Reset password"
        ? '<input name="code" placeholder="Recovery code" required>'
        : "") +
      '<input name="pass" type="password" minlength="8" placeholder="Password · 8+ characters" required><small id="error"></small><button class="primary">' +
      mode +
      "</button></form>" +
      btn(
        mode === "Login" ? "Sign up" : "Login",
        mode === "Login" ? "auth('Sign up')" : "auth('Login')",
      ) +
      btn("Forgot password?", "auth('Reset password')"),
  );
}
async function digest(pass, salt) {
  let enc = new TextEncoder(),
    k = await crypto.subtle.importKey(
      "raw",
      enc.encode(pass),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
  return Array.from(
    new Uint8Array(
      await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          salt: enc.encode(salt),
          iterations: 600000,
          hash: "SHA-256",
        },
        k,
        256,
      ),
    ),
  ).join("-");
}
async function login(f, mode) {
  let id = f.email.value.toLowerCase(),
    u = db.users[id],
    code;
  if (mode === "Sign up") {
    if (u) return ($("error").textContent = "Account exists");
    code = randomId();
    u = { profiles: [profile(id.split("@")[0])], index: 0, salt: randomId() };
    u.recovery = await digest(code, u.salt);
  } else if (
    !u ||
    (mode === "Login"
      ? u.hash !== (await digest(f.pass.value, u.salt))
      : u.recovery !== (await digest(f.code.value, u.salt)))
  )
    return ($("error").textContent = "Check your account details.");
  if (mode !== "Login") u.hash = await digest(f.pass.value, u.salt);
  db.users[id] = u;
  db.user = id;
  sync();
  switchTo(account.index);
  if (code)
    popup(
      "Save your recovery code",
      '<p style="overflow-wrap:anywhere">' +
        code +
        "</p>" +
        btn("Continue", "profiles()", "primary"),
    );
  else profiles();
}
function render(top = true) {
  clearTimeout(timer);
  let [page, arg, label] = location.hash.slice(1).split("/");
  if (!page) page = "home";
  let content =
    page === "title" && catalog[+arg]
      ? detail(+arg)
      : page === "explore"
        ? explore()
        : page === "library"
          ? library()
          : page === "profile"
            ? profilePage()
            : page === "all"
              ? btn("Back", "history.back()", "", "arrow-left") +
                "<h1>" +
                esc(decodeURIComponent(label)) +
                "</h1>" +
                grid(
                  arg
                    .split(",")
                    .map(Number)
                    .filter((i) => catalog[i]),
                )
              : home();
  $("app").innerHTML =
    "<header><button onclick=\"go('home')\">" +
    logo +
    '</button><div class="row">' +
    btn("", "go('explore')", "", "search") +
    btn("", "alerts()", "", "bell") +
    '<button aria-label="Profiles" onclick="profiles()">' +
    avatar() +
    "</button></div></header><nav>" +
    ["Home", "Explore", "Library", "Profile"]
      .map((n, k) =>
        btn(
          n,
          "go('" + n.toLowerCase() + "')",
          page === n.toLowerCase() ? "active" : "",
          ["house", "search", "library", "user"][k],
        ),
      )
      .join("") +
    "</nav><main>" +
    content +
    "<footer>REELORA · Beyond Entertainment.　 Demo catalog · Original sample film</footer></main>";
  if (page === "explore") results();
  fit();
  wireScreen(page);
  if (top) scrollTo(0, 0);
}
onhashchange = () => {
  if ($("video")) exitPlayer();
  render();
};

let hideTimer,
  nextTimer,
  current,
  locked = false;
const clock = (t) => "0:" + String(Math.floor(t || 0)).padStart(2, "0");
function wake() {
  clearTimeout(hideTimer);
  if (!$("controls")) return;
  $("controls").classList.remove("hidden");
  hideTimer = setTimeout(() => {
    if ($("video") && !$("video").paused && !modal.open)
      $("controls").classList.add("hidden");
  }, 3400);
}
function exitPlayer() {
  window.Android?.landscape?.(false);
  clearTimeout(nextTimer);
  clearTimeout(hideTimer);
  modal.close();
  let v = $("video");
  if (v) {
    v.onpause = v.onplay = v.ontimeupdate = v.onended = v.onerror = null;
    v.pause();
    if (v.src.startsWith("blob:")) URL.revokeObjectURL(v.src);
    $("player").remove();
  }
  document.body.style.overflow = "";
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  render(false);
}
async function play(i, ep, preview = false) {
  if (window.reelUpdates?.blocked()) return;
  if ($("video")) exitPlayer();
  modal.close();
  clearTimeout(timer);
  locked = false;
  let old = p.history[i],
    episode = ep || old?.episode || 1,
    series = catalog[i].type === "Series" && !preview;
  current = { i, episode, series, preview };
  let start = !preview && old?.episode === episode ? old.time : 0;
  clearTimeout(toastTimer);
  $("flash").className = "";
  $("flash").textContent = "";
  window.Android?.landscape?.(true);
  document.body.style.overflow = "hidden";
  document.body.insertAdjacentHTML(
    "beforeend",
    `<section class="player" id="player"><video id="video" playsinline></video><div class="caption" id="caption"></div><div id="controls" class="controls" onpointermove="wake()">
<div class="line" style="margin:0"><div class="row">${btn("", "exitPlayer()", "", "arrow-left")}<strong>${names[i]}${preview ? " · Trailer" : series ? " · S" + Math.ceil(episode / 3) + " E" + (((episode - 1) % 3) + 1) : ""}</strong></div><div class="row"><span id="cast"></span>${btn("", "playerSettings()", "", "settings")}${document.fullscreenEnabled ? btn("", "fullscreen()", "", "maximize") : ""}</div></div>
<div class="row middle">${btn("10", "seekBy(-10)", "", "rotate-ccw")}<button id="pause" class="play" aria-label="Play or pause" onclick="pauseFilm()">${icon("pause")}</button>${btn("10", "seekBy(10)", "", "rotate-cw")}</div>
<div><div class="line" style="margin:0"><div id="skip"></div>${series && episode < 6 ? btn("Next episode", "nextEpisode()", "", "skip-forward") : ""}</div><div class="row"><span id="elapsed">0:00</span><input id="seek" aria-label="Seek" type="range" class="grow" min="0" max="${preview ? 8 : 24}" step=".01" value="0" oninput="video.currentTime=+this.value"><span>${preview ? "0:08" : "0:24"}</span></div>
<div class="bar">${["Subtitles", "Playback Speed", "Video Quality", "Screen Lock", "Audio & Language"].map((s, k) => btn(s, "choose(" + k + ")", "", ["captions", "gauge", "monitor", "lock", "headphones"][k])).join("")}</div></div></div></section>`,
  );
  let v = $("video");
  v.poster = "";
  $("controls").onclick = (e) => {
    if (e.target === $("controls")) $("controls").classList.add("hidden");
  };
  v.onclick = wake;
  v.onplay = () => {
    $("pause").innerHTML = icon("pause");
    wake();
  };
  v.onpause = () => {
    $("pause").innerHTML = icon("play");
    wake();
  };
  v.onerror = () =>
    popup(
      "Playback unavailable",
      btn("Retry", "play(" + i + "," + episode + ")", "primary") +
        btn("Back", "exitPlayer()"),
    );
  v.ontimeupdate = () => {
    let t = v.currentTime;
    if (preview && t >= 8) return exitPlayer();
    $("elapsed").textContent = clock(t);
    $("seek").value = t;
    $("skip").innerHTML =
      t < 2
        ? btn(
            episode > 1 ? "Skip recap" : "Skip intro",
            "video.currentTime=2",
            "secondary",
          )
        : "";
    $("caption").textContent = p.sub
      ? [
          "",
          "Beyond the horizon, the last light of our sun disappears.",
          "Above us, a thousand stars are waking.",
          "Our ship has reached the outer orbit.",
          "For the first time in three years, we can hear a signal from home.",
          "We are closer than anyone ever imagined.",
          "",
        ][[2, 6, 9, 12, 17, 21, 30].findIndex((n) => t < n)]
      : "";
    if (!preview && !p.private && t > 0) {
      p.history[i] = { episode, time: t >= 23.9 ? 0 : t, date: Date.now() };
      save();
    }
  };
  v.onended = () => {
    if (series && episode < 6 && p.auto) {
      let count = 5;
      popup(
        "Next episode",
        '<p id="count">Starting in 5 seconds</p>' +
          btn("Play now", "nextEpisode()", "primary") +
          btn("Cancel", "modal.close()"),
      );
      function tick() {
        if (!$("count") || !modal.open) return;
        if (!--count) return nextEpisode();
        $("count").textContent = "Starting in " + count + " seconds";
        nextTimer = setTimeout(tick, 1000);
      }
      nextTimer = setTimeout(tick, 1000);
    }
  };
  if (v.remote?.watchAvailability)
    v.remote
      .watchAvailability((available) => {
        if (v === $("video"))
          $("cast").innerHTML = available
            ? btn("", "video.remote.prompt()", "", "cast")
            : "";
      })
      .catch(() => {});
  let src =
    media[
      p.quality === "360p" ||
      (p.quality === "Auto" && navigator.connection?.saveData)
        ? 360
        : 720
    ];
  if (p.downloads.includes(i) && p.quality !== "360p") {
    try {
      let storage = await vault(),
        req = storage
          .transaction("clips")
          .objectStore("clips")
          .get(db.user + "-" + account.index + "-" + i);
      let blob = await new Promise((ok, no) => {
        req.onsuccess = () => ok(req.result);
        req.onerror = no;
      });
      if (v !== $("video")) return;
      if (blob) src = URL.createObjectURL(blob);
    } catch {}
  }
  loadFilm(src, start, true);
}
function loadFilm(src, time, run) {
  let v = $("video");
  v.src = src;
  v.playbackRate = p.speed;
  v.currentTime = time;
  if (run) v.play().catch(() => wake());
  wake();
}
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else
    document.documentElement
      .requestFullscreen()
      .catch(() => notice("Fullscreen unavailable"));
}
function pauseFilm() {
  let v = $("video");
  if (v.paused) v.play().catch(() => wake());
  else v.pause();
}
function seekBy(n) {
  let v = $("video");
  v.currentTime = Math.max(
    0,
    Math.min(current.preview ? 8 : 24, v.currentTime + n),
  );
  wake();
}
function nextEpisode() {
  play(current.i, current.episode + 1);
}
function playerSettings() {
  popup(
    "Playback settings",
    btn("Playback Speed", "choose(1)") +
      btn("Video Quality", "choose(2)") +
      btn("Audio & Language", "choose(4)") +
      '<label>Volume <input type="range" min="0" max="1" step=".05" value="' +
      $("video").volume +
      '" oninput="video.volume=this.value"></label>',
  );
}
function choose(k) {
  if (k === 3) {
    locked = !locked;
    $("controls").classList.toggle("locked", locked);
    if (locked)
      $("controls").insertAdjacentHTML(
        "beforeend",
        btn("Unlock", "choose(3)", "unlock secondary", "unlock"),
      );
    else document.querySelector(".unlock").remove();
    wake();
    return;
  }
  let values = [
      ["Off", "English"],
      [0.5, 0.75, 1, 1.25, 1.5, 2],
      ["Auto", "360p", "720p HD"],
      [],
      ["English (Original)"],
    ][k],
    selected = [
      p.sub ? "English" : "Off",
      p.speed,
      p.quality,
      "",
      "English (Original)",
    ][k];
  popup(
    ["Subtitles", "Playback Speed", "Video Quality", "", "Audio & Language"][k],
    values
      .map((v, j) =>
        btn(
          v + (k === 1 ? "×" : ""),
          "setOption(" + k + "," + j + ")",
          v === selected ? "primary" : "secondary",
          v === selected ? "circle-check" : "circle",
        ),
      )
      .join(""),
  );
}
function setOption(k, j) {
  let v = $("video");
  if (k === 0) {
    p.sub = !!j;
    v.ontimeupdate();
  }
  if (k === 1) v.playbackRate = p.speed = [0.5, 0.75, 1, 1.25, 1.5, 2][j];
  if (k === 2) {
    p.quality = ["Auto", "360p", "720p HD"][j];
    loadFilm(media[j === 1 ? 360 : 720], v.currentTime, !v.paused);
  }
  if (k === 4) v.muted = false;
  save();
  modal.close();
  wake();
}
document.addEventListener("keydown", (e) => {
  if (!$("video") || modal.open || locked || e.target.tagName === "INPUT")
    return;
  if (e.code === "Space") {
    e.preventDefault();
    pauseFilm();
  }
  if (e.key === "ArrowLeft") seekBy(-10);
  if (e.key === "ArrowRight") seekBy(10);
  if (e.key === "Escape") exitPlayer();
});
onoffline = () => notice("Offline · Your demo catalog is available");
ononline = () => notice("Back online");
$("app").innerHTML =
  '<div class="skeleton"></div><div class="splash center">' +
  logo +
  "<p>Beyond Entertainment.</p></div>";
setTimeout(() => {
  render();
  if (!db.welcome && !window.reelUpdates?.blocked()) {
    db.welcome = true;
    save();
    popup(
      "Beyond Entertainment.",
      "<p>Explore REELORA with a demo catalog and one original short film. Your library stays in this browser.</p>" +
        btn("Explore as guest", "modal.close()", "primary", "play") +
        btn("Login or sign up", "auth('Login')", "secondary", "user"),
    );
  }
}, 650);

function randomId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
function el(tag, parent, text, cls) {
  const element = document.createElement(tag);
  element.className = cls || "";
  element.textContent = text || "";
  parent.append(element);
  return element;
}
function openExternal(address) {
  if (window.Android?.openLink) Android.openLink(address);
  else window.open(address, "_blank", "noopener");
}
const checks = new Map();
let serial = 100000;
function resolveAddon(id, raw) {
  const callback = checks.get(id);
  if (callback) callback(raw);
}
function requestJson(url) {
  if (!window.Android?.request)
    return fetch(url, { cache: "no-store" }).then((r) => r.json());
  return new Promise((resolve, reject) => {
    const id = ++serial;
    const timeout = setTimeout(() => {
      checks.delete(id);
      reject(Error("Timeout"));
    }, 20000);
    checks.set(id, (raw) => {
      clearTimeout(timeout);
      checks.delete(id);
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(Error("Invalid response"));
      }
    });
    Android.request(url, id);
  });
}
function connected(page) {
  modal.close();
  if (window.Android?.section) Android.section(page);
  else location.href = "connected.html#" + page;
}
function back() {
  if ($("releaseInfo")?.open) {
    $("releaseInfo").close();
    return true;
  }
  if (window.reelUpdates?.blocked()) return false;
  if (modal.open) {
    modal.close();
    return true;
  }
  if ($("video")) {
    exitPlayer();
    return true;
  }
  if (location.hash && location.hash !== "#home") {
    history.back();
    return true;
  }
  return false;
}
function wireScreen(page) {
  const root = document.querySelector("main");
  root.dataset.page = page;
  const face = document.querySelector("header .avatar");
  if (face) face.innerHTML = art(p.art ?? 1);
  const link = (text, route, ic) =>
    btn(text, "connected('" + route + "')", "secondary", ic);
  if (page === "home") {
    const hero = root.querySelector(".hero");
    const controls = hero.querySelector(".intro .row");
    const info = controls.querySelector("[aria-label=info]");
    if (info) {
      info.className = "heroInfo";
      hero.append(info);
    }
    root
      .querySelector("footer")
      ?.insertAdjacentHTML(
        "beforebegin",
        '<div class="line sourceLinks">' +
          link("My sources", "discovery", "sliders-horizontal") +
          link("Browse catalogs", "Home", "library") +
          "</div>",
      );
    if (hero)
      hero.querySelector(".pic").onclick = () =>
        go("title/" + names.indexOf(hero.querySelector("h1").textContent));
  }
  if (page === "explore")
    root
      .querySelector("h1")
      .insertAdjacentHTML(
        "afterend",
        link("Search connected catalogs", "Search", "search"),
      );
  if (page === "library")
    root
      .querySelector("h1")
      .insertAdjacentHTML(
        "afterend",
        '<div class="row wrap sourceLinks">' +
          link("Connected library", "Library", "library") +
          link("Device downloads", "Downloads", "download") +
          "</div>",
      );
  if (page === "profile") {
    root
      .querySelector(".stack")
      .insertAdjacentHTML(
        "afterbegin",
        link("App Settings", "root", "settings") +
          link("Connected profiles", "profiles", "users") +
          link("Watch party", "party", "play") +
          link("Language & appearance", "appearance", "sliders-horizontal") +
          link("Reelora 1.8 · Updates", "about", "info"),
      );
    const portrait = root.querySelector(".avatar");
    portrait.classList.add("portrait");
    portrait.innerHTML = art(p.art ?? 1);
    portrait.onclick = () =>
      popup(
        "Profile picture",
        '<div class="grid">' +
          [0, 1, 2, 10, 15, 16]
            .map(
              (i) =>
                '<button class="card" aria-label="' +
                names[i] +
                '" onclick="p.art=' +
                i +
                ';save();modal.close();render(false)">' +
                art(i) +
                "</button>",
            )
            .join("") +
          "</div>",
      );
  }
  if (page === "title") {
    const i = Number(location.hash.split("/")[1]);
    root.querySelector(".hero button[aria-label=info]")?.remove();
    const synopsis = root.querySelector("h2");
    if (!synopsis) return;
    const series = catalog[i].type === "Series";
    const trailer = Array.from(root.querySelectorAll("button")).find(
      (b) => b.getAttribute("aria-label") === "Watch trailer",
    );
    const related = root.querySelector(".scroll");
    const target = series ? root.querySelector("select")?.parentElement : null;
    const tabs = el("div", root, "", "tabs detailTabs");
    synopsis.before(tabs);
    for (const [label, node] of [
      ["Details", synopsis],
      ["Episodes", target],
      ["Trailers", trailer],
      ["More Like This", related],
    ]) {
      if (!node) continue;
      const tab = el("button", tabs, label);
      if (label === "Details") tab.className = "selected";
      tab.onclick = () => {
        for (const t of tabs.children)
          t.classList.toggle("selected", t === tab);
        node.scrollIntoView({ behavior: "smooth", block: "center" });
      };
    }
  }
  fit();
}
