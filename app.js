/* ======================================================================
   НАСТРОЙКИ ИВЕНТА И ИНТЕГРАЦИИ С БАНКОМ DELTAMINE
   ====================================================================== */
const EVENT_CONFIG = {
  serverIp: "MC.DELTA-MINE.FUN",
  deltaBankUrl: "https://delta-mine.fun",
  bankRecipient: "VipeRR",
  verifyApiUrl: "/api"
};

const ZONES = {
  MAIN_HALL: { key: "MAIN_HALL", short: "МОШПИТ", title: "ОБЫЧНЫЙ ЗАЛ (МОШПИТ)", floor: "1 ЯРУС · ПЕРЕД СЦЕНОЙ", priceNum: 16, priceText: "16 АР", color: "#38bdf8" },
  SIDE_LEFT: { key: "SIDE_LEFT", short: "БОКОВОЙ", title: "ЛЕВЫЙ БОКОВОЙ", floor: "2 ЯРУС · СЛЕВА", priceNum: 24, priceText: "24 АР", color: "#e11d48" },
  SIDE_RIGHT: { key: "SIDE_RIGHT", short: "БОКОВОЙ", title: "ПРАВЫЙ БОКОВОЙ", floor: "2 ЯРУС · СПРАВА", priceNum: 24, priceText: "24 АР", color: "#e11d48" },
  VIP: { key: "VIP", short: "VIP", title: "VIP ЛОЖА", floor: "2 ЯРУС · ПО ЦЕНТРУ", priceNum: 32, priceText: "32 АР", color: "#f59e0b" }
};

document.getElementById('hudServerIp').textContent = EVENT_CONFIG.serverIp;
document.getElementById('bankNickVal').textContent = EVENT_CONFIG.bankRecipient;
document.getElementById('modalBankTarget').textContent = EVENT_CONFIG.bankRecipient;
document.getElementById('openDeltaBankBtn').href = EVENT_CONFIG.deltaBankUrl;

/* ======================================================================
   ТЕМЫ САЙТА (В Т.Ч. НГ ТЕМА СО СНЕГОМ), СТИЛЬ PNG-БИЛЕТА И НАСТРОЙКИ
   ====================================================================== */
const settingsModal = document.getElementById('settingsModal');
const snowCanvas = document.getElementById('snowCanvas');
const snowCtx = snowCanvas.getContext('2d');
let snowRaf = null;
let snowflakes = [];
let sparksEnabled = true;
let currentTicketStyle = localStorage.getItem('viperr_ticket_style') || 'black';

function initSnowflakes() {
  snowCanvas.width = window.innerWidth;
  snowCanvas.height = window.innerHeight;
  snowflakes = Array.from({ length: 34 }, () => ({
    x: Math.random() * snowCanvas.width,
    y: Math.random() * snowCanvas.height,
    r: 1.2 + Math.random() * 2.2,
    vy: 0.7 + Math.random() * 1.1,
    vx: (Math.random() - 0.5) * 0.5
  }));
}

function stepSnow() {
  if (!document.body.classList.contains('theme-newyear')) {
    snowRaf = null;
    return;
  }
  snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
  snowCtx.fillStyle = 'rgba(224, 242, 254, 0.78)';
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
  document.body.classList.remove('theme-chrome', 'theme-diamond', 'theme-newyear');
  if (theme === 'chrome') document.body.classList.add('theme-chrome');
  if (theme === 'diamond') document.body.classList.add('theme-diamond');
  if (theme === 'newyear') {
    document.body.classList.add('theme-newyear');
    initSnowflakes();
    if (!snowRaf) snowRaf = requestAnimationFrame(stepSnow);
  }
  document.querySelectorAll('.setting-card-btn[data-theme]').forEach(b => {
    b.classList.toggle('active', b.dataset.theme === theme);
  });
  localStorage.setItem('viperr_site_theme', theme);
}

function applyTicketStyle(style) {
  currentTicketStyle = style;
  localStorage.setItem('viperr_ticket_style', style);
  document.querySelectorAll('.tstyle-btn[data-tstyle], .setting-card-btn[data-tstyle]').forEach(b => {
    b.classList.toggle('active', b.dataset.tstyle === style);
  });
}

document.querySelectorAll('.setting-card-btn[data-theme]').forEach(btn => {
  btn.addEventListener('click', () => {
    applySiteTheme(btn.dataset.theme);
    showToast(`ТЕМА: ${btn.dataset.theme.toUpperCase()}`);
  });
});

document.querySelectorAll('.tstyle-btn[data-tstyle], .setting-card-btn[data-tstyle]').forEach(btn => {
  btn.addEventListener('click', () => {
    applyTicketStyle(btn.dataset.tstyle);
    showToast(`СТИЛЬ БИЛЕТА: ${btn.dataset.tstyle.toUpperCase()}`);
  });
});

const sparksToggleBtn = document.getElementById('sparksToggleBtn');
sparksToggleBtn.addEventListener('click', () => {
  sparksEnabled = !sparksEnabled;
  sparksToggleBtn.textContent = sparksEnabled ? 'ВКЛ' : 'ВЫКЛ';
  sparksToggleBtn.classList.toggle('active', sparksEnabled);
});

document.getElementById('openSettingsBtn').addEventListener('click', () => settingsModal.classList.add('open'));
document.getElementById('closeSettingsBtn').addEventListener('click', () => settingsModal.classList.remove('open'));
settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) settingsModal.classList.remove('open'); });

applySiteTheme(localStorage.getItem('viperr_site_theme') || 'crimson');
applyTicketStyle(currentTicketStyle);

