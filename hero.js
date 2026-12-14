// ------------------------------------------------------------
// HERO: the splash screen (pick an avatar and name it), the theme that goes
// with the avatar, the scoreboard badge, and the companion who pops up to
// cheer during a round.
// ------------------------------------------------------------
(function (root) {
  const MAX_NAME = 10;
  const STORE_KEY = 'boggleHero';

  const cfg = {
    cheerMinMs: 14000,   // random cheer every 14-26 s while a round is running
    cheerMaxMs: 26000,
    showMs: 3600,        // how long a line stays up
    minGapMs: 6000      // never talk more often than this (except for must-say moments)
  };

  let hero = null;            // { avatar, name }
  let onConfirm = null;
  let pendingAvatar = null;   // selection on the splash, before confirming
  let cheerTimer = null;
  let hideTimer = null;
  let lastSpokeAt = 0;
  let lastLine = '';
  let roundOn = false;

  const $ = (id) => document.getElementById(id);
  const body = document.body;

  // ---------- helpers ----------

  function clampName(s) {
    // Count by code points so an emoji is one character, and strip control characters.
    return Array.from(String(s).replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, MAX_NAME).join('');
  }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(hero)); } catch (e) { /* ignore */ }
  }
  function load() {
    try {
      const h = JSON.parse(localStorage.getItem(STORE_KEY));
      if (h && root.Avatars.get(h.avatar) && typeof h.name === 'string' && h.name.trim()) {
        return { avatar: h.avatar, name: clampName(h.name.trim()) };
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  const reduceMotion = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- theme + scene ----------

  function applyTheme(id) {
    if (body.dataset.theme === id) return;
    body.dataset.theme = id;
    const host = $('scene');
    if (!host || !root.Scenes) return;
    const holder = document.createElement('div');
    holder.innerHTML = root.Scenes.html(id);
    const next = holder.firstElementChild;
    const old = Array.from(host.children);
    host.appendChild(next);
    requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('in')));
    old.forEach(o => {
      o.classList.remove('in');
      setTimeout(() => o.remove(), reduceMotion() ? 50 : 900);
    });
  }

  // ---------- badge + companion art ----------

  function renderHero() {
    if (!hero) return;
    applyTheme(hero.avatar);
    const badgeAv = $('badgeAvatar');
    if (badgeAv) badgeAv.innerHTML = root.Avatars.svg(hero.avatar, 'av');
    const badgeName = $('badgeName');
    if (badgeName) badgeName.textContent = hero.name;      // textContent: names are never parsed as HTML
    const comp = $('companionArt');
    if (comp) comp.innerHTML = root.Avatars.svg(hero.avatar, 'av');
  }

  // ---------- splash ----------

  function buildSplash() {
    const picker = $('avatarPicker');
    picker.innerHTML = '';
    root.Avatars.list.forEach((a, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'avatar-option';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', 'false');
      b.dataset.avatar = a.id;
      b.tabIndex = i === 0 ? 0 : -1;
      b.innerHTML = root.Avatars.svg(a.id, 'av') + `<span>${a.label}</span>`;
      b.addEventListener('click', () => selectAvatar(a.id, true));
      picker.appendChild(b);
    });

    picker.addEventListener('keydown', (e) => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      const opts = Array.from(picker.querySelectorAll('.avatar-option'));
      const cur = Math.max(0, opts.findIndex(o => o.dataset.avatar === pendingAvatar));
      const next = opts[(cur + keys[e.key] + opts.length) % opts.length];
      selectAvatar(next.dataset.avatar, true);
      next.focus();
    });

    const input = $('nameInput');
    input.maxLength = MAX_NAME;
    input.addEventListener('input', () => {
      const clean = clampName(input.value);
      if (clean !== input.value) input.value = clean;
      updateSplash();
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') confirm(); });

    $('splashBtn').addEventListener('click', confirm);
    $('splashCancel').addEventListener('click', () => {
      if (!hero) return;
      applyTheme(hero.avatar);
      closeSplash();
    });
  }

  function selectAvatar(id, preview) {
    pendingAvatar = id;
    const opts = document.querySelectorAll('.avatar-option');
    opts.forEach(o => {
      const on = o.dataset.avatar === id;
      o.classList.toggle('selected', on);
      o.setAttribute('aria-checked', on ? 'true' : 'false');
      o.tabIndex = on || (!id && o === opts[0]) ? 0 : -1;
    });
    const input = $('nameInput');
    const a = root.Avatars.get(id);
    input.placeholder = a ? `e.g. ${a.placeholder}` : 'Name your hero';
    if (!id) pendingAvatar = null;
    if (preview) applyTheme(id);       // the whole page re-themes as you choose
    updateSplash();
  }

  function updateSplash() {
    const input = $('nameInput');
    const name = input.value.trim();
    const count = Array.from(input.value).length;
    const counter = $('nameCount');
    counter.textContent = `${count}/${MAX_NAME}`;
    counter.classList.toggle('full', count >= MAX_NAME);

    const ok = !!pendingAvatar && !!name;
    $('splashBtn').disabled = !ok;
    $('splashHint').textContent = !pendingAvatar ? 'Pick a hero to continue'
      : !name ? 'Give your hero a name' : '';
  }

  function confirm() {
    const name = clampName($('nameInput').value.trim());
    if (!pendingAvatar || !name) { updateSplash(); return; }
    hero = { avatar: pendingAvatar, name };
    save();
    renderHero();
    closeSplash();
    if (onConfirm) onConfirm(hero);
  }

  function closeSplash() {
    body.classList.remove('splash-open');
    $('splash').setAttribute('aria-hidden', 'true');
  }

  function open() {
    body.classList.add('splash-open');
    $('splash').setAttribute('aria-hidden', 'false');
    stopRound();
    hideNow();
    $('nameInput').value = hero ? hero.name : '';
    $('splashCancel').hidden = !hero;
    // Never preselect: the player is asked to choose a hero every time the splash opens.
    selectAvatar(null, false);
    updateSplash();
    const first = document.querySelector('.avatar-option');
    if (first) first.focus();
  }

  // ---------- companion ----------

  function pick(kind) {
    const lines = (root.Avatars.sayings[hero.avatar] || {})[kind] || [];
    if (!lines.length) return null;
    // Avoid saying the same thing twice in a row
    for (let i = 0; i < 6; i++) {
      const l = lines[Math.floor(Math.random() * lines.length)];
      if (l !== lastLine || lines.length === 1) return l;
    }
    return lines[0];
  }

  function hideNow() {
    clearTimeout(hideTimer);
    const c = $('companion');
    if (!c) return;
    c.classList.remove('show', 'cheering');
  }

  // say(kind, {score, force, hold})
  // Returns true if the line was shown. Unforced lines are skipped if the hero spoke recently.
  function say(kind, opts) {
    opts = opts || {};
    if (!hero || body.classList.contains('splash-open')) return false;
    const now = Date.now();
    if (!opts.force && now - lastSpokeAt < cfg.minGapMs) return false;
    const raw = pick(kind);
    if (!raw) return false;
    const text = raw.replace(/\{name\}/g, hero.name).replace(/\{score\}/g, String(opts.score != null ? opts.score : ''));
    lastSpokeAt = now;
    lastLine = raw;

    const c = $('companion');
    $('companionText').textContent = text;
    $('companionLive').textContent = text;       // screen readers hear it too
    c.classList.remove('cheering');
    void c.offsetWidth;                          // restart the hop animation
    c.classList.add('show', 'cheering');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => c.classList.remove('show', 'cheering'), opts.hold || cfg.showMs);
    return true;
  }

  function scheduleCheer() {
    clearTimeout(cheerTimer);
    if (!roundOn) return;
    const wait = cfg.cheerMinMs + Math.random() * (cfg.cheerMaxMs - cfg.cheerMinMs);
    cheerTimer = setTimeout(() => {
      if (roundOn) say('cheer');
      scheduleCheer();
    }, wait);
  }

  function beginRound() {
    roundOn = true;
    lastSpokeAt = 0;
    say('start', { force: true });
    scheduleCheer();
  }

  function stopRound() {
    roundOn = false;
    clearTimeout(cheerTimer);
  }

  function endRound(score) {
    stopRound();
    say(score > 0 ? 'endGood' : 'endNone', { score, force: true, hold: 6000 });
  }

  // ---------- init ----------

  function init(confirmCb) {
    onConfirm = confirmCb;
    buildSplash();
    hero = load();
    if (hero) renderHero();
    open();       // always greet with the splash; a saved hero is pre-selected so it's one click
  }

  root.Hero = {
    MAX_NAME, cfg, init, open, say, beginRound, endRound, stopRound,
    get: () => hero
  };
})(window);
