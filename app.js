/* ======================================================================
   НАСТРОЙКИ ИВЕНТА И ИНТЕГРАЦИИ С БАНКОМ DELTAMINE
   ====================================================================== */
const EVENT_CONFIG = {
  serverIp: "MC.DELTA-MINE.FUN",
  deltaBankUrl: "https://delta-mine.fun",
  bankRecipient: "VipeRR",
  verifyApiUrl: "/api",
  lipstickYoutubeUrl: "https://www.youtube.com/embed/Y2LbqeiXBb0?autoplay=1&rel=0",
  lipstickYandexUrl: "https://music.yandex.ru/iframe/track/111402809/24889014"
};

const ZONES = {
  MAIN_HALL: { key: "MAIN_HALL", title: "ОБЫЧНЫЙ ЗАЛ (МОШПИТ)", floor: "1 ЯРУС · ПЕРЕД СЦЕНОЙ", priceNum: 16, priceText: "16 АР", color: "#38bdf8" },
  SIDE_LEFT: { key: "SIDE_LEFT", title: "ЛЕВЫЙ БОКОВОЙ", floor: "2 ЯРУС · СЛЕВА", priceNum: 24, priceText: "24 АР", color: "#e11d48" },
  SIDE_RIGHT: { key: "SIDE_RIGHT", title: "ПРАВЫЙ БОКОВОЙ", floor: "2 ЯРУС · СПРАВА", priceNum: 24, priceText: "24 АР", color: "#e11d48" },
  VIP: { key: "VIP", title: "VIP ЛОЖА", floor: "2 ЯРУС · ПО ЦЕНТРУ", priceNum: 32, priceText: "32 АР", color: "#f59e0b" }
};

document.getElementById('hudServerIp').textContent = EVENT_CONFIG.serverIp;
document.getElementById('bankNickVal').textContent = EVENT_CONFIG.bankRecipient;
document.getElementById('modalBankTarget').textContent = EVENT_CONFIG.bankRecipient;
document.getElementById('openDeltaBankBtn').href = EVENT_CONFIG.deltaBankUrl;

/* ======================================================================
   ПЕРЕКЛЮЧАТЕЛЬ ТЕМЫ САЙТА (RED / CHROME / ICE)
   ====================================================================== */
document.querySelectorAll('.theme-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.theme-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    document.body.classList.remove('theme-chrome', 'theme-diamond');
    if (pill.dataset.theme === 'chrome') document.body.classList.add('theme-chrome');
    if (pill.dataset.theme === 'diamond') document.body.classList.add('theme-diamond');
  });
});

/* ======================================================================
   БЕЗОПАСНЫЙ GPU-КУРСОР (НЕ ЛАГАЕТ И НЕ ПРОПАДАЕТ) + 3D НАКЛОН ЗВЕЗДЫ
   ====================================================================== */
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursorRing');
const heroEmblem = document.getElementById('heroEmblem');
const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

let mouseX = -100, mouseY = -100, ringX = -100, ringY = -100;
let ringAnimating = false;
let tiltTicking = false;
let cursorActivated = false;

function stepRing() {
  ringX += (mouseX - ringX) * 0.22;
  ringY += (mouseY - ringY) * 0.22;
  cursorRing.style.transform = `translate3d(${ringX - 17}px, ${ringY - 17}px, 0)`;
  if (Math.abs(mouseX - ringX) > 0.3 || Math.abs(mouseY - ringY) > 0.3) {
    requestAnimationFrame(stepRing);
  } else {
    ringAnimating = false;
  }
}

if (isDesktopPointer && cursor && cursorRing) {
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!cursorActivated) {
      cursorActivated = true;
      ringX = mouseX;
      ringY = mouseY;
      document.body.classList.add('custom-cursor-ready');
    }
    cursor.style.transform = `translate3d(${mouseX - 9}px, ${mouseY - 9}px, 0)`;
    if (!ringAnimating) {
      ringAnimating = true;
      requestAnimationFrame(stepRing);
    }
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
document.querySelectorAll('a, button, input').forEach(bindCursorHover);

/* ======================================================================
   PRELOADER & TOAST & COPY
   ====================================================================== */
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
   НАСТОЯЩИЙ ТРЕК LIPSTICK НА КНОПКАХ КОЛОНОК (YOUTUBE + ЯНДЕКС МУЗЫКА)
   ====================================================================== */