/* ======================================================================
   БЕЗОПАСНЫЙ GPU-КУРСОР, БЛИК НА КАРТОЧКАХ И ИСКРЫ ПРИ КЛИКАХ
   ====================================================================== */
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursorRing');
const heroEmblem = document.getElementById('heroEmblem');
const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

let mouseX = -100, mouseY = -100, ringX = -100, ringY = -100;
let ringAnimating = false, tiltTicking = false, cursorActivated = false;

function stepRing() {
  ringX += (mouseX - ringX) * 0.22;
  ringY += (mouseY - ringY) * 0.22;
  cursorRing.style.transform = `translate3d(${ringX - 17}px, ${ringY - 17}px, 0)`;
  if (Math.abs(mouseX - ringX) > 0.3 || Math.abs(mouseY - ringY) > 0.3) requestAnimationFrame(stepRing);
  else ringAnimating = false;
}

if (isDesktopPointer && cursor && cursorRing) {
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    if (!cursorActivated) {
      cursorActivated = true; ringX = mouseX; ringY = mouseY;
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
  if (!isDesktopPointer || !cursor || !cursorRing) return;
  el.addEventListener('mouseenter', () => { cursor.classList.add('hovering'); cursorRing.classList.add('hovering'); });
  el.addEventListener('mouseleave', () => { cursor.classList.remove('hovering'); cursorRing.classList.remove('hovering'); });
}
document.querySelectorAll('a, button, input, .arena-card').forEach(bindCursorHover);

// Блик по граням карточек и консоли за курсором
document.querySelectorAll('.arena-card, .terminal-wrap').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
});

// Хромовые искры при клике
document.addEventListener('click', (e) => {
  if (!sparksEnabled) return;
  for (let i = 0; i < 6; i++) {
    const sp = document.createElement('div');
    sp.className = 'click-spark';
    const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
    const dist = 18 + Math.random() * 24;
    sp.style.setProperty('--sx', e.clientX + 'px');
    sp.style.setProperty('--sy', e.clientY + 'px');
    sp.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
    sp.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 460);
  }
});

/* ======================================================================
   СЕКРЕТНАЯ ПАСХАЛКА: 5 КЛИКОВ ПО ЗВЕЗДЕ RR + PRELOADER + TOAST
   ====================================================================== */
let starClicks = 0, starResetTimer = null;
function triggerGlitchOverload(fromEasterEgg = false) {
  document.body.classList.add('glitch-burst');
  setTimeout(() => document.body.classList.remove('glitch-burst'), 380);
  showToast(fromEasterEgg ? '🩸 RR OVERLOAD ACTIVATED' : '⚡ GLITCH MODE');
  if (fromEasterEgg) {
    printTerm('[SECRET // 5x RR CLICK] VIPERR OVERLOAD! В консоли ниже работают /nick <ник> и нейронка Double R (просто пиши текст).', 'err');
  }
}

heroEmblem.addEventListener('click', () => {
  starClicks++;
  clearTimeout(starResetTimer);
  starResetTimer = setTimeout(() => { starClicks = 0; }, 2200);
  if (starClicks >= 5) {
    starClicks = 0;
    triggerGlitchOverload(true);
  }
});

document.getElementById('enterSiteBtn').addEventListener('click', () => {
  document.getElementById('preloader').classList.add('hidden');
});

let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

function copyTextValue(elId, msg) {
  const txt = document.getElementById(elId).textContent;
  navigator.clipboard.writeText(txt).then(() => showToast(msg)).catch(() => showToast(txt));
}

/* ======================================================================
   ЖИВАЯ БЕГУЩАЯ ЛЕНТА УЧАСТНИКОВ (REAL TICKETS + РОФЛ-НИКИ)
   ====================================================================== */
const CELEB_ROFL = [
  { nick: "MrBeast", zone: "VIP" },
  { nick: "PlayboiCarti", zone: "VIP" },
  { nick: "TravisScott", zone: "MAIN_HALL" },
  { nick: "KanyeWest", zone: "VIP" },
  { nick: "KenCarson", zone: "MAIN_HALL" },
  { nick: "IShowSpeed", zone: "MAIN_HALL" },
  { nick: "DestroyLonely", zone: "SIDE_LEFT" },
  { nick: "KaiCenat", zone: "SIDE_RIGHT" },
  { nick: "Yeat", zone: "VIP" }
];

function zoneBadgeInfo(zoneKey) {
  if (zoneKey === 'VIP') return { cls: 'vip', label: 'VIP' };
  if (zoneKey === 'SIDE_LEFT' || zoneKey === 'SIDE_RIGHT') return { cls: 'side', label: 'БОКОВОЙ' };
  return { cls: 'main', label: 'МОШПИТ' };
}

async function loadAttendeesTicker() {
  let realAttendees = [];
  try {
    const res = await fetch(`${EVENT_CONFIG.verifyApiUrl}/public/attendees`);
    if (res.ok) {
      const data = await res.json();
      realAttendees = data.attendees || [];
    }
  } catch {}

  const combined = [...realAttendees, ...CELEB_ROFL];
  const pillsHtml = combined.map(item => {
    const b = zoneBadgeInfo(item.zone);
    const safe = String(item.nick || 'Steve').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || 'Steve';
    return `<span class="attendee-pill"><img src="https://mc-heads.net/avatar/${encodeURIComponent(safe)}/24" loading="lazy" alt="" onerror="this.style.display='none'"/><b>${safe}</b><span class="attendee-zone ${b.cls}">${b.label}</span></span>`;
  }).join('');

  const track = document.getElementById('attendeesTrack');
  track.innerHTML = pillsHtml + pillsHtml;
}
loadAttendeesTicker();
setInterval(loadAttendeesTicker, 30000);

