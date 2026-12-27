/* KashhLand RP loading screen — no mp4/mp3, everything streams from YouTube. */
(function () {
  'use strict';

  /* ============================ helpers ============================ */
  const $ = (s, r = document) => r.querySelector(s);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (t) => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  function merge(base, over) {
    if (over === null || typeof over !== 'object' || Array.isArray(over)) return over;
    const out = base && typeof base === 'object' && !Array.isArray(base) ? base : {};
    for (const k in over) out[k] = merge(out[k], over[k]);
    return out;
  }
  function getPath(o, p) { return p.split('.').reduce((a, k) => (a == null ? a : a[k]), o); }
  function setPath(o, p, v) {
    const ks = p.split('.'); let a = o;
    for (let i = 0; i < ks.length - 1; i++) { if (a[ks[i]] == null || typeof a[ks[i]] !== 'object') a[ks[i]] = {}; a = a[ks[i]]; }
    a[ks[ks.length - 1]] = v;
  }
  function hexRgb(hex) {
    let h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16); if (isNaN(n) || h.length !== 6) return '255, 42, 42';
    return ((n >> 16) & 255) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255);
  }
  function ytId(s) {
    if (!s) return '';
    s = String(s).trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    const m = s.match(/(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : '';
  }
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ============================ config ============================ */
  const EDIT = new URLSearchParams(location.search).has('edit');
  const SAVE_KEY = 'kashhland_loadscreen_editor_v1';
  const DEFAULT = clone(window.CONFIG || {});
  let C = clone(DEFAULT);
  if (EDIT) {
    try { const s = localStorage.getItem(SAVE_KEY); if (s) C = merge(clone(DEFAULT), JSON.parse(s)); } catch (e) { /* ignore */ }
  }
  const HANDOVER = window.nuiHandoverData || {};

  /* ============================ fonts ============================ */
  const FONT_WEIGHTS = {
    'Poppins': '400;500;600;700;800;900', 'Montserrat': '400;600;700;800;900', 'Rubik': '400;500;600;700;800;900',
    'Kanit': '400;600;700;800;900', 'Orbitron': '400;600;700;800;900', 'Oswald': '400;500;600;700', 'Teko': '400;500;600;700',
    'Rajdhani': '400;500;600;700', 'Bebas Neue': null, 'Anton': null, 'Russo One': null, 'Bungee': null, 'Righteous': null,
    'Pacifico': null, 'Permanent Marker': null, 'Black Ops One': null, 'Archivo Black': null, 'Monoton': null,
    'Bangers': null, 'Audiowide': null, 'Lobster': null, 'Great Vibes': null, 'Sedgwick Ave Display': null
  };
  const loadedFonts = new Set();
  function loadFont(name) {
    if (!name || loadedFonts.has(name)) return;
    loadedFonts.add(name);
    const w = FONT_WEIGHTS[name];
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(name).replace(/%20/g, '+') + (w ? ':wght@' + w : '') + '&display=swap';
    document.head.appendChild(l);
  }

  /* ============================ icons ============================ */
  const ICON = {
    discord: '<svg viewBox="0 0 24 24"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>',
    store: '<svg viewBox="0 0 24 24"><path d="M7 7V6a5 5 0 0 1 10 0v1h3l-1 14H5L4 7h3zm2 0h6V6a3 3 0 0 0-6 0v1z"/></svg>',
    rules: '<svg viewBox="0 0 24 24"><path d="M6 2h9l5 5v15H6V2zm8 1.5V8h4.5L14 3.5zM8.5 11h7v1.6h-7V11zm0 3.4h7V16h-7v-1.6zm0-6.8h4v1.6h-4V7.6z"/></svg>',
    website: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4zM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4H4.3zm.8 2h3a15.7 15.7 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16zm3-8h-3a8 8 0 0 1 4.4-3.6A15.7 15.7 0 0 0 8.1 8zM12 20c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.2 5.6c.6-1.1 1.1-2.3 1.4-3.6h3a8 8 0 0 1-4.4 3.6zm1.8-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4h-3.4z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 1 0 5 5.7V9.2a7.3 7.3 0 0 0 4.3 1.4V7.5a4.3 4.3 0 0 1-3.3-1.7z"/></svg>',
    crown: '<svg viewBox="0 0 24 24"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5L3 7zm2.4 14h13.2v1.6H5.4V21z"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 21.3l-1.4-1.3C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.5L12 21.3z"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5.2-3.4 9.9-8 11-4.6-1.1-8-5.8-8-11V5l8-3zm-1 13.4l6-6-1.4-1.4L11 12.6 8.4 10 7 11.4l4 4z"/></svg>',
    note: '<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6L18 18V6z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/></svg>',
    vol: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>'
  };
  const icon = (n) => ICON[n] || ICON.website;

  /* ============================ panels ============================ */
  const PANELS = {
    title:   { label: 'Big Name',        build: buildTitle },
    logo:    { label: 'Logo',            build: buildLogo },
    intro:   { label: 'Welcome Text',    build: buildIntro },
    links:   { label: 'Buttons',         build: buildLinks },
    team:    { label: 'Team',            build: buildTeam },
    rules:   { label: 'Rules',           build: buildRules },
    music:   { label: 'Music Player',    build: buildMusic },
    loading: { label: 'Loading Card',    build: buildLoading },
    bar:     { label: 'Bottom Loading Bar', build: buildBar }
  };

  function buildTitle() {
    const t = C.title || {};
    loadFont(t.font);
    const wrap = document.createElement('div');
    wrap.className = 'title-wrap';
    const glowOn = t.glow && t.glow.enabled;
    const glow = glowOn ? `drop-shadow(0 0 ${t.glow.strength / 2}px ${t.glow.color}) drop-shadow(0 0 ${t.glow.strength}px ${t.glow.color})` : 'none';
    const stroke = (t.outlineWidth || 3) / 1080 * 100 + 'vh';
    const span = (p, mode) => {
      const st = mode === 'outline'
        ? `color:transparent;-webkit-text-stroke:${stroke} ${p.color};`
        : `color:${p.color};-webkit-text-stroke:${stroke} ${p.color};`;
      return `<span style="${st}">${esc(p.text)}</span>`;
    };
    const font = `font-family:'${esc(t.font)}',var(--ui-font);font-weight:${t.weight || 800};font-size:${t.size || 9}vw;letter-spacing:${t.letterSpacing || 0}em;`;
    const parts = t.parts || [];
    let html;
    if (t.fillOnLoad) {
      // crisp filled copy underneath (revealed with a soft edge), sharp outline always on top
      const g = glowOn ? Math.max(2, t.glow.strength / 3) : 0;
      const fillGlow = glowOn ? `drop-shadow(0 0 ${g}px ${t.glow.color})` : 'none';
      const lineGlow = glowOn ? `drop-shadow(0 0 ${Math.max(2, g / 2)}px ${t.glow.color})` : 'none';
      html = `<div class="title-text title-fillmode" style="${font}">` +
        `<div class="title-fill" data-dir="${esc(t.fillDirection || 'left')}" style="filter:${fillGlow}">${parts.map((p) => `<span style="color:${p.color}">${esc(p.text)}</span>`).join('')}</div>` +
        `<div class="title-outline" style="filter:${lineGlow}">${parts.map((p) => span(p, 'outline')).join('')}</div>` +
        `</div>`;
    } else {
      html = `<div class="title-text" style="${font}filter:${glow}">${parts.map((p) => span(p, p.style === 'outline' ? 'outline' : 'fill')).join('')}</div>`;
    }
    wrap.innerHTML = html +
      (t.subtitle && t.subtitle.text ? `<div class="title-sub" style="color:${t.subtitle.color};font-size:${t.subtitle.size || 1.8}rem">${esc(t.subtitle.text)}</div>` : '');
    return wrap;
  }

  function titleMask(pct, dir) {
    const edge = 4; // width of the soft edge in %
    const p = -edge + (pct / 100) * (100 + edge * 2);
    const to = { left: 'to right', right: 'to left', up: 'to top', down: 'to bottom' }[dir] || 'to right';
    return `linear-gradient(${to}, #000 ${p - edge}%, transparent ${p + edge}%)`;
  }


  function buildLogo() {
    const d = document.createElement('div');
    const L = C.logo || {};
    d.innerHTML = `<img class="logo-img" src="${esc(L.src)}" style="width:${L.width || 22}rem" onerror="this.style.display='none'">`;
    return d;
  }

  function buildIntro() {
    const d = document.createElement('div'); d.className = 'intro';
    const name = HANDOVER.name || (EDIT ? 'PlayerName' : '');
    d.innerHTML = (C.intro.showWelcome && name ? `<div class="welcome">Welcome, ${esc(name)}</div>` : '') + `<p>${esc(C.intro.text)}</p>`;
    return d;
  }

  function buildLinks() {
    const d = document.createElement('div'); d.className = 'card links';
    d.innerHTML = (C.links || []).map((l, i) =>
      `<button class="link-btn${i === 0 ? ' primary' : ''}" data-url="${esc(l.url)}">${icon(l.icon)}<span>${esc(l.label)}</span></button>`).join('');
    return d;
  }

  function buildTeam() {
    const T = C.team || {}; const list = T.members || [];
    const d = document.createElement('div'); d.className = 'card team';
    d.innerHTML =
      `<div class="team-head"><div class="label">${ICON.crown}${esc(T.title)}</div><div class="badge">${list.length} ${esc(T.badge || '')}</div></div>` +
      `<div class="members" style="grid-template-columns:repeat(${Math.min(4, Math.max(1, list.length))},1fr)">` + list.map((m) =>
        `<div class="member"><div class="avatar">${m.avatar ? `<img src="${esc(m.avatar)}">` : esc((m.name || '?').trim().charAt(0).toUpperCase())}${ICON.crown.replace('<svg', '<svg class="crown"')}</div>` +
        `<div class="name">${esc(m.name)}</div><div class="role">${esc(m.role)}</div></div>`).join('') + `</div>`;
    return d;
  }

  function buildRules() {
    const d = document.createElement('div'); d.className = 'card rules';
    d.innerHTML =
      `<div class="rules-head"><div class="label">${ICON.shield}<span class="rule-count"></span></div><div class="dashes"></div></div>` +
      `<div class="rule-body"><div class="rule-title"></div><div class="rule-text"></div></div><div class="rule-num"></div>`;
    return d;
  }

  function buildMusic() {
    const d = document.createElement('div'); d.className = 'card music';
    d.innerHTML =
      `<div class="mp-top"><div class="mp-thumb">${ICON.note}</div>` +
      `<div class="mp-info"><div class="label"><span class="dot"></span>Now Playing</div><div class="mp-title">Loading music…</div><div class="mp-artist">&nbsp;</div></div>` +
      `<div class="mp-ctrls"><button class="mp-btn" data-act="prev">${ICON.prev}</button><button class="mp-btn play" data-act="toggle">${ICON.play}</button><button class="mp-btn" data-act="next">${ICON.next}</button></div></div>` +
      `<div class="mp-bottom"><span class="mp-cur">0:00</span><div class="mp-track"><div class="mp-fill"></div></div><span class="mp-dur">0:00</span>` +
      `<span class="mp-sep"></span>${ICON.vol.replace('<svg', '<svg class="mp-volicon"')}<input class="mp-vol" type="range" min="0" max="100" value="${M.vol}"></div>`;
    return d;
  }

  function buildLoading() {
    const d = document.createElement('div'); d.className = 'card loading';
    const players = C.loading.showPlayers && (HANDOVER.maxPlayers || EDIT)
      ? `<div class="ld-players"><span class="live"></span><b>${HANDOVER.players != null ? HANDOVER.players : 12}</b> / ${HANDOVER.maxPlayers || 64} in the city</div>` : '';
    d.innerHTML =
      `<div class="ld-head"><div class="label">${ICON.heart}${esc(C.loading.label)}</div><div class="ld-pct"><span>0</span><small>%</small></div></div>` +
      `<div class="ld-msg"></div><div class="ld-log">&nbsp;</div>` +
      `<div class="ld-track"><div class="ld-fill"></div><div class="ld-knob"></div></div>` + players;
    return d;
  }

  function buildBar() {
    const d = document.createElement('div'); d.className = 'bar';
    d.style.width = (C.loading.barWidth || 60) + 'vw';
    d.innerHTML = `<div class="bar-top"><span>Loading ${esc(C.serverName)}</span><span class="bar-pct">0%</span></div><div class="bar-track"><div class="bar-fill"></div></div>`;
    return d;
  }

  /* ============================ render ============================ */
  const stage = $('#stage');

  function applyTheme() {
    const th = C.theme || {}, root = document.documentElement.style;
    loadFont(th.uiFont);
    root.setProperty('--accent', th.accent);
    root.setProperty('--accent-rgb', hexRgb(th.accent));
    root.setProperty('--text', th.text);
    root.setProperty('--panel', `rgba(${hexRgb(th.panelColor)}, ${th.panelOpacity})`);
    root.setProperty('--ui-font', `'${th.uiFont}', 'Segoe UI', sans-serif`);
    root.setProperty('--overlay', C.background.overlay);
    root.setProperty('--blur', (C.background.blur || 0) + 'px');
    const img = $('#bg-img');
    if (C.background.fallbackImage) img.style.backgroundImage = `url("${C.background.fallbackImage}")`;
    img.classList.toggle('show', !!C.background.fallbackImage && !bgState.playing);
  }

  function placePanel(p, L) {
    p.style.left = L.x + '%';
    p.style.top = L.y + '%';
    p.style.transform = `translate(-50%, -50%) scale(${L.scale})`;
  }

  function render() {
    applyTheme();
    stage.innerHTML = '';
    for (const key of Object.keys(PANELS)) {
      const L = C.layout[key];
      if (!L || !L.visible) continue;
      const p = document.createElement('div');
      p.className = 'panel-wrap' + (EDIT && selected === key ? ' selected' : '');
      p.dataset.panel = key;
      placePanel(p, L);
      p.appendChild(PANELS[key].build());
      if (EDIT) p.insertAdjacentHTML('beforeend', `<div class="tag">${PANELS[key].label} · ${Math.round(L.scale * 100)}%</div>`);
      stage.appendChild(p);
    }
    showRule(false);
    musicUI();
    loadUI(true);
    startParticles();
  }

  /* ============================ buttons ============================ */
  function openUrl(url) {
    if (!url) return;
    try {
      if (typeof window.invokeNative === 'function') { window.invokeNative('openUrl', url); toast('Opened in your browser'); return; }
    } catch (e) { /* fall through */ }
    window.open(url, '_blank');
  }

  stage.addEventListener('click', (e) => {
    if (EDIT) return;
    const link = e.target.closest('.link-btn');
    if (link) return openUrl(link.dataset.url);
    const btn = e.target.closest('.mp-btn');
    if (btn) { const a = btn.dataset.act; if (a === 'prev') musicPrev(); else if (a === 'next') musicNext(); else musicToggle(); return; }
    const track = e.target.closest('.mp-track');
    if (track && M.dur) {
      const r = track.getBoundingClientRect();
      musicSeek(clamp((e.clientX - r.left) / r.width, 0, 1) * M.dur);
    }
  });
  stage.addEventListener('input', (e) => {
    if (!e.target.classList.contains('mp-vol')) return;
    musicSetVol(+e.target.value);
    try { localStorage.setItem('kashhland_ls_vol', M.vol); } catch (_) { }
  });

  /* ============================ rules ============================ */
  let ruleIdx = 0;
  function showRule(animate) {
    const items = (C.rules && C.rules.items) || [];
    const card = $('.rules', stage); if (!card || !items.length) return;
    ruleIdx = ruleIdx % items.length;
    const fill = () => {
      const r = items[ruleIdx];
      $('.rule-count', card).textContent = `${C.rules.title} ${ruleIdx + 1} / ${items.length}`;
      $('.rule-title', card).textContent = r.title;
      $('.rule-text', card).textContent = r.text;
      $('.rule-num', card).textContent = String(ruleIdx + 1).padStart(2, '0');
      $('.dashes', card).innerHTML = items.map((_, i) => `<i class="${i === ruleIdx ? 'on' : ''}"></i>`).join('');
    };
    const body = $('.rule-body', card);
    if (!animate) return fill();
    body.classList.add('swap');
    setTimeout(() => { fill(); body.classList.remove('swap'); }, 350);
  }
  (function ruleLoop() {
    setTimeout(() => { ruleIdx++; showRule(true); ruleLoop(); }, Math.max(2, +(C.rules && C.rules.interval) || 7) * 1000);
  })();

  /* ============================ loading progress ============================ */
  const P = { target: 0, shown: 0, log: '', msgIdx: 0, counts: { total: 0, done: 0 } };

  function setLog(text) { P.log = String(text || '').replace(/\s+/g, ' ').slice(0, 120); }
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    switch (d.eventName) {
      case 'loadProgress': P.target = Math.max(P.target, clamp(d.loadFraction * 100, 0, 100)); break;
      case 'startInitFunctionOrder': P.counts.total += d.count || 0; setLog('Starting ' + (d.type || 'game') + '…'); break;
      case 'initFunctionInvoking': setLog('Loading ' + (d.name || '')); break;
      case 'startDataFileEntries': P.counts.total += d.count || 0; setLog('Loading city files…'); break;
      case 'onDataFileEntry': P.counts.done++; setLog('Loading ' + String(d.name || '').split(/[\\/]/).pop()); break;
      case 'performMapLoadFunction': setLog('Building the map…'); break;
      case 'onLogLine': setLog(d.message); break;
    }
  });

  function loadUI(force) {
    const pct = Math.floor(P.shown);
    const w = P.shown.toFixed(2) + '%';
    const card = $('.loading', stage);
    if (card) {
      $('.ld-pct span', card).textContent = pct;
      $('.ld-fill', card).style.width = w;
      $('.ld-knob', card).style.left = w;
      const msgs = C.loading.messages || [];
      const m = $('.ld-msg', card);
      if (force || m.dataset.i !== String(P.msgIdx)) { m.textContent = msgs.length ? msgs[P.msgIdx % msgs.length] : ''; m.dataset.i = P.msgIdx; }
      const lg = $('.ld-log', card);
      if (lg.textContent !== P.log) lg.textContent = P.log || ' ';
    }
    const tf = $('.title-fill', stage);
    if (tf) { const v = titleMask(P.shown, tf.dataset.dir); tf.style.webkitMaskImage = v; tf.style.maskImage = v; }
    const bar = $('.bar', stage);
    if (bar) { $('.bar-fill', bar).style.width = w; $('.bar-pct', bar).textContent = pct + '%'; }
  }
  setInterval(() => { P.msgIdx++; }, 3800);

  let simDir = 1;
  (function frame() {
    if (EDIT) { // demo progress in the editor
      P.target = clamp(P.target + 0.25 * simDir, 0, 100);
      if (P.target >= 100 || P.target <= 0) simDir *= -1;
      if (!P.log || Math.random() < 0.01) setLog('Loading stream/kashhland_' + Math.floor(Math.random() * 900 + 100) + '.ytd');
    } else if (C.loading.smooth && P.target < 95) {
      P.target += 0.006; // tiny creep so the bar never looks frozen
    }
    P.shown += (P.target - P.shown) * 0.06;
    if (Math.abs(P.target - P.shown) < 0.01) P.shown = P.target;
    loadUI(false);
    requestAnimationFrame(frame);
  })();

  /* ============================ YouTube ============================ */
  let ytReady = false;
  const ytQueue = [];
  function withYT(fn) { ytReady ? fn() : ytQueue.push(fn); }
  window.onYouTubeIframeAPIReady = function () { ytReady = true; ytQueue.splice(0).forEach((f) => f()); };
  (function () {
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { bgFail(); if (M.active === 'yt') musicFail('Could not reach YouTube'); };
    document.head.appendChild(s);
  })();

  // We create the iframe ourselves so we can set referrerpolicy (avoids YouTube "Error 153").
  function makeIframe(host, id, params) {
    host.innerHTML = '';
    const f = document.createElement('iframe');
    const q = new URLSearchParams(Object.assign({ enablejsapi: 1, playsinline: 1, rel: 0, iv_load_policy: 3, modestbranding: 1, fs: 0, disablekb: 1 }, params));
    if (/^https?:$/.test(location.protocol)) q.set('origin', location.origin);
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
    f.setAttribute('frameborder', '0');
    f.src = (C.background && C.background.privacyMode === false ? 'https://www.youtube.com' : 'https://www.youtube-nocookie.com') + '/embed/' + id + '?' + q.toString();
    host.appendChild(f);
    return f;
  }

  /* ---- background videos (cycles through a list) ---- */
  const bgState = { player: null, list: [], idx: 0, playing: false, ready: false, errors: 0, timer: null, token: 0 };
  function parseStart(url, fallback) {
    const m = String(url || '').match(/[?&#](?:t|start)=(\d+)(?:s)?/);
    return m ? +m[1] : fallback;
  }
  function bgList() {
    const B = C.background || {};
    let raw = Array.isArray(B.videos) ? B.videos.slice() : [];
    if (!raw.length && B.youtube) raw = [B.youtube]; // older configs
    const def = Math.max(0, Math.floor(+B.start || 0));
    const list = raw
      .map((v) => (typeof v === 'string' ? { url: v } : v || {}))
      .map((v) => ({ id: ytId(v.url || v.id), start: v.start != null ? +v.start : parseStart(v.url, def), title: v.title || '', artist: v.artist || '' }))
      .filter((v) => v.id);
    if (B.shuffle) for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }
  const videoMode = () => !!(C.background && C.background.useVideoAudio);
  function noCaptions(p) { try { p.unloadModule('captions'); p.unloadModule('cc'); } catch (e) { } }
  function cleanTitle(t) { return String(t || '').replace(/\s*[\[(](official|music|lyric|audio|video|hd|4k)[^\])]*[\])]/ig, '').trim(); }
  bgList.raw = () => {
    const B = C.background || {};
    const raw = Array.isArray(B.videos) && B.videos.length ? B.videos : (B.youtube ? [B.youtube] : []);
    return raw.map((v) => (typeof v === 'string' ? v : v.url || v.id)).join('\n');
  };
  function bgFail() {
    bgState.playing = false;
    $('#bg-video').classList.remove('ready');
    $('#bg-img').classList.toggle('show', !!C.background.fallbackImage);
  }
  function bgSchedule() {
    clearTimeout(bgState.timer);
    const every = +C.background.switchEvery || 0;
    if (every > 0 && bgState.list.length > 1 && !videoMode()) bgState.timer = setTimeout(bgNext, every * 1000);
  }
  function bgNext(dir) {
    dir = dir === -1 ? -1 : 1;
    if (!bgState.player || !bgState.ready || !bgState.list.length) return;
    const host = $('#bg-video');
    const token = ++bgState.token;
    clearTimeout(bgState.timer);
    if (bgState.list.length === 1) { // single video: just loop it
      const v = bgState.list[0]; bgState.player.seekTo(v.start, true); bgState.player.playVideo(); return;
    }
    host.classList.remove('ready'); // fade out, swap, fade back in
    setTimeout(() => {
      if (token !== bgState.token) return;
      bgState.idx = (bgState.idx + dir + bgState.list.length) % bgState.list.length;
      bgState.playing = false;
      if (videoMode()) { const nv = bgState.list[bgState.idx]; M.title = nv.title || ''; M.artist = nv.artist || ''; M.cur = 0; M.dur = 0; M.playing = false; musicUI(); }
      const v = bgState.list[bgState.idx];
      bgState.player.loadVideoById({ videoId: v.id, startSeconds: v.start });
    }, 900);
  }
  function startBackground() {
    const host = $('#bg-video');
    clearTimeout(bgState.timer); bgState.token++;
    host.classList.remove('ready');
    if (bgState.player && bgState.player.destroy) { try { bgState.player.destroy(); } catch (e) { } }
    Object.assign(bgState, { player: null, ready: false, playing: false, errors: 0, idx: 0 });
    host.innerHTML = '';
    bgState.list = bgList();
    if (!bgState.list.length) return bgFail();
    const withAudio = !!C.background.useVideoAudio;
    const first = bgState.list[0];
    const params = { autoplay: 1, mute: withAudio ? 0 : 1, controls: 0, start: first.start, cc_load_policy: 0 };
    const f = makeIframe(host, first.id, params);
    withYT(() => {
      bgState.player = new YT.Player(f, {
        events: {
          onReady: (e) => {
            bgState.ready = true;
            noCaptions(e.target);
            if (withAudio) { e.target.unMute(); e.target.setVolume(M.vol); } else e.target.mute();
            e.target.playVideo();
            if (withAudio) {
              // if the game blocks sound until a click: play muted and show the hint
              setTimeout(() => {
                let st = -1; try { st = e.target.getPlayerState(); } catch (_) { }
                if (st !== YT.PlayerState.PLAYING && st !== YT.PlayerState.BUFFERING) {
                  M.needClick = true; M.mutedFallback = true; hint(true); e.target.mute(); e.target.playVideo();
                }
              }, 3000);
            }
          },
          onStateChange: (e) => {
            if (videoMode()) {
              M.playing = e.data === YT.PlayerState.PLAYING;
              if (M.playing) {
                noCaptions(e.target);
                const v = bgState.list[bgState.idx] || {};
                let d = {}; try { d = e.target.getVideoData() || {}; } catch (_) { }
                M.title = v.title || cleanTitle(d.title) || 'Unknown song';
                M.artist = v.artist || (d.author || '').replace(/\s*-\s*Topic$/, '').replace(/VEVO$/i, '');
              }
              musicUI();
            }
            if (e.data === YT.PlayerState.PLAYING && !bgState.playing) {
              bgState.playing = true; bgState.errors = 0;
              if (!withAudio) e.target.mute();
              const token = bgState.token;
              setTimeout(() => { if (token === bgState.token) { host.classList.add('ready'); $('#bg-img').classList.remove('show'); } }, 700); // hides YouTube's title flash
              bgSchedule();
            }
            if (e.data === YT.PlayerState.ENDED) bgNext(1);
          },
          onError: (e) => {
            console.log('[loadscreen] background video error ' + (e && e.data) + ' on ' + (bgState.list[bgState.idx] || {}).id);
            bgState.errors++;
            if (bgState.errors >= bgState.list.length) return bgFail();
            bgState.ready = true; bgNext(1); // skip videos that can't be embedded
          }
        }
      });
    });
  }

  /* ---- music (YouTube + SoundCloud) ---- */
  const M = { list: [], idx: 0, playing: false, title: '', artist: '', art: '', cur: 0, dur: 0, vol: 35, errors: 0, status: '',
    needClick: false, mutedFallback: false, active: null, token: 0, everPlayed: false,
    yt: null, ytReady: false, sc: null, scReady: false, scBound: false };
  M.vol = +(C.music.volume != null ? C.music.volume : 35);
  try { const v = localStorage.getItem('kashhland_ls_vol'); if (v !== null && !EDIT) M.vol = +v; } catch (e) { }

  const isSC = (u) => /(^|\/\/|\.)soundcloud\.com\//i.test(String(u || ''));
  function playlist() {
    const list = (C.music.playlist || [])
      .map((it) => (typeof it === 'string' ? { url: it } : Object.assign({}, it || {})))
      .map((it) => {
        const u = String(it.url || it.id || '').trim();
        if (isSC(u)) return Object.assign(it, { type: 'sc', src: u.split('?')[0].split('#')[0] });
        return Object.assign(it, { type: 'yt', src: ytId(u) });
      })
      .filter((it) => it.src);
    if (C.music.shuffle) for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }
  function musicFail(msg) { M.status = msg; M.playing = false; musicUI(); }
  function hint(show) { $('#unmute-hint').classList.toggle('hidden', !show); }

  // ---------- SoundCloud widget ----------
  let scApi = null;
  function loadScApi() {
    if (scApi) return scApi;
    scApi = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://w.soundcloud.com/player/api.js';
      s.onload = () => res(); s.onerror = () => rej(new Error('sc'));
      document.head.appendChild(s);
    });
    return scApi;
  }
  function scEmbedUrl(url) {
    return 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(url) +
      '&auto_play=true&visual=false&hide_related=true&show_comments=false&show_reposts=false&show_teaser=false&buying=false&sharing=false&download=false';
  }
  function readScSound() {
    if (!M.sc) return;
    M.sc.getCurrentSound((snd) => {
      if (!snd || M.active !== 'sc') return;
      const s = M.list[M.idx] || {};
      M.title = s.title || snd.title || 'Unknown song';
      M.artist = s.artist || (snd.user && snd.user.username) || '';
      if (snd.policy === 'SNIP') M.artist = (M.artist ? M.artist + ' · ' : '') + '30 sec preview only';
      const art = snd.artwork_url || (snd.user && snd.user.avatar_url) || '';
      M.art = art ? art.replace('-large', '-t300x300') : '';
      M.dur = (snd.duration || 0) / 1000;
      musicUI();
    });
  }
  function playSC(track) {
    const host = $('#scm');
    if (M.sc && M.scReady) {
      M.sc._loaded = track.src;
      M.sc.load(track.src, { auto_play: true, visual: false, hide_related: true, show_comments: false, show_reposts: false, show_teaser: false });
      return;
    }
    if (host.querySelector('iframe')) return; // first widget still starting; READY will pick up the current track
    const f = document.createElement('iframe');
    f.setAttribute('allow', 'autoplay; encrypted-media');
    f.setAttribute('frameborder', '0');
    f.src = scEmbedUrl(track.src);
    f.dataset.src = track.src;
    host.appendChild(f);
    loadScApi().then(() => {
      M.sc = window.SC.Widget(f);
      const E = window.SC.Widget.Events;
      M.sc.bind(E.READY, () => {
        M.scReady = true;
        if (M.active !== 'sc') { M.sc.pause(); return; }
        const cur = M.list[M.idx];
        if (cur && cur.type === 'sc' && f.dataset.src !== cur.src && M.sc._loaded !== cur.src) {
          M.sc._loaded = cur.src; return M.sc.load(cur.src, { auto_play: true, visual: false });
        }
        M.sc._loaded = cur && cur.src;
        M.sc.getCurrentSound((snd) => {
          if (M.active !== 'sc') return;
          if (!snd || snd.policy === 'BLOCK' || snd.streamable === false) { console.log('[loadscreen] SoundCloud blocked: ' + (cur && cur.src)); return musicError('sc-blocked'); }
          M.sc.setVolume(M.vol); M.sc.play(); readScSound();
        });
      });
      M.sc.bind(E.PLAY, () => {
        if (M.active !== 'sc') { M.sc.pause(); return; }
        M.playing = true; M.everPlayed = true; M.errors = 0; M.status = ''; M.needClick = false; hint(false);
        M.sc.setVolume(M.vol); readScSound(); musicUI();
      });
      M.sc.bind(E.PAUSE, () => { if (M.active === 'sc') { M.playing = false; musicUI(); } });
      M.sc.bind(E.FINISH, () => { if (M.active === 'sc') musicNext(); });
      M.sc.bind(E.PLAY_PROGRESS, (e) => { if (M.active === 'sc' && e) { M.cur = (e.currentPosition || 0) / 1000; } });
      M.sc.bind(E.ERROR, () => { if (M.active === 'sc') musicError('sc'); });
    }).catch(() => { if (M.active === 'sc') musicError('sc-api'); });
  }

  // ---------- YouTube ----------
  function playYT(track) {
    if (M.yt && M.ytReady) {
      M.yt.loadVideoById(track.src);
      if (!M.mutedFallback) { M.yt.unMute(); M.yt.setVolume(M.vol); }
      return;
    }
    if ($('#ytm').querySelector('iframe')) return; // still starting
    const f = makeIframe($('#ytm'), track.src, { autoplay: 1, controls: 0 });
    withYT(() => {
      M.yt = new YT.Player(f, {
        events: {
          onReady: (e) => {
            M.ytReady = true;
            if (M.active !== 'yt') { e.target.pauseVideo(); return; }
            const cur = M.list[M.idx];
            if (cur && cur.src !== track.src) e.target.loadVideoById(cur.src);
            e.target.unMute(); e.target.setVolume(M.vol); e.target.playVideo();
          },
          onStateChange: (e) => {
            if (M.active !== 'yt') { if (e.data === YT.PlayerState.PLAYING) e.target.pauseVideo(); return; }
            M.playing = e.data === YT.PlayerState.PLAYING;
            if (M.playing) {
              if (!M.mutedFallback) M.everPlayed = true;
              M.errors = 0; M.status = '';
              const s = M.list[M.idx] || {};
              let d = {}; try { d = e.target.getVideoData() || {}; } catch (_) { }
              M.title = s.title || d.title || 'Unknown song';
              M.artist = s.artist || (d.author || '').replace(/\s*-\s*Topic$/, '').replace(/VEVO$/i, '');
              if (!M.mutedFallback) { M.needClick = false; hint(false); }
            }
            if (e.data === YT.PlayerState.ENDED) musicNext();
            musicUI();
          },
          onError: (e) => { if (M.active === 'yt') musicError('yt', e && e.data); }
        }
      });
    });
  }

  // ---------- shared controls ----------
  function musicError(kind, code) {
    M.errors++;
    console.log('[loadscreen] music error ' + kind + ' ' + (code || '') + ' on ' + ((M.list[M.idx] || {}).src));
    if (M.errors >= M.list.length) {
      let why = 'Songs can’t play here';
      if (kind === 'sc' || kind === 'sc-api' || kind === 'sc-blocked') why = kind === 'sc-api' ? 'Could not reach SoundCloud' : 'SoundCloud songs blocked on other sites';
      else if (code === 101 || code === 150) why = 'Video owner blocked embedding (error ' + code + ')';
      else if (code === 100) why = 'Video not found / private (error 100)';
      else if (code === 2) why = 'Bad YouTube link (error 2)';
      else if (code) why = 'YouTube blocked this page (error ' + code + ')';
      return musicFail(why);
    }
    setTimeout(musicNext, 800);
  }
  function pauseOthers(type) {
    try { if (type !== 'yt' && M.yt && M.ytReady) M.yt.pauseVideo(); } catch (e) { }
    try { if (type !== 'sc' && M.sc && M.scReady) M.sc.pause(); } catch (e) { }
  }
  function musicLoad(i) {
    if (!M.list.length) return;
    M.idx = (i + M.list.length) % M.list.length;
    const t = M.list[M.idx];
    const token = ++M.token;
    M.active = t.type; M.playing = false;
    M.title = t.title || ''; M.artist = t.artist || ''; M.art = ''; M.cur = 0; M.dur = 0;
    pauseOthers(t.type);
    if (t.type === 'sc') playSC(t); else playYT(t);
    musicUI();
    // if the browser blocks sound until a click, show the hint
    setTimeout(() => {
      if (token !== M.token || M.playing || M.status) return;
      if (M.everPlayed) { console.log('[loadscreen] song never started, skipping: ' + t.src); return musicError(t.type === 'sc' ? 'sc-blocked' : 'yt'); }
      M.needClick = true; hint(true);
      if (t.type === 'yt' && M.yt && M.ytReady) { M.mutedFallback = true; M.yt.mute(); M.yt.playVideo(); }
    }, 3000);
  }
  function startMusic() {
    try { if (M.yt && M.yt.destroy) M.yt.destroy(); } catch (e) { }
    const host = $('#yt-music-host');
    host.innerHTML = '<div id="ytm"></div><div id="scm"></div>';
    Object.assign(M, { yt: null, ytReady: false, sc: null, scReady: false, playing: false, errors: 0, status: '', needClick: false,
      mutedFallback: false, active: null, idx: 0, title: '', artist: '', art: '', cur: 0, dur: 0 });
    M.token++; hint(false);
    M.list = playlist();
    if (videoMode()) { M.active = 'bg'; M.status = ''; const v = bgState.list[bgState.idx] || {}; M.title = v.title || ''; M.artist = v.artist || ''; musicUI(); return; }
    if (!C.music.enabled) return musicFail('Music off');
    if (!M.list.length) return musicFail(EDIT ? 'Add YouTube or SoundCloud links in the Music section' : 'No songs added');
    musicLoad(0);
  }
  function musicNext() { if (M.active === 'bg') return bgNext(1); musicLoad(M.idx + 1); }
  function musicSeek(sec) {
    if (M.active === 'bg' && bgState.player && bgState.ready) bgState.player.seekTo(sec, true);
    if (M.active === 'yt' && M.yt && M.ytReady) M.yt.seekTo(sec, true);
    if (M.active === 'sc' && M.sc && M.scReady) M.sc.seekTo(sec * 1000);
  }
  const musicPrev = () => (M.cur > 4 ? musicSeek(0) : M.active === 'bg' ? bgNext(-1) : musicLoad(M.idx - 1));
  function musicSetVol(v) {
    M.vol = v;
    if (M.yt && M.ytReady && !M.mutedFallback) { M.yt.unMute(); M.yt.setVolume(v); }
    if (M.sc && M.scReady) M.sc.setVolume(v);
    if (M.active === 'bg' && bgState.player && bgState.ready && !M.mutedFallback) { bgState.player.unMute(); bgState.player.setVolume(v); }
  }
  function unmuteNow() {
    if (!M.needClick) return;
    M.needClick = false; hint(false);
    if (M.active === 'bg') {
      M.mutedFallback = false;
      if (bgState.player && bgState.ready) { bgState.player.unMute(); bgState.player.setVolume(M.vol); bgState.player.playVideo(); }
      return;
    }
    const token = M.token;
    setTimeout(() => { if (token === M.token && !M.playing && !M.status) musicError(M.active === 'sc' ? 'sc-blocked' : 'yt'); }, 6000);
    if (M.active === 'yt' && M.yt && M.ytReady) { M.mutedFallback = false; M.yt.unMute(); M.yt.setVolume(M.vol); M.yt.playVideo(); }
    if (M.active === 'sc' && M.sc && M.scReady) { M.sc.setVolume(M.vol); M.sc.play(); }
  }
  function musicToggle() {
    if (M.needClick) return unmuteNow();
    if (M.active === 'bg' && bgState.player && bgState.ready) return M.playing ? bgState.player.pauseVideo() : bgState.player.playVideo();
    if (M.active === 'yt' && M.yt && M.ytReady) M.playing ? M.yt.pauseVideo() : M.yt.playVideo();
    if (M.active === 'sc' && M.sc && M.scReady) M.playing ? M.sc.pause() : M.sc.play();
  }
  document.addEventListener('pointerdown', () => { if (!EDIT) unmuteNow(); }, true);

  function musicUI() {
    const card = $('.music', stage); if (!card) return;
    const bv = M.active === 'bg' ? bgState.list[bgState.idx] : null;
    const s = bv ? { type: 'yt', src: bv.id } : M.list[M.idx];
    const thumb = $('.mp-thumb', card);
    const src = !s ? '' : s.type === 'yt' ? `https://i.ytimg.com/vi/${s.src}/mqdefault.jpg` : M.art;
    const img = src ? `url("${src}")` : '';
    if (thumb.dataset.img !== img) { thumb.dataset.img = img; thumb.style.backgroundImage = img; thumb.classList.toggle('has-img', !!img); }
    $('.mp-title', card).textContent = M.status || M.title || (s ? 'Loading…' : 'No music');
    $('.mp-artist', card).textContent = M.status ? '' : (M.artist || ' ');
    $('.mp-btn.play', card).innerHTML = M.playing && !M.needClick ? ICON.pause : ICON.play;
    $('.mp-cur', card).textContent = fmt(M.cur);
    $('.mp-dur', card).textContent = fmt(M.dur);
    $('.mp-fill', card).style.width = (M.dur ? clamp(M.cur / M.dur, 0, 1) * 100 : 0) + '%';
    const vol = $('.mp-vol', card); if (document.activeElement !== vol) vol.value = M.vol;
  }
  setInterval(() => {
    if (M.active === 'bg' && bgState.player && bgState.ready && bgState.player.getCurrentTime) {
      try { M.cur = bgState.player.getCurrentTime() || 0; M.dur = bgState.player.getDuration() || 0; } catch (e) { }
    }
    if (M.active === 'yt' && M.yt && M.ytReady && M.yt.getCurrentTime) {
      try { M.cur = M.yt.getCurrentTime() || 0; M.dur = M.yt.getDuration() || 0; } catch (e) { }
    }
    if (M.active === 'sc' && M.sc && M.scReady && !M.dur) M.sc.getDuration((d) => { M.dur = (d || 0) / 1000; });
    musicUI();
  }, 500);

  /* ============================ particles ============================ */
  const cvs = $('#fx'), ctx = cvs.getContext('2d');
  let parts = [], fxOn = false, fxKey = '';
  function resize() { cvs.width = innerWidth; cvs.height = innerHeight; }
  addEventListener('resize', resize); resize();
  function startParticles() {
    const p = C.particles || {};
    const key = [p.enabled, p.type, p.color, p.count].join('|');
    if (key === fxKey) return; fxKey = key;
    fxOn = !!p.enabled;
    parts = [];
    if (!fxOn) { ctx.clearRect(0, 0, cvs.width, cvs.height); return; }
    for (let i = 0; i < (+p.count || 60); i++) parts.push(newPart(true));
  }
  function newPart(anyY) {
    return { x: Math.random() * cvs.width, y: anyY ? Math.random() * cvs.height : -10, r: Math.random() * 2.2 + 0.6,
      vy: Math.random() * 0.6 + 0.2, vx: Math.random() * 0.4 - 0.2, a: Math.random(), t: Math.random() * Math.PI * 2 };
  }
  (function fx() {
    if (fxOn) {
      const p = C.particles; const snow = p.type === 'snow';
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = snow ? 0 : 8;
      for (let i = 0; i < parts.length; i++) {
        const q = parts[i];
        q.t += 0.02;
        q.y += snow ? q.vy * 1.6 : -q.vy * 0.5;
        q.x += q.vx + Math.sin(q.t) * 0.3;
        if (q.y > cvs.height + 10) parts[i] = newPart(false);
        if (q.y < -10) { parts[i] = newPart(true); parts[i].y = cvs.height + 5; }
        ctx.globalAlpha = snow ? 0.75 : 0.25 + 0.6 * Math.abs(Math.sin(q.t * 1.5 + q.a * 6));
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(fx);
  })();

  /* ============================ EDITOR ============================ */
  let selected = null;

  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(C)); } catch (e) { } }

  function initEditor() {
    document.body.classList.add('edit');
    const ed = document.createElement('div'); ed.id = 'editor';
    document.body.appendChild(ed);
    const tg = document.createElement('button'); tg.id = 'ed-toggle'; tg.textContent = 'Hide editor ▸';
    tg.onclick = () => { const c = document.body.classList.toggle('collapsed'); tg.textContent = c ? '◂ Show editor' : 'Hide editor ▸'; };
    document.body.appendChild(tg);
    buildEditor();

    // ---- drag / scale panels ----
    let drag = null;
    stage.addEventListener('pointerdown', (e) => {
      const p = e.target.closest('.panel-wrap');
      if (!p) { select(null); return; }
      e.preventDefault();
      select(p.dataset.panel);
      const L = C.layout[p.dataset.panel];
      drag = { el: p, L, sx: e.clientX, sy: e.clientY, ox: L.x, oy: L.y };
      p.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag) return;
      let nx = drag.ox + ((e.clientX - drag.sx) / innerWidth) * 100;
      let ny = drag.oy + ((e.clientY - drag.sy) / innerHeight) * 100;
      const snapX = Math.abs(nx - 50) < 0.8, snapY = Math.abs(ny - 50) < 0.8;
      if (snapX) nx = 50; if (snapY) ny = 50;
      $('#guide-v').classList.toggle('show', snapX);
      $('#guide-h').classList.toggle('show', snapY);
      drag.L.x = Math.round(clamp(nx, 0, 100) * 10) / 10;
      drag.L.y = Math.round(clamp(ny, 0, 100) * 10) / 10;
      placePanel(drag.el, drag.L);
      selInfo();
    });
    const end = () => { if (!drag) return; drag = null; save(); $('#guide-v').classList.remove('show'); $('#guide-h').classList.remove('show'); };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('wheel', (e) => {
      const p = e.target.closest('.panel-wrap'); if (!p) return;
      e.preventDefault();
      select(p.dataset.panel);
      const L = C.layout[p.dataset.panel];
      L.scale = Math.round(clamp(L.scale + (e.deltaY < 0 ? 0.05 : -0.05), 0.3, 3) * 100) / 100;
      placePanel(p, L); tagText(p); selInfo(); save();
    }, { passive: false });
    window.addEventListener('keydown', (e) => {
      if (!selected || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      const L = C.layout[selected]; const st = e.shiftKey ? 1 : 0.2;
      const mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
      if (!mv) return;
      e.preventDefault();
      L.x = Math.round((L.x + mv[0]) * 10) / 10; L.y = Math.round((L.y + mv[1]) * 10) / 10;
      const p = stage.querySelector(`[data-panel="${selected}"]`); if (p) placePanel(p, L);
      selInfo(); save();
    });
  }

  function tagText(p) { const t = $('.tag', p); if (t) t.textContent = `${PANELS[p.dataset.panel].label} · ${Math.round(C.layout[p.dataset.panel].scale * 100)}%`; }
  function select(key) {
    selected = key;
    stage.querySelectorAll('.panel-wrap').forEach((p) => p.classList.toggle('selected', p.dataset.panel === key));
    selInfo();
  }
  function selInfo() {
    const box = $('#sel-info'); if (!box) return;
    if (!selected) { box.innerHTML = 'Click a panel to select it.'; return; }
    const L = C.layout[selected];
    box.innerHTML = `<b style="color:#fff">${PANELS[selected].label}</b><br>X ${L.x}% · Y ${L.y}% · Size ${Math.round(L.scale * 100)}%` +
      `<div class="btns" style="margin-top:8px"><button class="small" data-sel="center">Center horizontally</button><button class="small" data-sel="size1">Reset size</button></div>`;
  }

  // ---- control builders ----
  const row = (label, input) => `<div class="row"><label>${label}</label>${input}</div>`;
  const txt = (label, path) => row(label, `<input type="text" data-path="${path}" value="${esc(getPath(C, path))}">`);
  const col = (label, path) => row(label, `<input type="color" data-path="${path}" value="${esc(getPath(C, path))}">`);
  const num = (label, path, min, max, step) => row(label, `<div class="rng"><input type="range" data-path="${path}" data-num min="${min}" max="${max}" step="${step}" value="${getPath(C, path)}"><span>${getPath(C, path)}</span></div>`);
  const chk = (label, path) => `<label class="chk"><input type="checkbox" data-path="${path}" ${getPath(C, path) ? 'checked' : ''}>${label}</label>`;
  const sel = (label, path, opts) => row(label, `<select data-path="${path}" ${typeof getPath(C, path) === 'number' ? 'data-num' : ''}>${opts.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(getPath(C, path)) === String(v) ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`);

  function buildEditor() {
    const ed = $('#editor');
    const openState = {}; ed.querySelectorAll('details').forEach((d) => { openState[d.dataset.k] = d.open; });
    const fonts = Object.keys(FONT_WEIGHTS);
    const fontOpts = fonts.includes(C.title.font) ? fonts : fonts.concat([C.title.font]);
    const uiFonts = fonts.includes(C.theme.uiFont) ? fonts : fonts.concat([C.theme.uiFont]);
    const songs = (C.music.playlist || []).map((s) => (typeof s === 'string' ? s : s.url || s.id)).join('\n');
    const sec = (k, title, body, open) => `<details data-k="${k}" ${(openState[k] !== undefined ? openState[k] : open) ? 'open' : ''}><summary>${title}</summary>${body}</details>`;

    ed.innerHTML =
      `<div class="ed-head"><h1>KashhLand Loadscreen Editor</h1><p>Drag panels to move · scroll on a panel to resize · arrow keys nudge (Shift = bigger steps)</p></div>` +
      `<div class="ed-body">` +
      `<div class="sel-info" id="sel-info"></div>` +

      sec('title', 'Big Name (center title)',
        chk('Fill the name as the city loads', 'title.fillOnLoad') +
        sel('Fill direction', 'title.fillDirection', [['left', 'Left → right'], ['right', 'Right → left'], ['up', 'Bottom → top'], ['down', 'Top → bottom']]) +
        `<div class="hint">With “fill as it loads” on, the name starts as an outline in each part’s color and fills in with the loading %. With it off, each part uses its own Filled/Outline setting.</div>` +
        (C.title.parts || []).map((p, i) =>
          `<div class="part"><input type="text" data-path="title.parts.${i}.text" value="${esc(p.text)}">` +
          `<select data-path="title.parts.${i}.style"><option value="fill" ${p.style === 'fill' ? 'selected' : ''}>Filled</option><option value="outline" ${p.style === 'outline' ? 'selected' : ''}>Outline</option></select>` +
          `<input type="color" data-path="title.parts.${i}.color" value="${esc(p.color)}"><button class="small" data-del-part="${i}">✕</button></div>`).join('') +
        `<button class="small" data-add-part>+ Add text part</button>` +
        sel('Font', 'title.font', fontOpts) +
        txt('Custom font', 'title.font') +
        num('Size (vw)', 'title.size', 2, 22, 0.1) +
        sel('Thickness', 'title.weight', [[400, 'Regular'], [600, 'Semi bold'], [700, 'Bold'], [800, 'Extra bold'], [900, 'Black']]) +
        num('Letter spacing', 'title.letterSpacing', -0.1, 0.5, 0.01) +
        num('Outline width', 'title.outlineWidth', 1, 10, 0.5) +
        chk('Glow', 'title.glow.enabled') + col('Glow color', 'title.glow.color') + num('Glow strength', 'title.glow.strength', 0, 80, 1) +
        txt('Subtitle', 'title.subtitle.text') + col('Subtitle color', 'title.subtitle.color') + num('Subtitle size', 'title.subtitle.size', 0.8, 5, 0.1), true) +

      sec('theme', 'Colors & Font',
        col('Accent', 'theme.accent') + col('Text', 'theme.text') + col('Panel color', 'theme.panelColor') +
        num('Panel opacity', 'theme.panelOpacity', 0, 1, 0.01) + sel('Panel font', 'theme.uiFont', uiFonts)) +

      sec('bg', 'Background Video (YouTube)',
        `<div class="hint">Paste a YouTube link. Video/music may not play when you open this file straight from your PC — they play in game.</div>` +
        `<div class="hint">One YouTube link per line — add as many as you want, it cycles through them. Add ?t=30 to a link to start that one at 30 seconds.</div>` +
        `<div class="row full"><textarea data-path="background.videos" data-lines placeholder="https://www.youtube.com/watch?v=...">${esc(bgList.raw())}</textarea></div>` +
        row('Switch every', `<input type="number" min="0" data-path="background.switchEvery" data-num value="${C.background.switchEvery || 0}">`) +
        `<div class="hint">Seconds before switching to the next video. 0 = play each video all the way through.</div>` +
        chk('Shuffle videos', 'background.shuffle') +
        row('Default start (sec)', `<input type="number" min="0" data-path="background.start" data-num value="${C.background.start || 0}">`) +
        num('Darken', 'background.overlay', 0, 1, 0.01) + num('Blur', 'background.blur', 0, 20, 1) +
        txt('Backup image', 'background.fallbackImage') + chk('Use the video’s own sound (turns music off)', 'background.useVideoAudio') +
        chk('Particles', 'particles.enabled') + sel('Particle type', 'particles.type', [['sparkle', 'Sparkles'], ['snow', 'Snow']]) +
        col('Particle color', 'particles.color') + num('Particle amount', 'particles.count', 10, 250, 5)) +

      sec('music', 'Music (SoundCloud / YouTube)',
        `<div class="hint">One link per line — SoundCloud (no ads) or YouTube, you can mix them. Use the full soundcloud.com/artist/song link. Players can skip, pause and change volume.</div>` +
        `<div class="row full"><textarea data-path="music.playlist" data-lines placeholder="https://soundcloud.com/artist/song">${esc(songs)}</textarea></div>` +
        chk('Music on', 'music.enabled') + chk('Shuffle', 'music.shuffle') + num('Start volume', 'music.volume', 0, 100, 1)) +

      sec('loading', 'Loading Bar & Text',
        txt('Card label', 'loading.label') + txt('Bottom bar name', 'serverName') +
        num('Bottom bar width', 'loading.barWidth', 10, 100, 1) + chk('Show players online', 'loading.showPlayers') +
        `<div class="row full"><label>Rotating loading messages (one per line)</label><textarea data-path="loading.messages" data-lines>${esc((C.loading.messages || []).join('\n'))}</textarea></div>` +
        `<div class="row full"><label>Welcome text</label><textarea data-path="intro.text">${esc(C.intro.text)}</textarea></div>` +
        chk('Show “Welcome, name”', 'intro.showWelcome')) +

      sec('panels', 'Show / Hide Panels',
        Object.keys(PANELS).map((k) => chk(PANELS[k].label, `layout.${k}.visible`)).join('') +
        `<div class="hint">Team members, rules and buttons are edited under Advanced.</div>` +
        `<button class="small" data-reset-layout>Reset all positions</button>`, true) +

      sec('adv', 'Advanced (everything)',
        `<div class="hint">Full config — edit team names, rules, buttons, logo, then press Apply.</div>` +
        `<div class="row full"><textarea id="adv-json" style="min-height:260px">${esc(JSON.stringify(C, null, 2))}</textarea></div>` +
        `<button class="small" data-apply-json>Apply</button>`) +

      `</div><div class="ed-foot"><button class="primary" data-download>⬇ Download config.js</button>` +
      `<div class="btns"><button data-preview>Preview (hide editor)</button><button data-discard>Undo all edits</button></div></div>`;

    selInfo();
  }

  const bgPaths = /^background\.(youtube|videos|start|switchEvery|shuffle|useVideoAudio)$/;
  function onEdit(e) {
    const t = e.target; const path = t.dataset && t.dataset.path; if (!path) return;
    let v;
    if (t.type === 'checkbox') v = t.checked;
    else if (t.hasAttribute('data-lines')) v = t.value.split('\n').map((s) => s.trim()).filter(Boolean);
    else if (t.hasAttribute('data-num')) v = +t.value;
    else v = t.value;
    if (path === 'background.videos') {
      C.background.youtube = ''; // the list replaces the old single link
      const oldV = (C.background.videos || []).filter((x) => x && typeof x === 'object');
      v = v.map((u) => oldV.find((o) => String(o.url || o.id).trim() === u) || u);
    }
    if (path === 'music.playlist') {
      // keep custom titles for links that are still in the list
      const old = (C.music.playlist || []).filter((x) => typeof x === 'object');
      v = v.map((u) => old.find((o) => String(o.url || o.id).trim() === u) || u);
    }
    setPath(C, path, v);
    if (t.type === 'range') { const sp = t.parentNode.querySelector('span'); if (sp) sp.textContent = v; }
    save();
    render();
    if (e.type === 'change') {
      if (bgPaths.test(path)) { startBackground(); startMusic(); }
      if (/^music\./.test(path)) startMusic();
      if (path === 'title.font' || path === 'theme.uiFont') buildEditor();
      const adv = $('#adv-json'); if (adv) adv.value = JSON.stringify(C, null, 2);
    }
  }

  function download() {
    const out = '/* KashhLand RP loading screen config — made with the editor on ' + new Date().toLocaleString() + '\n' +
      '   Replace html/config.js with this file, then restart the resource (or the server). */\n' +
      'window.CONFIG = ' + JSON.stringify(C, null, 2) + ';\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out], { type: 'text/javascript' }));
    a.download = 'config.js';
    document.body.appendChild(a); a.click(); a.remove();
    toast('Downloaded config.js — replace html/config.js with it');
  }

  if (EDIT) {
    document.addEventListener('input', (e) => { if (e.target.closest('#editor') && e.target.dataset.path && !bgPaths.test(e.target.dataset.path) && e.target.dataset.path !== 'music.playlist' && !(e.target.dataset.path === 'title.font' && e.target.type === 'text')) onEdit(e); });
    document.addEventListener('change', (e) => { if (e.target.closest('#editor')) onEdit(e); });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('#editor button'); if (!b) return;
      if (b.hasAttribute('data-download')) download();
      else if (b.hasAttribute('data-add-part')) { C.title.parts.push({ text: 'NEW', style: 'fill', color: C.theme.accent }); save(); render(); buildEditor(); }
      else if (b.hasAttribute('data-del-part')) { C.title.parts.splice(+b.dataset.delPart, 1); save(); render(); buildEditor(); }
      else if (b.hasAttribute('data-reset-layout')) { C.layout = clone(DEFAULT.layout); save(); render(); buildEditor(); }
      else if (b.hasAttribute('data-preview')) $('#ed-toggle').click();
      else if (b.hasAttribute('data-discard')) {
        if (!confirm('Throw away all edits and go back to config.js?')) return;
        try { localStorage.removeItem(SAVE_KEY); } catch (_) { }
        C = clone(DEFAULT); render(); buildEditor(); startBackground(); startMusic();
      } else if (b.hasAttribute('data-apply-json')) {
        try { C = merge(clone(DEFAULT), JSON.parse($('#adv-json').value)); save(); render(); buildEditor(); startBackground(); startMusic(); toast('Applied'); }
        catch (err) { toast('That JSON has a mistake: ' + err.message); }
      } else if (b.dataset.sel && selected) {
        const L = C.layout[selected];
        if (b.dataset.sel === 'center') L.x = 50; else L.scale = 1;
        save(); render(); select(selected);
      }
    });
  }

  /* ============================ boot ============================ */
  loadFont('Poppins');
  render();
  if (EDIT) initEditor();
  startBackground();
  startMusic();
})();
