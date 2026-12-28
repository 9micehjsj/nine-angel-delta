/* ======================================================================
   VIPERR.DELTA // APP.JS v7 (UNIFIED ENGINE + SOUND DECK + VAULT + 3D)
   ====================================================================== */
const byId = (id) => document.getElementById(id);
const setText = (id, val) => { const el = byId(id); if (el) el.textContent = val; };
const setHref = (id, val) => { const el = byId(id); if (el) el.href = val; };
const onEl = (id, ev, fn) => { const el = byId(id); if (el) el.addEventListener(ev, fn); };

function storageGet(key, fallback = '') {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
function storageSet(key, val) {
  try { localStorage.setItem(key, val); } catch {}
}
function storageRemove(key) {
  try { localStorage.removeItem(key); } catch {}
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeNickClean(raw, fallback = 'Steve') {
  return String(raw || '').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || fallback;
}

/* ======================================================================
   КОНФИГУРАЦИЯ И КАТАЛОГ
   ====================================================================== */
const EVENT_CONFIG = {
  serverIp: 'MC.DELTA-MINE.FUN',
  mcVersion: 'Minecraft Java 1.20.4 – 1.21.x',
  organizerDiscord: '9mice_viperr',
  deltaBankUrl: 'https://delta-mine.fun',
  bankRecipient: 'viperr',
  bankTransferCode: '11105',
  paymentNote: 'Переводите АРы одним переводом на счёт viperr (код: 11105) и ОБЯЗАТЕЛЬНО указывайте тег VPR-xxxx в комментарии.',
  verifyApiUrl: '/api'
};

const ZONES = {
  MAIN_HALL: { key: 'MAIN_HALL', short: 'ЗАЛ', title: 'ОБЫЧНЫЙ ЗАЛ (ТАНЦПОЛ)', floor: '1 ЯРУС · ПЕРЕД СЦЕНОЙ', priceNum: 16, priceText: '16 АР', color: '#38bdf8' },
  SIDE_LEFT: { key: 'SIDE_LEFT', short: 'БОКОВОЙ', title: 'ЛЕВЫЙ БОКОВОЙ', floor: '2 ЯРУС · СЛЕВА', priceNum: 24, priceText: '24 АР', color: '#e11d48' },
  SIDE_RIGHT: { key: 'SIDE_RIGHT', short: 'БОКОВОЙ', title: 'ПРАВЫЙ БОКОВОЙ', floor: '2 ЯРУС · СПРАВА', priceNum: 24, priceText: '24 АР', color: '#e11d48' },
  VIP: { key: 'VIP', short: 'VIP', title: 'VIP ЛОЖА', floor: '2 ЯРУС · ПО ЦЕНТРУ', priceNum: 32, priceText: '32 АР', color: '#f59e0b' }
};

const MERCH_CATALOG = {
  MERCH_HEAD_KAI: { key: 'MERCH_HEAD_KAI', title: 'Голова Kai Angel', priceNum: 10, priceText: '10 АР', desc: 'Коллекционная голова Kai Angel', color: '#38bdf8', icon: 'headKai' },
  MERCH_HEAD_9MICE: { key: 'MERCH_HEAD_9MICE', title: 'Голова 9mice', priceNum: 10, priceText: '10 АР', desc: 'Коллекционная голова 9mice', color: '#e11d48', icon: 'head9mice' },
  MERCH_SHIELD_RR: { key: 'MERCH_SHIELD_RR', title: 'Щит с узором RR', priceNum: 10, priceText: '10 АР', desc: 'Кастомный щит с эмблемой RR', color: '#e4e4e7', icon: 'shield' },
  MERCH_SIGN: { key: 'MERCH_SIGN', title: 'Роспись', priceNum: 8, priceText: '8 АР', desc: 'Именная роспись (укажи пожелание)', color: '#f59e0b', icon: 'sign' },
  MERCH_VINYL: { key: 'MERCH_VINYL', title: 'Пластинка с треком Viperr', priceNum: 10, priceText: '10 АР', desc: 'Пластинка с любым треком Kai Angel / 9mice', color: '#38bdf8', icon: 'vinyl' }
};

const PENDING_TTL_MS = 24 * 60 * 1000;
const VAULT_STORAGE_KEY = 'viperr_vault_v1';

let triggerHero3DSurge = () => {};
let update3DTheme = () => {};
let currentSiteTheme = storageGet('viperr_site_theme', 'crimson');
let currentTicketStyle = storageGet('viperr_ticket_style', 'black');
let sfxEnabled = storageGet('viperr_sfx', '1') !== '0';
let sparksEnabled = storageGet('viperr_sparks', '1') !== '0';

function getThemeEyeHex(theme) {
  if (theme === 'diamond' || theme === 'newyear') return 0x38bdf8;
  if (theme === 'chrome') return 0xe4e4e7;
  return 0xff1a40;
}
function getThemeEyeCss(theme) {
  if (theme === 'diamond' || theme === 'newyear') return '#38bdf8';
  if (theme === 'chrome') return '#e4e4e7';
  return '#e11d48';
}

function hydrateEventConfigUI() {
  setText('hudServerIp', EVENT_CONFIG.serverIp);
  setText('bankNickVal', EVENT_CONFIG.bankRecipient);
  setText('bankCodeVal', EVENT_CONFIG.bankTransferCode);
  setText('modalBankTarget', EVENT_CONFIG.bankRecipient);
  setText('modalBankCode', EVENT_CONFIG.bankTransferCode);
  setHref('openDeltaBankBtn', EVENT_CONFIG.deltaBankUrl);
  setText('merchBankTarget', EVENT_CONFIG.bankRecipient);
  setText('merchBankCode', EVENT_CONFIG.bankTransferCode);
  setHref('openMerchDeltaBankBtn', EVENT_CONFIG.deltaBankUrl);
  setText('eventIpVal', EVENT_CONFIG.serverIp);
  setText('eventVersionVal', EVENT_CONFIG.mcVersion);
  setText('eventSupportVal', EVENT_CONFIG.organizerDiscord);
  setText('eventPayRuleVal', EVENT_CONFIG.paymentNote);
}
hydrateEventConfigUI();

/* ======================================================================
   WEB AUDIO SFX (ПРОЦЕДУРНЫЕ ЭФФЕКТЫ БЕЗ ВНЕШНИХ MP3)
   ====================================================================== */
let sharedAudioCtx = null;
function getAudioCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!sharedAudioCtx) {
    try { sharedAudioCtx = new AC(); } catch { return null; }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playSfx(type = 'click') {
  if (!sfxEnabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  try {
    if (type === 'enter') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.55);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(620, now);
      lp.frequency.exponentialRampToValueAtTime(90, now + 0.55);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.connect(lp).connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.62);
    } else if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.06);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'success') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.001, now + idx * 0.07);
        gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.42);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.45);
      });
    } else if (type === 'overload') {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'square';
      osc.frequency.setValueAtTime(92, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.45);
      osc2.frequency.setValueAtTime(185, now);
      osc2.frequency.exponentialRampToValueAtTime(55, now + 0.45);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.5);
      osc2.stop(now + 0.5);
    }
  } catch {}
}

function syncToggleButtonsUI() {
  setText('toggleSfxBtn', sfxEnabled ? 'SFX: ON' : 'SFX: OFF');
  setText('settingsSfxToggle', sfxEnabled ? 'ВКЛ' : 'ВЫКЛ');
  setText('settingsSparksToggle', sparksEnabled ? 'ВКЛ' : 'ВЫКЛ');
}

function setSfxEnabled(val) {
  sfxEnabled = Boolean(val);
  storageSet('viperr_sfx', sfxEnabled ? '1' : '0');
  syncToggleButtonsUI();
  showToast(sfxEnabled ? 'SFX ВКЛЮЧЕНЫ' : 'SFX ВЫКЛЮЧЕНЫ');
  if (sfxEnabled) playSfx('click');
}

function setSparksEnabled(val) {
  sparksEnabled = Boolean(val);
  storageSet('viperr_sparks', sparksEnabled ? '1' : '0');
  syncToggleButtonsUI();
  showToast(sparksEnabled ? 'ИСКРЫ ВКЛЮЧЕНЫ' : 'ИСКРЫ ВЫКЛЮЧЕНЫ');
}

onEl('toggleSfxBtn', 'click', () => setSfxEnabled(!sfxEnabled));
onEl('settingsSfxToggle', 'click', () => setSfxEnabled(!sfxEnabled));
onEl('settingsSparksToggle', 'click', () => setSparksEnabled(!sparksEnabled));
syncToggleButtonsUI();

/* ======================================================================
   ЗАСТАВКА, ПРОГРЕСС-БАР ПРОКРУТКИ И REVEAL-АНИМАЦИИ
   ====================================================================== */
onEl('enterSiteBtn', 'click', () => {
  const pre = byId('preloader');
  if (pre) pre.classList.add('hidden');
  playSfx('enter');
});

const scrollProgressBar = byId('scrollProgressBar');
let scrollTick = false;
window.addEventListener('scroll', () => {
  if (!scrollProgressBar || scrollTick) return;
  scrollTick = true;
  requestAnimationFrame(() => {
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / docH) * 100));
    scrollProgressBar.style.width = pct.toFixed(1) + '%';
    scrollTick = false;
  });
}, { passive: true });

if ('IntersectionObserver' in window) {
  const revealObs = new IntersectionObserver((entries, obs) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach((el) => revealObs.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in-view'));
}

/* ======================================================================
   ТЕМЫ САЙТА, СНЕГ, СТИЛЬ PNG-БИЛЕТА И НАСТРОЙКИ
   ====================================================================== */
const settingsModal = byId('settingsModal');
const snowCanvas = byId('snowCanvas');
const snowCtx = snowCanvas && snowCanvas.getContext ? snowCanvas.getContext('2d') : null;
let snowRaf = null;
let snowflakes = [];

function initSnowflakes() {
  if (!snowCanvas) return;
  snowCanvas.width = window.innerWidth;
  snowCanvas.height = window.innerHeight;
  snowflakes = Array.from({ length: 38 }, () => ({
    x: Math.random() * snowCanvas.width,
    y: Math.random() * snowCanvas.height,
    r: 1.2 + Math.random() * 2.2,
    vy: 0.7 + Math.random() * 1.15,
    vx: (Math.random() - 0.5) * 0.5
  }));
}

function stepSnow() {
  if (!snowCtx || !document.body.classList.contains('theme-newyear')) {
    snowRaf = null;
    return;
  }
  snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
  snowCtx.fillStyle = 'rgba(224, 242, 254, 0.8)';
  for (const s of snowflakes) {
    s.y += s.vy;
    s.x += s.vx;
    if (s.y > snowCanvas.height) { s.y = -4; s.x = Math.random() * snowCanvas.width; }
    if (s.x > snowCanvas.width) s.x = 0;
    if (s.x < 0) s.x = snowCanvas.width;
    snowCtx.beginPath();
    snowCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    snowCtx.fill();
  }
  snowRaf = requestAnimationFrame(stepSnow);
}

function applySiteTheme(theme) {
  const allowed = ['crimson', 'chrome', 'diamond', 'newyear'];
  const next = allowed.includes(theme) ? theme : 'crimson';
  currentSiteTheme = next;
  document.body.classList.remove('theme-chrome', 'theme-diamond', 'theme-newyear');
  if (next === 'chrome') document.body.classList.add('theme-chrome');
  if (next === 'diamond') document.body.classList.add('theme-diamond');
  if (next === 'newyear') {
    document.body.classList.add('theme-newyear');
    initSnowflakes();
    if (snowCtx && !snowRaf) snowRaf = requestAnimationFrame(stepSnow);
  }
  document.querySelectorAll('.setting-card-btn[data-theme]').forEach((b) => {
    b.classList.toggle('active', b.dataset.theme === next);
  });
  storageSet('viperr_site_theme', next);
  update3DTheme(next);
}

function applyTicketStyle(style) {
  const allowed = ['black', 'chrome', 'blood', 'newyear'];
  const next = allowed.includes(style) ? style : 'black';
  currentTicketStyle = next;
  storageSet('viperr_ticket_style', next);
  document.querySelectorAll('.tstyle-btn[data-tstyle], .setting-card-btn[data-tstyle]').forEach((b) => {
    b.classList.toggle('active', b.dataset.tstyle === next);
  });
}

document.querySelectorAll('.setting-card-btn[data-theme]').forEach((btn) => {
  btn.addEventListener('click', () => {
    applySiteTheme(btn.dataset.theme);
    playSfx('click');
    showToast(`ТЕМА: ${btn.dataset.theme.toUpperCase()}`);
  });
});

document.querySelectorAll('.tstyle-btn[data-tstyle], .setting-card-btn[data-tstyle]').forEach((btn) => {
  btn.addEventListener('click', () => {
    applyTicketStyle(btn.dataset.tstyle);
    playSfx('click');
    showToast(`СТИЛЬ БИЛЕТА: ${btn.dataset.tstyle.toUpperCase()}`);
  });
});

onEl('openSettingsBtn', 'click', () => { if (settingsModal) settingsModal.classList.add('open'); playSfx('click'); });
onEl('footerSettingsBtn', 'click', () => { if (settingsModal) settingsModal.classList.add('open'); playSfx('click'); });
onEl('closeSettingsBtn', 'click', () => { if (settingsModal) settingsModal.classList.remove('open'); });
if (settingsModal) {
  settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) settingsModal.classList.remove('open'); });
}

applySiteTheme(currentSiteTheme);
applyTicketStyle(currentTicketStyle);

/* ======================================================================
   TOAST, КОПИРОВАНИЕ И RR OVERLOAD (5× КЛИК ПО ЭМБЛЕМЕ)
   ====================================================================== */
let toastTimer;
function showToast(msg) {
  const t = byId('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

function copyRawText(txt, msg) {
  if (!txt) return;
  playSfx('click');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => showToast(msg)).catch(() => showToast(txt));
  } else {
    showToast(txt);
  }
}

function copyTextValue(elId, msg) {
  const el = byId(elId);
  if (!el) return;
  copyRawText(el.textContent.trim(), msg);
}

onEl('hudCopyIpBtn', 'click', () => copyRawText(EVENT_CONFIG.serverIp, `IP ${EVENT_CONFIG.serverIp} скопирован!`));
onEl('copyEventIpBtn', 'click', () => copyRawText(EVENT_CONFIG.serverIp, `IP ${EVENT_CONFIG.serverIp} скопирован!`));
onEl('copySupportBtn', 'click', () => copyRawText(EVENT_CONFIG.organizerDiscord, `Discord ${EVENT_CONFIG.organizerDiscord} скопирован!`));

let starClicks = 0;
let starResetTimer = null;
function triggerRrOverload(fromEasterEgg = false) {
  document.body.classList.remove('glitch-burst', 'overload-shake');
  void document.body.offsetWidth;
  document.body.classList.add('glitch-burst', 'overload-shake');

  const flash = byId('overloadFlash');
  if (flash) {
    flash.classList.remove('active');
    void flash.offsetWidth;
    flash.classList.add('active');
  }

  setTimeout(() => document.body.classList.remove('glitch-burst', 'overload-shake'), 480);
  triggerHero3DSurge();
  playSfx('overload');
  showToast(fromEasterEgg ? '🩸 RR OVERLOAD ACTIVATED' : '⚡ GLITCH MODE');

  if (fromEasterEgg) {
    printTerm('[SECRET // 5× RR] VIPERR OVERLOAD! Попробуй /stats, /tickets, /theme chrome, /nick или спроси Double R.', 'err');
  }
}

const heroEmblem = byId('heroEmblem');
if (heroEmblem) {
  heroEmblem.addEventListener('click', () => {
    starClicks += 1;
    clearTimeout(starResetTimer);
    starResetTimer = setTimeout(() => { starClicks = 0; }, 2200);
    if (starClicks >= 5) {
      starClicks = 0;
      triggerRrOverload(true);
    } else {
      triggerHero3DSurge();
      playSfx('click');
    }
  });
}
onEl('footerOverloadBtn', 'click', () => triggerRrOverload(true));