/* ======================================================================
   ЭФФЕКТЫ НА СЦЕНЕ (РОЗЫ, САЛЮТ, ОГОНЬ) + СИМУЛЯТОР ВИДА С МЕСТА (POV)
   ====================================================================== */
const stageFxCanvas = document.getElementById('stageFxCanvas');
const fxCtx = stageFxCanvas.getContext('2d');
let stageParticles = [];
let stageFxRaf = null;

function spawnStageParticles(type) {
  const w = stageFxCanvas.width, h = stageFxCanvas.height;
  const count = type === 'firework' ? 32 : 20;
  for (let i = 0; i < count; i++) {
    if (type === 'rose') {
      stageParticles.push({
        type: 'rose', x: w * (0.15 + Math.random() * 0.7), y: h + 10,
        vx: (Math.random() - 0.5) * 2.2, vy: -(3.2 + Math.random() * 2.8),
        life: 1, decay: 0.013, size: 7 + Math.random() * 4
      });
    } else if (type === 'firework') {
      const cx = w * (0.2 + Math.random() * 0.6), cy = h * (0.2 + Math.random() * 0.45);
      const ang = Math.random() * Math.PI * 2, spd = 1.5 + Math.random() * 3.8;
      const cols = ['#ffffff', '#e11d48', '#38bdf8', '#f59e0b'];
      stageParticles.push({
        type: 'spark', x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        life: 1, decay: 0.02, color: cols[i % cols.length], size: 3
      });
    } else {
      stageParticles.push({
        type: 'fire', x: w * (0.1 + Math.random() * 0.8), y: h - 4,
        vx: (Math.random() - 0.5) * 1.4, vy: -(2.0 + Math.random() * 3.2),
        life: 1, decay: 0.022, size: 5 + Math.random() * 5
      });
    }
  }
}

function stepStageFx() {
  fxCtx.clearRect(0, 0, stageFxCanvas.width, stageFxCanvas.height);
  stageParticles = stageParticles.filter(p => p.life > 0.02);
  for (const p of stageParticles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.type === 'rose' || p.type === 'spark') p.vy += 0.06;
    p.life -= p.decay;
    fxCtx.globalAlpha = Math.max(0, p.life);
    if (p.type === 'rose') {
      fxCtx.fillStyle = '#22c55e';
      fxCtx.fillRect(p.x - 1, p.y, 2, p.size);
      fxCtx.fillStyle = '#e11d48';
      fxCtx.beginPath(); fxCtx.arc(p.x, p.y - 2, p.size * 0.55, 0, Math.PI * 2); fxCtx.fill();
    } else if (p.type === 'fire') {
      fxCtx.fillStyle = p.life > 0.5 ? '#f59e0b' : '#e11d48';
      fxCtx.beginPath(); fxCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2); fxCtx.fill();
    } else {
      fxCtx.fillStyle = p.color;
      fxCtx.fillRect(p.x, p.y, p.size, p.size);
    }
  }
  fxCtx.globalAlpha = 1;
  if (stageParticles.length > 0) stageFxRaf = requestAnimationFrame(stepStageFx);
  else stageFxRaf = null;
}

function triggerStageEffect(type) {
  spawnStageParticles(type);
  if (!stageFxRaf) stageFxRaf = requestAnimationFrame(stepStageFx);
  const msgs = { rose: '🌹 РОЗЫ ПОЛЕТЕЛИ НА СЦЕНУ!', firework: '🎆 ЗАЛП САЛЮТА!', fire: '🔥 ОГНЕННОЕ ШОУ НА СЦЕНЕ!' };
  showToast(msgs[type] || 'ЭФФЕКТ!');
}

// Симулятор вида с места (POV)
const povPanel = document.getElementById('povPanel');
const povCanvas = document.getElementById('povCanvas');
const povCtx = povCanvas.getContext('2d');
let currentPovZone = null;
let povRaf = null;
let povTick = 0;