const speakerBtnLeft = document.getElementById('speakerBtnLeft');
const speakerBtnRight = document.getElementById('speakerBtnRight');
const audioPlayerBar = document.getElementById('audioPlayerBar');
const audioFrameWrap = document.getElementById('audioFrameWrap');
let lipstickPlaying = false;
let audioSource = 'yt';

function renderLipstickIframe() {
  if (!lipstickPlaying) {
    audioFrameWrap.innerHTML = '';
    return;
  }
  if (audioSource === 'yt') {
    audioFrameWrap.innerHTML = `<iframe width="100%" height="84" src="${EVENT_CONFIG.lipstickYoutubeUrl}" title="Kai Angel & 9mice - LIPSTICK" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
  } else {
    audioFrameWrap.innerHTML = `<iframe frameborder="0" style="border:none;width:100%;height:180px;" width="100%" height="180" src="${EVENT_CONFIG.lipstickYandexUrl}"></iframe>`;
  }
}

function setLipstickState(play) {
  lipstickPlaying = play;
  audioPlayerBar.classList.toggle('open', play);
  speakerBtnLeft.classList.toggle('playing', play);
  speakerBtnRight.classList.toggle('playing', play);
  speakerBtnLeft.textContent = play ? '■ СТОП' : '▶ LIPSTICK';
  speakerBtnRight.textContent = play ? '■ СТОП' : '▶ LIPSTICK';
  renderLipstickIframe();
  if (play) showToast('🔊 ИГРАЕТ: KAI ANGEL & 9MICE — LIPSTICK');
}

speakerBtnLeft.addEventListener('click', () => setLipstickState(!lipstickPlaying));
speakerBtnRight.addEventListener('click', () => setLipstickState(!lipstickPlaying));
document.getElementById('closeAudioBtn').addEventListener('click', () => setLipstickState(false));
document.getElementById('switchSourceYt').addEventListener('click', () => { audioSource = 'yt'; if (!lipstickPlaying) setLipstickState(true); else renderLipstickIframe(); });
document.getElementById('switchSourceYm').addEventListener('click', () => { audioSource = 'ym'; if (!lipstickPlaying) setLipstickState(true); else renderLipstickIframe(); });

/* ======================================================================
   ПРОРАБОТАННАЯ СЦЕНА: МИКРОФОН ПО ЦЕНТРУ, СМЕНА ПО 10 СЕК, КОЛОНКИ
   ====================================================================== */
const fxState = { lasers: true, beacons: true, strobe: false };
const stageCanvas = document.getElementById('stageCanvas');
const sctx = stageCanvas.getContext('2d');
const micTurnBadge = document.getElementById('micTurnBadge');

let stageTick = 0;
let bassShock = 0;
let hypeLevel = 12;
let kaiX = 480 - 44;
let miceX = 480 + 115;
let lastMicText = '';
let stageVisible = true;

document.querySelectorAll('.fx-chip[data-fx]').forEach(chip => {
  chip.addEventListener('click', () => {
    const fx = chip.dataset.fx;
    fxState[fx] = !fxState[fx];
    chip.classList.toggle('active', fxState[fx]);
  });
});

document.getElementById('bassDropBtn').addEventListener('click', () => {
  bassShock = 1;
  showToast('⚡ BASS DROP!');
});

function drawSpeakerStack(x, yBase, pulse, isLeft) {
  const w = 78;
  sctx.fillStyle = '#0c0c12';
  sctx.strokeStyle = lipstickPlaying ? '#22c55e' : 'rgba(255,255,255,0.45)';
  sctx.lineWidth = 2;
  sctx.fillRect(x, yBase - 148, w, 148);
  sctx.strokeRect(x, yBase - 148, w, 148);

  sctx.beginPath();
  sctx.moveTo(x, yBase - 78);
  sctx.lineTo(x + w, yBase - 78);
  sctx.stroke();

  const cx = x + w / 2;
  const rTop = 17 + pulse * 3.5;
  const rBot = 24 + pulse * 5;

  [{ cy: yBase - 114, r: rTop }, { cy: yBase - 40, r: rBot }].forEach(sp => {
    sctx.fillStyle = '#040406';
    sctx.beginPath(); sctx.arc(cx, sp.cy, sp.r + 3, 0, Math.PI * 2); sctx.fill();
    sctx.strokeStyle = lipstickPlaying ? 'rgba(56,189,248,0.8)' : 'rgba(255,255,255,0.35)';
    sctx.lineWidth = 1.5;
    sctx.beginPath(); sctx.arc(cx, sp.cy, sp.r, 0, Math.PI * 2); sctx.stroke();
    sctx.fillStyle = '#18181f';
    sctx.beginPath(); sctx.arc(cx, sp.cy, sp.r * 0.42, 0, Math.PI * 2); sctx.fill();
  });

  if (bassShock > 0.05 || lipstickPlaying) {
    const waveR = (1 - bassShock) * 90 + pulse * 26;
    sctx.strokeStyle = lipstickPlaying ? `rgba(56,189,248,${0.32 * pulse})` : `rgba(225,29,72,${bassShock * 0.6})`;
    sctx.lineWidth = 2;
    sctx.beginPath();
    sctx.arc(cx, yBase - 70, 35 + waveR, isLeft ? -0.9 : Math.PI - 0.9, isLeft ? 0.9 : Math.PI + 0.9);
    sctx.stroke();
  }
}

function drawArtist(x, floorY, isSinging, isKai, tick) {
  const bounce = isSinging ? Math.abs(Math.sin(tick * 5.2)) * 5 : Math.abs(Math.sin(tick * 2.4 + (isKai ? 0 : 1.5))) * 3;
  const y = floorY - bounce;
  const accent = isKai ? '#38bdf8' : '#e11d48';

  sctx.fillStyle = '#09090d';
  sctx.strokeStyle = isSinging ? accent : 'rgba(255,255,255,0.35)';
  sctx.lineWidth = 1.4;
  sctx.fillRect(x - 10, y - 24, 9, 24);
  sctx.fillRect(x + 1, y - 24, 9, 24);
  sctx.strokeRect(x - 10, y - 24, 9, 24);
  sctx.strokeRect(x + 1, y - 24, 9, 24);

  sctx.fillStyle = '#050508';
  sctx.fillRect(x - 13, y - 54, 26, 30);
  sctx.strokeRect(x - 13, y - 54, 26, 30);
  sctx.fillStyle = isSinging ? '#ffffff' : '#52525b';
  sctx.fillRect(x - 1, y - 50, 2, 20);

  sctx.fillStyle = '#09090d';
  if (isSinging) {
    const armDir = isKai ? 1 : -1;
    sctx.fillRect(x + (armDir > 0 ? 12 : -24), y - 50, 12, 7);
    sctx.strokeRect(x + (armDir > 0 ? 12 : -24), y - 50, 12, 7);
  } else {
    sctx.fillRect(x - 19, y - 50, 6, 20);
    sctx.fillRect(x + 13, y - 50, 6, 20);
  }

  sctx.fillStyle = '#111117';
  sctx.fillRect(x - 10, y - 74, 20, 20);
  sctx.strokeRect(x - 10, y - 74, 20, 20);
  sctx.fillStyle = isKai ? '#020203' : '#18181b';
  sctx.fillRect(x - 11, y - 78, 22, 7);
  sctx.fillStyle = isSinging ? '#ffffff' : accent;
  sctx.fillRect(x - 6, y - 66, 4, 3);
  sctx.fillRect(x + 2, y - 66, 4, 3);

  sctx.font = 'bold 11px "JetBrains Mono", monospace';
  sctx.textAlign = 'center';
  sctx.fillStyle = isSinging ? '#ffffff' : '#71717a';
  sctx.fillText(isKai ? 'KAI ANGEL' : '9MICE', x, y - 88);

  if (isSinging) {
    const noteY = y - 102 - ((tick * 18) % 24);
    sctx.fillStyle = accent;
    sctx.font = 'bold 14px monospace';
    sctx.fillText('♪', x + Math.sin(tick * 3) * 8, noteY);
  }
  sctx.textAlign = 'left';
}

function drawStage() {
  if (stageVisible) {
    const w = stageCanvas.width, h = stageCanvas.height;
    const speedMult = (hypeLevel >= 100 ? 1.8 : 1) + (lipstickPlaying ? 0.35 : 0);
    stageTick += 0.032 * speedMult;
    bassShock *= 0.92;

    const pulse = 0.25 + Math.abs(Math.sin(stageTick * 2.4)) * (0.55 + bassShock * 0.6);

    const sec = Math.floor(Date.now() / 1000);
    const cycle = sec % 20;
    const activeSinger = cycle < 10 ? 0 : 1;
    const secLeft = 10 - (cycle % 10);
    const singerName = activeSinger === 0 ? 'KAI ANGEL' : '9MICE';
    const badgeTxt = `🎤 ПОЁТ: ${singerName} (${secLeft}s)`;
    if (badgeTxt !== lastMicText) {
      lastMicText = badgeTxt;
      micTurnBadge.textContent = badgeTxt;
    }

    sctx.fillStyle = '#030306';
    sctx.fillRect(0, 0, w, h);

    if ((fxState.strobe || hypeLevel >= 100) && Math.sin(stageTick * 15) > 0.82) {
      sctx.fillStyle = 'rgba(255,255,255,0.1)';
      sctx.fillRect(0, 0, w, h);
    }

    if (fxState.beacons) {
      [180, 320, 640, 780].forEach((bx, idx) => {
        const bw = 9 + pulse * 8;
        sctx.fillStyle = idx % 2 === 0 ? `rgba(255,255,255,${0.12 + pulse * 0.22})` : `rgba(56,189,248,${0.12 + pulse * 0.22})`;
        sctx.fillRect(bx - bw / 2, 0, bw, h - 42);
      });
    }

    if (fxState.lasers) {
      [w * 0.28, w * 0.5, w * 0.72].forEach((ox, i) => {
        for (let j = -1; j <= 1; j++) {
          const angle = Math.sin(stageTick * (1.1 + i * 0.2) + j) * 0.78;
          sctx.strokeStyle = activeSinger === 0 ? `rgba(56,189,248,${0.18 + pulse * 0.35})` : `rgba(225,29,72,${0.22 + pulse * 0.38})`;
          sctx.lineWidth = 1.4 + pulse * 1.6;
          sctx.beginPath(); sctx.moveTo(ox, h - 44); sctx.lineTo(ox + Math.sin(angle) * 340, 0); sctx.stroke();
        }
      });
    }

    const scrW = 340, scrH = 112, scrX = (w - scrW) / 2, scrY = 24;
    sctx.fillStyle = '#06060b'; sctx.fillRect(scrX, scrY, scrW, scrH);
    sctx.strokeStyle = activeSinger === 0 ? '#38bdf8' : '#e11d48';
    sctx.lineWidth = 2; sctx.strokeRect(scrX, scrY, scrW, scrH);

    for (let b = 0; b < 22; b++) {
      const bw = (scrW - 24) / 22;
      const bh = 10 + Math.abs(Math.sin(stageTick * 2.8 + b * 0.55)) * 56;
      sctx.fillStyle = activeSinger === 0 ? (b % 2 === 0 ? '#38bdf8' : '#ffffff') : (b % 2 === 0 ? '#e11d48' : '#ffffff');
      sctx.fillRect(scrX + 12 + b * bw, scrY + scrH - 8 - bh, bw - 3, bh);
    }

    sctx.fillStyle = 'rgba(255,255,255,0.9)';
    sctx.font = 'bold 15px Syne, sans-serif';
    sctx.textAlign = 'center';
    sctx.fillText(lipstickPlaying ? 'NOW PLAYING // LIPSTICK' : `VIPERR LIVE // ${singerName}`, w / 2, scrY + 24);
    sctx.textAlign = 'left';

    const targetKaiX = activeSinger === 0 ? w / 2 - 42 : w / 2 - 135;
    const targetMiceX = activeSinger === 1 ? w / 2 + 42 : w / 2 + 135;
    kaiX += (targetKaiX - kaiX) * 0.08;
    miceX += (targetMiceX - miceX) * 0.08;

    const spotX = activeSinger === 0 ? kaiX : miceX;
    const spotGrad = sctx.createRadialGradient(spotX, h - 75, 10, spotX, h - 75, 140);
    spotGrad.addColorStop(0, activeSinger === 0 ? 'rgba(56,189,248,0.22)' : 'rgba(225,29,72,0.24)');
    spotGrad.addColorStop(1, 'transparent');
    sctx.fillStyle = spotGrad;
    sctx.beginPath(); sctx.moveTo(w / 2, 0); sctx.lineTo(spotX - 75, h - 42); sctx.lineTo(spotX + 75, h - 42); sctx.closePath(); sctx.fill();

    const floorY = h - 42;
    sctx.fillStyle = '#0b0b12'; sctx.fillRect(105, floorY, w - 210, 42);
    sctx.strokeStyle = 'rgba(255,255,255,0.4)'; sctx.lineWidth = 1.5; sctx.strokeRect(105, floorY, w - 210, 42);

    const micX = w / 2;
    sctx.strokeStyle = '#d4d4d8'; sctx.lineWidth = 3;
    sctx.beginPath(); sctx.moveTo(micX - 14, floorY); sctx.lineTo(micX + 14, floorY); sctx.stroke();
    sctx.lineWidth = 2.5;
    sctx.beginPath(); sctx.moveTo(micX, floorY); sctx.lineTo(micX, floorY - 58); sctx.stroke();
    sctx.fillStyle = '#ffffff';
    sctx.beginPath(); sctx.arc(micX, floorY - 61, 4.5, 0, Math.PI * 2); sctx.fill();

    const waveRing = (stageTick * 18) % 22;
    sctx.strokeStyle = activeSinger === 0 ? `rgba(56,189,248,${1 - waveRing / 22})` : `rgba(225,29,72,${1 - waveRing / 22})`;
    sctx.lineWidth = 1.5;
    sctx.beginPath(); sctx.arc(micX, floorY - 61, 7 + waveRing, 0, Math.PI * 2); sctx.stroke();

    drawArtist(kaiX, floorY, activeSinger === 0, true, stageTick);
    drawArtist(miceX, floorY, activeSinger === 1, false, stageTick);
    drawSpeakerStack(14, h - 6, pulse, true);
    drawSpeakerStack(w - 92, h - 6, pulse, false);
  }
  requestAnimationFrame(drawStage);
}