/* ======================================================================
   GPU-КУРСОР, БЛИК КАРТОЧЕК, 3D TILT БИЛЕТОВ И ИСКРЫ С ЛИМИТОМ УЗЛОВ
   ====================================================================== */
const cursor = byId('cursor');
const cursorRing = byId('cursorRing');
const isDesktopPointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

let mouseX = -100, mouseY = -100, ringX = -100, ringY = -100;
let heroMouseNormX = 0, heroMouseNormY = 0;
let ringAnimating = false, tiltTicking = false, cursorActivated = false;

function stepRing() {
  if (!cursorRing) { ringAnimating = false; return; }
  ringX += (mouseX - ringX) * 0.22;
  ringY += (mouseY - ringY) * 0.22;
  cursorRing.style.transform = `translate3d(${ringX - 17}px, ${ringY - 17}px, 0)`;
  if (Math.abs(mouseX - ringX) > 0.3 || Math.abs(mouseY - ringY) > 0.3) requestAnimationFrame(stepRing);
  else ringAnimating = false;
}

if (isDesktopPointer && cursor && cursorRing) {
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    heroMouseNormX = (mouseX / Math.max(1, window.innerWidth) - 0.5) * 2;
    heroMouseNormY = (mouseY / Math.max(1, window.innerHeight) - 0.5) * 2;

    if (!cursorActivated) {
      cursorActivated = true;
      ringX = mouseX;
      ringY = mouseY;
      document.body.classList.add('custom-cursor-ready');
    }
    cursor.style.transform = `translate3d(${mouseX - 9}px, ${mouseY - 9}px, 0)`;
    if (!ringAnimating) { ringAnimating = true; requestAnimationFrame(stepRing); }
    if (!tiltTicking && heroEmblem && window.scrollY < window.innerHeight) {
      tiltTicking = true;
      requestAnimationFrame(() => {
        const rx = ((mouseY / window.innerHeight) - 0.5) * -18;
        const ry = ((mouseX / window.innerWidth) - 0.5) * 20;
        heroEmblem.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
        tiltTicking = false;
      });
    }
  }, { passive: true });
}

function bindCursorHover(el) {
  if (!isDesktopPointer || !cursor || !cursorRing || !el) return;
  el.addEventListener('mouseenter', () => { cursor.classList.add('hovering'); cursorRing.classList.add('hovering'); });
  el.addEventListener('mouseleave', () => { cursor.classList.remove('hovering'); cursorRing.classList.remove('hovering'); });
}
document.querySelectorAll('a, button, input, .arena-card, .hero-emblem-card').forEach(bindCursorHover);

document.querySelectorAll('.arena-card, .terminal-wrap, .vibe-deck').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
});

if (isDesktopPointer) {
  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      card.style.transform = `perspective(700px) rotateX(${(-py * 11).toFixed(2)}deg) rotateY(${(px * 13).toFixed(2)}deg)`;
    }, { passive: true });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg)';
    });
  });
}

let activeSparks = 0;
const MAX_ACTIVE_SPARKS = 42;
document.addEventListener('click', (e) => {
  if (!sparksEnabled) return;
  if (e.detail === 0 && e.clientX === 0 && e.clientY === 0) return;
  if (activeSparks >= MAX_ACTIVE_SPARKS) return;

  const cx = e.clientX;
  const cy = e.clientY;
  const frag = document.createDocumentFragment();

  const wave = document.createElement('div');
  wave.className = 'click-shockwave';
  wave.style.setProperty('--sx', cx + 'px');
  wave.style.setProperty('--sy', cy + 'px');
  frag.appendChild(wave);
  setTimeout(() => wave.remove(), 440);

  const count = 12;
  for (let i = 0; i < count; i++) {
    const sp = document.createElement('div');
    sp.className = i % 2 === 0 ? 'click-spark' : 'click-spark neon';
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.34;
    const dist = 42 + Math.random() * 64;
    const len = 12 + Math.random() * 14;
    const dur = 0.42 + Math.random() * 0.16;
    sp.style.setProperty('--sx', cx + 'px');
    sp.style.setProperty('--sy', cy + 'px');
    sp.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
    sp.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(1) + 'px');
    sp.style.setProperty('--ang', ((ang * 180) / Math.PI).toFixed(1) + 'deg');
    sp.style.setProperty('--slen', len.toFixed(1) + 'px');
    sp.style.setProperty('--sdur', dur.toFixed(2) + 's');
    activeSparks += 1;
    setTimeout(() => { sp.remove(); activeSparks = Math.max(0, activeSparks - 1); }, 600);
    frag.appendChild(sp);
  }
  document.body.appendChild(frag);
});

/* ======================================================================
   ЖИВАЯ СТАТИСТИКА И ЛЕНТА УЧАСТНИКОВ (БЕЗ СКАЧКОВ ПРИ ОБНОВЛЕНИИ)
   ====================================================================== */
const CELEB_ROFL = [
  { nick: 'MrBeast', zone: 'VIP' },
  { nick: 'PlayboiCarti', zone: 'VIP' },
  { nick: 'TravisScott', zone: 'MAIN_HALL' },
  { nick: 'KanyeWest', zone: 'VIP' },
  { nick: 'KenCarson', zone: 'MAIN_HALL' },
  { nick: 'IShowSpeed', zone: 'MAIN_HALL' },
  { nick: 'DestroyLonely', zone: 'SIDE_LEFT' },
  { nick: 'KaiCenat', zone: 'SIDE_RIGHT' },
  { nick: 'Yeat', zone: 'VIP' }
];
let lastTickerSig = '';
let lastStatsCache = { totalSold: 0, totalMerchSold: 0, zoneCounts: { MAIN_HALL: 0, SIDE_LEFT: 0, SIDE_RIGHT: 0, VIP: 0 } };

function zoneBadgeInfo(zoneKey) {
  if (zoneKey === 'VIP') return { cls: 'vip', label: 'VIP' };
  if (zoneKey === 'SIDE_LEFT' || zoneKey === 'SIDE_RIGHT') return { cls: 'side', label: 'БОКОВОЙ' };
  return { cls: 'main', label: 'ЗАЛ' };
}

function createAttendeePillNode(item) {
  const b = zoneBadgeInfo(item.zone);
  const safe = safeNickClean(item.nick, 'Steve');
  const pill = document.createElement('span');
  pill.className = 'attendee-pill';
  const img = document.createElement('img');
  img.src = `https://mc-heads.net/avatar/${encodeURIComponent(safe)}/24`;
  img.loading = 'lazy';
  img.alt = '';
  img.onerror = () => { img.style.display = 'none'; };
  const bold = document.createElement('b');
  bold.textContent = safe;
  const zoneSpan = document.createElement('span');
  zoneSpan.className = `attendee-zone ${b.cls}`;
  zoneSpan.textContent = b.label;
  pill.append(img, document.createTextNode(' '), bold, document.createTextNode(' '), zoneSpan);
  return pill;
}

function applyArenaStatsUI(stats) {
  lastStatsCache = stats;
  const zc = stats.zoneCounts || {};
  const mainC = Number(zc.MAIN_HALL || 0);
  const leftC = Number(zc.SIDE_LEFT || 0);
  const rightC = Number(zc.SIDE_RIGHT || 0);
  const vipC = Number(zc.VIP || 0);

  setText('statTotalTickets', String(stats.totalSold || 0));
  setText('statTotalMerch', String(stats.totalMerchSold || 0));
  setText('specMainSold', mainC > 0 ? `Куплено: ${mainC}` : 'Места открыты');
  setText('specSideSold', (leftC + rightC) > 0 ? `Куплено: ${leftC + rightC}` : 'Места открыты');
  setText('specVipSold', vipC > 0 ? `Куплено: ${vipC}` : 'Ложа открыта');

  setText('badgeMAIN_HALL', mainC > 0 ? `КУПИТЬ · ${mainC} В ЗАЛЕ →` : 'КУПИТЬ БИЛЕТ →');
  setText('badgeSIDE_LEFT', leftC > 0 ? `КУПИТЬ · ${leftC} →` : 'КУПИТЬ →');
  setText('badgeSIDE_RIGHT', rightC > 0 ? `КУПИТЬ · ${rightC} →` : 'КУПИТЬ →');
  setText('badgeVIP', vipC > 0 ? `VIP · ${vipC} →` : 'КУПИТЬ VIP →');
}

function renderAttendeesTicker(realAttendees) {
  const track = byId('attendeesTrack');
  if (!track) return;
  const combined = [...realAttendees, ...CELEB_ROFL];
  const sig = combined.map((i) => `${i.nick}:${i.zone}`).join('|');
  if (sig === lastTickerSig) return;
  lastTickerSig = sig;
  track.innerHTML = '';
  const frag = document.createDocumentFragment();
  combined.forEach((item) => frag.appendChild(createAttendeePillNode(item)));
  combined.forEach((item) => frag.appendChild(createAttendeePillNode(item)));
  track.appendChild(frag);
}

async function syncLiveStatsAndTicker() {
  try {
    const res = await fetch(`${EVENT_CONFIG.verifyApiUrl}/public/stats`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      applyArenaStatsUI(data);
      renderAttendeesTicker(data.recentAttendees || []);
      return;
    }
  } catch {}
  renderAttendeesTicker([]);
}
syncLiveStatsAndTicker();
setInterval(syncLiveStatsAndTicker, 30000);

/* ======================================================================
   СИМУЛЯТОР ВИДА С МЕСТА (POV) + СТРОБОСКОП
   ====================================================================== */
const povPanel = byId('povPanel');
const povCanvas = byId('povCanvas');
const povCtx = povCanvas && povCanvas.getContext ? povCanvas.getContext('2d') : null;
let currentPovZone = null;
let povRaf = null;
let povTick = 0;
let povStrobe = false;

onEl('povStrobeBtn', 'click', () => {
  povStrobe = !povStrobe;
  setText('povStrobeBtn', povStrobe ? '⚡ СТРОБОСКОП: ON' : '⚡ СТРОБОСКОП: OFF');
  playSfx('click');
});

function drawPovViperGuardian(ctx, x, floorY, scale, side, tick, eyeColor) {
  const sway = Math.sin(tick * 1.5 + (side < 0 ? 1.1 : 0)) * 3.2;
  ctx.save();
  ctx.translate(x, floorY);
  ctx.scale(side * scale, scale);
  ctx.fillStyle = '#0c0c14';
  ctx.strokeStyle = eyeColor;
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(0, 0, 28, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#14141e';
  ctx.strokeStyle = 'rgba(240, 240, 250, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(-2, -6, 24, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -14, 18, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-10, -15);
  ctx.bezierCurveTo(-18, -42, -12 + sway * 0.4, -74, -2 + sway * 0.8, -94);
  ctx.lineTo(-10 + sway * 0.8, -104);
  ctx.lineTo(6 + sway, -96);
  ctx.lineTo(24 + sway, -88);
  ctx.lineTo(14 + sway, -82);
  ctx.lineTo(8 + sway, -80);
  ctx.lineTo(21 + sway, -72);
  ctx.lineTo(6 + sway, -72);
  ctx.bezierCurveTo(10 + sway * 0.5, -56, 14 + sway * 0.3, -30, 8, -15);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.1;
  for (let r = -62; r <= -28; r += 9) {
    ctx.beginPath();
    ctx.moveTo(-7 + sway * 0.3, r);
    ctx.quadraticCurveTo(2 + sway * 0.3, r + 3, 9 + sway * 0.3, r);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(20 + sway, -87); ctx.lineTo(22 + sway, -80); ctx.lineTo(18 + sway, -86); ctx.closePath(); ctx.fill();

  ctx.strokeStyle = eyeColor;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(18 + sway, -78); ctx.lineTo(31 + sway, -75); ctx.lineTo(37 + sway, -79);
  ctx.moveTo(31 + sway, -75); ctx.lineTo(36 + sway, -70);
  ctx.stroke();

  ctx.save();
  ctx.shadowColor = eyeColor;
  ctx.shadowBlur = 12;
  ctx.fillStyle = eyeColor;
  ctx.beginPath(); ctx.ellipse(9 + sway, -91, 3.8, 2.0, -0.24, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawPovFrame() {
  if (!povPanel || !povCtx || !povPanel.classList.contains('open') || !currentPovZone || document.hidden) {
    povRaf = null;
    return;
  }
  povTick += 0.04;
  const w = povCanvas.width;
  const h = povCanvas.height;
  povCtx.fillStyle = '#040409';
  povCtx.fillRect(0, 0, w, h);

  const isVip = currentPovZone === 'VIP';
  const isLeft = currentPovZone === 'SIDE_LEFT';
  const isRight = currentPovZone === 'SIDE_RIGHT';
  const stageW = isVip ? 390 : (isLeft || isRight ? 430 : 630);
  const stageH = isVip ? 108 : (isLeft || isRight ? 124 : 160);
  const shiftX = isLeft ? 95 : (isRight ? -95 : 0);
  const stageX = (w - stageW) / 2 + shiftX;
  const stageY = isVip ? 42 : (isLeft || isRight ? 54 : 58);
  const eyeColor = getThemeEyeCss(currentSiteTheme);

  for (let b = -2; b <= 2; b++) {
    const beamX = stageX + stageW * (0.5 + b * 0.2) + Math.sin(povTick * 0.9 + b) * 44;
    povCtx.fillStyle = b % 2 === 0 ? 'rgba(56,189,248,0.12)' : 'rgba(225,29,72,0.15)';
    povCtx.beginPath();
    povCtx.moveTo(beamX - 14, stageY);
    povCtx.lineTo(beamX - 96, h);
    povCtx.lineTo(beamX + 96, h);
    povCtx.lineTo(beamX + 14, stageY);
    povCtx.closePath();
    povCtx.fill();
  }

  povCtx.fillStyle = '#090910';
  povCtx.fillRect(stageX, stageY, stageW, stageH);
  povCtx.strokeStyle = isVip ? '#f59e0b' : 'rgba(255,255,255,0.65)';
  povCtx.lineWidth = 2;
  povCtx.strokeRect(stageX, stageY, stageW, stageH);

  // LED-эквалайзер на заднике сцены
  const bars = 20;
  const barGap = 4;
  const barW = (stageW - 60) / bars;
  for (let i = 0; i < bars; i++) {
    const bh = (0.18 + Math.abs(Math.sin(povTick * 2.8 + i * 0.65)) * 0.55) * (stageH * 0.42);
    povCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.13)' : 'rgba(225,29,72,0.22)';
    povCtx.fillRect(stageX + 30 + i * barW, stageY + stageH - bh, Math.max(2, barW - barGap), bh);
  }

  povCtx.save();
  povCtx.translate(stageX + stageW / 2, stageY + stageH * 0.48);
  povCtx.strokeStyle = eyeColor;
  povCtx.globalAlpha = 0.28 + Math.sin(povTick * 2) * 0.08;
  povCtx.lineWidth = 2;
  povCtx.beginPath(); povCtx.arc(0, 0, stageH * 0.34, 0, Math.PI * 2); povCtx.stroke();
  povCtx.font = `${Math.round(stageH * 0.52)}px UnifrakturMaguntia, serif`;
  povCtx.fillStyle = '#ffffff';
  povCtx.globalAlpha = 0.14;
  povCtx.textAlign = 'center';
  povCtx.fillText('RR', 0, stageH * 0.17);
  povCtx.restore();

  povCtx.fillStyle = '#ffffff';
  povCtx.font = `bold ${isVip ? 22 : 30}px Syne, sans-serif`;
  povCtx.textAlign = 'center';
  povCtx.fillText('VIPERR LIVE', stageX + stageW / 2, stageY + stageH * 0.53);
  povCtx.textAlign = 'left';

  const floorY = stageY + stageH;
  [0.42, 0.58].forEach((pos, idx) => {
    const ax = stageX + stageW * pos;
    const bounce = Math.abs(Math.sin(povTick * 2.8 + idx)) * 5;
    povCtx.fillStyle = idx === 0 ? '#e4e4e7' : eyeColor;
    povCtx.fillRect(ax - 7, floorY - 34 - bounce, 14, 34);
  });

  // Дым у сцены
  for (let s = 0; s < 6; s++) {
    const sx = stageX + ((s + 0.5) / 6) * stageW + Math.sin(povTick * 0.7 + s) * 18;
    const grad = povCtx.createRadialGradient(sx, floorY, 2, sx, floorY, 54);
    grad.addColorStop(0, 'rgba(220, 228, 240, 0.24)');
    grad.addColorStop(1, 'rgba(220, 228, 240, 0)');
    povCtx.fillStyle = grad;
    povCtx.beginPath(); povCtx.arc(sx, floorY, 54, 0, Math.PI * 2); povCtx.fill();
  }

  const snakeScale = isVip ? 0.68 : (isLeft || isRight ? 0.78 : 0.92);
  drawPovViperGuardian(povCtx, stageX + stageW * 0.13, floorY, snakeScale, 1, povTick, eyeColor);
  drawPovViperGuardian(povCtx, stageX + stageW * 0.87, floorY, snakeScale, -1, povTick, eyeColor);

  const crowdY = isVip ? h - 50 : h - 22;
  const crowdCount = isVip ? 24 : 18;
  for (let c = 0; c < crowdCount; c++) {
    const cx = (w / crowdCount) * c + 14;
    const jump = Math.abs(Math.sin(povTick * 3.4 + c * 0.9)) * (isVip ? 7 : 15);
    povCtx.fillStyle = 'rgba(18,18,26,0.92)';
    povCtx.fillRect(cx - 10, crowdY - 36 - jump, 20, 56);
    povCtx.fillRect(cx - 7, crowdY - 50 - jump, 14, 14);
  }

  if (isLeft || isRight || isVip) {
    povCtx.strokeStyle = isVip ? '#f59e0b' : '#e11d48';
    povCtx.lineWidth = 4;
    povCtx.beginPath(); povCtx.moveTo(0, h - 24); povCtx.lineTo(w, h - 24); povCtx.stroke();
    for (let rx = 20; rx < w; rx += 65) {
      povCtx.beginPath(); povCtx.moveTo(rx, h - 24); povCtx.lineTo(rx, h); povCtx.stroke();
    }
  }
  if (isVip) {
    povCtx.fillStyle = 'rgba(245, 158, 11, 0.88)';
    povCtx.fillRect(w - 72, h - 52, 22, 18);
    povCtx.fillStyle = '#e4e4e7';
    povCtx.fillRect(w - 62, h - 34, 3, 22);
    povCtx.fillRect(w - 70, h - 12, 18, 3);
  }

  if (povStrobe && Math.sin(povTick * 20) > 0.86) {
    povCtx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    povCtx.fillRect(0, 0, w, h);
  }

  povCtx.fillStyle = 'rgba(255,255,255,0.68)';
  povCtx.font = '12px "JetBrains Mono", monospace';
  povCtx.fillText(
    isVip ? 'ПРЯМОЙ ЦАРСКИЙ ОБЗОР СВЕРХУ · КОМФОРТНАЯ ЛОЖА' :
      (isLeft || isRight ? 'ВИД С БОКОВОЙ ТРИБУНЫ · ВЫСОКИЙ УГОЛ' : 'ПЕРВЫЕ РЯДЫ У СЦЕНЫ · ГЛАВНЫЙ ТАНЦПОЛ'),
    16, 24
  );
  povRaf = requestAnimationFrame(drawPovFrame);
}

function openPovPreview(zoneKey) {
  if (!povPanel) return;
  currentPovZone = ZONES[zoneKey] ? zoneKey : 'MAIN_HALL';
  const z = ZONES[currentPovZone];
  const lbl = byId('povZoneLabel');
  if (lbl) { lbl.textContent = `${z.title} (${z.priceText})`; lbl.style.color = z.color; }
  povPanel.classList.add('open');
  povPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  playSfx('click');
  if (!povRaf && povCtx) povRaf = requestAnimationFrame(drawPovFrame);
}

onEl('povBuyZoneBtn', 'click', () => { if (currentPovZone) openTicketModal(currentPovZone); });
onEl('closePovBtn', 'click', () => { if (povPanel) povPanel.classList.remove('open'); currentPovZone = null; });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && povPanel && povPanel.classList.contains('open') && currentPovZone && !povRaf && povCtx) {
    povRaf = requestAnimationFrame(drawPovFrame);
  }
});