function drawPovFrame() {
  if (!povPanel.classList.contains('open') || !currentPovZone) {
    povRaf = null;
    return;
  }
  povTick += 0.04;
  const w = povCanvas.width, h = povCanvas.height;
  povCtx.fillStyle = '#040409';
  povCtx.fillRect(0, 0, w, h);

  // Параметры камеры в зависимости от зоны
  const isVip = currentPovZone === 'VIP';
  const isLeft = currentPovZone === 'SIDE_LEFT';
  const isRight = currentPovZone === 'SIDE_RIGHT';
  const stageW = isVip ? 380 : (isLeft || isRight ? 420 : 620);
  const stageH = isVip ? 105 : (isLeft || isRight ? 120 : 155);
  const shiftX = isLeft ? 95 : (isRight ? -95 : 0);
  const stageX = (w - stageW) / 2 + shiftX;
  const stageY = isVip ? 42 : (isLeft || isRight ? 54 : 58);

  // Прожекторы от сцены
  for (let b = -1; b <= 1; b++) {
    const beamX = stageX + stageW * (0.5 + b * 0.28) + Math.sin(povTick + b) * 35;
    povCtx.fillStyle = b === 0 ? 'rgba(56,189,248,0.12)' : 'rgba(225,29,72,0.12)';
    povCtx.beginPath();
    povCtx.moveTo(beamX - 18, stageY);
    povCtx.lineTo(beamX - 80, h);
    povCtx.lineTo(beamX + 80, h);
    povCtx.lineTo(beamX + 18, stageY);
    povCtx.closePath();
    povCtx.fill();
  }

  // Сама сцена и экран VIPERR
  povCtx.fillStyle = '#090910';
  povCtx.fillRect(stageX, stageY, stageW, stageH);
  povCtx.strokeStyle = isVip ? '#f59e0b' : 'rgba(255,255,255,0.55)';
  povCtx.lineWidth = 2;
  povCtx.strokeRect(stageX, stageY, stageW, stageH);

  povCtx.fillStyle = '#ffffff';
  povCtx.font = `bold ${isVip ? 22 : 30}px Syne, sans-serif`;
  povCtx.textAlign = 'center';
  povCtx.fillText('VIPERR LIVE', stageX + stageW / 2, stageY + stageH * 0.55);
  povCtx.textAlign = 'left';

  // Два силуэта артистов на сцене
  const floorY = stageY + stageH;
  [0.42, 0.58].forEach((pos, idx) => {
    const ax = stageX + stageW * pos;
    const bounce = Math.abs(Math.sin(povTick * 2.5 + idx)) * 4;
    povCtx.fillStyle = idx === 0 ? '#e4e4e7' : '#e11d48';
    povCtx.fillRect(ax - 7, floorY - 34 - bounce, 14, 34);
  });

  // Прыгающая толпа в мошпите (впереди снизу)
  const crowdY = isVip ? h - 50 : h - 22;
  const crowdCount = isVip ? 24 : 18;
  for (let c = 0; c < crowdCount; c++) {
    const cx = (w / crowdCount) * c + 14;
    const jump = Math.abs(Math.sin(povTick * 3.2 + c * 0.9)) * (isVip ? 7 : 14);
    povCtx.fillStyle = 'rgba(18,18,26,0.92)';
    povCtx.fillRect(cx - 10, crowdY - 36 - jump, 20, 56);
    povCtx.fillRect(cx - 7, crowdY - 50 - jump, 14, 14);
  }

  // Передний план (перила балкона для Боковых или золотые перила + бокал для VIP)
  if (isLeft || isRight || isVip) {
    povCtx.strokeStyle = isVip ? '#f59e0b' : '#e11d48';
    povCtx.lineWidth = 4;
    povCtx.beginPath(); povCtx.moveTo(0, h - 24); povCtx.lineTo(w, h - 24); povCtx.stroke();
    for (let rx = 20; rx < w; rx += 65) {
      povCtx.beginPath(); povCtx.moveTo(rx, h - 24); povCtx.lineTo(rx, h); povCtx.stroke();
    }
  }
  if (isVip) {
    // Бокал с коктейлем в углу VIP
    povCtx.fillStyle = 'rgba(245, 158, 11, 0.85)';
    povCtx.fillRect(w - 72, h - 52, 22, 18);
    povCtx.fillStyle = '#e4e4e7';
    povCtx.fillRect(w - 62, h - 34, 3, 22);
    povCtx.fillRect(w - 70, h - 12, 18, 3);
  }

  povCtx.fillStyle = 'rgba(255,255,255,0.65)';
  povCtx.font = '12px "JetBrains Mono", monospace';
  povCtx.fillText(
    isVip ? 'ПРЯМОЙ ЦАРСКИЙ ОБЗОР СВЕРХУ · КОМФОРТНАЯ ЛОЖА' :
    (isLeft || isRight ? 'ВИД С БОКОВОЙ ТРИБУНЫ · ВЫСОКИЙ УГОЛ' : 'ПЕРВЫЕ РЯДЫ У СЦЕНЫ · СЛЭМ ВПЛОТНУЮ'),
    16, 24
  );

  povRaf = requestAnimationFrame(drawPovFrame);
}

function openPovPreview(zoneKey) {
  currentPovZone = zoneKey;
  const z = ZONES[zoneKey];
  document.getElementById('povZoneLabel').textContent = `${z.title} (${z.priceText})`;
  document.getElementById('povZoneLabel').style.color = z.color;
  povPanel.classList.add('open');
  povPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  if (!povRaf) povRaf = requestAnimationFrame(drawPovFrame);
}

document.getElementById('povBuyZoneBtn').addEventListener('click', () => {
  if (currentPovZone) openTicketModal(currentPovZone);
});
document.getElementById('closePovBtn').addEventListener('click', () => {
  povPanel.classList.remove('open');
  currentPovZone = null;
});

/* ======================================================================
   МЕРЧ И БАР
   ====================================================================== */
function toggleFacility(type) {
  const drawer = document.getElementById('facilityDrawer');
  const txt = document.getElementById('facilityText');
  if (type === 'merch') {
    txt.innerHTML = `<strong style="color:var(--diamond)">[ ПОКУПКА МЕРЧА · ПОД ЛЕВЫМ БОКОВЫМ ]</strong><br/>` +
      `• Голова <b>Kai Angel</b> — <b>10 АР</b><br/>` +
      `• Голова <b>9mice</b> — <b>10 АР</b><br/>` +
      `• Щит с узором <b>RR</b> — <b>10 АР</b><br/>` +
      `• Роспись — <b>8 АР</b><br/>` +
      `• Пластинка с любым треком <b>Viperr</b> — <b>10 АР</b>`;
  } else {
    txt.innerHTML = `<strong style="color:var(--accent)">[ БАР · ПОД ПРАВЫМ БОКОВЫМ ]</strong><br/>` +
      `• Коктейль «Heavy Metal» (Скорость II) — 3 АР<br/>` +
      `• Напиток «Lipstick» (пивоварня Delta) — 2 АР<br/>` +
      `• Сет закусок для танцпола — 2 АР <span style="color:var(--gold)">(Для VIP 32 АР — бесплатно!)</span>`;
  }
  drawer.classList.add('open');
}

