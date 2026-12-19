/* =====================================================================
   KashhLand RP — Loading Screen Config
   ---------------------------------------------------------------------
   EASY WAY: open html/editor.html in Chrome, drag things around, change
   the title/colors/videos, then hit "Download config.js" and replace
   this file with the one you downloaded. Restart the resource.

   YouTube: paste any normal link (youtube.com/watch?v=..., youtu.be/...,
   /shorts/...) or just the 11-character video ID.
   ===================================================================== */
window.CONFIG = {
  "serverName": "KashhLand RP",

  /* ---------- BIG CENTER NAME ---------- */
  "title": {
    "parts": [
      { "text": "KashhLa", "style": "fill",    "color": "#ff2a2a" },
      { "text": "nd RP",   "style": "outline", "color": "#ff2a2a" }
    ],
    "font": "Poppins",          // any Google Font name
    "weight": 800,
    "size": 9,                  // % of screen width (vw)
    "letterSpacing": 0,         // em
    "outlineWidth": 3,          // thickness of the outline
    "fillOnLoad": true,         // name starts as an outline and fills in as the city loads
    "fillDirection": "left",    // left | right | up | down
    "glow": { "enabled": true, "color": "#ff2a2a", "strength": 22 },
    "subtitle": { "text": "", "color": "#ffffff", "size": 1.8 }
  },

  /* ---------- OPTIONAL LOGO (put file in html/img/) ---------- */
  "logo": { "src": "img/logo.png", "width": 22 },

  /* ---------- COLORS ---------- */
  "theme": {
    "accent": "#ff2a2a",
    "text": "#ffffff",
    "panelColor": "#0c0c10",
    "panelOpacity": 0.72,
    "uiFont": "Poppins"
  },

  /* ---------- BACKGROUND VIDEOS (YouTube) ---------- */
  "background": {
    "videos": [                 // add as many as you want, it cycles through them
      "https://www.youtube.com/watch?v=hK4BWtIBoW4",
      "https://www.youtube.com/watch?v=HqVOAQrQUfs",
      "https://www.youtube.com/watch?v=MPuK06zUIhc&t=65"
    ],
    "switchEvery": 0,           // seconds per video, 0 = play each video all the way through
    "shuffle": false,           // random order
    "start": 0,                 // default start second for videos without &t=
    "overlay": 0.35,            // 0 = no darkening, 1 = black
    "blur": 0,                  // px
    "fallbackImage": "",        // e.g. "img/background.jpg" if the video can't load
    "useVideoAudio": true      // true = hear the video's own sound (turns music off)
  },

  /* ---------- FLOATING PARTICLES ---------- */
  "particles": { "enabled": true, "type": "sparkle", "color": "#ffffff", "count": 70 },

  /* ---------- MUSIC (SoundCloud or YouTube links) ---------- */
  "music": {
    "enabled": false,
    "volume": 35,
    "shuffle": false,
    "playlist": [
      "https://soundcloud.com/nba-youngboy/lonely-child",
      "https://soundcloud.com/temsbaby/what-you-need",
      "https://soundcloud.com/tink_g/mindblown",
      "https://soundcloud.com/ese-mike-2/rose-royce-love-dont-live-here",
      "https://soundcloud.com/ratchetlo-music/hut-remix-feat-big-boogie",
      "https://soundcloud.com/daniel-barfield-lilyp/sets/im-not-your-bitch-no-more"
    ]
  },

  /* ---------- TEXT / PANELS ---------- */
  "intro": {
    "showWelcome": true,
    "text": "Welcome to KashhLand RP. Build your name, find your people and let the city write the rest. Read the rules, respect the RP, and enjoy the ride."
  },

  "links": [
    { "label": "Discord", "icon": "discord", "url": "https://discord.gg/yourinvite" },
    { "label": "Store",   "icon": "store",   "url": "https://yourstore.tebex.io" },
    { "label": "Rules",   "icon": "rules",   "url": "https://discord.gg/yourinvite" }
  ],

  "team": {
    "title": "Ownership Team",
    "badge": "Owners",
    "members": [
      { "name": "Owner 1", "role": "Owner", "avatar": "" },
      { "name": "Owner 2", "role": "Owner", "avatar": "" },
      { "name": "Owner 3", "role": "Owner", "avatar": "" }
    ]
  },

  "rules": {
    "title": "Server Rule",
    "interval": 7,
    "items": [
      { "title": "Respect everyone",   "text": "No hate speech, harassment or toxicity in or out of character." },
      { "title": "No cheating",        "text": "Exploits, mod menus or third-party tools mean an instant permanent ban." },
      { "title": "Value your life",    "text": "Act like your character has one life. Fear guns, fear the police." },
      { "title": "No RDM / VDM",       "text": "Every kill and every hit needs a real roleplay reason behind it." }
    ]
  },

  /* ---------- LOADING ---------- */
  "loading": {
    "label": "Entering KashhLand RP",
    "messages": [
      "Waking up the streets",
      "Polishing the chains",
      "Fueling up the whips",
      "Counting the bands",
      "Pulling up to the city"
    ],
    "barWidth": 60,             // width of the slim bottom bar (vw)
    "showPlayers": true,
    "smooth": true
  },

  /* ---------- LAYOUT (x/y = center point in % of screen) ---------- */
  "layout": {
    "title":   { "x": 50, "y": 50,   "scale": 1, "visible": true },
    "logo":    { "x": 50, "y": 24,   "scale": 1, "visible": false },
    "intro":   { "x": 19, "y": 13,   "scale": 1, "visible": true },
    "links":   { "x": 19, "y": 26,   "scale": 1, "visible": true },
    "team":    { "x": 81, "y": 17,   "scale": 1, "visible": true },
    "rules":   { "x": 19, "y": 87,   "scale": 1, "visible": true },
    "music":   { "x": 50, "y": 87,   "scale": 1, "visible": true },
    "loading": { "x": 81, "y": 87,   "scale": 1, "visible": true },
    "bar":     { "x": 50, "y": 97.5, "scale": 1, "visible": true }
  }
};