/* ======================================================================
   МЕРЧ (С SVG-КАРТОЧКАМИ) И БАР
   ====================================================================== */
function merchSvgIcon(type, color) {
  const icons = {
    headKai: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" stroke="${color}" stroke-width="1.6"/><rect x="7" y="10" width="3" height="2" fill="${color}"/><rect x="14" y="10" width="3" height="2" fill="${color}"/><path d="M8 16h8" stroke="#fff" stroke-width="1.4"/></svg>`,
    head9mice: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" stroke="${color}" stroke-width="1.6"/><circle cx="9" cy="11" r="1.6" fill="${color}"/><circle cx="15" cy="11" r="1.6" fill="${color}"/><path d="M9 16l3-1.5 3 1.5" stroke="#fff" stroke-width="1.4"/></svg>`,
    shield: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6l8-3z" stroke="${color}" stroke-width="1.6"/><text x="12" y="14" text-anchor="middle" fill="#fff" font-family="serif" font-size="7">RR</text></svg>`,
    sign: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M4 17c3-5 5-2 7-7s4-3 6-4l-1 4 4-1" stroke="${color}" stroke-width="1.7" stroke-linecap="round"/><path d="M4 20h16" stroke="#fff" stroke-width="1.2"/></svg>`,
    vinyl: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="${color}" stroke-width="1.6"/><circle cx="12" cy="12" r="5" stroke="rgba(255,255,255,0.35)" stroke-width="1"/><circle cx="12" cy="12" r="2" fill="${color}"/></svg>`
  };
  return icons[type] || icons.vinyl;
}

function toggleFacility(type) {
  const drawer = byId('facilityDrawer');
  const txt = byId('facilityText');
  if (!drawer || !txt) return;
  txt.innerHTML = '';
  playSfx('click');

  if (type === 'merch') {
    const title = document.createElement('div');
    title.innerHTML = `<strong style="color:var(--diamond)">[ ПОКУПКА МЕРЧА · ПРЕДЗАКАЗ ПОД ЛЕВЫМ ЯРУСОМ ]</strong>`;
    txt.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'merch-catalog-grid';
    Object.values(MERCH_CATALOG).forEach((item) => {
      const card = document.createElement('div');
      card.className = 'merch-catalog-card';
      card.innerHTML = `
        <div style="display:flex; gap:.65rem; align-items:center;">
          <div class="merch-svg-box">${merchSvgIcon(item.icon, item.color)}</div>
          <div style="min-width:0;">
            <div style="font-weight:700; color:#fff; font-size:.76rem;">${escapeHtml(item.title)}</div>
            <div style="color:${item.color}; font-family:var(--font-pixel); font-size:.72rem;">${escapeHtml(item.priceText)}</div>
          </div>
        </div>
        <div style="color:#a1a1aa; font-size:.66rem; line-height:1.4;">${escapeHtml(item.desc)}</div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm btn-accent';
      btn.textContent = `ПРЕДЗАКАЗ · ${item.priceText}`;
      btn.addEventListener('click', () => openMerchModal(item.key));
      card.appendChild(btn);
      grid.appendChild(card);
    });
    txt.appendChild(grid);
  } else {
    txt.innerHTML = `<strong style="color:var(--accent)">[ БАР · ПОД ПРАВЫМ БОКОВЫМ ]</strong><br/>` +
      `• Коктейль «Heavy Metal» (Скорость II) — 3 АР<br/>` +
      `• Напиток «Lipstick» (пивоварня Delta) — 2 АР<br/>` +
      `• Сет закусок для танцпола — 2 АР <span style="color:var(--gold)">(Для VIP 32 АР — бесплатно!)</span>`;
  }
  drawer.classList.add('open');
}
onEl('closeFacilityBtn', 'click', () => {
  const drawer = byId('facilityDrawer');
  if (drawer) drawer.classList.remove('open');
});

/* ======================================================================
   QR-МАТРИЦА, АВАТАРКИ И ГЕНЕРАТОР PNG-БИЛЕТА (1200×630)
   ====================================================================== */
function drawCodeMatrix(canvas, seedText, fg = '#e11d48', bg = '#030305') {
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const cells = 9;
  const pad = Math.floor(size * 0.08);
  const cellSize = (size - pad * 2) / cells;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  let h = 2166136261;
  const str = String(seedText || 'VIPERR-RR');
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }

  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const corner = (x < 2 && y < 2) || (x >= cells - 2 && y < 2) || (x < 2 && y >= cells - 2);
      const symX = Math.min(x, cells - 1 - x);
      const bit = ((h ^ (symX * 73 + y * 151)) >>> ((symX + y) % 24)) & 1;
      if (corner || bit) {
        ctx.fillStyle = corner ? '#ffffff' : fg;
        ctx.fillRect(pad + x * cellSize, pad + y * cellSize, Math.ceil(cellSize - 0.5), Math.ceil(cellSize - 0.5));
      }
    }
  }
}