if ('IntersectionObserver' in window) {
  new IntersectionObserver((entries) => {
    stageVisible = entries[0].isIntersecting;
  }, { threshold: 0.05 }).observe(stageCanvas);
}
drawStage();

/* ======================================================================
   ОБНОВЛЁННЫЙ МЕРЧ И БАР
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
   ИНТЕРАКТИВНЫЕ ПРИКОЛЫ: VIPERR VIBE CHECK И HYPE OVERDRIVE
   ====================================================================== */
const VIBE_VERDICTS = [
  "99% VIPERR READY — Kai Angel лично одобряет твой вход в мошпит.",
  "ALL BLACK CERTIFIED — 9mice кивнул, скин подходит идеально.",
  "100% HEAVY METAL VIBE — Скину зачтено, залетай прямо к колонкам.",
  "94% RICK STYLE — Готов к слэму перед сценой, броня не понадобится.",
  "VIPERR ELITE — Этот скин создан для первых рядов!"
];

document.getElementById('vibeCheckBtn').addEventListener('click', () => {
  const nick = document.getElementById('vibeNickInput').value.trim() || '9mice';
  const safe = nick.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || '9mice';
  document.getElementById('vibeHeadImg').src = `https://mc-heads.net/avatar/${encodeURIComponent(safe)}/128`;
  const hash = [...safe].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const verdict = VIBE_VERDICTS[hash % VIBE_VERDICTS.length];
  document.getElementById('vibeVerdictText').innerHTML = `<strong style="color:var(--diamond)">[${safe}]</strong><br/>${verdict}`;
  showToast(`VIBE CHECK: ${safe.toUpperCase()}`);
});