/* ======================================================================
   ПОКУПКА БИЛЕТА, АВТОПРОВЕРКА И СКАЧИВАНИЕ PNG (4 СТИЛЯ)
   ====================================================================== */
const ticketModal = document.getElementById('ticketModal');
const mcNickInput = document.getElementById('mcNickInput');
const mcAvatarImg = document.getElementById('mcAvatarImg');
let currentZoneKey = 'MAIN_HALL', currentOrderId = null, currentTransferTag = 'VPR-....', generatedCode = null, autoCheckTimer = null;

function getFallbackAvatarSVG(nick) {
  const hash = [...nick].reduce((a, c) => a + c.charCodeAt(0), 0);
  const eye = hash % 2 === 0 ? '#e11d48' : '#ffffff';
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="#18181b"/><rect width="8" height="2" fill="#09090b"/><rect x="1" y="3" width="2" height="1" fill="${eye}"/><rect x="5" y="3" width="2" height="1" fill="${eye}"/><rect x="2" y="6" width="4" height="1" fill="#3f3f46"/></svg>`);
}

let avTimer;
function syncModalUI() {
  const z = ZONES[currentZoneKey];
  const nick = mcNickInput.value.trim() || 'Игрок';
  const safeNick = nick.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || 'Steve';

  document.getElementById('modalHeading').textContent = `${z.title} · ${z.priceText}`;
  document.getElementById('modalBankAmount').textContent = z.priceText;
  document.getElementById('modalTransferTag').textContent = currentTransferTag;
  document.getElementById('cardPriceTag').textContent = z.priceText;
  document.getElementById('ticketNickDisplay').textContent = nick;
  document.getElementById('ticketZoneDisplay').textContent = `${z.title} (${z.floor})`;
  document.getElementById('ticketZoneDisplay').style.color = z.color;

  document.querySelectorAll('.tier-mini-btn').forEach(b => {
    const key = b.dataset.zoneKey;
    b.classList.toggle('active', key === currentZoneKey || (key === 'SIDE_LEFT' && currentZoneKey === 'SIDE_RIGHT'));
  });

  clearTimeout(avTimer);
  avTimer = setTimeout(() => {
    mcAvatarImg.onerror = () => { mcAvatarImg.src = getFallbackAvatarSVG(safeNick); };
    mcAvatarImg.src = `https://mc-heads.net/avatar/${encodeURIComponent(safeNick)}/128`;
  }, 240);
}

async function syncOrderWithBackend() {
  try {
    const res = await fetch(`${EVENT_CONFIG.verifyApiUrl}/orders`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: currentOrderId, zone: currentZoneKey, nick: mcNickInput.value.trim() })
    });
    if (res.ok) {
      const data = await res.json();
      currentOrderId = data.orderId;
      currentTransferTag = data.tag;
      document.getElementById('modalTransferTag').textContent = currentTransferTag;
    }
  } catch {}
}

async function verifyPayment(silent = false) {
  const nick = mcNickInput.value.trim();
  const z = ZONES[currentZoneKey];
  const note = document.getElementById('verifyStatusNote');
  if (!nick || nick.length < 2) {
    if (!silent) { showToast('СНАЧАЛА ВВЕДИ СВОЙ НИК НА DELTAMINE!'); mcNickInput.focus(); }
    return;
  }
  if (generatedCode) return;
  if (!silent) note.textContent = `Проверяем поступление ${z.priceText} от игрока ${nick} в банке Дельты...`;

  try {
    const res = await fetch(`${EVENT_CONFIG.verifyApiUrl}/verify-ticket`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: currentOrderId, nick, zone: z.key, tag: currentTransferTag })
    });
    const data = await res.json();
    if (data.paid && data.code) {
      generatedCode = data.code;
      stopAutoCheck();
      localStorage.setItem(`viperr_ticket_${z.key}_${nick.toLowerCase()}`, data.code);
      document.getElementById('passCodeLabel').textContent = 'ОПЛАТА ПОДТВЕРЖДЕНА! ТВОЙ КОД ПРОХОДА:';
      document.getElementById('passCodeValue').textContent = generatedCode;
      document.getElementById('passCodeValue').style.color = '#22c55e';
      note.innerHTML = `<span style="color:#22c55e">Успешно! Поступило ${data.paidAmount || z.priceNum} АР. Скачай билет (.PNG).</span>`;
      showToast('ОПЛАТА ПОДТВЕРЖДЕНА! КОД ВЫДАН');
      loadAttendeesTicker();
    } else if (data.insufficient) {
      note.innerHTML = `<span style="color:var(--accent)">Найден перевод на ${data.received} АР, но нужно минимум ${data.required} АР!</span>`;
      if (!silent) showToast(`МАЛО АР: ${data.received} ИЗ ${data.required}`);
    } else if (!silent) {
      note.innerHTML = `<span style="color:var(--accent)">Перевод ${z.priceText} от ${nick} пока не найден.</span> Сайт проверяет банк каждые 5 сек.`;
    }
  } catch {
    if (!silent) note.innerHTML = `<span style="color:var(--accent)">Ошибка связи с сервером проверки.</span>`;
  }
}

function startAutoCheck() {
  stopAutoCheck();
  autoCheckTimer = setInterval(() => {
    if (ticketModal.classList.contains('open') && !generatedCode && mcNickInput.value.trim().length >= 2) verifyPayment(true);
  }, 5000);
}
function stopAutoCheck() { if (autoCheckTimer) { clearInterval(autoCheckTimer); autoCheckTimer = null; } }