function getFallbackAvatarSVG(nick) {
  const hash = [...nick].reduce((a, c) => a + c.charCodeAt(0), 0);
  const eye = hash % 2 === 0 ? '#e11d48' : '#ffffff';
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="#18181b"/><rect width="8" height="2" fill="#09090b"/><rect x="1" y="3" width="2" height="1" fill="${eye}"/><rect x="5" y="3" width="2" height="1" fill="${eye}"/><rect x="2" y="6" width="4" height="1" fill="#3f3f46"/></svg>`);
}

async function renderViperrPassPNG({ nick, subtitleTop, itemTitle, itemSub, priceText, accentColor, code, transferTag, filenamePrefix, styleOverride }) {
  try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch {}
  const styleKey = styleOverride || currentTicketStyle;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');

  const palettes = {
    black:   { bg1: '#040406', bg2: '#14141b', border: 'rgba(255,255,255,0.44)', title: '#ffffff', tag: 'ALL BLACK EDITION', accent: '#e11d48' },
    chrome:  { bg1: '#18181b', bg2: '#42424d', border: '#ffffff', title: '#f4f4f5', tag: 'LIQUID CHROME EDITION', accent: '#ffffff' },
    blood:   { bg1: '#140308', bg2: '#410716', border: '#e11d48', title: '#ffe4e6', tag: 'BLOOD CRIMSON EDITION', accent: '#fb7185' },
    newyear: { bg1: '#030816', bg2: '#0f2344', border: '#38bdf8', title: '#e0f2fe', tag: '❄ NEW YEAR EDITION ❄', accent: '#38bdf8' }
  };
  const pal = palettes[styleKey] || palettes.black;

  const bgGrad = ctx.createLinearGradient(0, 0, 1200, 630);
  bgGrad.addColorStop(0, pal.bg1);
  bgGrad.addColorStop(1, pal.bg2);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1200, 630);

  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let gx = -630; gx < 1200; gx += 46) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx + 630, 630); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx + 630, 0); ctx.lineTo(gx, 630); ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  ctx.font = '320px UnifrakturMaguntia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('RR', 1135, 420);
  ctx.restore();

  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, 1144, 574);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, 1116, 546);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  const drawReticle = (rx, ry, sx, sy) => {
    ctx.beginPath();
    ctx.moveTo(rx + sx * 28, ry); ctx.lineTo(rx, ry); ctx.lineTo(rx, ry + sy * 28);
    ctx.stroke();
  };
  drawReticle(24, 24, 1, 1);
  drawReticle(1176, 24, -1, 1);
  drawReticle(24, 606, 1, -1);
  drawReticle(1176, 606, -1, -1);

  if (styleKey === 'newyear') {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.font = '24px monospace';
    [[64, 72], [1114, 72], [1114, 578], [64, 578]].forEach(([sx, sy]) => ctx.fillText('❄', sx, sy));
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = pal.title;
  ctx.font = 'bold 46px Syne, sans-serif';
  ctx.fillText(subtitleTop, 70, 110, 820);
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '18px "JetBrains Mono", monospace';
  ctx.fillText(`KAI ANGEL & 9MICE · ${pal.tag} · ${EVENT_CONFIG.serverIp}`, 70, 148, 860);
  ctx.textAlign = 'right';
  ctx.fillStyle = accentColor;
  ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.fillText(priceText, 1128, 114);
  ctx.textAlign = 'left';

  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.moveTo(70, 185); ctx.lineTo(1130, 185); ctx.stroke();
  ctx.setLineDash([]);

  const avX = 70, avY = 225, avSize = 172;
  ctx.fillStyle = '#030304';
  ctx.fillRect(avX, avY, avSize, avSize);
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(avX, avY, avSize, avSize);

  try {
    const safeNick = safeNickClean(nick, 'Steve');
    const img = await new Promise((res, rej) => {
      const i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = `https://mc-heads.net/avatar/${encodeURIComponent(safeNick)}/175`;
    });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, avX + 4, avY + 4, avSize - 8, avSize - 8);
  } catch {
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(avX + 35, avY + 65, 30, 18);
    ctx.fillRect(avX + 108, avY + 65, 30, 18);
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = '17px "JetBrains Mono", monospace';
  ctx.fillText('DELTAMINE NICKNAME', 278, 254);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px Syne, sans-serif';
  ctx.fillText(String(nick || 'ViperrGuest'), 278, 318, 650);
  ctx.fillStyle = accentColor;
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.fillText(itemTitle, 278, 368, 650);
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '15px "JetBrains Mono", monospace';
  ctx.fillText(itemSub, 278, 404, 650);

  // Верификационная матрица (QR-style) справа от ника
  const qrCanvas = document.createElement('canvas');
  qrCanvas.width = 160;
  qrCanvas.height = 160;
  drawCodeMatrix(qrCanvas, code || transferTag || nick, pal.accent, '#030305');
  ctx.drawImage(qrCanvas, 970, 228, 160, 160);
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(970, 228, 160, 160);

  ctx.fillStyle = 'rgba(4,4,8,0.9)';
  ctx.fillRect(70, 445, 1060, 110);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(70, 445, 1060, 110);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px "JetBrains Mono", monospace';
  ctx.fillText('VERIFIED CODE (КОД ПОДТВЕРЖДЕНИЯ)', 100, 482);
  ctx.fillStyle = code ? '#22c55e' : '#e11d48';
  ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.fillText(code || `ОЖИДАЕТСЯ ОПЛАТА (${transferTag})`, 100, 528, 760);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#52525b';
  ctx.font = '24px UnifrakturMaguntia, serif';
  ctx.fillText('Viperr Cult', 1102, 525);

  const link = document.createElement('a');
  link.download = `${filenamePrefix}-${safeNickClean(nick, 'guest')}-${styleKey}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/* ======================================================================
   VAULT: МОИ ОПЛАЧЕННЫЕ БИЛЕТЫ И ЧЕКИ (LOCALSTORAGE)
   ====================================================================== */
const vaultModal = byId('vaultModal');

function loadVault() {
  try {
    const raw = JSON.parse(storageGet(VAULT_STORAGE_KEY, '[]'));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveToVault(entry) {
  const list = loadVault();
  if (list.some((item) => item.code === entry.code)) {
    updateVaultBadge();
    return;
  }
  list.unshift({ ...entry, savedAt: new Date().toISOString() });
  storageSet(VAULT_STORAGE_KEY, JSON.stringify(list.slice(0, 40)));
  updateVaultBadge();
}

function updateVaultBadge() {
  setText('vaultCountBadge', String(loadVault().length));
}

function renderVaultModal() {
  const container = byId('vaultList');
  if (!container) return;
  const list = loadVault();
  container.innerHTML = '';

  if (list.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'vault-empty';
    empty.textContent = 'Пока нет сохранённых кодов. После оплаты билета или мерча они появятся здесь автоматически.';
    container.appendChild(empty);
    return;
  }

  list.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'vault-item';
    const dt = item.savedAt ? new Date(item.savedAt).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';

    const top = document.createElement('div');
    top.className = 'vault-item-top';
    top.innerHTML = `<strong>${escapeHtml(item.title)}</strong> <span style="color:var(--diamond);font-family:var(--font-pixel);">${escapeHtml(item.priceText)}</span>`;

    const meta = document.createElement('div');
    meta.style.cssText = 'font-size:.66rem;color:#a1a1aa;';
    meta.textContent = `Ник: ${item.nick}${item.note ? ` · ${item.note}` : ''}${dt ? ` · ${dt}` : ''}`;

    const codeEl = document.createElement('div');
    codeEl.className = 'vault-item-code selectable-text';
    codeEl.textContent = item.code;

    const actions = document.createElement('div');
    actions.className = 'vault-item-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-sm';
    copyBtn.textContent = 'КОПИРОВАТЬ КОД';
    copyBtn.addEventListener('click', () => copyRawText(item.code, `Код ${item.code} скопирован!`));

    const pngBtn = document.createElement('button');
    pngBtn.type = 'button';
    pngBtn.className = 'btn btn-sm btn-accent';
    pngBtn.textContent = 'СКАЧАТЬ .PNG';
    pngBtn.addEventListener('click', async () => {
      await renderViperrPassPNG({
        nick: item.nick,
        subtitleTop: item.kind === 'merch' ? 'VIPERR // MERCH PRE-ORDER' : 'VIPERR // DELTA CONCERT',
        itemTitle: item.title.toUpperCase(),
        itemSub: item.note ? `ПОЖЕЛАНИЕ: ${item.note}` : `СЧЁТ: ${EVENT_CONFIG.bankRecipient.toUpperCase()} (${EVENT_CONFIG.bankTransferCode}) · DISCORD: ${EVENT_CONFIG.organizerDiscord}`,
        priceText: item.priceText,
        accentColor: item.accentColor || '#38bdf8',
        code: item.code,
        transferTag: item.tag || '',
        filenamePrefix: item.kind === 'merch' ? 'VIPERR-MERCH' : 'VIPERR-TICKET',
        styleOverride: currentTicketStyle
      });
      showToast('PNG СКАЧАН');
    });

    actions.append(copyBtn, pngBtn);
    card.append(top, meta, codeEl, actions);
    container.appendChild(card);
  });
}

function openVaultModal() {
  renderVaultModal();
  if (vaultModal) vaultModal.classList.add('open');
  playSfx('click');
}
function closeVaultModal() {
  if (vaultModal) vaultModal.classList.remove('open');
}
onEl('openVaultBtn', 'click', openVaultModal);
onEl('footerVaultBtn', 'click', openVaultModal);
onEl('closeVaultBtn', 'click', closeVaultModal);
if (vaultModal) vaultModal.addEventListener('click', (e) => { if (e.target === vaultModal) closeVaultModal(); });
updateVaultBadge();

/* ======================================================================
   УНИФИЦИРОВАННЫЙ ДВИЖОК МОДАЛОК ЗАКАЗА (БИЛЕТЫ + МЕРЧ)
   - сохранение активного заказа в localStorage (не теряется при закрытии)
   - защита от гонок (reqSeq + dedupe syncPromise + AbortController)
   - блокировка ника после оплаты (защита от случайного сброса кода)
   - индикатор прогресса автопроверки каждые 5 сек
   ====================================================================== */
function createOrderModalController(cfg) {
  const modal = byId(cfg.modalId);
  const nickInput = byId(cfg.nickInputId);
  const noteInput = cfg.noteInputId ? byId(cfg.noteInputId) : null;
  const avatarImg = byId(cfg.avatarImgId);
  const copyPassBtn = byId(cfg.copyPassCodeBtnId);
  const buyAnotherBtn = byId(cfg.buyAnotherBtnId);
  const pollFill = byId(cfg.pollFillId);
  const matrixCanvas = byId(cfg.matrixCanvasId);

  let currentKey = cfg.defaultKey;
  let orderId = null;
  let orderSig = null;
  let orderCreatedAt = null;
  let transferTag = 'VPR-....';
  let generatedCode = null;
  let autoCheckTimer = null;
  let pollAnimTimer = null;
  let pollStartedAt = 0;
  let avatarTimer = null;
  let reqSeq = 0;
  let inFlightSync = null;
  let verifyAbort = null;

  const getProduct = () => cfg.catalog[currentKey] || cfg.catalog[cfg.defaultKey];

  function savePending() {
    if (generatedCode || !orderId || !orderSig) {
      storageRemove(cfg.pendingKey);
      return;
    }
    storageSet(cfg.pendingKey, JSON.stringify({
      key: currentKey,
      orderId,
      orderSig,
      orderCreatedAt,
      transferTag,
      nick: nickInput ? nickInput.value.trim() : '',
      note: noteInput ? noteInput.value.trim() : ''
    }));
  }

  function loadPendingIfFresh() {
    try {
      const saved = JSON.parse(storageGet(cfg.pendingKey, 'null'));
      if (!saved || !saved.orderId || !saved.orderSig || !saved.orderCreatedAt) return null;
      if (Date.now() - Number(saved.orderCreatedAt) > PENDING_TTL_MS) {
        storageRemove(cfg.pendingKey);
        return null;
      }
      return saved;
    } catch {
      return null;
    }
  }

  function clearOrderState() {
    orderId = null;
    orderSig = null;
    orderCreatedAt = null;
    transferTag = 'VPR-....';
    storageRemove(cfg.pendingKey);
    setText(cfg.tagDisplayId, transferTag);
  }

  function setInputsLocked(locked) {
    if (nickInput) nickInput.readOnly = locked;
    if (noteInput) noteInput.readOnly = locked;
  }

  function resetPassCodeUI() {
    setInputsLocked(false);
    setText(cfg.passLabelId, cfg.defaultPassLabel);
    const pv = byId(cfg.passValueId);
    if (pv) { pv.textContent = 'ОЖИДАНИЕ ОПЛАТЫ...'; pv.style.color = 'var(--diamond)'; }
    if (copyPassBtn) copyPassBtn.disabled = true;
    if (buyAnotherBtn) buyAnotherBtn.style.display = 'none';
  }

  function syncUI() {
    const item = getProduct();
    const nick = (nickInput ? nickInput.value.trim() : '') || 'Игрок';
    const safeNick = safeNickClean(nick, 'Steve');
    const note = noteInput ? noteInput.value.trim() : '';

    setText(cfg.headingId, `${item.title} · ${item.priceText}`);
    setText(cfg.bankAmountId, item.priceText);
    setText(cfg.tagDisplayId, transferTag);
    setText(cfg.cardPriceId, item.priceText);
    setText(cfg.nickDisplayId, nick);

    const itemEl = byId(cfg.itemDisplayId);
    if (itemEl) {
      itemEl.textContent = cfg.kind === 'ticket' ? `${item.title} (${item.floor})` : item.title;
      itemEl.style.color = item.color;
    }
    if (cfg.noteDisplayId) {
      setText(cfg.noteDisplayId, note ? `Пожелание: ${note}` : item.desc);
    }

    if (cfg.switchSelector) {
      document.querySelectorAll(cfg.switchSelector).forEach((b) => {
        const bKey = b.dataset[cfg.switchDataAttr];
        b.classList.toggle('active', bKey === currentKey || (cfg.kind === 'ticket' && bKey === 'SIDE_LEFT' && currentKey === 'SIDE_RIGHT'));
      });
    }

    drawCodeMatrix(matrixCanvas, generatedCode || transferTag || nick, item.color, '#030305');

    if (avatarImg) {
      clearTimeout(avatarTimer);
      avatarTimer = setTimeout(() => {
        avatarImg.onerror = () => { avatarImg.src = getFallbackAvatarSVG(safeNick); };
        avatarImg.src = `https://mc-heads.net/avatar/${encodeURIComponent(safeNick)}/128`;
      }, 220);
    }
  }

  function showDefaultStatusNote() {
    const noteEl = byId(cfg.statusNoteId);
    if (!noteEl) return;
    if (generatedCode) {
      noteEl.innerHTML = `<span style="color:#22c55e">Оплата подтверждена! Сохрани код или нажми «СКАЧАТЬ .PNG».</span>`;
      return;
    }
    noteEl.innerHTML = `Переведи точную сумму на <strong style="color:#fff">${escapeHtml(EVENT_CONFIG.bankRecipient)}</strong> (код ${escapeHtml(EVENT_CONFIG.bankTransferCode)}) и <strong style="color:var(--accent)">обязательно укажи тег ${escapeHtml(transferTag)}</strong> в комментарии.`;
  }

  function stopAutoCheck() {
    if (autoCheckTimer) { clearInterval(autoCheckTimer); autoCheckTimer = null; }
    if (pollAnimTimer) { clearInterval(pollAnimTimer); pollAnimTimer = null; }
    if (pollFill) pollFill.style.width = '0%';
  }

  function startAutoCheck() {
    stopAutoCheck();
    if (generatedCode || !modal || !modal.classList.contains('open')) return;
    pollStartedAt = Date.now();
    pollAnimTimer = setInterval(() => {
      if (!pollFill) return;
      const pct = Math.min(100, ((Date.now() - pollStartedAt) % 5000) / 50);
      pollFill.style.width = pct.toFixed(0) + '%';
    }, 150);
    autoCheckTimer = setInterval(() => {
      if (modal && modal.classList.contains('open') && !generatedCode && nickInput && nickInput.value.trim().length >= 2) {
        verifyPayment(true);
      }
    }, 5000);
  }

  async function syncOrderWithBackend(forceNew = false) {
    if (inFlightSync && !forceNew) return inFlightSync;
    const mySeq = ++reqSeq;
    const task = (async () => {
      try {
        const res = await fetch(`${EVENT_CONFIG.verifyApiUrl}/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: forceNew ? null : orderId,
            zone: currentKey,
            nick: nickInput ? nickInput.value.trim() : '',
            note: noteInput ? noteInput.value.trim() : '',
            forceNew
          })
        });
        if (!res.ok) return false;
        const data = await res.json();
        if (mySeq !== reqSeq) return false;
        orderId = data.orderId;
        orderSig = data.orderSig || null;
        orderCreatedAt = data.createdAt || null;
        transferTag = data.tag || 'VPR-....';
        setText(cfg.tagDisplayId, transferTag);
        savePending();
        syncUI();
        showDefaultStatusNote();
        return true;
      } catch {
        return false;
      } finally {
        if (inFlightSync === task) inFlightSync = null;
      }
    })();
    inFlightSync = task;
    return task;
  }

  async function verifyPayment(silent = false) {
    const nick = nickInput ? nickInput.value.trim() : '';
    const item = getProduct();
    const statusEl = byId(cfg.statusNoteId);

    if (!nick || nick.length < 2) {
      if (!silent) {
        showToast('СНАЧАЛА ВВЕДИ СВОЙ НИК НА DELTAMINE!');
        if (nickInput) nickInput.focus();
      }
      return;
    }
    if (generatedCode) return;

    if (!orderId || !orderSig) {
      const ok = await syncOrderWithBackend(false);
      if (!ok) {
        if (!silent && statusEl) statusEl.innerHTML = `<span style="color:var(--accent)">Не удалось создать заказ. Проверьте связь с сервером.</span>`;
        return;
      }
    }

    if (verifyAbort) verifyAbort.abort();
    const ac = new AbortController();
    verifyAbort = ac;
    const mySeq = reqSeq;

    if (!silent && statusEl) {
      statusEl.textContent = `Проверяем поступление ${item.priceText} с тегом ${transferTag} в банке Дельты...`;
    }

    try {
      const res = await fetch(`${EVENT_CONFIG.verifyApiUrl}/verify-ticket`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ac.signal,
        body: JSON.stringify({
          orderId,
          nick,
          zone: item.key,
          note: noteInput ? noteInput.value.trim() : '',
          tag: transferTag,
          createdAt: orderCreatedAt,
          orderSig
        })
      });
      const data = await res.json();
      if (mySeq !== reqSeq || ac.signal.aborted) return;

      if (data.paid && data.code) {
        generatedCode = data.code;
        stopAutoCheck();
        storageRemove(cfg.pendingKey);
        setInputsLocked(true);

        const noteText = noteInput ? noteInput.value.trim() : '';
        saveToVault({
          kind: cfg.kind,
          code: generatedCode,
          nick,
          key: item.key,
          title: cfg.kind === 'ticket' ? `${item.title} (${item.floor})` : item.title,
          priceText: item.priceText,
          accentColor: item.color,
          tag: transferTag,
          note: noteText
        });

        setText(cfg.passLabelId, cfg.paidPassLabel);
        const pv = byId(cfg.passValueId);
        if (pv) { pv.textContent = generatedCode; pv.style.color = '#22c55e'; }
        if (copyPassBtn) copyPassBtn.disabled = false;
        if (buyAnotherBtn) buyAnotherBtn.style.display = 'inline-flex';
        drawCodeMatrix(matrixCanvas, generatedCode, '#22c55e', '#030305');
        if (statusEl) {
          statusEl.innerHTML = `<span style="color:#22c55e">Успешно! Поступило ${escapeHtml(data.paidAmount || item.priceNum)} АР. Код сохранён в «МОИ ЧЕКИ».</span>`;
        }
        playSfx('success');
        showToast('ОПЛАТА ПОДТВЕРЖДЕНА! КОД ВЫДАН');
        if (cfg.kind === 'ticket') syncLiveStatsAndTicker();
      } else if (data.insufficient) {
        if (statusEl) statusEl.innerHTML = `<span style="color:var(--accent)">Найден перевод на ${escapeHtml(data.received)} АР, но нужно минимум ${escapeHtml(data.required)} АР!</span>`;
        if (!silent) showToast(`МАЛО АР: ${data.received} ИЗ ${data.required}`);
      } else if (data.expired) {
        stopAutoCheck();
        if (statusEl) statusEl.innerHTML = `<span style="color:var(--accent)">${escapeHtml(data.error || 'Срок заказа истёк. Нажмите «НОВЫЙ ТЕГ».')}</span>`;
        if (!silent) showToast('ЗАКАЗ ИСТЁК — НАЖМИ «НОВЫЙ ТЕГ»');
      } else if (data.error) {
        if (statusEl) statusEl.innerHTML = `<span style="color:var(--accent)">${escapeHtml(data.error)}</span>`;
      } else if (!silent && statusEl) {
        statusEl.innerHTML = `<span style="color:var(--accent)">Перевод ${escapeHtml(item.priceText)} с тегом ${escapeHtml(transferTag)} пока не найден.</span> Автопроверка каждые 5 сек.`;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (!silent && statusEl) {
        statusEl.innerHTML = `<span style="color:var(--accent)">Ошибка связи с сервером проверки.</span>`;
      }
    }
  }

  async function open(requestedKey) {
    const validKey = cfg.catalog[requestedKey] ? requestedKey : cfg.defaultKey;
    const savedPending = loadPendingIfFresh();
    generatedCode = null;
    resetPassCodeUI();

    if (savedPending && savedPending.orderId && savedPending.orderSig) {
      orderId = savedPending.orderId;
      orderSig = savedPending.orderSig;
      orderCreatedAt = savedPending.orderCreatedAt;
      transferTag = savedPending.transferTag || 'VPR-....';
      currentKey = validKey;
      if (nickInput && !nickInput.value.trim() && savedPending.nick) nickInput.value = savedPending.nick;
      if (noteInput && !noteInput.value.trim() && savedPending.note) noteInput.value = savedPending.note;
    } else {
      clearOrderState();
      currentKey = validKey;
    }

    if (cfg.kind === 'merch' && nickInput && !nickInput.value.trim()) {
      const ticketNickEl = byId('mcNickInput');
      if (ticketNickEl && ticketNickEl.value.trim()) nickInput.value = ticketNickEl.value.trim();
    }

    syncUI();
    showDefaultStatusNote();
    if (modal) modal.classList.add('open');
    playSfx('click');

    await syncOrderWithBackend(false);
    startAutoCheck();
  }

  async function selectProduct(key) {
    if (!cfg.catalog[key]) return;
    if (generatedCode) {
      showToast('Сначала нажми «Оформить ещё один»!');
      return;
    }
    currentKey = key;
    if (verifyAbort) verifyAbort.abort();
    reqSeq += 1;
    syncUI();
    showDefaultStatusNote();
    playSfx('click');
    await syncOrderWithBackend(false);
    startAutoCheck();
  }

  async function startFreshOrder(toastMsg = 'СОЗДАН НОВЫЙ ЗАКАЗ') {
    if (verifyAbort) verifyAbort.abort();
    reqSeq += 1;
    generatedCode = null;
    clearOrderState();
    resetPassCodeUI();
    syncUI();
    showDefaultStatusNote();
    await syncOrderWithBackend(true);
    startAutoCheck();
    if (nickInput) nickInput.focus();
    showToast(toastMsg);
  }

  function close() {
    if (verifyAbort) verifyAbort.abort();
    if (modal) modal.classList.remove('open');
    stopAutoCheck();
  }

  if (nickInput) {
    nickInput.addEventListener('input', () => {
      if (generatedCode) return;
      savePending();
      syncUI();
      startAutoCheck();
    });
  }
  if (noteInput) {
    noteInput.addEventListener('input', () => {
      if (generatedCode) return;
      savePending();
      syncUI();
    });
  }

  onEl(cfg.closeBtnId, 'click', close);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  onEl(cfg.verifyBtnId, 'click', () => verifyPayment(false));
  onEl(cfg.buyAnotherBtnId, 'click', () => startFreshOrder('НОВЫЙ ЗАКАЗ СОЗДАН'));
  onEl(cfg.resetBtnId, 'click', () => {
    if (generatedCode) {
      startFreshOrder('НОВЫЙ ЗАКАЗ СОЗДАН');
      return;
    }
    startFreshOrder('СГЕНЕРИРОВАН НОВЫЙ ТЕГ');
  });

  onEl(cfg.copyBankBtnId, 'click', () => copyRawText(EVENT_CONFIG.bankRecipient, `Счёт ${EVENT_CONFIG.bankRecipient} скопирован!`));
  onEl(cfg.copyCodeBtnId, 'click', () => copyRawText(EVENT_CONFIG.bankTransferCode, `Код перевода ${EVENT_CONFIG.bankTransferCode} скопирован!`));
  onEl(cfg.copyTagBtnId, 'click', () => {
    if (!transferTag || transferTag.includes('....')) { showToast('Тег ещё загружается...'); return; }
    copyRawText(transferTag, `Тег ${transferTag} скопирован!`);
  });
  onEl(cfg.copyPassCodeBtnId, 'click', () => {
    if (!generatedCode) { showToast('Сначала оплатите заказ!'); return; }
    copyRawText(generatedCode, `Код ${generatedCode} скопирован!`);
  });

  onEl(cfg.downloadBtnId, 'click', async () => {
    const nick = (nickInput ? nickInput.value.trim() : '') || 'ViperrGuest';
    const item = getProduct();
    const noteText = noteInput ? noteInput.value.trim() : '';
    await renderViperrPassPNG({
      nick,
      subtitleTop: cfg.kind === 'merch' ? 'VIPERR // MERCH PRE-ORDER' : 'VIPERR // DELTA CONCERT',
      itemTitle: cfg.kind === 'ticket' ? `${item.title} (${item.floor})` : item.title.toUpperCase(),
      itemSub: noteText
        ? `ПОЖЕЛАНИЕ: ${noteText}`
        : `СЧЁТ: ${EVENT_CONFIG.bankRecipient.toUpperCase()} (${EVENT_CONFIG.bankTransferCode}) · DISCORD: ${EVENT_CONFIG.organizerDiscord}`,
      priceText: item.priceText,
      accentColor: item.color,
      code: generatedCode,
      transferTag,
      filenamePrefix: cfg.kind === 'merch' ? 'VIPERR-MERCH' : 'VIPERR-TICKET'
    });
    playSfx('click');
    showToast(cfg.kind === 'merch' ? 'ЧЕК ПРЕДЗАКАЗА СКАЧАН (.PNG)' : 'БИЛЕТ СКАЧАН (.PNG)');
  });

  syncUI();
  return { open, selectProduct, close };
}

const ticketCtrl = createOrderModalController({
  kind: 'ticket',
  modalId: 'ticketModal',
  pendingKey: 'viperr_active_order_ticket',
  catalog: ZONES,
  defaultKey: 'MAIN_HALL',
  switchSelector: '#ticketModal .tier-mini-btn',
  switchDataAttr: 'zoneKey',
  closeBtnId: 'closeModalBtn',
  headingId: 'modalHeading',
  nickInputId: 'mcNickInput',
  avatarImgId: 'mcAvatarImg',
  bankAmountId: 'modalBankAmount',
  tagDisplayId: 'modalTransferTag',
  cardPriceId: 'cardPriceTag',
  nickDisplayId: 'ticketNickDisplay',
  itemDisplayId: 'ticketZoneDisplay',
  matrixCanvasId: 'ticketMiniMatrix',
  passLabelId: 'passCodeLabel',
  passValueId: 'passCodeValue',
  defaultPassLabel: 'КОД ПРОХОДА (ПОСЛЕ ОПЛАТЫ АР)',
  paidPassLabel: 'ОПЛАТА ПОДТВЕРЖДЕНА! ТВОЙ КОД ПРОХОДА:',
  copyBankBtnId: 'copyModalBankBtn',
  copyCodeBtnId: 'copyModalCodeBtn',
  copyTagBtnId: 'copyTagBtn',
  copyPassCodeBtnId: 'copyPassCodeBtn',
  verifyBtnId: 'verifyPaymentBtn',
  resetBtnId: 'resetTicketOrderBtn',
  buyAnotherBtnId: 'buyAnotherTicketBtn',
  downloadBtnId: 'downloadTicketBtn',
  pollFillId: 'ticketPollFill',
  statusNoteId: 'verifyStatusNote'
});

const merchCtrl = createOrderModalController({
  kind: 'merch',
  modalId: 'merchModal',
  pendingKey: 'viperr_active_order_merch',
  catalog: MERCH_CATALOG,
  defaultKey: 'MERCH_HEAD_KAI',
  switchSelector: '#merchModal .merch-mini-btn',
  switchDataAttr: 'merchKey',
  closeBtnId: 'closeMerchModalBtn',
  headingId: 'merchModalHeading',
  nickInputId: 'merchNickInput',
  noteInputId: 'merchNoteInput',
  avatarImgId: 'merchAvatarImg',
  bankAmountId: 'merchBankAmount',
  tagDisplayId: 'merchTransferTag',
  cardPriceId: 'merchCardPriceTag',
  nickDisplayId: 'merchNickDisplay',
  itemDisplayId: 'merchItemDisplay',
  noteDisplayId: 'merchNoteDisplay',
  matrixCanvasId: 'merchMiniMatrix',
  passLabelId: 'merchPassCodeLabel',
  passValueId: 'merchPassCodeValue',
  defaultPassLabel: 'КОД ВЫДАЧИ МЕРЧА (ПОСЛЕ ОПЛАТЫ АР)',
  paidPassLabel: 'ПРЕДЗАКАЗ ПОДТВЕРЖДЁН! КОД ВЫДАЧИ:',
  copyBankBtnId: 'copyMerchBankBtn',
  copyCodeBtnId: 'copyMerchCodeBtn',
  copyTagBtnId: 'copyMerchTagBtn',
  copyPassCodeBtnId: 'copyMerchPassCodeBtn',
  verifyBtnId: 'verifyMerchPaymentBtn',
  resetBtnId: 'resetMerchOrderBtn',
  buyAnotherBtnId: 'buyAnotherMerchBtn',
  downloadBtnId: 'downloadMerchBtn',
  pollFillId: 'merchPollFill',
  statusNoteId: 'merchVerifyStatusNote'
});

const openTicketModal = (k) => ticketCtrl.open(k);
const selectZoneInModal = (k) => ticketCtrl.selectProduct(k);
const openMerchModal = (k) => merchCtrl.open(k);
const selectMerchInModal = (k) => merchCtrl.selectProduct(k);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    ticketCtrl.close();
    merchCtrl.close();
    closeVaultModal();
    if (settingsModal) settingsModal.classList.remove('open');
  }
});

window.openTicketModal = openTicketModal;
window.selectZoneInModal = selectZoneInModal;
window.openMerchModal = openMerchModal;
window.selectMerchInModal = selectMerchInModal;
window.openPovPreview = openPovPreview;
window.toggleFacility = toggleFacility;
window.copyTextValue = copyTextValue;

/* ======================================================================
   02 // DOUBLE R SOUND DECK (ПРОЦЕДУРНЫЙ WEB AUDIO СИНТ + СПЕКТР)
   ====================================================================== */
(function initVibeDeck() {
  const canvas = byId('vibeCanvas');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  const playBtn = byId('vibePlayBtn');
  const vinyl = byId('vibeVinyl');
  const statusPill = byId('vibeStatusPill');
  const volInput = byId('vibeVolume');

  const PRESETS = {
    metal:  { title: 'HEAVY METAL BASS DRONE', label: 'HEAVY', bpm: 142, subFreq: 46.25, notes: [46.25, 46.25, 55.0, 41.2], filterHz: 420 },
    angel:  { title: 'ANGEL MAY CRY PAD', label: 'ANGEL', bpm: 128, subFreq: 51.91, notes: [51.91, 61.74, 46.25, 58.27], filterHz: 560 },
    chrome: { title: 'CHROME VOID 808 PULSE', label: 'VOID', bpm: 150, subFreq: 41.2, notes: [41.2, 41.2, 49.0, 38.89], filterHz: 360 }
  };

  let activePreset = 'metal';
  let playing = false;
  let stepTimer = null;
  let stepIdx = 0;
  let analyser = null;
  let masterGain = null;
  let visRaf = null;
  let idleTick = 0;

  function drawBars() {
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#040408';
    ctx.fillRect(0, 0, w, h);

    const bars = 48;
    const gap = 4;
    const bw = (w - gap * (bars - 1)) / bars;
    const accent = getThemeEyeCss(currentSiteTheme);

    let bins = null;
    if (playing && analyser) {
      bins = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(bins);
    }

    idleTick += 0.04;
    for (let i = 0; i < bars; i++) {
      const val = bins
        ? bins[Math.min(bins.length - 1, Math.floor((i / bars) * bins.length * 0.65))] / 255
        : (0.08 + Math.abs(Math.sin(idleTick + i * 0.35)) * 0.14);
      const bh = Math.max(4, val * (h - 14));
      const x = i * (bw + gap);
      const grad = ctx.createLinearGradient(0, h - bh, 0, h);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, accent);
      grad.addColorStop(1, 'rgba(255,255,255,0.08)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, h - bh, bw, bh);
    }

    if (playing || !document.hidden) {
      visRaf = requestAnimationFrame(drawBars);
    } else {
      visRaf = null;
    }
  }

  function triggerStep() {
    if (!playing) return;
    const ac = getAudioCtx();
    if (!ac || !masterGain) return;
    const p = PRESETS[activePreset];
    const now = ac.currentTime;
    const beatMs = 60000 / p.bpm;
    const note = p.notes[stepIdx % p.notes.length];

    // 808 sub bass + metallic saw layer
    const sub = ac.createOscillator();
    const subG = ac.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(note * 1.45, now);
    sub.frequency.exponentialRampToValueAtTime(note, now + 0.06);
    subG.gain.setValueAtTime(0.001, now);
    subG.gain.linearRampToValueAtTime(0.65, now + 0.02);
    subG.gain.exponentialRampToValueAtTime(0.001, now + (beatMs / 1000) * 1.8);
    sub.connect(subG).connect(masterGain);
    sub.start(now);
    sub.stop(now + (beatMs / 1000) * 1.9);

    if (stepIdx % 2 === 0) {
      const lead = ac.createOscillator();
      const lp = ac.createBiquadFilter();
      const lg = ac.createGain();
      lead.type = 'sawtooth';
      lead.frequency.setValueAtTime(note * 4, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(p.filterHz, now);
      lg.gain.setValueAtTime(0.001, now);
      lg.gain.linearRampToValueAtTime(0.14, now + 0.02);
      lg.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      lead.connect(lp).connect(lg).connect(masterGain);
      lead.start(now);
      lead.stop(now + 0.36);
    }

    // Crisp hi-hat tick
    const hat = ac.createOscillator();
    const hg = ac.createGain();
    hat.type = 'square';
    hat.frequency.setValueAtTime(stepIdx % 2 === 0 ? 7400 : 9200, now);
    hg.gain.setValueAtTime(0.018, now);
    hg.gain.exponentialRampToValueAtTime(0.0005, now + 0.03);
    hat.connect(hg).connect(masterGain);
    hat.start(now);
    hat.stop(now + 0.035);

    stepIdx += 1;
  }

  function startDeck() {
    const ac = getAudioCtx();
    if (!ac) { showToast('WEB AUDIO НЕДОСТУПЕН'); return; }
    if (!masterGain) {
      masterGain = ac.createGain();
      analyser = ac.createAnalyser();
      analyser.fftSize = 128;
      masterGain.connect(analyser).connect(ac.destination);
    }
    masterGain.gain.value = volInput ? Number(volInput.value) : 0.45;
    playing = true;
    stepIdx = 0;
    const p = PRESETS[activePreset];
    if (stepTimer) clearInterval(stepTimer);
    triggerStep();
    stepTimer = setInterval(triggerStep, 60000 / p.bpm);
    if (vinyl) vinyl.classList.add('spinning');
    if (statusPill) { statusPill.textContent = 'LIVE'; statusPill.classList.add('live'); }
    if (playBtn) playBtn.textContent = '■ СТОП';
  }

  function stopDeck() {
    playing = false;
    if (stepTimer) { clearInterval(stepTimer); stepTimer = null; }
    if (vinyl) vinyl.classList.remove('spinning');
    if (statusPill) { statusPill.textContent = 'STANDBY'; statusPill.classList.remove('live'); }
    if (playBtn) playBtn.textContent = '▶ ВКЛЮЧИТЬ ВАЙБ';
  }

  if (playBtn) playBtn.addEventListener('click', () => (playing ? stopDeck() : startDeck()));
  if (volInput) {
    volInput.addEventListener('input', () => {
      if (masterGain) masterGain.gain.value = Number(volInput.value);
    });
  }

  document.querySelectorAll('.vibe-preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.preset;
      if (!PRESETS[key]) return;
      activePreset = key;
      const p = PRESETS[key];
      document.querySelectorAll('.vibe-preset-btn').forEach((b) => b.classList.toggle('active', b === btn));
      setText('vibeModeTitle', p.title);
      setText('vibeModeSub', `Процедурный Web Audio синт · ${p.bpm} BPM · Без сторонних файлов`);
      setText('vibeLabelText', p.label);
      playSfx('click');
      if (playing) { startDeck(); }
    });
  });

  if (ctx && !visRaf) visRaf = requestAnimationFrame(drawBars);
})();

/* ======================================================================
   КОНСОЛЬ VIPERR.EXE
   ====================================================================== */
const COMMANDS = [
  { cmd: '/price', desc: 'Цены всех зон (16 / 24 / 32 АР)', hint: 'PRICES' },
  { cmd: '/stats', desc: 'Живая статистика продаж с сервера', hint: 'LIVE' },
  { cmd: '/tickets', desc: 'Показать мои сохранённые коды (Vault)', hint: 'VAULT' },
  { cmd: '/buy_16', desc: 'Купить билет в Обычный зал (16 АР)', hint: '16 АР' },
  { cmd: '/buy_24', desc: 'Купить билет на Боковой ярус (24 АР)', hint: '24 АР' },
  { cmd: '/buy_32', desc: 'Купить VIP Ложу сверху (32 АР)', hint: '32 АР' },
  { cmd: '/merch', desc: 'Открыть предзаказ мерча (8–10 АР)', hint: 'MERCH' },
  { cmd: '/nick', desc: 'Генератор Viperr-ника (/nick Steve)', hint: 'ID' },
  { cmd: '/ask', desc: 'Спросить у Double R (/ask вопрос)', hint: 'RR.AI' },
  { cmd: '/theme', desc: 'Сменить тему (/theme crimson|chrome|diamond|newyear)', hint: 'THEME' },
  { cmd: '/sfx', desc: 'Переключить звуковые эффекты', hint: 'AUDIO' },
  { cmd: '/vibe', desc: 'Перейти к DOUBLE R SOUND DECK', hint: 'DECK' },
  { cmd: '/arena', desc: 'Перейти к схеме зала и сцене', hint: 'MAP' },
  { cmd: '/overload', desc: 'Активировать RR OVERLOAD', hint: 'FX' },
  { cmd: '/clear', desc: 'Очистить окно консоли', hint: 'CLS' }
];

const termOutput = byId('terminalOutput');
const termInput = byId('terminalInput');
const slashMenu = byId('slashAutocomplete');
const slashListContainer = byId('slashListContainer');
const slashTriggerBtn = byId('slashTriggerBtn');
let filteredCmds = [...COMMANDS];
let selectedSlashIdx = 0;

function printTerm(text, cls = '') {
  if (!termOutput) return;
  const div = document.createElement('div');
  div.className = 'term-line ' + cls;
  div.textContent = text;
  termOutput.appendChild(div);
  termOutput.scrollTop = termOutput.scrollHeight;
}

function runViperrNickGen(rawNick) {
  const base = safeNickClean(rawNick, 'Steve').slice(0, 14);
  const leet = base.replace(/e/gi, '3').replace(/a/gi, '4').replace(/i/gi, '1');
  const variants = [`9${base}`, `Kai_${leet}`, `xX_${base}_RR`, `orph3us_${base}`];
  const roles = [
    'Зажжёт главный танцпол прямо у колонок',
    'Скупит весь бар ещё до выхода артистов',
    'Будет охранять вход в VIP, хотя сам в обычном зале',
    'Оформит предзаказ пластинки и росписи ещё до шоу',
    'Стильный наблюдатель на втором ярусе'
  ];
  const hash = [...base].reduce((a, c) => a + c.charCodeAt(0), 0);
  printTerm(`[RR.IDENTITY] Твой Viperr-ник: ${variants[hash % variants.length]} (или ${variants[(hash + 1) % variants.length]})`, 'ar');
  printTerm(`[РОЛЬ] ${roles[hash % roles.length]}`, 'vip');
}

function askDoubleROracle(question) {
  const q = question.toLowerCase();
  const openers = ['Yo, слушай сюда,', 'Брат, no cap,', 'Real shit, в этом void’е,', 'Только правда, listen:'];
  const op = openers[Math.floor(Math.random() * openers.length)];
  let reply = '';
  if (q.includes('вип') || q.includes('vip') || q.includes('32')) {
    reply = `${op} VIP за 32 АР — это pure luxury, еда фри и обзор top-tier. Бери не думая.`;
  } else if (q.includes('танцпол') || q.includes('16') || q.includes('зал')) {
    reply = `${op} за 16 АР на главном танцполе будет полный chaos и heavy metal прямо у сцены.`;
  } else if (q.includes('боков') || q.includes('24')) {
    reply = `${op} боковые за 24 АР — clean обзор сверху без лишнего шума. Smart выбор.`;
  } else if (q.includes('тег') || q.includes('оплат') || q.includes('коммент')) {
    reply = `${op} при переводе на viperr (11105) ОБЯЗАТЕЛЬНО вставляй тег VPR-xxxx в комментарий, иначе бот не привяжет платёж!`;
  } else if (q.includes('мерч') || q.includes('пластинк') || q.includes('щит') || q.includes('голов') || q.includes('роспис')) {
    reply = `${op} хватай голову Kai/9mice, щит RR или пластинку за 10 АР по предзаказу — drip гарантирован.`;
  } else if (q.includes('привет') || q.includes('ку') || q.includes('даров')) {
    reply = 'What’s up! Чистый Double R на связи. Сегодня только heavy metal и 0% фейка.';
  } else {
    const generic = [
      `${op} все звёзды говорят YES — залетай на main stage, будет crazy vibe.`,
      `${op} шансы 50/50, но с билетом на Viperr точно повезёт, for real.`,
      `${op} делай move прямо сейчас, пока лучшие места не разобрали, bro.`,
      `${op} вижу твой drip — сегодня твой день, Double R одобряет.`
    ];
    reply = generic[Math.floor(Math.random() * generic.length)];
  }
  printTerm('[RR.AI] thinking...', 'sys');
  setTimeout(() => { printTerm(`[DOUBLE R] ${reply}`, 'err'); }, 240);
}

function executeSlashCommand(rawInput) {
  if (slashMenu) slashMenu.classList.remove('open');
  if (termInput) termInput.value = '';
  const trimmed = rawInput.trim();
  if (!trimmed) return;
  printTerm(`> ${trimmed}`, 'sys');

  if (!trimmed.startsWith('/')) {
    askDoubleROracle(trimmed);
    return;
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const arg = parts.slice(1).join(' ');

  switch (cmd) {
    case '/price':
      printTerm('• Обычный зал (танцпол): 16 АР', 'ar');
      printTerm('• Боковые трибуны (2 ярус): 24 АР', 'err');
      printTerm('• VIP Ложа (2 ярус, еда + декор): 32 АР', 'vip');
      break;
    case '/stats':
      syncLiveStatsAndTicker().then(() => {
        const z = lastStatsCache.zoneCounts || {};
        printTerm(`[LIVE] Продано билетов: ${lastStatsCache.totalSold || 0} (Зал: ${z.MAIN_HALL || 0}, Бок: ${(z.SIDE_LEFT || 0) + (z.SIDE_RIGHT || 0)}, VIP: ${z.VIP || 0}) | Мерч: ${lastStatsCache.totalMerchSold || 0}`, 'ok');
      });
      break;
    case '/tickets': {
      const saved = loadVault();
      if (!saved.length) printTerm('Сохранённых кодов пока нет.', 'sys');
      else saved.slice(0, 6).forEach((t) => printTerm(`• ${t.title} (${t.nick}) → ${t.code}`, 'ok'));
      openVaultModal();
      break;
    }
    case '/buy_16': openTicketModal('MAIN_HALL'); printTerm('Открыта покупка: Обычный зал (16 АР)', 'ar'); break;
    case '/buy_24': openTicketModal('SIDE_LEFT'); printTerm('Открыта покупка: Боковой ярус (24 АР)', 'err'); break;
    case '/buy_32': openTicketModal('VIP'); printTerm('Открыта покупка: VIP Ложа (32 АР)', 'vip'); break;
    case '/merch': openMerchModal('MERCH_HEAD_KAI'); printTerm('Открыт предзаказ мерча (8–10 АР)', 'ar'); break;
    case '/nick':
      if (!arg) { if (termInput) { termInput.value = '/nick '; termInput.focus(); } printTerm('Пример: /nick Steve', 'ar'); }
      else runViperrNickGen(arg);
      break;
    case '/ask':
      if (!arg) { if (termInput) { termInput.value = '/ask '; termInput.focus(); } printTerm('Пример: /ask стоит ли брать VIP?', 'ar'); }
      else askDoubleROracle(arg);
      break;
    case '/theme':
      if (!arg) printTerm('Укажи тему: /theme crimson | chrome | diamond | newyear', 'ar');
      else { applySiteTheme(arg.toLowerCase()); printTerm(`Тема переключена: ${currentSiteTheme}`, 'ok'); }
      break;
    case '/sfx':
      setSfxEnabled(!sfxEnabled);
      printTerm(`SFX: ${sfxEnabled ? 'ON' : 'OFF'}`, 'ar');
      break;
    case '/vibe': {
      const el = byId('vibe');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      printTerm('Переход к DOUBLE R SOUND DECK...');
      break;
    }
    case '/arena': {
      const el = byId('arena');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      printTerm('Переход к схеме зала...');
      break;
    }
    case '/overload':
    case '/glitch':
      triggerRrOverload(false);
      printTerm('RR OVERLOAD EXECUTED.', 'err');
      break;
    case '/clear':
      if (termOutput) termOutput.innerHTML = '';
      break;
    default:
      printTerm('Неизвестная команда. Нажми "/" для списка или напиши вопрос без "/".', 'err');
  }
}

function renderSlashMenu(query = '/') {
  if (!slashListContainer || !slashMenu) return;
  const q = query.trim().toLowerCase();
  filteredCmds = COMMANDS.filter((c) => c.cmd.startsWith(q) || c.desc.toLowerCase().includes(q.replace('/', '')));
  if (filteredCmds.length === 0) filteredCmds = COMMANDS;
  if (selectedSlashIdx >= filteredCmds.length) selectedSlashIdx = 0;

  slashListContainer.innerHTML = '';
  filteredCmds.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slash-item' + (idx === selectedSlashIdx ? ' selected' : '');
    const cmdEl = document.createElement('span'); cmdEl.className = 'slash-cmd'; cmdEl.textContent = item.cmd;
    const descEl = document.createElement('span'); descEl.className = 'slash-desc'; descEl.textContent = item.desc;
    const hintEl = document.createElement('span'); hintEl.className = 'slash-hint'; hintEl.textContent = item.hint;
    btn.append(cmdEl, document.createTextNode(' '), descEl, document.createTextNode(' '), hintEl);
    btn.addEventListener('click', () => executeSlashCommand(item.cmd));
    bindCursorHover(btn);
    slashListContainer.appendChild(btn);
  });
  slashMenu.classList.add('open');
}

if (termInput) {
  termInput.addEventListener('input', () => {
    const val = termInput.value;
    selectedSlashIdx = 0;
    if (val.startsWith('/')) renderSlashMenu(val);
    else if (slashMenu) slashMenu.classList.remove('open');
  });
  termInput.addEventListener('keydown', (e) => {
    if (slashMenu && slashMenu.classList.contains('open')) {
      if (e.key === 'ArrowDown') { e.preventDefault(); selectedSlashIdx = (selectedSlashIdx + 1) % filteredCmds.length; renderSlashMenu(termInput.value || '/'); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); selectedSlashIdx = (selectedSlashIdx - 1 + filteredCmds.length) % filteredCmds.length; renderSlashMenu(termInput.value || '/'); return; }
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (slashMenu && slashMenu.classList.contains('open') && filteredCmds[selectedSlashIdx] && termInput.value.trim().indexOf(' ') === -1) {
        executeSlashCommand(filteredCmds[selectedSlashIdx].cmd);
      } else {
        executeSlashCommand(termInput.value);
      }
    } else if (e.key === 'Escape' && slashMenu) {
      slashMenu.classList.remove('open');
    }
  });
}

if (slashTriggerBtn) {
  slashTriggerBtn.addEventListener('click', () => {
    if (slashMenu && slashMenu.classList.contains('open')) slashMenu.classList.remove('open');
    else if (termInput) { termInput.value = '/'; termInput.focus(); renderSlashMenu('/'); }
  });
}
document.addEventListener('click', (e) => {
  if (slashMenu && !e.target.closest('.slash-menu-wrapper')) slashMenu.classList.remove('open');
});
window.addEventListener('resize', () => {
  if (document.body.classList.contains('theme-newyear')) initSnowflakes();
});

/* ======================================================================
   3D-ЗМЕИ (THREE.JS r149): ОСВОБОЖДЕНИЕ TEST-КОНТЕКСТА + СМЕНА ЦВЕТА ЧАСТИЦ
   ====================================================================== */
(function initViper3DSystem() {
  try {
    if (typeof THREE === 'undefined') return;

    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
    if (!gl) return;
    // Не держим лишний 4-й WebGL-контекст в памяти
    try {
      const loseExt = gl.getExtension('WEBGL_lose_context');
      if (loseExt) loseExt.loseContext();
    } catch {}

    function buildStudioEnvCanvas() {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 512;
      const ctx = c.getContext('2d');
      const base = ctx.createLinearGradient(0, 0, 0, 512);
      base.addColorStop(0.0, '#101018');
      base.addColorStop(0.42, '#020204');
      base.addColorStop(0.5, '#07070b');
      base.addColorStop(1.0, '#010102');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 1024, 512);

      const addSoftbox = (x, y, w, h, alpha = 1) => {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.18, `rgba(255,255,255,${alpha})`);
        g.addColorStop(0.82, `rgba(244,244,252,${alpha})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
      };
      addSoftbox(40, 22, 390, 82, 0.98);
      addSoftbox(540, 18, 430, 74, 0.96);
      addSoftbox(0, 212, 1024, 28, 0.92);
      addSoftbox(60, 290, 320, 22, 0.65);
      addSoftbox(630, 296, 340, 24, 0.72);
      addSoftbox(180, 420, 660, 36, 0.42);
      [130, 470, 780].forEach((vx) => {
        const vg = ctx.createLinearGradient(vx, 0, vx + 76, 0);
        vg.addColorStop(0, 'rgba(255,255,255,0)');
        vg.addColorStop(0.5, 'rgba(255,255,255,0.88)');
        vg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = vg;
        ctx.fillRect(vx, 65, 76, 355);
      });
      return c;
    }

    function buildViperScaleCanvases(variant = 'chrome') {
      const colorCanvas = document.createElement('canvas');
      const bumpCanvas = document.createElement('canvas');
      const roughCanvas = document.createElement('canvas');
      colorCanvas.width = bumpCanvas.width = roughCanvas.width = 512;
      colorCanvas.height = bumpCanvas.height = roughCanvas.height = 512;
      const cCtx = colorCanvas.getContext('2d');
      const bCtx = bumpCanvas.getContext('2d');
      const rCtx = roughCanvas.getContext('2d');
      const isSteel = variant === 'steel';

      cCtx.fillStyle = isSteel ? '#121218' : '#3a3a45'; cCtx.fillRect(0, 0, 512, 512);
      bCtx.fillStyle = '#0f0f0f'; bCtx.fillRect(0, 0, 512, 512);
      rCtx.fillStyle = '#707070'; rCtx.fillRect(0, 0, 512, 512);

      const rows = 16, cols = 12, dx = 512 / rows, dy = 512 / cols;
      for (let r = -1; r <= rows; r++) {
        for (let col = -1; col <= cols; col++) {
          const cx = r * dx + (col % 2 === 0 ? 0 : dx * 0.5);
          const cy = col * dy;
          const drawScale = (ctx, pad) => {
            ctx.beginPath();
            ctx.moveTo(cx + dx * (0.58 - pad), cy);
            ctx.lineTo(cx, cy + dy * (0.54 - pad));
            ctx.lineTo(cx - dx * (0.5 - pad), cy);
            ctx.lineTo(cx, cy - dy * (0.54 - pad));
            ctx.closePath();
          };
          const vNorm = ((cy % 512) + 512) % 512 / 512;
          const isBelly = vNorm > 0.37 && vNorm < 0.63;
          const chevron = ((r + Math.abs(Math.floor(col - cols * 0.5))) % 4 === 0);

          const gCol = cCtx.createLinearGradient(cx - dx * 0.42, cy, cx + dx * 0.42, cy);
          if (isBelly) {
            gCol.addColorStop(0, isSteel ? '#5c5c6c' : '#d8d8e6');
            gCol.addColorStop(1, isSteel ? '#8e8ea2' : '#ffffff');
          } else {
            gCol.addColorStop(0, isSteel ? '#1c1c24' : (chevron ? '#5d5d6d' : '#a8a8ba'));
            gCol.addColorStop(1, isSteel ? (chevron ? '#444454' : '#76768a') : '#ffffff');
          }
          cCtx.fillStyle = gCol; drawScale(cCtx, 0.05); cCtx.fill();

          const gBump = bCtx.createLinearGradient(cx - dx * 0.42, cy, cx + dx * 0.42, cy);
          gBump.addColorStop(0, '#444444'); gBump.addColorStop(0.65, '#dcdcdc'); gBump.addColorStop(1, '#ffffff');
          bCtx.fillStyle = gBump; drawScale(bCtx, 0.07); bCtx.fill();

          rCtx.fillStyle = isSteel ? '#282828' : '#181818'; drawScale(rCtx, 0.1); rCtx.fill();
        }
      }
      return { colorCanvas, bumpCanvas, roughCanvas };
    }

    function buildGlowSpriteCanvas() {
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.3, 'rgba(255,255,255,0.65)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
      return c;
    }

    const sharedEnvCanvas = buildStudioEnvCanvas();
    const sharedGlowCanvas = buildGlowSpriteCanvas();
    const scaleCanvasesChrome = buildViperScaleCanvases('chrome');
    const scaleCanvasesSteel = buildViperScaleCanvases('steel');

    const eyeMaterialRegistry = [];
    const eyeSpriteMaterialRegistry = [];
    const accentLightRegistry = [];
    const accentFxMaterialRegistry = [];
    const emberGeoRegistry = [];

    function createSnakeMaterialsForContext(variant = 'chrome') {
      const src = variant === 'steel' ? scaleCanvasesSteel : scaleCanvasesChrome;
      const colorTex = new THREE.CanvasTexture(src.colorCanvas);
      const bumpTex = new THREE.CanvasTexture(src.bumpCanvas);
      const roughTex = new THREE.CanvasTexture(src.roughCanvas);
      [colorTex, bumpTex, roughTex].forEach((t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(16, 2);
        t.needsUpdate = true;
      });
      colorTex.encoding = THREE.sRGBEncoding;
      return new THREE.MeshStandardMaterial({
        color: variant === 'steel' ? 0xc2c2d4 : 0xffffff,
        map: colorTex, bumpMap: bumpTex, bumpScale: 0.036, roughnessMap: roughTex,
        metalness: 0.96, roughness: 0.14, envMapIntensity: 1.95
      });
    }

    function createChromeMaterial(variant = 'chrome') {
      return new THREE.MeshStandardMaterial({
        color: variant === 'steel' ? 0x3b3b48 : 0xf4f4fa,
        metalness: variant === 'steel' ? 0.95 : 0.97,
        roughness: variant === 'steel' ? 0.15 : 0.1,
        envMapIntensity: 1.95
      });
    }

    function createEyeMaterial() {
      const eyeHex = getThemeEyeHex(currentSiteTheme);
      const mat = new THREE.MeshStandardMaterial({ color: eyeHex, emissive: eyeHex, emissiveIntensity: 3.2, roughness: 0.06, metalness: 0.1 });
      eyeMaterialRegistry.push(mat);
      return mat;
    }

    function createEyeGlowSprite() {
      const tex = new THREE.CanvasTexture(sharedGlowCanvas);
      const mat = new THREE.SpriteMaterial({
        map: tex, color: getThemeEyeHex(currentSiteTheme), transparent: true, opacity: 0.82,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      eyeSpriteMaterialRegistry.push(mat);
      const sp = new THREE.Sprite(mat);
      sp.scale.set(0.45, 0.45, 1);
      return sp;
    }

    update3DTheme = (theme) => {
      const hex = getThemeEyeHex(theme);
      const themeCol = new THREE.Color(hex);
      eyeMaterialRegistry.forEach((m) => { m.color.setHex(hex); m.emissive.setHex(hex); });
      eyeSpriteMaterialRegistry.forEach((m) => { m.color.setHex(hex); });
      accentLightRegistry.forEach((l) => { l.color.setHex(hex); });
      accentFxMaterialRegistry.forEach((m) => { m.color.setHex(hex); if (m.emissive) m.emissive.setHex(hex); });
      emberGeoRegistry.forEach((geo) => {
        const colAttr = geo.attributes.color;
        if (!colAttr) return;
        for (let i = 0; i < colAttr.count; i += 2) {
          colAttr.setXYZ(i, themeCol.r, themeCol.g, themeCol.b);
        }
        colAttr.needsUpdate = true;
      });
    };

    function buildViperBodyGeometry(curve, opts = {}) {
      const tubularSegments = opts.tubularSegments || 132;
      const radialSegments = opts.radialSegments || 22;
      const maxRadius = opts.maxRadius || 0.11;
      const hoodFactor = opts.hoodFactor !== undefined ? opts.hoodFactor : 0.42;
      const initialDorsal = (opts.initialDorsal || new THREE.Vector3(0, 1, 0)).clone().normalize();
      const points = [], tangents = [], normals = [], binormals = [];

      for (let i = 0; i <= tubularSegments; i++) {
        const u = i / tubularSegments;
        points.push(curve.getPointAt(u));
        tangents.push(curve.getTangentAt(u).normalize());
      }
      let n0 = initialDorsal.clone().addScaledVector(tangents[0], -initialDorsal.dot(tangents[0]));
      if (n0.lengthSq() < 1e-6) {
        const fb = Math.abs(tangents[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
        n0 = fb.addScaledVector(tangents[0], -fb.dot(tangents[0]));
      }
      n0.normalize();
      normals.push(n0);
      binormals.push(new THREE.Vector3().crossVectors(tangents[0], n0).normalize());

      const qStep = new THREE.Quaternion();
      for (let i = 1; i <= tubularSegments; i++) {
        qStep.setFromUnitVectors(tangents[i - 1], tangents[i]);
        const n = normals[i - 1].clone().applyQuaternion(qStep);
        n.addScaledVector(tangents[i], -n.dot(tangents[i])).normalize();
        normals.push(n);
        binormals.push(new THREE.Vector3().crossVectors(tangents[i], n).normalize());
      }

      const cols = radialSegments + 1;
      const positions = [], uvs = [], indices = [];
      for (let i = 0; i <= tubularSegments; i++) {
        const u = i / tubularSegments, p = points[i], N = normals[i], B = binormals[i];
        const neckPinch = 0.68 + 0.32 * Math.sin(Math.min(u / 0.1, 1) * Math.PI * 0.5);
        const hoodPulse = Math.exp(-Math.pow((u - 0.11) / 0.075, 2));
        const hoodFlare = 1.0 + hoodFactor * 0.38 * hoodPulse;
        const tailT = Math.max(0, (u - 0.22) / 0.78);
        const taper = Math.pow(Math.max(0.008, 1 - tailT), 0.95);
        const baseR = i === tubularSegments ? 0.002 * maxRadius : maxRadius * neckPinch * hoodFlare * taper;
        const hoodLateral = 1.08 + hoodFactor * hoodPulse;
        for (let j = 0; j <= radialSegments; j++) {
          const v = j / radialSegments, theta = v * Math.PI * 2;
          const cosT = Math.cos(theta), sinT = Math.sin(theta);
          const ridge = cosT > 0.25 ? Math.pow(cosT, 6) * 0.22 * (1 - 0.55 * u) : 0;
          const rN = baseR * ((cosT < 0 ? 0.78 : 0.95) + ridge) * cosT;
          const rB = baseR * hoodLateral * sinT;
          positions.push(p.x + N.x * rN + B.x * rB, p.y + N.y * rN + B.y * rB, p.z + N.z * rN + B.z * rB);
          uvs.push(u, v);
        }
      }
      for (let i = 0; i < tubularSegments; i++) {
        for (let j = 0; j < radialSegments; j++) {
          const a = i * cols + j, b = (i + 1) * cols + j, c = (i + 1) * cols + (j + 1), d = i * cols + (j + 1);
          indices.push(a, d, b, d, c, b);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const nAttr = geo.attributes.normal;
      for (let i = 0; i <= tubularSegments; i++) {
        const i0 = (i * cols) * 3, il = (i * cols + radialSegments) * 3;
        const nx = nAttr.array[i0] + nAttr.array[il];
        const ny = nAttr.array[i0 + 1] + nAttr.array[il + 1];
        const nz = nAttr.array[i0 + 2] + nAttr.array[il + 2];
        const len = Math.hypot(nx, ny, nz) || 1;
        nAttr.array[i0] = nAttr.array[il] = nx / len;
        nAttr.array[i0 + 1] = nAttr.array[il + 1] = ny / len;
        nAttr.array[i0 + 2] = nAttr.array[il + 2] = nz / len;
      }
      nAttr.needsUpdate = true;
      return { geometry: geo, neckFrame: { pos: points[0], tangent: tangents[0], normal: normals[0], binormal: binormals[0] } };
    }

    function buildUpperSkullGeometry() {
      const steps = 20, rad = 20, cols = rad + 1, positions = [], indices = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, z = -0.15 + t * 1.28;
        let halfW = t < 0.28 ? 0.28 + 0.42 * Math.sin((t / 0.28) * Math.PI * 0.5) : 0.7 * (1 - Math.pow((t - 0.28) / 0.72, 1.32)) + 0.08 * (1 - (t - 0.28) / 0.72);
        if (t > 0.94) halfW *= Math.max(0.06, (1 - t) / 0.06);
        const archH = t < 0.34 ? 0.26 + 0.16 * (t / 0.34) : 0.42 * (1 - Math.pow((t - 0.34) / 0.66, 1.15)) + 0.06;
        for (let j = 0; j <= rad; j++) {
          const theta = (j / rad) * Math.PI * 2, sinT = Math.sin(theta), cosT = Math.cos(theta);
          let x = sinT * halfW, y;
          if (cosT >= -0.12) {
            y = Math.max(0, cosT) * archH;
            y += Math.exp(-Math.pow((t - 0.5) / 0.16, 2)) * Math.exp(-Math.pow((Math.abs(sinT) - 0.66) / 0.22, 2)) * 0.17;
            if (t > 0.38 && Math.abs(sinT) < 0.32) y -= 0.035 * (1 - Math.abs(sinT) / 0.32);
          } else { y = 0.02 + (cosT + 0.12) * 0.05; x *= 0.86; }
          if (i === 0 || i === steps) { const cs = i === 0 ? 0.5 : 0.04; x *= cs; y *= cs; }
          positions.push(x, y, z);
        }
      }
      for (let i = 0; i < steps; i++) {
        for (let j = 0; j < rad; j++) {
          const a = i * cols + j, b = (i + 1) * cols + j, c = (i + 1) * cols + (j + 1), d = i * cols + (j + 1);
          indices.push(a, b, d, b, c, d);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }

    function buildLowerJawGeometry() {
      const steps = 14, rad = 14, cols = rad + 1, positions = [], indices = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, z = t * 0.98;
        const halfW = t < 0.25 ? 0.34 + 0.14 * (t / 0.25) : 0.48 * (1 - Math.pow((t - 0.25) / 0.75, 1.35)) + 0.05;
        const depth = 0.15 * (1 - 0.55 * t);
        for (let j = 0; j <= rad; j++) {
          const theta = (j / rad) * Math.PI * 2;
          let x = Math.sin(theta) * (i === steps ? 0.04 : halfW);
          let y = Math.cos(theta) < 0 ? Math.cos(theta) * depth : Math.cos(theta) * 0.03;
          if (i === 0) { x *= 0.62; y *= 0.62; }
          positions.push(x, y, z);
        }
      }
      for (let i = 0; i < steps; i++) {
        for (let j = 0; j < rad; j++) {
          const a = i * cols + j, b = (i + 1) * cols + j, c = (i + 1) * cols + (j + 1), d = i * cols + (j + 1);
          indices.push(a, b, d, b, c, d);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }

    const sharedUpperSkullGeo = buildUpperSkullGeometry();
    const sharedLowerJawGeo = buildLowerJawGeometry();
    const sharedFangMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.45, roughness: 0.08, emissive: 0x3f3f46 });
    const sharedTongueMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 1.45, roughness: 0.18, metalness: 0.2 });
    const sharedPupilMat = new THREE.MeshBasicMaterial({ color: 0x030305 });

    function buildViperHeadGroup(bodyMat, headScale = 0.36) {
      const headRoot = new THREE.Group();
      const scaled = new THREE.Group();
      scaled.scale.setScalar(headScale);
      headRoot.add(scaled);
      scaled.add(new THREE.Mesh(sharedUpperSkullGeo, bodyMat));

      [-1, 1].forEach((side) => {
        const browMain = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.56, 6), bodyMat);
        browMain.position.set(side * 0.37, 0.3, 0.38);
        browMain.rotation.set(-Math.PI * 0.35, side * 0.26, side * -0.46);
        browMain.scale.set(0.62, 1, 0.95);
        scaled.add(browMain);
        const browSub = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 5), bodyMat);
        browSub.position.set(side * 0.44, 0.24, 0.22);
        browSub.rotation.set(-Math.PI * 0.38, side * 0.34, side * -0.58);
        scaled.add(browSub);
      });

      const eyeMat = createEyeMaterial();
      const eyeGeo = new THREE.SphereGeometry(0.11, 14, 12);
      const pupilGeo = new THREE.BoxGeometry(0.025, 0.14, 0.044);
      [-1, 1].forEach((side) => {
        const eg = new THREE.Group();
        eg.position.set(side * 0.36, 0.16, 0.59);
        eg.rotation.set(-0.12, side * 0.34, side * -0.18);
        const em = new THREE.Mesh(eyeGeo, eyeMat);
        em.scale.set(0.78, 0.65, 1.45);
        eg.add(em);
        const pupil = new THREE.Mesh(pupilGeo, sharedPupilMat);
        pupil.position.set(side * 0.072, 0, 0.026);
        eg.add(pupil);
        const glow = createEyeGlowSprite();
        glow.position.set(side * 0.09, 0, 0.04);
        eg.add(glow);
        scaled.add(eg);
      });

      const fangGeo = new THREE.ConeGeometry(0.044, 0.32, 10);
      [-1, 1].forEach((side) => {
        const f = new THREE.Mesh(fangGeo, sharedFangMat);
        f.position.set(side * 0.145, -0.12, 0.8);
        f.rotation.set(Math.PI + 0.22, 0, side * -0.08);
        scaled.add(f);
      });

      const jawPivot = new THREE.Group();
      jawPivot.position.set(0, -0.04, 0.04);
      jawPivot.rotation.x = 0.44;
      jawPivot.add(new THREE.Mesh(sharedLowerJawGeo, bodyMat));
      const ltGeo = new THREE.ConeGeometry(0.025, 0.14, 8);
      [-1, 1].forEach((side) => {
        const lt = new THREE.Mesh(ltGeo, sharedFangMat);
        lt.position.set(side * 0.1, 0.05, 0.78);
        lt.rotation.x = -0.15;
        jawPivot.add(lt);
      });
      scaled.add(jawPivot);

      const tonguePivot = new THREE.Group();
      tonguePivot.position.set(0, -0.04, 0.48);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.76, 6), sharedTongueMat);
      stem.rotation.x = Math.PI * 0.5;
      stem.position.z = 0.38;
      tonguePivot.add(stem);
      [-1, 1].forEach((side) => {
        const fork = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.26, 6), sharedTongueMat);
        fork.rotation.x = Math.PI * 0.5;
        fork.rotation.z = side * -0.48;
        fork.position.set(side * 0.052, 0, 0.82);
        tonguePivot.add(fork);
      });
      scaled.add(tonguePivot);
      return { headRoot, jawPivot, tonguePivot, eyeMat };
    }

    function createViperFromCurve(curve, opts = {}) {
      const skinMat = createSnakeMaterialsForContext(opts.variant || 'chrome');
      const { geometry, neckFrame } = buildViperBodyGeometry(curve, opts);
      const headRig = buildViperHeadGroup(skinMat, opts.headScale || 0.36);
      const forward = neckFrame.tangent.clone().negate();
      const basis = new THREE.Matrix4().makeBasis(neckFrame.binormal, neckFrame.normal, forward);
      headRig.headRoot.quaternion.setFromRotationMatrix(basis);
      headRig.headRoot.position.copy(neckFrame.pos);

      const viperGroup = new THREE.Group();
      viperGroup.add(new THREE.Mesh(geometry, skinMat), headRig.headRoot);
      return {
        group: viperGroup, headRoot: headRig.headRoot, baseHeadQuat: headRig.headRoot.quaternion.clone(),
        jawPivot: headRig.jawPivot, tonguePivot: headRig.tonguePivot, eyeMat: headRig.eyeMat, phase: opts.phase || 0
      };
    }

    function animateViperFace(viper, elapsed, surge = 0) {
      const p = elapsed + viper.phase;
      viper.jawPivot.rotation.x = 0.4 + Math.sin(p * 2.2) * 0.07 + surge * 0.24;
      const cycle = (p * 0.58) % 1;
      const active = cycle < 0.4 ? Math.sin((cycle / 0.4) * Math.PI) : 0;
      const ext = Math.max(active, surge * 0.92);
      viper.tonguePivot.scale.z = 0.35 + ext * 1.15;
      viper.tonguePivot.rotation.x = ext > 0.15 ? Math.sin(p * 28) * 0.15 : 0;
      viper.tonguePivot.rotation.y = ext > 0.15 ? Math.cos(p * 18) * 0.1 : 0;
      viper.eyeMat.emissiveIntensity = 3.0 + Math.sin(p * 3.2) * 0.5 + surge * 3.6;
    }

    function setupManagedRenderer(canvas, fov, near, far) {
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.32;
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); });

      const scene = new THREE.Scene();
      try {
        const rawEnvTex = new THREE.CanvasTexture(sharedEnvCanvas);
        rawEnvTex.mapping = THREE.EquirectangularReflectionMapping;
        rawEnvTex.encoding = THREE.sRGBEncoding;
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        scene.environment = pmrem.fromEquirectangular(rawEnvTex).texture;
        rawEnvTex.dispose();
        pmrem.dispose();
      } catch {
        const fb = new THREE.CanvasTexture(sharedEnvCanvas);
        fb.mapping = THREE.EquirectangularReflectionMapping;
        fb.encoding = THREE.sRGBEncoding;
        scene.environment = fb;
      }

      const camera = new THREE.PerspectiveCamera(fov, 1, near, far);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x0e0e16, 0.85));
      const key = new THREE.DirectionalLight(0xffffff, 2.35); key.position.set(4, 7, 7); scene.add(key);
      const rim = new THREE.DirectionalLight(getThemeEyeHex(currentSiteTheme), 1.9); rim.position.set(-5, 2, -3); scene.add(rim);
      accentLightRegistry.push(rim);
      const fill = new THREE.DirectionalLight(0xe2e8f0, 1.15); fill.position.set(-3, -2, 7); scene.add(fill);
      return { renderer, scene, camera };
    }

    function create3DEmbersField(count, sx, sy, sz) {
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const speeds = new Float32Array(count);
      const themeCol = new THREE.Color(getThemeEyeHex(currentSiteTheme));
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * sx;
        pos[i * 3 + 1] = (Math.random() - 0.5) * sy;
        pos[i * 3 + 2] = (Math.random() - 0.5) * sz;
        speeds[i] = 0.28 + Math.random() * 0.65;
        const c = i % 2 === 0 ? themeCol : new THREE.Color(0xffffff);
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      emberGeoRegistry.push(geo);
      const mat = new THREE.PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
      return { points: new THREE.Points(geo, mat), geo, speeds, spreadY: sy };
    }

    function registerVisibilityLoop(targetEl, onResize, onTick) {
      let rafId = null, isVisible = false, lastTime = performance.now(), elapsed = 0;
      const syncSize = () => onResize();
      const loop = (now) => {
        if (!isVisible || document.hidden) { rafId = null; return; }
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        elapsed += dt;
        onTick(elapsed, dt);
        rafId = requestAnimationFrame(loop);
      };
      const start = () => {
        if (isVisible && !document.hidden && !rafId) {
          lastTime = performance.now();
          syncSize();
          rafId = requestAnimationFrame(loop);
        }
      };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          for (const e of entries) { isVisible = e.isIntersecting; if (isVisible) start(); }
        }, { threshold: 0.02 }).observe(targetEl);
      } else { isVisible = true; start(); }
      if ('ResizeObserver' in window) new ResizeObserver(syncSize).observe(targetEl);
      else window.addEventListener('resize', syncSize);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
    }

    // 1. HERO
    const heroCanvas = byId('heroSnakesCanvas');
    if (heroCanvas) {
      const { renderer, scene, camera } = setupManagedRenderer(heroCanvas, 38, 0.1, 40);
      camera.position.set(0, 0, 10.8);
      const heroRig = new THREE.Group();
      scene.add(heroRig);

      const ringMat = createChromeMaterial('steel');
      const trimMat = createChromeMaterial('chrome');
      heroRig.add(new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.05, 16, 112), ringMat));
      heroRig.add(new THREE.Mesh(new THREE.TorusGeometry(2.24, 0.02, 10, 112), trimMat));
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.OctahedronGeometry(k % 2 === 0 ? 0.13 : 0.08, 0), trimMat);
        spike.position.set(Math.cos(ang) * 2.38, Math.sin(ang) * 2.38, 0);
        spike.scale.set(0.65, 1.45, 0.65);
        spike.rotation.z = ang - Math.PI * 0.5;
        heroRig.add(spike);
      }

      const surgeLight = new THREE.PointLight(getThemeEyeHex(currentSiteTheme), 0, 14);
      surgeLight.position.set(0, 0, 2.6);
      heroRig.add(surgeLight);
      accentLightRegistry.push(surgeLight);

      const heroEmbers = create3DEmbersField(52, 6.6, 6.6, 3.2);
      scene.add(heroEmbers.points);

      const makeHeroCurve = (offset) => {
        const pts = [];
        for (let i = 0; i <= 48; i++) {
          const u = i / 48, a = 0.68 + offset + u * Math.PI * 1.58;
          const r = 2.4 + Math.sin(u * Math.PI * 2.6) * 0.34 - Math.exp(-u * 10) * 0.28;
          const z = Math.cos(u * Math.PI * 2.6) * 0.38 + Math.exp(-u * 12) * 0.96;
          pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z));
        }
        return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
      };

      const snakeA = createViperFromCurve(makeHeroCurve(0), { variant: 'chrome', maxRadius: 0.115, headScale: 0.39, hoodFactor: 0.45, initialDorsal: new THREE.Vector3(0, 0, 1), phase: 0 });
      const snakeB = createViperFromCurve(makeHeroCurve(Math.PI), { variant: 'steel', maxRadius: 0.115, headScale: 0.39, hoodFactor: 0.45, initialDorsal: new THREE.Vector3(0, 0, 1), phase: 1.7 });
      heroRig.add(snakeA.group, snakeB.group);

      let surge = 0, spinImpulse = 0, rotX = 0, rotY = 0;
      const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
      triggerHero3DSurge = () => { surge = 1.0; spinImpulse += Math.PI * 1.25; };

      registerVisibilityLoop(heroCanvas, () => {
        const w = Math.max(1, heroCanvas.clientWidth), h = Math.max(1, heroCanvas.clientHeight);
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      }, (elapsed, dt) => {
        surge = Math.max(0, surge - dt * 1.15);
        spinImpulse *= Math.exp(-dt * 3.8);
        rotX += (heroMouseNormY * 0.24 - rotX) * Math.min(1, dt * 6);
        rotY += (heroMouseNormX * 0.3 - rotY) * Math.min(1, dt * 6);
        heroRig.rotation.set(rotX + Math.sin(elapsed * 0.9) * 0.04, rotY + Math.cos(elapsed * 0.7) * 0.05, elapsed * 0.16 + spinImpulse);
        heroRig.position.y = Math.sin(elapsed * 1.35) * 0.08;
        surgeLight.intensity = surge * 5.6;

        const ep = heroEmbers.geo.attributes.position;
        for (let i = 0; i < heroEmbers.speeds.length; i++) {
          let y = ep.getY(i) + dt * heroEmbers.speeds[i] * (1 + surge * 3);
          if (y > heroEmbers.spreadY * 0.5) y = -heroEmbers.spreadY * 0.5;
          ep.setY(i, y);
        }
        ep.needsUpdate = true;
        heroEmbers.points.rotation.y = elapsed * 0.15;
        [snakeA, snakeB].forEach((s) => {
          tmpE.set(heroMouseNormY * 0.2, heroMouseNormX * 0.24, 0);
          tmpQ.setFromEuler(tmpE);
          s.headRoot.quaternion.copy(s.baseHeadQuat).multiply(tmpQ);
          animateViperFace(s, elapsed, surge);
        });
        renderer.render(scene, camera);
      });
    }

    // 2. MAIN STAGE
    const stageBanner = byId('stageBanner');
    const stageCanvas = byId('stageSnakesCanvas');
    if (stageBanner && stageCanvas) {
      const { renderer, scene, camera } = setupManagedRenderer(stageCanvas, 34, 0.1, 40);
      camera.position.set(0, 0.02, 6.4);

      const sigil = new THREE.Group(); sigil.position.set(0, 0, -1.9); scene.add(sigil);
      const sigilMat = new THREE.MeshBasicMaterial({ color: getThemeEyeHex(currentSiteTheme), transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending });
      accentFxMaterialRegistry.push(sigilMat);
      const outerSigil = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.016, 8, 64), sigilMat);
      const innerDiamond = new THREE.Mesh(new THREE.RingGeometry(0.78, 0.81, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
      sigil.add(outerSigil, innerDiamond);

      const beamMat = new THREE.MeshBasicMaterial({ color: getThemeEyeHex(currentSiteTheme), transparent: true, opacity: 0.1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      accentFxMaterialRegistry.push(beamMat);
      const beamGeo = new THREE.ConeGeometry(1.5, 5.6, 16, 1, true); beamGeo.translate(0, -2.8, 0);
      const beamL = new THREE.Mesh(beamGeo, beamMat); beamL.position.set(-2.4, 2.7, -1.4);
      const beamR = new THREE.Mesh(beamGeo, beamMat); beamR.position.set(2.4, 2.7, -1.4);
      scene.add(beamL, beamR);

      const stageEmbers = create3DEmbersField(78, 12.0, 3.4, 2.6);
      scene.add(stageEmbers.points);

      const leftH = new THREE.Group(), rightH = new THREE.Group();
      scene.add(leftH, rightH);

      const makeStageCurve = (side) => new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * -0.34, 0.54, 0.58), new THREE.Vector3(side * -0.14, 0.52, 0.24),
        new THREE.Vector3(side * 0.14, 0.26, -0.06), new THREE.Vector3(side * 0.04, -0.12, 0.1),
        new THREE.Vector3(side * -0.26, -0.44, 0.34), new THREE.Vector3(side * 0.05, -0.58, 0.46),
        new THREE.Vector3(side * 0.42, -0.66, 0.1), new THREE.Vector3(side * 0.12, -0.72, -0.38),
        new THREE.Vector3(side * -0.4, -0.78, -0.22), new THREE.Vector3(side * -0.36, -0.82, 0.34),
        new THREE.Vector3(side * 0.22, -0.84, 0.46), new THREE.Vector3(side * 0.52, -0.85, 0.06)
      ], false, 'catmullrom', 0.52);

      const addPlinth = (holder) => {
        const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.65, 0.06, 36), createChromeMaterial('steel'));
        disk.position.set(0, -0.9, 0.04);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.015, 8, 48), createEyeMaterial());
        rim.rotation.x = Math.PI * 0.5; rim.position.set(0, -0.87, 0.04);
        holder.add(disk, rim);
      };

      const leftGuard = createViperFromCurve(makeStageCurve(-1), { variant: 'chrome', maxRadius: 0.115, headScale: 0.36, hoodFactor: 0.55, tubularSegments: 136, initialDorsal: new THREE.Vector3(0, 0.4, 1), phase: 0 });
      const rightGuard = createViperFromCurve(makeStageCurve(1), { variant: 'chrome', maxRadius: 0.115, headScale: 0.36, hoodFactor: 0.55, tubularSegments: 136, initialDorsal: new THREE.Vector3(0, 0.4, 1), phase: 1.55 });
      addPlinth(leftH); addPlinth(rightH);
      leftH.add(leftGuard.group); rightH.add(rightGuard.group);

      registerVisibilityLoop(stageBanner, () => {
        const w = Math.max(1, stageCanvas.clientWidth), h = Math.max(1, stageCanvas.clientHeight);
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
        const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z * camera.aspect;
        const compact = w < 640, sc = compact ? 0.68 : (w < 960 ? 0.88 : 1.05), ax = Math.max(1.3, halfW * (compact ? 0.77 : 0.72));
        leftH.position.set(-ax, 0.04, 0.15); leftH.scale.setScalar(sc); leftH.rotation.y = 0.22;
        rightH.position.set(ax, 0.04, 0.15); rightH.scale.setScalar(sc); rightH.rotation.y = -0.22;
      }, (elapsed, dt) => {
        leftGuard.group.position.y = Math.sin(elapsed * 1.35) * 0.025;
        leftGuard.group.rotation.z = Math.sin(elapsed * 0.9) * 0.025;
        rightGuard.group.position.y = Math.sin(elapsed * 1.35 + 0.6) * 0.025;
        rightGuard.group.rotation.z = -Math.sin(elapsed * 0.9 + 0.6) * 0.025;
        animateViperFace(leftGuard, elapsed, 0); animateViperFace(rightGuard, elapsed, 0);
        outerSigil.rotation.z = elapsed * 0.35; innerDiamond.rotation.z = -elapsed * 0.28;
        sigil.scale.setScalar(1 + Math.sin(elapsed * 2.4) * 0.06);
        beamL.rotation.z = 0.28 + Math.sin(elapsed * 1.1) * 0.22;
        beamR.rotation.z = -0.28 - Math.sin(elapsed * 1.1) * 0.22;
        const sp = stageEmbers.geo.attributes.position;
        for (let i = 0; i < stageEmbers.speeds.length; i++) {
          let y = sp.getY(i) + dt * stageEmbers.speeds[i];
          if (y > stageEmbers.spreadY * 0.5) y = -stageEmbers.spreadY * 0.5;
          sp.setY(i, y);
        }
        sp.needsUpdate = true;
        renderer.render(scene, camera);
      });
    }

    // 3. FOOTER OUROBOROS
    const footerCanvas = byId('footerSnakeCanvas');
    if (footerCanvas) {
      const { renderer, scene, camera } = setupManagedRenderer(footerCanvas, 34, 0.1, 30);
      camera.position.set(0, 1.35, 4.5); camera.lookAt(0, 0, 0);
      const ouroRig = new THREE.Group(); scene.add(ouroRig);
      const pts = [];
      for (let i = 0; i <= 44; i++) {
        const u = i / 44, a = 0.25 + u * Math.PI * 1.78;
        const r = 1.08 + Math.sin(u * Math.PI * 3) * 0.08;
        const y = Math.sin(u * Math.PI * 2) * 0.16 + (u < 0.14 ? (0.14 - u) * 0.72 : 0);
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      const ouro = createViperFromCurve(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5), {
        variant: 'chrome', maxRadius: 0.115, headScale: 0.36, hoodFactor: 0.35, tubularSegments: 112, initialDorsal: new THREE.Vector3(0, 1, 0), phase: 0.8
      });
      ouroRig.add(ouro.group); ouroRig.rotation.x = 0.36;

      registerVisibilityLoop(footerCanvas, () => {
        const w = Math.max(1, footerCanvas.clientWidth), h = Math.max(1, footerCanvas.clientHeight);
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      }, (elapsed) => {
        ouroRig.rotation.y = elapsed * 0.45;
        ouroRig.position.y = Math.sin(elapsed * 1.6) * 0.05;
        animateViperFace(ouro, elapsed, 0);
        renderer.render(scene, camera);
      });
    }
  } catch (err) {
    console.warn('[Viper3D]', err);
  }
})();