document.getElementById('vibeBuyBtn').addEventListener('click', () => {
  const nick = document.getElementById('vibeNickInput').value.trim();
  if (nick) mcNickInput.value = nick;
  openTicketModal('MAIN_HALL');
});

const hypeBarFill = document.getElementById('hypeBarFill');
const hypePercentText = document.getElementById('hypePercentText');

function updateHypeUI() {
  hypeBarFill.style.width = hypeLevel + '%';
  hypePercentText.textContent = hypeLevel >= 100 ? '100% OVERDRIVE!' : `${hypeLevel}%`;
  hypePercentText.style.color = hypeLevel >= 100 ? '#22c55e' : 'var(--diamond)';
}

document.getElementById('hypeBoostBtn').addEventListener('click', () => {
  hypeLevel = Math.min(100, hypeLevel + 15);
  bassShock = 0.8;
  updateHypeUI();
  if (hypeLevel >= 100) showToast('🔥 OVERDRIVE! СЦЕНА НА МАКСИМУМЕ!');
});

setInterval(() => {
  if (hypeLevel > 12) {
    hypeLevel = Math.max(12, hypeLevel - 3);
    updateHypeUI();
  }
}, 1500);

/* ======================================================================
   ПОКУПКА БИЛЕТА И АВТОПРОВЕРКА DELTA BANK
   ====================================================================== */