function showPreviousTicketHint() {
  const nick = mcNickInput.value.trim().toLowerCase();
  const note = document.getElementById('verifyStatusNote');
  if (!nick) return;
  const saved = localStorage.getItem(`viperr_ticket_${currentZoneKey}_${nick}`);
  note.innerHTML = saved
    ? `Оформляется новый билет. <span style="color:var(--gold)">(Ваш прошлый код: ${saved})</span>`
    : 'Переведи АРы с указанного ника на счёт VipeRR (или 9mice) — оплата подтвердится автоматически.';
}

async function openTicketModal(zoneKey) {
  currentZoneKey = zoneKey || 'MAIN_HALL'; currentOrderId = null; generatedCode = null;
  document.getElementById('passCodeLabel').textContent = 'КОД ПРОХОДА (ПОСЛЕ ОПЛАТЫ АР)';
  document.getElementById('passCodeValue').textContent = 'ОЖИДАНИЕ ОПЛАТЫ...';
  document.getElementById('passCodeValue').style.color = 'var(--diamond)';
  syncModalUI(); showPreviousTicketHint();
  ticketModal.classList.add('open');
  await syncOrderWithBackend(); startAutoCheck();
}

async function selectZoneInModal(zoneKey) {
  currentZoneKey = zoneKey; generatedCode = null;
  document.getElementById('passCodeLabel').textContent = 'КОД ПРОХОДА (ПОСЛЕ ОПЛАТЫ АР)';
  document.getElementById('passCodeValue').textContent = 'ОЖИДАНИЕ ОПЛАТЫ...';
  document.getElementById('passCodeValue').style.color = 'var(--diamond)';
  syncModalUI(); showPreviousTicketHint();
  await syncOrderWithBackend(); startAutoCheck();
}

mcNickInput.addEventListener('input', () => {
  generatedCode = null;
  document.getElementById('passCodeLabel').textContent = 'КОД ПРОХОДА (ПОСЛЕ ОПЛАТЫ АР)';
  document.getElementById('passCodeValue').textContent = 'ОЖИДАНИЕ ОПЛАТЫ...';
  document.getElementById('passCodeValue').style.color = 'var(--diamond)';
  syncModalUI(); showPreviousTicketHint(); startAutoCheck();
});

function closeTicketModal() { ticketModal.classList.remove('open'); stopAutoCheck(); }
document.getElementById('closeModalBtn').addEventListener('click', closeTicketModal);
ticketModal.addEventListener('click', (e) => { if (e.target === ticketModal) closeTicketModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeTicketModal(); settingsModal.classList.remove('open'); } });
document.getElementById('verifyPaymentBtn').addEventListener('click', () => verifyPayment(false));