const ticketModal = document.getElementById('ticketModal');
const mcNickInput = document.getElementById('mcNickInput');
const mcAvatarImg = document.getElementById('mcAvatarImg');
let currentZoneKey = 'MAIN_HALL';
let currentOrderId = null;
let currentTransferTag = 'VPR-....';
let generatedCode = null;
let autoCheckTimer = null;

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
    const match = (key === currentZoneKey) || (key === 'SIDE_LEFT' && currentZoneKey === 'SIDE_RIGHT');
    b.classList.toggle('active', match);
  });

  clearTimeout(avTimer);
  avTimer = setTimeout(() => {
    mcAvatarImg.onerror = () => { mcAvatarImg.src = getFallbackAvatarSVG(safeNick); };
    mcAvatarImg.src = `https://mc-heads.net/avatar/${encodeURIComponent(safeNick)}/128`;
  }, 240);
}

async function syncOrderWithBackend() {
  if (!EVENT_CONFIG.verifyApiUrl) return;
  try {
    const res = await fetch(`${EVENT_CONFIG.verifyApiUrl}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
      note.innerHTML = `<span style="color:#22c55e">Успешно! Поступило ${data.paidAmount || z.priceNum} АР. Скачай билет (.PNG) и покажи код на входе.</span>`;
      showToast('ОПЛАТА ПОДТВЕРЖДЕНА! КОД ВЫДАН');
    } else if (data.insufficient) {
      note.innerHTML = `<span style="color:var(--accent)">Найден перевод на ${data.received} АР, но для этой зоны нужно минимум ${data.required} АР!</span> Сделай перевод на полную сумму.`;
      if (!silent) showToast(`МАЛО АР: ПРИШЛО ${data.received} ИЗ ${data.required}`);
    } else if (!silent) {
      note.innerHTML = `<span style="color:var(--accent)">Перевод ${z.priceText} от ${nick} пока не найден.</span> Сайт проверяет банк автоматически каждые 5 сек.`;
    }
  } catch {
    if (!silent) note.innerHTML = `<span style="color:var(--accent)">Ошибка связи с сервером проверки.</span>`;
  }
}

function startAutoCheck() {
  stopAutoCheck();
  autoCheckTimer = setInterval(() => {
    if (ticketModal.classList.contains('open') && !generatedCode && mcNickInput.value.trim().length >= 2) {
      verifyPayment(true);
    }
  }, 5000);
}

function stopAutoCheck() {
  if (autoCheckTimer) { clearInterval(autoCheckTimer); autoCheckTimer = null; }
}

function showPreviousTicketHint() {
  const nick = mcNickInput.value.trim().toLowerCase();
  const note = document.getElementById('verifyStatusNote');
  if (!nick) return;
  const saved = localStorage.getItem(`viperr_ticket_${currentZoneKey}_${nick}`);
  if (saved) {
    note.innerHTML = `Оформляется новый билет. <span style="color:var(--gold)">(Ваш прошлый код для этой зоны: ${saved})</span>`;
  } else {
    note.textContent = 'Переведи АРы с указанного ника на счёт VipeRR (или 9mice) — оплата подтвердится автоматически через ~5 сек.';
  }
}

async function openTicketModal(zoneKey) {
  currentZoneKey = zoneKey || 'MAIN_HALL';
  currentOrderId = null;
  generatedCode = null;
  document.getElementById('passCodeLabel').textContent = 'КОД ПРОХОДА (ПОСЛЕ ОПЛАТЫ АР)';
  document.getElementById('passCodeValue').textContent = 'ОЖИДАНИЕ ОПЛАТЫ...';
  document.getElementById('passCodeValue').style.color = 'var(--diamond)';
  syncModalUI();
  showPreviousTicketHint();
  ticketModal.classList.add('open');
  await syncOrderWithBackend();
  startAutoCheck();
}

async function selectZoneInModal(zoneKey) {
  currentZoneKey = zoneKey;
  generatedCode = null;
  document.getElementById('passCodeLabel').textContent = 'КОД ПРОХОДА (ПОСЛЕ ОПЛАТЫ АР)';
  document.getElementById('passCodeValue').textContent = 'ОЖИДАНИЕ ОПЛАТЫ...';
  document.getElementById('passCodeValue').style.color = 'var(--diamond)';
  syncModalUI();
  showPreviousTicketHint();
  await syncOrderWithBackend();
  startAutoCheck();
}

mcNickInput.addEventListener('input', () => {
  generatedCode = null;
  document.getElementById('passCodeLabel').textContent = 'КОД ПРОХОДА (ПОСЛЕ ОПЛАТЫ АР)';
  document.getElementById('passCodeValue').textContent = 'ОЖИДАНИЕ ОПЛАТЫ...';
  document.getElementById('passCodeValue').style.color = 'var(--diamond)';
  syncModalUI();
  showPreviousTicketHint();
  startAutoCheck();
});

function closeTicketModal() { ticketModal.classList.remove('open'); stopAutoCheck(); }
document.getElementById('closeModalBtn').addEventListener('click', closeTicketModal);
ticketModal.addEventListener('click', (e) => { if (e.target === ticketModal) closeTicketModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTicketModal(); });
document.getElementById('verifyPaymentBtn').addEventListener('click', () => verifyPayment(false));

document.getElementById('downloadTicketBtn').addEventListener('click', async () => {
  const nick = mcNickInput.value.trim() || 'ViperrGuest';
  const z = ZONES[currentZoneKey];
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 630;
  const ctx = canvas.getContext('2d');

  const bgGrad = ctx.createLinearGradient(0, 0, 1200, 630);
  bgGrad.addColorStop(0, '#050507'); bgGrad.addColorStop(1, '#131318');
  ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, 1200, 630);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.strokeRect(28, 28, 1144, 574);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 50px Syne, sans-serif'; ctx.fillText('VIPERR // DELTA CONCERT', 70, 112);
  ctx.fillStyle = '#a1a1aa'; ctx.font = '20px "JetBrains Mono", monospace'; ctx.fillText('KAI ANGEL & 9MICE · DELTAMINE ARENA PASS', 70, 148);
  ctx.textAlign = 'right'; ctx.fillStyle = z.color; ctx.font = 'bold 34px "JetBrains Mono", monospace'; ctx.fillText(z.priceText, 1128, 116);
  ctx.textAlign = 'left';

  ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.moveTo(70, 185); ctx.lineTo(1130, 185); ctx.stroke(); ctx.setLineDash([]);

  const avX = 70, avY = 225, avSize = 175;
  ctx.fillStyle = '#030304'; ctx.fillRect(avX, avY, avSize, avSize);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.strokeRect(avX, avY, avSize, avSize);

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

  ctx.fillStyle = '#71717a'; ctx.font = '18px "JetBrains Mono", monospace'; ctx.fillText('DELTAMINE NICKNAME', 280, 255);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px Syne, sans-serif'; ctx.fillText(nick, 280, 318);
  ctx.fillStyle = z.color; ctx.font = 'bold 26px "JetBrains Mono", monospace'; ctx.fillText(`${z.title} (${z.floor})`, 280, 372);

  ctx.fillStyle = '#040406'; ctx.fillRect(70, 445, 1060, 110);
  ctx.strokeStyle = z.color; ctx.lineWidth = 2; ctx.strokeRect(70, 445, 1060, 110);
  ctx.fillStyle = '#71717a'; ctx.font = '16px "JetBrains Mono", monospace'; ctx.fillText('ACCESS CODE (КОД ПРОХОДА НА АРЕНУ)', 100, 482);
  ctx.fillStyle = generatedCode ? '#22c55e' : '#e11d48'; ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.fillText(generatedCode || `ОЖИДАЕТСЯ ОПЛАТА (${currentTransferTag})`, 100, 528);

  const link = document.createElement('a');
  link.download = `VIPERR-${nick}-${z.key}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('БИЛЕТ СКАЧАН (.PNG)');
});

/* ======================================================================
   КОНСОЛЬ С ВЫБОРОМ ПО "/"
   ====================================================================== */
const COMMANDS = [
  { cmd: "/price", desc: "Показать цены всех зон (16 / 24 / 32 АР)", hint: "PRICES" },
  { cmd: "/buy_16", desc: "Купить билет в Обычный зал (16 АР)", hint: "16 АР" },
  { cmd: "/buy_24", desc: "Купить билет на Боковой ярус (24 АР)", hint: "24 АР" },
  { cmd: "/buy_32", desc: "Купить VIP Ложу сверху (32 АР)", hint: "32 АР" },
  { cmd: "/lipstick", desc: "Включить/выключить настоящий трек LIPSTICK", hint: "AUDIO" },
  { cmd: "/arena", desc: "Перейти к схеме зала и сцены сверху", hint: "MAP" },
  { cmd: "/vibe", desc: "Перейти к проверке скина (Vibe Check)", hint: "FUN" },
  { cmd: "/delta", desc: "Как работает автопроверка банка DeltaMine", hint: "BANK" },
  { cmd: "/clear", desc: "Очистить окно консоли", hint: "CLS" }
];

const termOutput = document.getElementById('terminalOutput');
const termInput = document.getElementById('terminalInput');
const slashMenu = document.getElementById('slashAutocomplete');
const slashListContainer = document.getElementById('slashListContainer');
const slashTriggerBtn = document.getElementById('slashTriggerBtn');
let filteredCmds = [...COMMANDS];
let selectedSlashIdx = 0;

function printTerm(text, cls = '') {
  const div = document.createElement('div');
  div.className = 'term-line ' + cls;
  div.textContent = text;
  termOutput.appendChild(div);
  termOutput.scrollTop = termOutput.scrollHeight;
}

function executeSlashCommand(cmdStr) {
  slashMenu.classList.remove('open');
  termInput.value = '';
  if (!cmdStr) return;

  printTerm(`> ${cmdStr}`, 'sys');
  switch (cmdStr) {
    case '/price':
      printTerm('• Обычный зал (мошпит): 16 АР', 'ar');
      printTerm('• Боковые трибуны (2 ярус, без VIP-вещей): 24 АР', 'err');
      printTerm('• VIP Ложа (2 ярус, еда + оформление): 32 АР', 'vip');
      break;
    case '/buy_16': openTicketModal('MAIN_HALL'); printTerm('Открыто окно покупки: Обычный зал (16 АР)', 'ar'); break;
    case '/buy_24': openTicketModal('SIDE_LEFT'); printTerm('Открыто окно покупки: Боковой ярус (24 АР)', 'err'); break;
    case '/buy_32': openTicketModal('VIP'); printTerm('Открыто окно покупки: VIP Ложа (32 АР)', 'vip'); break;
    case '/lipstick':
      setLipstickState(!lipstickPlaying);
      document.getElementById('arena').scrollIntoView({ behavior: 'smooth' });
      printTerm(lipstickPlaying ? 'Запущен трек Kai Angel & 9mice — LIPSTICK' : 'Трек остановлен', 'ar');
      break;
    case '/arena': document.getElementById('arena').scrollIntoView({ behavior: 'smooth' }); printTerm('Переход к схеме зала...'); break;
    case '/vibe': document.getElementById('playground').scrollIntoView({ behavior: 'smooth' }); printTerm('Переход к Vibe Check...'); break;
    case '/delta': printTerm(`Получатель в банке DeltaMine: ${EVENT_CONFIG.bankRecipient}. Выбери место -> введи ник -> переведи АРы -> сайт проверит перевод автоматически.`, 'sys'); break;
    case '/clear': termOutput.innerHTML = ''; break;
    default: printTerm('Выбери команду из списка через "/"', 'err');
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

termInput.addEventListener('focus', () => renderSlashMenu(termInput.value || '/'));
termInput.addEventListener('input', () => {
  const val = termInput.value;
  selectedSlashIdx = 0;
  renderSlashMenu(val.startsWith('/') ? val : '/' + val);
});
termInput.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); selectedSlashIdx = (selectedSlashIdx + 1) % filteredCmds.length; renderSlashMenu(termInput.value || '/'); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); selectedSlashIdx = (selectedSlashIdx - 1 + filteredCmds.length) % filteredCmds.length; renderSlashMenu(termInput.value || '/'); }
  else if (e.key === 'Enter') {
    e.preventDefault();
    if (slashMenu.classList.contains('open') && filteredCmds[selectedSlashIdx]) executeSlashCommand(filteredCmds[selectedSlashIdx].cmd);
    else executeSlashCommand(termInput.value.trim().toLowerCase());
  } else if (e.key === 'Escape') slashMenu.classList.remove('open');
});

slashTriggerBtn.addEventListener('click', () => {
  if (slashMenu.classList.contains('open')) slashMenu.classList.remove('open');
  else { termInput.value = '/'; termInput.focus(); renderSlashMenu('/'); }
});
document.addEventListener('click', (e) => { if (!e.target.closest('.slash-menu-wrapper')) slashMenu.classList.remove('open'); });

syncModalUI();