document.getElementById('downloadTicketBtn').addEventListener('click', async () => {
  const nick = mcNickInput.value.trim() || 'ViperrGuest';
  const z = ZONES[currentZoneKey];
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 630;
  const ctx = canvas.getContext('2d');

  // 4 стиля PNG-билета
  const palettes = {
    black:   { bg1: '#050507', bg2: '#131318', border: 'rgba(255,255,255,0.38)', title: '#ffffff', tag: 'ALL BLACK EDITION' },
    chrome:  { bg1: '#18181b', bg2: '#3f3f46', border: '#ffffff', title: '#f4f4f5', tag: 'LIQUID CHROME EDITION' },
    blood:   { bg1: '#140308', bg2: '#3b0714', border: '#e11d48', title: '#ffe4e6', tag: 'BLOOD CRIMSON EDITION' },
    newyear: { bg1: '#030816', bg2: '#0f2140', border: '#38bdf8', title: '#e0f2fe', tag: '❄ NEW YEAR EDITION ❄' }
  };
  const pal = palettes[currentTicketStyle] || palettes.black;

  const bgGrad = ctx.createLinearGradient(0, 0, 1200, 630);
  bgGrad.addColorStop(0, pal.bg1); bgGrad.addColorStop(1, pal.bg2);
  ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, 1200, 630);
  ctx.strokeStyle = pal.border; ctx.lineWidth = 4; ctx.strokeRect(28, 28, 1144, 574);

  if (currentTicketStyle === 'newyear') {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.font = '24px monospace';
    [[60, 70], [1120, 70], [1120, 580], [60, 580]].forEach(([sx, sy]) => ctx.fillText('❄', sx, sy));
  }

  ctx.fillStyle = pal.title; ctx.font = 'bold 50px Syne, sans-serif'; ctx.fillText('VIPERR // DELTA CONCERT', 70, 112);
  ctx.fillStyle = '#a1a1aa'; ctx.font = '19px "JetBrains Mono", monospace'; ctx.fillText(`KAI ANGEL & 9MICE · ${pal.tag}`, 70, 148);
  ctx.textAlign = 'right'; ctx.fillStyle = z.color; ctx.font = 'bold 34px "JetBrains Mono", monospace'; ctx.fillText(z.priceText, 1128, 116);
  ctx.textAlign = 'left';

  ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.moveTo(70, 185); ctx.lineTo(1130, 185); ctx.stroke(); ctx.setLineDash([]);

  const avX = 70, avY = 225, avSize = 175;
  ctx.fillStyle = '#030304'; ctx.fillRect(avX, avY, avSize, avSize);
  ctx.strokeStyle = pal.border; ctx.strokeRect(avX, avY, avSize, avSize);

  try {
    const safeNick = nick.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || 'Steve';
    const img = await new Promise((res, rej) => {
      const i = new Image(); i.crossOrigin = 'anonymous';
      i.onload = () => res(i); i.onerror = rej;
      i.src = `https://mc-heads.net/avatar/${encodeURIComponent(safeNick)}/175`;
    });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, avX + 4, avY + 4, avSize - 8, avSize - 8);
  } catch {
    ctx.fillStyle = '#e11d48'; ctx.fillRect(avX + 35, avY + 65, 30, 18); ctx.fillRect(avX + 110, avY + 65, 30, 18);
  }

  ctx.fillStyle = '#94a3b8'; ctx.font = '18px "JetBrains Mono", monospace'; ctx.fillText('DELTAMINE NICKNAME', 280, 255);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px Syne, sans-serif'; ctx.fillText(nick, 280, 318);
  ctx.fillStyle = z.color; ctx.font = 'bold 26px "JetBrains Mono", monospace'; ctx.fillText(`${z.title} (${z.floor})`, 280, 372);

  ctx.fillStyle = 'rgba(4,4,8,0.85)'; ctx.fillRect(70, 445, 1060, 110);
  ctx.strokeStyle = z.color; ctx.lineWidth = 2; ctx.strokeRect(70, 445, 1060, 110);
  ctx.fillStyle = '#94a3b8'; ctx.font = '16px "JetBrains Mono", monospace'; ctx.fillText('ACCESS CODE (КОД ПРОХОДА НА АРЕНУ)', 100, 482);
  ctx.fillStyle = generatedCode ? '#22c55e' : '#e11d48'; ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.fillText(generatedCode || `ОЖИДАЕТСЯ ОПЛАТА (${currentTransferTag})`, 100, 528);

  const link = document.createElement('a');
  link.download = `VIPERR-${nick}-${currentTicketStyle}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('БИЛЕТ СКАЧАН (.PNG)');
});

/* ======================================================================
   КОНСОЛЬ: КОМАНДЫ + ГЕНЕРАТОР VIPERR-НИКА (/nick) + НЕЙРОНКА ДАБЛ Р (/ask ИЛИ ТЕКСТ)
   ====================================================================== */
const COMMANDS = [
  { cmd: "/price", desc: "Показать цены всех зон (16 / 24 / 32 АР)", hint: "PRICES" },
  { cmd: "/buy_16", desc: "Купить билет в Обычный зал (16 АР)", hint: "16 АР" },
  { cmd: "/buy_24", desc: "Купить билет на Боковой ярус (24 АР)", hint: "24 АР" },
  { cmd: "/buy_32", desc: "Купить VIP Ложу сверху (32 АР)", hint: "32 АР" },
  { cmd: "/nick", desc: "Генератор готичного ника & роли (/nick Стив)", hint: "ID" },
  { cmd: "/ask", desc: "Спросить у нейронки Double R (/ask вопрос)", hint: "RR.AI" },
  { cmd: "/arena", desc: "Перейти к схеме зала и сцене", hint: "MAP" },
  { cmd: "/glitch", desc: "Включить глитч-эффект", hint: "FX" },
  { cmd: "/clear", desc: "Очистить окно консоли", hint: "CLS" }
];

const termOutput = document.getElementById('terminalOutput');
const termInput = document.getElementById('terminalInput');
const slashMenu = document.getElementById('slashAutocomplete');
const slashListContainer = document.getElementById('slashListContainer');
const slashTriggerBtn = document.getElementById('slashTriggerBtn');
let filteredCmds = [...COMMANDS], selectedSlashIdx = 0;

function printTerm(text, cls = '') {
  const div = document.createElement('div');
  div.className = 'term-line ' + cls;
  div.textContent = text;
  termOutput.appendChild(div);
  termOutput.scrollTop = termOutput.scrollHeight;
}

// #9 Генератор Viperr-ника и роли в консоли
function runViperrNickGen(rawNick) {
  const base = (rawNick || '').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 14) || 'Steve';
  const leet = base.replace(/e/gi, '3').replace(/a/gi, '4').replace(/i/gi, '1');
  const variants = [`9${base}`, `Kai_${leet}`, `xX_${base}_RR`, `orph3us_${base}`];
  const roles = [
    "Заведёт самый жёсткий слэм прямо у колонок",
    "Потратит все АРы в баре до начала концерта",
    "Будет охранять вход в VIP, хотя сам в обычном зале",
    "Залетит в первый ряд и случайно потеряет элитры",
    "Чистый all-black наблюдатель на втором ярусе"
  ];
  const hash = [...base].reduce((a, c) => a + c.charCodeAt(0), 0);
  printTerm(`[RR.IDENTITY] Твой новый Viperr-ник: ${variants[hash % variants.length]} (или ${variants[(hash + 1) % variants.length]})`, 'ar');
  printTerm(`[РОЛЬ НА КОНЦЕРТЕ] ${roles[hash % roles.length]}`, 'vip');
}

// #10 Тестовая нейронка в стиле Double R (с англ словами и словечками)
function askDoubleROracle(question) {
  const q = question.toLowerCase();
  const openers = ["Yo, слушай сюда, в этой сууке", "Брат, no cap, на движе", "Real shit, в этом void'е", "В этой сууке только правда, listen:"];
  const op = openers[Math.floor(Math.random() * openers.length)];

  let reply = "";
  if (q.includes("вип") || q.includes("vip") || q.includes("32")) {
    reply = `${op} VIP за 32 АР — это pure luxury, еда фри и вид top-tier. Если есть АРы — бери even without thinking.`;
  } else if (q.includes("мошпит") || q.includes("16") || q.includes("зал")) {
    reply = `${op} за 16 АР в мошпите будет полный chaos и heavy metal. Если не боишься слэма — твой place прямо там.`;
  } else if (q.includes("боков") || q.includes("24")) {
    reply = `${op} боковые за 24 АР — это clean обзор сверху без лишнего шума. Smart выбор, for real.`;
  } else if (q.includes("брон") || q.includes("элитр") || q.includes("незер") || q.includes("скин")) {
    reply = `${op} zero броня, drop элитры в эндер-сундук! Только all-black rick style в этой сууке, иначе vibe упадёт.`;
  } else if (q.includes("мерч") || q.includes("бар") || q.includes("ар")) {
    reply = `${op} АРы решают всё — хватай голову Kai или 9mice за 10 АР и роспись за 8. Drip гарантирован, no cap.`;
  } else if (q.includes("привет") || q.includes("ку") || q.includes("даров")) {
    reply = `What's up! Чистый Дабл Р на связи. В этой сууке сегодня только heavy metal и 0% фейка.`;
  } else {
    const generic = [
      `${op} все звёзды говорят YES — залетай на main stage, будет crazy vibe.`,
      `${op} шансы 50/50, но с билетом на Viperr точно повезёт, for real.`,
      `${op} даже не сомневайся — делай move прямо сейчас, пока места не разобрали, bro.`,
      `${op} я вижу твой drip — сегодня твой день, чистый Double R одобряет.`
    ];
    reply = generic[Math.floor(Math.random() * generic.length)];
  }

  printTerm('[RR.AI] thinking...', 'sys');
  setTimeout(() => {
    printTerm(`[DOUBLE R] ${reply}`, 'err');
  }, 260);
}

function executeSlashCommand(rawInput) {
  slashMenu.classList.remove('open');
  termInput.value = '';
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
      printTerm('• Обычный зал (мошпит): 16 АР', 'ar');
      printTerm('• Боковые трибуны (2 ярус, без VIP-вещей): 24 АР', 'err');
      printTerm('• VIP Ложа (2 ярус, еда + оформление): 32 АР', 'vip');
      break;
    case '/buy_16': openTicketModal('MAIN_HALL'); printTerm('Открыто окно покупки: Обычный зал (16 АР)', 'ar'); break;
    case '/buy_24': openTicketModal('SIDE_LEFT'); printTerm('Открыто окно покупки: Боковой ярус (24 АР)', 'err'); break;
    case '/buy_32': openTicketModal('VIP'); printTerm('Открыто окно покупки: VIP Ложа (32 АР)', 'vip'); break;
    case '/nick':
      if (!arg) {
        termInput.value = '/nick '; termInput.focus();
        printTerm('Допиши свой ник после /nick (например: /nick Steve) и нажми Enter.', 'ar');
      } else runViperrNickGen(arg);
      break;
    case '/ask':
      if (!arg) {
        termInput.value = '/ask '; termInput.focus();
        printTerm('Допиши вопрос после /ask (либо просто напиши вопрос без слеша).', 'ar');
      } else askDoubleROracle(arg);
      break;
    case '/arena': document.getElementById('arena').scrollIntoView({ behavior: 'smooth' }); printTerm('Переход к схеме зала...'); break;
    case '/glitch': triggerGlitchOverload(false); printTerm('GLITCH EXECUTED.', 'err'); break;
    case '/clear': termOutput.innerHTML = ''; break;
    default: printTerm('Неизвестная команда. Нажми "/" для списка или задай вопрос без "/".', 'err');
  }
}

function renderSlashMenu(query = '/') {
  const q = query.trim().toLowerCase();
  filteredCmds = COMMANDS.filter(c => c.cmd.startsWith(q) || c.desc.toLowerCase().includes(q.replace('/', '')));
  if (filteredCmds.length === 0) filteredCmds = COMMANDS;
  if (selectedSlashIdx >= filteredCmds.length) selectedSlashIdx = 0;

  slashListContainer.innerHTML = '';
  filteredCmds.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slash-item' + (idx === selectedSlashIdx ? ' selected' : '');
    btn.innerHTML = `<span class="slash-cmd">${item.cmd}</span><span class="slash-desc">${item.desc}</span><span class="slash-hint">${item.hint}</span>`;
    btn.addEventListener('click', () => executeSlashCommand(item.cmd));
    bindCursorHover(btn);
    slashListContainer.appendChild(btn);
  });
  slashMenu.classList.add('open');
}

termInput.addEventListener('input', () => {
  const val = termInput.value;
  selectedSlashIdx = 0;
  if (val.startsWith('/')) renderSlashMenu(val);
  else slashMenu.classList.remove('open');
});

termInput.addEventListener('keydown', (e) => {
  if (slashMenu.classList.contains('open')) {
    if (e.key === 'ArrowDown') { e.preventDefault(); selectedSlashIdx = (selectedSlashIdx + 1) % filteredCmds.length; renderSlashMenu(termInput.value || '/'); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); selectedSlashIdx = (selectedSlashIdx - 1 + filteredCmds.length) % filteredCmds.length; renderSlashMenu(termInput.value || '/'); return; }
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    if (slashMenu.classList.contains('open') && filteredCmds[selectedSlashIdx] && termInput.value.trim().indexOf(' ') === -1) {
      executeSlashCommand(filteredCmds[selectedSlashIdx].cmd);
    } else {
      executeSlashCommand(termInput.value);
    }
  } else if (e.key === 'Escape') slashMenu.classList.remove('open');
});

slashTriggerBtn.addEventListener('click', () => {
  if (slashMenu.classList.contains('open')) slashMenu.classList.remove('open');
  else { termInput.value = '/'; termInput.focus(); renderSlashMenu('/'); }
});
document.addEventListener('click', (e) => { if (!e.target.closest('.slash-menu-wrapper')) slashMenu.classList.remove('open'); });
window.addEventListener('resize', () => { if (document.body.classList.contains('theme-newyear')) initSnowflakes(); });

syncModalUI();